/** Ratio calculation: A:B = X:D or A:B = C:X. */

export type RatioMode = 'ABXD' | 'ABCX'

export function solveRatio(mode: RatioMode, a: number, b: number, c: number, d: number): number {
  if (mode === 'ABXD') {
    if (b === 0) throw new Error('系数 B 不能为 0')
    return (a * d) / b
  }
  if (a === 0) throw new Error('系数 A 不能为 0')
  return (b * c) / a
}
