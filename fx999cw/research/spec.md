# CASIO fx-999CN CW 功能规格（供手机计算器 App 开发参考）

> 整理来源：卡西欧官方中文说明书网站（fx-991CN CW 与 fx-999CN CW **共用**同一份说明书；fx-999CN CW 额外具备「分布」「数据表格」两个应用）。
> 说明书根目录：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/>
> 整理日期：2026-12-11
>
> 说明：
> 1. 本文件所有条目均来自上述说明书页面正文；凡说明书未写明或本节无法核实的，标注「待确认」。
> 2. 说明书页面中的按键、公式多用图片表示，本文件只记录文字可确认的内容；按键图片对应的中文键名未能逐一核实。
> 3. **重要差异提示**：任务书中假设的「几何分布 / 超几何分布」「三次、四次回归」「Logistic 回归」在本机型说明书中**均未出现**，详见第 2、5 节，开发时不要按假设实现。

---

## 0. 结论速览

| 项目 | 结论 |
| --- | --- |
| 计算器应用数 | **12 个**（fx-991CN CW 为 10 个，无「分布」「数据表格」） |
| 分布类型 | **7 种**：二项 PD/CD、正态 PD/CD、逆正态 CD、泊松 PD/CD |
| 科学常数 | **47 个**，分 6 类，基于 CODATA (2018) |
| 单位转换命令 | **40 条**，分 9 类 |
| 回归类型 | **7 种**：一次、二次、对数、e 指数、ab 指数、乘方、逆 |
| 联立方程 | 最大 **4 元**；多项式方程最大 **4 次**；另有牛顿法「求解方程」 |
| 不等式 | 二次 / 三次 / 四次，符号 >、<、≥、≤ |
| 矩阵 | 最大 **4×4**，4 个矩阵变量 + MatAns |
| 向量 | **2 维 / 3 维**，4 个向量变量 + VctAns |
| 基数 | 十进制 / 十六进制 / 二进制 / 八进制，**32 位** |
| 数据表格 | **45 行 × 5 列**（A1:E45） |
| 函数表格 | 最多 **45 行**（单函数）或 **30 行**（双函数） |
| 显示 | 内部 23 位运算，显示 10 位有效数字；计算范围 ±1×10⁻⁹⁹ ~ ±9.999999999×10⁹⁹ |

---

## 1. 12 个计算器应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/calculator_apps_and_menus/calculator_apps.html>

主屏幕以图标网格列出全部应用，用方向键选择后按 OK/EXE 进入。带「运算验证」能力的应用：计算、函数表格、方程、复数（说明书中标 * 者）。

