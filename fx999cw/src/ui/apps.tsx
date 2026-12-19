import { useMemo, useRef, useState } from 'preact/hooks'
import {
  Calculator, Settings, defaultSettings, num, formatValue,
  parse, evaluate, matDet, matInv, matMul, matAdd,
} from '../engine/index.js'
import type { Mat, Vec, Value } from '../engine/index.js'
import { DIST_META, DistKind, distCompute, validateDist, to6Sig } from '../engine/apps/distribution.js'
import {
  oneVar, regression, REG_TYPES, RegType, regPredictY, regPredictX, twoVarSums,
} from '../engine/apps/stats.js'
import { solveLinear, polyRoots, quadraticExtremum, cubicExtrema, newtonSolve } from '../engine/apps/equation.js'
import { solveInequality, IneqOp } from '../engine/apps/inequality.js'
import { formatBase, parseBase, baseOp, Base, toBin32 } from '../engine/apps/basen.js'
import { solveRatio, RatioMode } from '../engine/apps/ratio.js'
import { buildTable, TableRow } from '../engine/apps/table.js'
import { evaluateSheet, cellId, COL_NAMES, SHEET_ROWS, SHEET_COLS, CellResult, CellMap } from '../engine/apps/sheet.js'
import { MathBlock, Field, Seg, KV, Panel, ErrorLine } from './common.js'

export interface AppProps {
  calc: Calculator
  settings: Settings
  applySettings: (s: Partial<Settings>) => void
  toast: (msg: string) => void
  onHome: () => void
}

const numOf = (s: string): number => Number(s.replace(',', '.'))
const valid = (...xs: number[]) => xs.every((x) => Number.isFinite(x))
const fmt = (x: number, digits = 10): string => {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e10 || a < 1e-9) return x.toExponential(6).replace('e', '×10^')
  return String(Number(x.toPrecision(digits)))
}

function Frame(props: { title: string; right?: string; children: any }) {
  return (
    <div class="lcd lcd-home" style="flex:1">
      <div class="lcd-status">
        <span class="badge on">{props.title}</span>
        <span class="spacer" />
        <span>{props.right ?? ''}</span>
      </div>
      <div class="lcd-scroll">{props.children}</div>
    </div>
  )
}

function evalNum(calc: Calculator, src: string): number {
  const v = evaluate(parse(src), calc.ctx)
  if (v.k !== 'num') throw new Error('需要数值')
  return v.n.re.toNumber()
}

// =====================================================================
// 统计
// =====================================================================
interface StatRow { x: string; y: string; f: string }

