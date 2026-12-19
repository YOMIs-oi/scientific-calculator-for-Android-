import { chromium } from 'playwright-core'
import path from 'node:path'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const shots = path.join(process.cwd(), 'docs', 'screenshots')
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(200)
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
const hist = (dir) => page.locator(`.history-nav button[data-hist="${dir}"]`)
const inputText = async () => (await page.locator('.input-line').innerText()).trim()

await key('AC').click()
for (const n of ['1', '+', '1', '=']) await key(n).click()
await page.waitForTimeout(150)
for (const n of ['2', '+', '2', '=']) await key(n).click()
await page.waitForTimeout(200)

// leave a draft in the editor, then browse history and come back
await page.keyboard.type('99')
await hist('prev').click()
await page.waitForTimeout(150)
const newest = await inputText()
await hist('prev').click()
await page.waitForTimeout(150)
const older = await inputText()
const upDisabled = await hist('prev').isDisabled()
await page.screenshot({ path: path.join(shots, 'calc-history.png') })

await hist('next').click()
await page.waitForTimeout(120)
const forward = await inputText()
await hist('next').click()
await page.waitForTimeout(120)
const restored = await inputText()

const ok = newest === '2+2' && older === '1+1' && forward === '2+2' && restored === '99' && upDisabled && errors.length === 0
console.log(`${ok ? 'PASS' : 'FAIL'} history arrows :: newest=${JSON.stringify(newest)} older=${JSON.stringify(older)} forward=${JSON.stringify(forward)} restored=${JSON.stringify(restored)} upDisabled=${upDisabled} errors=${errors.join(';')}`)
await browser.close()
process.exit(ok ? 0 : 1)
