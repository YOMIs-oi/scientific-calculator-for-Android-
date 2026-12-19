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

export function cellId(col: number, row: number): string {
  return `${COL_NAMES[col]}${row}`
}

export function parseRef(ref: string): { col: number; row: number } | null {
  const m = /^([A-E])([1-9]|[1-3][0-9]|4[0-5])$/.exec(ref.toUpperCase())
  if (!m) return null
  return { col: COL_NAMES.indexOf(m[1]), row: Number(m[2]) }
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
    const key = ref.toUpperCase()
    if (results[key] && !visiting.has(key)) return results[key].value ?? 0
    if (!cells[key]) return 0
    return evalCell(key)
  }

  function evalCell(key: string): number {
    if (results[key]) return results[key].value ?? 0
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
      // range functions: Sum(A1:A3), Min, Max, Mean
      src = src.replace(/\b(Sum|Min|Max|Mean)\(([^()]*)\)/gi, (_m, fn: string, body: string) => {
        const nums: number[] = []
        for (const part of body.split(',')) {
          const p = part.trim()
          const range = /^([A-E]\d+):([A-E]\d+)$/i.exec(p)
          if (range) {
            for (const ref of rangeRefs(range[1], range[2])) nums.push(valueOf(ref))
          } else if (p) {
            nums.push(valueOf(p))
          }
        }
        if (!nums.length) return '0'
        const lower = fn.toLowerCase()
        if (lower === 'sum') return `(${nums.join('+')})`
        if (lower === 'min') return String(Math.min(...nums))
        if (lower === 'max') return String(Math.max(...nums))
        return String(nums.reduce((a, b) => a + b, 0) / nums.length)
      })
      src = src.replace(/\$?([A-E])\$?(\d{1,2})/gi, (_m, c: string, r: string) => {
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
      if (e instanceof CycleError) throw e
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
