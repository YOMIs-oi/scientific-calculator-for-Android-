import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Calculator, Settings, Formatted, Value, CONSTANTS, UNIT_CONVERSIONS, VAR_NAMES, MAT_NAMES, VCT_NAMES } from '../engine/index.js'
import { Keypad, KeyDef } from './Keypad.js'
import { RichInput, isInTemplateField, richToDisplay, richToExpression, richBackspace, moveRichCursor, nextRichField } from './rich.js'
import { MathBlock } from './common.js'

interface Props {
  calc: Calculator
  settings: Settings
  applySettings: (s: Partial<Settings>) => void
  onHome: () => void
  toast: (msg: string) => void
  persist?: () => void
  setBackHandler?: (fn: (() => boolean) | null) => void
  complexMode?: boolean
}

type Sheet = null | 'vars' | 'catalog' | 'format' | 'func'

const CATALOG_FUNCS: Array<{ group: string; items: Array<[string, string]> }> = [
  {
    group: '反三角函数',
    items: [
      ['sin⁻¹(', 'sin⁻¹'], ['cos⁻¹(', 'cos⁻¹'], ['tan⁻¹(', 'tan⁻¹'],
      ['sinh⁻¹(', 'sinh⁻¹'], ['cosh⁻¹(', 'cosh⁻¹'], ['tanh⁻¹(', 'tanh⁻¹'],
    ],
  },
  {
    group: '三角函数与双曲函数',
    items: [
      ['sin(', 'sin'], ['cos(', 'cos'], ['tan(', 'tan'],
      ['sinh(', 'sinh'], ['cosh(', 'cosh'], ['tanh(', 'tanh'],
    ],
  },
  {
    group: '对数与指数',
    items: [['log(', 'log'], ['ln(', 'ln'], ['e^(', 'eˣ'], ['10^(', '10ˣ'], ['log(', 'logₐb（两参数）']],
  },
  {
    group: '幂与根',
    items: [['^', 'xʸ'], ['²', 'x²'], ['³', 'x³'], ['⁻¹', 'x⁻¹'], ['√(', '√'], ['∛(', '∛'], ['root(', 'ˣ√']],
  },
  {
    group: '函数分析',
    items: [['∫(', '积分'], ['Σ(', '求和'], ['Π(', '求积'], ['d/dx(', '求导'], ['Abs(', '绝对值']],
  },
  {
    group: '概率',
    items: [['!', '阶乘'], ['nPr(', 'nPr'], ['nCr(', 'nCr'], ['Ran#', '随机数'], ['RanInt#(', '随机整数'], ['%', '百分号']],
  },
  {
    group: '数值计算',
    items: [['GCD(', '最大公约数'], ['LCM(', '最小公倍数'], ['MOD(', '余数'], ['Int(', '取整'], ['Frac(', '小数部分'], ['Round(', '四舍五入'], ['Floor(', '向下取整'], ['Ceil(', '向上取整'], ['Sign(', '符号']],
  },
  {
    group: '复数与坐标',
    items: [['i', '虚数单位'], ['∠', '极坐标'], ['Conjg(', '共轭'], ['Arg(', '辐角'], ['ReP(', '实部'], ['ImP(', '虚部'], ['Pol(', '直角→极坐标'], ['Rec(', '极坐标→直角'], ['DMS(', '度分秒'], ['°', '度'], ['′', '分'], ['″', '秒']],
  },
  {
    group: '矩阵与向量',
    items: [['det(', '行列式'], ['Trn(', '转置'], ['Identity(', '单位矩阵'], ['Dot(', '点积'], ['Cross(', '叉积'], ['UnitV(', '单位向量'], ['Angle(', '夹角']],
  },
]