export function StatsApp(props: AppProps) {
  const { settings } = props
  const [mode, setMode] = useState<'1' | '2'>('1')
  const [regType, setRegType] = useState<RegType>('linear')
  const [freq, setFreq] = useState(settings.statFreq)
  const [rows, setRows] = useState<StatRow[]>([
    { x: '', y: '', f: '1' },
    { x: '', y: '', f: '1' },
    { x: '', y: '', f: '1' },
  ])
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [predict, setPredict] = useState('')
  const [predResult, setPredResult] = useState<string | null>(null)

  const update = (i: number, key: keyof StatRow, v: string) => {
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: v } : r)))
  }

  const compute = () => {
    try {
      setError(null)
      setPredResult(null)
      const xs = rows.map((r) => numOf(r.x)).filter((v, i) => rows[i].x.trim() !== '')
      if (!xs.length) throw new Error('请输入数据')
      const fs = freq ? rows.filter((r) => r.x.trim() !== '').map((r) => Math.max(0, Math.round(numOf(r.f) || 1))) : undefined
      const ys = rows.filter((r) => r.x.trim() !== '').map((r) => numOf(r.y))
      if (mode === '1') {
        setResult({ kind: 'one', data: oneVar(xs, fs) })
      } else {
        if (ys.some((v) => !Number.isFinite(v))) throw new Error('请输入 y 数据')
        if (regType === 'quad' || regType === 'linear' || regType === 'ln' || regType === 'inverse' || regType === 'power') {
          // log/power/inverse need positive x; check lazily in regression
        }
        const reg = regression(xs, ys, regType, fs)
        setResult({ kind: 'two', data: reg, sums: twoVarSums(xs, ys, fs) })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '计算出错')
      setResult(null)
    }
  }

  const predictNow = () => {
    try {
      if (!result) throw new Error('请先计算回归')
      const v = numOf(predict)
      if (!Number.isFinite(v)) throw new Error('输入无效')
      if (result.kind === 'two') {
        const y = regPredictY(result.data, v)
        const xs = regPredictX(result.data, v)
        setPredResult(`ŷ = ${fmt(y)}${xs.length ? `　x̂ = ${xs.map((x: number) => fmt(x)).join(' / ')}` : ''}`)
      } else {
        setPredResult(`x 的估计值：${fmt(v)}`)
      }
    } catch (e) {
      setPredResult(e instanceof Error ? e.message : '错误')
    }
  }

  return (
    <Frame title="统计" right={mode === '1' ? '1 变量' : '2 变量'}>
      <div class="seg" style="margin-bottom:6px">
        <button class={mode === '1' ? 'on' : ''} onClick={() => setMode('1')}>单变量</button>
        <button class={mode === '2' ? 'on' : ''} onClick={() => setMode('2')}>双变量</button>
        {mode === '2' ? (
          <select value={regType} onChange={(e) => setRegType((e.target as HTMLSelectElement).value as RegType)}
            style="background:rgba(255,255,255,.5);border:1px solid #9db198;border-radius:4px;font-size:10px;padding:2px">
            {REG_TYPES.map((t) => <option key={t.type} value={t.type}>{t.name}</option>)}
          </select>
        ) : null}
        <button class={freq ? 'on' : ''} onClick={() => setFreq(!freq)}>频率</button>
      </div>
      <div class="table-wrap" style="max-height:230px">
        <table class="grid">
          <thead>
            <tr>
              <th style="width:22px">#</th>
              <th>x</th>
              {mode === '2' ? <th>y</th> : null}
              {freq ? <th>Freq</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td class="rowhead">{i + 1}</td>
                <td><input value={r.x} onInput={(e) => update(i, 'x', (e.target as HTMLInputElement).value)} /></td>
                {mode === '2' ? <td><input value={r.y} onInput={(e) => update(i, 'y', (e.target as HTMLInputElement).value)} /></td> : null}
                {freq ? <td><input value={r.f} onInput={(e) => update(i, 'f', (e.target as HTMLInputElement).value)} /></td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div class="btn-row" style="margin:6px 0">
        <button class="btn small" onClick={() => setRows((rs) => [...rs, { x: '', y: '', f: '1' }])}>添加行</button>
        <button class="btn ghost small" onClick={() => setRows((rs) => rs.slice(0, -1))}>删除行</button>
        <button class="btn ghost small" onClick={() => setRows([{ x: '', y: '', f: '1' }])}>清空</button>
        <button class="btn" onClick={compute}>计算</button>
      </div>
      {error ? <div class="kv"><div class="k">错误</div><div class="v bad">{error}</div></div> : null}
      {result?.kind === 'one' ? (
        <div class="kv">
          <KV k="n" v={String(result.data.n)} />
          <KV k="Σx" v={fmt(result.data.sum)} />
          <KV k="Σx²" v={fmt(result.data.sumSq)} />
          <KV k="x̄" v={fmt(result.data.mean)} />
          <KV k="σ²x" v={fmt(result.data.popVar)} />
          <KV k="σx" v={fmt(result.data.popSd)} />
          <KV k="s²x" v={fmt(result.data.sampVar)} />
          <KV k="sx" v={fmt(result.data.sampSd)} />
          <KV k="min(x)" v={fmt(result.data.min)} />
          <KV k="Q1" v={fmt(result.data.q1)} />
          <KV k="Med" v={fmt(result.data.median)} />
          <KV k="Q3" v={fmt(result.data.q3)} />
          <KV k="max(x)" v={fmt(result.data.max)} />
        </div>
      ) : null}
      {result?.kind === 'two' ? (
        <div class="kv">
          <KV k="回归" v={REG_TYPES.find((t) => t.type === result.data.type)?.formula ?? ''} />
          <KV k="a" v={fmt(result.data.a)} />
          <KV k="b" v={fmt(result.data.b)} />
          {result.data.c !== undefined ? <KV k="c" v={fmt(result.data.c)} /> : null}
          {result.data.r !== undefined ? <KV k="r" v={fmt(result.data.r)} /> : null}
          <KV k="n" v={String(result.sums.n)} />
          <KV k="x̄" v={fmt(result.sums.meanX)} />
          <KV k="ȳ" v={fmt(result.sums.meanY)} />
          <KV k="Σx" v={fmt(result.sums.sumX)} />
          <KV k="Σy" v={fmt(result.sums.sumY)} />
          <KV k="Σx²" v={fmt(result.sums.sumX2)} />
          <KV k="Σy²" v={fmt(result.sums.sumY2)} />
          <KV k="Σxy" v={fmt(result.sums.sumXY)} />
        </div>
      ) : null}
      {result ? (
        <div class="row" style="margin-top:6px">
          <input placeholder="估计值" value={predict} onInput={(e) => setPredict((e.target as HTMLInputElement).value)}
            style="flex:1;background:rgba(255,255,255,.5);border:1px solid #9db198;border-radius:5px;padding:5px;font-size:12px" />
          <button class="btn small" onClick={predictNow}>估计</button>
        </div>
      ) : null}
      {predResult ? <div class="note mono" style="margin-top:4px">{predResult}</div> : null}
    </Frame>
  )
}

// =====================================================================
// 分布
// =====================================================================
export function DistApp(props: AppProps) {
  const [kind, setKind] = useState<DistKind>('normPd')
  const [params, setParams] = useState<Record<string, string>>({ x: '0', N: '10', p: '0.5', mu: '0', sigma: '1', lower: '-1', upper: '1', area: '0.95', lambda: '3' })
  const [mode, setMode] = useState<'var' | 'list'>('var')
  const [list, setList] = useState('')
  const [rows, setRows] = useState<Array<{ x: number; v: number | string }> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const meta = DIST_META.find((m) => m.kind === kind)!
  const isList = meta.list

  const setP = (key: string, v: string) => setParams((p) => ({ ...p, [key]: v }))

  const compute = () => {
    setError(null)
    setRows(null)
    try {
      const p: Record<string, number> = {}
      for (const [k, v] of Object.entries(params)) p[k] = numOf(v)
      if (isList && mode === 'list') {
        const items = list.split(/[\s,;，；]+/).filter(Boolean).map(Number)
        if (!items.length) throw new Error('请输入 x 列表')
        const out: Array<{ x: number; v: number | string }> = []
        for (const x of items) {
          const pp = { ...p, x }
          const err = validateDist(kind, pp)
          out.push({ x, v: err ?? to6Sig(distCompute(kind, pp).value) })
        }
        setRows(out)
        return
      }
      const err = validateDist(kind, p)
      if (err) throw new Error(err)
      const val = to6Sig(distCompute(kind, p).value)
      props.calc.ctx.ans = num(val)
      setRows([{ x: p.x ?? p.lower ?? 0, v: val }])
    } catch (e) {
      setError(e instanceof Error ? e.message : '参数错误')
    }
  }

  return (
    <Frame title="分布" right={meta.name}>
      <div class="catalog-tabs" style="margin-bottom:6px">
        {DIST_META.map((m) => (
          <button key={m.kind} class={kind === m.kind ? 'on' : ''} onClick={() => { setKind(m.kind); setRows(null) }}>{m.name}</button>
        ))}
      </div>
      {isList ? (
        <div class="seg" style="margin-bottom:5px">
          <button class={mode === 'var' ? 'on' : ''} onClick={() => setMode('var')}>变量</button>
          <button class={mode === 'list' ? 'on' : ''} onClick={() => setMode('list')}>列表</button>
        </div>
      ) : null}
      <div class={`form-grid ${meta.params.length >= 3 ? 'two' : ''}`}>
        {meta.params.filter((p) => !(isList && mode === 'list' && p.key === 'x')).map((p) => (
          <Field key={p.key} label={`${p.label}${p.hint ? `（${p.hint}）` : ''}`} value={params[p.key] ?? '0'} onInput={(v) => setP(p.key, v)} />
        ))}
      </div>
      {isList && mode === 'list' ? (
        <div style="margin-top:6px">
          <Field label="x 列表（逗号/空格分隔，最多 45 项）" value={list} onInput={setList} placeholder="例如 0 1 2 3 4" />
        </div>
      ) : null}
      <div class="btn-row" style="margin:6px 0">
        <button class="btn" onClick={compute}>计算</button>
        <button class="btn ghost small" onClick={() => { setRows(null); setError(null) }}>清除</button>
      </div>
      <ErrorLine text={error} />
      {rows ? (
        <div class="table-wrap">
          <table class="grid">
            <thead><tr><th>x</th><th>P</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}><td class="rowhead">{fmt(r.x)}</td><td class="rowhead" style="width:auto;text-align:right">{typeof r.v === 'number' ? fmt(r.v) : r.v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div class="note" style="margin-top:6px">结果精度 6 位有效数字，并存入 Ans。正态分布参数 σ 必须大于 0。</div>
    </Frame>
  )
}

// =====================================================================
// 方程
// =====================================================================
export function EquationApp(props: AppProps) {
  const [tab, setTab] = useState<'linear' | 'poly' | 'solve'>('linear')
  const [n, setN] = useState(2)
  const [coef, setCoef] = useState<string[][]>(() => Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => (i === j ? '1' : '0'))))
  const [degree, setDegree] = useState(2)
  const [poly, setPoly] = useState<string[]>(['1', '0', '0', '0', '0'])
  const [eqText, setEqText] = useState('x²-4=0')
  const [varName, setVarName] = useState('x')
  const [guess, setGuess] = useState('1')
  const [out, setOut] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const solveLinearNow = () => {
    try {
      setError(null)
      const A: number[][] = []
      const b: number[] = []
      for (let i = 0; i < n; i++) {
        A.push(Array.from({ length: n }, (_, j) => numOf(coef[i][j])))
        b.push(numOf(coef[i][n]))
      }
      if (A.flat().concat(b).some((v) => !Number.isFinite(v))) throw new Error('请输入全部系数')
      const r = solveLinear(A, b)
      setOut({ kind: 'linear', r })
    } catch (e) { setError(e instanceof Error ? e.message : '错误'); setOut(null) }
  }

  const solvePolyNow = () => {
    try {
      setError(null)
      const coeffs = poly.slice(0, degree + 1).map(numOf)
      if (coeffs.some((v) => !Number.isFinite(v))) throw new Error('请输入全部系数')
      if (coeffs[0] === 0) throw new Error('最高次系数不能为 0')
      const allRoots = polyRoots(coeffs)
      const roots = props.settings.complex ? allRoots : allRoots.filter((z) => Math.abs(z.im) < 1e-9)
      let extra: any = null
      if (degree === 2) extra = quadraticExtremum(coeffs[0], coeffs[1], coeffs[2])
      if (degree === 3) extra = cubicExtrema(coeffs[0], coeffs[1], coeffs[2], coeffs[3])
      setOut({ kind: 'poly', roots, noReal: !props.settings.complex && roots.length === 0, extra, coeffs })
    } catch (e) { setError(e instanceof Error ? e.message : '错误'); setOut(null) }
  }

  const solveEqNow = () => {
    try {
      setError(null)
      const parts = eqText.split('=')
      if (parts.length !== 2) throw new Error('请输入一个等号')
      const lhs = parse(parts[0])
      const rhs = parse(parts[1])
      const ctx = props.calc.ctx
      const f = (x: number) => {
        ctx.vars[varName] = num(x)
        const a = evaluate(lhs, ctx)
        const b = evaluate(rhs, ctx)
        if (a.k !== 'num' || b.k !== 'num') throw new Error('需要数值方程')
        return a.n.re.toNumber() - b.n.re.toNumber()
      }
      const g = numOf(guess)
      if (!Number.isFinite(g)) throw new Error('初值无效')
      const root = newtonSolve(f, g)
      ctx.vars[varName] = num(root)
      const residual = f(root)
      setOut({ kind: 'solve', root, residual, varName })
    } catch (e) { setError(e instanceof Error ? e.message : '无法求解'); setOut(null) }
  }

  return (
    <Frame title="方程">
      <div class="seg" style="margin-bottom:6px">
        <button class={tab === 'linear' ? 'on' : ''} onClick={() => { setTab('linear'); setOut(null) }}>联立方程</button>
        <button class={tab === 'poly' ? 'on' : ''} onClick={() => { setTab('poly'); setOut(null) }}>多项式</button>
        <button class={tab === 'solve' ? 'on' : ''} onClick={() => { setTab('solve'); setOut(null) }}>SOLVE</button>
      </div>

      {tab === 'linear' ? (
        <>
          <div class="seg" style="margin-bottom:5px">
            {[2, 3, 4].map((k) => <button key={k} class={n === k ? 'on' : ''} onClick={() => setN(k)}>{k} 元</button>)}
          </div>
          <div class="table-wrap" style="max-height:210px">
            <table class="grid">
              <thead><tr><th></th>{Array.from({ length: n }, (_, j) => <th key={j}>{['x', 'y', 'z', 'w'][j]}</th>)}<th>常数</th></tr></thead>
              <tbody>
                {Array.from({ length: n }, (_, i) => (
                  <tr key={i}>
                    <td class="rowhead">{i + 1}</td>
                    {Array.from({ length: n + 1 }, (_, j) => (
                      <td key={j}><input value={coef[i][j]} onInput={(e) => {
                        const v = (e.target as HTMLInputElement).value
                        setCoef((cs) => cs.map((row, ri) => ri === i ? row.map((c, ci) => ci === j ? v : c) : row))
                      }} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button class="btn" style="margin-top:6px" onClick={solveLinearNow}>求解</button>
        </>
      ) : null}

      {tab === 'poly' ? (
        <>
          <div class="seg" style="margin-bottom:5px">
            {[2, 3, 4].map((k) => <button key={k} class={degree === k ? 'on' : ''} onClick={() => setDegree(k)}>{k} 次</button>)}
          </div>
          <div class="form-grid">
            {['a', 'b', 'c', 'd', 'e'].slice(0, degree + 1).map((label, i) => (
              <Field key={label} label={`${label}（x${degree - i === 0 ? '⁰' : degree - i === 1 ? '' : '^' + (degree - i)}）`}
                value={poly[i]} onInput={(v) => setPoly((p) => p.map((c, j) => j === i ? v : c))} />
            ))}
          </div>
          <div class="note" style="margin:4px 0">多项式：a·xⁿ + b·xⁿ⁻¹ + …；勾选设置中的复数可显示复根。</div>
          <button class="btn" onClick={solvePolyNow}>求解</button>
        </>
      ) : null}

      {tab === 'solve' ? (
        <>
          <Field label="方程（用 = 分隔两边）" value={eqText} onInput={setEqText} placeholder="例如 x²-4=0" />
          <div class="form-grid" style="margin-top:5px">
            <div class="field">
              <label>求解变量</label>
              <select value={varName} onChange={(e) => setVarName((e.target as HTMLSelectElement).value)}>
                {['x', 'y', 'z'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <Field label="初值" value={guess} onInput={setGuess} />
          </div>
          <button class="btn" style="margin-top:6px" onClick={solveEqNow}>SOLVE</button>
          <div class="note">牛顿法求近似解；解以小数显示，结果存入对应变量。</div>
        </>
      ) : null}

      <ErrorLine text={error} />

      {out?.kind === 'linear' ? (
        <Panel title="解">
          {out.r.type === 'unique' ? (
            <div class="kv">
              {out.r.x.map((v: number, i: number) => <KV key={i} k={['x', 'y', 'z', 'w'][i]} v={fmt(v)} cls="ok" />)}
            </div>
          ) : <div class="big-result small">{out.r.type === 'none' ? '无解' : '有无数解'}</div>}
        </Panel>
      ) : null}

      {out?.kind === 'poly' ? (
        <Panel title="根">
          {out.noReal ? <div class="big-result small">无实根</div> : null}
          <div class="kv">
            {out.roots.map((z: any, i: number) => (
              <KV key={i} k={`x${i + 1}`} v={Math.abs(z.im) < 1e-9 ? fmt(z.re) : `${fmt(z.re)} ${z.im >= 0 ? '+' : '−'} ${fmt(Math.abs(z.im))}i`} cls="ok" />
            ))}
          </div>
          {out.extra && out.extra.x !== undefined ? <div class="note">极值/顶点：({fmt(out.extra.x)}, {fmt(out.extra.y)})</div> : null}
          {out.extra && out.extra.max ? <div class="note">局部极大 ({fmt(out.extra.max.x)}, {fmt(out.extra.max.y)})；局部极小 ({fmt(out.extra.min.x)}, {fmt(out.extra.min.y)})</div> : null}
          {out.extra === null && degree === 3 ? <div class="note">无极值</div> : null}
        </Panel>
      ) : null}

      {out?.kind === 'solve' ? (
        <Panel title="解">
          <KV k={out.varName} v={fmt(out.root)} cls="ok" />
          <KV k="残差" v={fmt(out.residual, 4)} />
        </Panel>
      ) : null}
    </Frame>
  )
}

// =====================================================================
// 不等式
// =====================================================================
export function InequalityApp(props: AppProps) {
  const [degree, setDegree] = useState(2)
  const [coef, setCoef] = useState<string[]>(['1', '0', '0', '0', '0'])
  const [op, setOp] = useState<IneqOp>('>')
  const [out, setOut] = useState<{ text: string; segments: any[] } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const solve = () => {
    try {
      setError(null)
      const cs = coef.slice(0, degree + 1).map(numOf)
      if (cs.some((v) => !Number.isFinite(v))) throw new Error('请输入全部系数')
      if (cs[0] === 0) throw new Error('最高次系数不能为 0')
      setOut(solveInequality(cs, op))
    } catch (e) { setError(e instanceof Error ? e.message : '错误'); setOut(null) }
  }

  return (
    <Frame title="不等式">
      <div class="seg" style="margin-bottom:5px">
        {[2, 3, 4].map((d) => <button key={d} class={degree === d ? 'on' : ''} onClick={() => setDegree(d)}>{d} 次</button>)}
      </div>
      <div class="seg" style="margin-bottom:5px">
        {(['>', '<', '≥', '≤'] as IneqOp[]).map((o) => <button key={o} class={op === o ? 'on' : ''} onClick={() => setOp(o)}>{o}</button>)}
      </div>
      <div class="form-grid">
        {['a', 'b', 'c', 'd', 'e'].slice(0, degree + 1).map((label, i) => (
          <Field key={label} label={`${label}（x${degree - i === 0 ? '⁰' : degree - i === 1 ? '' : '^' + (degree - i)}）`}
            value={coef[i]} onInput={(v) => setCoef((p) => p.map((c, j) => j === i ? v : c))} />
        ))}
      </div>
      <button class="btn" style="margin-top:6px" onClick={solve}>求解</button>
      <ErrorLine text={error} />
      {out ? (
        <Panel title="解">
          <div class="big-result small">{out.text}</div>
          <div class="note">不等式以区间形式表示；端点含等号时取闭区间。</div>
        </Panel>
      ) : null}
    </Frame>
  )
}

// =====================================================================
// 基数
// =====================================================================
type BTok = { t: 'num'; v: string } | { t: 'op'; v: string } | { t: 'lp' } | { t: 'rp' }

function tokenizeBase(src: string): BTok[] {
  const out: BTok[] = []
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === '(') { out.push({ t: 'lp' }); i++; continue }
    if (c === ')') { out.push({ t: 'rp' }); i++; continue }
    if (/[+\-*/]/.test(c)) { out.push({ t: 'op', v: c }); i++; continue }
    const words = ['xnor', 'xor', 'and', 'or', 'not', 'neg']
    const w = words.find((x) => s.startsWith(x, i) && !/[0-9A-Fa-f]/.test(s[i + x.length] ?? ''))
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

function evalBase(src: string, base: Base): number {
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
    while (peek()?.t === 'op' && (peek() as any).v === 'xor') { p++; v = (v ^ parseAnd()) | 0 }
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
      v = (op === '*' ? Math.imul(v, r) : Math.trunc(v / r)) | 0
    }
    return v
  }
  const parseUnary = (): number => {
    const t = peek()
    if (t?.t === 'op') {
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
      if (!Number.isFinite(v)) throw new Error(`非法 ${base} 进制数字`)
      return v
    }
    throw new Error('表达式不完整')
  }
  const v = parseOr()
  if (p < toks.length) throw new Error('多余内容')
  return v | 0
}

export function BaseNApp(props: AppProps) {
  const [base, setBase] = useState<Base>(10)
  const [expr, setExpr] = useState('')
  const [result, setResult] = useState('0')
  const [error, setError] = useState<string | null>(null)

  const digits = base === 16 ? '0123456789ABCDEF' : base === 10 ? '0123456789' : base === 8 ? '01234567' : '01'
  const press = (t: string) => { setExpr((e) => e + t); setError(null) }
  const calcNow = () => {
    try {
      const v = evalBase(expr || '0', base)
      setResult(formatBase(v, base))
      setError(null)
      props.calc.ctx.ans = num(v)
    } catch (e) {
      setError(e instanceof Error ? e.message : '表达式错误')
      setResult('—')
    }
  }

  return (
    <Frame title="基数" right={`${base} 进制 · 32 位`}>
      <div class="seg" style="margin-bottom:5px">
        {([2, 8, 10, 16] as Base[]).map((b) => <button key={b} class={base === b ? 'on' : ''} onClick={() => { setBase(b); setExpr(''); setResult('0') }}>{b === 2 ? '二进制' : b === 8 ? '八进制' : b === 10 ? '十进制' : '十六进制'}</button>)}
      </div>
      <div class="lcd" style="min-height:auto;margin-bottom:6px;padding:6px 8px">
        <div class="input-wrap" style="min-height:24px;font-size:16px">{expr || '0'}</div>
        <div class="result-text" style="font-size:18px;text-align:right">{result}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">
        {digits.split('').map((d) => <button class="key" key={d} style="min-height:34px;font-size:14px" onClick={() => press(d)}>{d}</button>)}
        {['+', '−', '×', '÷', '(', ')'].map((o) => <button class="key fn" key={o} style="min-height:34px" onClick={() => press(o)}>{o}</button>)}
        {(['and', 'or', 'xor', 'xnor', 'not', 'neg'] as const).map((o) => <button class="key fn" key={o} style="min-height:32px;font-size:10px" onClick={() => press(` ${o} `)}>{o}</button>)}
      </div>
      <div class="btn-row" style="margin-top:6px">
        <button class="btn ghost small" onClick={() => { setExpr(''); setResult('0'); setError(null) }}>AC</button>
        <button class="btn ghost small" onClick={() => setExpr((e) => e.slice(0, -1))}>DEL</button>
        <button class="btn" onClick={calcNow}>=</button>
      </div>
      <ErrorLine text={error} />
      <div class="note mono" style="margin-top:4px;word-break:break-all">
        二进制：{toBin32(parseBase(result.replace(/\s/g, ''), base) || 0).replace(/(.{4})(?=.)/g, '$1 ')}
      </div>
    </Frame>
  )
}

// =====================================================================
// 矩阵
// =====================================================================
export function MatrixApp(props: AppProps) {
  const { calc, settings, toast } = props
  const [name, setName] = useState<'MatA' | 'MatB' | 'MatC' | 'MatD'>('MatA')
  const [r, setR] = useState(2)
  const [c, setC] = useState(2)
  const [cells, setCells] = useState<string[][]>(Array.from({ length: 2 }, () => Array.from({ length: 2 }, () => '0')))
  const [out, setOut] = useState<{ latex: string; text: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = (nm: typeof name) => {
    setName(nm)
    const m = calc.ctx.matrices[nm]
    if (m) {
      setR(m.length)
      setC(m[0]?.length ?? 1)
      setCells(m.map((row) => row.map((x) => x.re.toSignificantDigits(10).toString())))
    } else {
      setCells(Array.from({ length: r }, () => Array.from({ length: c }, () => '0')))
    }
    setOut(null)
  }

  const resize = (nr: number, nc: number) => {
    setR(nr); setC(nc)
    setCells((cs) => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cs[i]?.[j] ?? '0')))
  }

  const matFrom = (nm: string): Mat => {
    const m = calc.ctx.matrices[nm]
    if (!m) throw new Error(`${nm} 未定义`)
    return m
  }

  const persist = (): Mat => {
    const m: Mat = cells.map((row) => row.map((s) => num(evalNum(calc, s || '0'))))
    calc.ctx.matrices[name] = m
    return m
  }

  const save = () => {
    try {
      persist()
      toast(`${name} 已保存（${r}×${c}）`)
    } catch (e) { toast(e instanceof Error ? e.message : '保存失败') }
  }

  const show = (v: Value, label: string) => {
    const f = formatValue(v, settings)
    setOut({ latex: f.latex, text: `${label} = ${f.text}` })
    setError(null)
  }

  const op = (kind: string) => {
    try {
      persist()
      if (kind === 'det') {
        const m = matFrom(name)
        show({ k: 'num', n: matDet(m) }, 'det')
      } else if (kind === 'inv') {
        const m = matFrom(name)
        show({ k: 'mat', m: matInv(m) }, '⁻¹')
      } else if (kind === 'trn') {
        const m = matFrom(name)
        show({ k: 'mat', m: m[0].map((_, j) => m.map((row) => row[j])) }, 'Trn')
      } else if (kind === 'sq') {
        const m = matFrom(name)
        show({ k: 'mat', m: matMul(m, m) }, '²')
      } else if (kind === 'add') {
        show({ k: 'mat', m: matAdd(matFrom('MatA'), matFrom('MatB')) }, 'A+B')
      } else if (kind === 'mul') {
        show({ k: 'mat', m: matMul(matFrom('MatA'), matFrom('MatB')) }, 'A×B')
      } else if (kind === 'id') {
        const k = Math.min(r, c)
        const m: Mat = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => num(i === j ? 1 : 0)))
        show({ k: 'mat', m }, `Identity(${k})`)
      }
    } catch (e) { setError(e instanceof Error ? e.message : '运算错误'); setOut(null) }
  }

  return (
    <Frame title="矩阵" right={`${name} ${r}×${c}`}>
      <div class="seg" style="margin-bottom:5px">
        {(['MatA', 'MatB', 'MatC', 'MatD'] as const).map((nm) => <button key={nm} class={name === nm ? 'on' : ''} onClick={() => load(nm)}>{nm}</button>)}
      </div>
      <div class="row" style="margin-bottom:5px">
        <span class="muted">行</span>
        {[1, 2, 3, 4].map((k) => <button class={`chip ${r === k ? 'on' : ''}`} key={k} onClick={() => resize(k, c)}>{k}</button>)}
        <span class="muted">列</span>
        {[1, 2, 3, 4].map((k) => <button class={`chip ${c === k ? 'on' : ''}`} key={k} onClick={() => resize(r, k)}>{k}</button>)}
      </div>
      <div class="matrix-editor" style={`grid-template-columns:repeat(${c},1fr)`}>
        {cells.map((row, i) => row.map((v, j) => (
          <input key={`${i}-${j}`} value={v} onInput={(e) => {
            const val = (e.target as HTMLInputElement).value
            setCells((cs) => cs.map((rr, ri) => ri === i ? rr.map((cc, ci) => ci === j ? val : cc) : rr))
          }} />
        )))}
      </div>
      <div class="btn-row" style="margin:6px 0">
        <button class="btn small" onClick={save}>保存 {name}</button>
        <button class="btn ghost small" onClick={() => op('det')}>det</button>
        <button class="btn ghost small" onClick={() => op('inv')}>逆</button>
        <button class="btn ghost small" onClick={() => op('trn')}>转置</button>
        <button class="btn ghost small" onClick={() => op('sq')}>平方</button>
        <button class="btn ghost small" onClick={() => op('id')}>单位阵</button>
        <button class="btn ghost small" onClick={() => op('add')}>A+B</button>
        <button class="btn ghost small" onClick={() => op('mul')}>A×B</button>
      </div>
      <ErrorLine text={error} />
      {out ? <div class="matrix-view"><MathBlock latex={out.latex} /></div> : null}
      {out ? <div class="note mono">{out.text}</div> : null}
      <div class="note">矩阵变量跨应用保留；A+B、A×B 使用 MatA/MatB。结果自动进入 MatAns。</div>
    </Frame>
  )
}

export function VectorApp(props: AppProps) {
  const { calc, settings, toast } = props
  const [name, setName] = useState<'VctA' | 'VctB' | 'VctC' | 'VctD'>('VctA')
  const [dim, setDim] = useState(3)
  const [cells, setCells] = useState<string[]>(['0', '0', '0'])
  const [out, setOut] = useState<{ latex: string; text: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = (nm: typeof name) => {
    setName(nm)
    const v = calc.ctx.vectors[nm]
    if (v) { setDim(v.length); setCells(v.map((x) => x.re.toSignificantDigits(10).toString())) }
    else setCells(Array.from({ length: dim }, () => '0'))
    setOut(null)
  }
  const vecFrom = (nm: string): Vec => {
    const v = calc.ctx.vectors[nm]
    if (!v) throw new Error(`${nm} 未定义`)
    return v
  }
  const show = (v: Value, label: string) => {
    const f = formatValue(v, settings)
    setOut({ latex: f.latex, text: `${label} = ${f.text}` })
    setError(null)
  }
  const save = () => {
    try {
      const v = cells.map((s) => num(evalNum(calc, s || '0')))
      calc.ctx.vectors[name] = v
      toast(`${name} 已保存`)
    } catch (e) { toast(e instanceof Error ? e.message : '保存失败') }
  }
  const op = (kind: string) => {
    try {
      const a = vecFrom('VctA'), b = vecFrom('VctB')
      if (kind === 'dot') show({ k: 'num', n: num(a.reduce((s, x, i) => s + x.re.toNumber() * b[i].re.toNumber(), 0)) }, 'Dot')
      if (kind === 'cross') {
        if (a.length !== 3) throw new Error('叉积需要 3 维向量')
        const v = [
          num(a[1].re.toNumber() * b[2].re.toNumber() - a[2].re.toNumber() * b[1].re.toNumber()),
          num(a[2].re.toNumber() * b[0].re.toNumber() - a[0].re.toNumber() * b[2].re.toNumber()),
          num(a[0].re.toNumber() * b[1].re.toNumber() - a[1].re.toNumber() * b[0].re.toNumber()),
        ]
        show({ k: 'vec', v }, 'Cross')
      }
      if (kind === 'angle') {
        const dot = a.reduce((s, x, i) => s + x.re.toNumber() * b[i].re.toNumber(), 0)
        const na = Math.sqrt(a.reduce((s, x) => s + x.re.toNumber() ** 2, 0))
        const nb = Math.sqrt(b.reduce((s, x) => s + x.re.toNumber() ** 2, 0))
        const ang = (Math.acos(Math.max(-1, Math.min(1, dot / (na * nb)))) * 180) / Math.PI
        show({ k: 'num', n: num(ang) }, 'Angle')
      }
      if (kind === 'unit') {
        const n = Math.sqrt(a.reduce((s, x) => s + x.re.toNumber() ** 2, 0))
        show({ k: 'vec', v: a.map((x) => num(x.re.toNumber() / n)) }, 'UnitV')
      }
      if (kind === 'abs') {
        const n = Math.sqrt(a.reduce((s, x) => s + x.re.toNumber() ** 2, 0))
        show({ k: 'num', n: num(n) }, 'Abs')
      }
    } catch (e) { setError(e instanceof Error ? e.message : '运算错误'); setOut(null) }
  }

  return (
    <Frame title="向量" right={`${name} ${dim} 维`}>
      <div class="seg" style="margin-bottom:5px">
        {(['VctA', 'VctB', 'VctC', 'VctD'] as const).map((nm) => <button key={nm} class={name === nm ? 'on' : ''} onClick={() => load(nm)}>{nm}</button>)}
      </div>
      <div class="seg" style="margin-bottom:5px">
        {[2, 3].map((d) => <button key={d} class={dim === d ? 'on' : ''} onClick={() => { setDim(d); setCells((cs) => Array.from({ length: d }, (_, i) => cs[i] ?? '0')) }}>{d} 维</button>)}
      </div>
      <div class="matrix-editor" style="grid-template-columns:1fr">
        {cells.map((v, i) => (
          <input key={i} value={v} onInput={(e) => {
            const val = (e.target as HTMLInputElement).value
            setCells((cs) => cs.map((x, j) => j === i ? val : x))
          }} />
        ))}
      </div>
      <div class="btn-row" style="margin:6px 0">
        <button class="btn small" onClick={save}>保存 {name}</button>
        <button class="btn ghost small" onClick={() => op('dot')}>点积</button>
        <button class="btn ghost small" onClick={() => op('cross')}>叉积</button>
        <button class="btn ghost small" onClick={() => op('angle')}>夹角</button>
        <button class="btn ghost small" onClick={() => op('unit')}>单位向量</button>
        <button class="btn ghost small" onClick={() => op('abs')}>模</button>
      </div>
      <ErrorLine text={error} />
      {out ? <div class="matrix-view"><MathBlock latex={out.latex} /></div> : null}
      {out ? <div class="note mono">{out.text}</div> : null}
      <div class="note">点积、叉积、夹角使用 VctA 与 VctB；叉积仅支持 3 维。</div>
    </Frame>
  )
}

// =====================================================================
// 比例
// =====================================================================
export function RatioApp(props: AppProps) {
  const [mode, setMode] = useState<RatioMode>('ABXD')
  const [a, setA] = useState('1')
  const [b, setB] = useState('2')
  const [cc, setCc] = useState('3')
  const [d, setD] = useState('4')
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const solve = () => {
    try {
      setError(null)
      const x = solveRatio(mode, numOf(a), numOf(b), numOf(cc), numOf(d))
      if (!Number.isFinite(x)) throw new Error('系数无效')
      setResult(fmt(x))
      props.calc.ctx.ans = num(x)
    } catch (e) { setError(e instanceof Error ? e.message : '错误'); setResult(null) }
  }

  return (
    <Frame title="比例">
      <div class="seg" style="margin-bottom:6px">
        <button class={mode === 'ABXD' ? 'on' : ''} onClick={() => setMode('ABXD')}>A : B = X : D</button>
        <button class={mode === 'ABCX' ? 'on' : ''} onClick={() => setMode('ABCX')}>A : B = C : X</button>
      </div>
      <div class="form-grid">
        <Field label="A" value={a} onInput={setA} />
        <Field label="B" value={b} onInput={setB} />
        <Field label={mode === 'ABXD' ? 'D' : 'C'} value={mode === 'ABXD' ? d : cc} onInput={mode === 'ABXD' ? setD : setCc} />
      </div>
      <div class="big-result" style="margin-top:6px">{mode === 'ABXD' ? `${a} : ${b} = X : ${d}` : `${a} : ${b} = ${cc} : X`}</div>
      <button class="btn" style="margin-top:6px" onClick={solve}>求 X</button>
      <ErrorLine text={error} />
      {result ? <div class="kv"><KV k="X" v={result} cls="ok" /></div> : null}
    </Frame>
  )
}

// =====================================================================
// 函数表格
// =====================================================================
export function TableApp(props: AppProps) {
  const { calc } = props
  const [f, setF] = useState('x²')
  const [g, setG] = useState('')
  const settings = props.settings
  const [start, setStart] = useState('1')
  const [end, setEnd] = useState('5')
  const [step, setStep] = useState('1')
  const [rows, setRows] = useState<TableRow[]>([])
  const [error, setError] = useState<string | null>(null)

  const make = () => {
    try {
      setError(null)
      const gResolved = g.trim() ? g.replace(/f\(x\)/g, `(${f})`) : ''
      const rs = buildTable({
        f: f.trim() || undefined,
        g: gResolved || undefined,
        start: numOf(start),
        end: numOf(end),
        step: numOf(step),
        ctx: calc.ctx,
      })
      setRows(rs)
    } catch (e) { setError(e instanceof Error ? e.message : '错误'); setRows([]) }
  }

  return (
    <Frame title="函数表格" right={g.trim() ? 'f(x), g(x)' : 'f(x)'}>
      <Field label="f(x)" value={f} onInput={setF} placeholder="例如 x²" />
      <div style="margin-top:5px"><Field label="g(x)（可留空）" value={g} onInput={setG} placeholder="例如 f(x)×2" /></div>
      <div class="form-grid three" style="margin-top:5px">
        <Field label="开始" value={start} onInput={setStart} />
        <Field label="终止" value={end} onInput={setEnd} />
        <Field label="步长" value={step} onInput={setStep} />
      </div>
      <button class="btn" style="margin-top:6px" onClick={make}>生成表格</button>
      <ErrorLine text={error} />
      {rows.length ? (
        <div class="table-wrap" style="margin-top:6px;max-height:260px">
          <table class="grid">
            <thead><tr><th>x</th><th>f(x)</th>{g.trim() ? <th>g(x)</th> : null}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td class="rowhead" style="width:auto;text-align:right">{fmt(r.x)}</td>
                  <td class="rowhead" style="width:auto;text-align:right">{r.fError ? 'ERR' : r.f === null ? '' : fmt(r.f)}</td>
                  {g.trim() ? <td class="rowhead" style="width:auto;text-align:right">{r.gError ? 'ERR' : r.g === null ? '' : fmt(r.g)}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div class="note">单函数最多 45 行，双函数最多 30 行；支持复合函数 g(x)=f(x)×2−x。</div>
    </Frame>
  )
}

// =====================================================================
// 数据表格
// =====================================================================
export function SheetApp(props: AppProps) {
  const { settings, toast } = props
  const [cells, setCells] = useState<CellMap>({})
  const [sel, setSel] = useState('A1')
  const [bar, setBar] = useState('')
  const [results, setResults] = useState<Record<string, CellResult> | null>(null)
  const [view, setView] = useState<'formula' | 'value'>('formula')
  const helperRef = useRef<Calculator | null>(null)
  helperRef.current = helperRef.current ?? new Calculator(settings)
  helperRef.current.setSettings(settings)

  const compute = () => {
    const res = evaluateSheet(cells, (src) => {
      const r = helperRef.current!.eval(src)
      if (r.error) throw new Error(r.error)
      if (r.value.k !== 'num') throw new Error('需要数值')
      return r.value.n.re.toNumber()
    })
    setResults(res)
    setView('value')
  }

  const commitBar = () => {
    setCells((c) => ({ ...c, [sel]: bar }))
    toast(`${sel} 已写入`)
  }

  return (
    <Frame title="数据表格" right="45 × 5">
      <div class="row" style="margin-bottom:4px">
        <span class="chip on mono">{sel}</span>
        <input value={bar} onInput={(e) => setBar((e.target as HTMLInputElement).value)}
          placeholder="输入数值、公式（= 开头）或 A1 引用"
          style="flex:1;background:rgba(255,255,255,.55);border:1px solid #a9bda2;border-radius:5px;padding:5px;font-size:12px;font-family:monospace" />
        <button class="btn small" onClick={commitBar}>写入</button>
      </div>
      <div class="btn-row" style="margin-bottom:4px">
        <button class="btn small" onClick={compute}>重新计算</button>
        <button class={`btn ghost small ${view === 'formula' ? 'on' : ''}`} onClick={() => setView('formula')}>公式</button>
        <button class={`btn ghost small ${view === 'value' ? 'on' : ''}`} onClick={() => setView('value')}>数值</button>
        <button class="btn warn small" onClick={() => { setCells({}); setResults(null); toast('表格已清空') }}>全部清除</button>
      </div>
      <div class="table-wrap" style="max-height:300px">
        <table class="grid">
          <thead>
            <tr><th style="width:20px"></th>{COL_NAMES.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {Array.from({ length: SHEET_ROWS }, (_, ri) => (
              <tr key={ri}>
                <td class="rowhead">{ri + 1}</td>
                {Array.from({ length: SHEET_COLS }, (_, ci) => {
                  const id = cellId(ci, ri + 1)
                  const active = sel === id
                  if (view === 'value') {
                    const r = results?.[id]
                    return (
                      <td key={id} style={active ? 'background:#fff' : ''} onClick={() => { setSel(id); setBar(cells[id] ?? '') }}>
                        <div class="mono" style="padding:4px;font-size:10.5px;text-align:right;color:#142016">
                          {r?.error ? r.error : r?.value !== undefined && r.value !== null ? fmt(r.value) : ''}
                        </div>
                      </td>
                    )
                  }
                  return (
                    <td key={id} style={active ? 'background:#fff' : ''}>
                      <input
                        data-cell={id}
                        value={cells[id] ?? ''}
                        onFocus={() => { setSel(id); setBar(cells[id] ?? '') }}
                        onInput={(e) => {
                          const v = (e.target as HTMLInputElement).value
                          setCells((c) => ({ ...c, [id]: v }))
                        }}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div class="note">常量与公式均从 = 或表达式求值；支持 A1、$A$1 引用与 Sum/Min/Max/Mean(范围)。</div>
    </Frame>
  )
}

// =====================================================================
// 设置
// =====================================================================
export function SettingsApp(props: AppProps) {
  const { calc, settings, applySettings, toast } = props
  const [digits, setDigits] = useState(settings.digits)

  const resetAll = () => {
    calc.reset()
    applySettings({ ...defaultSettings })
    toast('已恢复初始设置')
  }

  return (
    <Frame title="设置" right="fx-999CN CW">
      <div class="settings-list">
        <div class="setting-row">
          <div><div class="label">角度单位</div><div class="hint">三角函数与极坐标</div></div>
          <div class="setting-control">
            {(['Deg', 'Rad', 'Grad'] as const).map((a) => <button key={a} class={settings.angle === a ? 'on' : ''} onClick={() => applySettings({ angle: a })}>{a === 'Deg' ? '度' : a === 'Rad' ? '弧度' : '百分度'}</button>)}
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">输入/输出</div><div class="hint">结果格式</div></div>
          <div class="setting-control">
            <button class={settings.io === 'MathO' ? 'on' : ''} onClick={() => applySettings({ io: 'MathO' })}>数学/数学</button>
            <button class={settings.io === 'DecimalO' ? 'on' : ''} onClick={() => applySettings({ io: 'DecimalO' })}>数学/小数</button>
            <button class={settings.io === 'LineO' ? 'on' : ''} onClick={() => applySettings({ io: 'LineO' })}>线性</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">显示格式</div><div class="hint">Norm / Fix / Sci</div></div>
          <div class="setting-control">
            {(['Norm1', 'Norm2', 'Fix', 'Sci'] as const).map((d) => <button key={d} class={settings.display === d ? 'on' : ''} onClick={() => applySettings({ display: d, digits })}>{d}</button>)}
          </div>
        </div>
        {(settings.display === 'Fix' || settings.display === 'Sci') ? (
          <div class="setting-row">
            <div><div class="label">位数</div><div class="hint">Fix 0–9 / Sci 1–10</div></div>
            <div class="setting-control">
              {Array.from({ length: settings.display === 'Fix' ? 10 : 10 }, (_, i) => i + (settings.display === 'Fix' ? 0 : 1)).map((d) => (
                <button key={d} class={settings.digits === d ? 'on' : ''} onClick={() => { setDigits(d); applySettings({ digits: d }) }}>{d}</button>
              ))}
            </div>
          </div>
        ) : null}
        <div class="setting-row">
          <div><div class="label">分数结果</div><div class="hint">带分数 / 假分数</div></div>
          <div class="setting-control">
            <button class={settings.fraction === 'improper' ? 'on' : ''} onClick={() => applySettings({ fraction: 'improper' })}>假分数</button>
            <button class={settings.fraction === 'mixed' ? 'on' : ''} onClick={() => applySettings({ fraction: 'mixed' })}>带分数</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">工程符号</div><div class="hint">结果使用 k/M/G…</div></div>
          <div class="setting-control">
            <button class={!settings.eng ? 'on' : ''} onClick={() => applySettings({ eng: false })}>关</button>
            <button class={settings.eng ? 'on' : ''} onClick={() => applySettings({ eng: true })}>开</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">复数结果</div><div class="hint">代数形式 / 极坐标</div></div>
          <div class="setting-control">
            <button class={settings.complexFormat === 'rect' ? 'on' : ''} onClick={() => applySettings({ complexFormat: 'rect' })}>a+bi</button>
            <button class={settings.complexFormat === 'polar' ? 'on' : ''} onClick={() => applySettings({ complexFormat: 'polar' })}>r∠θ</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">小数点</div><div class="hint">句点 / 逗号</div></div>
          <div class="setting-control">
            <button class={settings.decimalPoint === '.' ? 'on' : ''} onClick={() => applySettings({ decimalPoint: '.' })}>.</button>
            <button class={settings.decimalPoint === ',' ? 'on' : ''} onClick={() => applySettings({ decimalPoint: ',' })}>,</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">数字分隔符</div><div class="hint">三位分组</div></div>
          <div class="setting-control">
            <button class={!settings.digitSeparator ? 'on' : ''} onClick={() => applySettings({ digitSeparator: false })}>关</button>
            <button class={settings.digitSeparator ? 'on' : ''} onClick={() => applySettings({ digitSeparator: true })}>开</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="label">统计频率列</div><div class="hint">Freq</div></div>
          <div class="setting-control">
            <button class={!settings.statFreq ? 'on' : ''} onClick={() => applySettings({ statFreq: false })}>关</button>
            <button class={settings.statFreq ? 'on' : ''} onClick={() => applySettings({ statFreq: true })}>开</button>
          </div>
        </div>
        <div class="setting-row" style="border:0">
          <div><div class="label">复位</div><div class="hint">清空变量与历史</div></div>
          <div class="setting-control">
            <button class="warn" onClick={resetAll}>设置 & 数据</button>
          </div>
        </div>
      </div>
      <div class="note" style="margin-top:8px">
        本应用按 Casio fx-999CN CW 的功能规格实现：12 个计算应用、47 个科学常数、40 条单位换算、7 种分布、7 种回归、2–4 元联立方程、2–4 次多项式与不等式、4×4 矩阵、2/3 维向量、32 位基数计算、45×5 数据表格。
      </div>
    </Frame>
  )
}
