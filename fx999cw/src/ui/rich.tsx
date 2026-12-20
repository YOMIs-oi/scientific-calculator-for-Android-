/**
 * Rich input markup used by the standalone fraction / integral / derivative
 * templates.  Plain text between templates is normal calculator syntax.
 *
 *   F{numerator}{denominator}               fraction
 *   M{whole}{numerator}{denominator}        mixed fraction
 *   I{integrand}{lower}{upper}              definite integral
 *   D{expression}{at}                       derivative at x = at
 *   G{degrees}{minutes}{seconds}            degree/minute/second template
 *
 * Fields may contain ordinary calculator text but not nested templates.
 */
export type RichKind = 'F' | 'M' | 'I' | 'D' | 'G'
const FIELD_COUNT: Record<RichKind, number> = { F: 2, M: 3, I: 3, D: 2, G: 3 }

export interface RichField {
  start: number
  end: number
  text: string
}

export type RichToken =
  | { t: 'text'; start: number; text: string }
  | { t: 'template'; kind: RichKind; start: number; end: number; fields: RichField[] }

function isKind(ch: string): ch is RichKind {
  return ch === 'F' || ch === 'M' || ch === 'I' || ch === 'D' || ch === 'G'
}

export function scanRich(value: string): RichToken[] {
  const tokens: RichToken[] = []
  let i = 0
  let textStart = 0
  while (i < value.length) {
    const ch = value[i]
    if (isKind(ch) && value[i + 1] === '{') {
      const need = FIELD_COUNT[ch]
      const fields: RichField[] = []
      let j = i + 1
      let ok = true
      for (let k = 0; k < need; k++) {
        if (value[j] !== '{') { ok = false; break }
        const start = j + 1
        const end = value.indexOf('}', start)
        if (end < 0) { ok = false; break }
        fields.push({ start, end, text: value.slice(start, end) })
        j = end + 1
      }
      if (ok) {
        if (i > textStart) tokens.push({ t: 'text', start: textStart, text: value.slice(textStart, i) })
        tokens.push({ t: 'template', kind: ch, start: i, end: j, fields })
        i = j
        textStart = j
        continue
      }
    }
    i++
  }
  if (textStart < value.length) tokens.push({ t: 'text', start: textStart, text: value.slice(textStart) })
  return tokens
}

function fieldText(tok: Extract<RichToken, { t: 'template' }>, i: number): string {
  return tok.fields[i]?.text.trim() ?? ''
}

