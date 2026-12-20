import { Ctx, Settings, Value, defaultSettings, makeCtx, VAR_NAMES } from './types.js'
import { CalcError, Decimal, Fraction, Num, ZERO, isReal, sanitize } from './num.js'
import { evaluate, parse } from './expr.js'
import { Formatted, formatValue, formatNum, primeFactorize, toFractionForDisplay } from './format.js'

export * from './num.js'
export * from './types.js'
export * from './expr.js'
export * from './format.js'
export * from './matrix.js'
export * from './constants.js'
export * from './rational.js'

export interface CalcResult {
  value: Value
  fmt: Formatted
  error?: string
  input: string
}

export function formatError(e: unknown): string {
  if (e instanceof CalcError) {
    switch (e.kind) {
      case 'Syntax': return '语法错误'
      case 'Argument': return e.message || '参数错误'
      case 'Dimension': return '维度错误'
      case 'Variable': return '变量错误'
      case 'Range': return '范围错误'
      default: return '数学错误'
    }
  }
  return '数学错误'
}

export class Calculator {
  settings: Settings
  ctx: Ctx
  history: Array<{ input: string; text: string; latex: string; value?: Value }> = []
  lastValue: Value | null = null

  constructor(settings: Settings = defaultSettings) {
    this.settings = { ...settings }
    this.ctx = makeCtx(this.settings)
  }

  setSettings(s: Partial<Settings>): void {
    this.settings = { ...this.settings, ...s }
    this.ctx.settings = this.settings
    this.ctx.angle = this.settings.angle
    this.ctx.complex = this.settings.complex
  }

  eval(src: string, opts: { forceDecimal?: boolean; forceEng?: boolean; dms?: boolean } = {}): CalcResult {
    try {
      const ast = parse(src)
      const value = evaluate(ast, this.ctx)
      if (value.k === 'num') value.n = sanitize(value.n)
      this.lastValue = value
      const fmt = formatValue(value, this.settings, opts)
      if (value.k === 'num') this.ctx.ans = value.n
      if (value.k === 'mat') this.ctx.matAns = value.m
      this.history.push({ input: src, text: fmt.text, latex: fmt.latex, value })
      if (this.history.length > 30) this.history.shift()
      return { value, fmt, input: src }
    } catch (e) {
      return {
        value: { k: 'num', n: ZERO() },
        fmt: { text: '', latex: '', kind: 'num' },
        error: formatError(e),
        input: src,
      }
    }
  }

  formatCurrent(opts: { forceDecimal?: boolean; forceEng?: boolean; dms?: boolean } = {}): Formatted | null {
    if (!this.lastValue) return null
    return formatValue(this.lastValue, this.settings, opts)
  }

  primeFactors(): string | null {
    if (!this.lastValue || this.lastValue.k !== 'num') return null
    const n = this.lastValue.n
    if (!isReal(n) || !n.re.isInteger() || n.re.abs().gt(1e12)) return null
    return primeFactorize(n.re.toNumber())
  }

  fractionOfLast() {
    if (!this.lastValue || this.lastValue.k !== 'num') return null
    return toFractionForDisplay(this.lastValue.n)
  }

  reset(): void {
    this.ctx = makeCtx(this.settings)
    this.history = []
    this.lastValue = null
  }

  exportState(): SavedCalcState {
    const serNum = (n: Num): SavedNum => ({
      re: n.re.toString(),
      im: n.im.toString(),
      fn: n.f ? n.f.n.toString() : undefined,
      fd: n.f ? n.f.d.toString() : undefined,
    })
    const vars: Record<string, SavedNum> = {}
    for (const k of VAR_NAMES) {
      if (this.ctx.vars[k]) vars[k] = serNum(this.ctx.vars[k])
    }
    const matrices: Record<string, SavedNum[][]> = {}
    for (const [k, m] of Object.entries(this.ctx.matrices)) {
      matrices[k] = m.map((row) => row.map(serNum))
    }
    const vectors: Record<string, SavedNum[]> = {}
    for (const [k, v] of Object.entries(this.ctx.vectors)) {
      vectors[k] = v.map(serNum)
    }
    return {
      v: 1,
      settings: { ...this.settings },
      vars,
      ans: serNum(this.ctx.ans),
      matrices,
      vectors,
      matAns: this.ctx.matAns ? this.ctx.matAns.map((row) => row.map(serNum)) : null,
      history: this.history.slice(-30).map(({ input, text, latex }) => ({ input, text, latex })),
    }
  }

  importState(data: Partial<SavedCalcState> | null | undefined): void {
    if (!data || typeof data !== 'object') return
    const desNum = (s: SavedNum): Num => ({
      re: new Decimal(s.re),
      im: new Decimal(s.im),
      f: s.fn !== undefined && s.fd !== undefined ? new Fraction(BigInt(s.fn), BigInt(s.fd)) : null,
    })
    try {
      if (data.settings) this.setSettings(data.settings)
      if (data.vars) {
        for (const k of VAR_NAMES) {
          if (data.vars[k]) this.ctx.vars[k] = desNum(data.vars[k])
        }
      }
      if (data.ans) this.ctx.ans = desNum(data.ans)
      if (data.matrices) {
        this.ctx.matrices = {}
        for (const [k, m] of Object.entries(data.matrices)) {
          this.ctx.matrices[k] = m.map((row) => row.map(desNum))
        }
      }
      if (data.vectors) {
        this.ctx.vectors = {}
        for (const [k, v] of Object.entries(data.vectors)) {
          this.ctx.vectors[k] = v.map(desNum)
        }
      }
      if (data.matAns) this.ctx.matAns = data.matAns.map((row) => row.map(desNum))
      if (Array.isArray(data.history)) this.history = data.history.slice(-30)
    } catch {
      /* ignore corrupted persisted state */
    }
  }

  fmtNum(n: Parameters<typeof formatNum>[0], opts?: Parameters<typeof formatNum>[2]): Formatted {
    return formatNum(n, this.settings, opts)
  }
}

export interface SavedNum {
  re: string
  im: string
  fn?: string
  fd?: string
}

export interface SavedCalcState {
  v: number
  settings: Settings
  vars: Record<string, SavedNum>
  ans: SavedNum
  matrices: Record<string, SavedNum[][]>
  vectors: Record<string, SavedNum[]>
  matAns: SavedNum[][] | null
  history: Array<{ input: string; text: string; latex: string }>
}
