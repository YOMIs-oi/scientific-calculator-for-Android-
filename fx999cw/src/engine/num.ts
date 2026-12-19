import Decimal from 'decimal.js'
import { Fraction, fracSane } from './rational.js'

Decimal.set({
  precision: 23,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -9,
  toExpPos: 12,
  maxE: 9e15,
  minE: -9e15,
})

export { Decimal, Fraction }

export type AngleMode = 'Deg' | 'Rad' | 'Grad'

export class CalcError extends Error {
  kind: 'Math' | 'Syntax' | 'Range' | 'Argument' | 'Variable' | 'Dimension'
  constructor(kind: CalcError['kind'], message?: string) {
    super(message ?? kind + ' ERROR')
    this.kind = kind
  }
}

export const mathError = (msg?: string) => new CalcError('Math', msg)
export const syntaxError = (msg?: string) => new CalcError('Syntax', msg)

/** A calculator number: real or complex, with an optional exact rational shadow. */
export interface Num {
  re: Decimal
  im: Decimal
  /** Exact rational value when the number is real and exactly rational. */
  f: Fraction | null
}

export const ZERO = (): Num => ({ re: new Decimal(0), im: new Decimal(0), f: new Fraction(0) })
export const ONE = (): Num => ({ re: new Decimal(1), im: new Decimal(0), f: new Fraction(1) })

export function num(x: Decimal.Value, f?: Fraction | null): Num {
  return { re: new Decimal(x), im: new Decimal(0), f: f ?? null }
}

/** Exact fraction for a decimal literal such as "0.25" or "123". */
export function exactFractionOf(s: string): Fraction | null {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s)
  if (!m) return null
  const digits = (m[2] + (m[3] ?? '')).replace(/^0+(?=\d)/, '')
  if (digits.length > 15) return null
  const den = 10n ** BigInt((m[3] ?? '').length)
  const n = BigInt(m[2] + (m[3] ?? '')) * (m[1] ? -1n : 1n)
  return new Fraction(n, den)
}

/** Number literal as typed by the user: keeps an exact rational shadow. */
export function numLit(s: string): Num {
  return { re: new Decimal(s), im: new Decimal(0), f: exactFractionOf(s) }
}

export function rat(n: number | bigint, d: number | bigint = 1): Num {
  const fr = new Fraction(n, d)
  return { re: new Decimal(fr.n.toString()).div(fr.d.toString()), im: new Decimal(0), f: fr }
}

export function cplx(re: Decimal.Value, im: Decimal.Value): Num {
  return { re: new Decimal(re), im: new Decimal(im), f: null }
}

export const I = (): Num => cplx(0, 1)

export function isReal(a: Num): boolean {
  return a.im.isZero()
}
export function isZero(a: Num): boolean {
  return a.re.isZero() && a.im.isZero()
}
export function isInteger(a: Num): boolean {
  return isReal(a) && a.re.isInteger()
}
export function isPositiveReal(a: Num): boolean {
  return isReal(a) && a.re.gt(0)
}

export function add(a: Num, b: Num): Num {
  const f = fracSane(a.f && b.f && isReal(a) && isReal(b) ? a.f.add(b.f) : null)
  return { re: a.re.plus(b.re), im: a.im.plus(b.im), f }
}
export function sub(a: Num, b: Num): Num {
  const f = fracSane(a.f && b.f && isReal(a) && isReal(b) ? a.f.sub(b.f) : null)
  return { re: a.re.minus(b.re), im: a.im.minus(b.im), f }
}
export function neg(a: Num): Num {
  return { re: a.re.neg(), im: a.im.neg(), f: a.f ? a.f.neg() : null }
}
export function mul(a: Num, b: Num): Num {
  const re = a.re.mul(b.re).minus(a.im.mul(b.im))
  const im = a.re.mul(b.im).plus(a.im.mul(b.re))
  const f = fracSane(a.f && b.f && isReal(a) && isReal(b) ? a.f.mul(b.f) : null)
  return { re, im, f }
}
export function div(a: Num, b: Num): Num {
  if (isZero(b)) throw mathError()
  if (isReal(a) && isReal(b)) {
    const f = fracSane(a.f && b.f ? a.f.div(b.f) : null)
    return { re: a.re.div(b.re), im: new Decimal(0), f }
  }
  const den = b.re.mul(b.re).plus(b.im.mul(b.im))
  return cplx(
    a.re.mul(b.re).plus(a.im.mul(b.im)).div(den),
    a.im.mul(b.re).minus(a.re.mul(b.im)).div(den),
  )
}

