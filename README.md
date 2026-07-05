# 音阙 (Lyric Sync)

基于 React Native (Expo) 的歌词搜索与同步显示应用，数据源来自 QQ 音乐。

## 功能

- **歌词搜索** — 搜索 QQ 音乐歌曲，查看同步滚动歌词
- **收藏管理** — 收藏喜欢的歌曲，本地持久化存储
- **深色/浅色模式** — 支持切换主题
- **Android APK** — 支持 Android Studio 本地打包

## 技术栈

- React Native 0.76 + Expo 52
- TypeScript
- React Navigation (Bottom Tabs + Native Stack)
- QQ 音乐 API

## 项目结构

```
src/
├── components/     # LyricView、SongItem 组件
├── contexts/       # SettingsContext 主题/设置上下文
├── screens/        # Search、Favorites、Lyric、Settings 页面
├── services/       # qqMusicApi（搜索/歌词/播放）、storage（本地存储）
└── types/          # TypeScript 类型定义
```

## 开发

```bash
# 安装依赖
npm install

# 启动 Expo 开发服务器
npx expo start

# Android 预览
npx expo run:android
```

## 打包

### 方式一：Android Studio

1. 用 Android Studio 打开 `android` 目录
2. 等待 Gradle 同步完成
3. **Build → Build Bundle(s) / APK(s) → Build APK(s)**
4. APK 输出路径：`android/app/build/outputs/apk/debug/app-debug.apk`

### 方式二：EAS 云端打包

```bash
# 打包 APK（预览）
npx eas build -p android --profile preview

# 打包 AAB（生产）
npx eas build -p android --profile production
```

## 许可证

MIT
