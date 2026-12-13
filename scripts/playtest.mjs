// Deterministic input replay. Skip drawing between checkpoints, but run real controls and physics.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const code = (
  await build({
    define: { 'import.meta.url': 'location.href' },
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    format: 'iife',
    plugins: [
      {
        name: 'test-input',
        setup(b) {
          b.onLoad({ filter: /main\.js$/ }, ({ path }) => ({
            contents:
              readFileSync(path, 'utf8').replace(
                /requestAnimationFrame\(\(?t\)?\s*=>\s*tick\(t,\s*id\)\)/g,
                'void 0',
              ) +
              `
    window.testFlight={
      state(){return {mode,s,focus,here,pos:e?.pos,chase:e?.chase,elapsed,near:e&&nearest()?.id,culprit:f.culprit,jobs:f.jobs,notes:f.melodies,cages:e?.cages}},
      frames(n,until=''){for(let i=0;i<n;i++){tick(last+1000/25,token);if(until==='near'&&nearest()?.id===focus||until==='end'&&mode!=='fly')break}},
      dash(d){
        for(let n=0;n<512&&mode==='river'&&e.run.d<d;n++){
          const g=e.run,p=g.path(g.d+2.7)
          const x=Math.sign(p.z-g.z),y=Math.sign(p.y-g.y)
          e.keys.clear()
          if(Math.abs(p.z-g.z)>.18)e.keys.add(x>0?'ArrowLeft':'ArrowRight')
          if(Math.abs(p.y-g.y)>.18)e.keys.add(y>0?'ArrowUp':'ArrowDown')
          tick(last+40,token)
        }
      },
      steal(){
        for(let n=0;n<1000&&mode==='heist';n++){
          const g=desk.g
          const p=g.goal
          document.getElementById('page').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:innerWidth/2+p.x*innerHeight/11.9,clientY:innerHeight/2+p.z*Math.sin(1.01)*innerHeight/11.9}))
          if(g.cats.some(c=>c.state==='stalk'))window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
          tick(last+40,token)
        }
      },
      catchPage(){
        const g=e.hunt
        g.step(.04,0,-1)
        for(let n=0;n<50&&!g.done;n++){
          g.bell()
          const dist=m=>Math.hypot(m.x-g.x,m.y-g.y)
          const m=g.moths.filter(m=>!m.ink&&!m.found).sort((a,b)=>dist(a)-dist(b))[0]
          if(g.frozen<.82+dist(m)/7.3){
            g.step(g.cooldown+.04)
            continue
          }
          for(const [dx,dy] of [[1,1],[-1,1],[-1,-1],[1,-1],[1,1]])g.aim(m.x+.56*dx,m.y+.56*dy)
          while(g.path.length&&!g.done)g.step(.04)
        }
        tick(last+40,token)
      },
      async run(c){await start(c,true);if(!e)throw Error('No world');sound.mute(true)},
    }`,
          }))
          b.onLoad({ filter: /table\.js$/ }, ({ path }) => ({
            contents: readFileSync(path, 'utf8').replace(
              /renderer\.render\(scene,\s*eye\)/,
              'if(window.drawNext){renderer.render(scene,eye);window.drawNext=false}',
            ),
          }))
          b.onLoad({ filter: /flight\.js$/ }, ({ path }) => ({
            contents: readFileSync(path, 'utf8')
              .replace(
                /view\.render\(scene,\s*camera\)/,
                'if(window.drawNext){view.render(scene,camera);window.drawNext=false}',
              )
              .replace('weather.reflect(camera)', 'window.drawNext&&weather.reflect(camera)')
              .replace(/antialias:\s*true/, 'antialias:true,preserveDrawingBuffer:true'),
          }))
        },
      },
    ],
  })
).outputFiles[0].text
const browser = await chromium.launch({
  executablePath: process.env.KINGS_PARROT_CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
const review = process.argv.includes('--review')
const pictures = review || process.argv.includes('--pictures')
mkdirSync('test-results', { recursive: true })
try {
  for (const city of ['lisbon', 'london']) {
    const page = await browser.newPage({ viewport: { width: 1216, height: 752 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 600))
    })
    await page.goto(pathToFileURL(process.cwd() + '/release/The King’s Parrot.html').href)
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' })
    await page.evaluate(() => {
      document.body.innerHTML =
        '<div id="poster"></div><canvas id="world"></canvas><div id="shade"></div><main id="page"></main><div id="toast"></div>'
    })
    await page.addScriptTag({ content: code })
    const act = async (a) =>
      page.evaluate((a) => {
        const b = document.querySelector('[data-do="' + a + '"]')
        if (!b) throw Error('Missing action ' + a + ' in ' + document.body.dataset.view)
        b.click()
      }, a)
    const key = async (k) =>
      page.evaluate((k) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: k }))
        window.dispatchEvent(new KeyboardEvent('keyup', { code: k }))
      }, k)
    const status = () => page.evaluate(() => testFlight.state())
    const frames = (n, until) => page.evaluate(([n, until]) => testFlight.frames(n, until), [n, until])
    const shot = async (name) => {
      if (
        !pictures ||
        (review &&
          !name.startsWith('moth') &&
          !(city === 'lisbon'
            ? ['papers', 'map', 'tabletop-5', 'register'].includes(name)
            : ['map', 'bridge'].includes(name))) ||
        (city === 'london' &&
          !name.startsWith('moth') &&
          !['bridge', 'map', 'river', 'story', 'flight', 'table', 'cage', 'race'].includes(name))
      )
        return
      await page.evaluate(() => {
        window.drawNext = true
        testFlight.frames(1)
      })
      await page.waitForTimeout(550)
      await page.screenshot({
        path: 'test-results/run-' + city + '-' + name + '.jpg',
        quality: 94,
        timeout: 120000,
      })
    }
    await page.evaluate((c) => testFlight.run(c), city)
    await frames(2)
    await shot('flight')
    const departure = (await status()).pos
    await key('KeyN')
    for (let level = 0; level < 3; level++) {
      assert.equal((await status()).mode, 'cabinet')
      await frames(1)
      await act('hatch')
      await frames(2)
      await shot('moths-' + level)
      await key('Escape')
      assert.equal((await status()).mode, 'still')
      await act('rekindle')
      await page.evaluate(() => testFlight.catchPage())
      assert.equal((await status()).mode, 'folded')
      assert.ok((await status()).s.moths[level] > 0)
      if (level < 2) await act('platelet-' + (level + 1))
    }
    await act('wake')
    assert.deepEqual((await status()).pos, departure)
    assert.equal((await status()).mode, 'fly')
    await key('KeyM')
    await shot('map')
    await key('KeyM')
    await key('KeyR')
    await act('dash')
    await frames(19)
    await key('Escape')
    assert.equal((await status()).mode, 'rest')
    await key('Escape')
    await page.evaluate(() => testFlight.dash(96))
    await shot('river')
    if (city === 'london') {
      await page.evaluate(() => testFlight.dash(264))
      await shot('bridge')
    }
    await page.evaluate(() => testFlight.dash(315))
    assert.equal((await status()).mode, 'report')
    await act('source-12')
    assert.equal((await status()).mode, 'book')
    await act('back')
    assert.equal((await status()).mode, 'report')
    assert.ok((await status()).s.postCount >= 14)
    await act('air')
    for (let i = 0; i < 7; i++) {
      await key('KeyQ')
      await frames(565, 'near')
      const g = await status()
      console.log(city, i, g.mode, g.near, g.pos)
      assert.equal(g.near, i)
      await key('KeyE')
      await frames(20)
      if (i < 3) {
        if (i === 1 || (i === 0 && city === 'lisbon')) {
          await act('inspect')
          if (i === 0 || city === 'london') await act('experiment')
          await frames(56)
          await shot(i === 0 ? 'balloon' : 'table')
          await act('story')
        }
        if (i === 0) {
          await shot('story')
          await act('source-' + (city === 'lisbon' ? 0 : 1))
          await shot('book')
          await act('back')
        }
        await act('learn')
        await act('leave')
        if (i === 2)
          for (let j = 0; j < 3; j++) {
            await key('KeyM')
            await page.evaluate((a) => {
              const c = document.getElementById('plan'),
                b = c.getBoundingClientRect()
              c.dispatchEvent(
                new MouseEvent('click', {
                  clientX: b.x + ((640 + a.x * 3.225) / 1280) * b.width,
                  clientY: b.y + ((34 + (157 + a.z) * 2.82) / 850) * b.height,
                }),
              )
            }, g.cages[j])
            assert.equal((await status()).focus, 7 + j)
            await key('KeyQ')
            await frames(620, 'near')
            if ((await status()).near !== 7 + j) console.log(await status())
            await key('KeyE')
            assert.equal((await status()).mode, 'cage')
            await frames(170)
            if (j === 0) await shot('cage')
            for (const k of g.notes[j]) await act('sing-' + k)
            assert.equal((await status()).s.rescued.length, j + 1)
            await act('leave')
          }
      } else if (i < 6) {
        const j = g.jobs[i - 3]
        if (i === 3) {
          await shot('lock')
          await act('say')
          assert.equal((await status()).mode, 'lock')
        }
        for (let n = 0; n < j.voice; n++) await act('cycle-0-1')
        for (let n = 0; n < j.cmd; n++) await act('cycle-1-1')
        await act('say')
        await act('steal')
        await frames(8)
        await shot('tabletop-' + i)
        if (i === 3) {
          await key('Escape')
          await act('continue')
        }
        await page.evaluate(() => testFlight.steal())
        await frames(12)
        if (i === 3) await shot('read')
        assert.equal((await status()).mode, 'read')
        await act('leave')
      } else {
        await act('papers')
        assert.equal((await status()).mode, 'papers')
        await shot('papers')
        await act('study')
        const exclude = (g.culprit + 3) % 8
        await act('ruleout-' + exclude)
        assert.deepEqual((await status()).s.ruledOut, [exclude])
        await act('descriptions')
        await act('back')
        await act('back')
        assert.equal((await status()).mode, 'nest')
        await act('identify')
        await shot('register')
        await act('papers')
        await act('back')
        assert.equal((await status()).mode, 'register')
        await act('accuse-' + ((g.culprit + 1) % 8))
        assert.equal((await status()).mode, 'register')
        await act('accuse-' + g.culprit)
        await act('race')
        await frames(1600, 'end')
        assert.equal((await status()).mode, 'caught')
        await act('race')
        await key('KeyQ')
        await frames(60)
        await shot('race')
        await frames(1600, 'end')
        const result = await status()
        console.log(city, result.mode, result.elapsed, result.chase, result.pos)
        assert.equal(result.mode, 'ending')
        assert.ok(result.s.pending)
        await key('Escape')
        assert.equal((await status()).mode, 'ending')
        await act(city === 'lisbon' ? 'finish-public' : 'finish-private')
        assert.equal((await status()).mode, 'end')
        await act('roam')
        await key('Escape')
        await act('menu')
      }
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
