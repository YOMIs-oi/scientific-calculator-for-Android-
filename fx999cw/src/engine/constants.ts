/**
 * 47 scientific constants and 40 unit conversions, matching the
 * CASIO fx-991CN CW / fx-999CN CW manual (CODATA 2018 / NIST SP 811).
 */

export interface SciConstant {
  id: string
  symbol: string
  name: string
  value: string
  unit: string
  category: string
}

export const CONSTANTS: SciConstant[] = [
  // 通用 (9)
  { id: 'h', symbol: 'h', name: '普朗克常数', value: '6.62607015e-34', unit: 'J·s', category: '通用常数' },
  { id: 'hbar', symbol: 'ħ', name: '约化普朗克常数', value: '1.054571817e-34', unit: 'J·s', category: '通用常数' },
  { id: 'c', symbol: 'c', name: '真空中的光速', value: '299792458', unit: 'm/s', category: '通用常数' },
  { id: 'eps0', symbol: 'ε₀', name: '真空电容率', value: '8.8541878128e-12', unit: 'F/m', category: '通用常数' },
  { id: 'mu0', symbol: 'μ₀', name: '真空磁导率', value: '1.25663706212e-6', unit: 'H/m', category: '通用常数' },
  { id: 'Z0', symbol: 'Z₀', name: '真空特性阻抗', value: '376.730313668', unit: 'Ω', category: '通用常数' },
  { id: 'G', symbol: 'G', name: '万有引力常数', value: '6.67430e-11', unit: 'm³/(kg·s²)', category: '通用常数' },
  { id: 'lP', symbol: 'l_P', name: '普朗克长度', value: '1.616255e-35', unit: 'm', category: '通用常数' },
  { id: 'tP', symbol: 't_P', name: '普朗克时间', value: '5.391247e-44', unit: 's', category: '通用常数' },
  // 电磁 (7)
  { id: 'muN', symbol: 'μ_N', name: '核磁子', value: '5.0507837461e-27', unit: 'J/T', category: '电磁常数' },
  { id: 'muB', symbol: 'μ_B', name: '玻尔磁子', value: '9.2740100783e-24', unit: 'J/T', category: '电磁常数' },
  { id: 'e', symbol: 'e', name: '基本电荷', value: '1.602176634e-19', unit: 'C', category: '电磁常数' },
  { id: 'Phi0', symbol: 'Φ₀', name: '磁通量子', value: '2.067833848e-15', unit: 'Wb', category: '电磁常数' },
  { id: 'G0', symbol: 'G₀', name: '电导量子', value: '7.748091729e-5', unit: 'S', category: '电磁常数' },
  { id: 'KJ', symbol: 'K_J', name: '约瑟夫森常数', value: '483597.8484e9', unit: 'Hz/V', category: '电磁常数' },
  { id: 'RK', symbol: 'R_K', name: '冯·克利青常数', value: '25812.80745', unit: 'Ω', category: '电磁常数' },
  // 原子与核 (17)
  { id: 'mp', symbol: 'm_p', name: '质子质量', value: '1.67262192369e-27', unit: 'kg', category: '原子与核常数' },
  { id: 'mn', symbol: 'm_n', name: '中子质量', value: '1.67492749804e-27', unit: 'kg', category: '原子与核常数' },
  { id: 'me', symbol: 'm_e', name: '电子质量', value: '9.1093837015e-31', unit: 'kg', category: '原子与核常数' },
  { id: 'mmu', symbol: 'm_μ', name: 'μ 子质量', value: '1.883531627e-28', unit: 'kg', category: '原子与核常数' },
  { id: 'a0', symbol: 'a₀', name: '玻尔半径', value: '5.29177210903e-11', unit: 'm', category: '原子与核常数' },
  { id: 'alpha', symbol: 'α', name: '精细结构常数', value: '7.2973525693e-3', unit: '（无量纲）', category: '原子与核常数' },
  { id: 're', symbol: 'r_e', name: '经典电子半径', value: '2.8179403262e-15', unit: 'm', category: '原子与核常数' },
  { id: 'lambdaC', symbol: 'λ_C', name: '电子康普顿波长', value: '2.42631023867e-12', unit: 'm', category: '原子与核常数' },
  { id: 'gammap', symbol: 'γ_p', name: '质子旋磁比', value: '2.6752218744e8', unit: 's⁻¹·T⁻¹', category: '原子与核常数' },
  { id: 'lambdaCp', symbol: 'λ_Cp', name: '质子康普顿波长', value: '1.32140985539e-15', unit: 'm', category: '原子与核常数' },
  { id: 'lambdaCn', symbol: 'λ_Cn', name: '中子康普顿波长', value: '1.31959090581e-15', unit: 'm', category: '原子与核常数' },
  { id: 'Rinf', symbol: 'R_∞', name: '里德伯常数', value: '10973731.568160', unit: 'm⁻¹', category: '原子与核常数' },
  { id: 'mup', symbol: 'μ_p', name: '质子磁矩', value: '1.41060679736e-26', unit: 'J/T', category: '原子与核常数' },
  { id: 'mue', symbol: 'μ_e', name: '电子磁矩', value: '-9.2847647043e-24', unit: 'J/T', category: '原子与核常数' },
  { id: 'mun', symbol: 'μ_n', name: '中子磁矩', value: '-9.6623651e-27', unit: 'J/T', category: '原子与核常数' },
  { id: 'muMu', symbol: 'μ_μ', name: 'μ 子磁矩', value: '-4.49044830e-26', unit: 'J/T', category: '原子与核常数' },
  { id: 'mtau', symbol: 'm_τ', name: 'τ 子质量', value: '3.16754e-27', unit: 'kg', category: '原子与核常数' },
  // 物理与化学 (9)
  { id: 'm_u', symbol: 'm_u', name: '原子质量常数', value: '1.66053906660e-27', unit: 'kg', category: '物理与化学常数' },
  { id: 'F', symbol: 'F', name: '法拉第常数', value: '96485.33212', unit: 'C/mol', category: '物理与化学常数' },
  { id: 'NA', symbol: 'N_A', name: '阿伏伽德罗常数', value: '6.02214076e23', unit: 'mol⁻¹', category: '物理与化学常数' },
  { id: 'k', symbol: 'k', name: '玻尔兹曼常数', value: '1.380649e-23', unit: 'J/K', category: '物理与化学常数' },
  { id: 'Vm', symbol: 'V_m', name: '理想气体摩尔体积', value: '22.41396954e-3', unit: 'm³/mol', category: '物理与化学常数' },
  { id: 'R', symbol: 'R', name: '摩尔气体常数', value: '8.314462618', unit: 'J/(mol·K)', category: '物理与化学常数' },
  { id: 'c1', symbol: 'c₁', name: '第一辐射常数', value: '3.741771852e-16', unit: 'W·m²', category: '物理与化学常数' },
  { id: 'c2', symbol: 'c₂', name: '第二辐射常数', value: '1.438776877e-2', unit: 'm·K', category: '物理与化学常数' },
  { id: 'sigma', symbol: 'σ', name: '斯特藩-玻尔兹曼常数', value: '5.670374419e-8', unit: 'W/(m²·K⁴)', category: '物理与化学常数' },
  // 采用值 (4)
  { id: 'gn', symbol: 'g_n', name: '标准重力加速度', value: '9.80665', unit: 'm/s²', category: '采用值' },
  { id: 'atm', symbol: 'atm', name: '标准大气压', value: '101325', unit: 'Pa', category: '采用值' },
  { id: 'RK90', symbol: 'R_K−90', name: '冯·克利青常数（1990）', value: '25812.807', unit: 'Ω', category: '采用值' },
  { id: 'KJ90', symbol: 'K_J−90', name: '约瑟夫森常数（1990）', value: '483597.9e9', unit: 'Hz/V', category: '采用值' },
  // 其他 (1)
  { id: 't', symbol: 't', name: '摄氏温度', value: '273.15', unit: 'K', category: '其他' },
]

