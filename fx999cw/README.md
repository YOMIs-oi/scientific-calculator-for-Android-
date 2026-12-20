# 科学计算器 · fx-999CN CW 兼容

![应用图标](docs/icon.png)

应用名 **科学计算器**，按卡西欧 **fx-999CN CW** 的功能规格实现。界面仿 ClassWiz CW 系列：浅绿 LCD、深色机身、五列手机键盘、SHIFT / ALPHA 双层按键，支持离线安装到主屏幕。

![主屏幕](docs/screenshots/home.png)
![使用教程](docs/screenshots/tutorial.png)

## 功能覆盖

| 应用 | 已实现 |
| --- | --- |
| 计算 | 四则、分数/带分数、幂与根、三角/反三角/双曲、对数、阶乘、排列组合、GCD/LCM/余数、取整、随机数、百分比、度分秒、积分、求和、求积、求导、SOLVE、Pol/Rec、Ans、A–F/x/y/z/M 变量、多语句、赋值、历史、S⇔D、质因数分解、格式菜单 |
| 统计 | 单变量全部统计量（n、Σx、Σx²、x̄、σ、s、min/Q1/Med/Q3/max）、频率列、双变量回归：线性、二次、对数、e 指数、ab 指数、乘方、逆回归，ŷ / x̂ 估计 |
| 分布 | **7 种**：二项 PD/CD、正态 PD/CD、逆正态 CD、泊松 PD/CD；支持变量与列表（最多 45 项）两种输入，结果 6 位有效数字并存入 Ans |
| 数据表格 | 45×5（A1:E45）、相对/绝对引用、`Sum/Min/Max/Mean(范围)`、循环引用检测、公式/数值视图、重新计算 |
| 函数表格 | f(x)/g(x)、复合函数（如 `g(x)=f(x)×2−x`）、开始/终止/步长、单函数 45 行、双函数 30 行 |
| 方程 | 2–4 元联立方程（唯一解/无解/无数解）、2–4 次多项式（Durand–Kerner，复数根可选）、二次顶点/三次极值、牛顿法 SOLVE |
| 不等式 | 2/3/4 次，> < ≥ ≤，区间解、无解、所有实数 |
| 复数 | a+bi / r∠θ、四则、幂、共轭、辐角、实部/虚部、模，格式菜单切换 |
| 基数 | 2/8/10/16 进制、32 位补码、and/or/xor/xnor/not/neg、位宽与分组显示 |
| 矩阵 | 1–4 阶、MatA–D、MatAns、加减乘、平方、逆、行列式、转置、单位阵 |
| 向量 | 2/3 维、VctA–D、点积、叉积、夹角、单位向量、模 |
| 比例 | A:B=X:D 与 A:B=C:X 两种形式 |

另有：47 个科学常数、40 条单位换算、角度单位（度/弧度/百分度）、Norm/Fix/Sci、工程符号、分数结果（假分数/带分数）、小数点与数字分隔符、复数格式、PWA 离线缓存。

> **反三角入口**：按「函数」键打开快捷面板，第一组就是 `sin⁻¹` / `cos⁻¹` / `tan⁻¹`（含双曲反函数）；按「目录」键则是完整命令/常数/单位/变量目录。也可以先按 SHIFT 再按 sin / cos / tan 直接输入。

![计算界面](docs/screenshots/calc.png)
![分数模板输入](docs/screenshots/rich-fraction-result.png)
![定积分模板输入](docs/screenshots/rich-integral-empty.png)
![函数菜单与反三角](docs/screenshots/func-menu.png)
![统计](docs/screenshots/stats.png)

## Android 安装包

不想自己构建/部署时，直接安装：

[`../ScientificCalculator-1.1.5.apk`](../ScientificCalculator-1.1.5.apk)（约 3.65 MB，Android 7+，应用名「科学计算器」，完全离线）

APK 是一个最小 WebView 容器，内嵌 `dist/` 的全部资源；包名 `com.fx999cw.app`。构建方式见 [`../android/README.md`](../android/README.md)。

## 快速开始

需要 Node.js 20+ 与 pnpm。

```bash
pnpm install
pnpm build
pnpm serve
```

打开 <http://127.0.0.1:4173>。手机与电脑在同一局域网时，可用 `HOST=0.0.0.0 pnpm serve` 后通过电脑 IP 访问；浏览器菜单里「添加到主屏幕」即可作为独立 App 使用，首次加载后离线可用。

> 本项目不使用打包器：`tsc` 输出原生 ES Modules，`index.html` 通过 import map 指向 `vendor/` 下的 Preact、KaTeX、decimal.js。因此构建产物可以直接放到任意静态服务器，也可以离线打开（Service Worker）。

### 测试

```bash
pnpm test          # 37 个单元测试（引擎 + 12 应用核心算法）
```

端到端测试需要本机安装 Microsoft Edge 与 `playwright-core`，并先启动 `pnpm serve`：

```bash
node scripts/functional.mjs   # 21 项交互断言：计算、统计、分布、方程、矩阵、向量、表格、基数、电子表格、SOLVE
node scripts/features.mjs     # 11 项：SHIFT 变量、目录、常数、单位、格式、弧度、离线
node scripts/key-audit.mjs    # 109 项：37 个按键、SHIFT 副功能、模板、计算、12 个应用
node scripts/template-check.mjs # 7 项：分数/带分数/定积分/求导/度分秒模板
```