/** FUNC 键的快捷面板：只放计算应用最常用的入口，完整命令仍在 CATALOG。 */
const FUNC_QUICK: Array<{ group: string; items: Array<[string, string]> }> = [
  {
    group: '反三角函数',
    items: [
      ['sin⁻¹(', 'sin⁻¹'], ['cos⁻¹(', 'cos⁻¹'], ['tan⁻¹(', 'tan⁻¹'],
      ['sinh⁻¹(', 'sinh⁻¹'], ['cosh⁻¹(', 'cosh⁻¹'], ['tanh⁻¹(', 'tanh⁻¹'],
    ],
  },
  {
    group: '函数分析',
    items: [['∫(', '积分'], ['Σ(', '求和'], ['Π(', '求积'], ['d/dx(', '求导'], ['Abs(', '绝对值'], ['Solve(', '求解']],
  },
  {
    group: '数值与概率',
    items: [['log(', 'log'], ['ln(', 'ln'], ['√(', '平方根'], ['∛(', '立方根'], ['nPr(', 'nPr'], ['nCr(', 'nCr'], ['GCD(', 'GCD'], ['LCM(', 'LCM'], ['MOD(', 'MOD']],
  },
  {
    group: '复数与坐标',
    items: [['i', 'i'], ['∠', '∠'], ['Conjg(', '共轭'], ['Arg(', '辐角'], ['ReP(', '实部'], ['ImP(', '虚部'], ['Pol(', 'Pol'], ['Rec(', 'Rec']],
  },
  {
    group: '矩阵与向量',
    items: [['det(', 'det'], ['Trn(', '转置'], ['Identity(', '单位阵'], ['Dot(', '点积'], ['Cross(', '叉积'], ['UnitV(', '单位向量']],
  },
]

