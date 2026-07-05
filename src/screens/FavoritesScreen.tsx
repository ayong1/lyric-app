import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import SongItem from '../components/SongItem';
import { getFavorites } from '../services/storage';
import { SongInfo } from '../types/lyric';
import { useSettings } from '../contexts/SettingsContext';

export default function FavoritesScreen() {
  const navigation = useNavigation<any>();
  const { colors } = useSettings();
  const [favorites, setFavorites] = useState<SongInfo[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    const favs = await getFavorites();
    setFavorites(favs);
  };

  const handleSongPress = (song: SongInfo) => {
    navigation.navigate('Lyric', { song });
  };

  if (favorites.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.bg }]}>
        <Text style={[styles.emptyIcon, { color: colors.borderLight }]}>♪</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>还没有收藏的歌词</Text>
        <Text style={[styles.hintText, { color: colors.textMuted }]}>在搜索页面找到歌曲后，点击 ☆ 收藏</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.songId}
        renderItem={({ item }) => (
          <SongItem song={item} onPress={handleSongPress} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
  },
  hintText: {
    fontSize: 13,
    marginTop: 8,
  },
});
