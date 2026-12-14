import { random } from './cases.js'
import { hash, outside, river, inBorough } from './country.js'
import { locationName } from './survey.js'
import { plans } from './planning.js'

const { hypot, round, abs } = Math
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
export const range = (a, b) =>
  distance(a, b) < 1000 ? round(distance(a, b)) + ' m' : (distance(a, b) / 1000).toFixed(1) + ' km'
export function district(city, p, local) {
  if (inBorough(city, p.x, p.z)) return local ? local.name + ' · Southwark' : 'Southwark'
  if (!outside(city, p.x, p.z)) return locationName(city, p.x, p.z)
  if (local) return local.name
  const [n, s] = river(city, p.x)
  if (p.z >= n && p.z < s) return city === 'london' ? 'Thames' : 'Rio Tejo'
  return city === 'london'
    ? p.z >= s
      ? 'The southern fields'
      : 'The northern fields'
    : p.z >= s
      ? 'Além do Tejo'
      : 'The vineyards'
}
const signs = {
  london: [
    'The Fox and Grapes',
    'The Black Swan',
    'The Three Crowns',
    'The Chequered Hart',
    'The Green Man',
    'The Golden Hind',
    'The White Horse',
    'The Bell and Key',
    'The Sugar Loaf',
    'The Red Lion',
    'The Mermaid',
    'The Rose',
  ],
  lisbon: [
    'The Painted Tile',
    'The Sea Horse',
    'The Two Parrots',
    'The Copper Pot',
    'The Seven Hills',
    'The Blue Star',
    'The Orange Tree',
    'The Silver Key',
    'The Broken Mast',
    'The Green Olive',
    'The Red Sail',
    'The Lemon Grove',
  ],
}
const requests = [
  [
    'My brother owes me sixpence. Tell him where to leave it.',
    'He says the sixpence is on the counter. Mind you don’t swallow it.',
  ],
  [
    'The fiddlers are waiting. Tell them where the wedding party went.',
    'I can hear them tuning up already.',
  ],
  [
    'The dyer has a parcel of scarlet silk. Tell her where to send it.',
    'Scarlet silk? We’ll know the colour by your tail.',
  ],
  [
    'The baker has gone looking for his lost goose. Tell him where I saw it.',
    'He’s off at a run. I think the goose will win.',
  ],
  [
    'My aunt has my clean shirt. Tell her where I’m staying tonight.',
    'I’ll hang it in the window so you can see it from above.',
  ],
  [
    'The carrier left a cage on the road. Tell him which sign to look for.',
    'That was quick. The latch was open and the cage was empty.',
  ],
]
export function letter(city, from, stops, count, plot) {
  const choices = stops.filter(
    (v) => v.key !== from.key && distance(v, from) > 94 && distance(v, from) < 490,
  )
  if (!choices.length) return null
  const roll = random(hash(from.seed, count, plot))
  const rural = choices.filter((v) => v.kind !== 'borough')
  const list = from.kind === 'borough' && rural.length ? rural : choices
  const to = list[Math.floor(roll() * Math.min(5, list.length))]
  const words = []
  while (words.length < 3) {
    const phrase = signs[city][Math.floor(roll() * signs[city].length)]
    if (!words.includes(phrase)) words.push(phrase)
  }
  const [ask, reply] = requests[Math.floor(roll() * requests.length)]
  return {
    from: from.name,
    to,
    words,
    correct: Math.floor(roll() * 3),
    ask,
    reply,
    seconds: 0,
    par: Math.ceil(8 + distance(from, to) / 22),
  }
}
export function routes(city, origin, stops, bag, selected) {
  const shown = []
  function add(v) {
    if (v && !shown.some((p) => p.key === v.key)) shown.push(v)
  }
  add(bag?.to)
  add(selected)
  const atHome = !outside(city, origin.x, origin.z)
  if (city === 'london' && atHome) add(stops.find((v) => v.key === 's0'))
  if (atHome) add(stops.find((v) => v.key === '-1,3'))
  for (const p of stops) {
    if (shown.length >= 8) break
    add(p)
  }
  return shown
}
export function drawCountry(canvas, city, p, yaw, places, selected, bag, roads) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const roll = random(819)
  const visible = places.filter((v) => distance(p, v) < 720)
  const mid = (a) =>
    (Math.min(p[a], ...visible.map((v) => v[a])) + Math.max(p[a], ...visible.map((v) => v[a]))) / 2
  const cx = mid('x'),
    cz = mid('z')
  const scale = Math.min(
    1.85,
    ...[p, ...visible].flatMap((v) => [
      (w * 0.5 - 61) / Math.max(1, abs(v.x - cx)),
      (h * 0.5 - 52) / Math.max(1, abs(v.z - cz)),
    ]),
  )
  const X = (x) => w / 2 + (x - cx) * scale,
    Y = (z) => h / 2 + (z - cz) * scale
  const paper = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62)
  paper.addColorStop(0, '#f9ecc3')
  paper.addColorStop(1, '#dcc290')
  c.fillStyle = paper
  c.fillRect(0, 0, w, h)
  c.save()
  c.beginPath()
  c.rect(11, 11, w - 22, h - 22)
  c.clip()
  // Broken field boundaries and engraved groves lead up to the surveyed roads.
  c.strokeStyle = '#72633746'
  c.lineWidth = 0.9
  for (let i = 0; i < 340; i++) {
    const a = roll() * w,
      b = roll() * h
    const x = cx + (a - w * 0.5) / scale,
      z = cz + (b - h * 0.5) / scale
    if (inBorough(city, x, z) || (abs(x) < 245 && z > -197 && z < 46)) continue
    c.save()
    c.translate(a, b)
    c.rotate((roll() - 0.5) * 1.1)
    if (roll() > 0.73) {
      for (let j = 0; j < 6; j++) {
        const u = roll() * 19,
          v = roll() * 15
        c.strokeStyle = '#45513eb0'
        c.fillStyle = '#afb27d'
        c.beginPath()
        c.moveTo(u, v)
        c.lineTo(u, v + 6)
        c.stroke()
        c.beginPath()
        c.ellipse(u, v, 3, 5, 0, 0, Math.PI * 2)
        c.fill()
        c.stroke()
      }
    } else {
      c.beginPath()
      for (let j = 0; j < 7; j++) {
        c.moveTo(j * 3, 0)
        c.lineTo(j * 3 + 7, -11)
      }
      c.stroke()
    }
    c.restore()
  }
  function lane(line, width) {
    const d = Math.max(1.4, width * scale)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      const len = Math.hypot(u - x, v - z) * scale
      if (!len) continue
      c.save()
      c.translate(X(x), Y(z))
      c.rotate(Math.atan2(v - z, u - x))
      c.fillStyle = '#aa9166'
      c.fillRect(0, -d * 0.5, len, d)
      c.fillStyle = '#f4dfaf'
      c.fillRect(0, -d * 0.31, len, d * 0.62)
      c.strokeStyle = '#653e32'
      c.lineWidth = 0.84
      for (let a = 1; a < len - 4; a += 5) {
        const side = roll() < 0.5 ? -1 : 1
        if (roll() < 0.25) continue
        c.fillStyle = roll() > 0.4 ? '#b37552' : '#836756'
        const ht = 3 + roll() * 6,
          y = side > 0 ? d * 0.53 : -d * 0.53 - ht
        c.fillRect(a, y, 4, ht)
        c.strokeRect(a, y, 4, ht)
      }
      c.restore()
    }
  }
  for (const [, d, line] of plans[city].roads) lane(line, d)
  const left = cx - w / (scale * 2),
    right = cx + w / (scale * 2)
  const poly = []
  for (let i = 0; i <= 240; i++) {
    const x = left + (i * (right - left)) / 240
    poly.push([X(x), ...river(city, x).map(Y)])
  }
  c.beginPath()
  for (const [x, y] of poly) c.lineTo(x, y)
  for (const [x, , y] of poly.reverse()) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = '#8ab0a4'
  c.fill()
  c.lineWidth = 3
  c.strokeStyle = '#395753'
  c.stroke()
  c.save()
  c.clip()
  for (let j = 0; j < 590; j++) {
    c.fillStyle = roll() < 0.5 ? '#3b636451' : '#ebdb987a'
    c.fillRect(roll() * w, roll() * h, 10 + roll() * 47, 1.4)
  }
  c.restore()
  c.fillStyle = '#123339'
  c.font = 'italic 24px Caslon,serif'
  c.textAlign = 'center'
  const [n, s] = river(city, cx)
  c.fillText(city === 'london' ? 'Thames' : 'Rio Tejo', w / 2, Y((n + s) / 2))
  if (city === 'london') {
    c.fillStyle = '#876447'
    c.fillRect(X(-141), Y(36), 12 * scale, 150 * scale)
    for (const [, d, line] of roads) lane(line, d)
  }
  c.fillStyle = '#715338'
  c.font = 'italic 32px Caslon,serif'
  c.strokeStyle = '#f7e6bd'
  c.lineWidth = 6
  const caption = (name, x, z) => {
    c.strokeText(name, X(x), Y(z))
    c.fillText(name, X(x), Y(z))
  }
  caption(city === 'london' ? 'London' : 'Lisboa', -11, -39)
  if (city === 'london') caption('Southwark', 21, 311)
  const route = bag?.to || selected
  if (route) {
    c.beginPath()
    c.moveTo(X(p.x), Y(p.z))
    c.lineTo(X(route.x), Y(route.z))
    c.setLineDash([8, 6])
    c.strokeStyle = '#944325'
    c.lineWidth = 3
    c.stroke()
    c.setLineDash([])
  }
  c.font = '600 23px Archivo,sans-serif'
  const hits = []
  for (const [i, v] of places.entries()) {
    if (!visible.includes(v)) continue
    const x = X(v.x),
      y = Y(v.z)
    if (v.kind !== 'borough')
      lane(
        [
          [v.x - 31, v.z],
          [v.x + 26, v.z],
        ],
        5,
      )
    c.beginPath()
    c.arc(x, y, 21, 0, Math.PI * 2)
    c.fillStyle = route?.key === v.key ? '#9d351e' : '#183b39'
    c.fill()
    c.lineWidth = 2
    c.strokeStyle = '#fbe6ac'
    c.stroke()
    c.fillStyle = '#fff3c6'
    c.fillText(i + 1, x, y + 8)
    hits.push({ x, y, i })
  }
  c.save()
  c.translate(X(p.x), Y(p.z))
  c.rotate(yaw)
  c.beginPath()
  c.moveTo(0, -18)
  c.lineTo(12, 12)
  c.lineTo(0, 6)
  c.lineTo(-12, 12)
  c.closePath()
  c.fillStyle = '#c5431a'
  c.fill()
  c.strokeStyle = '#ffedb0'
  c.lineWidth = 2
  c.stroke()
  c.restore()
  c.restore()
  c.strokeStyle = '#62452c'
  c.lineWidth = 2
  for (const d of [5, 10]) c.strokeRect(d, d, w - d * 2, h - d * 2)
  c.fillStyle = '#302819'
  c.font = '600 20px Archivo,sans-serif'
  c.fillText('↑ N', w - 45, 44)
  return hits
}
