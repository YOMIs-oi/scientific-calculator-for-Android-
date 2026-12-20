/** The seven distribution calculations of the fx-999CN CW. */

export type DistKind =
  | 'binomPd' | 'binomCd'
  | 'normPd' | 'normCd' | 'invNorm'
  | 'poisPd' | 'poisCd'

export interface DistMeta {
  kind: DistKind
  name: string
  group: string
  params: Array<{ key: string; label: string; hint?: string }>
  list: boolean
}

export const DIST_META: DistMeta[] = [
  {
    kind: 'binomPd', name: '二项概率密度', group: '二项分布', list: true,
    params: [{ key: 'x', label: 'x' }, { key: 'N', label: 'N', hint: '试验次数' }, { key: 'p', label: 'p', hint: '0≤p≤1' }],
  },
  {
    kind: 'binomCd', name: '二项累积分布', group: '二项分布', list: true,
    params: [{ key: 'x', label: 'x' }, { key: 'N', label: 'N' }, { key: 'p', label: 'p' }],
  },
  {
    kind: 'normPd', name: '正态概率密度', group: '正态分布', list: false,
    params: [{ key: 'x', label: 'x' }, { key: 'mu', label: 'μ' }, { key: 'sigma', label: 'σ', hint: 'σ>0' }],
  },
  {
    kind: 'normCd', name: '正态累积分布', group: '正态分布', list: false,
    params: [
      { key: 'lower', label: '下限' }, { key: 'upper', label: '上限' },
      { key: 'mu', label: 'μ' }, { key: 'sigma', label: 'σ' },
    ],
  },
  {
    kind: 'invNorm', name: '逆正态累积分布', group: '正态分布', list: false,
    params: [{ key: 'area', label: '区域', hint: '0≤区域≤1' }, { key: 'mu', label: 'μ' }, { key: 'sigma', label: 'σ' }],
  },
  {
    kind: 'poisPd', name: '泊松概率密度', group: '泊松分布', list: true,
    params: [{ key: 'x', label: 'x' }, { key: 'lambda', label: 'λ' }],
  },
  {
    kind: 'poisCd', name: '泊松累积分布', group: '泊松分布', list: true,
    params: [{ key: 'x', label: 'x' }, { key: 'lambda', label: 'λ' }],
  },
]

export interface DistResult {
  value: number
  /** optional intermediate values shown by the real calculator */
  extra?: Record<string, number>
}

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028,
  771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
]

export function lnGamma(z: number): number {
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z)
  z -= 1
  let x = LANCZOS[0]
  for (let i = 1; i < 9; i++) x += LANCZOS[i] / (z + i)
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

const GAMMA_EPS = 3e-16
const FPMIN = 1e-300

function gammaSeries(a: number, x: number): number {
  let ap = a
  let del = 1 / a
  let sum = del
  for (let n = 1; n < 2000; n++) {
    ap += 1
    del *= x / ap
    sum += del
    if (Math.abs(del) < Math.abs(sum) * GAMMA_EPS) break
  }
  return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a))
}

function gammaContinued(a: number, x: number): number {
  let b = x + 1 - a
  let c = 1 / FPMIN
  let d = 1 / b
  let h = d
  for (let i = 1; i < 2000; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = b + an / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < GAMMA_EPS) break
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h
}

/** Regularised lower incomplete gamma P(a,x). */
function gammaP(a: number, x: number): number {
  if (x <= 0) return 0
  return x < a + 1 ? gammaSeries(a, x) : 1 - gammaContinued(a, x)
}

export function erf(x: number): number {
  if (x === 0) return 0
  const y = gammaP(0.5, x * x)
  return x < 0 ? -y : y
}

export function normCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2))
}

export function normPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

/** Acklam's inverse normal CDF, refined with one Halley step. */
export function invNormCdf(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239]
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1]
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]
  const plow = 0.02425
  let x: number
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p))
    x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  } else if (p <= 1 - plow) {
    const q = p - 0.5
    const r = q * q
    x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p))
    x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  // one Halley refinement
  const e = normCdf(x) - p
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2)
  if (!Number.isFinite(u)) return x
  const refined = x - u / (1 + x * u / 2)
  return Number.isFinite(refined) ? refined : x
}

