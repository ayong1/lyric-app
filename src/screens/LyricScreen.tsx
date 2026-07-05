import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Audio, AVPlaybackStatus } from 'expo-av';
import LyricView from '../components/LyricView';
import { getSongLyric, getPlayUrl } from '../services/qqMusicApi';
import { saveFavorite, removeFavorite, isFavorite } from '../services/storage';
import { SongInfo, LyricLine } from '../types/lyric';
import { useSettings } from '../contexts/SettingsContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function LyricScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const song: SongInfo = route.params?.song;

  const { colors, fontScale, setFontScale } = useSettings();

  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [hasPlayUrl, setHasPlayUrl] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [playError, setPlayError] = useState('');
  const [showOverlay, setShowOverlay] = useState(true);

  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    loadData();
    return () => {
      stopPlayback();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [lyricResult, playUrl] = await Promise.all([
      getSongLyric(song.songMid),
      getPlayUrl(song.songMid),
    ]);
    setLyrics(lyricResult);

    if (playUrl) {
      setHasPlayUrl(true);
      try {
        await loadSound(playUrl);
      } catch {
        setPlayError('加载音频失败');
      }
    }

    setLoading(false);
    const fav = await isFavorite(song.songId);
    setFavorited(fav);
  };

  const loadSound = async (url: string) => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }

    const { sound } = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: false },
      onPlaybackStatusUpdate
    );
    soundRef.current = sound;
  };

  const onPlaybackStatusUpdate = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setCurrentTimeMs(status.positionMillis);
    setDurationMs(status.durationMillis || 0);
    setIsPlaying(status.isPlaying);
    if (status.didJustFinish) {
      setIsPlaying(false);
      setCurrentTimeMs(0);
    }
  }, []);

  const togglePlay = async () => {
    if (!soundRef.current) return;
    try {
      const status = await soundRef.current.getStatusAsync();
      if (!status.isLoaded) return;
      if (status.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch {
      setPlayError('播放失败');
    }
  };

  const handleSeek = async (timeMs: number) => {
    if (!soundRef.current) return;
    try {
      const status = await soundRef.current.getStatusAsync();
      if (!status.isLoaded) return;
      await soundRef.current.setPositionAsync(timeMs);
      if (!status.isPlaying) {
        await soundRef.current.playAsync();
      }
    } catch {
      // ignore
    }
  };

  const stopPlayback = () => {
    if (soundRef.current) {
      soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };

  const handleToggleFavorite = async () => {
    if (favorited) {
      await removeFavorite(song.songId);
      setFavorited(false);
    } else {
      await saveFavorite(song, lyrics);
      setFavorited(true);
    }
  };

  const toggleOverlay = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowOverlay(!showOverlay);
  };

  const formatTime = (ms: number) => {
    if (!ms || isNaN(ms)) return '00:00';
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* 歌曲信息头 */}
      {showOverlay && (
        <View style={[styles.header, { backgroundColor: colors.bgSecondary, borderBottomColor: colors.border }]}>
          {song.albumPic ? (
            <Image source={{ uri: song.albumPic }} style={styles.albumArt} />
          ) : (
            <View style={[styles.albumArt, styles.placeholder, { backgroundColor: colors.borderLight }]}>
              <Text style={[styles.placeholderText, { color: colors.textDim }]}>♪</Text>
            </View>
          )}
          <View style={styles.headerInfo}>
            <Text style={[styles.songName, { color: colors.text }]} numberOfLines={1}>
              {song.songName}
            </Text>
            <Text style={[styles.singerName, { color: colors.textSecondary }]} numberOfLines={1}>
              {song.singerName}
            </Text>
          </View>
          <TouchableOpacity style={styles.favBtn} onPress={handleToggleFavorite}>
            <Text style={[styles.favIcon, { color: favorited ? colors.favorite : colors.textMuted }]}>
              {favorited ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 歌词区域 */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>加载中...</Text>
        </View>
      ) : (
        <View style={styles.lyricWrapper}>
          <LyricView
            lyrics={lyrics}
            currentTimeMs={currentTimeMs}
            onSeek={handleSeek}
            activeColor={colors.accent}
            inactiveColor={colors.textDim}
            fontScale={fontScale}
            onFontScaleChange={setFontScale}
          />
        </View>
      )}

      {/* 底部控制区 */}
      <View style={[styles.bottomBar, { backgroundColor: colors.bgSecondary, borderTopColor: colors.border }]}>
        {showOverlay ? (
          <>
            <TouchableOpacity
              style={[styles.playBtn, !hasPlayUrl && { backgroundColor: colors.borderLight }]}
              onPress={togglePlay}
              disabled={!hasPlayUrl}
            >
              <Text style={styles.playBtnText}>
                {!hasPlayUrl ? '⊗' : isPlaying ? '⏸' : '▶'}
              </Text>
            </TouchableOpacity>

            <View style={styles.progressInfo}>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatTime(currentTimeMs)}</Text>
              <View style={[styles.progressBar, { backgroundColor: colors.borderLight }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: colors.accent },
                    {
                      width: durationMs > 0
                        ? `${(currentTimeMs / durationMs) * 100}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatTime(durationMs)}</Text>
            </View>
          </>
        ) : (
          <View style={styles.miniInfo}>
            <Text style={[styles.miniSongText, { color: colors.textSecondary }]} numberOfLines={1}>
              {song.songName} - {song.singerName}
            </Text>
          </View>
        )}

        {/* 折叠/展开按钮 */}
        <TouchableOpacity style={styles.toggleBtn} onPress={toggleOverlay}>
          <Text style={[styles.toggleBtnText, { color: colors.textMuted }]}>
            {showOverlay ? '▲' : '▼'}
          </Text>
        </TouchableOpacity>
      </View>

      {playError !== '' && (
        <Text style={[styles.errorText, { color: colors.favorite }]}>{playError}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  albumArt: {
    width: 52,
    height: 52,
    borderRadius: 8,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  songName: {
    fontSize: 16,
    fontWeight: '600',
  },
  singerName: {
    fontSize: 13,
    marginTop: 3,
  },
  favBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favIcon: {
    fontSize: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  lyricWrapper: {
    flex: 1,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  playBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  playBtnText: {
    color: '#000',
    fontSize: 17,
    fontWeight: '700',
  },
  progressInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontSize: 11,
    minWidth: 34,
    fontVariant: ['tabular-nums'],
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  miniInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  miniSongText: {
    fontSize: 12,
  },
  toggleBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  toggleBtnText: {
    fontSize: 14,
  },
  errorText: {
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 4,
    backgroundColor: '#1a1a1a',
  },
});
