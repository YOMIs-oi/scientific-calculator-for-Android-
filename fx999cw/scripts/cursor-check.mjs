import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.home-item', { hasText: '计算' }).first().click()
await page.waitForTimeout(200)
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)
await key('AC').click()
await page.keyboard.type('12+3')
const first = page.locator('.input-line .ch').first()
await first.click({ position: { x: 2, y: 8 } })
await page.keyboard.type('9')
const input = await page.locator('.input-line').innerText()
await key('=').click()
await page.waitForTimeout(200)
const result = await page.locator('.result-wrap').innerText()
const ok = input.trim() === '912+3' && result.includes('915') && errors.length === 0
console.log(`${ok ? 'PASS' : 'FAIL'} cursor tap :: input=${JSON.stringify(input.trim())} result=${result.replace(/\n/g, ' | ')} errors=${errors.join(';')}`)
await browser.close()
process.exit(ok ? 0 : 1)
