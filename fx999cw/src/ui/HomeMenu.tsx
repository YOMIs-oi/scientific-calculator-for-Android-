export type Screen =
  | 'home' | 'calc' | 'stats' | 'dist' | 'table' | 'equation' | 'ineq'
  | 'complex' | 'base' | 'matrix' | 'vector' | 'ratio' | 'sheet' | 'settings' | 'tutorial'

export const APPS: Array<{ id: Screen; name: string; glyph: string; desc: string; accent: string }> = [
  { id: 'calc', name: '计算', glyph: '×÷', desc: '基本算术、函数、分数', accent: '#d9772a' },
  { id: 'stats', name: '统计', glyph: 'Σ', desc: '单/双变量与回归', accent: '#3f7fbf' },
  { id: 'dist', name: '分布', glyph: 'φ', desc: '7 种概率分布', accent: '#8a5cc7' },
  { id: 'sheet', name: '数据表格', glyph: '▦', desc: '45×5 电子表格', accent: '#2f8f7a' },
  { id: 'table', name: '函数表格', glyph: 'f(x)', desc: 'f/g 数值表', accent: '#5b8c3e' },
  { id: 'equation', name: '方程', glyph: 'x=', desc: '联立、多项式、SOLVE', accent: '#b8862f' },
  { id: 'ineq', name: '不等式', glyph: '≤', desc: '2–4 次不等式', accent: '#c05a5a' },
  { id: 'complex', name: '复数', glyph: 'i', desc: 'a+bi / r∠θ', accent: '#7a62c9' },
  { id: 'base', name: '基数', glyph: '0x', desc: '2/8/10/16 进制', accent: '#2f8fa8' },
  { id: 'matrix', name: '矩阵', glyph: '[ ]', desc: '最大 4×4', accent: '#6b7c8f' },
  { id: 'vector', name: '向量', glyph: '→', desc: '2/3 维向量', accent: '#3f78a8' },
  { id: 'ratio', name: '比例', glyph: ':', desc: 'A:B=X:D', accent: '#c06a8a' },
]

export function HomeMenu(props: { onOpen: (s: Screen) => void }) {
  return (
    <div class="lcd lcd-home home-screen" style="flex:1">
      <div class="lcd-status">
        <span class="badge on">HOME</span>
        <span class="spacer" />
        <span>SCIENTIFIC</span>
      </div>

      <div class="home-hero">
        <div class="home-kicker">SCIENTIFIC · 12 APPS</div>
        <h2>选择计算应用</h2>
        <p>基础计算 · 统计 · 方程 · 矩阵 · 数据表格</p>
      </div>

      <div class="home-grid">
        {APPS.map((a) => (
          <button
            class="home-item"
            key={a.id}
            style={`--accent:${a.accent}`}
            onClick={() => props.onOpen(a.id)}
            title={a.desc}
          >
            <span class="home-icon">{a.glyph}</span>
            <span class="name">{a.name}</span>
            <span class="home-desc">{a.desc}</span>
          </button>
        ))}
      </div>

      <button class="tutorial-cta" onClick={() => props.onOpen('tutorial')}>
        <span class="tut-q">?</span>
        <span class="tut-cta-text">
          <b>使用教程</b>
          <small>按键说明 · 反三角 · 12 个应用</small>
        </span>
        <span class="tut-chev">›</span>
      </button>

      <div class="home-foot">
        <button class="btn ghost small" onClick={() => props.onOpen('settings')}>设置</button>
        <span class="note">共 12 个计算应用 · 点按进入</span>
      </div>
    </div>
  )
}
