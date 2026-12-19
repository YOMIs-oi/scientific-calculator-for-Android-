import { chromium } from 'playwright-core'
import path from 'node:path'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const out = path.join(process.cwd(), '_proposal')
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(200)
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
await key('AC').click()
for (const n of ['1', '+', '2', '=']) await key(n).click()
await page.waitForTimeout(200)
await page.screenshot({ path: path.join(out, 'keyfix-preview.png') })
await key('分数').screenshot({ path: path.join(out, 'keyfix-frac.png') })
await key('×').screenshot({ path: path.join(out, 'keyfix-int.png') })
await browser.close()
console.log('keyfix preview saved')
