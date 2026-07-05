import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SongItem from '../components/SongItem';
import { searchSongs } from '../services/qqMusicApi';
import { SongInfo } from '../types/lyric';
import { useSettings } from '../contexts/SettingsContext';

export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const { colors } = useSettings();
  const [keyword, setKeyword] = useState('');
  const [songs, setSongs] = useState<SongInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 实时搜索（400ms防抖）
  const handleChangeText = useCallback((text: string) => {
    setKeyword(text);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      doSearch(text.trim());
    }, 400);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const doSearch = async (kw: string) => {
    if (!kw) {
      setSongs([]);
      return;
    }
    setLoading(true);
    const results = await searchSongs(kw);
    setSongs(results);
    setLoading(false);
  };

  const handleSongPress = (song: SongInfo) => {
    navigation.navigate('Lyric', { song });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.searchBar, { backgroundColor: colors.bgSecondary }]}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.bgInput, color: colors.text }]}
          placeholder="输入关键词实时搜索..."
          placeholderTextColor={colors.textMuted}
          value={keyword}
          onChangeText={handleChangeText}
          returnKeyType="search"
          autoFocus
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : keyword.trim() === '' ? (
        <View style={styles.center}>
          <Text style={[styles.hintText, { color: colors.textMuted }]}>输入关键词搜索QQ音乐歌曲</Text>
        </View>
      ) : songs.length === 0 ? (
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>未找到相关歌曲</Text>
        </View>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.songId}
          renderItem={({ item }) => (
            <SongItem song={item} onPress={handleSongPress} />
          )}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={15}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
  },
  hintText: {
    fontSize: 14,
  },
});
