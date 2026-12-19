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
const shiftKey = async (name) => { await key('SHIFT').click(); await key(name).click(); await page.waitForTimeout(30) }
let pass = 0, fail = 0
const check = (name, ok, detail = '') => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`) }
const inputText = async () => (await page.locator('.input-line').innerText()).replace(/\s+/g, ' ').trim()
const exists = async (sel) => (await page.locator(sel).count()) > 0
const cleanAfterDelete = async (sel, name) => {
  const txt = await inputText()
  check(`${name}: still a rich template, no raw markup`, await exists(sel) && !/[{}]/.test(txt), JSON.stringify(txt))
}
const clear = async () => { await key('AC').click(); await page.waitForTimeout(30) }

// Fraction: clicking the empty denominator and deleting should not expose F{...}
await clear(); await key('分数').click()
await page.locator('.rich-frac-bottom').click(); await key('DEL').click(); await page.waitForTimeout(40)
await cleanAfterDelete('.rich-frac', 'fraction empty denominator')
await key('DEL').click(); await page.waitForTimeout(40)
check('fraction: second delete removes whole template', !(await exists('.rich-frac')) && (await inputText()) === '', JSON.stringify(await inputText()))

// Fraction content: type/delete within a field, then remove fields and the template.
await clear(); await key('分数').click(); await page.keyboard.type('1')
await page.locator('.rich-frac-bottom').click(); await page.keyboard.type('2')
await page.keyboard.press('Backspace'); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-frac', 'fraction after deleting denominator char')
await page.keyboard.press('Backspace'); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-frac', 'fraction after moving back to numerator')
await page.keyboard.press('Backspace'); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-frac', 'fraction after deleting numerator char')
await page.keyboard.press('Backspace'); await page.waitForTimeout(30)
check('fraction: empty template removed after all fields cleared', !(await exists('.rich-frac')) && (await inputText()) === '', JSON.stringify(await inputText()))

// Mixed fraction
await clear(); await shiftKey('分数')
await page.locator('.rich-mixed .rich-frac-bottom').click(); await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-mixed', 'mixed: empty denominator')
await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-mixed', 'mixed: empty numerator')
await key('DEL').click(); await page.waitForTimeout(30)
check('mixed: next delete removes whole empty template', !(await exists('.rich-mixed')) && (await inputText()) === '', JSON.stringify(await inputText()))

// Definite integral
await clear(); await shiftKey('×')
await page.locator('.rich-integral .rich-int-upper').click(); await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-integral', 'integral: empty upper limit')
await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-integral', 'integral: empty lower limit')
await key('DEL').click(); await page.waitForTimeout(30)
check('integral: next delete removes whole empty template', !(await exists('.rich-integral')) && (await inputText()) === '', JSON.stringify(await inputText()))

// Derivative
await clear(); await shiftKey('÷')
await page.locator('.rich-deriv-at').click(); await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-deriv', 'derivative: empty evaluation point')
await key('DEL').click(); await page.waitForTimeout(30)
check('derivative: next delete removes whole empty template', !(await exists('.rich-deriv')) && (await inputText()) === '', JSON.stringify(await inputText()))

// DMS
await clear(); await shiftKey('x')
await page.locator('.rich-dms-field').nth(2).click(); await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-dms', 'DMS: empty seconds')
await key('DEL').click(); await page.waitForTimeout(30)
await cleanAfterDelete('.rich-dms', 'DMS: empty minutes')
await key('DEL').click(); await page.waitForTimeout(30)
check('DMS: next delete removes whole empty template', !(await exists('.rich-dms')) && (await inputText()) === '', JSON.stringify(await inputText()))

// Templates still evaluate after deleting part of a field.
await clear(); await key('分数').click(); await page.keyboard.type('1')
await page.locator('.rich-frac-bottom').click(); await page.keyboard.type('2')
await page.keyboard.press('Backspace'); await page.keyboard.type('3')
await key('=').click(); await page.waitForTimeout(150)
await key('转换').click(); await page.waitForTimeout(150)
const result = (await page.locator('.result-wrap').innerText()).replace(/\s+/g, ' ').trim()
check('fraction 1/3 evaluates after deleting a digit', result.includes('0.333') && !result.includes('错误'), result)

console.log(`SUMMARY: ${pass}/${pass + fail} passed`)
console.log(`ERRORS: ${errors.length ? errors.join('; ') : 'none'}`)
await browser.close()
process.exit(fail || errors.length ? 1 : 0)
