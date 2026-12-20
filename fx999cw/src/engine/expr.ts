import {
  Num, ZERO, ONE, Decimal, CalcError, mathError, syntaxError,
  num, numLit, cplx, add, sub, mul, div, neg, pow, sqr, absNum, arg, conj,
  rePart, imPart, sqrt, root, ln, log10, exp, sin, cos, tan, asin, acos, atan,
  sinh, cosh, tanh, asinh, acosh, atanh, factorial, permutation, combination,
  gcdNum, lcmNum, modNum, floorNum, ceilNum, intNum, fracNum, roundNum,
  signNum, isReal, isZero, equals, sanitize, random, fromRad, toRad,
} from './num.js'
import {
  matAdd, matSub, matMul, matScale, matDet, matInv, matT, identity,
  matRef, matRref, matAugment, matPow, dot, cross, norm, unit, angleBetween,
  vecAdd, vecSub, vecScale, type Mat, type Vec,
} from './matrix.js'
import { Ctx, Value, MAT_NAMES, VCT_NAMES } from './types.js'
import { CONSTANTS, UNIT_CONVERSIONS } from './constants.js'

// ----------------------------------------------------------------- tokens
export interface Token { t: 'num' | 'id' | 'op' | 'eof'; v: string; pos: number }

const MULTI_OPS = ['⁻¹', '<=', '>=', '!=', '→', '►', '≤', '≥', '≠', 'ˣ√']
const SINGLE_OPS = new Set('+-−×*/÷^(),!%°′″²³:|∠='.split(''))
const INVERSE_LITERALS: Array<[string, string]> = [
  ['sinh⁻¹', 'asinh'], ['cosh⁻¹', 'acosh'], ['tanh⁻¹', 'atanh'],
  ['sin⁻¹', 'asin'], ['cos⁻¹', 'acos'], ['tan⁻¹', 'atan'],
]
const FUNC_ALIASES: Record<string, string> = {
  arcsin: 'asin', arccos: 'acos', arctan: 'atan',
  arsinh: 'asinh', arcosh: 'acosh', artanh: 'atanh',
}

export function tokenize(src: string): Token[] {
  const out: Token[] = []
  let i = 0
  const push = (t: Token['t'], v: string, pos: number) => out.push({ t, v, pos })
  while (i < src.length) {
    const c = src[i]
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue }
    let inverse = false
    for (const [literal, name] of INVERSE_LITERALS) {
      if (src.startsWith(literal, i)) {
        push('id', name, i)
        i += literal.length
        inverse = true
        break
      }
    }
    if (inverse) continue
    if (src.startsWith('d/dx(', i)) { push('id', 'Diff', i); i += 4; continue }
    if (c === '∫') { push('id', 'Integral', i); i++; continue }
    if (c === 'Σ') { push('id', 'Sum', i); i++; continue }
    if (c === 'Π') { push('id', 'Product', i); i++; continue }
    if (c === '√') { push('op', '√', i); i++; continue }
    if (c === '∛') { push('op', '∛', i); i++; continue }
    if (c === 'π' || c === 'θ') { push('id', c, i); i++; continue }
    if (c === '@') {
      let j = i + 1
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++
      push('id', src.slice(i, j), i)
      i = j
      continue
    }
    let matched = false
    for (const op of MULTI_OPS) {
      if (src.startsWith(op, i)) { push('op', op, i); i += op.length; matched = true; break }
    }
    if (matched) continue
    if (SINGLE_OPS.has(c)) { push('op', c, i); i++; continue }
    if (/[0-9.]/.test(c)) {
      let j = i
      while (j < src.length && /[0-9.]/.test(src[j])) j++
      if (src[j] === 'E' && /[0-9+\-]/.test(src[j + 1] ?? '')) {
        j++
        if (src[j] === '+' || src[j] === '-') j++
        while (j < src.length && /[0-9]/.test(src[j])) j++
      }
      push('num', src.slice(i, j), i)
      i = j
      continue
    }
    if (/[A-Za-z]/.test(c)) {
      let j = i
      while (j < src.length && /[A-Za-z]/.test(src[j])) j++
      if (src[j] === '#') j++
      const word = src.slice(i, j)
      push('id', FUNC_ALIASES[word] ?? word, i)
      i = j
      continue
    }
    throw syntaxError(`无法识别的字符“${c}”`)
  }
  push('eof', '', src.length)
  return out
}

