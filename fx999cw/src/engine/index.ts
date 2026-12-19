import { Ctx, Settings, Value, defaultSettings, makeCtx } from './types.js'
import { CalcError, ZERO, sanitize } from './num.js'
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
  history: Array<{ input: string; text: string; latex: string }> = []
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
      this.history.push({ input: src, text: fmt.text, latex: fmt.latex })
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
    if (!n.re.isInteger() || n.re.abs().gt(1e12)) return null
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

  fmtNum(n: Parameters<typeof formatNum>[0], opts?: Parameters<typeof formatNum>[2]): Formatted {
    return formatNum(n, this.settings, opts)
  }
}
