import { realRoots } from './equation.js'

export type IneqOp = '>' | '<' | '≥' | '≤'

export interface Segment {
  lo: number | null
  hi: number | null
  loClosed: boolean
  hiClosed: boolean
}

export interface IneqSolution {
  segments: Segment[]
  text: string
}

function evalPoly(coeffs: number[], x: number): number {
  let v = 0
  for (const c of coeffs) v = v * x + c
  return v
}

/** Solve a polynomial inequality; coeffs are highest degree first. */
export function solveInequality(coeffs: number[], op: IneqOp): IneqSolution {
  let c = coeffs.slice()
  while (c.length > 1 && Math.abs(c[0]) < 1e-14) c.shift()
  if (c.length < 2) {
    const v = c[0] ?? 0
    const truth = op === '>' ? v > 0 : op === '<' ? v < 0 : op === '≥' ? v >= 0 : v <= 0
    return { segments: truth ? [{ lo: null, hi: null, loClosed: false, hiClosed: false }] : [], text: truth ? '所有实数' : '无解' }
  }
  const roots = realRoots(c)
  const points: number[] = []
  for (const r of roots) {
    if (!points.length || Math.abs(r - points[points.length - 1]) > 1e-7) points.push(r)
  }
  const positive = op === '>' || op === '≥'
  const closed = op === '≥' || op === '≤'
  const boundaries = [null as number | null, ...points, null as number | null]
  const rawSegments: Segment[] = []
  const intervalOk: boolean[] = []
  for (let i = 0; i < boundaries.length - 1; i++) {
    const lo = boundaries[i]
    const hi = boundaries[i + 1]
    const mid = lo === null ? (hi === null ? 0 : hi - 1) : hi === null ? lo + 1 : (lo + hi) / 2
    const val = evalPoly(c, mid)
    const ok = positive ? val > 0 : val < 0
    intervalOk.push(ok)
    if (!ok) continue
    rawSegments.push({
      lo, hi,
      loClosed: lo !== null && closed,
      hiClosed: hi !== null && closed,
    })
  }
  if (closed) {
    // Include isolated roots where polynomial touches zero on both sides (e.g. x^2 <= 0 -> x=0)
    for (let i = 0; i < points.length; i++) {
      if (!intervalOk[i] && !intervalOk[i + 1]) {
        rawSegments.push({ lo: points[i], hi: points[i], loClosed: true, hiClosed: true })
      }
    }
    rawSegments.sort((a, b) => {
      if (a.lo === null) return -1
      if (b.lo === null) return 1
      return a.lo - b.lo
    })
  }
  // Merge adjacent segments that share a closed boundary (e.g. x^2 >= 0 -> all reals)
  const segments: Segment[] = []
  for (const seg of rawSegments) {
    const prev = segments[segments.length - 1]
    if (
      prev &&
      prev.hi !== null &&
      seg.lo !== null &&
      Math.abs(prev.hi - seg.lo) < 1e-7 &&
      prev.hiClosed &&
      seg.loClosed
    ) {
      prev.hi = seg.hi
      prev.hiClosed = seg.hiClosed
    } else {
      segments.push({ ...seg })
    }
  }
  const allOpenOk = !closed && points.length > 0 && intervalOk.every(Boolean)
  return { segments, text: allOpenOk ? `x≠${points.map(numText).join('、')}` : formatSegments(segments, points, closed) }
}

function numText(x: number): string {
  if (Math.abs(x) < 1e-10) return '0'
  const s = x.toPrecision(10)
  return String(Number(s))
}

export function formatSegments(segments: Segment[], roots: number[], closed: boolean): string {
  if (!segments.length) return '无解'
  if (segments.length === 1 && segments[0].lo === null && segments[0].hi === null) {
    if (closed) return '所有实数'
    return roots.length ? `x≠${roots.map(numText).join('、')}` : '所有实数'
  }
  return segments.map((s) => {
    if (s.lo !== null && s.hi !== null && Math.abs(s.lo - s.hi) < 1e-7) return `x=${numText(s.lo)}`
    if (s.lo === null && s.hi !== null) return `x${s.hiClosed ? '≤' : '<'}${numText(s.hi)}`
    if (s.hi === null && s.lo !== null) return `x${s.loClosed ? '≥' : '>'}${numText(s.lo)}`
    if (s.lo !== null && s.hi !== null) {
      return `${numText(s.lo)}${s.loClosed ? '≤' : '<'}x${s.hiClosed ? '≤' : '<'}${numText(s.hi)}`
    }
    return '所有实数'
  }).join(' 或 ')
}