// ------------------------------------------------------------------ AST
export type Expr =
  | { t: 'num'; n: Num }
  | { t: 'var'; name: string }
  | { t: 'call'; name: string; args: Expr[] }
  | { t: 'un'; op: string; a: Expr }
  | { t: 'bin'; op: string; a: Expr; b: Expr }
  | { t: 'post'; op: string; a: Expr }
  | { t: 'assign'; name: string; a: Expr }
  | { t: 'seq'; list: Expr[] }
  | { t: 'cmp'; op: string; a: Expr; b: Expr }
  | { t: 'dms'; a: Expr; b?: Expr; c?: Expr }

const FUNC_NAMES = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'log', 'ln', 'Abs', 'Arg', 'Conjg', 'ReP', 'ImP', 'Pol', 'Rec',
  'RanInt#', 'Rnd', 'GCD', 'LCM', 'MOD', 'Int', 'Intg', 'Frac', 'Floor', 'Ceil', 'Round',
  'Sign', 'nPr', 'nCr', 'det', 'Trn', 'Identity', 'Ref', 'Rref', 'Augment', 'Dot', 'Cross',
  'UnitV', 'Angle', 'DMS', 'Min', 'Max', 'Sum', 'Product', 'Integral', 'Diff', 'Solve', 'Conv',
  'root', 'mixed',
])

