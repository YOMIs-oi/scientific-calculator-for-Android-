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
const result = async () => (await page.locator('.result-wrap').innerText()).replace(/\s+/g, ' ').trim()

await key('AC').click()
await key('分数').click()
await page.waitForTimeout(100)
console.log('fraction DOM', await page.locator('.rich-frac').count(), 'fields', await page.locator('.rich-field').count())
console.log('HTML', await page.locator('.input-line').evaluate((el) => el.outerHTML))
await page.screenshot({ path: path.join(shots, 'rich-fraction-empty.png') })
await page.locator('.rich-field').first().click()
await page.keyboard.type('1')
await page.locator('.rich-field').nth(1).click()
await page.keyboard.type('2')
await key('=').click()
await page.waitForTimeout(180)
console.log('fraction result', JSON.stringify(await result()))
await key('S⇔D').count().catch(() => {}) // 1.0.9 uses 转换, this is just diagnostic
await page.screenshot({ path: path.join(shots, 'rich-fraction-result.png') })

await key('AC').click()
await key('SHIFT').click()
await key('×').click()
await page.waitForTimeout(100)
console.log('integral DOM', await page.locator('.rich-integral').count(), 'fields', await page.locator('.rich-field').count())
await page.screenshot({ path: path.join(shots, 'rich-integral-empty.png') })

await key('AC').click()
await key('SHIFT').click()
await key('÷').click()
await page.waitForTimeout(100)
console.log('derivative DOM', await page.locator('.rich-deriv').count(), 'fields', await page.locator('.rich-field').count())
await page.screenshot({ path: path.join(shots, 'rich-derivative-empty.png') })
console.log('errors', errors.join('; ') || 'none')
await browser.close()
