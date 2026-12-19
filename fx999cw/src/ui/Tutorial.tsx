interface Section {
  id: string
  num: string
  title: string
  body: any
}

const SECTIONS: Section[] = [
  {
    id: 'tut-basic',
    num: '1',
    title: '三步开始',
    body: (
      <>
        <ol>
          <li>用数字和 <span class="tut-key">+ − × ÷</span> 输入算式，例如 <code>1+2×3</code>。</li>
          <li>按 <span class="tut-key">EXE</span>，结果显示在下方。</li>
          <li>直接点击算式中要修改的位置移动光标，按 <span class="tut-key">DEL</span> 修改。</li>
          <li>屏幕右侧的 <span class="tut-key">▲</span> <span class="tut-key">▼</span> 可翻看上一个 / 下一个计算记录。</li>
        </ol>
        <div class="tut-example">1+2×3 = 7　　√(2) = 1.414213562　　(1+2)! = 6</div>
      </>
    ),
  },
  {
    id: 'tut-shift',
    num: '2',
    title: 'SHIFT 副功能',
    body: (
      <>
        <ul>
          <li>先按 <span class="tut-key">SHIFT</span> 再按 <span class="tut-key">sin</span>，输入 <b>sin⁻¹</b>；屏幕左上角 S 会亮起。</li>
          <li>键帽左上角的蓝色小字都是 SHIFT 副功能：<b>SHIFT + 4/5/6 = A/B/C</b>，<b>SHIFT + 1/2/3 = D/E/F</b>，<b>SHIFT + 0 / . / ×10ˣ = x / y / z</b>。</li>
          <li><b>SHIFT + 7/8/9 = π / ∠ / i</b>；<b>SHIFT + 分数 = 带分数</b>，<b>SHIFT + × = 定积分</b>，<b>SHIFT + ÷ = 求导</b>。</li>
          <li>SHIFT 只影响下一次按键，按完自动复位。</li>
        </ul>
      </>
    ),
  },
  {
    id: 'tut-inverse',
    num: '3',
    title: '反三角在哪里？',
    body: (
      <>
        <p>三种方式任选一种：</p>
        <ol>
          <li>按 <span class="tut-key">函数</span>，第一组「反三角函数」里点 <b>sin⁻¹</b> / <b>cos⁻¹</b> / <b>tan⁻¹</b>。</li>
          <li>按 <span class="tut-key">SHIFT</span> + <span class="tut-key">sin</span> / <span class="tut-key">cos</span> / <span class="tut-key">tan</span>。</li>
          <li>直接输入 <code>sin⁻¹(0.5)</code> 或 <code>arcsin(0.5)</code>。</li>
        </ol>
        <div class="tut-example">度：sin⁻¹(0.5) = 30　　cos⁻¹(0) = 90　　tan⁻¹(1) = 45</div>
        <p class="tut-note">结果是弧度时，到「设置 → 角度单位」切换为度（Deg）。</p>
      </>
    ),
  },
  {
    id: 'tut-menu',
    num: '4',
    title: '函数 vs 目录',
    body: (
      <>
        <ul>
          <li><b>函数</b>：快捷面板。反三角、积分/求和/求导、数值、复数、矩阵/向量都在这里，常用项一点就插入。</li>
          <li><b>目录</b>：完整目录，分「函数 / 科学常数 / 单位换算 / 变量」四个标签。</li>
        </ul>
        <p class="tut-note">两者不是同一个页面：函数偏快捷，目录偏全量。</p>
      </>
    ),
  },
  {
    id: 'tut-format',
    num: '5',
    title: '分数、小数与格式',
    body: (
      <>
        <ul>
          <li>按 <span class="tut-key">分数</span>，输入行出现上下两个方框：先填分子，点下方框切到分母。按 <span class="tut-key">EXE</span> 计算；按 <span class="tut-key">转换</span> 在分数与小数间切换。</li>
          <li>先按 <span class="tut-key">SHIFT</span> 再按 <span class="tut-key">分数</span>，出现整数、分子、分母三个方框，用来输入带分数。</li>
          <li>按 <span class="tut-key">工具</span> 切换假分数/带分数、工程符号、六十进制，或做质因数分解。</li>
        </ul>
        <div class="tut-example">7/3 = 7/3 ⇔ 2.333333333　（工具里可改为 2 1/3）</div>
      </>
    ),
  },
  {
    id: 'tut-apps',
    num: '6',
    title: '12 个应用怎么选',
    body: (
      <div class="tut-apps">
        <div><b>计算</b> 四则、函数、微积分</div>
        <div><b>统计</b> 单/双变量、7 种回归</div>
        <div><b>分布</b> 二项/正态/逆正态/泊松</div>
        <div><b>数据表格</b> 45×5 电子表格</div>
        <div><b>函数表格</b> f(x)/g(x) 数值表</div>
        <div><b>方程</b> 联立、多项式、SOLVE</div>
        <div><b>不等式</b> 2–4 次不等式</div>
        <div><b>复数</b> a+bi / r∠θ</div>
        <div><b>基数</b> 2/8/10/16 进制</div>
        <div><b>矩阵</b> 最大 4×4、逆/行列式</div>
        <div><b>向量</b> 点积/叉积/夹角</div>
        <div><b>比例</b> A:B=X:D / A:B=C:X</div>
      </div>
    ),
  },
  {
    id: 'tut-examples',
    num: '7',
    title: '常用示例',
    body: (
      <>
        <div class="tut-example">sin(30) = 0.5　　log(2,8) = 3　　5! = 120</div>
        <div class="tut-example">∫(x²,0,1) = 0.3333333333　　Σ(x²,1,5) = 55</div>
        <div class="tut-example">100+10% = 110　　16→A，A×2 = 32</div>
        <p class="tut-note">积分用 SHIFT + ×，求导用 SHIFT + ÷；完整模板也可在「函数」面板找到。</p>
      </>
    ),
  },
  {
    id: 'tut-settings',
    num: '8',
    title: '设置与结果标记',
    body: (
      <>
        <ul>
          <li><b>角度单位</b>：度 / 弧度 / 百分度。</li>
          <li><b>显示格式</b>：Norm1 / Norm2 / Fix / Sci。</li>
          <li><b>工程符号</b>：结果使用 k / M / G 等符号；<b>复数结果</b>：a+bi 或 r∠θ。</li>
        </ul>
        <p>结果下方 <b>≈ 近似值</b> 表示 10 位有效数字的近似显示；<b>S⇔D</b> 表示可切换精确分数与小数。</p>
      </>
    ),
  },
]