export function parse(src: string): Expr {
  const toks = tokenize(src)
  let p = 0
  let inAbs = 0
  const peek = (): Token => toks[p]
  const next = (): Token => toks[p++]
  const isOp = (v: string) => peek().t === 'op' && peek().v === v
  const eat = (v: string): boolean => { if (isOp(v)) { p++; return true } return false }
  const expect = (v: string) => { if (!eat(v)) throw syntaxError(`缺少“${v}”`) }

  function seq(): Expr {
    const list = [expr()]
    while (eat(':')) list.push(expr())
    if (list.length === 1) return list[0]
    return { t: 'seq', list }
  }

  function expr(): Expr {
    let a = addExpr()
    const cmpOps = ['=', '≠', '!=', '<=', '>=', '<', '>', '≤', '≥']
    if (peek().t === 'op' && cmpOps.includes(peek().v)) {
      const op = next().v
      a = { t: 'cmp', op, a, b: addExpr() }
    }
    if (eat('→')) {
      const id = next()
      if (id.t !== 'id') throw syntaxError('存储目标错误')
      a = { t: 'assign', name: id.v, a }
    }
    return a
  }

  function startsPrimary(t: Token): boolean {
    if (t.t === 'num' || t.t === 'id') return true
    if (t.t === 'op' && (t.v === '(' || t.v === '√' || t.v === '∛' || (t.v === '|' && inAbs === 0))) return true
    return false
  }

  function addExpr(): Expr {
    let a = mulExpr()
    for (;;) {
      if (peek().t === 'op' && (peek().v === '+' || peek().v === '-' || peek().v === '−')) {
        const raw = next().v
        a = { t: 'bin', op: raw === '-' ? '−' : raw, a, b: mulExpr() }
      } else if (isOp('∠')) {
        next()
        a = { t: 'call', name: '__polar', args: [a, mulExpr()] }
      } else break
    }
    return a
  }

  function mulExpr(): Expr {
    let a = unary()
    for (;;) {
      if (peek().t === 'op' && ['×', '*', '÷', '/'].includes(peek().v)) {
        const raw = next().v
        const op = raw === '*' ? '×' : raw === '/' ? '÷' : raw
        a = { t: 'bin', op, a, b: unary() }
      } else if (startsPrimary(peek())) {
        a = { t: 'bin', op: '×', a, b: unary() }
      } else break
    }
    return a
  }

  function unary(): Expr {
    if (peek().t === 'op' && (peek().v === '-' || peek().v === '−')) {
      next()
      return { t: 'un', op: '−', a: unary() }
    }
    if (eat('+')) return unary()
    return power()
  }

  function power(): Expr {
    let base = postfix()
    for (;;) {
      if (eat('^')) { base = { t: 'bin', op: '^', a: base, b: unary() }; continue }
      // Casio-style infix forms: 3ˣ√8 (degree first), 5nPr2, 5nCr2.
      if (isOp('ˣ√')) {
        next()
        // x√y means the x-th root of y; the engine's root(radicand, degree) takes y first.
        const radicand = unary()
        base = { t: 'call', name: 'root', args: [radicand, base] }
        continue
      }
      if (peek().t === 'id' && (peek().v === 'nPr' || peek().v === 'nCr')) {
        const name = next().v
        base = { t: 'call', name, args: [base, unary()] }
        continue
      }
      break
    }
    return base
  }

  function postfix(): Expr {
    let a = primary()
    for (;;) {
      const t = peek()
      if (t.t !== 'op') break
      if (!['!', '%', '²', '³', '⁻¹', '°', '′', '″'].includes(t.v)) break
      next()
      if (t.v === '°') {
        if (peek().t === 'num') {
          const save = p
          const mins = next()
          if (isOp('′') || isOp('°')) {
            eat('′'); eat('°')
            let secs: Expr | undefined
            if (peek().t === 'num') {
              const save2 = p
              const s = next()
              if (isOp('″') || isOp('°') || isOp('′')) {
                eat('″'); eat('°'); eat('′')
                secs = { t: 'num', n: num(s.v) }
              } else p = save2
            }
            a = { t: 'dms', a, b: { t: 'num', n: num(mins.v) }, c: secs }
            continue
          }
          p = save
        }
        a = { t: 'post', op: '°', a }
      } else {
        a = { t: 'post', op: t.v, a }
      }
    }
    return a
  }

  function primary(): Expr {
    const t = next()
    if (t.t === 'num') {
      if (t.v.split('.').length > 2) throw syntaxError('数字格式错误')
      return { t: 'num', n: numLit(t.v) }
    }
    if (t.t === 'op') {
      if (t.v === '(') { const e = seq(); expect(')'); return e }
      if (t.v === '√') return { t: 'call', name: 'sqrt', args: [unary()] }
      if (t.v === '∛') return { t: 'call', name: 'cbrt', args: [unary()] }
      if (t.v === '|') {
        inAbs++
        const e = seq()
        inAbs--
        expect('|')
        return { t: 'call', name: 'Abs', args: [e] }
      }
      throw syntaxError('表达式不完整')
    }
    if (t.t === 'id') {
      const name = t.v
      if (name === 'π') return { t: 'num', n: num(Decimal.acos(-1)) }
      if (name === 'θ') return { t: 'var', name: 'θ' }
      if (name === 'i') return { t: 'num', n: cplx(0, 1) }
      if (name === 'e') return { t: 'num', n: num(Decimal.exp(1)) }
      if (name === 'Ans') return { t: 'var', name: 'Ans' }
      if (name === 'Ran#') return { t: 'call', name: 'Ran#', args: [] }
      if (name.startsWith('@')) return { t: 'num', n: constantValue(name.slice(1)) }
      if (name === 'MatAns' || MAT_NAMES.includes(name as any) || VCT_NAMES.includes(name as any)) return { t: 'var', name }
      if (isOp('(')) {
        next()
        const args: Expr[] = []
        if (!isOp(')')) {
          args.push(seq())
          while (eat(',')) args.push(seq())
        }
        expect(')')
        return { t: 'call', name, args }
      }
      if (FUNC_NAMES.has(name) && startsPrimary(peek())) {
        return { t: 'call', name, args: [unary()] }
      }
      return { t: 'var', name }
    }
    throw syntaxError('表达式不完整')
  }

  const out = seq()
  if (peek().t !== 'eof') throw syntaxError('多余的内容')
  return out
}

// -------------------------------------------------------------- constants
function constantValue(name: string): Num {
  const c = CONSTANTS.find((x) => x.id === name || x.symbol === name)
  if (!c) throw new CalcError('Argument', '未知常数')
  return num(c.value)
}

// ---------------------------------------------------------------- eval
const numV = (n: Num): Value => ({ k: 'num', n })

function asNum(v: Value): Num {
  if (v.k !== 'num') throw new CalcError('Argument', '需要数值')
  return v.n
}

function degToMode(x: Num, mode: Ctx['angle']): Num {
  if (mode === 'Deg') return x
  const pi = Decimal.acos(-1)
  if (mode === 'Rad') return num(x.re.mul(pi).div(180))
  return num(x.re.mul(10).div(9))
}