## 实现说明

### 数值内核

- **decimal.js** 提供 23 位内部精度（对应真机 23 位内部运算），显示按 10 位有效数字舍入，范围 ±1×10⁻⁹⁹–9.999999999×10⁹⁹。
- 自研 BigInt 有理数影子（`src/engine/rational.ts`），在加减乘除、整数幂、完全平方根等场景保持精确分数，实现 Casio 风格 `1/3`、`2 1/3`、S⇔D 分数/小数切换。
- 自定义词法器/递归下降解析器支持隐式乘法、后缀 `! % ² ³ ⁻¹ ° ′ ″`、`×10^`、`∠`、`►`、比较运算、多语句与 `→A` 赋值。
- 矩阵、向量、统计、分布、方程、不等式、基数、比例、表格、电子表格均为独立纯函数模块，可单测。

### 界面

- **Preact** + **KaTeX**：输入支持分数、带分数、定积分、求导、度分秒的二维模板，结果用 KaTeX 渲染分数、根式、矩阵等排版。
- **按 fx-991CN CW II 实物重排**：上 3 行 6 列功能键（SHIFT 两列宽），下 4 行 5 列数字区；`EXE` 计算，`转换` 切换 S⇔D，变量 A–F/x/y/z 与 π/∠/i 全部放在数字键的 SHIFT 副功能；`SHIFT + ×` 定积分，`SHIFT + ÷` 求导，`SHIFT + 分数` 带分数。取消 ON/OK/方向键，点击算式或模板方框定位光标，屏幕右侧 ▲▼ 翻看历史。
- PWA：manifest、192/512 图标、Service Worker 离线缓存。

### 与真机的差异（务实取舍）

| 项目 | 说明 |
| --- | --- |
| 输入方式 | 分数、带分数、定积分、求导、度分秒使用像素风二维模板；其他函数仍用线性输入 |
| 精确根式/π | 不保留 `√2`、`π/3` 之类的符号结果，显示 10 位小数；可用「转换」在精确分数与小数间切换 |
| 二维码 | 真机把结果生成 QR 码供手机扫描，手机 App 无此必要，未实现 |
| 电子表格 | 未实现剪切/复制/公式填充/单元格 49 字节上限提示 |
| 运算验证 | 输入 `1+1=2` 会直接显示「真/假」，但没有独立的验证模式开关 |
| 系统设置 | 对比度、语言、自动关机等硬件相关项未实现；分辨率/显示格式已实现 |
| 矩阵 ref/rref | 说明书未列出，真机不支持，本实现也未在 UI 暴露 |

> 说明：真机说明书明确分布只有 7 种、回归只有 7 种、矩阵不支持 ref/rref、无循环小数。本项目按说明书实现，没有额外臆造功能。

## 目录结构

```
src/
  engine/            数值、解析、格式化
    num.ts           Decimal + 有理数影子 + 数学函数
    rational.ts      BigInt 分数
    expr.ts          词法/语法/求值（含积分、求和、求导、SOLVE、矩阵/向量）
    format.ts        Norm/Fix/Sci/ENG/分数/复数/矩阵/度分秒
    matrix.ts        矩阵与向量运算
    constants.ts     47 常数 + 40 单位换算
    apps/            统计、分布、方程、不等式、基数、比例、表格、电子表格
  ui/                Preact 界面（计算器、12 应用、键盘、目录）
  app.tsx            应用外壳与路由
  styles.css         ClassWiz 风格样式
scripts/             构建、静态服务器、截图/功能测试
tests/               单元测试
research/spec.md     按官方说明书整理的规格（含来源链接）
dist/                构建产物（可直接部署）
```

## 为什么没有直接 fork 现成的卡西欧模拟器

GitHub 上确实有成熟的 ClassWiz 模拟器（如 `CasioEmuX`、`CasioEmuNeo`、`991CN-X-CW-Decompilation`），但它们运行的是**受版权保护的固件 ROM**，分发 ROM 或衍生镜像存在法律风险；同时这些模拟器面向桌面（xmake/汇编/调试器），不适合手机 PWA。

因此本项目采用**净室实现**：只依据公开说明书整理功能规格，数值与算法自行实现，渲染与运行时使用成熟开源库：

- [Preact](https://github.com/preactjs/preact) — MIT
- [KaTeX](https://github.com/KaTeX/KaTeX) — MIT
- [decimal.js](https://github.com/MikeMcl/decimal.js) — MIT

## 资料来源

- 卡西欧官方说明书（fx-991CN CW / fx-999CN CW 共用）：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/>
- 应用列表：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/calculator_apps_and_menus/calculator_apps.html>
- 分布计算：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/distribution_calculations.html>
- 科学常数 / 单位换算 / 计算范围 / 统计 / 方程 / 不等式 / 矩阵 / 向量 / 基数 / 数据表格等页面见 `research/spec.md` 第 15 节。
- 常数取 CODATA 2018，换算系数取 NIST SP 811 (2008)。

## 声明

本项目是非官方、净室实现，与卡西欧计算机株式会社无关联。「CASIO」「ClassWiz」「fx-999CN CW」是其各自权利人的商标，仅用于说明兼容目标。项目不包含任何卡西欧固件、ROM、BIOS 或受版权保护的资料。
