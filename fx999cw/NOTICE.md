# NOTICE

## 非官方声明

本项目是独立、净室实现的科学计算器，目标是在手机上复现 CASIO fx-999CN CW 的**功能与操作习惯**。

- 与 CASIO Computer Co., Ltd. 无任何关联、赞助或背书。
- 「CASIO」「ClassWiz」「fx-999CN CW」等名称与标识归其权利人所有，此处仅用于说明兼容目标。
- 本项目**不包含**任何 CASIO 固件、ROM、BIOS、字库或拆解资料，也不包含从真机提取的资源。
- 界面、图标与排版为原创 CSS/SVG/Canvas 绘制。

## 第三方开源组件

| 组件 | 版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| [Preact](https://github.com/preactjs/preact) | 10.x | MIT | 轻量 UI 运行时 |
| [KaTeX](https://github.com/KaTeX/KaTeX) | 0.16.x | MIT | 数学公式排版（分数、根式、矩阵） |
| [decimal.js](https://github.com/MikeMcl/decimal.js) | 10.x | MIT | 23 位十进制高精度运算 |

`vendor/` 与 `dist/vendor/` 中的上述文件保留其原始版权与许可证声明。Preact、KaTeX、decimal.js 的完整许可证见各自 npm 包内的 `LICENSE`。

## 规格与数据来源

- CASIO 官方中文说明书（fx-991CN CW / fx-999CN CW）：
  <https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/>
- 47 个科学常数：CODATA 2018 推荐值。
- 40 条单位换算：NIST Special Publication 811 (2008)。
- 说明书整理稿见 `research/spec.md`，其中逐条标注了官方页面 URL 与「待确认」项。

## 参考过的开源项目（未使用其代码/资源）

- [CasioEmuX](https://github.com/LBPHacker/CasioEmuX) — nX-U8/100 模拟器
- [CasioEmuNeo](https://github.com/qiufuyu123/CasioEmuNeo) — ClassWiz 模拟器/汇编器
- [991CN-X-CW-Decompilation](https://github.com/Physics365/991CN-X-CW-Decompilation) — 拆解与模拟器资源

上述项目依赖真机 ROM 或拆解资料，且面向桌面调试环境，因此本项目仅将其作为「功能行为」参考，没有复制代码或资源。
