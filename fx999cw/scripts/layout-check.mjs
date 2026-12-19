import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
let ok = true
for (const [w, h] of [[360, 740], [390, 844], [430, 932]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  let sw = await page.evaluate(() => document.documentElement.scrollWidth)
  console.log(`${w}x${h} home scrollWidth=${sw} ${sw <= w ? 'OK' : 'OVERFLOW'}`)
  if (sw > w) ok = false
  await page.locator('.home-item', { hasText: '计算' }).first().click()
  await page.waitForTimeout(300)
  sw = await page.evaluate(() => document.documentElement.scrollWidth)
  const keyH = await page.locator('.keypad button').first().evaluate((el) => el.getBoundingClientRect().height)
  const lcdH = await page.locator('.lcd').first().evaluate((el) => el.getBoundingClientRect().height)
  console.log(`  calc scrollWidth=${sw} ${sw <= w ? 'OK' : 'OVERFLOW'} keyH=${keyH.toFixed(1)} lcdH=${lcdH.toFixed(1)} errors=${errors.length}`)
  if (sw > w || keyH < 24) ok = false
  await ctx.close()
}
await browser.close()
process.exit(ok ? 0 : 1)
