import { Mason } from './geometry.js'
import { random } from './cases.js'

const oak = 0x572e1a,
  cherry = 0x983720,
  tar = 0x302026,
  brass = 0xe4a13b
const flax = 0xffe6bb,
  wood = 0xbd8049,
  hemp = 0x8e6a45
const sides = [-1, 1]

// Local +z is the bow. The same sections describe the side planks, painted
// wale, cap rail and inner floor. The ends rise clear of the middle seats.
function boat(m, l, r, kind, crew) {
  const quad = m.quad.bind(m),
    face = m.face.bind(m),
    rod = m.rod.bind(m)
  const sail = kind === 'sail',
    light = kind === 'ferry'
  const long = sail ? 4.21 : light ? 3.57 : 3.96
  const beam = sail ? 1.33 : light ? 0.92 : 1.46
  const deck = light ? 0.22 : 0.37
  const paint = l ? [0x13616d, 0xb93221, 0x075047, 0x297491] : [0x4b3026, 0x7f201c, 0x214343, 0x292830]
  const band = paint[Math.floor(r() * paint.length)]
  const edge = l ? (r() < 0.5 ? 0xffd878 : flax) : r() < 0.5 ? 0xd37634 : 0xe0b878
  const body = l ? (r() < 0.55 ? 0xffefcf : cherry) : r() < 0.6 ? oak : 0x2b2927
  const widths = light
    ? [0.12, 0.67, 0.95, 1, 0.89, 0.57, 0.022]
    : sail
      ? [0.45, 0.81, 0.97, 1, 0.92, 0.62, 0.036]
      : [0.72, 0.92, 1, 1, 0.97, 0.79, 0.27]
  const ribs = widths.map((w, i) => {
    const t = (i - 3) / 3
    const top = deck + 0.31 + t * t * (l ? 0.58 : 0.29) + Math.max(t, 0) ** 5 * (l ? 0.32 : 0.12)
    const y = deck + 0.24 * Math.abs(t) ** 4
    const point = (s, v, scale, off) => [w * beam * s * scale, v, t * (long + off)]
    return sides.map((s) => [
      point(s, -0.65, 0.54, -0.58),
      point(s, top - 0.24, 0.96, -0.09),
      point(s, top - 0.058, 1, -0.015),
      point(s, top, 1.03, 0),
      point(s, top, 0.91, -0.035),
      point(s, y, 0.88, -0.084),
    ])
  })
  for (let j = 1; j < ribs.length; j++) {
    const a = ribs[j - 1],
      b = ribs[j]
    for (let k = 0; k < 2; k++) {
      const u = a[k],
        v = b[k]
      for (let h = 0; h < 5; h++)
        quad(u[h], v[h], v[h + 1], u[h + 1], [body, band, edge, wood, oak][h], 0, 1, 1, h ? 0.77 : 0.33)
    }
    quad(a[0][5], a[1][5], b[1][5], b[0][5], 0xffdb9f, 8, 1, 0.8)
  }
  for (const j of [0, 6]) {
    const [a, b] = ribs[j]
    quad(a[0], b[0], b[3], a[3], body, 0, 1, 1, 0.36)
    quad(a[3], b[3], b[5], a[5], band)
  }
  // Stem, tiller and thwarts.
  rod([0, -0.26, long - 0.38], [0, ribs[6][0][3][1] + 0.19, long + 0.01], 0.077, band, 3, 0.056)
  rod([0, deck + 0.73, -long - 0.18], [0, deck + 0.35, -long + 1.19], 0.067, wood, 3, 0.043)
  quad(
    [0, -0.23, -long - 0.33],
    [0, -0.23, -long + 0.12],
    [0, deck + 0.72, -long - 0.1],
    [0, deck + 0.42, -long - 0.38],
    oak,
  )
  for (const k of [-1, 0, 1]) {
    const z = k * 1.24,
      w = beam * (k ? 0.86 : 0.98),
      h = deck + 0.193
    quad([-w, h, z - 0.13], [w, h, z - 0.13], [w, h, z + 0.13], [-w, h, z + 0.13], wood)
    quad([-w, h - 0.092, z - 0.13], [w, h - 0.092, z - 0.13], [w, h, z - 0.13], [-w, h, z - 0.13], oak)
  }
  // Taut lines are narrow strips. Their orientation alternates across the rig.
  function line(a, b, w = 0.022, c = tar) {
    const u = Math.abs(a[1] - b[1]) > Math.abs(a[2] - b[2]) ? [w, 0, w] : [0, w, 0]
    const p = ([x, y, z]) => [x + u[0], y + u[1], z + u[2]]
    quad(a, b, p(b), p(a), c)
  }
  if (sail) {
    const h = l ? 6.98 : 6.3,
      foot = [0, deck, 1.16],
      peak = [0, h, 1.01]
    rod(foot, peak, 0.105, oak, 5, 0.048)
    for (const s of sides) line([s * beam, deck + 0.3, -0.62], peak)
    line([0, deck + 0.72, long], peak)
    line([0, deck + 0.52, -long], peak)
    const cloth = l ? (r() < 0.23 ? 0xeaa24e : flax) : r() < 0.56 ? 0xc15a34 : 0xe9cca0
    // A long diagonal yard and lateen on the Tagus. On the Thames the
    // sprit lifts the upper after corner of a four-sided working sail.
    const front = l ? [0, 1.48, 3.35] : [0, h - 0.52, 1.08]
    const tip = l ? [-0.63, 8.13, -3.69] : [-0.81, h + 0.37, -3.15]
    const toe = l ? front : [0, 1.09, 1.13],
      clew = [-0.47, 1.32, -2.83]
    rod(l ? front : [0, 1.41, 1.18], tip, 0.071, wood, 4, 0.047)
    if (l) line(tip, peak)
    line(clew, [0, deck + 0.55, -long])
    function panel(t, v) {
      const p = front.map((n, i) => n + t * (tip[i] - n))
      const b = toe.map((n, i) => n + t * (clew[i] - n))
      const a = p.map((n, i) => n + (b[i] - n) * v)
      a[0] += Math.sin(Math.PI * t) * (0.34 + 0.47 * Math.sin(Math.PI * v))
      return a
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6,
        b = (i + 1) / 6
      for (let j = 0; j < 3; j++) {
        const p = panel(a, j / 3),
          q = panel(b, j / 3),
          f = panel(b, (j + 1) / 3),
          g = panel(a, (j + 1) / 3)
        const color = j === 2 && l && i === 5 ? edge : cloth
        face(l && !i ? [p, q, f] : [p, q, f, g], color, 0, 1, 1, i % 2 ? 0.84 : 0.95)
        if (j < 2 && i > 0) line(p, g, 0.018, hemp)
      }
    }
    if (!l)
      face(
        [
          [0, 1.28, 3.48],
          [0, 1.08, 1.48],
          [0, 5.11, 1.15],
        ],
        flax,
      )
    const [a, b, c] = l ? tip : peak
    face(
      [
        [a, b, c],
        [a, b - 0.42, c],
        [a + 1.27, b - 0.34, c - 0.32],
      ],
      l ? 0xd12517 : 0xe5a334,
    )
  } else if (light) {
    // Raised stern cover. The scalloped valance faces the landing.
    for (const s of sides)
      for (const z of [-2.22, -0.78]) rod([0.58 * s, deck, z], [0.58 * s, 1.77, z], 0.039, oak, 3)
    for (let i = 0; i < 6; i++) {
      const p = (j, z) => [-0.72 + j * 0.24, 1.69 + 0.37 * Math.sin((Math.PI * j) / 6), z]
      const c = i % 2 && l ? flax : band
      quad(p(i, -2.47), p(i + 1, -2.47), p(i + 1, -0.63), p(i, -0.63), c)
      face([p(i, -2.47), p(i + 1, -2.47), [p(i + 0.5, -2.47)[0], 1.48, -2.48]], edge)
    }
    for (const s of sides) {
      const a = [s * 0.84, deck + 0.37, 0.57],
        b = [s * (crew ? 2.32 : 0.94), 0.13, crew ? 1.37 : 2.24]
      rod([s * 0.14, deck + 0.52, crew ? 0.36 : -1.3], a, 0.039, wood, 3)
      rod(a, b, 0.047, wood, 3, 0.033)
      const end = [b[0] + s * (crew ? 0.59 : 0), 0.015, b[2] + (crew ? 0.25 : 0.7)]
      quad(b, [b[0], 0.19, b[2] + 0.13], [end[0], 0.12, end[2] + 0.18], end, band)
    }
  }
  if (!light) {
    const z = sail ? -1.1 : 0.92
    for (const s of sides) {
      const a = 0.4 * s
      m.box(a, deck + 0.05, z, 0.74, 0.79, 1.33, 0xffce92, 8)
      for (const t of sides) {
        const b = z + 0.39 * t
        quad(
          [a - 0.376, deck + 0.86, b - 0.03],
          [a + 0.376, deck + 0.86, b - 0.03],
          [a + 0.376, deck + 0.86, b + 0.03],
          [a - 0.376, deck + 0.86, b + 0.03],
          oak,
        )
      }
    }
    if (!sail) {
      for (const s of sides) {
        const x = s * 0.47
        m.shaft(x, deck + 0.12, -1.11, 0.38, 0.54, 0xab6435, 6, 0.45)
        m.shaft(x, deck + 0.66, -1.11, 0.45, 0.45, wood, 6, 0.38)
        m.shaft(x, deck + 0.61, -1.11, 0.47, 0.085, tar, 6)
      }
      for (const s of sides)
        line([s * 1.06, deck + 0.36, -2.4], [s * 0.99, deck + 0.41, 2.4], 0.06, hemp)
    }
  }
  if (crew) {
    const x = light ? 0 : 0.29,
      z = light ? 0 : -2.62
    const waist = deck + (light ? 0.24 : 0.71)
    const shirt = l ? flax : 0x54738d
    if (!light) m.shaft(x, deck, z, 0.17, 0.73, tar, 5, 0.21)
    m.shaft(x, waist, z, 0.23, 0.61, shirt, 5, 0.29)
    m.shaft(x, waist + 0.59, z, 0.15, 0.31, 0xc78052, 6, 0.19)
    m.shaft(x, waist + 0.86, z, 0.245, 0.18, l ? 0xc52e1c : tar, 6, 0.143)
    for (const s of sides)
      rod(
        [x + 0.21 * s, waist + 0.52, z],
        [x + 0.19 * s, waist + 0.19, z + 0.36],
        0.078,
        shirt,
        4,
        0.064,
      )
  }
}

