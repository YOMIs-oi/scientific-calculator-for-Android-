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

export function HomeMenu(props: { onOpen: (s: Screen) => void; angle?: string; display?: string }) {
  const angleLabel = props.angle === 'Rad' ? 'RAD' : props.angle === 'Grad' ? 'GRAD' : 'DEG'
  return (
    <div class="lcd lcd-home home-screen" style="flex:1">
      <div class="home-hero">
        <img class="home-mascot" src="./icons/icon-192.png" alt="计算器机娘" onClick={() => props.onOpen('calc')} />
        <div class="home-hero-copy">
          <div class="home-kicker">
            <span class="home-pill">12 APPS</span>
            <span class="home-pill subtle">{angleLabel}</span>
            {props.display ? <span class="home-pill subtle">{props.display}</span> : null}
          </div>
          <h2>选择计算应用</h2>
          <p>科学计算 · 统计回归 · 方程矩阵 · 电子表格</p>
        </div>
        <button class="home-quick-btn" onClick={() => props.onOpen('calc')} title="进入计算">
          计算 ›
        </button>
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
          <b>使用教程与快捷指南</b>
          <small>SHIFT 副功能 · 反三角 · 模板输入 · 12 应用速查</small>
        </span>
        <span class="tut-chev">›</span>
      </button>

      <div class="home-foot">
        <button class="btn ghost small" onClick={() => props.onOpen('settings')}>⚙ 设置</button>
        <span class="note">完全离线 · 数据自动保存</span>
      </div>
    </div>
  )
}