export function evaluate(e: Expr, ctx: Ctx): Value {
  switch (e.t) {
    case 'num': return numV(e.n)
    case 'var': {
      if (e.name === 'Ans') return numV(ctx.ans)
      if (e.name === 'MatAns') {
        if (!ctx.matAns) throw new CalcError('Argument', 'MatAns 未定义')
        return { k: 'mat', m: ctx.matAns }
      }
      if (MAT_NAMES.includes(e.name as any)) {
        const m = ctx.matrices[e.name]
        if (!m) throw new CalcError('Argument', '矩阵未定义')
        return { k: 'mat', m }
      }
      if (VCT_NAMES.includes(e.name as any)) {
        const v = ctx.vectors[e.name]
        if (!v) throw new CalcError('Argument', '向量未定义')
        return { k: 'vec', v }
      }
      const v = ctx.vars[e.name]
      if (v === undefined) throw new CalcError('Variable', `变量${e.name}未定义`)
      return numV(v)
    }
    case 'un':
      return numV(neg(asNum(evaluate(e.a, ctx))))
    case 'post': {
      const pv = evaluate(e.a, ctx)
      if (e.op === '⁻¹' && pv.k === 'mat') return { k: 'mat', m: matInv(pv.m) }
      if (e.op === '⁻¹' && pv.k === 'vec') throw new CalcError('Argument', '向量不能求逆')
      const v = asNum(pv)
      switch (e.op) {
        case '!': return numV(factorial(v))
        case '%': return numV(div(v, num(100)))
        case '²': return numV(pow(v, num(2)))
        case '³': return numV(pow(v, num(3)))
        case '⁻¹': return numV(div(ONE(), v))
        case '°': return numV(degToMode(v, ctx.angle))
        case '′': return numV(degToMode(div(v, num(60)), ctx.angle))
        case '″': return numV(degToMode(div(v, num(3600)), ctx.angle))
        default: throw syntaxError()
      }
    }
    case 'dms': {
      const d = asNum(evaluate(e.a, ctx))
      const isNeg = isReal(d) && d.re.isNegative()
      let total = isNeg ? neg(d) : d
      if (e.b) total = add(total, div(asNum(evaluate(e.b, ctx)), num(60)))
      if (e.c) total = add(total, div(asNum(evaluate(e.c, ctx)), num(3600)))
      if (isNeg) total = neg(total)
      return numV(degToMode(total, ctx.angle))
    }
    case 'assign': {
      const n = asNum(evaluate(e.a, ctx))
      ctx.vars[e.name] = n
      return numV(n)
    }
    case 'seq': {
      let last: Value = numV(ZERO())
      for (const x of e.list) last = evaluate(x, ctx)
      return last
    }
    case 'cmp': {
      const a = asNum(evaluate(e.a, ctx))
      const b = asNum(evaluate(e.b, ctx))
      const eps = 1e-14
      const eq = equals(a, b, eps)
      if (e.op !== '=' && e.op !== '≠' && e.op !== '!=' && (!isReal(a) || !isReal(b))) {
        throw mathError()
      }
      let r = false
      switch (e.op) {
        case '=': r = eq; break
        case '≠': case '!=': r = !eq; break
        case '<': r = a.re.lt(b.re); break
        case '>': r = a.re.gt(b.re); break
        case '<=': case '≤': r = a.re.lte(b.re); break
        case '>=': case '≥': r = a.re.gte(b.re); break
      }
      return { k: 'bool', b: r }
    }
    case 'call': return evalCall(e.name, e.args, ctx)
    case 'bin': return evalBin(e.op, e.a, e.b, ctx)
  }
}

