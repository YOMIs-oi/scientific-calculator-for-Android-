import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(200)
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
const fields = (sel) => page.locator(sel)
const result = async () => (await page.locator('.result-wrap').innerText()).replace(/\s+/g, ' ').trim()
let pass = 0, fail = 0
const check = (name, ok, detail = '') => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`) }
const clear = async () => { await key('AC').click(); await page.waitForTimeout(30) }
const shiftKey = async (name) => { await key('SHIFT').click(); await key(name).click(); await page.waitForTimeout(30) }

// Fraction: 1/2
await clear(); await key('分数').click()
await page.keyboard.type('1')
await page.locator('.rich-frac-bottom').click(); await page.keyboard.type('2')
await key('=').click(); await page.waitForTimeout(120)
check('fraction 1/2 via template', (await result()).includes('S⇔D') && !(await result()).includes('错误'), await result())
await page.screenshot({ path: 'docs/screenshots/rich-fraction-result.png' })

// Mixed: 1 2/3
await clear(); await shiftKey('分数')
await page.keyboard.type('1')
await page.locator('.rich-mixed .rich-frac-top').click(); await page.keyboard.type('2')
await page.locator('.rich-mixed .rich-frac-bottom').click(); await page.keyboard.type('3')
await key('=').click(); await page.waitForTimeout(120)
let r = await result()
check('mixed 1 2/3 via template', !r.includes('错误'), r)
await key('转换').click(); await page.waitForTimeout(150)
r = await result()
check('mixed -> decimal 1.666…', r.includes('1.666'), r)

// Definite integral: ∫_0^1 x² dx = 1/3
await clear(); await shiftKey('×')
await key('x').click(); await key('x²').click()
await page.locator('.rich-integral .rich-int-lower').click(); await page.keyboard.type('0')
await page.locator('.rich-integral .rich-int-upper').click(); await page.keyboard.type('1')
await key('=').click(); await page.waitForTimeout(500)
r = await result()
check('integral x² from 0 to 1', r.includes('0.333') && !r.includes('错误'), r)

// Derivative: d/dx(x²) at x=2 = 4
await clear(); await shiftKey('÷')
await key('x').click(); await key('x²').click()
await page.locator('.rich-deriv-at').click(); await page.keyboard.type('2')
await key('=').click(); await page.waitForTimeout(300)
r = await result()
check('derivative x² at x=2', r.includes('4') && !r.includes('错误'), r)

// DMS template: 1°30′0″ = 1.5
await clear(); await shiftKey('x')
await page.keyboard.type('1')
await page.locator('.rich-dms-field').nth(1).click(); await page.keyboard.type('30')
await page.locator('.rich-dms-field').nth(2).click(); await page.keyboard.type('0')
await key('=').click(); await page.waitForTimeout(200)
r = await result()
check('DMS 1°30′0″', r.includes('1.5') && !r.includes('错误'), r)

// 3D: 7/3 then S<->D
await clear(); await key('分数').click(); await key('7').click()
await page.locator('.rich-frac-bottom').click(); await key('3').click(); await key('=').click(); await page.waitForTimeout(120)
r = await result()
check('7/3 template', !r.includes('错误'), r)

console.log(`SUMMARY: ${pass}/${pass + fail} passed`)
console.log(`ERRORS: ${errors.length ? errors.join('; ') : 'none'}`)
await browser.close()
process.exit(fail || errors.length ? 1 : 0)
