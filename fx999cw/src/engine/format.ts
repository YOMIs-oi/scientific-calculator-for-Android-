import { Decimal, Fraction, Num, isReal, isZero } from './num.js'
import type { Settings, Value } from './types.js'

export interface Formatted {
  text: string
  latex: string
  kind: 'num' | 'mat' | 'vec' | 'bool'
  /** true when the displayed value is rounded / approximate */
  approx?: boolean
  /** exact fraction, when available */
  fraction?: Fraction
}

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
}
export const sup = (s: string): string => s.split('').map((c) => SUP[c] ?? c).join('')

export function groupSeparator(settings: Settings): string {
  return settings.decimalPoint === ',' ? ';' : ','
}

function cleanFixed(s: string): string {
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return s === '-0' ? '0' : s
}

function withSeparators(intPart: string, settings: Settings): string {
  if (!settings.digitSeparator) return intPart
  const neg = intPart.startsWith('-')
  const body = neg ? intPart.slice(1) : intPart
  const grouped = body.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator(settings))
  return (neg ? '-' : '') + grouped
}

function exponentThreshold(settings: Settings): { high: Decimal; low: Decimal } {
  return {
    high: new Decimal('1e10'),
    low: new Decimal(settings.display === 'Norm1' ? '1e-2' : '1e-9'),
  }
}

function splitExponent(d: Decimal, sig: number): { mant: string; exp: number } {
  const sd = d.abs().toSignificantDigits(sig)
  const exp = sd.e
  const mant = sd.div(new Decimal(10).pow(exp)).toSignificantDigits(sig).toFixed()
  return { mant: cleanFixed(mant), exp }
}

const ENG_SYMBOLS: Array<[number, string]> = [
  [-15, 'f'], [-12, 'p'], [-9, 'n'], [-6, 'μ'], [-3, 'm'],
  [3, 'k'], [6, 'M'], [9, 'G'], [12, 'T'], [15, 'P'], [18, 'E'],
]

export interface NumFormatOptions {
  forceDecimal?: boolean
  forceEng?: boolean
  dms?: boolean
}

export function formatNum(n: Num, settings: Settings, opts: NumFormatOptions = {}): Formatted {
  if (opts.dms && isReal(n)) return formatDMS(n.re)
  if (!isReal(n)) return formatComplex(n, settings, opts)
  if (n.re.isNaN() || !n.re.isFinite()) return { text: 'Math ERROR', latex: '\\text{Math ERROR}', kind: 'num' }
  const d = n.re

  if (!opts.forceDecimal && settings.io !== 'DecimalO' && !settings.eng && n.f) {
    const isInt = n.f.d === 1n
    const useDecimalFormatting = isInt && (settings.display === 'Fix' || settings.display === 'Sci' || settings.digitSeparator)
    if (!useDecimalFormatting) {
      const frac = formatFraction(n.f, settings)
      if (frac) return frac
    }
  }

  const eng = opts.forceEng || (settings.eng && !opts.forceDecimal)
  if (eng && !d.isZero()) return formatEngineering(d)

  const { high, low } = exponentThreshold(settings)
  const abs = d.abs()

  if (settings.display === 'Sci') {
    const sig = Math.max(1, Math.min(10, settings.digits))
    if (d.isZero()) return { text: '0', latex: '0', kind: 'num' }
    const { mant, exp } = splitExponent(d, sig)
    const sign = d.isNegative() ? '-' : ''
    const textMant = settings.decimalPoint === ',' ? mant.replace('.', ',') : mant
    const latexMant = settings.decimalPoint === ',' ? mant.replace('.', '{,}') : mant
    const text = `${sign}${textMant}×10${sup(String(exp))}`
    return { text, latex: `${sign}${latexMant}\\times 10^{${exp}}`, kind: 'num', approx: true, fraction: n.f ?? undefined }
  }

  if (settings.display === 'Fix' && abs.lt(high)) {
    const digits = Math.max(0, Math.min(9, settings.digits))
    const fixed = d.toFixed(digits)
    const neg = fixed.startsWith('-')
    const body = neg ? fixed.slice(1) : fixed
    const [ip, fp] = body.split('.')
    const grouped = withSeparators(ip, settings)
    const text = (neg ? '-' : '') + (fp === undefined ? grouped : `${grouped}${settings.decimalPoint}${fp}`)
    const latexBody = fp === undefined ? grouped.replace(/,/g, '{,}') : `${grouped.replace(/,/g, '{,}')}${settings.decimalPoint === ',' ? '{,}' : '.'}${fp}`
    return { text, latex: (neg ? '-' : '') + latexBody, kind: 'num', approx: !n.f || n.f.d !== 1n, fraction: n.f ?? undefined }
  }

  if (d.isZero()) return { text: '0', latex: '0', kind: 'num', fraction: n.f ?? undefined }

  if (abs.gte(high) || abs.lte(low)) {
    const { mant, exp } = splitExponent(d, 10)
    const sign = d.isNegative() ? '-' : ''
    const text = `${sign}${mant}×10${sup(String(exp))}`
    return { text, latex: `${sign}${mant}\\times 10^{${exp}}`, kind: 'num', approx: true, fraction: n.f ?? undefined }
  }

  const sd = d.toSignificantDigits(10)
  const plain = cleanFixed(sd.toFixed())
  const neg = plain.startsWith('-')
  const body = neg ? plain.slice(1) : plain
  const [ip, fp] = body.split('.')
  const grouped = withSeparators(ip, settings)
  const text = (neg ? '-' : '') + (fp === undefined ? grouped : `${grouped}${settings.decimalPoint}${fp}`)
  const latexBody = fp === undefined ? grouped.replace(/,/g, '{,}') : `${grouped.replace(/,/g, '{,}')}${settings.decimalPoint === ',' ? '{,}' : '.'}${fp}`
  return {
    text,
    latex: (neg ? '-' : '') + latexBody,
    kind: 'num',
    approx: !n.f,
    fraction: n.f ?? undefined,
  }
}

