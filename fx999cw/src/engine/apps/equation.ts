/** Simultaneous linear equations, polynomial roots, and equation solving. */

export interface Complex {
  re: number
  im: number
}

export interface LinearSolution {
  type: 'unique' | 'none' | 'infinite'
  x?: number[]
}

export function solveLinear(A: number[][], b: number[]): LinearSolution {
  const n = A.length
  if (!n || b.length !== n) throw new Error('系数不完整')
  const m = A.map((row, i) => row.concat(b[i]))
  const eps = 1e-12
  let rank = 0
  for (let col = 0; col < n && rank < n; col++) {
    let pivot = rank
    for (let r = rank + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r
    if (Math.abs(m[pivot][col]) < eps) continue
    ;[m[pivot], m[rank]] = [m[rank], m[pivot]]
    const d = m[rank][col]
    for (let k = col; k <= n; k++) m[rank][k] /= d
    for (let r = 0; r < n; r++) {
      if (r === rank) continue
      const f = m[r][col]
      if (f === 0) continue
      for (let k = col; k <= n; k++) m[r][k] -= f * m[rank][k]
    }
    rank++
  }
  for (let r = rank; r < n; r++) {
    if (Math.abs(m[r][n]) > 1e-9) return { type: 'none' }
  }
  if (rank < n) return { type: 'infinite' }
  const x = new Array(n).fill(0)
  for (let r = 0; r < n; r++) {
    let c = -1
    for (let k = 0; k < n; k++) if (Math.abs(m[r][k]) > eps) { c = k; break }
    if (c >= 0) x[c] = m[r][n]
  }
  return { type: 'unique', x }
}

// ---------------------------------------------------------------- complex
const cadd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im })
const csub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im })
const cmul = (a: Complex, b: Complex): Complex => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re })
const cdiv = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
const cabs = (a: Complex): number => Math.hypot(a.re, a.im)
const cneg = (a: Complex): Complex => ({ re: -a.re, im: -a.im })

export function polyRoots(coeffs: number[]): Complex[] {
  // coeffs: highest degree first
  const c = coeffs.slice()
  while (c.length > 1 && Math.abs(c[0]) < 1e-14) c.shift()
  const deg = c.length - 1
  if (deg < 1) return []
  const lead = c[0]
  const a = c.map((v) => v / lead)
  if (deg === 1) return [{ re: -a[1], im: 0 }]
  if (deg === 2) {
    const disc = a[1] * a[1] - 4 * a[2]
    if (disc >= 0) {
      const s = Math.sqrt(disc)
      return [{ re: (-a[1] + s) / 2, im: 0 }, { re: (-a[1] - s) / 2, im: 0 }]
    }
    const s = Math.sqrt(-disc)
    return [{ re: -a[1] / 2, im: s / 2 }, { re: -a[1] / 2, im: -s / 2 }]
  }
  // Durand-Kerner
  const roots: Complex[] = []
  for (let i = 0; i < deg; i++) {
    const ang = (2 * Math.PI * i) / deg + 0.4
    roots.push({ re: Math.cos(ang) * 0.4, im: Math.sin(ang) * 0.4 })
  }
  const evalPoly = (z: Complex): Complex => {
    let r: Complex = { re: a[0], im: 0 }
    for (let i = 1; i <= deg; i++) r = cadd(cmul(r, z), { re: a[i], im: 0 })
    return r
  }
  for (let iter = 0; iter < 500; iter++) {
    let maxDelta = 0
    for (let i = 0; i < deg; i++) {
      const num = evalPoly(roots[i])
      let den: Complex = { re: 1, im: 0 }
      for (let j = 0; j < deg; j++) if (j !== i) den = cmul(den, csub(roots[i], roots[j]))
      if (cabs(den) < 1e-18) den = { re: 1e-18, im: 0 }
      const delta = cdiv(num, den)
      roots[i] = csub(roots[i], delta)
      maxDelta = Math.max(maxDelta, cabs(delta))
    }
    if (maxDelta < 1e-13) break
  }
  return roots.map(cleanComplex)
}

function cleanComplex(z: Complex): Complex {
  const clean = (v: number): number => (Math.abs(v) < 1e-10 ? 0 : Math.round(v * 1e12) / 1e12)
  return { re: clean(z.re), im: clean(z.im) }
}

export function realRoots(coeffs: number[]): number[] {
  return polyRoots(coeffs)
    .filter((z) => Math.abs(z.im) < 1e-7)
    .map((z) => z.re)
    .sort((a, b) => a - b)
}

export function quadraticExtremum(a: number, b: number, c: number): { x: number; y: number } | null {
  if (Math.abs(a) < 1e-15) return null
  const x = -b / (2 * a)
  return { x, y: a * x * x + b * x + c }
}

export interface CubicExtrema {
  max: { x: number; y: number } | null
  min: { x: number; y: number } | null
}

export function cubicExtrema(a: number, b: number, c: number, d: number): CubicExtrema {
  const A = 3 * a, B = 2 * b, C = c
  const disc = B * B - 4 * A * C
  if (Math.abs(A) < 1e-15 || disc <= 0) return { max: null, min: null }
  const s = Math.sqrt(disc)
  const r1 = (-B - s) / (2 * A)
  const r2 = (-B + s) / (2 * A)
  const y = (x: number) => a * x ** 3 + b * x ** 2 + c * x + d
  const vals = [{ x: r1, y: y(r1) }, { x: r2, y: y(r2) }]
  // For a>0 the smaller x is the local max
  const sorted = vals.sort((p, q) => p.x - q.x)
  return a > 0 ? { max: sorted[0], min: sorted[1] } : { max: sorted[1], min: sorted[0] }
}

/** Newton solve for f(x)=0 on a parsed callback. */
export function newtonSolve(f: (x: number) => number, guess: number, maxIter = 200): number {
  let x = guess
  for (let i = 0; i < maxIter; i++) {
    const fx = f(x)
    if (!Number.isFinite(fx)) throw new Error('无法求解')
    if (Math.abs(fx) < 1e-13) return x
    const h = 1e-6 * Math.max(1, Math.abs(x))
    const df = (f(x + h) - f(x - h)) / (2 * h)
    if (!Number.isFinite(df) || Math.abs(df) < 1e-15) throw new Error('无法求解')
    const nx = x - fx / df
    if (!Number.isFinite(nx)) throw new Error('无法求解')
    if (Math.abs(nx - x) < 1e-14 * Math.max(1, Math.abs(nx))) return nx
    x = nx
  }
  throw new Error('无法求解')
}
