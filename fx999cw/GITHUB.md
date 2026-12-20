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

- **Tag**：`v1.1.5`
- **Release title**：`v1.1.5 — 核心引擎全面修复 + 界面视觉升级 + Q版计算器机娘图标`
- **Release 附件**：`ScientificCalculator-1.1.5.apk`、`fx999cw-1.0.0.zip`

### Release 正文

```markdown
功能修复、界面重构与新图标更新。

### 更新内容

- **核心数学引擎修复**：修复复数 `asin`/`atan` 公式错误、`|x|` 绝对值解析冲突、`!=` 运算符、负数带分数/度分秒计算、`Fix`/`Sci`/千分位被整数分数短路、微积分/SOLVE 覆盖变量 `x`、大数分数溢出、`MatAns` 引用与 REF/RREF 区分等
- **12 个计算应用完善**：不等式重根孤立解与闭区间合并、多项式 Aberth–Ehrlich 重根精化 + 复数根开关、基数 `xnor`/除零/32位溢出检测与切换进制无损换算、向量当前对象与角度制支持、矩阵 `MatAns` 同步与 `A−B`、数据表格科学计数法引用修复与向下填充、函数表格 AST 级复合函数、统计大频率稳定计算
- **界面布局与美术升级**：深空毛玻璃 Bento 主屏幕、升级 ClassWiz 背光 LCD 与右对齐结果、重构立体键帽与功能区托盘、优化 12 个子应用卡片与毛玻璃底部弹窗、支持本地数据持久化与 Android 返回键层级导航
- **全新 Q 版二次元计算器机娘图标**：粗描边暖奶油贴纸风，融入机甲耳机、`+`/`=` 键帽发卡与 `π ∑ ∫ √ × ÷ =` 数学符号服装元素

### 下载

- Android 7+ 安装包：`ScientificCalculator-1.1.5.apk`
- PWA 源码与构建产物：`fx999cw-1.0.0.zip`

### 校验

- APK SHA-256：`7F48ED3170F535AABEC094BD4974FDEE4F2316C76908F051CAC805BA3DC1E554`
- 包名：`com.fx999cw.app`，versionCode 19 / versionName 1.1.5

### 说明

- 非官方、净室实现，不包含任何卡西欧 ROM、固件或拆解资源。
- APK 是 WebView 容器，内嵌全部 PWA 资源，完全离线，不申请网络权限。
```

## 上传步骤

只上传 `fx999cw/` 这个目录，**不要上传** `01_计算器/.build`（JDK/SDK，约 600 MB）、`99_归档`（10 GB）或其他项目。

```bash
cd 01_计算器/fx999cw
git init
git add .
git commit -m "feat: 科学计算器 v1.1.4 首次公开"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main

git tag -a v1.1.4 -m "科学计算器 v1.1.4"
git push origin v1.1.4
```

然后在 GitHub 网页：

1. **Releases → Draft a new release**
2. 选择 tag `v1.1.4`
3. 标题填 `v1.1.4 — 科学计算器首次公开版`
4. 粘贴上面的 Release 正文
5. 把 `ScientificCalculator-1.1.4.apk` 拖进附件
6. Publish release

APK 放在 Releases 附件里即可，不需要提交进 Git 仓库；`fx999cw` 的 `.gitignore` 已经忽略了 `node_modules/`、`dist-test/`、`sc/` 等本地产物。

## 建议的社交标签

```text
#科学计算器 #卡西欧 #ClassWiz #fx999CNCW #Android #PWA #开源项目 #数学
```