export function binomPdf(x: number, N: number, p: number): number {
  if (x < 0 || x > N || !Number.isInteger(x)) return 0
  if (p === 0) return x === 0 ? 1 : 0
  if (p === 1) return x === N ? 1 : 0
  const ln = lnGamma(N + 1) - lnGamma(x + 1) - lnGamma(N - x + 1) + x * Math.log(p) + (N - x) * Math.log(1 - p)
  return Math.exp(ln)
}

export function binomCd(x: number, N: number, p: number): number {
  let s = 0
  const hi = Math.min(Math.floor(x), N)
  for (let k = 0; k <= hi; k++) s += binomPdf(k, N, p)
  return Math.min(1, s)
}

export function poisPdf(x: number, lambda: number): number {
  if (x < 0 || !Number.isInteger(x)) return 0
  if (lambda === 0) return x === 0 ? 1 : 0
  return Math.exp(-lambda + x * Math.log(lambda) - lnGamma(x + 1))
}

export function poisCd(x: number, lambda: number): number {
  let s = 0
  for (let k = 0; k <= Math.floor(x); k++) s += poisPdf(k, lambda)
  return Math.min(1, s)
}

export function distCompute(kind: DistKind, p: Record<string, number>): DistResult {
  switch (kind) {
    case 'binomPd':
      return { value: binomPdf(p.x, p.N, p.p) }
    case 'binomCd':
      return { value: binomCd(p.x, p.N, p.p) }
    case 'normPd':
      return { value: normPdf(p.x, p.mu, p.sigma) }
    case 'normCd':
      return { value: normCdf((p.upper - p.mu) / p.sigma) - normCdf((p.lower - p.mu) / p.sigma) }
    case 'invNorm':
      return { value: p.mu + p.sigma * invNormCdf(p.area) }
    case 'poisPd':
      return { value: poisPdf(p.x, p.lambda) }
    case 'poisCd':
      return { value: poisCd(p.x, p.lambda) }
  }
}

export function validateDist(kind: DistKind, p: Record<string, number>): string | null {
  switch (kind) {
    case 'binomPd': case 'binomCd':
      if (!Number.isInteger(p.N) || p.N < 0 || p.N > 1000000) return 'N 必须是非负整数（≤ 10⁶）'
      if (!Number.isFinite(p.p) || p.p < 0 || p.p > 1) return 'p 必须在 0 到 1 之间'
      if (!Number.isFinite(p.x) || p.x < 0 || p.x > p.N) return 'x 必须在 0 到 N 之间'
      if (kind === 'binomPd' && !Number.isInteger(p.x)) return '二项概率密度要求 x 为整数'
      return null
    case 'normPd': case 'normCd': case 'invNorm':
      if (!Number.isFinite(p.mu) || !Number.isFinite(p.sigma) || !(p.sigma > 0)) return 'σ 必须大于 0'
      if (kind === 'normPd' && !Number.isFinite(p.x)) return 'x 无效'
      if (kind === 'normCd' && (!Number.isFinite(p.lower) || !Number.isFinite(p.upper))) return '上下限无效'
      if (kind === 'invNorm' && (!Number.isFinite(p.area) || p.area <= 0 || p.area >= 1)) return '区域必须在 (0, 1) 开区间内'
      return null
    case 'poisPd': case 'poisCd':
      if (!Number.isFinite(p.lambda) || !(p.lambda > 0)) return 'λ 必须大于 0'
      if (!Number.isInteger(p.x) || p.x < 0 || p.x > 1000000) return 'x 必须是非负整数（≤ 10⁶）'
      return null
  }
}

/** Casio shows distribution results to 6 significant digits. */
export function to6Sig(x: number): number {
  if (!Number.isFinite(x) || x === 0) return x
  return Number(x.toPrecision(6))
}
