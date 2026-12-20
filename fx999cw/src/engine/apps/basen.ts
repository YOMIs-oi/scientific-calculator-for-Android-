/** Base-n calculations: 32-bit, decimal / hexadecimal / binary / octal. */

export type Base = 2 | 8 | 10 | 16

export function baseLabel(b: Base): string {
  return b === 2 ? '二进制' : b === 8 ? '八进制' : b === 10 ? '十进制' : '十六进制'
}

export function basePrefix(b: Base): string {
  return b === 2 ? 'b' : b === 8 ? 'o' : b === 10 ? 'd' : 'h'
}

export function parseBase(text: string, base: Base): number {
  const t = text.trim().replace(/\s+/g, '')
  if (!t) return NaN
  let sign = 1
  let body = t
  if (body.startsWith('-')) { sign = -1; body = body.slice(1) }
  if (!body) return NaN
  let value: number
  if (base === 10) {
    if (!/^\d+$/.test(body)) return NaN
    value = Number(body)
    const signed = sign * value
    if (!Number.isSafeInteger(signed) || signed < -2147483648 || signed > 2147483647) return NaN
    return signed | 0
  } else if (base === 16) {
    if (!/^[0-9a-fA-F]+$/.test(body)) return NaN
    value = parseInt(body, 16)
  } else if (base === 8) {
    if (!/^[0-7]+$/.test(body)) return NaN
    value = parseInt(body, 8)
  } else {
    if (!/^[01]+$/.test(body)) return NaN
    value = parseInt(body, 2)
  }
  if (!Number.isSafeInteger(value) || value < 0 || value > 0xffffffff) return NaN
  const signed32 = value > 0x7fffffff ? value - 0x100000000 : value
  return (sign * signed32) | 0
}

export function toBin32(v: number): string {
  return (v >>> 0).toString(2).padStart(32, '0')
}

export function formatBase(v: number, base: Base): string {
  if (!Number.isFinite(v)) return 'Math ERROR'
  const n = Math.trunc(v) | 0
  if (base === 10) return String(n)
  if (base === 16) return (n >>> 0).toString(16).toUpperCase().padStart(8, '0')
  if (base === 8) return (n >>> 0).toString(8).padStart(11, '0')
  const bits = toBin32(n)
  return bits.replace(/(.{4})(?=.)/g, '$1 ')
}

export function formatBaseShort(v: number, base: Base): string {
  const n = Math.trunc(v) | 0
  if (base === 10) return String(n)
  if (base === 16) return (n >>> 0).toString(16).toUpperCase()
  if (base === 8) return (n >>> 0).toString(8)
  return (n >>> 0).toString(2)
}

export function baseOp(op: 'and' | 'or' | 'xor' | 'xnor' | 'not' | 'neg', a: number, b = 0): number {
  switch (op) {
    case 'and': return (a & b) | 0
    case 'or': return (a | b) | 0
    case 'xor': return (a ^ b) | 0
    case 'xnor': return (~(a ^ b)) | 0
    case 'not': return (~a) | 0
    case 'neg': return (-a) | 0
  }
}

export function inRange(v: number): boolean {
  return Number.isInteger(v) && v >= -2147483648 && v <= 2147483647
}

type BTok = { t: 'num'; v: string } | { t: 'op'; v: string } | { t: 'lp' } | { t: 'rp' }

function tokenizeBase(src: string): BTok[] {
  const out: BTok[] = []
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
  const lower = s.toLowerCase()
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === '(') { out.push({ t: 'lp' }); i++; continue }
    if (c === ')') { out.push({ t: 'rp' }); i++; continue }
    if (/[+\-*/]/.test(c)) { out.push({ t: 'op', v: c }); i++; continue }
    const words = ['xnor', 'xor', 'and', 'or', 'not', 'neg']
    const w = words.find((x) => lower.startsWith(x, i) && !/[0-9A-Za-z]/.test(s[i + x.length] ?? ''))
    if (w) {
      out.push({ t: 'op', v: w })
      i += w.length
      continue
    }
    if (/[0-9A-Fa-f]/.test(c)) {
      let j = i
      while (j < s.length && /[0-9A-Fa-f]/.test(s[j])) j++
      out.push({ t: 'num', v: s.slice(i, j) })
      i = j
      continue
    }
    throw new Error(`无法识别：${c}`)
  }
  return out
}

/** Evaluate a 32-bit integer expression in the given base (supports +, -, *, /, and, or, xor, xnor, not, neg). */
export function evalBaseExpr(src: string, base: Base): number {
  const toks = tokenizeBase(src)
  let p = 0
  const peek = () => toks[p]
  const parseOr = (): number => {
    let v = parseXor()
    while (peek()?.t === 'op' && (peek() as any).v === 'or') { p++; v = (v | parseXor()) | 0 }
    return v
  }
  const parseXor = (): number => {
    let v = parseAnd()
    while (peek()?.t === 'op' && ((peek() as any).v === 'xor' || (peek() as any).v === 'xnor')) {
      const op = (peek() as any).v
      p++
      const r = parseAnd()
      v = op === 'xor' ? (v ^ r) | 0 : (~(v ^ r)) | 0
    }
    return v
  }
  const parseAnd = (): number => {
    let v = parseAdd()
    while (peek()?.t === 'op' && (peek() as any).v === 'and') { p++; v = (v & parseAdd()) | 0 }
    return v
  }
  const parseAdd = (): number => {
    let v = parseMul()
    while (peek()?.t === 'op' && ((peek() as any).v === '+' || (peek() as any).v === '-')) {
      const op = (peek() as any).v
      p++
      const r = parseMul()
      v = (op === '+' ? v + r : v - r) | 0
    }
    return v
  }
  const parseMul = (): number => {
    let v = parseUnary()
    while (peek()?.t === 'op' && ((peek() as any).v === '*' || (peek() as any).v === '/')) {
      const op = (peek() as any).v
      p++
      const r = parseUnary()
      if (op === '/') {
        if (r === 0) throw new Error('不能除以 0')
        v = Math.trunc(v / r) | 0
      } else {
        v = Math.imul(v, r) | 0
      }
    }
    return v
  }
  const parseUnary = (): number => {
    const t = peek()
    if (t?.t === 'op') {
      if (t.v === '+') { p++; return parseUnary() | 0 }
      if (t.v === '-') { p++; return (-parseUnary()) | 0 }
      if (t.v === 'not') { p++; return (~parseUnary()) | 0 }
      if (t.v === 'neg') { p++; return (-parseUnary()) | 0 }
    }
    return parseAtom()
  }
  const parseAtom = (): number => {
    const t = peek()
    if (!t) throw new Error('表达式不完整')
    if (t.t === 'lp') {
      p++
      const v = parseOr()
      if (peek()?.t !== 'rp') throw new Error('缺少右括号')
      p++
      return v
    }
    if (t.t === 'num') {
      p++
      const v = parseBase(t.v, base)
      if (!Number.isFinite(v)) throw new Error(`非法或超出范围的 ${base} 进制数字`)
      return v
    }
    throw new Error('表达式不完整')
  }
  const v = parseOr()
  if (p < toks.length) throw new Error('多余内容')
  return v | 0
}
