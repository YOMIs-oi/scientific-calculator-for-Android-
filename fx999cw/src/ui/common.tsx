import { useMemo } from 'preact/hooks'
import katex from 'katex'

export function MathBlock({ latex, className }: { latex: string; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, { throwOnError: false, displayMode: false, strict: false, trust: false })
    } catch {
      return ''
    }
  }, [latex])
  if (!html) return <span class={className}>{latex}</span>
  return <span class={className} dangerouslySetInnerHTML={{ __html: html }} />
}

export function Field(props: {
  label: string
  value: string
  onInput: (v: string) => void
  placeholder?: string
  type?: string
  inputMode?: 'text' | 'decimal' | 'numeric'
  invalid?: boolean
}) {
  return (
    <div class="field">
      <label>{props.label}</label>
      <input
        value={props.value}
        placeholder={props.placeholder}
        type={props.type ?? 'text'}
        inputMode={props.inputMode}
        class={props.invalid ? 'invalid' : ''}
        onInput={(e) => props.onInput((e.target as HTMLInputElement).value)}
      />
    </div>
  )
}

export function Seg<T extends string>(props: {
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (v: T) => void
}) {
  return (
    <div class="seg">
      {props.options.map((o) => (
        <button key={o.value} class={props.value === o.value ? 'on' : ''} onClick={() => props.onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function KV({ k, v, cls }: { k: string; v: string; cls?: string }) {
  return (
    <>
      <div class="k">{k}</div>
      <div class={`v ${cls ?? ''}`}>{v}</div>
    </>
  )
}

export function Panel({ title, children }: { title?: string; children: any }) {
  return (
    <div>
      {title ? <div class="panel-title">{title}</div> : null}
      {children}
    </div>
  )
}

export function ErrorLine({ text }: { text: string | null }) {
  if (!text) return null
  return <div class="kv"><div class="k">错误</div><div class="v bad">{text}</div></div>
}
