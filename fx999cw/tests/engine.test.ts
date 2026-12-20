import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { Calculator, defaultSettings, num, Settings } from '../src/engine'

/** tiny expect shim so the test bodies stay readable */
function expect(actual: any, msg?: string) {
  return {
    toBe(expected: any) {
      assert.equal(actual, expected, msg)
    },
    toContain(expected: string) {
      assert.ok(String(actual).includes(expected), `${msg ?? ''} ${actual} should contain ${expected}`)
    },
    toBeCloseTo(expected: number, digits = 2) {
      assert.ok(Math.abs(Number(actual) - expected) < Math.pow(10, -digits) / 2, `${msg ?? ''} ${actual} ≈ ${expected}`)
    },
    toBeTruthy() {
      assert.ok(actual, msg)
    },
  }
}

function run(src: string, s: Partial<Settings> = {}): string {
  const c = new Calculator({ ...defaultSettings, ...s })
  const r = c.eval(src)
  if (r.error) throw new Error(`${src} => ${r.error}`)
  return r.fmt.text
}

function calc(s: Partial<Settings> = {}): Calculator {
  return new Calculator({ ...defaultSettings, ...s })
}

function expectError(src: string, s: Partial<Settings> = {}) {
  const c = new Calculator({ ...defaultSettings, ...s })
  const r = c.eval(src)
  expect(r.error, src).toBeTruthy()
}

describe('arithmetic and parsing', () => {
  it('respects precedence', () => {
    expect(run('1+2×3')).toBe('7')
    expect(run('(1+2)×3')).toBe('9')
    expect(run('8÷2(2+2)')).toBe('16')
    expect(run('2^3^2')).toBe('512')
    expect(run('-2^2')).toBe('-4')
    expect(run('(-2)^2')).toBe('4')
    expect(run('2π')).toContain('6.283185307')
    expect(run('3!')).toBe('6')
    expect(run('5!')).toBe('120')
    expect(run('10%')).toBe('0.1')
    expect(run('100+10%')).toBe('110')
    expect(run('200×10%')).toBe('20')
    expect(run('1/2')).toBe('1/2')
    expect(run('0.25')).toBe('1/4')
    expect(run('1÷3')).toBe('1/3')
  })

  it('supports implicit multiplication', () => {
    expect(run('2(3+4)')).toBe('14')
    expect(run('2sin(30)')).toBe('1')
    expect(run('(1+1)(2+2)')).toBe('8')
  })

  it('supports memory and Ans', () => {
    const c = calc()
    c.eval('5→A')
    expect(c.eval('A×2').fmt.text).toBe('10')
    c.eval('7+8')
    expect(c.eval('Ans×2').fmt.text).toBe('30')
    expect(c.ctx.vars['A'].re.toNumber()).toBe(5)
  })

  it('supports multi-statement', () => {
    expect(run('1+1:2+2:3+3')).toBe('6')
  })

  it('reports syntax and math errors', () => {
    expectError('1+')
    expectError('1÷0')
    expectError('sin(')
    expectError('log(-1)')
  })
})

describe('functions', () => {
  it('trig in degree/radian/grad', () => {
    expect(run('sin(30)')).toBe('0.5')
    expect(run('cos(60)')).toBe('0.5')
    expect(run('tan(45)')).toBe('1')
    expect(run('sin(π÷6)', { angle: 'Rad' })).toBe('0.5')
    expect(run('asin(0.5)')).toBe('30')
    expect(run('sin(100)', { angle: 'Grad' })).toBe('1')
    expectError('tan(90)')
  })

  it('supports inverse trig spellings', () => {
    expect(run('sin⁻¹(0.5)')).toBe('30')
    expect(run('cos⁻¹(0)')).toBe('90')
    expect(run('tan⁻¹(1)')).toBe('45')
    expect(run('arcsin(0.5)')).toBe('30')
    expect(run('sinh⁻¹(0)')).toBe('0')
  })

  it('logs and powers', () => {
    expect(run('log(1000)')).toBe('3')
    expect(run('ln(e)')).toBe('1')
    expect(run('log(2,8)')).toBe('3')
    expect(run('√(2)')).toBe('1.414213562')
    expect(run('√(16)')).toBe('4')
    expect(run('∛(27)')).toBe('3')
    expect(run('2⁻¹')).toBe('1/2')
    expect(run('2²')).toBe('4')
  })

  it('combinatorics and number theory', () => {
    expect(run('nPr(5,2)')).toBe('20')
    expect(run('nCr(5,2)')).toBe('10')
    expect(run('5nPr2')).toBe('20')
    expect(run('5nCr2')).toBe('10')
    expect(run('2+5nPr2')).toBe('22')
    expect(run('2×5nCr2')).toBe('20')
    expect(run('3ˣ√8')).toBe('2')
    expect(run('2×3ˣ√8')).toBe('4')
    expect(run('GCD(12,18)')).toBe('6')
    expect(run('LCM(4,6)')).toBe('12')
    expect(run('MOD(17,5)')).toBe('2')
    expect(run('Int(-3.7)')).toBe('-3')
    expect(run('Frac(3.25)')).toBe('0.25')
    expect(run('Round(3.14159,2)')).toBe('3.14')
  })

  it('supports calculus', () => {
    expect(run('d/dx(x²,3)')).toBe('6')
    expect(run('∫(x²,0,1)')).toBe('0.3333333333')
    expect(run('Σ(x²,1,5)')).toBe('55')
    expect(run('Π(x,1,5)')).toBe('120')
  })

  it('supports Pol/Rec', () => {
    const c = calc()
    const r = c.eval('Pol(3,4)')
    expect(r.fmt.text).toBe('5')
    expect(c.ctx.vars['y'].re.toNumber()).toBeCloseTo(53.13010235, 6)
  })

  it('supports scientific constants and unit conversions', () => {
    expect(run('@c')).toBe('299792458')
    expect(run('@h')).toBe('6.62607015×10⁻³⁴')
    expect(run('Conv(1,in,cm)')).toBe('2.54')
    expect(run('Conv(100,degC,degF)')).toBe('212')
    expect(run('Conv(32,degF,degC)')).toBe('0')
  })
})

