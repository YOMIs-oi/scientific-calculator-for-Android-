import { ZERO, ONE, type AngleMode } from './num.js'
import type { Mat, Vec } from './matrix.js'
import type { Num } from './num.js'

export type { AngleMode }
export type { Mat, Vec, Num }

export interface Settings {
  angle: AngleMode
  /** Norm1 / Norm2 / Fix / Sci */
  display: 'Norm1' | 'Norm2' | 'Fix' | 'Sci'
  digits: number
  /** MathI/MathO, MathI/DecimalO, LineI/LineO */
  io: 'MathO' | 'DecimalO' | 'LineO'
  complex: boolean
  complexFormat: 'rect' | 'polar'
  eng: boolean
  statFreq: boolean
  autoPowerOff: boolean
  fraction: 'improper' | 'mixed'
  decimalPoint: '.' | ','
  digitSeparator: boolean
}

export const defaultSettings: Settings = {
  angle: 'Deg',
  display: 'Norm2',
  digits: 2,
  io: 'MathO',
  complex: false,
  complexFormat: 'rect',
  eng: false,
  statFreq: false,
  autoPowerOff: true,
  fraction: 'improper',
  decimalPoint: '.',
  digitSeparator: false,
}

export type Value =
  | { k: 'num'; n: Num }
  | { k: 'mat'; m: Mat }
  | { k: 'vec'; v: Vec }
  | { k: 'bool'; b: boolean }

export interface Ctx {
  angle: AngleMode
  complex: boolean
  settings: Settings
  vars: Record<string, Num>
  ans: Num
  matrices: Record<string, Mat>
  vectors: Record<string, Vec>
  matAns: Mat | null
  rng: () => number
}

export function makeCtx(settings: Settings): Ctx {
  const vars: Record<string, Num> = {}
  for (const v of ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y', 'z']) vars[v] = ZERO()
  return {
    angle: settings.angle,
    complex: settings.complex,
    settings,
    vars,
    ans: ZERO(),
    matrices: {},
    vectors: {},
    matAns: null,
    rng: Math.random,
  }
}

export const VAR_NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y', 'z'] as const
export const MAT_NAMES = ['MatA', 'MatB', 'MatC', 'MatD'] as const
export const VCT_NAMES = ['VctA', 'VctB', 'VctC', 'VctD'] as const
export { ZERO, ONE }
