import { mkdirSync } from 'node:fs'
import { webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
mkdirSync('test-results', { recursive: true })
const b = await webkit.launch({ executablePath: process.env.KINGS_PARROT_WEBKIT })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  const msg = (m) => console.log(m)
  p.on('pageerror', (err) => msg(err.message))
  p.on('console', (m) => msg(m.text().slice(0, 400)))
  p.setDefaultTimeout(35000)
  await p.goto(pathToFileURL(process.cwd() + '/release/The King’s Parrot.html').href)
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: 'test-results/webkit-title.jpg' })
  await p.click('[data-do=city-lisbon]')
  await p.waitForSelector('#track')
  await p.waitForTimeout(1200)
  console.log(
    'WebKit renderer',
    await p.evaluate(() => {
      let gl = document.querySelector('#world').getContext('webgl2')
      return gl.getParameter(gl.RENDERER)
    }),
  )
  await p.screenshot({ path: 'test-results/webkit-flight.jpg' })
  await p.keyboard.press('q')
  await p.waitForSelector('.landing')
  await p.keyboard.press('e')
  await p.waitForSelector('[data-do=learn]')
  await p.waitForTimeout(500)
  await p.screenshot({ path: 'test-results/webkit-story.jpg' })
  await p.click('[data-do=learn]')
  await p.click('[data-do=leave]')
  await p.keyboard.press('Escape')
  await p.click('[data-do=menu]')
  await p.click('[data-do=city-lisbon]')
  await p.waitForFunction(() => document.getElementById('track')?.textContent.includes('1 / 3'))
  console.log('WebKit save restore OK')
} finally {
  await b.close()
}
