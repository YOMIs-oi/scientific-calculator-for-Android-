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
  let value: number
  if (base === 10) {
    if (!/^\d+$/.test(body)) return NaN
    value = Number(body)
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
  const signed = value >>> 0
  if (signed > 0xffffffff) return NaN
  return (sign * (signed > 0x7fffffff ? signed - 0x100000000 : signed)) | 0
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