function evalBin(op: string, ae: Expr, be: Expr, ctx: Ctx): Value {
  if ((op === '+' || op === '−') && be.t === 'post' && be.op === '%') {
    const a = asNum(evaluate(ae, ctx))
    const p = asNum(evaluate(be.a, ctx))
    const delta = div(mul(a, p), num(100))
    return numV(op === '+' ? add(a, delta) : sub(a, delta))
  }
  const av = evaluate(ae, ctx)
  const bv = evaluate(be, ctx)
  if (op === '+') {
    if (av.k === 'mat' && bv.k === 'mat') return { k: 'mat', m: matAdd(av.m, bv.m) }
    if (av.k === 'vec' && bv.k === 'vec') return { k: 'vec', v: vecAdd(av.v, bv.v) }
    return numV(add(asNum(av), asNum(bv)))
  }
  if (op === '−') {
    if (av.k === 'mat' && bv.k === 'mat') return { k: 'mat', m: matSub(av.m, bv.m) }
    if (av.k === 'vec' && bv.k === 'vec') return { k: 'vec', v: vecSub(av.v, bv.v) }
    return numV(sub(asNum(av), asNum(bv)))
  }
  if (op === '×') {
    if (av.k === 'mat' && bv.k === 'mat') return { k: 'mat', m: matMul(av.m, bv.m) }
    if (av.k === 'mat' && bv.k === 'num') return { k: 'mat', m: matScale(av.m, bv.n) }
    if (av.k === 'num' && bv.k === 'mat') return { k: 'mat', m: matScale(bv.m, av.n) }
    if (av.k === 'vec' && bv.k === 'num') return { k: 'vec', v: vecScale(av.v, bv.n) }
    if (av.k === 'num' && bv.k === 'vec') return { k: 'vec', v: vecScale(bv.v, av.n) }
    if (av.k === 'mat' && bv.k === 'vec') {
      const m = av.m
      if (m.length && m[0].length === bv.v.length) {
        return { k: 'vec', v: m.map((row) => row.reduce((s, x, i) => add(s, mul(x, bv.v[i])), ZERO())) }
      }
      throw new CalcError('Dimension')
    }
    return numV(mul(asNum(av), asNum(bv)))
  }
  if (op === '÷') {
    if (av.k === 'mat' && bv.k === 'num') return { k: 'mat', m: matScale(av.m, div(ONE(), bv.n)) }
    if (av.k === 'mat' && bv.k === 'mat') return { k: 'mat', m: matMul(av.m, matInv(bv.m)) }
    if (av.k === 'vec' && bv.k === 'num') return { k: 'vec', v: vecScale(av.v, div(ONE(), bv.n)) }
    return numV(div(asNum(av), asNum(bv)))
  }
  if (op === '^') {
    if (av.k === 'mat') {
      const b = asNum(bv)
      if (!isReal(b) || !b.re.isInteger()) throw mathError()
      return { k: 'mat', m: matPow(av.m, b.re.toNumber()) }
    }
    return numV(pow(asNum(av), asNum(bv)))
  }
  throw syntaxError('未知运算符')
}