export function absNum(a: Num): Num {
  if (isReal(a)) {
    const v = a.re.abs()
    return { re: v, im: new Decimal(0), f: a.f ? a.f.abs() : null }
  }
  return num(a.re.mul(a.re).plus(a.im.mul(a.im)).sqrt())
}

export function arg(a: Num, mode: AngleMode): Num {
  const r = Decimal.atan2(a.im, a.re)
  return num(fromRad(r, mode))
}

export function conj(a: Num): Num {
  return { re: a.re, im: a.im.neg(), f: a.f }
}

export function rePart(a: Num): Num {
  return num(a.re)
}
export function imPart(a: Num): Num {
  return num(a.im)
}

function realFractionPow(f: Fraction, e: number): Fraction | null {
  if (!Number.isInteger(e) || Math.abs(e) > 1000) return null
  try {
    const r = f.pow(Math.abs(e))
    return fracSane(e < 0 ? new Fraction(1).div(r) : r)
  } catch {
    return null
  }
}

export function pow(a: Num, b: Num): Num {
  if (!isReal(b)) return complexPow(a, b)
  if (isZero(a) && b.re.lte(0)) throw mathError()
  if (b.re.isInteger() && b.re.abs().lte(10000)) {
    const e = b.re.toNumber()
    if (isReal(a)) {
      const f = a.f ? realFractionPow(a.f, e) : null
      return { re: a.re.pow(e), im: new Decimal(0), f }
    }
    let base = a
    let n = Math.abs(e)
    let acc = ONE()
    while (n > 0) {
      if (n & 1) acc = mul(acc, base)
      base = mul(base, base)
      n = Math.floor(n / 2)
    }
    return e < 0 ? div(ONE(), acc) : acc
  }
  if (isReal(a) && a.re.gt(0)) return num(a.re.pow(b.re))
  return complexPow(a, b)
}

export function sqr(a: Num): Num {
  return pow(a, num(2))
}

function lnComplex(a: Num): Num {
  if (isZero(a)) throw mathError()
  const r = a.re.mul(a.re).plus(a.im.mul(a.im)).sqrt()
  return cplx(Decimal.ln(r), Decimal.atan2(a.im, a.re))
}

function expComplex(a: Num): Num {
  const r = a.re.exp()
  return cplx(r.mul(Decimal.cos(a.im)), r.mul(Decimal.sin(a.im)))
}

function complexPow(a: Num, b: Num): Num {
  if (isZero(a)) {
    if (isZero(b)) throw mathError()
    return ZERO()
  }
  if (isZero(b)) return ONE()
  return expComplex(mul(b, lnComplex(a)))
}

export function ln(a: Num): Num {
  if (isReal(a)) {
    if (a.re.lte(0)) throw mathError()
    return num(a.re.ln())
  }
  return lnComplex(a)
}

export function log10(a: Num): Num {
  if (isReal(a) && a.re.gt(0)) return num(a.re.log(10))
  return div(ln(a), num(Decimal.ln(10)))
}

export function exp(a: Num): Num {
  if (isReal(a)) return num(a.re.exp())
  return expComplex(a)
}

export function sqrt(a: Num): Num {
  if (isReal(a)) {
    if (a.re.isNegative()) return cplx(0, a.re.neg().sqrt())
    const re = a.re.sqrt()
    let f: Fraction | null = null
    if (a.f && a.f.s > 0) {
      const n = Math.sqrt(Number(a.f.n))
      const d = Math.sqrt(Number(a.f.d))
      if (Number.isInteger(n) && Number.isInteger(d)) f = new Fraction(n, d)
    }
    return { re, im: new Decimal(0), f }
  }
  const r = a.re.mul(a.re).plus(a.im.mul(a.im)).sqrt()
  const theta = Decimal.atan2(a.im, a.re).div(2)
  return cplx(r.sqrt().mul(Decimal.cos(theta)), r.sqrt().mul(Decimal.sin(theta)))
}

