import AsyncStorage from '@react-native-async-storage/async-storage';
import { SongInfo, LyricLine } from '../types/lyric';

const FAVORITES_KEY = '@lyric_sync_favorites';
const LYRICS_CACHE_KEY = '@lyric_sync_lyrics_cache';

interface StoredFavorite extends SongInfo {
  lyric: LyricLine[];
  savedAt: number;
}

/**
 * 保存收藏歌曲
 */
export async function saveFavorite(song: SongInfo, lyric: LyricLine[]): Promise<void> {
  const favorites = await getFavorites();
  const exists = favorites.find((f) => f.songId === song.songId);

  const favorite: StoredFavorite = {
    ...song,
    lyric,
    savedAt: Date.now(),
  };

  if (exists) {
    // 更新已有收藏
    const updated = favorites.map((f) => (f.songId === song.songId ? favorite : f));
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  } else {
    favorites.push(favorite);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
}

/**
 * 获取所有收藏
 */
export async function getFavorites(): Promise<StoredFavorite[]> {
  const data = await AsyncStorage.getItem(FAVORITES_KEY);
  return data ? JSON.parse(data) : [];
}

/**
 * 删除收藏
 */
export async function removeFavorite(songId: string): Promise<void> {
  const favorites = await getFavorites();
  const updated = favorites.filter((f) => f.songId !== songId);
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
}

/**
 * 检查是否已收藏
 */
export async function isFavorite(songId: string): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some((f) => f.songId === songId);
}

/**
 * 缓存歌词（用于离线查看）
 */
export async function cacheLyric(songId: string, lyric: LyricLine[]): Promise<void> {
  const cached = await getCachedLyrics();
  cached[songId] = lyric;
  await AsyncStorage.setItem(LYRICS_CACHE_KEY, JSON.stringify(cached));
}

/**
 * 获取缓存的歌词
 */
async function getCachedLyrics(): Promise<Record<string, LyricLine[]>> {
  const data = await AsyncStorage.getItem(LYRICS_CACHE_KEY);
  return data ? JSON.parse(data) : {};
}

/**
 * 从缓存获取歌词
 */
export async function getCachedLyric(songId: string): Promise<LyricLine[] | null> {
  const cached = await getCachedLyrics();
  return cached[songId] || null;
}