// ---------------------------------------------------------------- calls
function evalCall(name: string, args: Expr[], ctx: Ctx): Value {
  if (name === '__polar') {
    const r = asNum(evaluate(args[0], ctx))
    const th = toRad(asNum(evaluate(args[1], ctx)).re, ctx.angle)
    return numV(cplx(r.re.mul(Decimal.cos(th)), r.re.mul(Decimal.sin(th))))
  }
  if (name === 'Integral') return integral(args, ctx)
  if (name === 'Sum') return series(args, ctx, 'sum')
  if (name === 'Product') return series(args, ctx, 'product')
  if (name === 'Diff') return diff(args, ctx)
  if (name === 'Solve') return solveCall(args, ctx)
  if (name === 'Pol' || name === 'Rec') return polRec(name, args, ctx)
  if (name === 'Conv') return conversion(args, ctx)

  const vals = args.map((a) => evaluate(a, ctx))
  const n = (i: number): Num => {
    const v = vals[i]
    if (!v) throw new CalcError('Argument', '参数不足')
    return asNum(v)
  }

  if (name === 'Abs' && vals[0]?.k === 'vec') return numV(norm(vals[0].v))
  if (name === 'Abs' && vals[0]?.k === 'mat') {
    return { k: 'mat', m: vals[0].m.map((r) => r.map((x) => absNum(x))) }
  }

  const simple: Record<string, (x: Num) => Num> = {
    sin: (x) => sin(x, ctx.angle),
    cos: (x) => cos(x, ctx.angle),
    tan: (x) => tan(x, ctx.angle),
    asin: (x) => asin(x, ctx.angle),
    acos: (x) => acos(x, ctx.angle),
    atan: (x) => atan(x, ctx.angle),
    sinh, cosh, tanh, asinh, acosh, atanh,
    ln,
    sqrt: (x) => sqrt(x),
    cbrt: (x) => root(x, num(3)),
    Abs: absNum,
    Arg: (x) => arg(x, ctx.angle),
    Conjg: conj,
    ReP: rePart,
    ImP: imPart,
    Int: intNum,
    Intg: intNum,
    Frac: fracNum,
    Floor: floorNum,
    Ceil: ceilNum,
    Sign: signNum,
  }
  if (simple[name]) {
    const arg0 = n(0)
    if (name === 'sqrt' && isReal(arg0) && arg0.re.isNegative() && !ctx.complex) throw mathError()
    if (name === 'acosh' && isReal(arg0) && arg0.re.lt(1) && !ctx.complex) throw mathError()
    if (name === 'atanh' && isReal(arg0) && arg0.re.abs().gte(1) && !ctx.complex) throw mathError()
    return numV(simple[name](arg0))
  }

  switch (name) {
    case 'log':
      if (vals.length === 2) return numV(div(ln(n(1)), ln(n(0))))
      return numV(log10(n(0)))
    case 'Ran#': return numV(random())
    case 'root': return numV(root(n(0), n(1)))
    case 'mixed': {
      const w = n(0)
      const frac = div(n(1), n(2))
      return numV(isReal(w) && w.re.isNegative() ? sub(w, frac) : add(w, frac))
    }
    case 'nPr': return numV(permutation(n(0), n(1)))
    case 'nCr': return numV(combination(n(0), n(1)))
    case 'GCD': return numV(gcdNum(n(0), n(1)))
    case 'LCM': return numV(lcmNum(n(0), n(1)))
    case 'MOD': return numV(modNum(n(0), n(1)))
    case 'Round': return numV(roundNum(n(0), vals.length > 1 ? n(1).re.toNumber() : 0))
    case 'Rnd': return numV(roundToSig(n(0), 10))
    case 'Min': {
      if (!vals.length) throw new CalcError('Argument', '参数不足')
      return numV(vals.map(asNum).reduce((a, b) => (a.re.lte(b.re) ? a : b)))
    }
    case 'Max': {
      if (!vals.length) throw new CalcError('Argument', '参数不足')
      return numV(vals.map(asNum).reduce((a, b) => (a.re.gte(b.re) ? a : b)))
    }
    case 'RanInt#': {
      const a = Math.ceil(n(0).re.toNumber())
      const b = Math.floor(n(1).re.toNumber())
      if (b < a) throw mathError()
      return numV(num(a + Math.floor(ctx.rng() * (b - a + 1))))
    }
    case 'DMS': {
      const d = n(0)
      const isNeg = isReal(d) && d.re.isNegative()
      let t = isNeg ? neg(d) : d
      if (vals[1]) t = add(t, div(n(1), num(60)))
      if (vals[2]) t = add(t, div(n(2), num(3600)))
      if (isNeg) t = neg(t)
      return numV(degToMode(t, ctx.angle))
    }
    case 'det':
      if (!vals[0] || vals[0].k !== 'mat') throw new CalcError('Argument')
      return numV(matDet(vals[0].m))
    case 'Trn':
      if (!vals[0] || vals[0].k !== 'mat') throw new CalcError('Argument')
      return { k: 'mat', m: matT(vals[0].m) }
    case 'Ref':
      if (!vals[0] || vals[0].k !== 'mat') throw new CalcError('Argument')
      return { k: 'mat', m: matRef(vals[0].m) }
    case 'Rref':
      if (!vals[0] || vals[0].k !== 'mat') throw new CalcError('Argument')
      return { k: 'mat', m: matRref(vals[0].m) }
    case 'Identity': {
      const k = n(0).re.toNumber()
      if (!Number.isInteger(k) || k < 1 || k > 4) throw mathError()
      return { k: 'mat', m: identity(k) }
    }
    case 'Augment': {
      if (!vals[0] || !vals[1] || vals[0].k !== 'mat' || vals[1].k !== 'mat') throw new CalcError('Argument')
      return { k: 'mat', m: matAugment(vals[0].m, vals[1].m) }
    }
    case 'Dot':
      if (!vals[0] || !vals[1] || vals[0].k !== 'vec' || vals[1].k !== 'vec') throw new CalcError('Argument')
      return numV(dot(vals[0].v, vals[1].v))
    case 'Cross':
      if (!vals[0] || !vals[1] || vals[0].k !== 'vec' || vals[1].k !== 'vec') throw new CalcError('Argument')
      return { k: 'vec', v: cross(vals[0].v, vals[1].v) }
    case 'UnitV':
      if (!vals[0] || vals[0].k !== 'vec') throw new CalcError('Argument')
      return { k: 'vec', v: unit(vals[0].v) }
    case 'Angle':
      if (!vals[0] || !vals[1] || vals[0].k !== 'vec' || vals[1].k !== 'vec') throw new CalcError('Argument')
      return numV(angleBetween(vals[0].v, vals[1].v, ctx.angle))
    default:
      throw new CalcError('Argument', `未知函数 ${name}`)
  }
}