export function CalcApp(props: Props) {
  const { calc, settings, applySettings, toast } = props
  const [input, setInput] = useState('')
  const [cursor, setCursor] = useState(0)
  const [result, setResult] = useState<Formatted | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [histIdx, setHistIdx] = useState<number | null>(null)
  const [special, setSpecial] = useState<string | null>(null)
  const [shift, setShift] = useState(false)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [sd, setSd] = useState(false)
  const [dms, setDms] = useState(false)
  const [catalogTab, setCatalogTab] = useState<'func' | 'const' | 'unit' | 'var'>('func')
  const [varValue, setVarValue] = useState('')
  const [varTarget, setVarTarget] = useState('A')
  const wrapRef = useRef<HTMLDivElement>(null)
  const caretRef = useRef<HTMLSpanElement>(null)
  // refs keep the editor consistent when several key events arrive between renders
  const inputRef = useRef('')
  const cursorRef = useRef(0)
  const resultRef = useRef<Formatted | null>(null)
  const errorRef = useRef<string | null>(null)
  const histIdxRef = useRef<number | null>(null)
  const historyModeRef = useRef(false)
  const draftRef = useRef<{
    input: string
    cursor: number
    result: Formatted | null
    error: string | null
    lastValue: Value | null
  } | null>(null)

  const sheetRef = useRef<Sheet>(null)
  sheetRef.current = sheet

  useEffect(() => {
    props.setBackHandler?.(() => {
      if (sheetRef.current !== null) {
        setSheet(null)
        return true
      }
      return false
    })
    return () => { props.setBackHandler?.(null) }
  }, [])

  const prevHistoryEntry = result
    ? (calc.history.length >= 2 ? calc.history[calc.history.length - 2] : null)
    : (calc.history.length >= 1 ? calc.history[calc.history.length - 1] : null)

  const setEd = (text: string, pos: number) => {
    inputRef.current = text
    cursorRef.current = pos
    setInput(text)
    setCursor(pos)
  }

  const resetResult = () => {
    resultRef.current = null
    errorRef.current = null
    setResult(null)
    setError(null)
    setSpecial(null)
  }

  const leaveHistory = () => {
    histIdxRef.current = null
    historyModeRef.current = false
    setHistIdx(null)
    draftRef.current = null
  }

  const showHistory = (idx: number) => {
    const entry = calc.history[idx]
    if (!entry) return
    setEd(entry.input, entry.input.length)
    const preview: Formatted = { text: entry.text, latex: entry.latex, kind: entry.value?.k ?? 'num' }
    resultRef.current = preview
    errorRef.current = null
    setResult(preview)
    setError(null)
    setSpecial(null)
    setSd(false)
    setDms(false)
    histIdxRef.current = idx
    historyModeRef.current = true
    setHistIdx(idx)
    calc.lastValue = entry.value ?? null
  }

  const navigateHistory = (dir: -1 | 1) => {
    const entries = calc.history
    if (!entries.length) {
      toast('还没有计算记录')
      return
    }
    if (dir === -1) {
      let idx = histIdxRef.current
      if (idx === null) {
        draftRef.current = {
          input: inputRef.current,
          cursor: cursorRef.current,
          result: resultRef.current,
          error: errorRef.current,
          lastValue: calc.lastValue,
        }
        idx = entries.length - 1
      } else if (idx > 0) {
        idx -= 1
      } else {
        toast('已经是最早一条记录')
        return
      }
      showHistory(idx)
      return
    }
    const idx = histIdxRef.current
    if (idx === null) {
      toast('已经在最新位置')
      return
    }
    if (idx < entries.length - 1) {
      showHistory(idx + 1)
      return
    }
    const draft = draftRef.current
    histIdxRef.current = null
    historyModeRef.current = false
    setHistIdx(null)
    setEd(draft?.input ?? '', draft?.cursor ?? 0)
    resultRef.current = draft?.result ?? null
    errorRef.current = draft?.error ?? null
    setResult(draft?.result ?? null)
    setError(draft?.error ?? null)
    setSpecial(null)
    calc.lastValue = draft?.lastValue ?? null
    draftRef.current = null
  }

  const insertText = (text: string, back = 0, replaceAll = false) => {
    let base = inputRef.current
    let at = cursorRef.current
    if (replaceAll) {
      base = ''
      at = 0
      leaveHistory()
      resetResult()
      setSd(false)
      setDms(false)
      calc.lastValue = null
    } else if (historyModeRef.current) {
      // 从历史结果继续编辑：保留算式，只清掉历史结果预览
      historyModeRef.current = false
      histIdxRef.current = null
      setHistIdx(null)
      draftRef.current = null
      resetResult()
      setSd(false)
      setDms(false)
      calc.lastValue = null
    } else if (resultRef.current || errorRef.current) {
      const isOp = /^[+\-−×÷^²³!%∠]|^(⁻¹|ˣ√|nPr|nCr)/.test(text)
      if (isOp && resultRef.current) {
        base = 'Ans'
        at = 3
      } else {
        base = ''
        at = 0
      }
      resetResult()
      setSd(false)
      setDms(false)
      calc.lastValue = null
    }
    if (text.includes('{') && isInTemplateField(base, at)) {
      toast('模板内暂不支持嵌套')
      return
    }
    const next = base.slice(0, at) + text + base.slice(at)
    const open = text.indexOf('{')
    const nextCursor = open >= 0 ? at + open + 1 : at + text.length - back
    setEd(next, nextCursor)
  }

  const evaluate = () => {
    const raw = inputRef.current
    if (!raw.trim()) return
    leaveHistory()
    const built = richToExpression(raw)
    if (built.error) {
      errorRef.current = built.error
      resultRef.current = null
      setError(built.error)
      setResult(null)
      setSpecial(null)
      return
    }
    let depth = 0
    for (const ch of built.expr) {
      if (ch === '(') depth++
      else if (ch === ')') depth = Math.max(0, depth - 1)
    }
    const src = built.expr + ')'.repeat(depth)
    const r = calc.eval(src)
    if (r.error) {
      errorRef.current = r.error
      resultRef.current = null
      setError(r.error)
      setResult(null)
      setSpecial(null)
    } else {
      const last = calc.history[calc.history.length - 1]
      if (last) last.input = raw
      resultRef.current = r.fmt
      errorRef.current = null
      setResult(r.fmt)
      setError(null)
      setSpecial(null)
      setSd(false)
      setDms(false)
      props.persist?.()
    }
  }

  const reformat = (nextSd = sd, nextDms = dms) => {
    if (!calc.lastValue) return
    const f = calc.formatCurrent({ forceDecimal: nextSd, dms: nextDms })
    if (f) {
      resultRef.current = f
      setResult(f)
    }
  }

  const backspace = () => {
    if (historyModeRef.current) {
      historyModeRef.current = false
      histIdxRef.current = null
      setHistIdx(null)
      draftRef.current = null
      resetResult()
      calc.lastValue = null
    } else if (resultRef.current || errorRef.current) {
      setEd('', 0)
      resetResult()
      calc.lastValue = null
      return
    }
    const result = richBackspace(inputRef.current, cursorRef.current)
    if (!result) return
    setEd(result.text, result.pos)
  }

  const clearAll = () => {
    setEd('', 0)
    resetResult()
    leaveHistory()
    calc.lastValue = null
  }

  const moveCursor = (delta: number) => {
    setEd(inputRef.current, moveRichCursor(inputRef.current, cursorRef.current, delta > 0 ? 1 : -1))
  }

  const handleKey = (key: KeyDef) => {
    if (key.action === 'shift') { setShift(!shift); return }
    if (key.action === 'home') { props.onHome(); return }

    const useShift = shift
    if (useShift && key.shiftInsert !== undefined) {
      setShift(false)
      insertText(key.shiftInsert)
      return
    }
    if (useShift && key.shiftAction) {
      setShift(false)
      if (key.shiftAction === 'insert') { toast('手机版始终是插入模式'); return }
      if (key.shiftAction === 'replay') { navigateHistory(-1); return }
      return
    }

    if (key.action === 'eval') { setShift(false); evaluate(); return }
    if (key.action === 'del') { setShift(false); backspace(); return }
    if (key.action === 'ac') { setShift(false); clearAll(); return }
    if (key.action === 'left') { moveCursor(-1); return }
    if (key.action === 'right') { moveCursor(1); return }
    if (key.action === 'up') { navigateHistory(-1); return }
    if (key.action === 'down') { navigateHistory(1); return }
    if (key.action === 'vars') { setShift(false); setSheet('vars'); return }
    if (key.action === 'func') { setShift(false); setSheet('func'); return }
    if (key.action === 'catalog') { setShift(false); setCatalogTab('func'); setSheet('catalog'); return }
    if (key.action === 'tools') { setShift(false); setSheet('format'); return }
    if (key.action === 'sd') {
      setShift(false)
      if (!calc.lastValue) { toast('先按 = 得到结果'); return }
      const next = !sd
      setSd(next)
      const f = calc.formatCurrent({ forceDecimal: next, dms })
      if (f) { resultRef.current = f; setResult(f) }
      return
    }
    insertText(key.insert ?? key.main)
    setShift(false)
  }

  useEffect(() => {
    if (caretRef.current && wrapRef.current) {
      const el = wrapRef.current
      const caret = caretRef.current
      el.scrollLeft = Math.max(0, caret.offsetLeft - el.clientWidth + 40)
    }
  }, [input, cursor])

  useEffect(() => {
    if (!calc.lastValue) return
    const f = calc.formatCurrent({ forceDecimal: sd, dms })
    if (f) { resultRef.current = f; setResult(f) }
  }, [settings.angle, settings.display, settings.digits, settings.io, settings.fraction, settings.eng, settings.complexFormat, settings.decimalPoint, settings.digitSeparator])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.key === 'Tab') {
        const nextPos = nextRichField(inputRef.current, cursorRef.current, e.shiftKey)
        if (nextPos !== null) {
          e.preventDefault()
          setEd(inputRef.current, nextPos)
        }
        return
      }
      if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); evaluate(); return }
      if (e.key === 'Backspace') { e.preventDefault(); backspace(); return }
      if (e.key === 'Delete') { e.preventDefault(); clearAll(); return }
      if (e.key === 'ArrowLeft') { moveCursor(-1); return }
      if (e.key === 'ArrowRight') { moveCursor(1); return }
      if (e.key === 'ArrowUp') { e.preventDefault(); navigateHistory(-1); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); navigateHistory(1); return }
      if (e.key === 'Escape') {
        if (sheetRef.current) setSheet(null)
        else clearAll()
        return
      }
      if (e.key === '^') { insertText('^'); return }
      if (e.key === '*') { insertText('×'); return }
      if (e.key === '/') { insertText('÷'); return }
      if (/^[A-Za-z√∛πθ]$/.test(e.key)) { insertText(e.key); return }
      if (/^[0-9.+\-()%!,:<>|]$/.test(e.key)) insertText(e.key === '-' ? '−' : e.key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [input, cursor, result, error, sd, dms])

  const status = (
    <div class="lcd-status">
      <span class={shift ? 'badge on' : 'badge'}>S</span>
      <span class="spacer" />
      <span>{settings.angle === 'Deg' ? 'D' : settings.angle === 'Rad' ? 'R' : 'G'}</span>
      <span>{settings.display === 'Norm1' ? 'Norm1' : settings.display === 'Norm2' ? 'Norm2' : settings.display === 'Fix' ? `Fix${settings.digits}` : `Sci${settings.digits}`}</span>
      {settings.complex ? <span>a+bi</span> : null}
      {settings.eng ? <span>ENG</span> : null}
    </div>
  )

  const catalogList = useMemo(() => {
    if (catalogTab === 'const') {
      return CONSTANTS.map((c) => ({
        key: c.id,
        label: c.symbol,
        desc: `${c.name} · ${c.value}`,
        insert: `@${c.id}`,
        replaceAll: false,
      }))
    }
    if (catalogTab === 'unit') {
      const rawExpr = !resultRef.current ? richToExpression(input).expr.trim() : ''
      return UNIT_CONVERSIONS.map((u) => ({
        key: u.label,
        label: u.label,
        desc: `${u.category} · ${u.from} → ${u.to}`,
        insert: `Conv(${rawExpr || 'Ans'},${u.from},${u.to})`,
        replaceAll: Boolean(rawExpr),
      }))
    }
    return []
  }, [catalogTab, input, result])

  return (
    <div class="app-page">
      <div class="lcd calc-screen">
        {status}
        {shift ? <div class="shift-hint">SHIFT：查看键帽左上角的副功能</div> : null}
        <div class="lcd-history">
          {histIdx !== null && calc.history[histIdx]
            ? `历史 ${histIdx + 1}/${calc.history.length}：${richToDisplay(calc.history[histIdx].input)}`
            : prevHistoryEntry
              ? `${richToDisplay(prevHistoryEntry.input)} = ${prevHistoryEntry.text}`
              : ''}
        </div>
        <div
          class="input-wrap"
          ref={wrapRef}
          title="点击算式中的任意位置可移动光标"
          onClick={(e) => {
            const t = e.target as HTMLElement
            if (t === e.currentTarget || t.classList.contains('input-line')) {
              setEd(inputRef.current, inputRef.current.length)
            }
          }}
        >
          <RichInput
            value={input}
            cursor={cursor}
            caretRef={caretRef}
            setCursor={(pos) => setEd(inputRef.current, pos)}
          />
        </div>
        <div class="result-wrap">
          {error ? (
            <div class="result-error">{error}</div>
          ) : special ? (
            <div class="result-text">{special}</div>
          ) : result ? (
            <>
              <div class={`result-math ${result.kind === 'mat' || result.kind === 'vec' ? 'matrix-view' : ''}`}>
                <MathBlock latex={result.latex} />
              </div>
              <div class="result-meta">
                {result.approx ? <span>≈ 近似值</span> : null}
                {result.fraction ? <span>S⇔D 可切换分数/小数</span> : null}
              </div>
            </>
          ) : (
            <div class="result-meta">输入表达式后按 =</div>
          )}
        </div>
        <div class="history-nav" aria-label="计算历史">
          <button
            type="button"
            class="hist-btn"
            data-hist="prev"
            title="上一个计算（更早）"
            disabled={!calc.history.length || (histIdx !== null && histIdx <= 0)}
            onClick={() => navigateHistory(-1)}
          >▲</button>
          <span class="hist-count">{histIdx !== null ? `${histIdx + 1}/${calc.history.length}` : calc.history.length}</span>
          <button
            type="button"
            class="hist-btn"
            data-hist="next"
            title="下一个计算（更新）"
            disabled={histIdx === null}
            onClick={() => navigateHistory(1)}
          >▼</button>
        </div>
      </div>

      {props.complexMode ? (
        <div class="chips" style="margin-top:6px">
          {[
            ['i', 'i'],
            ['∠', '∠'],
            ['Conjg(', '共轭'],
            ['Arg(', '辐角'],
            ['Abs(', '模'],
            ['ReP(', '实部'],
            ['ImP(', '虚部'],
          ].map(([text, label]) => (
            <button class="chip" key={label} onClick={() => insertText(text)}>{label}</button>
          ))}
        </div>
      ) : null}

      <Keypad shift={shift} onKey={handleKey} />

      {sheet === 'format' ? (
        <div class="sheet-backdrop" onClick={() => setSheet(null)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <div class="sheet-head">
              <h3>格式菜单</h3>
              <button class="btn ghost small" onClick={() => setSheet(null)}>关闭</button>
            </div>
            <div class="sheet-body">
              <div class="seg">
                <button class={!sd ? 'on' : ''} onClick={() => { setSd(false); reformat(false, dms) }}>标准（分数）</button>
                <button class={sd ? 'on' : ''} onClick={() => { setSd(true); reformat(true, dms) }}>小数</button>
              </div>
              <div class="seg">
                <button class={settings.fraction === 'improper' ? 'on' : ''} onClick={() => { applySettings({ fraction: 'improper' }); }}>假分数</button>
                <button class={settings.fraction === 'mixed' ? 'on' : ''} onClick={() => { applySettings({ fraction: 'mixed' }); }}>带分数</button>
              </div>
              <div class="seg">
                <button class={settings.eng ? 'on' : ''} onClick={() => { applySettings({ eng: !settings.eng }); toast(settings.eng ? '工程符号关闭' : '工程符号开启') }}>工程符号 {settings.eng ? '开' : '关'}</button>
                <button class={dms ? 'on' : ''} onClick={() => { const v = !dms; setDms(v); const f = calc.formatCurrent({ forceDecimal: sd, dms: v }); if (f) { resultRef.current = f; setResult(f) } }}>六十进制</button>
              </div>
              <div class="seg">
                <button onClick={() => {
                  const p = calc.primeFactors()
                  if (p) { resetResult(); setSpecial(p) } else toast('当前结果不支持质因数分解')
                }}>质因数分解</button>
                <button onClick={() => { applySettings({ complexFormat: settings.complexFormat === 'rect' ? 'polar' : 'rect' }); toast(settings.complexFormat === 'rect' ? '已切换为 r∠θ' : '已切换为 a+bi') }}>复数：{settings.complexFormat === 'rect' ? 'a+bi' : 'r∠θ'}</button>
              </div>
              <div class="note">「转换」键可在分数与小数之间切换；工具菜单同时影响后续结果。</div>
            </div>
          </div>
        </div>
      ) : null}

      {sheet === 'vars' ? (
        <div class="sheet-backdrop" onClick={() => setSheet(null)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <div class="sheet-head">
              <h3>变量存储器</h3>
              <button class="btn ghost small" onClick={() => setSheet(null)}>关闭</button>
            </div>
            <div class="sheet-body">
              <div class="vars-grid">
                {VAR_NAMES.map((v) => (
                  <button key={v} onClick={() => { insertText(v); setSheet(null) }}>
                    {v}
                    <span>{calc.ctx.vars[v]?.re.toSignificantDigits(8).toString() ?? '0'}</span>
                  </button>
                ))}
              </div>
              <div class="panel-title">矩阵 / 向量</div>
              <div class="vars-grid">
                {[...MAT_NAMES, ...VCT_NAMES].map((v) => {
                  const m = calc.ctx.matrices[v]
                  const vec = calc.ctx.vectors[v]
                  const desc = m ? `${m.length}×${m[0]?.length ?? 0}` : vec ? `${vec.length} 维` : '无'
                  return (
                    <button key={v} onClick={() => { insertText(v); setSheet(null) }}>
                      {v}
                      <span>{desc}</span>
                    </button>
                  )
                })}
              </div>
              <div class="panel-title">存入变量</div>
              <div class="row">
                <select class="grow" value={varTarget} onChange={(e) => setVarTarget((e.target as HTMLSelectElement).value)}
                  style="background:#0f1318;border:1px solid #313a46;border-radius:6px;padding:6px">
                  {VAR_NAMES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <input
                  value={varValue}
                  placeholder="数值/表达式"
                  onInput={(e) => setVarValue((e.target as HTMLInputElement).value)}
                  style="flex:2;background:#0f1318;border:1px solid #313a46;border-radius:6px;padding:6px;color:#eaf0f7"
                />
                <button class="btn" onClick={() => {
                  try {
                    const r = calc.eval(varValue)
                    if (r.error || r.value.k !== 'num') throw new Error(r.error ?? '需要数值')
                    calc.ctx.vars[varTarget] = r.value.n
                    props.persist?.()
                    toast(`${varTarget} 已存入`)
                    setVarValue('')
                  } catch (e) {
                    toast(e instanceof Error ? e.message : '存入失败')
                  }
                }}>存入</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {sheet === 'func' ? (
        <div class="sheet-backdrop" onClick={() => setSheet(null)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <div class="sheet-head">
              <h3>函数菜单</h3>
              <button class="btn ghost small" onClick={() => setSheet(null)}>关闭</button>
            </div>
            <div class="catalog-tabs">
              <button onClick={() => { setCatalogTab('func'); setSheet('catalog') }}>完整目录</button>
              <button onClick={() => { setCatalogTab('const'); setSheet('catalog') }}>科学常数</button>
              <button onClick={() => { setCatalogTab('unit'); setSheet('catalog') }}>单位换算</button>
              <button onClick={() => { setCatalogTab('var'); setSheet('catalog') }}>变量</button>
            </div>
            <div class="sheet-body">
              {FUNC_QUICK.map((g) => (
                <div key={g.group}>
                  <div class="panel-title">{g.group}</div>
                  <div class="func-grid">
                    {g.items.map(([insert, label]) => (
                      <button
                        class="func-btn"
                        key={label}
                        onClick={() => { insertText(insert); setSheet(null) }}
                      >
                        <b>{label}</b>
                        <span>{insert}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div class="note">反三角也可直接按 SHIFT + sin / cos / tan 输入。完整命令、常数、单位换算和变量在「目录」里。</div>
            </div>
          </div>
        </div>
      ) : null}

      {sheet === 'catalog' ? (
        <div class="sheet-backdrop" onClick={() => setSheet(null)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <div class="sheet-head">
              <h3>目录</h3>
              <button class="btn ghost small" onClick={() => setSheet(null)}>关闭</button>
            </div>
            <div class="catalog-tabs">
              {([['func', '函数'], ['const', '科学常数'], ['unit', '单位换算'], ['var', '变量']] as const).map(([v, label]) => (
                <button key={v} class={catalogTab === v ? 'on' : ''} onClick={() => setCatalogTab(v)}>{label}</button>
              ))}
            </div>
            <div class="sheet-body">
              {catalogTab === 'func' ? (
                CATALOG_FUNCS.map((g) => (
                  <div key={g.group}>
                    <div class="panel-title">{g.group}</div>
                    <div class="catalog-list">
                      {g.items.map(([insert, label]) => (
                        <button class="catalog-item" key={label} onClick={() => { insertText(insert); setSheet(null) }}>
                          <span class="sym">{label}</span>
                          <span class="desc mono">{insert}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              ) : catalogTab === 'var' ? (
                <>
                  <div class="vars-grid">
                    {VAR_NAMES.map((v) => (
                      <button key={v} onClick={() => { insertText(v); setSheet(null) }}>{v}<span>变量</span></button>
                    ))}
                  </div>
                  <div class="vars-grid">
                    {[...MAT_NAMES, ...VCT_NAMES].map((v) => (
                      <button key={v} onClick={() => { insertText(v); setSheet(null) }}>{v}<span>矩阵/向量</span></button>
                    ))}
                  </div>
                </>
              ) : (
                <div class="catalog-list">
                  {catalogList.map((item) => (
                    <button class="catalog-item" key={item.key} onClick={() => { insertText(item.insert, 0, item.replaceAll); setSheet(null) }}>
                      <span class="sym">{item.label}</span>
                      <span class="desc">{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}
              {catalogTab === 'unit' ? <div class="note">选择换算后插入 Conv(…)：把当前输入（或 Ans）换算到目标单位，再按 = 计算。</div> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