export function formatFraction(f: Fraction, settings: Settings): Formatted | null {
  if (f.d === 1n) {
    const raw = f.n.toString()
    if (raw.replace('-', '').length > 10) return null
    return { text: raw, latex: raw, kind: 'num', fraction: f }
  }
  const sign = f.s < 0 ? '-' : ''
  const absN = f.n < 0n ? -f.n : f.n
  const d = f.d
  const improper = absN >= d
  const useMixed = settings.fraction === 'mixed' && improper
  const whole = useMixed ? absN / d : 0n
  const numer = useMixed ? absN % d : absN
  if (numer === 0n) {
    const t = `${sign}${whole.toString()}`
    if (whole.toString().length > 10) return null
    return { text: t, latex: t, kind: 'num', fraction: f }
  }
  const wholeStr = useMixed ? whole.toString() : ''
  const numerStr = numer.toString()
  const denStr = d.toString()
  const digitCount = wholeStr.length + numerStr.length + denStr.length
  if (digitCount > 10) return null
  if (useMixed) {
    return {
      text: `${sign}${wholeStr} ${numerStr}/${denStr}`,
      latex: `${sign}${wholeStr}\\frac{${numerStr}}{${denStr}}`,
      kind: 'num',
      fraction: f,
    }
  }
  return {
    text: `${sign}${numerStr}/${denStr}`,
    latex: `${sign}\\frac{${numerStr}}{${denStr}}`,
    kind: 'num',
    fraction: f,
  }
}

function formatEngineering(d: Decimal): Formatted {
  const sign = d.isNegative() ? '-' : ''
  const abs = d.abs()
  const e = abs.e
  let base = Math.floor(e / 3) * 3
  base = Math.max(-15, Math.min(18, base))
  const m = cleanFixed(abs.div(new Decimal(10).pow(base)).toSignificantDigits(10).toFixed())
  const sym = ENG_SYMBOLS.find(([p]) => p === base)?.[1]
  if (sym) {
    return { text: `${sign}${m}${sym}`, latex: `${sign}${m}\\,\\text{${sym}}`, kind: 'num', approx: true }
  }
  return {
    text: `${sign}${m}×10${sup(String(base))}`,
    latex: `${sign}${m}\\times 10^{${base}}`,
    kind: 'num',
    approx: true,
  }
}

function formatComplex(n: Num, settings: Settings, opts: NumFormatOptions): Formatted {
  const re = n.re
  const im = n.im
  const fmt = (x: Decimal): Formatted =>
    formatNum({ re: x, im: new Decimal(0), f: null }, { ...settings, io: 'DecimalO' }, { ...opts, forceDecimal: true })
  if (settings.complexFormat === 'polar') {
    const r = re.mul(re).plus(im.mul(im)).sqrt()
    const pi = Decimal.acos(-1)
    let theta = Decimal.atan2(im, re)
    if (settings.angle === 'Deg') theta = theta.mul(180).div(pi)
    else if (settings.angle === 'Grad') theta = theta.mul(200).div(pi)
    const rf = fmt(r)
    const tf = fmt(theta)
    return { text: `${rf.text}∠${tf.text}`, latex: `${rf.latex}\\angle ${tf.latex}`, kind: 'num', approx: true }
  }
  if (im.isZero()) return formatNum({ re, im: new Decimal(0), f: n.f }, settings, opts)
  const reZero = re.isZero()
  const sign = im.isNegative() ? '−' : '+'
  const absIm = im.abs()
  const imFmt = absIm.eq(1) ? null : fmt(absIm)
  const imText = imFmt ? imFmt.text : ''
  const imLatex = imFmt ? imFmt.latex : ''
  if (reZero) {
    const negPrefix = im.isNegative() ? '-' : ''
    return { text: `${negPrefix}${imText}i`, latex: `${negPrefix}${imLatex}\\mathrm{i}`, kind: 'num', approx: true }
  }
  const reFmt = fmt(re)
  return {
    text: `${reFmt.text} ${sign} ${imText}i`,
    latex: `${reFmt.latex} ${sign === '−' ? '-' : '+'} ${imLatex}\\mathrm{i}`,
    kind: 'num',
    approx: true,
  }
}

