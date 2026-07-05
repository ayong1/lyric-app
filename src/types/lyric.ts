// 歌词行类型
export interface LyricLine {
  time: number; // 毫秒
  text: string;
}

// 歌曲信息
export interface SongInfo {
  songId: string;
  songMid: string;
  songName: string;
  singerName: string;
  albumName: string;
  albumPic: string;
  duration: number; // 秒
  playUrl?: string; // 播放地址（中途获取）
}

// 带歌词的歌曲完整信息
export interface SongWithLyric extends SongInfo {
  lyric: LyricLine[];
  isFavorite: boolean;
}
