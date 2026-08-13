# OpenClass Student

基于 Expo SDK 57 的 React Native 课堂 UI。

- `App.js`：全部界面与交互
- `data.js`：界面展示数据
- `index.js`：Expo 应用入口

```bash
npm install
npm start
```

## 发布

交互选择发布目标：

```bash
npm run release
```

也可以直接指定目标：

```bash
npm run release:xcode
npm run release:apk
```

- Xcode：重新生成 `ios/`，安装 CocoaPods，并打开 `.xcworkspace`。
- Android APK：通过 EAS 云端构建可安装 APK，完成后在终端获取下载链接。首次构建需要 Expo 账号，并可能要求创建或关联 EAS 项目。

Expo SDK 57 的 iOS 工程要求 Xcode 26.4+（Swift 6.2+）。如果同时安装了多个 Xcode，先切换命令行工具：

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
```
