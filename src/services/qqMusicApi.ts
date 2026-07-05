import { SongInfo, LyricLine } from '../types/lyric';

// QQ音乐API基础地址
const API_BASE = 'https://c.y.qq.com';

/**
 * 搜索歌曲
 */
export async function searchSongs(keyword: string, page = 1, limit = 30): Promise<SongInfo[]> {
  const url = `${API_BASE}/soso/fcgi-bin/client_search_cp?format=json&n=${limit}&p=${page}&w=${encodeURIComponent(keyword)}&cr=1&t=0`;

  try {
    const response = await fetch(url, {
      headers: {
        'Referer': 'https://y.qq.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const data = await response.json();
    const songs = data?.data?.song?.list || [];

    return songs.map((item: any) => ({
      songId: String(item.songid || item.id),
      songMid: String(item.songmid || item.songid || item.id),
      songName: item.songname || item.name || '未知歌曲',
      singerName: (item.singer || []).map((s: any) => s.name).join(' / ') || '未知歌手',
      albumName: item.albumname || item.album?.name || '',
      albumPic: item.albummid
        ? `https://y.qq.com/music/photo_new/T002R300x300M000${item.albummid}.jpg`
        : '',
      duration: item.interval || 0,
    }));
  } catch (error) {
    console.error('搜索歌曲失败:', error);
    return [];
  }
}

/**
 * 根据歌曲MID获取歌词
 */
export async function getSongLyric(songMid: string): Promise<LyricLine[]> {
  const url = `${API_BASE}/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=${songMid}&format=json&nobase64=1`;

  try {
    const response = await fetch(url, {
      headers: {
        'Referer': 'https://y.qq.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const data = await response.json();
    const lrcText = data?.lyric || '';

    if (!lrcText) return [];

    return parseLyric(lrcText);
  } catch (error) {
    console.error('获取歌词失败:', error);
    return [];
  }
}

/**
 * 获取歌曲播放URL
 */
export async function getPlayUrl(songMid: string): Promise<string> {
  const guid = String(Math.floor(Math.random() * 1e10));

  const params = {
    req_0: {
      module: 'vkey.GetVkeyServer',
      method: 'CgiGetVkey',
      param: {
        guid,
        songmid: [songMid],
        songtype: [0],
        uin: '0',
        loginflag: 1,
        platform: '20',
      },
    },
  };

  try {
    const url = `https://u.y.qq.com/cgi-bin/musicu.fcg?format=json&data=${encodeURIComponent(JSON.stringify(params))}`;
    const response = await fetch(url, {
      headers: {
        'Referer': 'https://y.qq.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const data = await response.json();
    const result = data?.req_0?.data;
    if (!result) return '';

    const midurlinfo = result.midurlinfo || [];
    const sip = result.sip || [];

    if (midurlinfo.length > 0 && midurlinfo[0].purl) {
      const server = sip.find((s: string) => s.startsWith('https')) || sip[0] || 'http://ws.stream.qqmusic.qq.com/';
      return server + midurlinfo[0].purl;
    }

    return '';
  } catch (error) {
    console.error('获取播放地址失败:', error);
    return '';
  }
}

/**
 * 解析LRC歌词
 */
function parseLyric(lrcText: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const timeReg = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g;

  const rawLines = lrcText.split('\n');

  for (const line of rawLines) {
    const text = line.replace(timeReg, '').trim();
    if (!text) continue;

    timeReg.lastIndex = 0;
    const times: number[] = [];
    let match;
    while ((match = timeReg.exec(line)) !== null) {
      const min = parseInt(match[1], 10);
      const sec = parseInt(match[2], 10);
      let ms = 0;
      if (match[3]) {
        ms = match[3].length === 2 ? parseInt(match[3], 10) * 10 : parseInt(match[3], 10);
      }
      times.push(min * 60000 + sec * 1000 + ms);
    }

    for (const time of times) {
      if (text) {
        lines.push({ time, text });
      }
    }
  }

  lines.sort((a, b) => a.time - b.time);
  return lines;
}
