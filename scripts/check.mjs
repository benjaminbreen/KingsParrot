import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  executablePath: process.env.KINGS_PARROT_CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
const root = pathToFileURL(process.cwd() + '/release/The King’s Parrot.html').href
mkdirSync('test-results', { recursive: true })
try {
  for (const city of process.argv.length > 2 ? process.argv.slice(2) : ['lisbon', 'london']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 760 } })
    page.on('pageerror', (err) => console.log('ERROR', err.message))
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 1200))
    })
    page.setDefaultTimeout(60000)
    const shot = async (label) => {
      await page.waitForTimeout(490)
      await page.screenshot({
        path: 'test-results/' + city + label + '.jpg',
        quality: 93,
        timeout: 80000,
      })
      console.log(city, label)
    }
    await page.goto(root)
    await page.evaluate(() => document.fonts.ready)
    await shot('title')
    await page.click('[data-do=city-' + city + ']')
    await page.waitForSelector('#track')
    await page.waitForFunction(() => document.getElementById('track').textContent.length > 1)
    await shot('flight')
    await page.keyboard.press('m')
    await shot('map')
    await page.keyboard.press('m')
    await page.keyboard.press('j')
    await shot('book')
    await page.keyboard.press('j')
    await page.close()
  }
} finally {
  await browser.close()
}