| # | 应用名称 | 用途（说明书原文） | 关键子功能 |
| --- | --- | --- | --- |
| 1 | 计算 | 基本算术运算 | 四则、分数/带分数、乘方与根、π 与 e、Ans 与变量（A–F、x、y、z）、计算历史与重放、格式菜单转换（标准/小数/质因数分解/假分数/带分数/工程记数法/六十进制/代数形式/极坐标形式）、多语句与赋值、化简（Simp）、运算验证、工具菜单 |
| 2 | 统计 | 统计和回归计算 | 单变量 / 双变量数据编辑器；Freq 频率列（可开关）；数据排序（x、y、Freq 升/降序）；插入/删除行；单变量结果屏、双变量结果屏、回归计算结果屏；统计计算屏可调用统计变量；单变量正态分布函数 P(、Q(、R(、t；回归估计值 ŷ、x̂（二次回归 x̂₁、x̂₂） |
| 3 | 分布（仅 fx-999CN CW） | 分布计算 | 7 种分布类型；x 可「列表」批量输入（最多 45 项）或「变量」单个输入；参数输入屏→结果屏；结果存 Ans；精度最高 6 位有效数字 |
| 4 | 数据表格（仅 fx-999CN CW） | 电子数据表计算 | 45 行 × 5 列（A1:E45）；常数/公式（= 开头）；相对引用与绝对引用（$A1、A$1、$A$1）；剪切/复制粘贴；公式填充、数值填充；专用命令 Min/Max/Mean/Sum；自动计算开关、显示「公式/数值」、重新计算；单元格最多 49 字节 |
| 5 | 函数表格 | 使用一个或两个函数生成数表 | f(x)、g(x) 定义方程注册（含复合函数）；表格类型 f(x),g(x) / f(x) / g(x)；表格范围（开始值、终止值、步长）；x 列按「上方单元格 ± 步长」快速填值；运算验证：逐个核对 f(x)/g(x) 值 True/False |
| 6 | 方程 | 联立方程式、高阶方程式、求解方程 | 线性方程组（2–4 个未知数）；多项式方程（二次/三次/四次，可开关复数根）；求解方程（牛顿法，可设初值）；二次方程附极值坐标，三次方程附局部极值坐标；运算验证（仅 2 元联立、二次多项式） |
| 7 | 不等式 | 不等式计算 | 二次/三次/四次不等式；四种符号 >、<、≥、≤；解为空显示「无解」，恒成立显示「所有实数」 |
| 8 | 复数 | 复数计算 | 输入 a+bi 或 r∠θ；四则、幂；共轭复数、辐角、实部提取、虚部提取、Abs；格式菜单转换代数形式↔极坐标形式；θ 范围 −180°<θ≤180°；运算验证 |
| 9 | 基数 | 涉及特定记数系统的计算 | 十进制/十六进制/二进制/八进制切换；进制前缀 d/h/b/o；位运算 Neg、Not、and、or、xor、xnor；32 位输入输出范围 |
| 10 | 矩阵 | 矩阵计算 | 最大 4×4；MatA–MatD 四个矩阵变量 + MatAns；矩阵编辑器；行列式、逆矩阵、转置、单位矩阵、平方、立方、加减乘、Abs |
| 11 | 向量 | 向量计算 | 2 维/3 维；VctA–VctD 四个向量变量 + VctAns；加、减、数量积（点积）、向量积（叉积）、两向量夹角、单位向量、Abs（模） |
| 12 | 比例 | 比例式计算 | A:B=X:D 与 A:B=C:X 两种形式；求 X；系数为 0 报数学错误 |

---

## 2. 分布应用（仅 fx-999CN CW）

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/distribution_calculations.html>

### 2.1 支持的分布类型（**共 7 种**，说明书表格原文）

| # | 分布计算类型 | 菜单项 | 参数 |
| --- | --- | --- | --- |
| 1 | 二项概率密度 | 二项概率密度 | x（数据）、N（试验次数）、p（成功概率，0≤p≤1） |
| 2 | 二项累积分布 | 二项累积分布 | x（数据）、N、p |
| 3 | 正态概率密度 | 正态概率密度 | x（数据）、μ（总体平均值）、σ（总体标准差，σ>0） |
| 4 | 正态累积分布 | 正态累积分布 | 下限、上限、μ、σ |
| 5 | 逆正态累积分布 | 反正态累积分布 | 区域（概率值，0≤区域≤1）、μ、σ；**尾部设置始终为左侧** |
| 6 | 泊松概率密度 | 泊松概率密度 | x（数据）、λ（平均值） |
| 7 | 泊松累积分布 | 泊松累积分布 | x（数据）、λ |

### 2.2 交互细节

- 进入应用先选分布类型；二项/泊松类会再问 x 的输入方式：`[列表]`（批量，显示列表屏，最多 **45** 项）或 `[变量]`（单个 x）。
- **正态概率密度、正态累积分布、反正态累积分布**的 x 输入方式固定为「变量」，不出现列表/变量菜单。
- 列表屏列：分布类型、当前值、数据 (x)、计算结果 (P)；越界数据在该行显示「错误」。
- 「变量」方式的结果存入 Ans；参数名保留最后一次输入值（跨分布共享，如 N 在二项 PD 与 CD 间共用）。
- 分布计算精度：**最高 6 位有效数字**。
- 编辑列表会清除全部计算结果。

> ⚠️ **差异提示**：说明书**没有**列出「几何分布（Geometric）」「超几何分布（Hypergeometric）」「指数分布」「均匀分布」等类型。若 App 需要这些分布，属于**超出本机型功能**的扩展（待确认是否有意扩展）。

---

## 3. 科学常数（47 个）

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/scientific_constants.html>

- 说明书原文：「计算器带有 **47 个**内置科学常数。这些值基于 **CODATA (2018)** 推荐值。」
- 输入路径：`CATALOG` → [科学常数] → 选类别 → 选常数 → `EXE`。
- 说明书页面**只列符号与分类，未列数值与单位**；下表数值按 CODATA 2018 补全，单位按 SI 标注，**逐位数值待与实物核对（待确认）**。

### 3.1 通用常数（9 个）

| # | 符号 | 名称 | 数值（CODATA 2018，待确认） | 单位 |
| --- | --- | --- | --- | --- |
| 1 | h | 普朗克常数 | 6.62607015×10⁻³⁴ | J·s |
| 2 | ℏ | 约化普朗克常数（h/2π） | 1.054571817×10⁻³⁴ | J·s |
| 3 | c | 真空中的光速 | 299792458 | m/s |
| 4 | ε₀ | 真空电容率 | 8.8541878128×10⁻¹² | F/m |
| 5 | μ₀ | 真空磁导率 | 1.25663706212×10⁻⁶ | H/m |
| 6 | Z₀ | 真空特性阻抗 | 376.730313668 | Ω |
| 7 | G | 万有引力常数 | 6.67430×10⁻¹¹ | m³/(kg·s²) |
| 8 | l_P | 普朗克长度 | 1.616255×10⁻³⁵ | m |
| 9 | t_P | 普朗克时间 | 5.391247×10⁻⁴⁴ | s |

### 3.2 电磁常数（7 个）

| # | 符号 | 名称 | 数值（待确认） | 单位 |
| --- | --- | --- | --- | --- |
| 10 | μ_N | 核磁子 | 5.0507837461×10⁻²⁷ | J/T |
| 11 | μ_B | 玻尔磁子 | 9.2740100783×10⁻²⁴ | J/T |
| 12 | e | 基本电荷 | 1.602176634×10⁻¹⁹ | C |
| 13 | Φ₀ | 磁通量子 | 2.067833848×10⁻¹⁵ | Wb |
| 14 | G₀ | 电导量子 | 7.748091729×10⁻⁵ | S |
| 15 | K_J | 约瑟夫森常数 | 483597.8484×10⁹ | Hz/V |
| 16 | R_K | 冯·克利青常数 | 25812.80745 | Ω |

### 3.3 原子与核常数（17 个）

| # | 符号 | 名称 | 数值（待确认） | 单位 |
| --- | --- | --- | --- | --- |
| 17 | m_p | 质子质量 | 1.67262192369×10⁻²⁷ | kg |
| 18 | m_n | 中子质量 | 1.67492749804×10⁻²⁷ | kg |
| 19 | m_e | 电子质量 | 9.1093837015×10⁻³¹ | kg |
| 20 | m_μ | μ 子质量 | 1.883531627×10⁻²⁸ | kg |
| 21 | a₀ | 玻尔半径 | 5.29177210903×10⁻¹¹ | m |
| 22 | α | 精细结构常数 | 7.2973525693×10⁻³ | （无量纲） |
| 23 | r_e | 经典电子半径 | 2.8179403262×10⁻¹⁵ | m |
| 24 | λ_C | 电子康普顿波长 | 2.42631023867×10⁻¹² | m |
| 25 | γ_p | 质子旋磁比 | 2.6752218744×10⁸ | s⁻¹·T⁻¹ |
| 26 | λ_Cp | 质子康普顿波长 | 1.32140985539×10⁻¹⁵ | m |
| 27 | λ_Cn | 中子康普顿波长 | 1.31959090581×10⁻¹⁵ | m |
| 28 | R_∞ | 里德伯常数 | 10973731.568160 | m⁻¹ |
| 29 | μ_p | 质子磁矩 | 1.41060679736×10⁻²⁶ | J/T |
| 30 | μ_e | 电子磁矩 | −9.2847647043×10⁻²⁴ | J/T |
| 31 | μ_n | 中子磁矩 | −9.6623651×10⁻²⁷ | J/T |
| 32 | μ_μ | μ 子磁矩 | −4.49044830×10⁻²⁶ | J/T |
| 33 | m_τ | τ 子质量 | 3.16754×10⁻²⁷ | kg |

### 3.4 物理与化学常数（9 个）

| # | 符号 | 名称 | 数值（待确认） | 单位 |
| --- | --- | --- | --- | --- |
| 34 | m_u | 原子质量常数 | 1.66053906660×10⁻²⁷ | kg |
| 35 | F | 法拉第常数 | 96485.33212 | C/mol |
| 36 | N_A | 阿伏伽德罗常数 | 6.02214076×10²³ | mol⁻¹ |
| 37 | k | 玻尔兹曼常数 | 1.380649×10⁻²³ | J/K |
| 38 | V_m | 理想气体摩尔体积（273.15 K, 101.325 kPa） | 22.41396954×10⁻³ | m³/mol |
| 39 | R | 摩尔气体常数 | 8.314462618 | J/(mol·K) |
| 40 | c₁ | 第一辐射常数 | 3.741771852×10⁻¹⁶ | W·m² |
| 41 | c₂ | 第二辐射常数 | 1.438776877×10⁻² | m·K |
| 42 | σ | 斯特藩-玻尔兹曼常数 | 5.670374419×10⁻⁸ | W/(m²·K⁴) |

### 3.5 采用值（4 个）

| # | 符号 | 名称 | 数值 | 单位 |
| --- | --- | --- | --- | --- |
| 43 | g_n | 标准重力加速度 | 9.80665 | m/s² |
| 44 | atm | 标准大气压 | 101325 | Pa |
| 45 | R_K−90 | 冯·克利青常数（1990 采用值） | 25812.807（待确认） | Ω |
| 46 | K_J−90 | 约瑟夫森常数（1990 采用值） | 483597.9×10⁹（待确认） | Hz/V |

### 3.6 其他（1 个）

| # | 符号 | 名称 | 数值 | 单位 |
| --- | --- | --- | --- | --- |
| 47 | t | 摄氏温度 | 273.15 | K |

合计：9+7+17+9+4+1 = **47 个**（与说明书「47 个」一致）。

---

## 4. 单位转换（40 条命令）

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/unit_conversions.html>

- 输入路径：输入数值 → `CATALOG` → [单位换算] → 选类别 → 选命令 → `EXE`。
- 说明书：「转换公式数据以 **NIST 特别出版物 811 (2008)** 为基础。」
- 换算系数为标准定义值；Casio 内部显示精度可能与之有末位差异（待确认）。

### 4.1 长度（12）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 1 | in→cm | 1 in = 2.54 cm |
| 2 | cm→in | 1 cm = 1/2.54 in |
| 3 | ft→m | 1 ft = 0.3048 m |
| 4 | m→ft | 1 m = 1/0.3048 ft |
| 5 | yd→m | 1 yd = 0.9144 m |
| 6 | m→yd | 1 m = 1/0.9144 yd |
| 7 | mile→km | 1 mile = 1.609344 km |
| 8 | km→mile | 1 km = 1/1.609344 mile |
| 9 | n mile→m | 1 海里 = 1852 m |
| 10 | m→n mile | 1 m = 1/1852 海里 |
| 11 | pc→km | 1 pc ≈ 3.085677581×10¹³ km（待确认） |
| 12 | km→pc | 1 km ≈ 3.24078×10⁻¹⁷ pc（待确认） |

### 4.2 面积（2）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 13 | acre→m² | 1 acre = 4046.8564224 m² |
| 14 | m²→acre | 1 m² = 1/4046.8564224 acre |

### 4.3 体积（4）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 15 | gal(US)→L | 1 gal(US) = 3.785411784 L |
| 16 | L→gal(US) | 1 L = 1/3.785411784 gal(US) |
| 17 | gal(UK)→L | 1 gal(UK) = 4.54609 L |
| 18 | L→gal(UK) | 1 L = 1/4.54609 gal(UK) |

### 4.4 质量（4）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 19 | oz→g | 1 oz = 28.349523125 g |
| 20 | g→oz | 1 g = 1/28.349523125 oz |
| 21 | lb→kg | 1 lb = 0.45359237 kg |
| 22 | kg→lb | 1 kg = 1/0.45359237 lb |

### 4.5 速度（2）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 23 | km/h→m/s | 1 km/h = 1/3.6 m/s |
| 24 | m/s→km/h | 1 m/s = 3.6 km/h |

### 4.6 压强（8）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 25 | atm→Pa | 1 atm = 101325 Pa |
| 26 | Pa→atm | 1 Pa = 1/101325 atm |
| 27 | mmHg→Pa | 1 mmHg ≈ 133.322387415 Pa |
| 28 | Pa→mmHg | 1 Pa ≈ 1/133.322387415 mmHg |
| 29 | kgf/cm²→Pa | 1 kgf/cm² = 98066.5 Pa |
| 30 | Pa→kgf/cm² | 1 Pa = 1/98066.5 kgf/cm² |
| 31 | lbf/in²→kPa | 1 lbf/in² ≈ 6.894757293 kPa |
| 32 | kPa→lbf/in² | 1 kPa ≈ 1/6.894757293 lbf/in² |

### 4.7 能量（4）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 33 | kgf·m→J | 1 kgf·m = 9.80665 J |
| 34 | J→kgf·m | 1 J = 1/9.80665 kgf·m |
| 35 | J→cal₁₅ | 1 J ≈ 0.238873 cal₁₅（即 1 cal₁₅ ≈ 4.18580 J，待确认） |
| 36 | cal₁₅→J | 1 cal₁₅ ≈ 4.18580 J（待确认） |

### 4.8 功率（2）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 37 | hp→kW | 1 hp ≈ 0.745699872 kW（待确认） |
| 38 | kW→hp | 1 kW ≈ 1.34102209 hp（待确认） |

### 4.9 温度（2）

| # | 命令 | 换算关系 |
| --- | --- | --- |
| 39 | °F→°C | °C = (°F − 32) × 5/9 |
| 40 | °C→°F | °F = °C × 9/5 + 32 |

> 计数说明：4.1–4.9 合计 **12+2+4+4+2+8+4+2+2 = 40 条**，与说明书页面表格逐项计数一致。

---

## 5. 统计应用：回归类型与 1 变量统计量

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/statistical_calculations.html>

### 5.1 支持的回归类型（**7 种**，说明书「支持的回归类型列表」）

| # | 回归类型 | 回归方程 / 菜单项 |
| --- | --- | --- |
| 1 | 线性回归 | y = ax + b |
| 2 | 二次回归 | y = ax² + bx + c |
| 3 | 对数回归 | y = a + b·ln(x) |
| 4 | e 指数回归 | y = a·e^(bx) |
| 5 | ab 指数回归 | y = a·b^x |
| 6 | 乘方回归 | y = a·x^b |
| 7 | 逆回归 | y = a + b/x |

> ⚠️ 说明书**未列出**三次回归、四次回归、Logistic 回归——本机型不支持（待确认是否需在 App 中额外提供）。
> 二次回归返回 a、b、c 及 x̂₁、x̂₂；非二次回归返回 a、b、r 及 x̂。

### 5.2 数据容量

| 统计编辑器列结构 | 最大行数 |
| --- | --- |
| 1 列（x） | 160 行 |
| 2 列（x, Freq 或 x, y） | 80 行 |
| 3 列（x, y, Freq） | 53 行 |

### 5.3 1 变量统计量（单变量结果屏 / 统计计算屏可调用）

| 变量 | 含义 |
| --- | --- |
| Σx | 样本数据之和 |
| Σx² | 样本数据平方和 |
| x̄ | 平均值 |
| σ²x | 总体方差 |
| σx | 总体标准差 |
| s²x | 样本方差 |
| sx | 样本标准差 |
| n | 项数 |
| min(x) | 最小值 |
| Q1 | 第一四分位数 |
| Med | 中位数 |
| Q3 | 第三四分位数 |
| max(x) | 最大值 |

另：单变量可用正态分布函数 `P(`、`Q(`、`R(`、`t`（t 为标准化变量，用 x̄ 与 σx 计算）。

### 5.4 双变量统计量

Σx、Σy、Σx²、Σy²、Σxy、Σx³、Σx²y、Σx⁴、x̄、ȳ、σ²x、σ²y、σx、σy、s²x、s²y、sx、sy、n、min(x)、min(y)、max(x)、max(y)，以及回归量 a、b、c（二次）、r、x̂、ŷ、x̂₁、x̂₂。

---

## 6. 方程与不等式

### 6.1 方程应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/equation_calculations.html>

| 功能 | 支持范围 | 说明 |
| --- | --- | --- |
| 线性方程组（联立方程） | **2 元、3 元、4 元**（最大 4 元） | 系数编辑器输入；显示 x、y、z（及第 4 未知数）；唯一解/无解/无数解判定（待确认具体提示文案） |
| 多项式方程 | **二次 ax²+bx+c、三次 ax³+bx²+cx+d、四次 ax⁴+bx³+cx²+dx+e**（最大 4 次） | 可开关「复数根」（初始为开）；关时复数解显示「无实根」 |
| 求解方程 | 形如 y=x+5、x=sin(A)、xy+C 的方程（视为 =0） | **牛顿法**求近似解；可指定求解变量与初值；解始终以小数显示；显示 (左边)−(右边) 残差；可「继续」迭代或「退出」 |

补充：
- 二次方程解后附 y=ax²+bx+c 的**最小值/最大值坐标 (x, y)**；三次方程在存在局部极值时附局部极值坐标，否则显示「无极值」；四次方程仅给解。
- 多项式解可用格式菜单在 a+bi 与 r∠θ 之间转换。
- 运算验证**不可用**于：3 元/4 元联立、三次/四次多项式、求解方程（会提示「运算验证不可用」）。

### 6.2 不等式应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/inequality_calculations.html>

| 项目 | 内容 |
| --- | --- |
| 次数 | **二次、三次、四次** |
| 不等号类型 | **>、<、≥、≤**（先选次数，再选符号及方向） |
| 特殊结果 | 无解 → 显示「无解」；恒成立 → 显示「所有实数」 |
| 显示差异 | 非「数学输入/数学输出」时，解以另一种区间写法显示（待确认具体格式） |

---

## 7. 矩阵与向量

### 7.1 矩阵应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/matrix_calculations.html>

| 项目 | 内容 |
| --- | --- |
| 最大维度 | **4 行 × 4 列** |
| 矩阵变量 | MatA、MatB、MatC、MatD（内容跨应用保留，AC/关机/复位清除） |
| 答案存储器 | MatAns（结果为矩阵时自动存入） |
| 支持的运算 | 加、减、乘；矩阵平方（MatA²）、矩阵立方（MatA³）；逆矩阵（仅方阵，行列式非 0）；行列式 Det（仅方阵）；转置 Trn；单位矩阵 Identity(n)，**n = 1–4**；Abs（逐元素绝对值） |
| 编辑器 | 行数/列数设置屏（可选 1–4 行、1–4 列）；元素编辑；显示各变量状态（如「2×2」或「无」） |
| 约束 | 加减要求维数相同；乘法要求前列数=后行数；非方阵求逆/行列式出错 |

> 说明书**未列出** ref（行阶梯形）、rref（行最简形）命令 → 本机型不支持（待确认）。

### 7.2 向量应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/vector_calculations.html>

| 项目 | 内容 |
| --- | --- |
| 维度 | **2 维 / 3 维** |
| 向量变量 | VctA、VctB、VctC、VctD |
| 答案存储器 | VctAns |
| 支持的运算 | 加、减、数乘；数量积（点积）VctA·VctB；向量积（叉积）VctA×VctB；两向量夹角 Angle(VctA, VctB)；单位向量 UnitV；Abs（模） |
| 约束 | 加减、点积、叉积、夹角均要求两向量维度相同 |

---

## 8. 基数应用

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/base-n_calculations.html>

| 项目 | 内容 |
| --- | --- |
| 进制 | **十进制 / 十六进制 / 二进制 / 八进制**（用 FORMAT 键循环切换） |
| 位宽 | **32 位**（有符号范围） |
| 数值下标 | 显示时带基数下标（如 1₂、1₁₆） |
| 进制前缀命令 | `d(`、`h(`、`b(`、`o(`，可在数值前临时指定基数 |
| 逻辑/负运算 | **Neg、Not、and、or、xor、xnor**（CATALOG → [位运算]） |
| 不支持 | 小数（十进制）值与幂指数输入；结果有小数部分时被截断 |
| 负数处理 | 二进制/八进制/十六进制负数按 2 的补码转换回原基数；十进制仅加负号 |

输入/输出范围（说明书原文）：

| 基数 | 范围 |
| --- | --- |
| 二进制 | 正：0000 0000 0000 0000 0000 0000 0000 0000 ≤ x ≤ 0111 1111 1111 1111 1111 1111 1111 1111；负：1000 … ≤ x ≤ 1111 … |
| 八进制 | 正：00000000000 ≤ x ≤ 17777777777；负：20000000000 ≤ x ≤ 37777777777 |
| 十进制 | −2147483648 ≤ x ≤ 2147483647 |
| 十六进制 | 正：00000000 ≤ x ≤ 7FFFFFFF；负：80000000 ≤ x ≤ FFFFFFFF |

---

## 9. 函数表格 / 比例 / 复数 / 数据表格

### 9.1 函数表格

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/creating_a_number_table.html>

| 项目 | 内容 |
| --- | --- |
| 函数 | f(x)、g(x) 两个定义方程（支持复合函数，如 g(x)=f(x)×2−x） |
| 表格类型 | `f(x),g(x)`（默认）、`f(x)`、`g(x)` |
| 最大行数 | 单函数 **45 行**；双函数 **30 行** |
| 表格范围 | 开始值、终止值、步长 |
| 快捷输入 | 在 x 列按 + / − / EXE，按「上方单元格值 ± 步长」自动填值 |
| 自动更新 | 改范围、改定义方程、输入新 x 时自动重算；改角度单位、变量值变化、复合函数引用变化时需手动 [重新计算] |
| 运算验证 | 逐个输入 f(x)/g(x) 值判定 True/False；启用时清空 f/g 列 |

### 9.2 比例

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/ratio.html>

| 项目 | 内容 |
| --- | --- |
| 形式 | `A:B=X:D`、`A:B=C:X`（可切换） |
| 输入 | 系数编辑器输入 A、B、C/D |
| 输出 | X 的值；系数为 0 时数学错误 |
| 其他 | 结果可存变量；返回系数编辑器后系数复位为 0 的触发条件见说明书 |

### 9.3 复数

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/complex_number_calculations.html>

| 项目 | 内容 |
| --- | --- |
| 输入形式 | 代数形式 a+bi（i 键或 CATALOG）、极坐标形式 r∠θ |
| 运算 | 四则、整数次幂（−1×10¹⁰ < n < 1×10¹⁰）、Abs |
| 函数 | 共轭复数 Conjg、辐角 Arg、实部提取 ReP、虚部提取 ImP |
| 显示格式 | 设置项「复数结果」：a+bi 或 r∠θ；θ 范围 −180°<θ≤180° |
| 格式转换 | 格式菜单：代数形式(a+bi) ↔ 极坐标形式(r∠θ) |
| 运算验证 | 可验证含复数的等式；含复数的不等式报数学错误 |

### 9.4 数据表格（电子表格，仅 fx-999CN CW）

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/using_spreadsheet.html>

| 项目 | 内容 |
| --- | --- |
| 规模 | **45 行 × 5 列**，单元格 A1–E45 |
| 内容类型 | 常数（数值或表达式，如 7+3、sin30、A1×2）与公式（以 `=` 开头） |
| 单元格容量 | 编辑时最多 **49 字节**；常数确认后占 14 字节，公式占「输入字节数+15」 |
| 引用 | 相对引用 A1；绝对引用 $A1、A$1、$A$1（CATALOG → [数据表格] → [$]） |
| 专用命令 | Min(、Max(、Mean(、Sum(，语法 `命令(起始:结束)`；另有 `:` 区域符号、数据抓取命令 |
| 批量输入 | 公式填充（Fill Formula）、数值填充（Fill Value），按范围批量填 |
| 编辑 | 编辑单元格、剪切&粘贴、复制&粘贴、删除单元格、全部删除 |
| 设置项 | 自动计算（开/关）、显示单元格（公式/数值） |
| 重新计算 | [重新计算] 手动触发；改角度单位、变量更新、f/g 定义更新后需手动重算 |
| 数据保留 | 关机或按 AC 会清除全部表格内容 |

---

## 10. 设置项清单

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/calculator_apps_and_menus/using_the_settings_menu.html>

### 10.1 计算设置（8 项）

| # | 设置项 | 可选值（◆=初始默认） | 说明 |
| --- | --- | --- | --- |
| 1 | 输入/输出 | 数学输入/数学输出◆；数学输入/小数输出；线性输入/线性输出；线性输入/小数输出 | 决定自然书写显示与结果格式 |
| 2 | 角度单位 | 度(D)◆；弧度(R)；百分度(G) | 三角函数/坐标转换/复数极角 |
| 3 | 显示格式 | 位数(Fix) 0–9；科学(Sci) 1–10；常规(Norm) 1◆ / Norm 2 | 小数位数、有效位数、指数切换阈值（Norm1：10⁻²>|x| 或 |x|≥10¹⁰；Norm2：10⁻⁹>|x| 或 |x|≥10¹⁰） |
| 4 | 工程符号 | 开；关◆ | 开启后显示 E 指示符 |
| 5 | 分数结果 | 带分数；假分数◆ | 结果显示为带分数或假分数 |
| 6 | 复数结果 | a+bi◆；r∠θ | 影响复数应用与多项式复数解 |
| 7 | 小数点显示 | 句点◆；逗号 | 逗号作小数点时分隔符变为分号 |
| 8 | 数字分隔符 | 开；关◆ | 结果是否三位分组 |

### 10.2 系统设置（3 项）

| # | 设置项 | 可选值 | 说明 |
| --- | --- | --- | --- |
| 9 | 对比度 | — | 方向键上下调整 |
| 10 | 语言 | English；中文◆ | 菜单与消息语言 |
| 11 | 多行 字体 | 普通字体◆；小字体 | 线性模式下普通 4 行、小字体 6 行 |

### 10.3 复位（3 项）

| # | 菜单项 | 作用 |
| --- | --- | --- |
| 12 | 设置 & 数据 | 初始化除对比度/语言外的所有设置，清空变量存储器及 Ans 以外数据 |
| 13 | 变量存储器 | 清除所有变量 |
| 14 | 全部初始化 | 恢复出厂（含对比度与语言？说明书中「设置 & 数据」明确除外对比度与语言；「全部初始化」待确认） |

---

## 11. 键盘按键布局（fx-999CN CW 正面）

**结论：未知（待确认）。**

说明与依据：
- 说明书全篇以**按键图片**（如 `img/key/0068.png`）表示按键，正文未以文字给出键名，也未提供「按行列出」的键盘图或表格。
- 产品页 <https://www.casio.com.cn/scientific-calculators/product.FX-999CNCW-WE/> 仅提供位图产品照（`fx-999CN-CW-GN.png`），没有可读的按键文字说明；本次会话环境无法下载图片做 OCR（沙箱禁止直接外网访问），因此无法据图转录。
- 说明书正文可**行为性确认**存在以下功能键（名称待确认，仅列其功能）：
  - 主屏幕键（显示应用图标列表）
  - `SHIFT` 类转换键（按后再按第二键执行键上方左侧的备用功能）
  - 目录键（CATALOG，打开命令/函数/符号菜单）
  - 设置键（SETTINGS，打开 计算设置/系统设置/复位）
  - 工具键（TOOLS，应用专属功能与设置）
  - 格式键（FORMAT，结果格式转换菜单）
  - 变量键（VARIABLE，变量列表）
  - `AC`（全清）、`DEL`（删除）、`OK/EXE`（确认/执行）
  - 方向键 4 个（上、下、左、右）
  - 翻页键 2 个（上翻、下翻）
  - 数字键 0–9、小数点、`+ − × ÷`、`(` `)`、`=`、`×10^x`
- 建议开发前补充：以产品页实物图或说明书 PDF（<https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-zh-cn/f/fx-991CNCW_999CNCW_CN.pdf>）封面内页的键盘示意图为准，人工录入 5 行 × 6 列（待确认行列数）键位。

---

## 12. 计算模式支持的特殊输入

来源：说明书「高级计算」各页与「基本计算」各页（见各行 URL）。

| # | 功能 | 输入方式（说明书） | 限制 / 说明 | 来源 |
| --- | --- | --- | --- | --- |
| 1 | 分数 a/b | `a/b` 键（或 `7 ÷ 3`） | 分数结果显示要求整数+分子+分母总位数 ≤ 10（含分隔符），否则转小数 | [分数计算](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/basic_calculations/fraction_calculations.html) |
| 2 | 带分数 | `SHIFT` + `a/b` | 同上；可用格式菜单在假分数/带分数间转换 | 同上 |
| 3 | 根号 √ | `√` 键；n 次根 `SHIFT`+`√`（`x√`） | √x：0 ≤ x < 1×10¹⁰⁰；√ 表结果形式有专门范围（a<100、b<1000 等） | [乘方、乘方根和倒数](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/basic_calculations/powers_power_roots_and_reciprocals.html) |
| 4 | 幂 | `x²`、`^`、`×10^x`（EXP） | x²：|x|<1×10⁵⁰；x^y 范围见计算范围页 | 同上 |
| 5 | 倒数 | `SHIFT`+`^`（x⁻¹） | |x|<1×10¹⁰⁰，x≠0 | 同上 |
| 6 | 积分 ∫ | CATALOG → [函数与分析] → [积分(∫)] | 高斯-克朗罗德法；可带 tol（默认 1×10⁻¹⁰，最小 1×10⁻²²）；三角函数需弧度 | [函数分析](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/function_analysis.html) |
| 7 | 求和 Σ | CATALOG → [函数与分析] → [求和(Σ)] | a、b 为整数，−1×10¹⁰ < a ≤ b < 1×10¹⁰ | 同上 |
| 8 | 求导 d/dx | CATALOG → [函数与分析] → [导数(d/dx)] | 数值微分；tol 默认 1×10⁻¹⁶，≥1×10⁻²²；数学输入下语法 d/dx(f(x))\|x=a | 同上 |
| 9 | 绝对值 Abs | CATALOG → [数值计算] → [绝对值] | 实数；对矩阵/向量为逐元素/模 | [算术运算](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/numeric_calculations.html) |
| 10 | 对数（常用/自然/任意底） | `log`、`ln`、logab（`SHIFT`+`log` 或 [对数(logab)]） | log 默认底 10；logab 需数学输入模式 | [函数分析](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/function_analysis.html) |
| 11 | 复数 i / ∠ | `i` 键、`∠` 键；或 CATALOG → [复数] | 复数应用内；结果格式由设置决定 | [复数计算](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/complex_number_calculations.html) |
| 12 | 工程符号 | CATALOG → [工程符号] | 11 种：m、μ、n、p、f、k、M、G、T、P、E | [工程符号](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/engineering_symbols.html) |
| 13 | 循环小数 | **说明书中未出现**；格式菜单也无「循环小数」项 | 判定：本机型**不支持**循环小数输入/显示（待确认） | [格式菜单](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/changing_calculation_result_format/using_the_format_menu.html) |
| 14 | 百分号 % | CATALOG → [概率] → [%] | 复数应用不能输入 % | [概率](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/probability.html) |
| 15 | 阶乘 ! | CATALOG → [概率] → [阶乘(!)] | 0 ≤ x ≤ 69（整数） | 同上 |
| 16 | 排列/组合 nPr、nCr | `SHIFT`+`×`（nPr）、`SHIFT`+`÷`（nCr） | 0≤n<1×10¹⁰、0≤r≤n，结果 <1×10¹⁰⁰ | 同上 |
| 17 | 随机数 Ran# | CATALOG → [概率] → [随机数] | 0.000–0.999；数学输入下以分数显示；不能用于「求解方程」 | 同上 |
| 18 | 随机整数 RanInt# | CATALOG → [概率] → [随机整数] | RanInt#(a,b)，a<b，|a|、|b|<1×10¹⁰ | 同上 |
| 19 | 坐标转换 Pol/Rec | CATALOG → [角度/坐标转换/六十进制] → [直角坐标转换为极坐标]/[极坐标转换为直角坐标] | 结果存入变量 x、y；θ 范围 −180°<θ≤180°；仅计算/统计/矩阵/向量（计算应用需关闭运算验证） | [角度单位、极坐标/直角坐标、六十进制](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/angle_unit.html) |
| 20 | 度分秒 °'″ | `SHIFT`+`x²`（°’”）或 CATALOG → [度分秒] | 60 进制转换；秒显示带 ±1 误差 | 同上 |
| 21 | 余数 ÷R | CATALOG → [函数与分析] → [求余数] | 返回商与余数；Ans 仅存商；被除数/除数过大或商非正整数时退化为普通除法 | [函数分析](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/function_analysis.html) |
| 22 | 整除 Int÷ | **说明书中未出现**（无 Int÷ 命令；仅有 ÷R 求余数） | 判定：本机型**不支持**独立整除命令（待确认） | [计算范围](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/technical_information/calculation_ranges.html) |
| 23 | 质因数分解 | 格式菜单 [质因数分解] | 对当前结果做质因数分解 | [格式菜单](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/changing_calculation_result_format/using_the_format_menu.html) |
| 24 | 化简（分数约分） | CATALOG → [函数与分析] → [化简]（Simp） | 需在计算应用工具菜单把「化简」设为「手动」；可指定约分因数 | [函数分析](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/function_analysis.html) |
| 25 | 多语句与赋值 | CATALOG → [多语句/赋值] 的 `:`、`→A`…`→z` | 线性输入下 `:` 变为换行 | [多语句、存储](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/multistatement_store.html) |
| 26 | 运算验证 = | 工具菜单 [运算验证开启]，CATALOG → [运算验证] → [=] | 判定等式/不等式真伪，显示 True/False；部分应用/子功能不可用 | [运算验证](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_verify/verify_overview.html) |
| 27 | 四舍五入 Rnd | CATALOG → [数值计算] → [四舍五入] | 按当前显示格式舍入 | [算术运算](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/numeric_calculations.html) |
| 28 | 其他常量/符号 | CATALOG → [其他] | Ans、π、e、√(、x√(、x⁻¹、x²、^(、−、逗号、括号 | [其他](https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/others.html) |

---

## 13. 附录：计算范围、精度与显示

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/technical_information/calculation_ranges.html>

| 项目 | 规格 |
| --- | --- |
| 计算范围 | ±1×10⁻⁹⁹ ~ ±9.999999999×10⁹⁹ 或 0 |
| 内部运算位数 | 23 位 |
| 显示位数 | 10 位有效数字（尾数） |
| 精度 | 单次计算第 10 位有 ±1 误差；连续计算误差累积 |
| 分数显示上限 | 整数+分子+分母总位数（含分隔符）≤ 10 |
| 阶乘 | 0 ≤ x ≤ 69 |
| sin/cos 输入范围 | D：|x|<9×10⁹；R：|x|<157079632.7；G：|x|<1×10¹⁰ |
| 电池 | 太阳能电池 + LR44 × 1；约 2 年（每天 1 小时） |
| 尺寸/重量 | 10.7(高)×77(宽)×162(长) mm；约 95 g（含电池） |
| 工作温度 | 0–40 °C |
| 自动关机 | 约 10 分钟无操作 |

来源：<https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/technical_information/specifications.html>

---

## 14. 待确认清单（开发前需与实物/官方补充核对）

1. **键盘布局**：正面按键逐行名称与行列数（第 11 节，未知）。
2. **科学常数数值**：说明书面页仅列符号；本文件的数值为 CODATA 2018 补充值，末位需与实物核对（尤其 γp、λCp、λCn、c₁、c₂、V_m、R_K−90、K_J−90）。
3. **单位转换系数**：cal₁₅、hp→kW、pc→km 的 Casio 内部取值（本文件给标准值，标「待确认」）。
4. **逆正态累积分布**：说明书明确「尾部设置始终为左侧」，但未说明 UI 是否提供切换。
5. **分布应用**是否另有隐藏类型（几何/超几何）：说明书未列出，判定不支持。
6. **矩阵 ref/rref**：说明书未列出，判定不支持。
7. **循环小数**：说明书未出现，判定不支持。
8. **整除 Int÷**：说明书未出现（仅 ÷R），判定不支持。
9. **线性方程组解的类型提示**（唯一解/无解/无数解）的具体文案。
10. **「全部初始化」是否重置对比度与语言**。

---

## 15. 官方来源汇总

| 主题 | URL |
| --- | --- |
| 说明书根目录 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/ |
| 应用列表 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/calculator_apps_and_menus/calculator_apps.html |
| 分布计算 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/distribution_calculations.html |
| 科学常数 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/scientific_constants.html |
| 单位转换 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/unit_conversions.html |
| 统计计算 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/statistical_calculations.html |
| 方程 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/equation_calculations.html |
| 不等式 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/inequality_calculations.html |
| 矩阵 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/matrix_calculations.html |
| 向量 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/vector_calculations.html |
| 基数 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/base-n_calculations.html |
| 复数 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/complex_number_calculations.html |
| 数据表格 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/using_spreadsheet.html |
| 函数表格 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/creating_a_number_table.html |
| 比例 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/using_calculator_apps/ratio.html |
| 设置菜单 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/calculator_apps_and_menus/using_the_settings_menu.html |
| 函数分析 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/function_analysis.html |
| 概率 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/probability.html |
| 算术运算 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/numeric_calculations.html |
| 角度/坐标/六十进制 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/angle_unit.html |
| 工程符号 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/advanced_calculations/engineering_symbols.html |
| 分数计算 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/basic_calculations/fraction_calculations.html |
| 乘方/根/倒数 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/basic_calculations/powers_power_roots_and_reciprocals.html |
| 格式菜单 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/changing_calculation_result_format/using_the_format_menu.html |
| 计算范围与精度 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/technical_information/calculation_ranges.html |
| 规格 | https://support.casio.com/global/cn/calc/manual/fx-991CNCW_999CNCW_cn/technical_information/specifications.html |
| 产品页（按键实物图） | https://www.casio.com.cn/scientific-calculators/product.FX-999CNCW-WE/ |
| 说明书 PDF | https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-zh-cn/f/fx-991CNCW_999CNCW_CN.pdf |