export function root(a: Num, n: Num): Num {
  if (!isReal(n) || !n.re.isInteger() || n.re.isZero()) throw mathError()
  const k = n.re.toNumber()
  if (isReal(a) && a.re.isNegative() && Math.abs(k) % 2 === 1) {
    return num(a.re.neg().pow(new Decimal(1).div(k)).neg())
  }
  return pow(a, num(new Decimal(1).div(k)))
}

export function toRad(x: Decimal, mode: AngleMode): Decimal {
  switch (mode) {
    case 'Deg':
      return x.mul(Decimal.acos(-1)).div(180)
    case 'Grad':
      return x.mul(Decimal.acos(-1)).div(200)
    default:
      return x
  }
}
export function fromRad(x: Decimal, mode: AngleMode): Decimal {
  switch (mode) {
    case 'Deg':
      return x.mul(180).div(Decimal.acos(-1))
    case 'Grad':
      return x.mul(200).div(Decimal.acos(-1))
    default:
      return x
  }
}

const PI = () => Decimal.acos(-1)

function isTanPole(x: Decimal, mode: AngleMode): boolean {
  if (mode === 'Deg') {
    const m = x.mod(180)
    return m.eq(90) || m.eq(-90)
  }
  if (mode === 'Grad') {
    const m = x.mod(200)
    return m.eq(100) || m.eq(-100)
  }
  const half = PI().div(2)
  return x.div(half).isInteger() && x.div(half).abs().mod(2).eq(1)
}

export function sin(a: Num, mode: AngleMode): Num {
  if (!isReal(a)) {
    const re = toRad(a.re, mode)
    const im = toRad(a.im, mode)
    return cplx(Decimal.sin(re).mul(Decimal.cosh(im)), Decimal.cos(re).mul(Decimal.sinh(im)))
  }
  return num(Decimal.sin(toRad(a.re, mode)))
}
export function cos(a: Num, mode: AngleMode): Num {
  if (!isReal(a)) {
    const re = toRad(a.re, mode)
    const im = toRad(a.im, mode)
    return cplx(Decimal.cos(re).mul(Decimal.cosh(im)), Decimal.sin(re).mul(Decimal.sinh(im)).neg())
  }
  return num(Decimal.cos(toRad(a.re, mode)))
}
export function tan(a: Num, mode: AngleMode): Num {
  if (isReal(a) && isTanPole(a.re, mode)) throw mathError()
  return div(sin(a, mode), cos(a, mode))
}
export function asin(a: Num, mode: AngleMode): Num {
  if (isReal(a)) {
    if (a.re.abs().gt(1)) throw mathError()
    return num(fromRad(Decimal.asin(a.re), mode))
  }
  const one = ONE()
  const iz = mul(I(), a)
  return div(mul(num(-1), lnComplex(add(iz, sqrt(add(one, mul(iz, iz)))))), I())
}
export function acos(a: Num, mode: AngleMode): Num {
  return sub(num(fromRad(PI().div(2), mode)), asin(a, mode))
}
export function atan(a: Num, mode: AngleMode): Num {
  if (isReal(a)) return num(fromRad(Decimal.atan(a.re), mode))
  const i = I()
  const one = ONE()
  return div(mul(i, num(0.5)), lnComplex(div(add(one, mul(i, a)), sub(one, mul(i, a)))))
}

export function sinh(a: Num): Num {
  if (isReal(a)) return num(Decimal.sinh(a.re))
  return div(sub(exp(a), exp(neg(a))), num(2))
}
export function cosh(a: Num): Num {
  if (isReal(a)) return num(Decimal.cosh(a.re))
  return div(add(exp(a), exp(neg(a))), num(2))
}
export function tanh(a: Num): Num {
  return div(sinh(a), cosh(a))
}
export function asinh(a: Num): Num {
  if (isReal(a)) return num(Decimal.asinh(a.re))
  return ln(add(a, sqrt(add(sqr(a), ONE()))))
}
export function acosh(a: Num): Num {
  return ln(add(a, sqrt(sub(sqr(a), ONE()))))
}
export function atanh(a: Num): Num {
  return mul(num(0.5), ln(div(add(ONE(), a), sub(ONE(), a))))
}

