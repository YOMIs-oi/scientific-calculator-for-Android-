export type KeyAction =
  | 'shift' | 'eval' | 'del' | 'ac' | 'left' | 'right' | 'up' | 'down'
  | 'home' | 'vars' | 'func' | 'catalog' | 'tools' | 'sd' | 'insert' | 'replay'

export type KeyShape =
  | 'frac' | 'mixed' | 'sqrt' | 'power' | 'square' | 'log' | 'del'
  | 'var' | 'fx' | 'book' | 'dots' | 'shift' | 'int' | 'deriv' | 'convert'
  | 'times10' | 'x'

export interface KeyDef {
  main: string
  id?: string
  insert?: string
  shift?: string
  shiftInsert?: string
  shiftAction?: KeyAction
  action?: KeyAction
  shape?: KeyShape
  shiftShape?: KeyShape
  cls?: string
  shiftClass?: string
  wide?: boolean
}

/**
 * 按 fx-991CN CW II 实物重排的手机键盘。
 * 上面 3 行 6 列（SHIFT 两列宽），下面 4 行 5 列数字区。
 */
export const FUNC_ROWS: KeyDef[][] = [
  [
    { main: 'SHIFT', action: 'shift', shape: 'shift', cls: 'shift', wide: true },
    { main: '变量', action: 'vars', shape: 'var', cls: 'fn util' },
    { main: '函数', action: 'func', shape: 'fx', cls: 'fn util' },
    { main: '目录', action: 'catalog', shape: 'book', cls: 'fn util' },
    { main: '工具', action: 'tools', shape: 'dots', cls: 'fn util' },
  ],
  [
    { main: 'x', insert: 'x', shape: 'x', shift: '°′″', shiftInsert: 'G{}{}{}', shiftClass: 'sub-x' },
    { main: '分数', insert: 'F{}{}', shape: 'frac', shiftShape: 'mixed', shiftInsert: 'M{}{}{}' },
    { main: '√', insert: '√(', shape: 'sqrt', shift: '∛', shiftInsert: '∛(', shiftClass: 'sub-root' },
    { main: 'x^', insert: '^', shape: 'power', shift: 'ˣ√', shiftInsert: 'root(', shiftClass: 'sub-pow' },
    { main: 'x²', insert: '²', shape: 'square', shift: 'x⁻¹', shiftInsert: '⁻¹' },
    { main: 'log', insert: 'log(', shape: 'log', shift: 'ln', shiftInsert: 'ln(' },
  ],
  [
    { main: '(−)', insert: '−', shift: 'e', shiftInsert: 'e' },
    { main: 'sin', insert: 'sin(', shift: 'sin⁻¹', shiftInsert: 'sin⁻¹(' },
    { main: 'cos', insert: 'cos(', shift: 'cos⁻¹', shiftInsert: 'cos⁻¹(' },
    { main: 'tan', insert: 'tan(', shift: 'tan⁻¹', shiftInsert: 'tan⁻¹(' },
    { main: '(', insert: '(' },
    { main: ')', insert: ')', shift: ',', shiftInsert: ',', shiftClass: 'sub-comma' },
  ],
]

export const NUM_ROWS: KeyDef[][] = [
  [
    { main: '7', insert: '7', shift: 'π', shiftInsert: 'π', cls: 'num', shiftClass: 'num-sub' },
    { main: '8', insert: '8', shift: '∠', shiftInsert: '∠', cls: 'num', shiftClass: 'num-sub' },
    { main: '9', insert: '9', shift: 'i', shiftInsert: 'i', cls: 'num', shiftClass: 'num-sub' },
    { main: 'DEL', action: 'del', shape: 'del', shift: '插入', shiftAction: 'insert', cls: 'del', shiftClass: 'sub-insert' },
    { main: 'AC', action: 'ac', cls: 'ac' },
  ],
  [
    { main: '4', insert: '4', shift: 'A', shiftInsert: 'A', cls: 'num', shiftClass: 'num-sub' },
    { main: '5', insert: '5', shift: 'B', shiftInsert: 'B', cls: 'num', shiftClass: 'num-sub' },
    { main: '6', insert: '6', shift: 'C', shiftInsert: 'C', cls: 'num', shiftClass: 'num-sub' },
    { main: '×', insert: '×', cls: 'op', shiftShape: 'int', shiftInsert: 'I{}{}{}' },
    { main: '÷', insert: '÷', cls: 'op', shiftShape: 'deriv', shiftInsert: 'D{}{}' },
  ],
  [
    { main: '1', insert: '1', shift: 'D', shiftInsert: 'D', cls: 'num', shiftClass: 'num-sub' },
    { main: '2', insert: '2', shift: 'E', shiftInsert: 'E', cls: 'num', shiftClass: 'num-sub' },
    { main: '3', insert: '3', shift: 'F', shiftInsert: 'F', cls: 'num', shiftClass: 'num-sub' },
    { main: '+', insert: '+', cls: 'op', shift: 'nPr', shiftInsert: 'nPr(' },
    { main: '−', insert: '−', cls: 'op', shift: 'nCr', shiftInsert: 'nCr(' },
  ],
  [
    { main: '0', insert: '0', shift: 'x', shiftInsert: 'x', cls: 'num', shiftClass: 'num-sub' },
    { main: '.', insert: '.', shift: 'y', shiftInsert: 'y', cls: 'num', shiftClass: 'num-sub' },
    { main: '×10ˣ', insert: '×10^(', shape: 'times10', shift: 'z', shiftInsert: 'z', cls: 'fn', shiftClass: 'num-sub' },
    { main: '转换', action: 'sd', shape: 'convert', shift: '↻', shiftAction: 'replay', cls: 'convert' },
    { main: 'EXE', id: '=', action: 'eval', shift: 'Ans', shiftInsert: 'Ans', cls: 'eq' },
  ],
]