function roundToSig(x: Num, sig: number): Num {
  if (!isReal(x) || x.re.isZero()) return x
  return num(x.re.toSignificantDigits(sig))
}

function conversion(args: Expr[], ctx: Ctx): Value {
  if (args.length !== 3) throw new CalcError('Argument', '单位转换需要 3 个参数')
  const v = asNum(evaluate(args[0], ctx))
  const nameOf = (e: Expr): string => (e.t === 'var' ? e.name : e.t === 'call' ? e.name : '')
  const from = nameOf(args[1])
  const to = nameOf(args[2])
  if (from === 'degF' && to === 'degC') {
    return numV(div(mul(sub(v, num(32)), num(5)), num(9)))
  }
  if (from === 'degC' && to === 'degF') {
    return numV(add(div(mul(v, num(9)), num(5)), num(32)))
  }
  const uc = UNIT_CONVERSIONS.find((u) => u.from === from && u.to === to)
  if (!uc) throw new CalcError('Argument', '不支持的单位转换')
  return numV(add(mul(v, num(uc.a)), num(uc.b)))
}

function polRec(name: string, args: Expr[], ctx: Ctx): Value {
  if (args.length < 2) throw new CalcError('Argument', '参数不足')
  const a = asNum(evaluate(args[0], ctx))
  const b = asNum(evaluate(args[1], ctx))
  if (name === 'Pol') {
    const r = sqrt(add(sqr(a), sqr(b)))
    const th = arg(cplx(a.re, b.re), ctx.angle)
    ctx.vars['x'] = r
    ctx.vars['y'] = th
    return numV(r)
  }
  const rad = toRad(b.re, ctx.angle)
  const x = num(a.re.mul(Decimal.cos(rad)))
  const y = num(a.re.mul(Decimal.sin(rad)))
  ctx.vars['x'] = x
  ctx.vars['y'] = y
  return numV(x)
}

function diff(args: Expr[], ctx: Ctx): Value {
  if (args.length < 2) throw new CalcError('Argument', '求导需要 2 个参数')
  const at = asNum(evaluate(args[1], ctx))
  const x0 = at.re.toNumber()
  const savedX = ctx.vars['x']
  try {
    const f = (x: number): number => {
      ctx.vars['x'] = num(x)
      return asNum(evaluate(args[0], ctx)).re.toNumber()
    }
    const h = 1e-5 * Math.max(1, Math.abs(x0))
    const d1 = (f(x0 + h) - f(x0 - h)) / (2 * h)
    const h2 = h / 2
    const d2 = (f(x0 + h2) - f(x0 - h2)) / (2 * h2)
    return numV(sanitize(num((4 * d2 - d1) / 3)))
  } finally {
    ctx.vars['x'] = savedX
  }
}

function integral(args: Expr[], ctx: Ctx): Value {
  if (args.length < 3) throw new CalcError('Argument', '积分需要 3 个参数')
  const a = asNum(evaluate(args[1], ctx)).re.toNumber()
  const b = asNum(evaluate(args[2], ctx)).re.toNumber()
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw mathError()
  if (a === b) return numV(ZERO())
  const savedX = ctx.vars['x']
  try {
    const f = (x: number): number => {
      ctx.vars['x'] = num(x)
      return asNum(evaluate(args[0], ctx)).re.toNumber()
    }
    const simpson = (lo: number, hi: number, n: number): number => {
      const h = (hi - lo) / n
      let s = f(lo) + f(hi)
      for (let i = 1; i < n; i++) s += f(lo + i * h) * (i % 2 ? 4 : 2)
      return (s * h) / 3
    }
    let n = 64
    let prev = simpson(a, b, n)
    for (let k = 0; k < 8; k++) {
      n *= 2
      const cur = simpson(a, b, n)
      if (!Number.isFinite(cur)) throw mathError()
      if (Math.abs(cur - prev) < 1e-11 * Math.max(1, Math.abs(cur))) return numV(sanitize(num(cur)))
      prev = cur
    }
    return numV(sanitize(num(prev)))
  } finally {
    ctx.vars['x'] = savedX
  }
}

