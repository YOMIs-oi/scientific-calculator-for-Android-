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
  let deg = c.length - 1
  if (deg < 1) return []
  const lead = c[0]
  const a = c.map((v) => v / lead)
  const out: Complex[] = []
  // Deflate exact zero roots first
  while (deg >= 1 && Math.abs(a[deg]) < 1e-15) {
    out.push({ re: 0, im: 0 })
    a.pop()
    deg--
  }
  if (deg === 0) return out
  if (deg === 1) {
    out.push(cleanComplex({ re: -a[1], im: 0 }))
    return out
  }
  if (deg === 2) {
    const disc = a[1] * a[1] - 4 * a[2]
    if (disc >= 0) {
      const s = Math.sqrt(disc)
      out.push(cleanComplex({ re: (-a[1] + s) / 2, im: 0 }), cleanComplex({ re: (-a[1] - s) / 2, im: 0 }))
    } else {
      const s = Math.sqrt(-disc)
      out.push(cleanComplex({ re: -a[1] / 2, im: s / 2 }), cleanComplex({ re: -a[1] / 2, im: -s / 2 }))
    }
    return out
  }
  // Aberth-Ehrlich iteration with scaled initial circle around center -a[1]/deg
  const center = -a[1] / deg
  const radius = Math.max(1, Math.pow(Math.abs(a[deg]), 1 / deg), 1 + Math.max(...a.slice(1).map(Math.abs)) * 0.25)
  const roots: Complex[] = []
  for (let i = 0; i < deg; i++) {
    const ang = (2 * Math.PI * i) / deg + 0.37
    roots.push({ re: center + Math.cos(ang) * radius, im: Math.sin(ang) * radius })
  }
  const evalPolyAndDeriv = (z: Complex): [Complex, Complex] => {
    let p: Complex = { re: a[0], im: 0 }
    let dp: Complex = { re: 0, im: 0 }
    for (let i = 1; i <= deg; i++) {
      dp = cadd(cmul(dp, z), p)
      p = cadd(cmul(p, z), { re: a[i], im: 0 })
    }
    return [p, dp]
  }
  for (let iter = 0; iter < 400; iter++) {
    let maxDelta = 0
    for (let i = 0; i < deg; i++) {
      const [p, dp] = evalPolyAndDeriv(roots[i])
      if (cabs(p) < 1e-14) continue
      let sum: Complex = { re: 0, im: 0 }
      for (let j = 0; j < deg; j++) {
        if (j === i) continue
        const diff = csub(roots[i], roots[j])
        if (cabs(diff) > 1e-18) sum = cadd(sum, cdiv({ re: 1, im: 0 }, diff))
      }
      const wDen = csub(dp, cmul(p, sum))
      const delta = cabs(wDen) < 1e-18 ? { re: 1e-6, im: 1e-6 } : cdiv(p, wDen)
      roots[i] = csub(roots[i], delta)
      maxDelta = Math.max(maxDelta, cabs(delta))
    }
    if (maxDelta < 1e-13 * Math.max(1, radius)) break
  }
  // Polish clustered (multiple) roots using higher derivatives so double/triple roots reach full precision
  const used = new Array(deg).fill(false)
  for (let i = 0; i < deg; i++) {
    if (used[i]) continue
    const group = [i]
    for (let j = i + 1; j < deg; j++) {
      if (!used[j] && cabs(csub(roots[i], roots[j])) < 1e-4 * Math.max(1, cabs(roots[i]))) {
        group.push(j)
      }
    }
    if (group.length > 1) {
      let avg: Complex = { re: 0, im: 0 }
      for (const idx of group) { used[idx] = true; avg = cadd(avg, roots[idx]) }
      avg = { re: avg.re / group.length, im: avg.im / group.length }
      // Differentiate polynomial (m-1) times so an m-fold root becomes a simple root
      let dPoly = a.slice()
      for (let k = 1; k < group.length; k++) {
        const next: number[] = []
        const dLen = dPoly.length - 1
        for (let m = 0; m < dLen; m++) next.push(dPoly[m] * (dLen - m))
        dPoly = next
      }
      for (let step = 0; step < 12; step++) {
        let p: Complex = { re: dPoly[0], im: 0 }
        let dp: Complex = { re: 0, im: 0 }
        for (let k = 1; k < dPoly.length; k++) {
          dp = cadd(cmul(dp, avg), p)
          p = cadd(cmul(p, avg), { re: dPoly[k], im: 0 })
        }
        if (cabs(dp) < 1e-18) break
        const delta = cdiv(p, dp)
        avg = csub(avg, delta)
        if (cabs(delta) < 1e-15 * Math.max(1, cabs(avg))) break
      }
      // Accept polished centroid only if original polynomial is still near zero there
      const [checkP] = evalPolyAndDeriv(avg)
      if (cabs(checkP) < 1e-8 * Math.max(1, Math.pow(cabs(avg), deg))) {
        for (const idx of group) roots[idx] = { ...avg }
      }
    }
  }
  // Sort real roots first (ascending), then complex pairs
  const cleaned = roots.map(cleanComplex)
  cleaned.sort((u, v) => {
    const ur = Math.abs(u.im) < 1e-8 ? 0 : 1
    const vr = Math.abs(v.im) < 1e-8 ? 0 : 1
    if (ur !== vr) return ur - vr
    if (Math.abs(u.re - v.re) > 1e-8) return u.re - v.re
    return v.im - u.im
  })
  return out.concat(cleaned)
}

function cleanComplex(z: Complex): Complex {
  const scale = Math.max(1, Math.hypot(z.re, z.im))
  const clean = (v: number): number => (Math.abs(v) < 1e-10 * scale ? 0 : Number(v.toPrecision(12)))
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

/** Newton solve for f(x)=0 on a parsed callback, with perturbation fallback. */
export function newtonSolve(f: (x: number) => number, guess: number, maxIter = 200): number {
  const tryStart = (x0: number): number | null => {
    let x = x0
    for (let i = 0; i < maxIter; i++) {
      let fx: number
      try { fx = f(x) } catch { return null }
      if (!Number.isFinite(fx)) return null
      if (Math.abs(fx) < 1e-12) return x
      const h = 1e-6 * Math.max(1, Math.abs(x))
      let f1: number, f2: number
      try { f1 = f(x + h); f2 = f(x - h) } catch { return null }
      const df = (f1 - f2) / (2 * h)
      if (!Number.isFinite(df) || Math.abs(df) < 1e-14) return null
      const nx = x - fx / df
      if (!Number.isFinite(nx)) return null
      if (Math.abs(nx - x) < 1e-13 * Math.max(1, Math.abs(nx))) {
        let fnx: number
        try { fnx = f(nx) } catch { return null }
        if (Number.isFinite(fnx) && Math.abs(fnx) < 1e-7) return nx
        return null
      }
      x = nx
    }
    return null
  }
  for (const s of [guess, guess + 0.1, guess - 0.1, guess + 1, guess - 1, 1, -1]) {
    const r = tryStart(s)
    if (r !== null) return r
  }
  throw new Error('无法求解')
}
