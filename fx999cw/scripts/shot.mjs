import { chromium } from 'playwright-core'
import path from 'node:path'
import fs from 'node:fs'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const root = path.resolve(process.cwd())
const out = path.join(root, 'sc')
fs.mkdirSync(out, { recursive: true })

const errors = []
const browser = await chromium.launch({ executablePath: edge, headless: true })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'zh-CN',
})
const page = await context.newPage()
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('CONSOLE: ' + m.text())
})
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(400)
await page.screenshot({ path: path.join(out, 'm-home.png') })

async function open(name) {
  await page.locator('.home-item', { hasText: name }).first().click()
  await page.waitForTimeout(200)
}
async function home() {
  await page.locator('.icon-btn', { hasText: '主页' }).click()
  await page.waitForTimeout(180)
}
async function key(n) {
  await page.locator('.keypad button').nth(n).click()
}
const resultText = async () => (await page.locator('.result-wrap').innerText()).replace(/\n/g, ' | ')

await open('计算')
await key(5) // AC
await key(27); await key(39); await key(28); await key(47)
await page.waitForTimeout(200)
console.log('1+2:', await resultText())
await page.screenshot({ path: path.join(out, 'm-calc.png') })

await key(5); await key(24); await key(28); await key(47)
await page.waitForTimeout(200)
console.log('sqrt2:', await resultText())
await page.screenshot({ path: path.join(out, 'm-calc2.png') })

await key(5); await key(28); await key(36); await key(29); await key(47) // 2/3
await page.waitForTimeout(200)
console.log('fraction:', await resultText())

await key(5)
await page.keyboard.type('1/3')
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
console.log('1/3:', await resultText())
await page.screenshot({ path: path.join(out, 'm-calc3.png') })

await home()
await open('复数')
await page.keyboard.type('(1+2i)(3+4i)')
await page.keyboard.press('Enter')
await page.waitForTimeout(250)
console.log('complex:', await resultText())
await page.screenshot({ path: path.join(out, 'm-complex.png') })

await home()
await open('统计')
await page.screenshot({ path: path.join(out, 'm-stats.png') })

await home()
await open('分布')
await page.screenshot({ path: path.join(out, 'm-dist.png') })

await home()
await open('方程')
await page.screenshot({ path: path.join(out, 'm-equation.png') })

await home()
await open('矩阵')
await page.screenshot({ path: path.join(out, 'm-matrix.png') })

await home()
await open('函数表格')
await page.screenshot({ path: path.join(out, 'm-table.png') })

await home()
await open('数据表格')
await page.screenshot({ path: path.join(out, 'm-sheet.png') })

await home()
await open('基数')
await page.screenshot({ path: path.join(out, 'm-base.png') })

await home()
await page.locator('.icon-btn', { hasText: '⚙' }).click()
await page.waitForTimeout(200)
await page.screenshot({ path: path.join(out, 'm-settings.png') })

console.log('ERRORS:', errors.length ? errors.join('\n') : 'none')
await browser.close()


