/** Statistics and regression, matching the fx-999CN CW statistics app. */

export type RegType = 'linear' | 'quad' | 'ln' | 'exp' | 'abExp' | 'power' | 'inverse'

export const REG_TYPES: Array<{ type: RegType; name: string; formula: string }> = [
  { type: 'linear', name: '线性回归', formula: 'y = a + bx' },
  { type: 'quad', name: '二次回归', formula: 'y = a + bx + cx²' },
  { type: 'ln', name: '对数回归', formula: 'y = a + b·ln x' },
  { type: 'exp', name: 'e 指数回归', formula: 'y = a·e^(bx)' },
  { type: 'abExp', name: 'ab 指数回归', formula: 'y = a·b^x' },
  { type: 'power', name: '乘方回归', formula: 'y = a·x^b' },
  { type: 'inverse', name: '逆回归', formula: 'y = a + b/x' },
]

export interface OneVar {
  n: number
  sum: number
  sumSq: number
  mean: number
  popVar: number
  popSd: number
  sampVar: number
  sampSd: number
  min: number
  q1: number
  median: number
  q3: number
  max: number
}

function weighted(x: number[], freq?: number[]): number[] {
  if (!freq) return x.slice()
  const out: number[] = []
  x.forEach((v, i) => {
    const f = Math.max(0, Math.round(freq[i] ?? 1))
    for (let k = 0; k < f; k++) out.push(v)
  })
  return out
}

function quantile(sorted: number[], p: number): number {
  if (!sorted.length) return NaN
  if (sorted.length === 1) return sorted[0]
  const h = (sorted.length - 1) * p
  const lo = Math.floor(h)
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (h - lo)
}

export function oneVar(x: number[], freq?: number[]): OneVar {
  const data = weighted(x, freq)
  const n = data.length
  if (!n) throw new Error('没有数据')
  const sum = data.reduce((a, b) => a + b, 0)
  const sumSq = data.reduce((a, b) => a + b * b, 0)
  const mean = sum / n
  const popVar = sumSq / n - mean * mean
  const sampVar = n > 1 ? (sumSq - n * mean * mean) / (n - 1) : NaN
  const sorted = data.slice().sort((a, b) => a - b)
  return {
    n,
    sum,
    sumSq,
    mean,
    popVar,
    popSd: Math.sqrt(Math.max(0, popVar)),
    sampVar,
    sampSd: Math.sqrt(Math.max(0, sampVar)),
    min: sorted[0],
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[n - 1],
  }
}

export interface TwoVarSums {
  n: number
  sumX: number
  sumY: number
  sumX2: number
  sumY2: number
  sumXY: number
  sumX3: number
  sumX2Y: number
  sumX4: number
  meanX: number
  meanY: number
}

export function twoVarSums(x: number[], y: number[], freq?: number[]): TwoVarSums {
  let n = 0, sx = 0, sy = 0, sx2 = 0, sy2 = 0, sxy = 0, sx3 = 0, sx2y = 0, sx4 = 0
  for (let i = 0; i < x.length; i++) {
    const f = freq ? Math.max(0, Math.round(freq[i] ?? 1)) : 1
    if (!f) continue
    const xi = x[i], yi = y[i] ?? 0
    n += f
    sx += f * xi
    sy += f * yi
    sx2 += f * xi * xi
    sy2 += f * yi * yi
    sxy += f * xi * yi
    sx3 += f * xi ** 3
    sx2y += f * xi * xi * yi
    sx4 += f * xi ** 4
  }
  if (!n) throw new Error('没有数据')
  return {
    n, sumX: sx, sumY: sy, sumX2: sx2, sumY2: sy2, sumXY: sxy,
    sumX3: sx3, sumX2Y: sx2y, sumX4: sx4,
    meanX: sx / n, meanY: sy / n,
  }
}

export interface Regression {
  type: RegType
  a: number
  b: number
  c?: number
  r?: number
  sums: TwoVarSums
}

function linearFit(xs: number[], ys: number[]): { a: number; b: number; r: number } {
  const n = xs.length
  const sx = xs.reduce((a, b) => a + b, 0)
  const sy = ys.reduce((a, b) => a + b, 0)
  const sxx = xs.reduce((a, b) => a + b * b, 0)
  const syy = ys.reduce((a, b) => a + b * b, 0)
  const sxy = xs.reduce((a, b, i) => a + b * ys[i], 0)
  const denom = n * sxx - sx * sx
  const b = denom === 0 ? 0 : (n * sxy - sx * sy) / denom
  const a = (sy - b * sx) / n
  const rDen = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy))
  const r = rDen === 0 ? 0 : (n * sxy - sx * sy) / rDen
  return { a, b, r }
}

