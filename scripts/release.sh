#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

usage() {
  cat <<'EOF'
用法：
  npm run release
  npm run release:ios
  npm run release:xcode
  npm run release:apk

发布目标：
  ios      构建内嵌 JS Bundle 的 Release 包并安装到 iPhone/iPad
  xcode    生成 ios/ Xcode 工程并打开 workspace（Debug，需要 Metro）
  android  使用 EAS 云构建可安装的 Android APK
EOF
}

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf '缺少必要命令：%s\n' "$1" >&2
    exit 1
  fi
}

require_modern_cocoapods() {
  local pod_version major minor
  pod_version="$(pod --version)"
  IFS='.' read -r major minor _ <<< "$pod_version"

  if (( major < 1 || (major == 1 && minor < 13) )); then
    printf 'CocoaPods %s 过旧，需要 1.13.0 或更高版本。\n' "$pod_version" >&2
    printf '使用 Homebrew 更新：brew install cocoapods\n' >&2
    exit 1
  fi
}

require_compatible_xcode() {
  local xcode_version xcode_major xcode_minor
  xcode_version="$(xcodebuild -version | awk 'NR == 1 { print $2 }')"
  IFS='.' read -r xcode_major xcode_minor _ <<< "$xcode_version"

  if (( xcode_major < 16 || (xcode_major == 16 && xcode_minor < 1) )); then
    printf '当前 Xcode %s 不兼容 Expo SDK 54。\n' "$xcode_version" >&2
    printf '请安装 Xcode 16.1 或更高版本，然后执行：\n' >&2
    printf '  sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer\n' >&2
    printf '  sudo xcodebuild -runFirstLaunch\n' >&2
    exit 1
  fi
}

generate_xcode_project() {
  require_command xcodebuild
  require_command xcrun
  require_command pod
  require_compatible_xcode
  require_modern_cocoapods

  printf '\n正在生成 Xcode 工程...\n'
  npx expo prebuild --platform ios
  npm pkg set 'scripts.ios=expo start --ios' 'scripts.android=expo start --android'

  local workspace
  workspace="$(find ios -maxdepth 1 -name '*.xcworkspace' -print -quit)"
  if [[ -z "$workspace" ]]; then
    printf '未找到 ios/*.xcworkspace，Xcode 工程生成失败。\n' >&2
    exit 1
  fi

  printf '\nXcode 工程已生成：%s\n' "$workspace"
  open "$workspace"
}

build_ios_release() {
  require_command xcodebuild
  require_command xcrun
  require_command pod
  require_compatible_xcode
  require_modern_cocoapods

  printf '\n正在构建 iOS Release 包。请连接并解锁 iPhone/iPad。\n'
  printf 'Release 包会内嵌 JavaScript Bundle，运行时不需要 Metro。\n\n'
  npx expo prebuild --platform ios
  npx expo run:ios --configuration Release --device
  npm pkg set 'scripts.ios=expo start --ios' 'scripts.android=expo start --android'
}

build_android_apk() {
  printf '\nAndroid APK 将通过 EAS 云端构建。首次运行需要登录 Expo 账号。\n'
  printf '构建完成后，终端会显示 APK 下载链接。\n\n'
  npx --yes eas-cli@latest build --platform android --profile apk --wait
}

select_target() {
  printf '请选择发布目标：\n'
  printf '  1) 构建并安装 iOS Release 包\n'
  printf '  2) 生成 Xcode 工程（Debug）\n'
  printf '  3) 构建 Android APK\n'
  printf '  0) 退出\n'
  read -r -p '请输入选项 [0-3]: ' selection

  case "$selection" in
    1) target='ios-release' ;;
    2) target='xcode' ;;
    3) target='android' ;;
    0) exit 0 ;;
    *)
      printf '无效选项：%s\n' "$selection" >&2
      exit 1
      ;;
  esac
}

target="${1:-}"
if [[ -z "$target" ]]; then
  select_target
fi

case "$target" in
  ios|ios-release|release-ios)
    build_ios_release
    ;;
  xcode)
    generate_xcode_project
    ;;
  android|apk)
    build_android_apk
    ;;
  help|-h|--help)
    usage
    ;;
  *)
    printf '未知发布目标：%s\n\n' "$target" >&2
    usage >&2
    exit 1
    ;;
esac