describe('complex numbers', () => {
  it('does arithmetic', () => {
    expect(run('(1+2i)+(3+4i)')).toBe('4 + 6i')
    expect(run('(1+2i)(3+4i)')).toBe('-5 + 10i')
    expect(run('i²')).toBe('-1')
    expect(run('Abs(3+4i)')).toBe('5')
    expect(run('Conjg(1+2i)')).toBe('1 − 2i')
  })

  it('supports polar display', () => {
    const s = run('1+i', { complexFormat: 'polar' })
    expect(s).toContain('∠')
  })
})

describe('matrices and vectors', () => {
  it('computes determinant and inverse', () => {
    const c = calc()
    c.ctx.matrices['MatA'] = [[num(1), num(2)], [num(3), num(4)]]
    const det = c.eval('det(MatA)')
    expect(det.fmt.text).toBe('-2')
    expect(c.eval('MatA⁻¹').fmt.text).toBe('[[-2,1],[1.5,-0.5]]')
  })

  it('multiplies vectors via dot/cross', () => {
    const c = calc()
    c.ctx.vectors['VctA'] = [num(1), num(2), num(3)]
    c.ctx.vectors['VctB'] = [num(4), num(5), num(6)]
    expect(c.eval('Dot(VctA,VctB)').fmt.text).toBe('32')
    expect(c.eval('Cross(VctA,VctB)').fmt.text).toBe('[-3,6,-3]')
    expect(c.eval('Abs(VctA)').fmt.text).toBe('3.741657387')
  })
})

describe('formatting', () => {
  it('uses 10 significant digits', () => {
    expect(run('1÷3')).toBe('1/3')
    expect(run('2÷3', { io: 'DecimalO' })).toBe('0.6666666667')
    expect(run('√(2)', { io: 'DecimalO' })).toBe('1.414213562')
  })

  it('switches to scientific notation', () => {
    expect(run('10000000000')).toBe('1×10¹⁰')
    expect(run('0.000000001')).toBe('1×10⁻⁹')
    expect(run('12345678901')).toBe('1.23456789×10¹⁰')
  })

  it('honours Fix/Sci and engineering', () => {
    expect(run('π', { display: 'Fix', digits: 2 })).toBe('3.14')
    expect(run('π', { display: 'Sci', digits: 4 })).toBe('3.142×10⁰')
    expect(run('1234', { eng: true })).toBe('1.234k')
  })

  it('supports mixed fractions', () => {
    expect(run('7÷3', { fraction: 'mixed' })).toBe('2 1/3')
    expect(run('7÷3')).toBe('7/3')
    expect(run('mixed(-2,1,3)')).toBe('-7/3')
  })

  it('fixes absolute value, !=, Fix/Sci/separators, trig zeros, DMS, and calculus variable preservation', () => {
    expect(run('|-5|')).toBe('5')
    expect(run('2|-3|+|-4|')).toBe('10')
    expect(run('1!=2')).toBe('真')
    expect(run('2!=2')).toBe('假')
    expect(run('sin(180)')).toBe('0')
    expect(run('cos(90)')).toBe('0')
    expect(run('5', { display: 'Fix', digits: 2 })).toBe('5.00')
    expect(run('10000', { digitSeparator: true })).toBe('10,000')
    expect(run('5', { display: 'Sci', digits: 3 })).toBe('5×10⁰')
    expect(run('DMS(-30,15,0)')).toBe('-30.25')
    // Complex inverse trig (Rad mode)
    const as = run('asin(i)', { angle: 'Rad', complex: true })
    expect(as).toContain('0.881373587i')
    const at = run('atan(2i)', { angle: 'Rad', complex: true })
    expect(at).toContain('1.570796327')
    expect(at).toContain('0.5493061443i')
    // Calculus preserves user variable x and Solve handles equations & zero-derivative start
    const c = calc()
    c.eval('7→x')
    expect(c.eval('d/dx(x²,3)').fmt.text).toBe('6')
    expect(c.eval('∫(x²,0,1)').fmt.text).toBe('0.3333333333')
    expect(c.eval('Σ(x,1,4)').fmt.text).toBe('10')
    expect(c.ctx.vars['x'].re.toNumber()).toBe(7)
    expect(c.eval('Solve(x²=4,0)').fmt.text).toBe('2')
    // Rec returns x and sets x, y
    const rec = c.eval('Rec(2,60)')
    expect(rec.fmt.text).toBe('1')
    expect(c.ctx.vars['y'].re.toNumber()).toBeCloseTo(Math.sqrt(3), 6)
    // MatAns works in expressions
    c.ctx.matrices['MatA'] = [[num(1), num(2)], [num(3), num(4)]]
    c.eval('MatA×2')
    expect(c.eval('det(MatAns)').fmt.text).toBe('-8')
    // Missing args return clean errors instead of throwing TypeError
    expectError('Integral(x²)')
    expectError('Diff(x²)')
    expectError('det()')
  })
})
