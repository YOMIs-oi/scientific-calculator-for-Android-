import { chromium } from 'playwright-core'
import path from 'node:path'
import fs from 'node:fs'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const root = process.cwd()
const shots = path.join(root, 'docs', 'screenshots')
fs.mkdirSync(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: edge, headless: true })
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`)
}

for (const [w, h] of [[390, 844], [360, 740]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  check(`${w} home no overflow`, sw <= w, `scrollWidth=${sw}`)
  check(`${w} tutorial CTA visible`, await page.locator('.tutorial-cta').isVisible())
  if (w === 390) await page.screenshot({ path: path.join(shots, 'home-tutorial-cta.png') })

  await page.locator('.tutorial-cta').click()
  await page.waitForTimeout(250)
  const text = await page.locator('.tutorial-screen').innerText()
  check(`${w} tutorial opens`, text.includes('3 分钟上手 科学计算器'))
  check(`${w} tutorial has inverse trig`, text.includes('反三角在哪里') && text.includes('sin⁻¹(0.5) = 30'))
  check(`${w} tutorial explains FUNC vs CATALOG`, text.includes('功能 vs 目录'))
  const sw2 = await page.evaluate(() => document.documentElement.scrollWidth)
  check(`${w} tutorial no overflow`, sw2 <= w, `scrollWidth=${sw2}`)
  if (w === 390) {
    await page.screenshot({ path: path.join(shots, 'tutorial.png') })
    await page.locator('.lcd-scroll').last().evaluate((el) => { el.scrollTop = el.scrollHeight })
    await page.waitForTimeout(200)
    await page.screenshot({ path: path.join(shots, 'tutorial-bottom.png') })
  }
  check(`${w} no page errors`, errors.length === 0, errors.join('; '))
  await page.close()
}

await browser.close()
const failed = results.filter((r) => !r.ok)
console.log(`SUMMARY: ${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length ? 1 : 0)
