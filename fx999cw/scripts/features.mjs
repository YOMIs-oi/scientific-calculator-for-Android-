import { chromium } from 'playwright-core'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const browser = await chromium.launch({ executablePath: edge, headless: true })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'zh-CN',
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`)
}
const bodyText = async () => (await page.locator('.lcd').first().innerText()).replace(/\s+/g, ' ')
const key = (name) => page.locator(`.keypad button[data-key="${name}"]`)

async function home() {
  await page.locator('.icon-btn', { hasText: '主页' }).click()
  await page.waitForTimeout(150)
}
async function open(name) {
  await page.locator('.home-item', { hasText: name }).first().click()
  await page.waitForTimeout(200)
}

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(300)

// SHIFT + sin -> asin
await open('计算')
await key('SHIFT').click()
await key('sin').click()
await page.keyboard.type('0.5')
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
let t = await bodyText()
check('SHIFT sin = asin', t.includes('30') && !t.includes('错误'), t.slice(-50))

// SHIFT + 4 -> A (the photo layout's variable mapping)
await key('AC').click()
await key('SHIFT').click()
await key('4').click()
await page.keyboard.type('+3')
await page.keyboard.press('Enter')
await page.waitForTimeout(150)
t = await bodyText()
check('SHIFT variable insert', t.includes('3') && !t.includes('错误'), t.slice(-50))

// catalog -> constant h
await key('AC').click()
await key('目录').click()
await page.waitForTimeout(150)
await page.locator('.catalog-tabs button', { hasText: '科学常数' }).click()
await page.waitForTimeout(150)
const firstConst = page.locator('.catalog-item').first()
await firstConst.click()
await page.waitForTimeout(150)
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
t = await bodyText()
check('constant @h', t.includes('6.626') && !t.includes('错误'), t.slice(-60))

// format menu -> mixed fraction
await key('AC').click()
await key('分数').click(); await key('7').click()
await page.locator('.rich-frac-bottom').click(); await key('3').click(); await key('=').click()
await page.waitForTimeout(150)
t = await bodyText()
check('7/3 fraction', t.includes('7') && t.includes('3') && !t.includes('错误'), t.slice(-30))
await key('工具').click() // 格式
await page.waitForTimeout(150)
await page.locator('.sheet .seg button', { hasText: '带分数' }).first().click()
await page.waitForTimeout(150)
await page.locator('.sheet .btn', { hasText: '关闭' }).click()
await page.waitForTimeout(200)
const mathHtml = await page.locator('.result-math').innerHTML()
check('mixed fraction display', mathHtml.includes('frac') && mathHtml.includes('2'), mathHtml.slice(0, 80))

// variable store
await key('AC').click()
await key('变量').click() // 变量
await page.waitForTimeout(150)
const sheetInputs = page.locator('.sheet input')
await sheetInputs.last().fill('5')
await page.locator('.sheet .btn', { hasText: '存入' }).click()
await page.waitForTimeout(150)
await page.locator('.sheet .btn', { hasText: '关闭' }).click()
await key('AC').click()
await page.keyboard.type('A')
await page.keyboard.press('Enter')
await page.waitForTimeout(150)
t = await bodyText()
check('store & recall variable A=5', t.trim().endsWith('5') || t.includes('5'), t.slice(-40))

// unit conversion 1 in -> cm
await key('AC').click()
await key('1').click() // 1
await key('=').click() // =
await page.waitForTimeout(120)
await key('目录').click() // 目录
await page.waitForTimeout(150)
await page.locator('.catalog-tabs button', { hasText: '单位换算' }).click()
await page.waitForTimeout(150)
await page.locator('.catalog-item', { hasText: 'in→cm' }).first().click()
await page.waitForTimeout(150)
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
t = await bodyText()
check('unit conversion in→cm', t.includes('2.54') && !t.includes('错误'), t.slice(-50))

// settings angle -> Rad
await home()
await page.locator('.icon-btn', { hasText: '⚙' }).click()
await page.waitForTimeout(150)
await page.locator('.setting-control button', { hasText: '弧度' }).click()
await page.waitForTimeout(150)
await home()
await open('计算')
await page.keyboard.type('sin(')
await key('SHIFT').click(); await key('7').click()
await page.keyboard.type('/2)')
await page.keyboard.press('Enter')
await page.waitForTimeout(200)
t = await bodyText()
check('radian sin(pi/2)=1', t.includes('1') && !t.includes('错误'), t.slice(-50))

// complex polar format
await home()
await open('复数')
await page.keyboard.type('1+i')
await page.keyboard.press('Enter')
await page.waitForTimeout(150)
await key('工具').click()
await page.waitForTimeout(150)
await page.locator('.sheet .seg button', { hasText: '复数' }).click()
await page.waitForTimeout(150)
await page.locator('.sheet .btn', { hasText: '关闭' }).click()
t = await bodyText()
check('complex polar', t.includes('∠') && (t.includes('45') || t.includes('0.785398')), t.slice(-45))

// offline / service worker
const swReady = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return false
  await navigator.serviceWorker.ready
  return true
})
check('service worker ready', swReady)
await page.reload({ waitUntil: 'networkidle' })
await context.setOffline(true)
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForTimeout(600)
t = await page.locator('body').innerText()
check('offline reload works', t.includes('科学计算器') && t.includes('计算'), t.slice(0, 80))
await context.setOffline(false)

console.log('\nERRORS:', errors.length ? errors.join('\n') : 'none')
const failed = results.filter((r) => !r.ok)
console.log(`SUMMARY: ${results.length - failed.length}/${results.length} passed`)
await browser.close()
process.exit(failed.length ? 1 : 0)