export function factorial(a: Num): Num {
  if (!isReal(a) || !a.re.isInteger() || a.re.isNegative()) throw mathError()
  const n = a.re.toNumber()
  if (n > 69) throw mathError()
  let r = new Decimal(1)
  for (let i = 2; i <= n; i++) r = r.mul(i)
  let f: Fraction | null = null
  if (n <= 18) {
    let p = 1n
    for (let i = 2; i <= n; i++) p *= BigInt(i)
    f = new Fraction(p)
  }
  return num(r, f)
}

export function permutation(n: Num, r: Num): Num {
  if (!isReal(n) || !isReal(r)) throw mathError()
  const N = n.re.toNumber()
  const R = r.re.toNumber()
  if (!n.re.isInteger() || !r.re.isInteger() || N < 0 || R < 0 || R > N) throw mathError()
  let out = new Decimal(1)
  for (let i = 0; i < R; i++) out = out.mul(N - i)
  return num(out)
}

export function combination(n: Num, r: Num): Num {
  if (!isReal(n) || !isReal(r)) throw mathError()
  const N = n.re.toNumber()
  const R = r.re.toNumber()
  if (!n.re.isInteger() || !r.re.isInteger() || N < 0 || R < 0 || R > N) throw mathError()
  let out = new Decimal(1)
  for (let i = 1; i <= R; i++) out = out.mul(N - R + i).div(i)
  return num(out.round())
}

export function gcdNum(a: Num, b: Num): Num {
  if (!isReal(a) || !isReal(b) || !a.re.isInteger() || !b.re.isInteger()) throw mathError()
  let x = a.re.abs()
  let y = b.re.abs()
  while (!y.isZero()) {
    const t = x.mod(y)
    x = y
    y = t
  }
  return num(x)
}
export function lcmNum(a: Num, b: Num): Num {
  if (!isReal(a) || !isReal(b) || !a.re.isInteger() || !b.re.isInteger()) throw mathError()
  if (a.re.isZero() || b.re.isZero()) return ZERO()
  return num(a.re.div(gcdNum(a, b).re).mul(b.re).abs())
}

export function modNum(a: Num, b: Num): Num {
  if (!isReal(a) || !isReal(b) || !a.re.isInteger() || !b.re.isInteger() || b.re.isZero()) throw mathError()
  return num(a.re.mod(b.re))
}

export function floorNum(a: Num): Num {
  if (!isReal(a)) throw mathError()
  return num(a.re.floor())
}
export function ceilNum(a: Num): Num {
  if (!isReal(a)) throw mathError()
  return num(a.re.ceil())
}
export function intNum(a: Num): Num {
  if (!isReal(a)) throw mathError()
  return num(a.re.trunc())
}
export function fracNum(a: Num): Num {
  if (!isReal(a)) throw mathError()
  return num(a.re.minus(a.re.trunc()))
}
export function roundNum(a: Num, digits = 0): Num {
  if (!isReal(a)) throw mathError()
  const d = Math.max(0, Math.min(9, Math.trunc(digits)))
  return num(a.re.toDecimalPlaces(d))
}

export function signNum(a: Num): Num {
  if (isReal(a)) return num(Math.sign(a.re.toNumber()))
  throw mathError()
}

export function equals(a: Num, b: Num, eps = 1e-14): boolean {
  if (!isReal(a) || !isReal(b)) {
    return a.re.minus(b.re).abs().lt(eps) && a.im.minus(b.im).abs().lt(eps)
  }
  const d = a.re.minus(b.re).abs()
  const scale = Decimal.max(a.re.abs(), b.re.abs(), 1)
  return d.lte(scale.mul(eps))
}

/** Normalise -0 and detect overflow/underflow the way the calculator does. */
export function sanitize(a: Num): Num {
  const limit = new Decimal('9.999999999e99')
  const tiny = new Decimal('1e-99')
  const fix = (d: Decimal): Decimal => {
    if (d.isZero()) return new Decimal(0)
    if (d.isFinite() && d.abs().gt(limit)) throw mathError()
    if (d.isFinite() && d.abs().lt(tiny)) return new Decimal(0)
    return d
  }
  return { re: fix(a.re), im: fix(a.im), f: a.f }
}

/** Random number in [0,1) with plenty of digits. */
export function random(): Num {
  const digits = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('')
  return num('0.' + digits)
}
