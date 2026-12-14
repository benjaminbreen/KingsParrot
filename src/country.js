import { shore, terrain } from './planning.js'
import { random } from './cases.js'

export const span = 128
export const stride = 8
const { sin, cos, floor, hypot, max, abs, imul } = Math
const ease = (n) => (n <= 0 ? 0 : n >= 1 ? 1 : n * n * (3 - 2 * n))
export const keyFor = (i, j) => i + ',' + j
export function hash(i, j, salt = 0) {
  let n = imul(i, 0x65d200ce) ^ imul(j, 0x1b873593) ^ salt
  n = imul(n ^ (n >>> 16), 0x7feb352d)
  n = imul(n ^ (n >>> 15), 0x846ca68b)
  return (n ^ (n >>> 16)) >>> 0
}
export function inBorough(city, x, z) {
  return city === 'london' && x >= -280 && x <= 240 && z >= 185 && z <= 370
}
export function river(city, x) {
  const london = city === 'london'
  const k = ease((abs(x) - 280) / 315)
  const bend = k * (96 * sin(x * 0.0021) + 65 * cos(x * 0.004) + 31 * sin(x * 0.009))
  const north = shore(city, x) + bend
  const south =
    (london ? 185 : 245 + 13 * cos(x * 0.017) + 11 * sin(x * 0.031)) +
    bend +
    k * (32 * cos(x * 0.005) + 16 * sin(x * 0.012))
  return [north, south]
}
const words = {
  london: [
    [
      'Ash',
      'Horn',
      'White',
      'Wych',
      'Kings',
      'Black',
      'Gold',
      'West',
      'Fox',
      'Hazel',
      'Alder',
      'Thorn',
      'Oat',
      'Green',
      'Silver',
      'Crow',
      'Bram',
      'Oak',
      'High',
      'Hart',
    ],
    [
      'wick',
      'croft',
      'bourne',
      'hurst',
      'ford',
      'bury',
      'wood',
      'brook',
      'ham',
      'field',
      'ley',
      'well',
      'combe',
      'dean',
      'mere',
      'stead',
      'hill',
      'gate',
      'worth',
      'ton',
    ],
  ],
  lisbon: [
    [
      'Quinta',
      'Vila',
      'Vale',
      'Casal',
      'Fonte',
      'Alto',
      'Várzea',
      'Monte',
      'Ribeira',
      'Horta',
      'Pinhal',
      'Lagoa',
      'Aldeia',
      'Serra',
      'Póvoa',
      'Cruz',
    ],
    [
      'da Lua',
      'do Rei',
      'dos Frades',
      'da Pedra',
      'da Graça',
      'das Salinas',
      'das Laranjas',
      'dos Anjos',
      'do Sol',
      'da Serra',
      'da Tapada',
      'dos Pombos',
      'das Flores',
      'da Fonte',
      'dos Pinheiros',
      'da Vinha',
      'do Mar',
      'dos Ventos',
      'do Moinho',
      'da Estrela',
    ],
  ],
}
const villages = ['mill', 'orchard', 'inn', 'farm', 'chapel']
// Built from cell coordinates, independent of discovery order and of the case.
// The two near crossings set a useful first destination for a new flight.
export function hamlet(city, i, j) {
  const london = city === 'london'
  const seed = hash(i, j, london ? 1665 : 1709)
  const r = random(seed)
  const first = i === -1 && j === 3
  if (r() > 0.38 && !first) return null
  const x = (i + 0.5) * span + (first ? 0 : Math.round(r() * 40 - 20))
  const z = (j + 0.5) * span + Math.round(r() * 36 - 18)
  const [north, south] = river(city, x)
  if (z > north - 92 && z < south + 92) return null
  if (abs(x) < 332 && z > -295 && z < (london ? 409 : 90)) return null
  const pick = (a) => a[Math.floor(r() * a.length)]
  const [a, b] = words[city]
  const kind = first ? 'mill' : pick(villages)
  const name = pick(a) + (london ? '' : ' ') + pick(b)
  return { key: keyFor(i, j), x, z, kind, seed, name }
}
function rawHill(city, x, z) {
  const l = city === 'london'
  const h =
    0.39 * sin(z * 0.019 + x * 0.005) +
    0.33 * cos(x * 0.024 - z * 0.013) +
    0.19 * sin(x * 0.032 + z * 0.037) +
    0.09 * cos(z * 0.077 - x * 0.051)
  return (l ? 11 : 18) + (l ? 11 : 18) * h + 3.4 * sin(z * 0.008 + x * 0.014)
}
function base(city, x, z) {
  const [n, s] = river(city, x)
  const north = z <= n
  const d = north ? n - z : z - s
  if (!north && d < -8) return -5
  if (!north && d < 0) return 0.91 + d * 0.75
  const l = city === 'london'
  const edge = north ? max(abs(x) - 280, -244 - z) : l ? max(-280 - x, x - 240, z - 370) : 200
  if (north && edge <= 0) return terrain(city, x, z) - 0.24
  if (!north && l && edge <= 0) return 0.91
  const origin = north ? terrain(city, x, z) - 0.24 : 0.91
  const mix = ease((edge + 1) / 85) * ease(d / 74)
  const h = rawHill(city, x, z)
  return max(0.8, origin * (1 - mix) + max(1.5, h) * mix)
}
export function sample(city, x, z) {
  let h = base(city, x, z)
  const v = hamlet(city, floor(x / span), floor(z / span))
  if (v) {
    const radius = hypot(x - v.x, z - v.z)
    if (radius < 42) {
      const level = base(city, v.x, v.z)
      h = level + ease((radius - 26) / 16) * (h - level)
    }
  }
  return h
}
// Match the diagonal of the actual terrain triangles. A farmer's shoes, the
// camera and the foot of a tree all query this same piecewise planar surface.
export function fieldHeight(city, x, z, read = (a, b) => sample(city, a, b)) {
  const a = floor(x / stride) * stride,
    b = floor(z / stride) * stride
  const u = (x - a) / stride,
    v = (z - b) / stride
  const h = read(a, b),
    end = read(a + stride, b + stride)
  if (u > v) return (1 - u) * h + (u - v) * read(a + stride, b) + v * end
  return (1 - v) * h + (v - u) * read(a, b + stride) + u * end
}
export function outside(city, x, z) {
  if (inBorough(city, x, z)) return true
  const [, s] = river(city, x)
  return abs(x) > 205 || z < -167 || z > s - 32
}
export function fieldsAt(city, x, z, radius) {
  const a = floor(x / span),
    b = floor(z / span),
    list = []
  for (let j = b - radius; j <= b + radius; j++)
    for (let i = a - radius; i <= a + radius; i++) {
      const v = hamlet(city, i, j)
      if (v) list.push(v)
    }
  return list
}
// Nearest-first load plan. Keep a wider eviction circle than the draw radius
// so changing heading or circling a seam doesn't churn buffers.
export function planTiles(x, z) {
  const list = []
  const a = floor(x / span),
    b = floor(z / span)
  for (let j = b - 5; j <= b + 5; j++)
    for (let i = a - 5; i <= a + 5; i++) {
      const d = hypot((i + 0.5) * span - x, (j + 0.5) * span - z)
      if (d < 585) list.push({ i, j, d, key: keyFor(i, j) })
    }
  return list.sort((a, b) => a.d - b.d)
}
