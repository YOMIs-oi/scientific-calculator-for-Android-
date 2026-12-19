import { chromium } from 'playwright-core'
import path from 'node:path'
import fs from 'node:fs'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const root = process.cwd()
const shots = path.join(root, 'docs', 'screenshots')
fs.mkdirSync(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`)
}

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(250)
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)

// FUNC menu is distinct from CATALOG and shows inverse trig first
await key('函数').click()
await page.waitForTimeout(200)
check('FUNC opens 函数菜单', (await page.locator('.sheet-head h3').innerText()) === '函数菜单')
const funcText = await page.locator('.sheet').innerText()
check('FUNC has inverse trig group', funcText.includes('反三角函数') && funcText.includes('sin⁻¹'))
await page.screenshot({ path: path.join(shots, 'func-menu.png') })

await page.locator('.func-btn', { hasText: 'sin⁻¹' }).first().click()
await page.waitForTimeout(150)
await page.keyboard.type('0.5')
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
let t = await page.locator('.result-wrap').innerText()
check('FUNC sin⁻¹(0.5)=30', t.includes('30') && !t.includes('错误'), t.replace(/\n/g, ' | '))

// CATALOG is a different sheet with tabs
await key('目录').click()
await page.waitForTimeout(200)
check('CATALOG opens 目录', (await page.locator('.sheet-head h3').innerText()) === '目录')
const catTabs = await page.locator('.catalog-tabs').innerText()
check('CATALOG has tabs', catTabs.includes('科学常数') && catTabs.includes('单位换算'))
await page.screenshot({ path: path.join(shots, 'catalog.png') })
await page.locator('.sheet .btn', { hasText: '关闭' }).click()

// SHIFT + sin inserts sin⁻¹ and evaluates
await key('SHIFT').click()
await page.waitForTimeout(100)
const hint = await page.locator('.shift-hint').innerText()
check('SHIFT hint visible', hint.includes('SHIFT'))
await key('sin').click()
await page.waitForTimeout(150)
const input = await page.locator('.input-line').innerText()
check('SHIFT sin inserts sin⁻¹', input.includes('sin⁻¹('), input)
await page.keyboard.type('0.5')
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
t = await page.locator('.result-wrap').innerText()
check('SHIFT sin⁻¹(0.5)=30', t.includes('30') && !t.includes('错误'), t.replace(/\n/g, ' | '))
await page.screenshot({ path: path.join(shots, 'inverse-trig.png') })

console.log('ERRORS:', errors.length ? errors.join('\n') : 'none')
const failed = results.filter((r) => !r.ok)
console.log(`SUMMARY: ${results.length - failed.length}/${results.length} passed`)
await browser.close()
process.exit(failed.length ? 1 : 0)
