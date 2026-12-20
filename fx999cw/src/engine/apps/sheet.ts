/** 45×5 spreadsheet with relative/absolute references and range functions. */

export const SHEET_ROWS = 45
export const SHEET_COLS = 5
export const COL_NAMES = ['A', 'B', 'C', 'D', 'E']

export type CellMap = Record<string, string>

export interface CellResult {
  value: number | null
  error?: string
}

class CycleError extends Error {}
class RefError extends Error {}

export function cellId(col: number, row: number): string {
  return `${COL_NAMES[col]}${row}`
}

export function parseRef(ref: string): { col: number; row: number } | null {
  const clean = ref.replace(/\$/g, '').toUpperCase()
  const m = /^([A-E])([1-9]|[1-3][0-9]|4[0-5])$/.exec(clean)
  if (!m) return null
  return { col: COL_NAMES.indexOf(m[1]), row: Number(m[2]) }
}

/** Shift relative references in a formula by (dCol, dRow), keeping $ absolute parts fixed. */
export function shiftFormula(src: string, dCol: number, dRow: number): string {
  if (!src.trim().startsWith('=')) return src
  return src.replace(/(?<![0-9A-Za-z_])(\$?)([A-E])(\$?)(\d{1,2})(?![0-9A-Za-z_])/gi, (full, absC: string, colCh: string, absR: string, rowStr: string) => {
    const parsed = parseRef(`${colCh}${rowStr}`)
    if (!parsed) return full
    const nc = absC ? parsed.col : parsed.col + dCol
    const nr = absR ? parsed.row : parsed.row + dRow
    if (nc < 0 || nc >= SHEET_COLS || nr < 1 || nr > SHEET_ROWS) return full
    return `${absC}${COL_NAMES[nc]}${absR}${nr}`
  })
}

export function rangeRefs(a: string, b: string): string[] {
  const p = parseRef(a)
  const q = parseRef(b)
  if (!p || !q) return []
  const out: string[] = []
  for (let r = Math.min(p.row, q.row); r <= Math.max(p.row, q.row); r++) {
    for (let c = Math.min(p.col, q.col); c <= Math.max(p.col, q.col); c++) out.push(cellId(c, r))
  }
  return out
}

/** Evaluate one cell, resolving references recursively with cycle detection. */
export function evaluateSheet(cells: CellMap, evalExpr: (src: string) => number): Record<string, CellResult> {
  const results: Record<string, CellResult> = {}
  const visiting = new Set<string>()

  function valueOf(ref: string): number {
    const parsed = parseRef(ref)
    if (!parsed) throw new RefError('引用超出范围')
    const key = cellId(parsed.col, parsed.row)
    if (results[key] && !visiting.has(key)) {
      if (results[key].error) throw new RefError(results[key].error!)
      return results[key].value ?? 0
    }
    if (!cells[key]?.trim()) return 0
    return evalCell(key)
  }

  function evalCell(key: string): number {
    if (results[key]) {
      if (results[key].error) throw new RefError(results[key].error!)
      return results[key].value ?? 0
    }
    if (visiting.has(key)) throw new CycleError('循环引用')
    visiting.add(key)
    let src = (cells[key] ?? '').trim()
    if (!src) {
      visiting.delete(key)
      results[key] = { value: 0 }
      return 0
    }
    if (src.startsWith('=')) src = src.slice(1)
    try {
      // range functions: Sum(A1:A3), Min, Max, Mean (supports $A$1:$A$3)
      src = src.replace(/\b(Sum|Min|Max|Mean)\(([^()]*)\)/gi, (_m, fn: string, body: string) => {
        const nums: number[] = []
        for (const part of body.split(',')) {
          const p = part.trim()
          const range = /^(\$?[A-E]\$?\d+):(\$?[A-E]\$?\d+)$/i.exec(p)
          if (range) {
            const refs = rangeRefs(range[1], range[2])
            if (!refs.length) throw new RefError('引用超出范围')
            for (const ref of refs) nums.push(valueOf(ref))
          } else if (p) {
            if (/^\$?[A-E]\$?\d+$/i.test(p)) {
              nums.push(valueOf(p))
            } else {
              const subExpr = p.replace(/(?<![0-9A-Za-z_])\$?([A-E])\$?(\d+)(?![0-9A-Za-z_])/gi, (_m2, c: string, r: string) => `(${valueOf(`${c}${r}`)})`)
              const sv = evalExpr(subExpr)
              if (!Number.isFinite(sv)) throw new Error('数值错误')
              nums.push(sv)
            }
          }
        }
        if (!nums.length) return '0'
        const lower = fn.toLowerCase()
        if (lower === 'sum') return `(${nums.reduce((a, b) => a + b, 0)})`
        if (lower === 'min') return `(${Math.min(...nums)})`
        if (lower === 'max') return `(${Math.max(...nums)})`
        return `(${nums.reduce((a, b) => a + b, 0) / nums.length})`
      })
      // Avoid matching scientific notation like 1E2 or partial tokens like A100
      src = src.replace(/(?<![0-9A-Za-z_])\$?([A-E])\$?(\d+)(?![0-9A-Za-z_])/gi, (_m, c: string, r: string) => {
        const ref = `${c.toUpperCase()}${r}`
        return `(${valueOf(ref)})`
      })
      const v = evalExpr(src)
      if (!Number.isFinite(v)) throw new Error('数值错误')
      results[key] = { value: v }
      return v
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'ERROR'
      results[key] = { value: null, error: msg.includes('循环') ? '循环引用' : msg }
      if (e instanceof CycleError || e instanceof RefError) throw e
      return 0
    } finally {
      visiting.delete(key)
    }
  }

  for (const key of Object.keys(cells)) {
    if (!cells[key]?.trim()) continue
    try {
      evalCell(key)
    } catch {
      /* cycle errors are already recorded on each involved cell */
    }
  }
  return results
}