// Bake transforms per craft, sharing both material buffers across a whole
// group. Two slow heaves and a short drift leave the racing water open.
export function watermen(scene, city, maps, moorings) {
  const l = city === 'lisbon',
    r = random(l ? 443 : 719)
  const quay = new Mason(),
    river = new Mason()
  function add(m, x, z, yaw, kind, crew = false, scale = 1) {
    const starts = new Map([...m.batches].map(([k, b]) => [k, b.pos.length]))
    boat(m, l, r, kind, crew)
    const c = Math.cos(yaw) * scale,
      s = Math.sin(yaw) * scale
    for (const [k, b] of m.batches) {
      const a = b.pos
      for (let j = starts.get(k) ?? 0; j < a.length; j += 3) {
        const u = a[j],
          v = a[j + 2]
        a[j] = x + u * c + v * s
        a[j + 1] *= scale
        a[j + 2] = z + v * c - u * s
      }
    }
  }
  for (let i = 0; i < moorings.length; i++) {
    const [x, z] = moorings[i]
    const kind = (l ? ['sail', 'cargo', 'sail', 'ferry'] : ['ferry', 'sail', 'cargo', 'ferry'])[i % 4]
    add(
      quay,
      x,
      Math.min(57, z),
      i % 2 ? Math.PI : 0,
      kind,
      i % 5 === 1 && kind !== 'ferry',
      0.93 + r() * 0.06,
    )
  }
  add(river, -48, 60.05, 1.58, 'ferry', true, 0.89)
  add(river, 3, 60.1, -1.72, l ? 'sail' : 'ferry', l, 0.9)
  add(river, 112, 59.62, 1.37, 'cargo', false, 0.89)
  add(river, -92, 134, 2.45, 'sail', true, 1.25)
  add(river, -102, 140, 1.82, 'ferry', false, 1.1)
  add(river, 19, 119, -0.61, 'cargo', true, 1.23)
  add(river, 28, 125, -0.43, 'sail', false, 1.38)
  const fixed = quay.build(scene, maps),
    afloat = river.build(scene, maps)
  for (const g of [fixed, afloat]) for (const m of g.children) m.layers.enable(1)
  fixed.position.y = afloat.position.y = -0.5
  return {
    update(t) {
      fixed.position.y = -0.5 + 0.061 * Math.sin(t * 1.64)
      afloat.position.y = -0.5 + 0.09 * Math.sin(t * 1.24 + 2.7)
      afloat.position.x = 1.81 * Math.sin(t * 0.29)
    },
  }
}
