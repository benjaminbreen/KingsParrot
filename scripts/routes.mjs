// Test the escape with the real roof boundaries and wind steering. Suppress only the draw pass.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const code = (
  await build({
    define: { 'import.meta.url': 'location.href' },
    stdin: {
      contents: `
import {engine} from './src/flight.js'
import {caseFile,fresh} from './src/cases.js'
window.run=async city=>{
  const s=fresh(city,42),e=await engine(document.querySelector('canvas'),city,caseFile(city,42),s,{event(){}})
  let bad=[],longest=0
  for(let seed=0;seed<500;seed++){
    const route=caseFile(city,seed).route.map(([x,y,z])=>({x,y,z}))
    let dt=1/[20,30,60,90][seed%4],t=0
    e.start(route[0]);e.auto=true
    while(t<60&&e.chase<route.length){
      const target=route[e.chase]
      if(e.pos.distanceTo(target)<8.35){e.chase++;e.sparkle();continue}
      e.step(dt,true,target,0,()=>{})
      t+=dt
    }
    longest=Math.max(t,longest)
    if(e.chase!==8)bad.push([seed,e.chase,e.pos.toArray(),route[e.chase]])
  }
  e.destroy()
  return {city,longest,count:bad.length,bad:bad.slice(0,4)}
}`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    plugins: [
      {
        name: 'physics',
        setup(b) {
          b.onLoad({ filter: /flight\.js$/ }, ({ path }) => ({
            contents: readFileSync(path, 'utf8').replace(
              'sound.motor(playing',
              'return; sound.motor(playing',
            ),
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
try {
  for (const city of ['lisbon', 'london']) {
    const p = await browser.newPage()
    await p.goto(pathToFileURL(process.cwd() + '/release/The King’s Parrot.html').href)
    await p.addScriptTag({ content: code })
    const test = await p.evaluate((city) => window.run(city), city)
    console.log(JSON.stringify(test))
    assert.equal(test.count, 0)
    await p.close()
  }
} finally {
  await browser.close()
}