/** Turn the rich editor markup into an expression understood by the engine. */
export function richToExpression(value: string): { expr: string; error?: string } {
  let out = ''
  for (const tok of scanRich(value)) {
    if (tok.t === 'text') {
      if (/[FMDIG]\{/.test(tok.text)) return { expr: '', error: '模板未填完整' }
      out += tok.text
      continue
    }
    const f = [0, 1, 2].map((i) => fieldText(tok, i))
    const need = FIELD_COUNT[tok.kind]
    if (tok.kind === 'G') {
      if (!f[0]) return { expr: '', error: '模板未填完整' }
      if (f.some((x) => /[{}]/.test(x))) return { expr: '', error: '模板内不支持嵌套' }
      out += `DMS(${f[0]},${f[1] || '0'},${f[2] || '0'})`
      continue
    }
    if (f.slice(0, need).some((x) => !x)) return { expr: '', error: '模板未填完整' }
    if (f.slice(0, need).some((x) => /[{}]/.test(x))) return { expr: '', error: '模板内不支持嵌套' }
    switch (tok.kind) {
      case 'F': out += `(${f[0]})/(${f[1]})`; break
      case 'M': out += `mixed(${f[0]},${f[1]},${f[2]})`; break
      case 'I': out += `Integral(${f[0]},${f[1]},${f[2]})`; break
      case 'D': out += `Diff(${f[0]},${f[1]})`; break
    }
  }
  return { expr: out }
}

/** Human-readable one-line form for history lines. */
export function richToDisplay(value: string): string {
  let out = ''
  for (const tok of scanRich(value)) {
    if (tok.t === 'text') { out += tok.text; continue }
    const f = [0, 1, 2].map((i) => fieldText(tok, i) || '□')
    switch (tok.kind) {
      case 'F': out += `${f[0]}/${f[1]}`; break
      case 'M': out += `${f[0]} ${f[1]}/${f[2]}`; break
      case 'I': out += `∫(${f[0]}, ${f[1]}, ${f[2]})`; break
      case 'D': out += `d/dx(${f[0]})|_{x=${f[1]}}`; break
      case 'G': out += `${f[0]}°${f[1]}′${f[2]}″`; break
    }
  }
  return out
}

export function isInTemplateField(value: string, pos: number): boolean {
  for (const tok of scanRich(value)) {
    if (tok.t === 'template' && tok.fields.some((f) => pos >= f.start && pos <= f.end)) return true
  }
  return false
}

/** Indices that belong to template syntax (marker and braces), never text. */
export function templateSyntaxIndices(value: string): Set<number> {
  const set = new Set<number>()
  for (const tok of scanRich(value)) {
    if (tok.t !== 'template') continue
    set.add(tok.start)
    for (const f of tok.fields) {
      set.add(f.start - 1) // opening brace
      set.add(f.end)       // closing brace
    }
  }
  return set
}

/** Move to the next (or previous) template field when pressing Tab. */
export function nextRichField(value: string, pos: number, reverse = false): number | null {
  for (const tok of scanRich(value)) {
    if (tok.t !== 'template') continue
    for (let k = 0; k < tok.fields.length; k++) {
      const f = tok.fields[k]
      if (pos >= f.start && pos <= f.end) {
        if (!reverse) {
          return k + 1 < tok.fields.length ? tok.fields[k + 1].end : tok.end
        }
        return k > 0 ? tok.fields[k - 1].end : tok.start
      }
    }
  }
  return null
}

/** Move the caret one visible step, skipping template syntax that has no field. */
export function moveRichCursor(value: string, pos: number, delta: -1 | 1): number {
  if (!value) return 0
  const valid = new Set<number>()
  for (const tok of scanRich(value)) {
    if (tok.t === 'text') {
      for (let i = tok.start; i <= tok.start + tok.text.length; i++) valid.add(i)
    } else {
      for (const f of tok.fields) {
        for (let i = f.start; i <= f.end; i++) valid.add(i)
      }
      valid.add(tok.end)
    }
  }
  let p = pos + delta
  while (p >= 0 && p <= value.length) {
    if (valid.has(p)) return p
    p += delta
  }
  return pos
}

export interface RichEdit {
  text: string
  pos: number
}

/**
 * Backspace inside a rich template.
 * - Inside a non-empty field: delete the character before the caret.
 * - At the start of a later field: step back to the end of the previous field.
 * - At the start of the first field (or right after the template): remove the whole template.
 * This keeps the markup well-formed instead of exposing raw braces when fields are empty.
 */
export function richBackspace(value: string, pos: number): RichEdit | null {
  if (pos <= 0) return null
  for (const tok of scanRich(value)) {
    if (tok.t !== 'template') continue
    if (pos === tok.end) {
      return { text: value.slice(0, tok.start) + value.slice(tok.end), pos: tok.start }
    }
    for (let k = 0; k < tok.fields.length; k++) {
      const f = tok.fields[k]
      if (pos > f.start && pos <= f.end) {
        return { text: value.slice(0, pos - 1) + value.slice(pos), pos: pos - 1 }
      }
      if (pos === f.start) {
        if (k > 0) return { text: value, pos: tok.fields[k - 1].end }
        return { text: value.slice(0, tok.start) + value.slice(tok.end), pos: tok.start }
      }
    }
  }
  if (templateSyntaxIndices(value).has(pos - 1)) return null
  return { text: value.slice(0, pos - 1) + value.slice(pos), pos: pos - 1 }
}

export interface CaretProps {
  caretRef: { current: HTMLSpanElement | null }
  setCursor: (pos: number) => void
}

function renderText(text: string, start: number, cursor: number, props: CaretProps, cls = ''): any[] {
  const out: any[] = []
  for (let i = 0; i < text.length; i++) {
    const pos = start + i
    if (pos === cursor) out.push(<span class="caret" key={`caret-${pos}`} ref={props.caretRef} />)
    out.push(
      <span
        class={`ch ${cls}`}
        key={`ch-${pos}`}
        onClick={(e) => {
          e.stopPropagation()
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
          props.setCursor(pos + (e.clientX > r.left + r.width / 2 ? 1 : 0))
        }}
      >
        {text[i]}
      </span>,
    )
  }
  if (start + text.length === cursor) out.push(<span class="caret" key={`caret-${start + text.length}`} ref={props.caretRef} />)
  return out
}

export function RichInput(props: { value: string; cursor: number; caretRef: { current: HTMLSpanElement | null }; setCursor: (pos: number) => void }) {
  const { value, cursor } = props
  const tokens = scanRich(value)
  let caretCovered = false

  const field = (tok: Extract<RichToken, { t: 'template' }>, index: number, cls: string) => {
    const f = tok.fields[index]
    const inside = cursor >= f.start && cursor <= f.end
    if (inside) caretCovered = true
    return (
      <span
        class={`rich-field ${cls}${inside ? ' rich-field-focus' : ''}`}
        key={`field-${tok.start}-${index}`}
        onClick={(e) => {
          e.stopPropagation()
          props.setCursor(f.end)
        }}
      >
        {renderText(f.text, f.start, cursor, props, 'rich-char')}
      </span>
    )
  }

  const template = (tok: Extract<RichToken, { t: 'template' }>) => {
    const key = `tpl-${tok.start}`
    if (tok.kind === 'F') {
      return (
        <span class="rich-frac" key={key}>
          {field(tok, 0, 'rich-frac-top')}
          <span class="rich-frac-bar" />
          {field(tok, 1, 'rich-frac-bottom')}
        </span>
      )
    }
    if (tok.kind === 'M') {
      return (
        <span class="rich-mixed" key={key}>
          {field(tok, 0, 'rich-whole')}
          <span class="rich-frac">
            {field(tok, 1, 'rich-frac-top')}
            <span class="rich-frac-bar" />
            {field(tok, 2, 'rich-frac-bottom')}
          </span>
        </span>
      )
    }
    if (tok.kind === 'I') {
      return (
        <span class="rich-integral" key={key}>
          <span class="rich-int-sign">∫</span>
          <span class="rich-int-limits">
            {field(tok, 2, 'rich-int-limit rich-int-upper')}
            {field(tok, 1, 'rich-int-limit rich-int-lower')}
          </span>
          {field(tok, 0, 'rich-int-integrand')}
          <span class="rich-int-dx">dx</span>
        </span>
      )
    }
    if (tok.kind === 'D') {
      return (
        <span class="rich-deriv" key={key}>
          <span class="rich-deriv-main">
            <span class="rich-deriv-frac">
              <span class="rich-d">d</span>
              <span class="rich-deriv-bar" />
              <span class="rich-dx">dx</span>
            </span>
            <span class="rich-deriv-arg">
              (<span class="rich-deriv-arg-inner">{field(tok, 0, 'rich-deriv-body')}</span>)
            </span>
          </span>
          <span class="rich-eval">
            <span class="rich-eval-bar" />
            <span class="rich-eval-sub">x={field(tok, 1, 'rich-deriv-at')}</span>
          </span>
        </span>
      )
    }
    return (
      <span class="rich-dms" key={key}>
        {field(tok, 0, 'rich-dms-field')}<span class="rich-dms-unit">°</span>
        {field(tok, 1, 'rich-dms-field')}<span class="rich-dms-unit">′</span>
        {field(tok, 2, 'rich-dms-field')}<span class="rich-dms-unit">″</span>
      </span>
    )
  }

  const parts: any[] = []
  for (const tok of tokens) {
    if (tok.t === 'text') {
      if (cursor >= tok.start && cursor <= tok.start + tok.text.length) caretCovered = true
      parts.push(...renderText(tok.text, tok.start, cursor, props))
    } else {
      parts.push(template(tok))
    }
  }
  const showTailCaret = !caretCovered && cursor >= value.length
  return (
    <span class="input-line rich-line">
      {parts}
      {showTailCaret ? <span class="caret" ref={props.caretRef} /> : null}
    </span>
  )
}
