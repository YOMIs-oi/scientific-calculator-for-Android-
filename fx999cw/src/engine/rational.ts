/** Exact rational numbers backed by BigInt, used for Casio-style fraction display. */
function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a
  b = b < 0n ? -b : b
  while (b) {
    const t = a % b
    a = b
    b = t
  }
  return a
}

export class Fraction {
  readonly n: bigint
  readonly d: bigint

  constructor(n: number | bigint = 0, d: number | bigint = 1) {
    let nn = typeof n === 'bigint' ? n : BigInt(Math.trunc(n))
    let dd = typeof d === 'bigint' ? d : BigInt(Math.trunc(d))
    if (dd === 0n) throw new Error('division by zero')
    if (dd < 0n) {
      nn = -nn
      dd = -dd
    }
    const g = gcd(nn, dd) || 1n
    this.n = nn / g
    this.d = dd / g
  }

  get s(): number {
    return this.n < 0n ? -1 : 1
  }

  add(o: Fraction): Fraction {
    return new Fraction(this.n * o.d + o.n * this.d, this.d * o.d)
  }
  sub(o: Fraction): Fraction {
    return new Fraction(this.n * o.d - o.n * this.d, this.d * o.d)
  }
  mul(o: Fraction): Fraction {
    return new Fraction(this.n * o.n, this.d * o.d)
  }
  div(o: Fraction): Fraction {
    return new Fraction(this.n * o.d, this.d * o.n)
  }
  neg(): Fraction {
    return new Fraction(-this.n, this.d)
  }
  abs(): Fraction {
    return new Fraction(this.n < 0n ? -this.n : this.n, this.d)
  }
  inv(): Fraction {
    return new Fraction(this.d, this.n)
  }
  pow(e: number): Fraction {
    let exp = Math.trunc(e)
    if (exp === 0) return new Fraction(1)
    if (exp < 0) return new Fraction(this.d, this.n).pow(-exp)
    let base: Fraction = this
    let out = new Fraction(1)
    while (exp > 0) {
      if (exp & 1) out = out.mul(base)
      base = base.mul(base)
      exp >>= 1
    }
    return out
  }
  toNumber(): number {
    return Number(this.n) / Number(this.d)
  }
  isInteger(): boolean {
    return this.d === 1n
  }
  toString(): string {
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`
  }
}

export function fracSane(f: Fraction | null, maxDigits = 30): Fraction | null {
  if (!f) return null
  return f.n.toString().length <= maxDigits && f.d.toString().length <= maxDigits ? f : null
}
