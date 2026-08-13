# OpenClass Student

基于 Expo SDK 54 的 React Native 课堂 UI。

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
npm run release:ios
npm run release:xcode
npm run release:apk
```

- iOS Release：连接并解锁 iPhone/iPad，构建内嵌 JavaScript Bundle 的 Release 包并安装到设备。离线运行不需要 Metro。
- Xcode：重新生成 `ios/`，安装 CocoaPods，并打开 `.xcworkspace`。Xcode 的默认 Run 配置是 Debug，运行时需要先执行 `npm start` 并保持设备能访问电脑。
- Android APK：通过 EAS 云端构建可安装 APK，完成后在终端获取下载链接。首次构建需要 Expo 账号，并可能要求创建或关联 EAS 项目。

Expo SDK 54 的 iOS 工程要求 Xcode 16.1+。如果同时安装了多个 Xcode，先切换命令行工具：

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
```
