# 科学计算器

## Android 安装包（推荐）

[`ScientificCalculator-1.1.5.apk`](ScientificCalculator-1.1.5.apk)

- 应用名：**科学计算器**（兼容卡西欧 fx-999CN CW 功能）
- 大小：3,832,105 字节（约 3.65 MB）
- 包名：`com.fx999cw.app`，版本 1.1.5（versionCode 19）
- 要求：Android 7.0（API 24）及以上，竖屏
- SHA-256：`7F48ED3170F535AABEC094BD4974FDEE4F2316C76908F051CAC805BA3DC1E554`

安装：

1. 把 APK 传到 Android 手机（数据线 / 微信文件传输 / 网盘均可）。
2. 点击 APK；系统提示时允许「安装未知应用」。
3. 安装完成后桌面出现 **科学计算器**，点击即可使用，完全离线。

> 这是自签名安装包，不是应用商店版本；部分手机会提示「未备案/风险应用」，选择继续安装即可。应用未申请网络权限。
>
> 如果启动后白屏，请先在应用商店更新「Android System WebView」（建议 89 以上），再重新打开。

## 其他文件

- `fx999cw/` — 科学计算器 PWA 源码、`dist/` 构建产物与说明。
- `fx999cw-1.0.0.zip` — 完整源码 + 已构建 PWA 的打包文件（适合部署到静态服务器）。
- `android/` — 把 PWA 装进 WebView 的 Android 容器源码与构建脚本。

PWA 运行方式、功能覆盖和差异说明见 [`fx999cw/README.md`](fx999cw/README.md)。

```bash
cd fx999cw
pnpm install
pnpm build
pnpm serve   # http://127.0.0.1:4173
```

Android 容器重新构建见 [`android/README.md`](android/README.md)。
