// Drive the portable build with real desktop keyboard events. The only
// shortcuts are the start point, clock and optional GPU frame sampling.
import { chromium, webkit } from 'playwright'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const quick = args.includes('--crossing')
const live = args.includes('--live')
const route = args.includes('--route')
  ? JSON.parse(readFileSync(args[args.indexOf('--route') + 1], 'utf8'))
  : null
if (route) {
  assert.ok(['london', 'lisbon'].includes(route.city) && Array.isArray(route.steps) && !live)
  assert.ok(route.start.length === 4 && route.start.every(Number.isFinite))
}
const chrome = args.includes('--chromium')
const browser = await (chrome ? chromium : webkit).launch(
  chrome
    ? { executablePath: process.env.KINGS_PARROT_CHROMIUM, args: ['--enable-unsafe-swiftshader'] }
    : { executablePath: process.env.KINGS_PARROT_WEBKIT },
)
const dir =
  'test-results/' +
  (live ? 'flight-live' : route ? 'flight-route' : quick ? 'flight-crossing' : 'flight')
mkdirSync(dir, { recursive: true })
const reports = []
try {
  for (const city of route ? [route.city] : quick ? ['london'] : ['london', 'lisbon']) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 400))
    })
    const url = pathToFileURL(resolve('release/The King’s Parrot.html'))
    url.search = 'lab=' + city + (live ? '' : '&step')
    await p.goto(url.href)
    await p.waitForSelector('#track', { state: 'attached', timeout: 60000 })
    const step = (frames = 1, hz = 60, render = true) =>
      p.evaluate((a) => window.parrotLab.advance(...a), [frames, hz, render])
    const jump = async (...a) => {
      await p.evaluate((a) => window.parrotLab.jump(...a), a)
      await step(50, 60, false)
    }
    const shot = async (name, draw = true) => {
      const s = live || !draw ? await p.evaluate(() => parrotLab.sample()) : await step(1, 30)
      const trace = await p.evaluate(() => window.parrotLab.trace())
      reports.push({ city, name, ...s, trace })
      console.log(
        city,
        name,
        ...[s.x, s.y, s.z].map(Math.round),
        'stall',
        s.worst.toFixed(2),
        'tiles',
        s.tiles,
        'triangles',
        s.triangles,
      )
      await p.screenshot({
        path: dir + '/' + city + '-' + name + '.jpg',
        quality: 93,
        timeout: 60000,
        animations: 'disabled',
      })
      assert.deepEqual(errors, [])
      for (const frame of trace) {
        assert.ok(
          frame.loaded && frame.tiles < 95 && frame.detail < 53,
          'Terrain gap or cache over budget at ' + frame.frame,
        )
        assert.ok([frame.x, frame.y, frame.z, frame.speed].every(Number.isFinite))
      }
      return s
    }
    if (route) {
      await jump(...route.start)
      for (const {
        press = [],
        hold = [],
        frames = 1,
        hz = route.hz ?? 60,
        shot: name,
        minZ,
        mode,
      } of route.steps) {
        assert.ok(Number.isInteger(frames) && frames > 0 && frames <= 36000 && hz >= 15 && hz <= 240)
        for (const k of press) await p.keyboard.press(k)
        for (const k of hold) await p.keyboard.down(k)
        const result = await step(frames, hz)
        for (const k of hold) await p.keyboard.up(k)
        if (name) {
          assert.match(name, /^[a-z0-9-]+$/)
          await shot(name, false)
        }
        if (minZ != null) assert.ok(result.z >= minZ)
        if (mode) assert.equal(result.mode, mode)
        assert.ok(result.worst < 0.5)
      }
      await p.close()
      continue
    }
    if (live) {
      await p.keyboard.press('1')
      await p.keyboard.down('w')
      await p.waitForFunction(
        (z) => parrotLab.sample().z > z || parrotLab.sample().stuck > 1,
        city === 'london' ? 187 : 267,
        { timeout: 60000 },
      )
      await p.keyboard.up('w')
      const result = await shot('realtime')
      assert.ok(result.worst < 0.35, 'Blocked during real-time keyboard flight')
      await p.close()
      continue
    }
    await jump(-66, 32, 55)
    await p.keyboard.down('w')
    await step(60 * (city === 'london' ? 6 : 10), 60, false)
    const bank = await shot('crossing')
    assert.ok(
      bank.z > (city === 'london' ? 175 : 260) && bank.worst < 0.3,
      'Stopped before the far bank: z=' + bank.z,
    )
    await p.keyboard.up('w')
    if (!quick) {
      const key = (k) => p.keyboard.press(k)
      const click = (a) => p.locator('[data-do="' + a + '"]').click({ timeout: 9000 })
      await key('b')
      await shot('chart')
      if (city === 'london') {
        await key('Escape')
        await key('e')
        assert.equal((await shot('wharf')).mode, 'guest')
        await click('carry')
        await key('q')
        const guided = await step(900, 30, false)
        await shot('arrival')
        assert.equal(guided.near, guided.objective, 'Wind guide must reach the recipient')
        await key('e')
        await shot('recipient')
        for (const k of ['1', '2', '3']) {
          await key(k)
          if ((await step(1, 30, false)).delivered) break
        }
        assert.equal((await shot('delivered')).delivered, 1)
        await click('takewing')
      } else {
        await key('Escape')
      }
      await key('t')
      await step(50, 60, false)
      await key('b')
      await key('1')
      const tour = await step(1200, 40, false)
      assert.equal(tour.near, tour.objective)
      await key('e')
      assert.equal((await shot('visit')).mode, 'guest')
      await key('Escape')
      await jump(-66, 30, 386)
      await shot('windmill')
      await p.keyboard.down('w')
      await step(30 * 17, 30, false)
      await shot('fields')
      await step(30 * 75, 30, false)
      const f = await shot('beyond')
      assert.ok(f.z > 2270 && f.evicted > 100 && f.tiles < 95 && f.loaded)
      await p.keyboard.up('w')
      await jump(-66, 30, 386)
      await shot('return')
      for (const [name, a, hz] of [
        ['east', Math.PI / 2, 20],
        ['west', -Math.PI / 2, 30],
        ['north', 0, 60],
      ]) {
        await jump(0, 63, 0, a)
        await key('g')
        const r = await step(hz * 31, hz, false)
        assert.ok(Math.hypot(r.x, r.z) > 960 && r.worst < 0.3, name + ' cruise blocked')
        await shot(name)
        await key('s')
        assert.equal((await step(1, hz, false)).cruise, false)
        await key('v')
        assert.equal((await step(3, hz, false)).mode, 'survey')
        await key('v')
      }
      await key('t')
      const back = await step(60)
      assert.ok(Math.abs(back.x) < 170 && Math.abs(back.z) < 135)
      // A second pass catches leaks that only become apparent after eviction.
      assert.ok(back.geometries < bank.geometries + 180 && back.textures < bank.textures + 90)
    }
    await p.close()
  }
} finally {
  const data = JSON.stringify(reports)
  writeFileSync(dir + '/report.json', data)
  writeFileSync(
    dir + '/report.html',
    readFileSync('scripts/lab.html', 'utf8')
      .replaceAll('./The King', '../../release/The King')
      .replace('/*FLIGHTS*/null', () => data.replaceAll('<', '\\u003c')),
  )
  await browser.close()
}
