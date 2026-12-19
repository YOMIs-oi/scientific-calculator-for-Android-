# GitHub 发布信息

## 一句话标签

> **科学计算器：把 fx-999CN CW 装进口袋。**
>
> 英文备选：**Σπei — a pocket ClassWiz, offline.**

## 仓库名建议

`scientific-calculator` 或 `fx999cw`

## About 描述

> 离线 Android / PWA 科学计算器，兼容卡西欧 fx-999CN CW 的 12 个计算应用、7 种分布、7 种回归、矩阵/向量、方程/不等式与 45×5 数据表格。

英文版：

> Offline Android/PWA scientific calculator compatible with the Casio fx-999CN CW: 12 apps, matrices, vectors, statistics, distributions, equations, spreadsheets and more.

## Topics

GitHub Topics 最多 20 个，全部小写、用连字符：

```text
calculator
scientific-calculator
casio
fx-999cn-cw
fx-991cn-cw
classwiz
android
android-app
pwa
offline
typescript
preact
katex
math
equation-solver
matrix-calculator
complex-numbers
statistics
webview
mobile-app
```

## Release 标签

- **Tag**：`v1.1.2`
- **Release title**：`v1.1.2 — 科学计算器首次公开版`
- **Release 附件**：`ScientificCalculator-1.1.2.apk`、`fx999cw-1.0.0.zip`

### Release 正文

```markdown
首个公开版本。

### 包含

- 12 个计算应用：计算、统计、分布、数据表格、函数表格、方程、不等式、复数、基数、矩阵、向量、比例
- 47 个科学常数、40 条单位换算
- 按 fx-991CN CW II 实物重排的手机键盘：上面 6 列功能键、下面 5 列数字区，蓝色 SHIFT 副功能全部补齐
- 分数 / 带分数 / 定积分 / 求导 / 度分秒的二维模板输入（可点方框切字段）
- 屏幕右侧历史 ▲ / ▼ 箭头
- 使用教程、计算历史、PWA 离线缓存

### 下载

- Android 7+ 安装包：`ScientificCalculator-1.1.2.apk`
- PWA 源码与构建产物：`fx999cw-1.0.0.zip`

### 校验

- APK SHA-256：`B4C4E3D83E7F24FEB75AB90F8C1A9EED9DAD4A41DEE0FD411125AFC121D2EEC8`
- 包名：`com.fx999cw.app`，versionCode 16 / versionName 1.1.2

### 说明

- 非官方、净室实现，不包含任何卡西欧 ROM、固件或拆解资源。
- APK 是 WebView 容器，内嵌全部 PWA 资源，完全离线，不申请网络权限。
- 图标是一枚连续的键帽：上半奶油色画 √、下半朱红色画 =，深色底、一个外轮廓与一个底部阴影。
```

## 上传步骤

只上传 `fx999cw/` 这个目录，**不要上传** `01_计算器/.build`（JDK/SDK，约 600 MB）、`99_归档`（10 GB）或其他项目。

```bash
cd 01_计算器/fx999cw
git init
git add .
git commit -m "feat: 科学计算器 v1.1.2 首次公开"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main

git tag -a v1.1.2 -m "科学计算器 v1.1.2"
git push origin v1.1.2
```

然后在 GitHub 网页：

1. **Releases → Draft a new release**
2. 选择 tag `v1.1.2`
3. 标题填 `v1.1.2 — 科学计算器首次公开版`
4. 粘贴上面的 Release 正文
5. 把 `ScientificCalculator-1.1.2.apk` 拖进附件
6. Publish release

APK 放在 Releases 附件里即可，不需要提交进 Git 仓库；`fx999cw` 的 `.gitignore` 已经忽略了 `node_modules/`、`dist-test/`、`sc/` 等本地产物。

## 建议的社交标签

```text
#科学计算器 #卡西欧 #ClassWiz #fx999CNCW #Android #PWA #开源项目 #数学
```
