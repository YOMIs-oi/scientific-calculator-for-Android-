import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { num, Calculator } from '../src/engine/index.js'
import { normCdf, normPdf, invNormCdf, binomPdf, binomCd, poisPdf, poisCd, distCompute, to6Sig } from '../src/engine/apps/distribution.js'
import { oneVar, regression, regPredictY, regPredictX } from '../src/engine/apps/stats.js'
import { solveLinear, polyRoots, realRoots, quadraticExtremum } from '../src/engine/apps/equation.js'
import { solveInequality } from '../src/engine/apps/inequality.js'
import { parseBase, formatBase, baseOp, toBin32, evalBaseExpr } from '../src/engine/apps/basen.js'
import { solveRatio } from '../src/engine/apps/ratio.js'
import { evaluateSheet, shiftFormula } from '../src/engine/apps/sheet.js'
import { buildTable } from '../src/engine/apps/table.js'
import { makeCtx, defaultSettings } from '../src/engine/index.js'

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`)

describe('distribution', () => {
  it('normal distribution', () => {
    near(normCdf(0), 0.5)
    near(normCdf(1), 0.8413447461, 2e-7)
    near(normPdf(0), 0.3989422804, 1e-9)
    near(invNormCdf(0.975), 1.959963985, 1e-7)
    near(invNormCdf(0.5), 0, 1e-9)
    near(distCompute('normCd', { lower: -1, upper: 1, mu: 0, sigma: 1 }).value, 0.6826894921, 1e-9)
  })

  it('binomial and poisson', () => {
    near(binomPdf(2, 5, 0.5), 0.3125)
    near(binomCd(2, 5, 0.5), 0.5)
    near(binomPdf(0, 10, 0.2), 0.1073741824)
    near(poisPdf(2, 3), 0.2240418077, 1e-9)
    near(poisCd(2, 3), 0.4231900811, 1e-9)
  })

  it('rounds to six significant digits', () => {
    assert.equal(to6Sig(0.6826894921), 0.682689)
    assert.equal(to6Sig(1234567), 1234570)
  })
})

describe('statistics', () => {
  it('one variable stats', () => {
    const r = oneVar([1, 2, 3, 4])
    assert.equal(r.n, 4)
    assert.equal(r.mean, 2.5)
    near(r.popSd, Math.sqrt(1.25))
    near(r.sampSd, Math.sqrt(5 / 3))
    assert.equal(r.min, 1)
    assert.equal(r.max, 4)
  })

  it('frequency weighting', () => {
    const r = oneVar([1, 2], [2, 1])
    assert.equal(r.n, 3)
    near(r.mean, 4 / 3)
  })

  it('linear regression y=2x+1', () => {
    const r = regression([1, 2, 3], [3, 5, 7], 'linear')
    near(r.a, 1)
    near(r.b, 2)
    near(r.r ?? 0, 1)
    near(regPredictY(r, 4), 9)
  })

  it('quadratic regression', () => {
    const r = regression([0, 1, 2, 3], [1, 2, 5, 10], 'quad')
    near(r.a ?? 0, 1)
    near(r.b ?? 0, 0)
    near(r.c ?? 0, 1)
  })

  it('power and exponential transforms', () => {
    const r = regression([1, 2, 3], [2, 8, 18], 'power')
    near(r.a, 2)
    near(r.b, 2)
    const e = regression([0, 1, 2], [3, 6, 12], 'abExp')
    near(e.a, 3)
    near(e.b, 2)
  })
})

describe('equation and inequality', () => {
  it('solves simultaneous equations', () => {
    const r = solveLinear([[2, 1], [1, -1]], [5, 1])
    assert.equal(r.type, 'unique')
    near(r.x![0], 2)
    near(r.x![1], 1)
    assert.equal(solveLinear([[1, 2], [2, 4]], [3, 6]).type, 'infinite')
    assert.equal(solveLinear([[1, 2], [2, 4]], [3, 7]).type, 'none')
  })

  it('finds polynomial roots', () => {
    const r = realRoots([1, 0, -4])
    near(r[0], -2)
    near(r[1], 2)
    const c = polyRoots([1, 0, 0, -8])
    near(c[0].re, 2)
    const q = quadraticExtremum(1, -4, 3)!
    near(q.x, 2)
    near(q.y, -1)
  })

  it('solves inequalities', () => {
    assert.equal(solveInequality([1, 0, -4], '<').text, '-2<x<2')
    assert.equal(solveInequality([-1, 0, 4], '<').text, 'x<-2 或 x>2')
    assert.equal(solveInequality([1, 0, 1], '>').text, '所有实数')
    assert.equal(solveInequality([1, 0, 1], '<').text, '无解')
    assert.equal(solveInequality([1, 0, -4], '≥').text, 'x≤-2 或 x≥2')
    // Edge cases: isolated point roots & merged closed intervals & punctured reals
    assert.equal(solveInequality([1, 0, 0], '≤').text, 'x=0')
    assert.equal(solveInequality([1, 0, 0], '≥').text, '所有实数')
    assert.equal(solveInequality([1, 0, 0], '>').text, 'x≠0')
    assert.equal(solveInequality([1, -5, 7, -3], '≥').text, 'x=1 或 x≥3')
  })

  it('finds large and repeated polynomial roots accurately', () => {
    const r = realRoots([1, 0, 0, -1000000])
    near(r[0], 100, 1e-6)
    const z = realRoots([1, -2, 0, 0])
    assert.equal(z.length, 3)
    near(z[0], 0)
    near(z[2], 2)
  })
})

describe('base-n', () => {
  it('parses and formats', () => {
    assert.equal(parseBase('FF', 16), 255)
    assert.equal(parseBase('11111111', 2), 255)
    assert.equal(formatBase(-1, 16), 'FFFFFFFF')
    assert.equal(formatBase(-1, 2), '1111 1111 1111 1111 1111 1111 1111 1111')
    assert.equal(toBin32(255).slice(-8), '11111111')
    assert.ok(Number.isNaN(parseBase('10000000000', 10)))
    assert.ok(Number.isNaN(parseBase('1FFFFFFFF', 16)))
  })

  it('bitwise ops and expressions including xnor and div-by-zero', () => {
    assert.equal(baseOp('and', 12, 10), 8)
    assert.equal(baseOp('or', 12, 10), 14)
    assert.equal(baseOp('xor', 12, 10), 6)
    assert.equal(baseOp('not', 0), -1)
    assert.equal(baseOp('neg', 5), -5)
    assert.equal(evalBaseExpr('12 xnor 10', 10), -7)
    assert.equal(evalBaseExpr('FF and 0F', 16), 15)
    assert.throws(() => evalBaseExpr('10 / 0', 10))
  })
})

describe('ratio and table', () => {
  it('ratio', () => {
    assert.equal(solveRatio('ABXD', 1, 2, 0, 4), 2)
    assert.equal(solveRatio('ABCX', 1, 2, 3, 0), 6)
    assert.throws(() => solveRatio('ABXD', 1, 0, 0, 4))
  })

  it('function table including composite g(x)=f(x)*2-x and f(x+1)', () => {
    const ctx = makeCtx(defaultSettings)
    const rows = buildTable({ f: 'x²', g: 'f(x)×2−x', start: 1, end: 5, step: 1, ctx })
    assert.equal(rows.length, 5)
    assert.equal(rows[2].f, 9)
    assert.equal(rows[2].g, 15)
    const shifted = buildTable({ f: 'x²', g: 'f(x+1)', start: 1, end: 3, step: 1, ctx })
    assert.equal(shifted[0].g, 4)
    assert.equal(shifted[2].g, 16)
  })
})

describe('spreadsheet', () => {
  it('resolves references, ranges, scientific notation, errors, and formula shifting', () => {
    const cells = { A1: '1', A2: '2', A3: '=A1+A2', B1: '=Sum($A$1:$A$3)', B2: '=Mean(A1:A3)', C1: '=1E2+A1' }
    const calc = new Calculator()
    const r = evaluateSheet(cells, (s) => {
      const v = calc.eval(s)
      if (v.error) throw new Error(v.error)
      if (v.value.k !== 'num') throw new Error('需要数值')
      return v.value.n.re.toNumber()
    })
    assert.equal(r.A3.value, 3)
    assert.equal(r.B1.value, 6)
    assert.equal(r.B2.value, 2)
    assert.equal(r.C1.value, 101)
    assert.equal(shiftFormula('=A1+$B$1+C$2', 0, 1), '=A2+$B$1+C$2')
  })

  it('detects cycles and propagates cell errors', () => {
    const r = evaluateSheet({ A1: '=A2', A2: '=A1' }, (s) => Number(s))
    assert.equal(r.A1.error, '循环引用')
    const calc = new Calculator()
    const r2 = evaluateSheet({ A1: '=1/0', A2: '=A1+1' }, (s) => {
      const v = calc.eval(s)
      if (v.error) throw new Error(v.error)
      return v.value.k === 'num' ? v.value.n.re.toNumber() : NaN
    })
    assert.ok(r2.A1.error)
    assert.ok(r2.A2.error)
  })
})
