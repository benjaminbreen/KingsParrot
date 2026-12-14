import { webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
const b = await webkit.launch({ executablePath: process.env.KINGS_PARROT_WEBKIT })
const file = (name) => pathToFileURL(resolve(name)).href
const url = file('release/The King’s Parrot.html')
const lab = file('release/Flight Lab.html')
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 220))
})
const key = (k) => p.keyboard.press(k)
const shot = async (name) => {
  await p.waitForTimeout(480)
  await p.screenshot({ path: 'test-results/check-' + name + '.jpg', quality: 93 })
}
try {
  await p.goto(url)
  await p.click('[data-do="city-london"]')
  await p.waitForSelector('#track')
  await key('b')
  await shot('map')
  await key('1')
  await p.waitForSelector('button[data-do="greet"]')
  await key('e')
  await shot('wharf')
  await p.click('[data-do="carry"]')
  await p.waitForTimeout(350)
  await p.reload()
  await p.click('[data-do="city-london"]')
  await p.waitForSelector('#track')
  assert.match(await p.locator('.objective h3').textContent(), /Deliver/)
  await shot('restored')
  await key('Escape')
  const before = await p.evaluate(() => localStorage.getItem('kings-parrot.1.london'))
  await p.goto(lab)
  await p.locator('a').first().click()
  await p.waitForSelector('#track')
  await key('3')
  await p.waitForTimeout(910)
  await shot('lab')
  const [download] = await Promise.all([p.waitForEvent('download'), key('p')])
  await download.saveAs('test-results/latest-flight.json')
  const after = await p.evaluate(() => localStorage.getItem('kings-parrot.1.london'))
  assert.equal(after, before)
  await p.goto(lab)
  await p.setInputFiles('#file', 'test-results/latest-flight.json')
  await p.waitForSelector('output')
  await shot('trace')
  assert.match(await p.locator('output').textContent(), /tiles/)
  await p.goto(file('test-results/flight-route/report.html'))
  await p.waitForSelector('img')
  assert.ok(await p.evaluate(() => document.querySelector('img').naturalWidth > 0))
  await shot('report')
  assert.deepEqual(errors, [])
  console.log('PASS: country post resume, isolated lab, export, import and report')
} finally {
  console.log(errors)
  await b.close()
}
