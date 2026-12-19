# Android APK 容器

把 `../fx999cw/dist` 的 PWA 原样打进一个最小 WebView APK，不联网、不加载远端页面。

## 产物

- `../ScientificCalculator-1.1.0.apk`（约 1.24 MB）
- 包名：`com.fx999cw.app`，版本 1.1.0（versionCode 14），应用名「科学计算器」
- minSdk 24 / targetSdk 34，竖屏，自签名 release key
- 已通过 apksigner v2 + v3 签名校验

## 重新构建

依赖已放在 `../.build/`：

```
.build/jdk            # Microsoft OpenJDK 17
.build/build-tools    # Android build-tools 34.0.0
.build/platform       # Android 14 (API 34) android.jar
```

```bash
python build_apk.py
```

脚本会：复制 `dist/` 到 `assets/` → `aapt` 打包 → `javac` → `d8` → `aapt add classes.dex` → `zipalign` → `apksigner` 签名 → 校验。

签名密钥：`keystore/fx999cw.jks`，store/key 密码均为 `fx999cw`。请保留该密钥，后续升级需用同一密钥签名才能覆盖安装。

## 实现要点

- `MainActivity` 用 `shouldInterceptRequest` 把 `https://appassets.androidplatform.net/*` 映射到 `assets/*`，因此 ES modules、import map、Service Worker 与浏览器中的行为一致。
- 未申请 `INTERNET` 权限；页面完全离线。
- 不依赖 AndroidX，APK 很小。
- 如需正式上架，请替换为自己的 keystore，并按商店要求配置签名/隐私声明。