function solve3(m: number[][], v: number[]): number[] {
  const a = m.map((r, i) => r.concat(v[i]))
  for (let col = 0; col < 3; col++) {
    let p = col
    for (let r = col + 1; r < 3; r++) if (Math.abs(a[r][col]) > Math.abs(a[p][col])) p = r
    if (Math.abs(a[p][col]) < 1e-14) throw new Error('回归无解')
    ;[a[p], a[col]] = [a[col], a[p]]
    const d = a[col][col]
    for (let k = col; k < 4; k++) a[col][k] /= d
    for (let r = 0; r < 3; r++) {
      if (r === col) continue
      const f = a[r][col]
      for (let k = col; k < 4; k++) a[r][k] -= f * a[col][k]
    }
  }
  return [a[0][3], a[1][3], a[2][3]]
}

export function regression(x: number[], y: number[], type: RegType, freq?: number[]): Regression {
  const sums = twoVarSums(x, y, freq)
  const weight = (i: number) => (freq ? Math.max(0, Math.round(freq[i] ?? 1)) : 1)
  const X: number[] = []
  const Y: number[] = []
  const W: number[] = []
  for (let i = 0; i < x.length; i++) {
    const f = weight(i)
    if (!f) continue
    X.push(x[i]); Y.push(y[i] ?? 0); W.push(f)
  }
  const expand = (arr: number[]): number[] => {
    const out: number[] = []
    arr.forEach((v, i) => { for (let k = 0; k < W[i]; k++) out.push(v) })
    return out
  }

  if (type === 'quad') {
    const s = sums
    const m = [
      [s.n, s.sumX, s.sumX2],
      [s.sumX, s.sumX2, s.sumX3],
      [s.sumX2, s.sumX3, s.sumX4],
    ]
    const [a, b, c] = solve3(m, [s.sumY, s.sumXY, s.sumX2Y])
    return { type, a, b, c, sums }
  }

  let tx: number[] = X.slice()
  let ty: number[] = Y.slice()
  let backA: (v: number) => number = (v) => v
  let backB: (v: number) => number = (v) => v

  switch (type) {
    case 'linear':
      break
    case 'ln':
      tx = X.map((v) => Math.log(v))
      break
    case 'exp':
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      break
    case 'abExp':
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      backB = Math.exp
      break
    case 'power':
      tx = X.map((v) => Math.log(v))
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      break
    case 'inverse':
      tx = X.map((v) => 1 / v)
      break
  }
  const fit = linearFit(expand(tx), expand(ty))
  return { type, a: backA(fit.a), b: backB(fit.b), r: fit.r, sums }
}

export function regPredictY(reg: Regression, x: number): number {
  switch (reg.type) {
    case 'linear': return reg.a + reg.b * x
    case 'quad': return reg.a + reg.b * x + (reg.c ?? 0) * x * x
    case 'ln': return reg.a + reg.b * Math.log(x)
    case 'exp': return reg.a * Math.exp(reg.b * x)
    case 'abExp': return reg.a * Math.pow(reg.b, x)
    case 'power': return reg.a * Math.pow(x, reg.b)
    case 'inverse': return reg.a + reg.b / x
  }
}

export function regPredictX(reg: Regression, y: number): number[] {
  switch (reg.type) {
    case 'linear': return reg.b === 0 ? [] : [(y - reg.a) / reg.b]
    case 'quad': {
      const a = reg.c ?? 0, b = reg.b, c = reg.a - y
      if (Math.abs(a) < 1e-15) return b === 0 ? [] : [-c / b]
      const d = b * b - 4 * a * c
      if (d < 0) return []
      const s = Math.sqrt(d)
      return [(-b + s) / (2 * a), (-b - s) / (2 * a)]
    }
    case 'ln': return [Math.exp((y - reg.a) / reg.b)]
    case 'exp': return reg.b === 0 ? [] : [Math.log(y / reg.a) / reg.b]
    case 'abExp': return [Math.log(y / reg.a) / Math.log(reg.b)]
    case 'power': return [Math.pow(y / reg.a, 1 / reg.b)]
    case 'inverse': return [(reg.b) / (y - reg.a)]
  }
}
