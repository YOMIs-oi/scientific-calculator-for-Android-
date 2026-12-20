import { Ctx } from '../types.js'
import { Expr, parse, evaluate } from '../expr.js'
import { isReal, num } from '../num.js'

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

function substVar(e: Expr, name: string, repl: Expr): Expr {
  switch (e.t) {
    case 'var': return e.name === name ? repl : e
    case 'num': return e
    case 'un': return { ...e, a: substVar(e.a, name, repl) }
    case 'post': return { ...e, a: substVar(e.a, name, repl) }
    case 'bin': return { ...e, a: substVar(e.a, name, repl), b: substVar(e.b, name, repl) }
    case 'cmp': return { ...e, a: substVar(e.a, name, repl), b: substVar(e.b, name, repl) }
    case 'assign': return { ...e, a: substVar(e.a, name, repl) }
    case 'seq': return { ...e, list: e.list.map((x) => substVar(x, name, repl)) }
    case 'dms': return { ...e, a: substVar(e.a, name, repl), b: e.b ? substVar(e.b, name, repl) : undefined, c: e.c ? substVar(e.c, name, repl) : undefined }
    case 'call': return { ...e, args: e.args.map((a) => substVar(a, name, repl)) }
  }
}

function inlineF(e: Expr, fExpr: Expr, depth = 0): Expr {
  if (depth > 8) throw new Error('复合嵌套过深')
  switch (e.t) {
    case 'call': {
      const args = e.args.map((a) => inlineF(a, fExpr, depth + 1))
      if (e.name === 'f' && args.length === 1) {
        return substVar(fExpr, 'x', args[0])
      }
      return { ...e, args }
    }
    case 'un': return { ...e, a: inlineF(e.a, fExpr, depth) }
    case 'post': return { ...e, a: inlineF(e.a, fExpr, depth) }
    case 'bin': return { ...e, a: inlineF(e.a, fExpr, depth), b: inlineF(e.b, fExpr, depth) }
    case 'cmp': return { ...e, a: inlineF(e.a, fExpr, depth), b: inlineF(e.b, fExpr, depth) }
    case 'assign': return { ...e, a: inlineF(e.a, fExpr, depth) }
    case 'seq': return { ...e, list: e.list.map((x) => inlineF(x, fExpr, depth)) }
    case 'dms': return { ...e, a: inlineF(e.a, fExpr, depth), b: e.b ? inlineF(e.b, fExpr, depth) : undefined, c: e.c ? inlineF(e.c, fExpr, depth) : undefined }
    default: return e
  }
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
  const rawG = g ? parse(g) : null
  const gExpr = rawG && fExpr ? inlineF(rawG, fExpr) : rawG
  const oldX = ctx.vars['x']
  const rows: TableRow[] = []
  try {
    for (let i = 0; i < count; i++) {
      const x = start + i * step
      ctx.vars['x'] = num(x)
      const row: TableRow = { x: Number(x.toPrecision(12)), f: null, g: null }
      if (fExpr) {
        try {
          const v = evaluate(fExpr, ctx)
          if (v.k !== 'num' || !isReal(v.n) || !v.n.re.isFinite()) throw new Error('ERR')
          row.f = v.n.re.toNumber()
        } catch (e) {
          row.fError = e instanceof Error ? e.message : 'ERROR'
        }
      }
      if (gExpr) {
        try {
          const v = evaluate(gExpr, ctx)
          if (v.k !== 'num' || !isReal(v.n) || !v.n.re.isFinite()) throw new Error('ERR')
          row.g = v.n.re.toNumber()
        } catch (e) {
          row.gError = e instanceof Error ? e.message : 'ERROR'
        }
      }
      rows.push(row)
    }
  } finally {
    if (oldX) ctx.vars['x'] = oldX
  }
  return rows
}
