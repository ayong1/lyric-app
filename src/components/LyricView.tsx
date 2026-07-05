import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  PanResponder,
} from 'react-native';
import { LyricLine } from '../types/lyric';
import { FONT_SCALE_MIN, FONT_SCALE_MAX } from '../contexts/SettingsContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const BASE_FONT_SIZE = 15;
const BASE_ACTIVE_FONT_SIZE = 18;
const MIN_LINE_HEIGHT = 34;
const HEADER_HEIGHT = 160;

function getDistance(touches: React.TouchList | Touch[]) {
  const dx = touches[0].pageX - touches[1].pageX;
  const dy = touches[0].pageY - touches[1].pageY;
  return Math.sqrt(dx * dx + dy * dy);
}

interface LyricViewProps {
  lyrics: LyricLine[];
  currentTimeMs: number;
  onSeek?: (timeMs: number) => void;
  activeColor?: string;
  inactiveColor?: string;
  fontScale: number;
  onFontScaleChange: (scale: number) => void;
}

export default function LyricView({
  lyrics,
  currentTimeMs,
  onSeek,
  activeColor = '#1DB954',
  inactiveColor = '#555',
  fontScale,
  onFontScaleChange,
}: LyricViewProps) {
  const flatListRef = useRef<FlatList>(null);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [isPinching, setIsPinching] = useState(false);
  const initialDistRef = useRef(0);
  const lastScaleUpdateRef = useRef(0);
  const fontScaleRef = useRef(fontScale);
  fontScaleRef.current = fontScale;

  const minLineHeight = MIN_LINE_HEIGHT * fontScale;
  const fontSize = BASE_FONT_SIZE * fontScale;
  const activeFontSize = BASE_ACTIVE_FONT_SIZE * fontScale;

  // 查找当前歌词行
  useEffect(() => {
    if (lyrics.length === 0) return;
    let idx = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (currentTimeMs >= lyrics[i].time) {
        idx = i;
        break;
      }
    }
    if (idx < 0) idx = 0;
    if (idx !== highlightIndex) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHighlightIndex(idx);
      if (flatListRef.current) {
        // Small delay to allow layout to settle
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: Math.max(0, idx),
            animated: true,
            viewPosition: 0.4,
          });
        }, 50);
      }
    }
  }, [currentTimeMs, lyrics]);

  // PanResponder for pinch detection
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt) => evt.nativeEvent.touches?.length === 2,
      onPanResponderGrant: (evt) => {
        if (evt.nativeEvent.touches?.length === 2) {
          initialDistRef.current = getDistance(evt.nativeEvent.touches);
          setIsPinching(true);
        }
      },
      onPanResponderMove: (evt) => {
        if (evt.nativeEvent.touches?.length !== 2) return;
        const currentDist = getDistance(evt.nativeEvent.touches);
        const scale = currentDist / initialDistRef.current;
        initialDistRef.current = currentDist;
        let newScale = fontScaleRef.current * scale;
        newScale = Math.max(FONT_SCALE_MIN, Math.min(FONT_SCALE_MAX, newScale));
        const now = Date.now();
        if (now - lastScaleUpdateRef.current > 50) {
          lastScaleUpdateRef.current = now;
          onFontScaleChange(newScale);
        }
      },
      onPanResponderRelease: () => setIsPinching(false),
      onPanResponderTerminate: () => setIsPinching(false),
    })
  ).current;

  if (lyrics.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>暂无歌词</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper} {...panResponder.panHandlers}>
      <FlatList
        ref={flatListRef}
        data={lyrics}
        keyExtractor={(_, i) => String(i)}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<View style={{ height: HEADER_HEIGHT }} />}
        ListFooterComponent={<View style={{ height: HEADER_HEIGHT }} />}
        renderItem={({ item, index }) => {
          const isActive = index === highlightIndex;
          return (
            <TouchableOpacity
              style={[styles.lineContainer, { minHeight: minLineHeight }]}
              onPress={() => onSeek?.(item.time)}
              activeOpacity={0.6}
            >
              <Text
                style={[
                  styles.lineText,
                  { fontSize, color: inactiveColor, lineHeight: fontSize * 1.6 },
                  isActive && { fontSize: activeFontSize, color: activeColor, fontWeight: '600', lineHeight: activeFontSize * 1.5 },
                ]}
                numberOfLines={5}
              >
                {item.text}
              </Text>
            </TouchableOpacity>
          );
        }}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({
              index: info.index,
              animated: true,
              viewPosition: 0.4,
            });
          }, 200);
        }}
      />
      {isPinching && (
        <View style={styles.pinchIndicator}>
          <Text style={styles.pinchText}>{Math.round(fontScale * 100)}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  lineContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 4,
  },
  lineText: {
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
  },
  pinchIndicator: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  pinchText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
