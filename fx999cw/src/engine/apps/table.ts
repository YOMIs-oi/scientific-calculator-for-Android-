import { Ctx } from '../types.js'
import { parse, evaluate } from '../expr.js'
import { num } from '../num.js'

export interface TableRow {
  x: number
  f: number | null
  g: number | null
  fError?: string
  gError?: string
}

export interface TableOptions {
  f?: string
  g?: string
  start: number
  end: number
  step: number
  ctx: Ctx
  maxRows?: number
}

export function buildTable(opts: TableOptions): TableRow[] {
  const { f, g, start, end, step, ctx } = opts
  if (step === 0) throw new Error('步长不能为 0')
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(step)) throw new Error('范围无效')
  if (Math.sign(end - start) !== Math.sign(step) && end !== start) throw new Error('步长方向错误')
  const maxRows = opts.maxRows ?? (f && g ? 30 : 45)
  const count = Math.min(maxRows, Math.floor((end - start) / step + 1e-9) + 1)
  if (count <= 0) throw new Error('范围为空')
  const fExpr = f ? parse(f) : null
  const gExpr = g ? parse(g) : null
  const oldX = ctx.vars['x']
  const rows: TableRow[] = []
  for (let i = 0; i < count; i++) {
    const x = start + i * step
    ctx.vars['x'] = num(x)
    const row: TableRow = { x: Number(x.toPrecision(12)), f: null, g: null }
    if (fExpr) {
      try {
        const v = evaluate(fExpr, ctx)
        row.f = v.k === 'num' ? v.n.re.toNumber() : NaN
      } catch (e) {
        row.fError = e instanceof Error ? e.message : 'ERROR'
      }
    }
    if (gExpr) {
      try {
        const v = evaluate(gExpr, ctx)
        row.g = v.k === 'num' ? v.n.re.toNumber() : NaN
      } catch (e) {
        row.gError = e instanceof Error ? e.message : 'ERROR'
      }
    }
    rows.push(row)
  }
  if (oldX) ctx.vars['x'] = oldX
  return rows
}