export function formatValue(v: Value, settings: Settings, opts: NumFormatOptions = {}): Formatted {
  switch (v.k) {
    case 'num':
      return formatNum(v.n, settings, opts)
    case 'bool':
      return { text: v.b ? '真' : '假', latex: v.b ? '\\text{真}' : '\\text{假}', kind: 'bool' }
    case 'mat': {
      const rows = v.m.map((row) => row.map((x) => fmtCell(x, settings)))
      return {
        text: '[' + rows.map((r) => '[' + r.map((c) => c.text).join(',') + ']').join(',') + ']',
        latex: '\\begin{bmatrix}' + rows.map((r) => r.map((c) => c.latex).join(' & ')).join(' \\\\ ') + '\\end{bmatrix}',
        kind: 'mat',
      }
    }
    case 'vec': {
      const items = v.v.map((x) => fmtCell(x, settings))
      return {
        text: '[' + items.map((c) => c.text).join(',') + ']',
        latex: '\\begin{bmatrix}' + items.map((c) => c.latex).join(' \\\\ ') + '\\end{bmatrix}',
        kind: 'vec',
      }
    }
  }
}

function fmtCell(x: Num, settings: Settings): Formatted {
  return formatNum(x, { ...settings, io: 'DecimalO' }, { forceDecimal: true })
}

export function formatDMS(deg: Decimal): Formatted {
  const sign = deg.isNegative() ? '-' : ''
  let abs = deg.abs()
  let d = abs.trunc()
  abs = abs.minus(d).mul(60)
  let m = abs.trunc()
  let sNum = abs.minus(m).mul(60).toDecimalPlaces(2)
  if (sNum.gte(60)) {
    sNum = sNum.minus(60)
    m = m.plus(1)
  }
  if (m.gte(60)) {
    m = m.minus(60)
    d = d.plus(1)
  }
  const s = cleanFixed(sNum.toFixed())
  return {
    text: `${sign}${d.toFixed()}°${m.toFixed()}′${s}″`,
    latex: `${sign}${d.toFixed()}^{\\circ}${m.toFixed()}'${s}''`,
    kind: 'num',
    approx: true,
  }
}

/** Approximate a decimal as a fraction, Casio-style (for the S⇔D key). */
export function decimalToFraction(d: Decimal, maxDen = 1000000): Fraction | null {
  if (!d.isFinite()) return null
  if (d.isInteger()) {
    const s = d.toFixed(0)
    if (s.replace('-', '').length > 30) return null
    return new Fraction(BigInt(s))
  }
  const sign = d.isNegative() ? -1 : 1
  const x = d.abs()
  let h1 = new Decimal(1), h0 = new Decimal(0), k1 = new Decimal(0), k0 = new Decimal(1)
  let b = x
  for (let i = 0; i < 64; i++) {
    const a = b.floor()
    const h2 = a.mul(h1).plus(h0)
    const k2 = a.mul(k1).plus(k0)
    if (k2.gt(maxDen)) break
    h0 = h1; h1 = h2
    k0 = k1; k1 = k2
    if (h1.div(k1).minus(x).abs().lt(new Decimal('1e-11'))) {
      return new Fraction(BigInt(sign * Math.round(h1.toNumber())), BigInt(Math.round(k1.toNumber())))
    }
    const rem = b.minus(a)
    if (rem.isZero()) break
    b = new Decimal(1).div(rem)
  }
  return null
}

export function primeFactorize(n: number): string | null {
  if (!Number.isInteger(n) || Math.abs(n) > 1e12 || n === 0) return null
  const neg = n < 0
  let x = Math.abs(n)
  if (x === 1) return neg ? '-1' : '1'
  const parts: string[] = []
  let p = 2
  while (x > 1 && p * p <= x) {
    let c = 0
    while (x % p === 0) { x /= p; c++ }
    if (c) parts.push(c === 1 ? String(p) : `${p}${sup(String(c))}`)
    p += p === 2 ? 1 : 2
  }
  if (x > 1) parts.push(String(x))
  return (neg ? '-' : '') + parts.join('×')
}

/** Convert a numeric value to a fraction for the format menu, if sensible. */
export function toFractionForDisplay(n: Num): Fraction | null {
  if (!isReal(n)) return null
  if (n.f) return n.f
  if (isZero(n)) return new Fraction(0)
  return decimalToFraction(n.re, 1000000)
}
