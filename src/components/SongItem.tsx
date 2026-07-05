import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SongInfo } from '../types/lyric';
import { useSettings } from '../contexts/SettingsContext';

interface SongItemProps {
  song: SongInfo;
  onPress: (song: SongInfo) => void;
}

export default function SongItem({ song, onPress }: SongItemProps) {
  const { colors } = useSettings();

  const formatDuration = (seconds: number): string => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity style={[styles.container, { borderBottomColor: colors.border }]} onPress={() => onPress(song)}>
      {song.albumPic ? (
        <Image source={{ uri: song.albumPic }} style={styles.albumArt} />
      ) : (
        <View style={[styles.albumArt, styles.placeholder, { backgroundColor: colors.borderLight }]}>
          <Text style={[styles.placeholderText, { color: colors.textDim }]}>♪</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={[styles.songName, { color: colors.text }]} numberOfLines={1}>
          {song.songName}
        </Text>
        <Text style={[styles.singerName, { color: colors.textSecondary }]} numberOfLines={1}>
          {song.singerName}
        </Text>
        {song.albumName ? (
          <Text style={[styles.albumName, { color: colors.textMuted }]} numberOfLines={1}>
            {song.albumName}
          </Text>
        ) : null}
      </View>
      {song.duration > 0 && (
        <Text style={[styles.duration, { color: colors.textMuted }]}>{formatDuration(song.duration)}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  albumArt: {
    width: 52,
    height: 52,
    borderRadius: 6,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  songName: {
    fontSize: 16,
    fontWeight: '500',
  },
  singerName: {
    fontSize: 13,
    marginTop: 3,
  },
  albumName: {
    fontSize: 12,
    marginTop: 2,
  },
  duration: {
    fontSize: 12,
    marginLeft: 8,
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
});