export interface UnitConversion {
  category: string
  from: string
  to: string
  /** from 单位 → to 单位： y = a·x + b */
  a: string
  b: string
  label: string
}

const mul = (category: string, from: string, to: string, a: string, label: string): UnitConversion => ({
  category, from, to, a, b: '0', label,
})

export const UNIT_CONVERSIONS: UnitConversion[] = [
  // 长度 (12)
  mul('长度', 'in', 'cm', '2.54', 'in→cm'),
  mul('长度', 'cm', 'in', '0.3937007874015748031496', 'cm→in'),
  mul('长度', 'ft', 'm', '0.3048', 'ft→m'),
  mul('长度', 'm', 'ft', '3.28083989501312335958', 'm→ft'),
  mul('长度', 'yd', 'm', '0.9144', 'yd→m'),
  mul('长度', 'm', 'yd', '1.09361329833770778653', 'm→yd'),
  mul('长度', 'mile', 'km', '1.609344', 'mile→km'),
  mul('长度', 'km', 'mile', '0.621371192237333969617', 'km→mile'),
  mul('长度', 'nmile', 'm', '1852', 'n mile→m'),
  mul('长度', 'm', 'nmile', '0.000539956803455723542117', 'm→n mile'),
  mul('长度', 'pc', 'km', '3.0856775814913673e13', 'pc→km'),
  mul('长度', 'km', 'pc', '3.2407792896663615e-17', 'km→pc'),
  // 面积 (2)
  mul('面积', 'acre', 'm2', '4046.8564224', 'acre→m²'),
  mul('面积', 'm2', 'acre', '0.000247105381467165342', 'm²→acre'),
  // 体积 (4)
  mul('体积', 'galUS', 'L', '3.785411784', 'gal(US)→L'),
  mul('体积', 'L', 'galUS', '0.264172052358148415', 'L→gal(US)'),
  mul('体积', 'galUK', 'L', '4.54609', 'gal(UK)→L'),
  mul('体积', 'L', 'galUK', '0.219969248299087787', 'L→gal(UK)'),
  // 质量 (4)
  mul('质量', 'oz', 'g', '28.349523125', 'oz→g'),
  mul('质量', 'g', 'oz', '0.0352739619495804129', 'g→oz'),
  mul('质量', 'lb', 'kg', '0.45359237', 'lb→kg'),
  mul('质量', 'kg', 'lb', '2.20462262184877581', 'kg→lb'),
  // 速度 (2)
  mul('速度', 'kmh', 'ms', '0.277777777777777777778', 'km/h→m/s'),
  mul('速度', 'ms', 'kmh', '3.6', 'm/s→km/h'),
  // 压强 (8)
  mul('压强', 'atm', 'Pa', '101325', 'atm→Pa'),
  mul('压强', 'Pa', 'atm', '9.8692326671601283e-6', 'Pa→atm'),
  mul('压强', 'mmHg', 'Pa', '133.322387415', 'mmHg→Pa'),
  mul('压强', 'Pa', 'mmHg', '0.007500615758456564', 'Pa→mmHg'),
  mul('压强', 'kgfcm2', 'Pa', '98066.5', 'kgf/cm²→Pa'),
  mul('压强', 'Pa', 'kgfcm2', '1.0197162129779282e-5', 'Pa→kgf/cm²'),
  mul('压强', 'psi', 'kPa', '6.894757293168361', 'lbf/in²→kPa'),
  mul('压强', 'kPa', 'psi', '0.14503773773020924', 'kPa→lbf/in²'),
  // 能量 (4)
  mul('能量', 'kgfm', 'J', '9.80665', 'kgf·m→J'),
  mul('能量', 'J', 'kgfm', '0.101971621297792824', 'J→kgf·m'),
  mul('能量', 'J', 'cal15', '0.238873', 'J→cal₁₅'),
  mul('能量', 'cal15', 'J', '4.18580', 'cal₁₅→J'),
  // 功率 (2)
  mul('功率', 'hp', 'kW', '0.745699872', 'hp→kW'),
  mul('功率', 'kW', 'hp', '1.34102208959502793', 'kW→hp'),
  // 温度 (2)
  {
    category: '温度', from: 'degF', to: 'degC', a: '0.555555555555555555556', b: '-17.7777777777777777778',
    label: '°F→°C',
  },
  { category: '温度', from: 'degC', to: 'degF', a: '1.8', b: '32', label: '°C→°F' },
]

export const UNIT_NAMES: Record<string, string> = {
  in: '英寸', cm: '厘米', ft: '英尺', m: '米', yd: '码', mile: '英里', km: '千米',
  nmile: '海里', pc: '秒差距', acre: '英亩', m2: '平方米', galUS: '美制加仑', L: '升',
  galUK: '英制加仑', oz: '盎司', g: '克', lb: '磅', kg: '千克', kmh: '千米/时', ms: '米/秒',
  atm: '标准大气压', Pa: '帕斯卡', mmHg: '毫米汞柱', kgfcm2: '千克力/平方厘米', psi: '磅力/平方英寸',
  kPa: '千帕', kgfm: '千克力·米', J: '焦耳', cal15: '卡(15°C)', hp: '马力', kW: '千瓦',
  degF: '华氏度', degC: '摄氏度',
}

export const CONSTANT_CATEGORIES = [...new Set(CONSTANTS.map((c) => c.category))]
export const CONVERSION_CATEGORIES = [...new Set(UNIT_CONVERSIONS.map((u) => u.category))]
