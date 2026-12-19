import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(250)
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(200)

const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
const input = async () => (await page.locator('.input-line').innerText()).replace(/\s+/g, '')
const result = async () => (await page.locator('.result-wrap').innerText()).replace(/\s+/g, ' ').trim()
const checks = []
const check = (name, ok, detail = '') => {
  checks.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`)
}
const clear = async () => { await key('AC').click(); await page.waitForTimeout(30) }
const pressShift = async (name) => { await key('SHIFT').click(); await key(name).click(); await page.waitForTimeout(30) }

// 1. inventory
const inventory = await page.evaluate(() => [...document.querySelectorAll('.keypad button[data-key]')].map((b) => b.getAttribute('data-key')))
check('keypad has 37 keys', inventory.length === 37, String(inventory.length))
check('keypad has no ALPHA key', !inventory.includes('ALPHA'))
check('keypad data-key values unique', new Set(inventory).size === inventory.length)

// 2. main insert keys
const inserts = [
  ['0', '0'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7'], ['8', '8'], ['9', '9'],
  ['.', '.'], ['+', '+'], ['−', '−'], ['×', '×'], ['÷', '÷'], ['(', '('], [')', ')'],
  ['x', 'x'], ['(−)', '−'], ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['log', 'log('],
  ['x²', '²'], ['√', '√('], ['x^', '^'], ['×10ˣ', '×10^('],
]
for (const [name, expected] of inserts) {
  await clear(); await key(name).click(); await page.waitForTimeout(25)
  const got = await input()
  check(`main key insert ${name}`, got === expected, JSON.stringify(got))
}

// 3. SHIFT text inserts
const shifts = [
  ['√', '∛('], ['x^', 'root('], ['x²', '⁻¹'], ['log', 'ln('], ['(−)', 'e'],
  ['sin', 'sin⁻¹('], ['cos', 'cos⁻¹('], ['tan', 'tan⁻¹('], [')', ','],
  ['7', 'π'], ['8', '∠'], ['9', 'i'], ['4', 'A'], ['5', 'B'], ['6', 'C'],
  ['1', 'D'], ['2', 'E'], ['3', 'F'], ['0', 'x'], ['.', 'y'], ['×10ˣ', 'z'],
  ['+', 'nPr('], ['−', 'nCr('], ['=', 'Ans'],
]
for (const [name, expected] of shifts) {
  await clear(); await pressShift(name)
  const got = await input()
  check(`SHIFT + ${name}`, got === expected, JSON.stringify(got))
}
await clear(); await pressShift('x')
check('SHIFT + x -> DMS template', (await page.locator('.rich-dms').count()) === 1 && (await page.locator('.rich-dms-field').count()) === 3)
await clear(); await pressShift('分数')
check('SHIFT + 分数 -> mixed template', (await page.locator('.rich-mixed').count()) === 1 && (await page.locator('.rich-mixed .rich-field').count()) === 3)
await clear(); await pressShift('×')
check('SHIFT + × -> integral template', (await page.locator('.rich-integral').count()) === 1 && (await page.locator('.rich-integral .rich-field').count()) === 3)
await clear(); await pressShift('÷')
check('SHIFT + ÷ -> derivative template', (await page.locator('.rich-deriv').count()) === 1 && (await page.locator('.rich-deriv .rich-field').count()) === 2)

// 4. SHIFT / ALPHA modifier state
await clear(); await key('SHIFT').click(); await page.waitForTimeout(30)
check('SHIFT toggles on', await key('SHIFT').evaluate((el) => el.classList.contains('active')))
await key('SHIFT').click(); await page.waitForTimeout(30)
check('SHIFT toggles off', !(await key('SHIFT').evaluate((el) => el.classList.contains('active'))))

// 5. actions
await clear(); for (const n of ['1', '2', '3']) await key(n).click(); await key('DEL').click(); await page.waitForTimeout(30)
check('DEL deletes last character', (await input()) === '12', JSON.stringify(await input()))
await key('AC').click(); await page.waitForTimeout(30)
check('AC clears input', (await input()) === '')
for (const n of ['1', '+', '2', '=']) await key(n).click(); await page.waitForTimeout(80)
check('EXE evaluates', (await result()).includes('3'), await result())
await clear(); await pressShift('DEL'); await page.waitForTimeout(80)
check('SHIFT + DEL insert-mode notice', (await page.locator('.toast').innerText().catch(() => '')).includes('插入模式'))

// 6. calculations
async function calc(steps, expected, label) {
  await clear()
  for (const step of steps) {
    if (Array.isArray(step) && step[0] === 'shift') await pressShift(step[1])
    else await key(step).click()
    await page.waitForTimeout(12)
  }
  await page.waitForTimeout(100)
  const got = await result()
  const norm = got.replace(/\s+/g, '').replace(/−/g, '-')
  const want = expected.replace(/\s+/g, '').replace(/−/g, '-')
  check(label, norm.includes(want) && !got.includes('错误'), got.slice(0, 110))
}
await calc(['1', '+', '2', '×', '3', '='], '7', '1+2×3 = 7')
await calc(['(', '1', '+', '2', ')', '×', '3', '='], '9', '(1+2)×3 = 9')
await calc(['√', '9', '='], '3', '√9 = 3')
await calc(['2', 'x²', '='], '4', '2² = 4')
await calc(['2', 'x^', '3', '='], '8', '2³ = 8')
await calc([['shift', '√'], '8', '='], '2', '∛8 = 2')
await calc([['shift', 'x^'], '8', ['shift', ')'], '3', '='], '2', 'root(8,3) = 2')
await calc(['log', '1', '0', '0', '='], '2', 'log(100) = 2')
await calc([['shift', 'log'], ['shift', '(−)'], '='], '1', 'ln(e) = 1')
await calc(['sin', '3', '0', '='], '0.5', 'sin(30°) = 0.5')
await calc([['shift', 'sin'], '0', '.', '5', '='], '30', 'sin⁻¹(0.5) = 30°')
await calc([['shift', '7'], '='], '3.14159', 'π via SHIFT+7')
await calc([['shift', '(−)'], '='], '2.71828', 'e via SHIFT+(−)')
await calc(['2', '×10ˣ', '3', '='], '2000', '2×10³ = 2000')
await calc([['shift', '(−)'], 'x^', '1', '='], '2.71828', 'e¹ = 2.71828…')
await calc([['shift', '9'], 'x²', '='], '-1', 'i² = −1')
await calc([['shift', '+'], '5', ['shift', ')'], '2', '='], '20', 'nPr(5,2) = 20')
await calc([['shift', '−'], '5', ['shift', ')'], '2', '='], '10', 'nCr(5,2) = 10')

// Ans via SHIFT+=
await clear(); for (const n of ['2', '+', '3', '=']) await key(n).click(); await page.waitForTimeout(80)
await pressShift('='); await key('×').click(); await key('2').click(); await key('=').click(); await page.waitForTimeout(100)
check('SHIFT + EXE inserts Ans', (await result()).includes('10') && !(await result()).includes('错误'), (await result()).slice(0, 80))

// 7. template calculations
async function field(selector, n, text) {
  await page.locator(selector).nth(n).click()
  await page.keyboard.type(text)
}
await clear(); await key('分数').click(); await page.keyboard.type('1'); await field('.rich-frac-bottom', 0, '2'); await key('=').click(); await page.waitForTimeout(100)
let r = await result()
check('fraction template 1/2', r.includes('S⇔D') && !r.includes('错误'), r)
await key('转换').click(); await page.waitForTimeout(100)
check('fraction 1/2 → decimal 0.5', (await result()).includes('0.5'), await result())

await clear(); await pressShift('分数'); await page.keyboard.type('1'); await field('.rich-mixed .rich-frac-top', 0, '2'); await field('.rich-mixed .rich-frac-bottom', 0, '3'); await key('=').click(); await page.waitForTimeout(100)
check('mixed template 1 2/3', !(await result()).includes('错误'), await result())
await key('转换').click(); await page.waitForTimeout(100)
check('mixed 1 2/3 → decimal 1.666…', (await result()).includes('1.666'), await result())

await clear(); await pressShift('×'); await key('x').click(); await key('x²').click(); await field('.rich-int-lower', 0, '0'); await field('.rich-int-upper', 0, '1'); await key('=').click(); await page.waitForTimeout(400)
check('definite integral ∫₀¹x²dx', (await result()).includes('0.333') && !(await result()).includes('错误'), await result())

await clear(); await pressShift('÷'); await key('x').click(); await key('x²').click(); await field('.rich-deriv-at', 0, '2'); await key('=').click(); await page.waitForTimeout(200)
check('derivative d/dx(x²)|x=2 = 4', (await result()).includes('4') && !(await result()).includes('错误'), await result())

await clear(); await pressShift('x'); await page.keyboard.type('1'); await field('.rich-dms-field', 1, '30'); await field('.rich-dms-field', 2, '0'); await key('=').click(); await page.waitForTimeout(150)
check('DMS 1°30′0″ = 1.5', (await result()).includes('1.5') && !(await result()).includes('错误'), await result())

// 8. S<->D
await clear(); await key('分数').click(); await key('7').click(); await page.locator('.rich-frac-bottom').click(); await key('3').click(); await key('=').click(); await page.waitForTimeout(120)
const beforeSD = await result()
await key('转换').click(); await page.waitForTimeout(150)
const afterSD = await result()
check('转换 toggles fraction to decimal', beforeSD !== afterSD && afterSD.includes('2.333'), `${beforeSD.slice(0, 40)} → ${afterSD.slice(0, 60)}`)

// 9. SHIFT+转换 replay
await clear(); for (const n of ['1', '+', '2', '=']) await key(n).click(); await page.waitForTimeout(80)
await clear(); for (const n of ['3', '+', '4', '=']) await key(n).click(); await page.waitForTimeout(80)
await clear(); await pressShift('转换'); await page.waitForTimeout(100)
check('SHIFT + 转换 recalls previous calculation', (await input()) === '3+4' && (await result()).includes('7'), `${await input()} :: ${await result()}`)

// 10. sheets
for (const [name, marker] of [['函数', '.sheet'], ['目录', '.catalog-tabs'], ['变量', '.sheet input'], ['工具', '.sheet .seg']]) {
  await clear(); await key(name).click(); await page.waitForTimeout(100)
  const opened = await page.locator(marker).first().isVisible().catch(() => false)
  check(`${name} opens sheet`, opened)
  const close = page.locator('.sheet .btn', { hasText: '关闭' }).last()
  if (await close.count()) await close.click()
  await page.waitForTimeout(80)
}

// 11. apps
await page.locator('.icon-btn', { hasText: '主页' }).click(); await page.waitForTimeout(150)
const appCards = page.locator('.home-item')
const appCount = await appCards.count()
check('home has 12 apps', appCount === 12, String(appCount))
for (let i = 0; i < appCount; i++) {
  const name = (await appCards.nth(i).locator('.name').innerText()).trim()
  await appCards.nth(i).click(); await page.waitForTimeout(120)
  const hasPage = await page.locator('.lcd').first().isVisible().catch(() => false)
  check(`open app: ${name}`, hasPage)
  await page.locator('.icon-btn', { hasText: '主页' }).click(); await page.waitForTimeout(100)
}

const failed = checks.filter((c) => !c.ok)
console.log(`SUMMARY: ${checks.length - failed.length}/${checks.length} passed`)
console.log(`ERRORS: ${errors.length ? errors.join(' | ') : 'none'}`)
if (failed.length) console.log('FAILED: ' + failed.map((f) => f.name).join(', '))
await browser.close()
process.exit(failed.length || errors.length ? 1 : 0)
