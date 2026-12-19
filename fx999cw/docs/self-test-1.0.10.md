# 1.0.10 自检报告

测试对象：当前 `dist/` 构建的 **1.0.10**（与 `ScientificCalculator-1.0.10.apk` 同一份前端资源）。

## 本次键帽修正

- 乘号左上角定积分图标：`∫`、上下限框、被积式框重新用 flex 对齐，不再散开变形。
- 分数键左上角带分数角标：缩放到 58%，不再压住主分数图标。
- 右括号 `)` 左上角逗号：`top: -17px`，位于键帽顶部内侧，不贴边。
- 数字、函数、SHIFT 映射与模板输入行为不变。

## 自动化结果

| 测试 | 结果 |
|---|---|
| `scripts/key-audit.mjs` | **109 / 109** |
| `scripts/template-check.mjs` | **7 / 7** |
| `tests/engine.test.ts` | **20 / 20** |
| `tests/apps.test.ts` | **17 / 17** |
| `scripts/functional.mjs` | **21 / 21** |
| `scripts/features.mjs` | **11 / 11** |
| `scripts/ui-check.mjs` | **8 / 8** |
| `scripts/tutorial-check.mjs` | **14 / 14** |
| 历史箭头 / 点击定位 / 布局 | 通过 |

## APK

- 文件：`ScientificCalculator-1.0.10.apk`
- 大小：1,329,449 字节
- versionCode 11 / versionName 1.0.10
- SHA-256：`9D8262E70FDC255A940370849EF0D90FEBA8814903E74EB7FFC75AE6715B5E34`

未发现功能错误。
