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

function weightedQuantile(pairs: Array<{ v: number; w: number }>, total: number, p: number): number {
  if (!pairs.length || total <= 0) return NaN
  if (total === 1) return pairs[0].v
  const atIndex = (idx: number): number => {
    let acc = 0
    for (const item of pairs) {
      acc += item.w
      if (idx < acc) return item.v
    }
    return pairs[pairs.length - 1].v
  }
  const h = (total - 1) * p
  const lo = Math.floor(h)
  const hi = Math.min(lo + 1, total - 1)
  return atIndex(lo) + (atIndex(hi) - atIndex(lo)) * (h - lo)
}

export function oneVar(x: number[], freq?: number[]): OneVar {
  const pairs: Array<{ v: number; w: number }> = []
  let n = 0
  let sum = 0
  let sumSq = 0
  for (let i = 0; i < x.length; i++) {
    const f = freq ? Math.max(0, Math.round(freq[i] ?? 1)) : 1
    if (!f) continue
    const v = x[i]
    pairs.push({ v, w: f })
    n += f
    sum += f * v
    sumSq += f * v * v
  }
  if (!n) throw new Error('没有数据')
  const mean = sum / n
  let ss = 0
  for (const item of pairs) {
    const d = item.v - mean
    ss += item.w * d * d
  }
  const popVar = ss / n
  const sampVar = n > 1 ? ss / (n - 1) : NaN
  pairs.sort((a, b) => a.v - b.v)
  return {
    n,
    sum,
    sumSq,
    mean,
    popVar,
    popSd: Math.sqrt(Math.max(0, popVar)),
    sampVar,
    sampSd: Math.sqrt(Math.max(0, sampVar)),
    min: pairs[0].v,
    q1: weightedQuantile(pairs, n, 0.25),
    median: weightedQuantile(pairs, n, 0.5),
    q3: weightedQuantile(pairs, n, 0.75),
    max: pairs[pairs.length - 1].v,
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

function linearFit(xs: number[], ys: number[], ws: number[]): { a: number; b: number; r: number } {
  let n = 0, sx = 0, sy = 0
  for (let i = 0; i < xs.length; i++) {
    const w = ws[i]
    n += w
    sx += w * xs[i]
    sy += w * ys[i]
  }
  if (!n) throw new Error('没有数据')
  const mx = sx / n
  const my = sy / n
  let sxx = 0, syy = 0, sxy = 0
  for (let i = 0; i < xs.length; i++) {
    const w = ws[i]
    const dx = xs[i] - mx
    const dy = ys[i] - my
    sxx += w * dx * dx
    syy += w * dy * dy
    sxy += w * dx * dy
  }
  const b = sxx === 0 ? 0 : sxy / sxx
  const a = my - b * mx
  const rDen = Math.sqrt(sxx * syy)
  const r = rDen === 0 ? 0 : sxy / rDen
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
      if (X.some((v) => v <= 0)) throw new Error('对数回归要求所有 x > 0')
      tx = X.map((v) => Math.log(v))
      break
    case 'exp':
      if (Y.some((v) => v <= 0)) throw new Error('指数回归要求所有 y > 0')
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      break
    case 'abExp':
      if (Y.some((v) => v <= 0)) throw new Error('ab 指数回归要求所有 y > 0')
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      backB = Math.exp
      break
    case 'power':
      if (X.some((v) => v <= 0) || Y.some((v) => v <= 0)) throw new Error('乘方回归要求所有 x > 0 且 y > 0')
      tx = X.map((v) => Math.log(v))
      ty = Y.map((v) => Math.log(v))
      backA = Math.exp
      break
    case 'inverse':
      if (X.some((v) => v === 0)) throw new Error('逆回归要求所有 x ≠ 0')
      tx = X.map((v) => 1 / v)
      break
  }
  const fit = linearFit(tx, ty, W)
  return { type, a: backA(fit.a), b: backB(fit.b), r: fit.r, sums }
}

export function regPredictY(reg: Regression, x: number): number {
  switch (reg.type) {
    case 'linear': return reg.a + reg.b * x
    case 'quad': return reg.a + reg.b * x + (reg.c ?? 0) * x * x
    case 'ln': return x > 0 ? reg.a + reg.b * Math.log(x) : NaN
    case 'exp': return reg.a * Math.exp(reg.b * x)
    case 'abExp': return reg.a * Math.pow(reg.b, x)
    case 'power': return x > 0 ? reg.a * Math.pow(x, reg.b) : NaN
    case 'inverse': return x !== 0 ? reg.a + reg.b / x : NaN
  }
}

export function regPredictX(reg: Regression, y: number): number[] {
  const clean = (xs: number[]) => xs.filter((v) => Number.isFinite(v))
  switch (reg.type) {
    case 'linear': return reg.b === 0 ? [] : clean([(y - reg.a) / reg.b])
    case 'quad': {
      const a = reg.c ?? 0, b = reg.b, c = reg.a - y
      if (Math.abs(a) < 1e-15) return b === 0 ? [] : clean([-c / b])
      const d = b * b - 4 * a * c
      if (d < 0) return []
      const s = Math.sqrt(d)
      return clean([(-b + s) / (2 * a), (-b - s) / (2 * a)])
    }
    case 'ln': return reg.b === 0 ? [] : clean([Math.exp((y - reg.a) / reg.b)])
    case 'exp': return reg.b === 0 || reg.a === 0 || y / reg.a <= 0 ? [] : clean([Math.log(y / reg.a) / reg.b])
    case 'abExp': return reg.a === 0 || reg.b <= 0 || reg.b === 1 || y / reg.a <= 0 ? [] : clean([Math.log(y / reg.a) / Math.log(reg.b)])
    case 'power': return reg.a === 0 || reg.b === 0 || y / reg.a <= 0 ? [] : clean([Math.pow(y / reg.a, 1 / reg.b)])
    case 'inverse': return y === reg.a ? [] : clean([reg.b / (y - reg.a)])
  }
}