export const KEY_ROWS: KeyDef[][] = [...FUNC_ROWS, ...NUM_ROWS]

function SvgBook() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M12 7v14" fill="none" stroke="currentColor" stroke-width="1.8" />
    </svg>
  )
}

function SvgDel() {
  return (
    <svg viewBox="0 0 30 24" aria-label="DEL">
      <path d="M10 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H10L2 12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M13 8l7 8m0-8l-7 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  )
}

function SvgConvert() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12a7 7 0 0 1 11-5.7M19 12a7 7 0 0 1-11 5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M16 2.8v3.8h-3.8M8 21.2v-3.8h3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    </svg>
  )
}

function FractionShape(props: { mixed?: boolean }) {
  return (
    <span class={`glyph-frac-wrap${props.mixed ? ' glyph-mixed' : ''}`}>
      {props.mixed ? <span class="gf-whole" /> : null}
      <span class="glyph-frac">
        <span class="gf-num" />
        <span class="gf-line" />
        <span class="gf-den" />
      </span>
    </span>
  )
}

function SqrtShape() {
  return <span class="glyph-sqrt">√<span class="gf-fill" /></span>
}

function SquareShape(props: { power?: boolean }) {
  return (
    <span class="glyph-square">
      <span class="gs-base" />
      <sup>{props.power ? <span class="gf-hollow" /> : '2'}</sup>
    </span>
  )
}

export function Glyph(props: { shape?: KeyShape; main: string; shift?: boolean }) {
  switch (props.shape) {
    case 'x': return <span class="glyph-x">x</span>
    case 'frac': return <FractionShape />
    case 'mixed': return <FractionShape mixed />
    case 'sqrt': return <SqrtShape />
    case 'power': return <SquareShape power />
    case 'square': return <SquareShape />
    case 'log': return <span class="glyph-log">log<sub><span class="gf-fill gf-sub" /></sub></span>
    case 'times10': return <span class="glyph-times10">×10<sup><span class="gf-hollow" /></sup></span>
    case 'var': return (
      <span class="util-inner"><span class="glyph-var">x</span><span class="util-label">变量</span></span>
    )
    case 'fx': return (
      <span class="util-inner"><span class="glyph-fx">f(x)</span><span class="util-label">函数</span></span>
    )
    case 'book': return (
      <span class="util-inner"><SvgBook /><span class="util-label">目录</span></span>
    )
    case 'dots': return (
      <span class="util-inner"><span class="glyph-dots">•••</span><span class="util-label">工具</span></span>
    )
    case 'shift': return (
      <span class="util-inner"><span class="glyph-up">⇧</span><span class="util-label">SHIFT</span></span>
    )
    case 'del': return <span class="glyph-del"><SvgDel /></span>
    case 'convert': return (
      <span class="glyph-convert"><SvgConvert /><span>转换</span></span>
    )
    case 'int': return (
      <span class="glyph-int">
        <span class="gi-sym">∫</span>
        <span class="gi-limits"><i /><i /></span>
        <span class="gi-box" />
      </span>
    )
    case 'deriv': return (
      <span class="glyph-deriv">
        <span class="gd-stack"><span class="gd-d">d</span><span class="gd-bar" /><span class="gd-dx">dx</span></span>
        <span class="gd-box" />
      </span>
    )
    default: return <>{props.main}</>
  }
}

export function Keypad(props: {
  shift: boolean
  onKey: (key: KeyDef) => void
}) {
  const renderKey = (key: KeyDef) => {
    const active = props.shift && (key.shift || key.shiftShape || key.shiftAction)
    const showShift = active
    const shiftNode = key.shiftShape
      ? <Glyph shape={key.shiftShape} main={key.shift ?? ''} shift />
      : key.shift
    return (
      <button
        key={key.main}
        data-key={key.id ?? key.main}
        data-shift-active={showShift ? 'true' : undefined}
        class={[
          'key',
          key.cls ?? '',
          key.wide ? 'wide' : '',
          props.shift && key.action === 'shift' ? 'active pressed' : '',
        ].join(' ')}
        onClick={() => props.onKey(key)}
      >
        {(key.shift || key.shiftShape) && !props.shift ? (
          <span class={`sub ${key.shiftClass ?? ''}`}>{shiftNode}</span>
        ) : null}
        <span class="main-label">
          {props.shift && (key.shift || key.shiftShape) ? (
            key.shiftShape ? <Glyph shape={key.shiftShape} main={key.shift ?? ''} shift /> : <>{key.shift}</>
          ) : (
            <Glyph shape={key.shape} main={key.main} />
          )}
        </span>
      </button>
    )
  }

  return (
    <div class="keypad">
      <div class="pad-func">{FUNC_ROWS.flat().map(renderKey)}</div>
      <div class="pad-num">{NUM_ROWS.flat().map(renderKey)}</div>
    </div>
  )
}
