import {
  Num, ZERO, ONE, add, sub, mul, div, neg, absNum, num, sqrt, isZero,
  CalcError, Decimal, fromRad, AngleMode,
} from './num.js'

export type Mat = Num[][]
export type Vec = Num[]

const dimError = () => new CalcError('Dimension')

export function shape(m: Mat): [number, number] {
  return [m.length, m.length ? m[0].length : 0]
}

export function assertRect(m: Mat): void {
  if (!m.length) throw dimError()
  const c = m[0].length
  for (const row of m) if (row.length !== c) throw dimError()
}

export function matCopy(m: Mat): Mat {
  return m.map((r) => r.slice())
}

export function matAdd(a: Mat, b: Mat): Mat {
  const [ra, ca] = shape(a)
  const [rb, cb] = shape(b)
  if (ra !== rb || ca !== cb) throw dimError()
  return a.map((row, i) => row.map((x, j) => add(x, b[i][j])))
}
export function matSub(a: Mat, b: Mat): Mat {
  const [ra, ca] = shape(a)
  const [rb, cb] = shape(b)
  if (ra !== rb || ca !== cb) throw dimError()
  return a.map((row, i) => row.map((x, j) => sub(x, b[i][j])))
}
export function matScale(a: Mat, k: Num): Mat {
  return a.map((row) => row.map((x) => mul(x, k)))
}
export function matMul(a: Mat, b: Mat): Mat {
  const [ra, ca] = shape(a)
  const [rb, cb] = shape(b)
  if (ca !== rb) throw dimError()
  const out: Mat = []
  for (let i = 0; i < ra; i++) {
    const row: Num[] = []
    for (let j = 0; j < cb; j++) {
      let s = ZERO()
      for (let k = 0; k < ca; k++) s = add(s, mul(a[i][k], b[k][j]))
      row.push(s)
    }
    out.push(row)
  }
  return out
}

export function matT(a: Mat): Mat {
  const [r, c] = shape(a)
  const out: Mat = []
  for (let j = 0; j < c; j++) {
    const row: Num[] = []
    for (let i = 0; i < r; i++) row.push(a[i][j])
    out.push(row)
  }
  return out
}

export function identity(n: number): Mat {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? ONE() : ZERO())),
  )
}

export function matDet(a: Mat): Num {
  const [n, c] = shape(a)
  if (n !== c) throw dimError()
  if (n === 1) return a[0][0]
  const m = matCopy(a)
  let det = ONE()
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) if (absNum(m[r][col]).re.gt(absNum(m[pivot][col]).re)) pivot = r
    if (isZero(m[pivot][col])) return ZERO()
    if (pivot !== col) {
      ;[m[pivot], m[col]] = [m[col], m[pivot]]
      det = neg(det)
    }
    det = mul(det, m[col][col])
    for (let r = col + 1; r < n; r++) {
      const factor = div(m[r][col], m[col][col])
      for (let k = col; k < n; k++) m[r][k] = sub(m[r][k], mul(factor, m[col][k]))
    }
  }
  return det
}

export function matInv(a: Mat): Mat {
  const [n, c] = shape(a)
  if (n !== c) throw dimError()
  const m = matCopy(a)
  const inv = identity(n)
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) if (absNum(m[r][col]).re.gt(absNum(m[pivot][col]).re)) pivot = r
    if (isZero(m[pivot][col])) throw new CalcError('Math')
    if (pivot !== col) {
      ;[m[pivot], m[col]] = [m[col], m[pivot]]
      ;[inv[pivot], inv[col]] = [inv[col], inv[pivot]]
    }
    const p = m[col][col]
    for (let k = 0; k < n; k++) {
      m[col][k] = div(m[col][k], p)
      inv[col][k] = div(inv[col][k], p)
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const factor = m[r][col]
      if (isZero(factor)) continue
      for (let k = 0; k < n; k++) {
        m[r][k] = sub(m[r][k], mul(factor, m[col][k]))
        inv[r][k] = sub(inv[r][k], mul(factor, inv[col][k]))
      }
    }
  }
  return inv
}

