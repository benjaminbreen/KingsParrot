// Compare the same camera paths using the same WebKit build, pixel ratio and seed.
// The main pass and the reflection pass are counted together. The first shadow
// bake and the shader compiles happen before the timed samples.
import { mkdirSync, readFileSync } from 'node:fs'
import { webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'esbuild'
const label = process.argv[2] || 'current'
const src = resolve(process.argv[3] || '.', 'src')
const out = await build({
  define: { 'import.meta.url': 'location.href' },
  stdin: {
    contents: `
import {engine} from './flight.js'
import {caseFile, fresh} from './cases.js'
window.preview=async (city)=>{
  const f=caseFile(city,721385),s=fresh(city,721385)
  const begin=performance.now()
  const e=await engine(document.querySelector('canvas'),city,f,s,{event(){},motor(){}})
  const load=performance.now()-begin
  const r=e.profile
  const next=()=>new Promise(requestAnimationFrame)
  function draw(){r.info.reset();e.step(1/60,true,f.sites[0],0,()=>{})}
  window.shot=(x,y,z,a,stage=0)=>{e.setView(x,y,z,a);r.info.reset();e.step(1/60,true,f.sites[0],stage,()=>{})}
  window.run=async (x,y,z,a,n=36)=>{
    e.setView(x,y,z,a)
    for(let i=0;i<6;i++){draw();await next()}
    let last=await next(),frames=[],calls=0,tris=0
    for(let i=0;i<n;i++){
      e.setView(x-i*.1,y,z,a+i*.0015)
      draw();const t=await next()
      calls+=r.info.render.calls;tris+=r.info.render.triangles
      frames.push(t-last);last=t
    }
    frames.sort((a,b)=>a-b)
    return {frames:n,median:frames[n>>1].toFixed(1),p90:frames[Math.floor(n*.9)].toFixed(1),calls:Math.round(calls/n),tris:Math.round(tris/n)}
  }
  window.opening=()=>{e.spawn(f.sites[0]);draw()}
  window.visit=i=>{e.land(f.sites[i]);e.step(.05,false,f.sites[i],.3,()=>{})}
  return {load:Math.round(load),size:r.domElement.width+'x'+r.domElement.height}
}`,
    resolveDir: src,
  },
  bundle: true,
  write: false,
  format: 'iife',
  nodePaths: [resolve('node_modules')],
  plugins: [
    {
      name: 'views',
      setup(b) {
        b.onLoad({ filter: /flight\.js$/ }, ({ path }) => ({
          contents: readFileSync(path, 'utf8').replace(
            'const e = {',
            'renderer.info.autoReset=false; const e = {profile:renderer,setView(x,y,z,a){where=null;pos.set(x,y,z);yaw=camYaw=a},',
          ),
        }))
      },
    },
  ],
})
const browser = await webkit.launch({ executablePath: process.env.KINGS_PARROT_WEBKIT })
mkdirSync('test-results', { recursive: true })
try {
  for (const city of ['lisbon', 'london']) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) {
        console.log(m.text().slice(0, 450))
        if (m.type() === 'error') errors.push(m.text())
      }
    })
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(pathToFileURL(resolve('release/The King’s Parrot.html')).href)
    await p.evaluate(() => {
      document.body.innerHTML = '<canvas></canvas>'
      document.body.dataset.view = 'view'
    })
    await p.addScriptTag({ content: out.outputFiles[0].text })
    console.log(label, city, await p.evaluate((c) => preview(c), city))
    const shot = async (name) => {
      await p.waitForTimeout(100)
      await p.screenshot({
        path: 'test-results/' + label + '-' + city + '-' + name + '.jpg',
        quality: 95,
        timeout: 90000,
      })
    }
    for (const [name, view] of Object.entries({
      water: [105, 27, 65, -1.2],
      roofs: [45, 38, -16, -1.04],
    })) {
      if (!process.argv.includes('--quick')) console.log(name, await p.evaluate((a) => run(...a), view))
      await p.evaluate((a) => shot(...a), view)
      await shot(name)
    }
    await p.evaluate(() => opening())
    await shot('open')
    for (const [name, view] of Object.entries(
      city === 'lisbon'
        ? { hill: [-63, 42, 13, 0.79], port: [57, 11, 70, -0.98] }
        : { tower: [60, 24, 53, 0.81], port: [-65, 10, 68, -1.07], night: [54, 31, 8, -1.11, 0.92] },
    )) {
      await p.evaluate((a) => shot(...a), view)
      await shot(name)
    }
    await p.evaluate(() => visit(0))
    await shot('window')
    if (errors.length) throw Error(errors[0])
    await p.close()
  }
} finally {
  await browser.close()
}
