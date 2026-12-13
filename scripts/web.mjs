import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

// Run the actual dist files. A missing prefix can break only the Pages build.
async function check(browser, base, city) {
  const server = await preview({ base, preview: { host: '127.0.0.1', port: 0, open: false } })
  const url = `http://127.0.0.1:${server.httpServer.address().port}${base}`
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  const failures = []
  const assets = []
  page.setDefaultTimeout(60000)
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') failures.push(msg.text())
  })
  page.on('requestfailed', (req) => failures.push(req.url()))
  page.on('response', (res) => {
    if (!res.url().startsWith('http')) return
    if (!res.ok() || !res.url().startsWith(url)) failures.push(`${res.status()} ${res.url()}`)
    assets.push(new URL(res.url()).pathname.split('/').pop())
  })
  try {
    await page.goto(url)
    const start = page.locator(`[data-do=city-${city}]`)
    await start.waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.ok(!assets.some((name) => /^(flight|three|merchant)-/.test(name)), 'Flight loaded on title')
    await start.click()
    await page.waitForSelector('#track')
    await page.keyboard.press('m')
    await page.waitForSelector('#plan')
    assert.ok(
      await page.evaluate(() => {
        const gl = document.querySelector('#world').getContext('webgl2')
        return gl && !gl.isContextLost()
      }),
    )
    for (const key of ['frontispiece', 'sky', 'facades', 'materials', 'merchant']) {
      assert.ok(
        assets.some((name) => name.startsWith(key + '-')),
        `Missing ${key}`,
      )
    }
    assert.deepEqual(failures, [])
    console.log(`${city} at ${base} passed title, flight and chart checks`)
  } catch (error) {
    console.error(city, failures)
    throw error
  } finally {
    await page.close()
    await server.close()
  }
}

const browser = await chromium.launch({
  executablePath: process.env.KINGS_PARROT_CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  await check(browser, '/', 'lisbon')
  await check(browser, '/KingsParrot/', 'london')
} finally {
  await browser.close()
}
