import { mkdirSync } from 'node:fs'
import { webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const b = await webkit.launch({ executablePath: process.env.KINGS_PARROT_WEBKIT })
const small = process.argv.includes('--small')
const all = process.argv.includes('--all')
mkdirSync('test-results', { recursive: true })
try {
  for (const city of ['lisbon', 'london']) {
    const p = await b.newPage({
      viewport: small ? { width: 844, height: 390 } : { width: 1440, height: 900 },
    })
    const err = []
    p.on('pageerror', (e) => err.push(e.message))
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 400))
    })
    const shot = async (name, ms = 990) => {
      await p.waitForTimeout(ms)
      await p.screenshot({
        path: 'test-results/' + (small ? 'compact-' : 'survey-') + city + '-' + name + '.jpg',
        quality: 96,
        timeout: 60000,
      })
    }
    await p.goto(pathToFileURL(resolve('release/The King’s Parrot.html')).href)
    const action = (a) => p.locator('[data-do="' + a + '"]').click()
    const mode = async (name) => {
      await p.waitForSelector('body[data-view=' + name + ']', { timeout: 20000 })
    }
    await action('city-' + city)
    await mode('fly')
    await shot('open', 720)
    await p.keyboard.press('v')
    await mode('survey')
    await shot('overview', 500)
    await action('source-13')
    await mode('book')
    await shot('record', 300)
    await action('back')
    await mode('survey')
    await action('plate-1')
    await shot('waterfront')
    await action('sunlight')
    await shot('evening', 1190)
    await action('sunlight')
    for (let i = 2; i < 6; i++) {
      await action('plate-1')
      if (i === 2 || all) await shot('plate' + i)
    }
    await action('zenith')
    await shot('top')
    await action('map')
    await mode('map')
    await shot('map', 400)
    await action('survey')
    await mode('survey')
    await action('air')
    await mode('fly')
    await p.keyboard.press('q')
    await p.waitForSelector('[data-do="land-0"]', { timeout: 45000 })
    await p.keyboard.press('e')
    await mode('story')
    await shot('room', 450)
    console.log(city, 'checked', err)
    assert.deepEqual(err, [])
    await p.close()
  }
} finally {
  await b.close()
}
