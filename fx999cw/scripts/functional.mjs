import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'zh-CN',
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`)
}

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(300)

async function home() {
  await page.locator('.icon-btn', { hasText: '主页' }).click()
  await page.waitForTimeout(150)
}
async function open(name) {
  await page.locator('.home-item', { hasText: name }).first().click()
  await page.waitForTimeout(200)
}
async function bodyText() {
  return (await page.locator('.lcd').first().innerText()).replace(/\s+/g, ' ')
}

// ---- calculator: 1+2, sqrt, fraction
await open('计算')
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
await key('AC').click()
for (const n of ['1', '+', '2', '=']) await key(n).click()
let t = await bodyText()
check('calc 1+2=3', /3/.test(t) && !/错误/.test(t), t.slice(-40))

await key('AC').click()
for (const n of ['√', '2', '=']) await key(n).click()
t = await bodyText()
check('calc sqrt(2)', t.includes('1.414213562'), t.slice(-50))

await key('AC').click()
await key('分数').click(); await key('2').click()
await page.locator('.rich-frac-bottom').click(); await key('3').click(); await key('=').click()
t = await bodyText()
check('calc 2/3 fraction', t.includes('2') && t.includes('3') && !t.includes('错误'), t.slice(-40))

// S<=>D
await key('转换').click()
t = await bodyText()
check('S<=>D works', t.includes('0.666'), t.slice(-40))

// ---- statistics
await home(); await open('统计')
const statInputs = page.locator('table.grid input')
await statInputs.nth(0).fill('1')
await statInputs.nth(1).fill('2')
await statInputs.nth(2).fill('3')
await page.getByRole('button', { name: '计算', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('stats mean 2', t.includes('x̄') && t.includes('2') && !t.includes('错误'), t.slice(0, 160))

// ---- distribution
await home(); await open('分布')
await page.getByRole('button', { name: '正态累积分布', exact: true }).click()
await page.waitForTimeout(150)
await page.getByRole('button', { name: '计算', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('normal CDF(-1,1)', t.includes('0.682'), t.slice(0, 160))

// ---- equation
await home(); await open('方程')
await page.getByRole('button', { name: '求解', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('linear solve', t.includes('x') && t.includes('0') && !t.includes('错误'), t.slice(0, 160))

await home(); await open('方程')
await page.getByRole('button', { name: '多项式', exact: true }).click()
await page.waitForTimeout(150)
const polyInputs = page.locator('.lcd-scroll .form-grid input')
await polyInputs.nth(2).fill('-4')
await page.getByRole('button', { name: '求解', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('poly roots ±2', t.includes('2') && !t.includes('错误'), t.slice(0, 220))

// ---- matrix det
await home(); await open('矩阵')
await page.getByRole('button', { name: 'det', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('matrix det runs', !t.includes('错误'), t.slice(0, 160))

// ---- table
await home(); await open('函数表格')
await page.getByRole('button', { name: '生成表格', exact: true }).click()
await page.waitForTimeout(250)
const tableRows = await page.locator('table.grid tbody tr').count()
t = await bodyText()
check('table rows 5', tableRows === 5, `rows=${tableRows}`)
check('table x^2 values', t.includes('25'), t.slice(0, 120))

// ---- base-n
await home(); await open('基数')
await page.getByRole('button', { name: '1', exact: true }).click()
await page.getByRole('button', { name: '+', exact: true }).click()
await page.getByRole('button', { name: '2', exact: true }).click()
await page.locator('.btn', { hasText: '=' }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('base-n 1+2=3', /(^|\s)3(\s|$)/.test(t) && !t.includes('错误'), t.slice(0, 120))

// ---- spreadsheet
await home(); await open('数据表格')
const sheetInputs = page.locator('table.grid input')
await sheetInputs.nth(0).fill('1')
await sheetInputs.nth(5).fill('2')
await sheetInputs.nth(10).fill('=A1+A2')
await page.getByRole('button', { name: '重新计算', exact: true }).click()
await page.waitForTimeout(250)
t = await bodyText()
check('sheet A1+A2=3', t.includes('3') && !t.includes('ERR'), t.slice(0, 160))

// ---- statistics 2-variable regression
await home(); await open('统计')
await page.getByRole('button', { name: '双变量', exact: true }).click()
await page.waitForTimeout(150)
const twoInputs = page.locator('table.grid input')
const pairs = [[0, '1', '3'], [2, '2', '5'], [4, '3', '7']]
for (const [i, x, y] of pairs) {
  await twoInputs.nth(i).fill(x)
  await twoInputs.nth(i + 1).fill(y)
}
await page.getByRole('button', { name: '计算', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('linear regression a=1 b=2', t.includes('a') && t.includes('1') && t.includes('2') && !t.includes('错误'), t.slice(-140))

// ---- matrix inverse
await home(); await open('矩阵')
const mInputs = page.locator('.matrix-editor input')
for (const [i, v] of [[0, '1'], [1, '2'], [2, '3'], [3, '4']]) await mInputs.nth(i).fill(v)
await page.getByRole('button', { name: '保存 MatA', exact: true }).click()
await page.getByRole('button', { name: '逆', exact: true }).click()
await page.waitForTimeout(250)
t = await bodyText()
check('matrix inverse', t.includes('-2') && t.includes('1.5'), t.slice(-120))

// ---- vector dot / cross
await home(); await open('向量')
const vInputs = page.locator('.matrix-editor input')
await vInputs.nth(0).fill('1'); await vInputs.nth(1).fill('0'); await vInputs.nth(2).fill('0')
await page.getByRole('button', { name: '保存 VctA', exact: true }).click()
await page.getByRole('button', { name: 'VctB', exact: true }).click()
await page.waitForTimeout(100)
await vInputs.nth(0).fill('0'); await vInputs.nth(1).fill('1'); await vInputs.nth(2).fill('0')
await page.getByRole('button', { name: '保存 VctB', exact: true }).click()
await page.getByRole('button', { name: '叉积', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('vector cross = k', t.includes('Cross') && t.includes('1'), t.slice(-100))

// ---- inequality
await home(); await open('不等式')
const iqInputs = page.locator('.form-grid input')
await iqInputs.nth(2).fill('-4')
await page.getByRole('button', { name: '<', exact: true }).click()
await page.getByRole('button', { name: '求解', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('inequality -2<x<2', t.includes('-2<x<2'), t.slice(-80))

// ---- ratio
await home(); await open('比例')
const rInputs = page.locator('.form-grid input')
await rInputs.nth(0).fill('1'); await rInputs.nth(1).fill('2'); await rInputs.nth(2).fill('4')
await page.getByRole('button', { name: '求 X', exact: true }).click()
await page.waitForTimeout(150)
t = await bodyText()
check('ratio X=2', t.includes('X') && t.includes('2'), t.slice(-60))

// ---- distribution list mode
await home(); await open('分布')
await page.getByRole('button', { name: '二项概率密度', exact: true }).click()
await page.getByRole('button', { name: '列表', exact: true }).click()
await page.waitForTimeout(150)
const distInputs = page.locator('.field input')
await distInputs.nth(0).fill('2')
await distInputs.nth(1).fill('0.5')
await distInputs.nth(2).fill('0 1 2')
await page.getByRole('button', { name: '计算', exact: true }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('binomial list', t.includes('0.25') && !t.includes('错误'), t.slice(-100))

// ---- SOLVE
await home(); await open('方程')
await page.getByRole('button', { name: 'SOLVE', exact: true }).click()
await page.waitForTimeout(120)
const solveInputs = page.locator('.field input')
await solveInputs.nth(0).fill('x²-4=0')
await solveInputs.nth(1).fill('3')
await page.getByRole('button', { name: 'SOLVE', exact: true }).last().click()
await page.waitForTimeout(250)
t = await bodyText()
check('SOLVE x²-4=0 -> 2', t.includes('2') && !t.includes('错误'), t.slice(-100))

// ---- settings
await home()
await page.locator('.icon-btn', { hasText: '⚙' }).click()
await page.waitForTimeout(200)
t = await bodyText()
check('settings render', t.includes('角度单位') && t.includes('复位'), t.slice(0, 120))

console.log('\nERRORS:', errors.length ? errors.join('\n') : 'none')
const failed = results.filter((r) => !r.ok)
console.log(`SUMMARY: ${results.length - failed.length}/${results.length} passed`)
await browser.close()
process.exit(failed.length ? 1 : 0)

