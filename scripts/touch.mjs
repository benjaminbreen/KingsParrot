// Load a legacy case into a fresh, temporary WebKit profile and play the first table.
import { mkdirSync } from 'node:fs'
import { webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import { fresh, caseFile } from '../src/cases.js'
import { prowl } from '../src/prowl.js'
import assert from 'node:assert/strict'
const browser = await webkit.launch({ executablePath: process.env.KINGS_PARROT_WEBKIT })
const seed = 381051,
  city = 'lisbon',
  f = caseFile(city, seed, true),
  s = fresh(city, seed)
delete s.edition
Object.assign(s, { heard: [0, 1, 2], found: [0, 1, 2, 3], from: 3 })
const width = 916,
  height = 430
mkdirSync('test-results', { recursive: true })
try {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: true })
  const errors = []
  p.setDefaultTimeout(90000)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await p.goto(pathToFileURL(process.cwd() + '/release/The King’s Parrot.html').href)
  await p.evaluate((s) => {
    localStorage.setItem('kings-parrot.1.lisbon', JSON.stringify(s))
    localStorage.setItem('kings-parrot.1.mute', 'true')
  }, s)
  const tap = (action) => p.locator('[data-do="' + action + '"]').tap()
  await tap('city-lisbon')
  await tap('land-3')
  for (let i = 0; i < f.jobs[0].voice; i++) await tap('cycle-0-1')
  for (let i = 0; i < f.jobs[0].cmd; i++) await tap('cycle-1-1')
  await tap('say')
  await tap('steal')
  await p.waitForFunction(() => document.getElementById('aim')?.textContent === 'Letter')
  await p.screenshot({ path: 'test-results/touch-table.jpg' })
  const g = prowl(seed, 0)
  const go = ({ x, z }) =>
    p.touchscreen.tap(width / 2 + (x * height) / 11.9, height / 2 + (z * Math.sin(1.01) * height) / 11.9)
  await go(g.goal)
  await p.waitForTimeout(680)
  await tap('bark')
  await p.waitForFunction(() => document.getElementById('aim')?.textContent === 'Escape')
  await go(g.home)
  await p.waitForSelector('[data-do="papers"]')
  await tap('papers')
  await p.waitForSelector('.scraps')
  assert.ok((await p.textContent('#page')).includes(f.jobs[0].message))
  assert.deepEqual(errors, [])
  console.log('Touch controls and legacy plot OK', f.scheme[0])
} finally {
  await browser.close()
}
