import { chromium } from 'playwright-core'
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.locator('.tutorial-cta').click()
await page.waitForTimeout(300)
const info = await page.evaluate(() => {
  const ids = ['tut-basic', 'tut-shift', 'tut-inverse']
  return ids.map((id) => {
    const el = document.getElementById(id)
    const content = el?.querySelector('.tut-content')
    const ex = el?.querySelector('.tut-example')
    const cs = el ? getComputedStyle(el) : null
    return {
      id,
      open: el?.hasAttribute('open'),
      card: el?.getBoundingClientRect().toJSON(),
      scrollH: el?.scrollHeight,
      content: content?.getBoundingClientRect().toJSON(),
      ex: ex?.getBoundingClientRect().toJSON(),
      overflow: cs?.overflow,
      maxHeight: cs?.maxHeight,
    }
  })
})
console.log(JSON.stringify(info, null, 2))
await browser.close()
