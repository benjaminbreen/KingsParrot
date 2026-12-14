import { notices } from './notices.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
const data = {}
const types = { woff2: 'font/woff2', webp: 'image/webp', glb: 'model/gltf-binary' }

for (const f of fs.readdirSync('art')) {
  const t = types[f.split('.').at(-1)]
  if (t) data[f] = 'data:' + t + ';base64,' + fs.readFileSync('art/' + f).toString('base64')
}
const read = (f) => fs.readFileSync(f, 'utf8')
const { outputFiles } = await build({
  define: { 'import.meta.url': 'location.href' },
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  target: 'es2020',
})
const css = read('src/style.css').replace(
  /url\(['"]?(?:\.\.\/|\.\/)?art\/([^'")]+)['"]?\)/g,
  (_, f) => 'url(' + data[f] + ')',
)
const html = read('index.html')
  .replace(/<script id="offline">.*?<\/script>/, '')
  .replace('./art/parrot.svg', 'data:image/svg+xml,' + encodeURIComponent(read('art/parrot.svg')))
  .replace('<link rel="stylesheet" href="./src/style.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="./src/main.js"></script>', '<!--script-->')
const result = html.replace(
  '<!--script-->',
  () =>
    '<script>window.kingFiles=' +
    JSON.stringify(data) +
    ';\n' +
    outputFiles[0].text.replace(/<\/script/gi, '<\\/script') +
    '</script><!--' +
    notices.replaceAll('--', '—') +
    '-->',
)
if (!result.includes('kingFiles') || result.includes('url(undefined)')) throw new Error('Missing files')
fs.mkdirSync('release', { recursive: true })
fs.writeFileSync('release/The King’s Parrot.html', result)
fs.copyFileSync('scripts/lab.html', 'release/Flight Lab.html')
console.log('Offline build', (result.length / 1048576).toFixed(2), 'MiB')