/** Row echelon form (not part of fx-999CN CW, kept for the matrix workbench). */
export function matRef(a: Mat): Mat {
  const m = matCopy(a)
  const [r, c] = shape(m)
  let lead = 0
  for (let row = 0; row < r && lead < c; row++) {
    let i = row
    while (isZero(m[i][lead])) {
      i++
      if (i === r) {
        i = row
        lead++
        if (lead === c) return m
      }
    }
    ;[m[i], m[row]] = [m[row], m[i]]
    const p = m[row][lead]
    for (let k = 0; k < c; k++) m[row][k] = div(m[row][k], p)
    for (let i2 = row + 1; i2 < r; i2++) {
      const f = m[i2][lead]
      if (isZero(f)) continue
      for (let k = 0; k < c; k++) m[i2][k] = sub(m[i2][k], mul(f, m[row][k]))
    }
    lead++
  }
  return m
}

export function matRref(a: Mat): Mat {
  const m = matCopy(a)
  const [r, c] = shape(m)
  let lead = 0
  for (let row = 0; row < r && lead < c; row++) {
    let i = row
    while (isZero(m[i][lead])) {
      i++
      if (i === r) {
        i = row
        lead++
        if (lead === c) return m
      }
    }
    ;[m[i], m[row]] = [m[row], m[i]]
    const p = m[row][lead]
    for (let k = 0; k < c; k++) m[row][k] = div(m[row][k], p)
    for (let i2 = 0; i2 < r; i2++) {
      if (i2 === row) continue
      const f = m[i2][lead]
      if (isZero(f)) continue
      for (let k = 0; k < c; k++) m[i2][k] = sub(m[i2][k], mul(f, m[row][k]))
    }
    lead++
  }
  return m
}

export function matAugment(a: Mat, b: Mat): Mat {
  const [ra] = shape(a)
  const [rb] = shape(b)
  if (ra !== rb) throw dimError()
  return a.map((row, i) => row.concat(b[i]))
}

export function matPow(a: Mat, e: number): Mat {
  const [n, c] = shape(a)
  if (n !== c) throw dimError()
  if (e < 0) return matPow(matInv(a), -e)
  let out = identity(n)
  let base = a
  let k = e
  while (k > 0) {
    if (k & 1) out = matMul(out, base)
    base = matMul(base, base)
    k = Math.floor(k / 2)
  }
  return out
}

// ---------------- vectors ----------------
export function dot(a: Vec, b: Vec): Num {
  if (a.length !== b.length) throw dimError()
  let s = ZERO()
  for (let i = 0; i < a.length; i++) s = add(s, mul(a[i], b[i]))
  return s
}
export function cross(a: Vec, b: Vec): Vec {
  if (a.length !== 3 || b.length !== 3) throw dimError()
  return [
    sub(mul(a[1], b[2]), mul(a[2], b[1])),
    sub(mul(a[2], b[0]), mul(a[0], b[2])),
    sub(mul(a[0], b[1]), mul(a[1], b[0])),
  ]
}
export function norm(a: Vec): Num {
  return sqrt(dot(a, a))
}
export function unit(a: Vec): Vec {
  const n = norm(a)
  if (isZero(n)) throw new CalcError('Math')
  return a.map((x) => div(x, n))
}
export function angleBetween(a: Vec, b: Vec, mode: AngleMode): Num {
  const na = norm(a)
  const nb = norm(b)
  if (isZero(na) || isZero(nb)) throw new CalcError('Math')
  const c = div(dot(a, b), mul(na, nb))
  const clamped = Decimal.max(-1, Decimal.min(1, c.re))
  return num(fromRad(Decimal.acos(clamped), mode))
}
export function vecAdd(a: Vec, b: Vec): Vec {
  if (a.length !== b.length) throw dimError()
  return a.map((x, i) => add(x, b[i]))
}
export function vecSub(a: Vec, b: Vec): Vec {
  if (a.length !== b.length) throw dimError()
  return a.map((x, i) => sub(x, b[i]))
}
export function vecScale(a: Vec, k: Num): Vec {
  return a.map((x) => mul(x, k))
}