function series(args: Expr[], ctx: Ctx, kind: 'sum' | 'product'): Value {
  if (args.length < 3) throw new CalcError('Argument', '需要 3 个参数')
  const from = asNum(evaluate(args[1], ctx)).re.toNumber()
  const to = asNum(evaluate(args[2], ctx)).re.toNumber()
  if (!Number.isInteger(from) || !Number.isInteger(to)) throw mathError()
  if (to - from > 100000) throw mathError()
  const savedX = ctx.vars['x']
  try {
    let acc = kind === 'sum' ? ZERO() : ONE()
    for (let i = from; i <= to; i++) {
      ctx.vars['x'] = num(i)
      const v = asNum(evaluate(args[0], ctx))
      acc = kind === 'sum' ? add(acc, v) : mul(acc, v)
    }
    return numV(sanitize(acc))
  } finally {
    ctx.vars['x'] = savedX
  }
}

function solveCall(args: Expr[], ctx: Ctx): Value {
  if (args.length < 1) throw new CalcError('Argument', '需要方程参数')
  const guess = args[1] ? asNum(evaluate(args[1], ctx)).re.toNumber() : 0
  const eq = args[0]
  const target: Expr = eq.t === 'cmp' && eq.op === '=' ? { t: 'bin', op: '−', a: eq.a, b: eq.b } : eq
  const savedX = ctx.vars['x']
  const f = (x: number): number => {
    ctx.vars['x'] = num(x)
    return asNum(evaluate(target, ctx)).re.toNumber()
  }
  try {
    const r = newton(f, guess)
    ctx.vars['x'] = num(r)
    return numV(sanitize(num(r)))
  } catch (e) {
    ctx.vars['x'] = savedX
    throw e
  }
}

export function newton(f: (x: number) => number, guess: number): number {
  const tryStart = (x0: number): number | null => {
    let x = x0
    for (let i = 0; i < 120; i++) {
      let fx: number
      try { fx = f(x) } catch { return null }
      if (!Number.isFinite(fx)) return null
      if (Math.abs(fx) < 1e-12) return x
      const h = 1e-6 * Math.max(1, Math.abs(x))
      let f1: number, f2: number
      try { f1 = f(x + h); f2 = f(x - h) } catch { return null }
      const dfx = (f1 - f2) / (2 * h)
      if (!Number.isFinite(dfx) || Math.abs(dfx) < 1e-14) return null
      const nx = x - fx / dfx
      if (!Number.isFinite(nx)) return null
      if (Math.abs(nx - x) < 1e-13 * Math.max(1, Math.abs(nx))) {
        let fnx: number
        try { fnx = f(nx) } catch { return null }
        if (Number.isFinite(fnx) && Math.abs(fnx) < 1e-7) return nx
        return null
      }
      x = nx
    }
    return null
  }
  const starts = [guess, guess + 0.1, guess - 0.1, guess + 1, guess - 1, 1, -1]
  for (const s of starts) {
    const r = tryStart(s)
    if (r !== null) return r
  }
  throw mathError('无法求解')
}

// ------------------------------------------------------------- public API
export function evalSource(src: string, ctx: Ctx): Value {
  if (!src.trim()) throw syntaxError('表达式为空')
  return evaluate(parse(src), ctx)
}

export function expressionVariables(e: Expr): Set<string> {
  const out = new Set<string>()
  const walk = (x: Expr): void => {
    switch (x.t) {
      case 'var': out.add(x.name); break
      case 'un': case 'post': walk(x.a); break
      case 'bin': case 'cmp': walk(x.a); walk(x.b); break
      case 'call': x.args.forEach(walk); break
      case 'assign': walk(x.a); break
      case 'seq': x.list.forEach(walk); break
      case 'dms': walk(x.a); if (x.b) walk(x.b); if (x.c) walk(x.c); break
    }
  }
  walk(e)
  return out
}

export type { Mat, Vec }