function jump(id: string) {
  const el = document.getElementById(id)
  const box = el?.closest('.lcd-scroll') as HTMLElement | null
  if (!el || !box) return
  const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 42
  box.scrollTo({ top, behavior: 'smooth' })
}

export function TutorialApp({ onHome }: { onHome: () => void }) {
  return (
    <div class="lcd lcd-home tutorial-screen" style="flex:1">
      <div class="lcd-status">
        <span class="badge on">教程</span>
        <span class="spacer" />
        <span>3 分钟上手</span>
      </div>

      <div class="lcd-scroll tutorial-body">
        <section class="tut-hero-card">
          <div class="tut-hero-kicker">QUICK START</div>
          <h2>3 分钟上手 科学计算器</h2>
          <p>
            输入表达式后按 <span class="tut-key">=</span> 得到结果；
            <span class="tut-key">DEL</span> 删一个字符，<span class="tut-key">AC</span> 全部清空。
          </p>
          <div class="tut-tip">第一次用先看「反三角在哪里」和「功能 vs 目录」，其余用到时再查。</div>
        </section>

        <div class="tut-nav">
          <button onClick={() => jump('tut-basic')}>基础</button>
          <button onClick={() => jump('tut-shift')}>SHIFT</button>
          <button onClick={() => jump('tut-inverse')}>反三角</button>
          <button onClick={() => jump('tut-menu')}>功能/目录</button>
          <button onClick={() => jump('tut-apps')}>应用</button>
        </div>

        {SECTIONS.map((s, i) => (
          <details class="tut-card tut-acc" id={s.id} open={i === 0 || i === 2}>
            <summary>
              <span class="tut-num">{s.num}</span>
              <span class="tut-title">{s.title}</span>
              <span class="tut-arrow">›</span>
            </summary>
            <div class="tut-content">{s.body}</div>
          </details>
        ))}

        <div class="tut-end">— 教程结束 · 按左上角「主页」返回 —</div>
      </div>

      <div class="row" style="padding-top:4px">
        <button class="btn" onClick={onHome}>返回主屏幕</button>
        <span class="note" style="margin-left:auto">按键说明 · 反三角 · 12 个应用</span>
      </div>
    </div>
  )
}
