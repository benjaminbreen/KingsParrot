import * as T from 'three'
import { random } from './cases.js'
import { Mason, TAU } from './geometry.js'
import { bounds, spatial } from './planning.js'
import { shopSheet, shopHeight } from './shops.js'
import { boroughPlan } from './boroughPlan.js'
import { furnish } from './boroughCraft.js'
import { boroughGround } from './boroughGround.js'

export { boroughStops, boroughWalks, boroughRoads } from './boroughPlan.js'
const { abs, max, sin, cos, PI, floor } = Math
const oak = 0x573125,
  beam = 0x33201d,
  wood = 0x9c6943,
  cream = 0xffe4ad,
  stone = 0xc3b392,
  rock = 0x937e68,
  clay = 0x954730,
  slate = 0x595462,
  brass = 0xffbf3b
const two = [-1, 1]
const rampHeight = (z) => 1 + (8.65 * (212 - z)) / 27
const rampX = (z) => -135 - (4 * (z - 185)) / 27

export function southwark(scene, maps) {
  const group = new T.Group()
  group.name = 'Southwark'
  group.userData.evening = scene.userData.evening
  scene.add(group)
  const M = new Mason(),
    box = M.box.bind(M),
    quad = M.quad.bind(M),
    shaft = M.shaft.bind(M),
    rod = (a, b, r, c, n = 4) => M.rod(a, b, r, c, n)
  const r = random(665),
    pick = (a) => a[floor(r() * a.length)]
  const atlas = typeof document === 'undefined' ? 3 : shopSheet(maps, 'london')
  const tex = (key) => {
    const i = maps.findIndex((m) => m?.name === 'london-' + key)
    return i > 0 ? i : 7
  }
  const wall = tex('wall'),
    rose = tex('front'),
    belfry = tex('belfry')
  const footprints = [],
    index = spatial(),
    plan = boroughPlan()
  function block(x, z, w, d, top, angle = 0, rise = 0, gable = false) {
    const b = { ...bounds(x, z, w + 0.58, d + 0.58, angle), top, h: top - 1 + rise * 0.5, rise, gable }
    footprints.push(b)
    index.add(b)
  }
  function panel(points, x, y, w, h, tint, shade = 0.62) {
    M.face(points, tint, atlas, 1, 1, shade)
    const uv = M.batch(atlas).uv,
      u = (x + 3) / 2048,
      v = (x + w - 3) / 2048,
      a = 1 - (y + h - 3) / shopHeight,
      b = 1 - (y + 3) / shopHeight
    if (points.length === 4) uv.splice(-8, 8, u, a, v, a, v, b, u, b)
    else uv.splice(-6, 6, u, a, v, a, (u + v) / 2, b)
  }
  function facade(A, B, C, D, k, tint = 0xffefdb) {
    panel([A, B, C, D], (k % 4) * 512, floor(k / 4) * 512, 512, 512, tint, 0.39)
  }
  function shop({ x, z, u, v, w, d, h, rise, skin, gable, angle, water }) {
    const a = w * 0.5,
      b = d * 0.5,
      top = 1 + h,
      peak = top + rise,
      roof = r() < 0.36 ? 5 : 6
    const P = (i, y, j) => [x + i * u - j * v, y, z + i * v + j * u]
    const tone = pick([0xffebd0, 0xf5dac0, 0xfff8ef, 0xeadfd2, 0xfad7b5, 0xcac9d4])
    const hue =
      roof === 5 ? pick([0xf3c09c, 0xfbdfcc, 0xd99870]) : pick([0xb7afaa, 0xa4abc3, 0xe4d9ca, 0xccb89f])
    block(x, z, w, d, top, angle, rise, gable)
    for (const s of two) {
      facade(
        P(-a * s, 1, b * s),
        P(a * s, 1, b * s),
        P(a * s, top, b * s),
        P(-a * s, top, b * s),
        skin,
        tone,
      )
      facade(
        P(a * s, 1, b * s),
        P(a * s, 1, -b * s),
        P(a * s, top, -b * s),
        P(a * s, top, b * s),
        skin,
        tone,
      )
      const ridge = gable ? a : b,
        cross = gable ? b : a
      const V = (i, y, j) => (gable ? P(i, y, j) : P(-j, y, i))
      const side = (ridge + 0.19) * s,
        out = (cross + 0.19) * s
      quad(
        V(side, top, out),
        V(side, top, -out),
        V(0, peak, -out),
        V(0, peak, out),
        hue,
        roof,
        cross * 0.5,
        ridge * 0.35,
        0.64,
      )
      panel(
        [V(-side, top, out), V(side, top, out), V(0, peak, out)],
        (skin % 3) * 512,
        2048,
        512,
        512,
        tone,
      )
      quad(
        V(-side, top - 0.21, out),
        V(side, top - 0.21, out),
        V(side, top + 0.03, out),
        V(-side, top + 0.03, out),
        beam,
      )
      for (const sign of two) {
        const end = side * sign
        quad(
          V(end, top - 0.1, out + s * 0.02),
          V(end * 0.89, top - 0.1, out + s * 0.02),
          V(0, peak - 0.16, out + s * 0.02),
          V(0, peak + 0.07, out + s * 0.02),
          oak,
        )
      }
    }
    if (r() < 0.88) {
      const i = -(0.15 + r() * 0.24) * a,
        j = 0.37 * b
      const [cx, , cz] = P(i, top, j),
        cap = peak + 0.6 + r() * 1.9
      box(cx, top, cz, 0.83, cap - top, 0.76, clay, 7)
      box(cx, cap - 0.19, cz, 1.08, 0.24, 0.96, oak)
      if (water || r() < 0.21) box(cx, cap, cz, 0.39, 0.67, 0.35, clay)
    }
    if (water) {
      // Projecting timber hoists over the doors of the river warehouses.
      const H = top - 0.36
      rod(P(0, H, b), P(0, H, b + 2.2), 0.14, oak)
      rod(P(0, H - 1.4, b), P(0, H, b + 1.7), 0.092, wood)
      rod(P(0, H, b + 1.91), P(0, 2.6, b + 1.91), 0.024, beam)
      const [cx, , cz] = P(0, H, b + 1.91)
      box(cx, 2, cz, 0.8, 0.9, 0.9, wood, 8)
    } else if (r() < 0.35) {
      const k = floor(r() * 16),
        m = a * 0.56
      rod(P(m, 4.8, b), P(m, 4.8, b + 1.53), 0.063, oak)
      panel(
        [P(m, 3.58, b + 0.26), P(m, 3.58, b + 1.43), P(m, 4.75, b + 1.43), P(m, 4.75, b + 0.26)],
        128 * k,
        2560,
        128,
        128,
        0xffffff,
      )
    }
  }
  for (const b of plan.lots) shop(b)
  function pinnacle(x, y, z, h) {
    shaft(x, y, z, 0.53, h * 0.5, stone, 5, 0.36)
    shaft(x, y + h * 0.5, z, 0.39, h * 0.5, cream, 5, 0.018)
  }
  function church(x, z, major) {
    const w = major ? 41 : 21,
      d = major ? 10 : 8,
      h = major ? 14 : 10,
      t = major ? 8.6 : 5.8,
      cap = major ? 32 : 21,
      tx = major ? x + 2 : x - 7
    box(x, 1, z, w, h, d, 0xffead4, wall)
    M.roof(x, h + 1, z, w + 0.5, d + 0.7, 4.2, 0xb1b4ce, 6, 0)
    block(x, z, w, d, h + 1, 0, 4.2)
    if (major) {
      box(x + 2, 1, z, 9, h, 25, 0xfff2e6, rose)
      for (const s of two) {
        const edge = x + 2 + s * 4.79
        quad(
          [edge, h + 1, z - 12.81],
          [edge, h + 1, z + 12.81],
          [x + 2, h + 4.68, z + 12.81],
          [x + 2, h + 4.68, z - 12.81],
          0xb3b7bc,
          6,
          5,
          1.4,
        )
        M.face(
          [
            [x - 2.79, h + 1, z + s * 12.81],
            [x + 6.79, h + 1, z + s * 12.81],
            [x + 2, h + 4.68, z + s * 12.81],
          ],
          stone,
          7,
        )
        for (const q of two) pinnacle(edge, h + 1, z + q * 12.61, 2.7)
      }
      block(x + 2, z, 9, 25, h + 1, 0, 3.68, true)
    }
    for (const s of two) {
      const face = z + s * d * 0.5,
        end = x + w * s * 0.5
      quad(
        [end + 0.05 * s, 1, z + s * d * 0.5],
        [end + 0.05 * s, 1, z - s * d * 0.5],
        [end + 0.05 * s, h + 1, z - s * d * 0.5],
        [end + 0.05 * s, h + 1, z + s * d * 0.5],
        0xffe9d1,
        rose,
      )
      if (major) {
        box(x, 1, face + s * 1.52, w - 1, h * 0.54, 3.38, 0xffdbb4, wall)
        M.roof(x, 1 + h * 0.54, face + s * 1.52, w - 0.8, 3.83, 1.93, 0xbdc0bc, 6, 0.01)
        block(x, face + s * 1.52, w - 1, 3.4, 10.5)
        for (let i = -4; i <= 4; i++) {
          const a = x + i * 4.83
          box(a, 1, face + s * 3.34, 0.58, 7.6, 0.72, stone, 7)
          box(a, 8.6, face + s * 3.34, 0.79, 0.25, 0.84, cream)
        }
      }
      for (let j = 0; j <= (major ? 8 : 4); j++) {
        const a = x + w * (j / (major ? 8 : 4) - 0.5)
        box(a, 1, face, 0.73, h + 0.35, 1.01, stone, 7)
        box(a, 1 + h, face, 0.96, 0.48, 1.17, cream)
        if (major) pinnacle(a, h + 1.39, face, 2.8)
      }
    }
    box(tx, h + 1, z, t, cap - h - 1, t, 0xf4e1c7, wall)
    box(tx, cap - t * 0.87, z, t + 0.15, t * 0.87, t + 0.15, 0xfff5da, belfry)
    box(tx, cap, z, t + 0.84, 0.45, t + 0.84, cream)
    box(tx, cap + 0.44, z, t + 0.33, 0.23, t + 0.33, slate)
    for (const s of two) {
      for (const sign of two) {
        const ax = tx + s * t * 0.5,
          az = z + sign * t * 0.5
        box(ax, h, az, 0.81, cap - h + 0.4, 0.81, stone)
        pinnacle(ax, cap + 0.37, az, major ? 6.1 : 3)
      }
      for (let j = -2; j <= 2; j++) {
        box(tx + (j * t) / 5.4, cap + 0.5, z + s * t * 0.5, t / 9, 0.97, 0.44, stone)
        box(tx + s * t * 0.5, cap + 0.5, z + (j * t) / 5.4, 0.44, 0.97, t / 9, stone)
      }
    }
    shaft(tx, cap, z, 0.065, 4.1, oak, 4)
    box(tx + 0.6, cap + 3.13, z, 1.13, 0.41, 0.082, brass)
    block(tx, z, t + 1, t + 1, cap + 2.3)
  }
  church(-167, 215, true)
  church(-105, 198, false)
  church(-164, 346, false)

  function hall(x, z, w, d, h, mat) {
    box(x, 1, z, w, h, d, 0xffe4c3, mat)
    if (mat === 3 || mat === 4)
      for (const s of two) {
        const n = Math.ceil(w / 8),
          k = Math.ceil(d / 8)
        for (let i = 0; i < n; i++) {
          const a = x - w / 2 + (w * i) / n,
            b = a + w / n,
            q = z + s * (d / 2 + 0.02)
          facade([a, 1, q], [b, 1, q], [b, h + 1, q], [a, h + 1, q], i % 3)
        }
        for (let i = 0; i < k; i++) {
          const a = z - d / 2 + (d * i) / k,
            b = a + d / k,
            q = x + s * (w / 2 + 0.02)
          facade([q, 1, a], [q, 1, b], [q, h + 1, b], [q, h + 1, a], (i + 1) % 3)
        }
      }
    M.roof(x, h + 1, z, w + 0.54, d + 0.42, 3.06, 0xded3c8, 6, 0.07)
    block(x, z, w, d, h + 1, 0, 3.06)
    for (const s of two) box(x, h + 0.76, z + s * d * 0.5, w + 0.6, 0.33, 0.42, oak)
  }
  hall(-205, 202, 25, 10, 10, wall)
  box(-218, 1, 202, 2.4, 11.2, 10.2, 0xffe8c6, rose)
  // A wagon yard off the High Street and a separate hospital court.
  for (const [x, z, w, d, h, mat] of [
    [-126, 303, 36, 17, 7, 3],
    [-84, 268, 39, 13, 6.7, 4],
  ]) {
    for (const s of two) {
      const face = z + (s * d) / 2
      hall(x, face + s * 3.29, w, 6.58, h, mat)
      if (mat === 3) {
        const front = face - s * 1.75
        box(x, 4.15, face - 0.91 * s, w, 0.25, 1.86, wood, 8)
        for (let j = 0; j <= 12; j++) {
          const i = x - w / 2 + (j * w) / 12
          box(i, 1, front, 0.18, 7, 0.18, oak)
          if (j < 12) box(i + w / 24, 4.4, front, 0.094, 0.91, 0.1, oak)
        }
        box(x, 5.34, front, w, 0.14, 0.16, wood)
      }
    }
    hall(x + w / 2 - 2.64, z, 5.1, d, 7.1, mat)
  }
  {
    // Davies' timber amphitheatre on Bankside, open to the sky.
    const P = (i, h, radius) => [
      -251 + sin((TAU * i) / 18) * radius,
      h,
      221 + cos((TAU * i) / 18) * radius,
    ]
    for (let i = 0; i < 18; i++) {
      quad(P(i, 1, 14.5), P(i + 1, 1, 14.5), P(i + 1, 8, 14.5), P(i, 8, 14.5), 0xf6d5b3, 4)
      quad(P(i, 9, 14.9), P(i + 1, 9, 14.9), P(i + 1, 7.81, 8.8), P(i, 7.81, 8.8), 0xeaaf83, 5, 1.9, 1.9)
      quad(P(i, 1, 9.1), P(i + 1, 1, 9.1), P(i + 1, 7.8, 9.1), P(i, 7.8, 9.1), beam)
      quad(P(i, 8, 14.5), P(i + 1, 8, 14.5), P(i + 1, 9, 14.9), P(i, 9, 14.9), oak)
      for (const h of [1.5, 4.43, 7.7]) rod(P(i, h, 9), P(i + 1, h, 9), 0.21, wood)
      rod(P(i, 1, 8.8), P(i, 7.8, 8.8), 0.21, oak)
      rod(P(i, 1, 14.5), P(i, 8.5, 14.5), 0.21, oak)
    }
  }
  function bridge() {
    function at(s, z, up = 0) {
      return [rampX(z) + s * 5.2, rampHeight(z) + up, z]
    }
    for (const s of two) {
      const a = at(s, 185),
        b = at(s, 212)
      quad([a[0], 1, a[2]], [b[0], 1, b[2]], b, a, stone, 7, 5, 1)
      for (let j = 0; j < 10; j++) {
        const p = at(s, 185 + j * 3)
        box(p[0], p[1], p[2], 0.32, 1.16, 0.36, oak)
      }
      for (const y of [0.42, 1.06]) rod(at(s, 185, y), at(s, 212, y), 0.091, wood)
    }
    quad(at(-1, 185), at(1, 185), at(1, 212), at(-1, 212), 0xd5af83, 7, 2, 5)
  }
  bridge()
  // Projecting wharves in separate widths let light through to the piles.
  const piers = [
    -263, -236, -212, -182, -157, -113, -90, -70, -39, -11, 19, 44, 64, 99, 124, 154, 179, 215,
  ]
  for (let x = -280; x < 240; x += 10) {
    box(x + 5, -1.4, 185.22, 10, 2.41, 0.54, rock, 7)
    for (let i = 0; i < 3; i++) box(x + 1 + i * 3.2, -1.3, 184.77, 0.28, 2.72, 0.38, oak)
  }
  for (const [i, x] of piers.entries()) {
    const w = 5 + r() * 7,
      d = 4 + r() * 10
    for (let j = 0; j < 5; j++) box(x, 0.7, 185 - ((j + 0.5) * d) / 5, w, 0.29, d / 5 - 0.026, wood, 8)
    for (const s of two)
      for (const t of [0.1, 0.5, 1])
        box(x + s * (w * 0.5 - 0.23), -1, 185 - d * t, 0.35, 2.49, 0.35, oak)
    if (i % 2) {
      for (let j = 0; j < 8; j++)
        box(x, 0.7 - j * 0.17, 185 - d - 0.2 - j * 0.33, 2.56, 0.29, 0.34, oak, 8)
    } else {
      const a = x - 1.45,
        z = 184 - d * 0.5
      shaft(a, 1, z, 0.39, 6.4, oak, 7)
      rod([a, 6.9, z], [a + 1, 6.43, z - 5], 0.22, wood)
      rod([a, 3.24, z], [a + 1, 6.43, z - 5], 0.16, wood)
      rod([a + 1, 6.43, z - 5], [a + 1, 2.5, z - 5], 0.034, beam)
      box(a + 1, 1.49, z - 5, 1, 1, 1, wood, 8)
    }
    for (let j = 0; j < 5; j++) {
      const a = x + w * 0.36 - (j % 2) * 0.81,
        z = 184.5 - d * 0.19 - floor(j / 2) * 0.92
      shaft(a, 1, z, 0.39, 1, wood, 7)
      for (const y of [1.16, 1.81]) shaft(a, y, z, 0.42, 0.055, beam, 7)
    }
  }

  // Two kilns, a pot shed and shelves of blue-and-white dishes.
  hall(78, 210, 16, 9, 6, 3)
  hall(54, 200, 12, 7, 6, 4)
  for (const [x, z] of [
    [52, 211],
    [80, 196],
  ]) {
    shaft(x, 1, z, 3.23, 4, clay, 12, 3.23)
    shaft(x, 5, z, 3.23, 5.1, clay, 12, 0.86)
    shaft(x, 10, z, 0.89, 1.32, oak, 12)
    for (const y of [1.64, 4.6, 10.9]) shaft(x, y, z, y > 10 ? 0.97 : 3.35, 0.17, beam, 12)
    block(x, z, 6.45, 6.45, 10.8)
  }
  const boroughMaps = maps.slice()
  furnish(M, boroughMaps)
  // Canvas-covered stalls in the widened market street.
  for (const s of two)
    for (let j = 0; j < 5; j++) {
      const z = 239 + j * 4.9,
        x = -151 + s * 8.76 - (z - 249) * 0.24
      const textile = pick([0x9e3234, 0x225656, 0xa77926, 0x443f6c])
      for (const k of two) for (const m of two) box(x + k * 1.2, 1, z + m * 1.72, 0.13, 2.54, 0.13, oak)
      box(x, 1, z, 2.3, 1, 3.45, wood, 8)
      for (let k = 0; k < 8; k++) {
        const a = z - 2 + k * 0.5,
          c = k % 2 ? cream : textile
        for (const q of two)
          quad(
            [x, 3.91, a],
            [x + 1.52 * q, 3.41, a],
            [x + 1.52 * q, 3.41, a + 0.5],
            [x, 3.91, a + 0.5],
            c,
          )
        const px = x + (k % 2 ? 0.24 : -0.24),
          pz = z - 1.42 + k * 0.39
        const color = [0xe8831c, 0xffb021, 0x729445, 0xb94b2d, 0xe8daa6][j]
        shaft(px, 2, pz, 0.124, 0.19, color, 6, 0.17)
        shaft(px, 2.19, pz, 0.17, 0.13, color, 6, 0.067)
      }
      block(x, z, 2.8, 3.8, 3.89)
    }

  // Late winter orchards are bare. A few thorn hedges survive along the ditches.
  for (const [x, z, w] of plan.trees) {
    const h = 2.42 * w
    shaft(x, 1, z, w * 0.104, h * 0.76, oak, 4, 0.054)
    for (let j = 0; j < 5; j++) {
      const a = (j * TAU) / 5 + r() * 0.71
      const X = (dx) => x + sin(a + dx) * w,
        Z = (dx) => z + cos(a + dx) * w
      const start = [x, 1 + h * (0.26 + j * 0.078), z]
      const elbow = [x + sin(a) * w * 0.53, 1 + h * (0.46 + j * 0.089), z + cos(a) * w * 0.53]
      M.rod(start, elbow, 0.104, beam, 3, 0.059)
      for (const s of two)
        M.rod(
          elbow,
          [X(0.29 * s), 1 + h * (0.61 + j * 0.13 + r() * 0.18), Z(0.29 * s)],
          0.058,
          oak,
          3,
          0.011,
        )
    }
  }
  for (const [x, z, w] of plan.greens) shaft(x, 1, z, w * 0.72, w * 0.73, 0x646437, 6, w * 0.41)
  for (const b of plan.plots) {
    const { x, z, w, d, u, v } = b
    const P = (a, q, h) => [x + u * a - v * q, h, z + u * q + v * a]
    for (const s of two) {
      const a = w * 0.5 * s,
        q = d * 0.5 * s
      quad(P(a, q, 1), P(a, -q, 1), P(a, -q, 1.84), P(a, q, 1.84), oak, 8, 4, 1)
      quad(P(a, q, 1), P(-a, q, 1), P(-a, q, 1.85), P(a, q, 1.85), oak, 8, 4, 1)
    }
  }
  M.build(group, boroughMaps)
  boroughGround(group, plan, footprints, maps)
  function height(x, z) {
    if (x < -280 || x > 240 || z < 169 || z > 370) return 0
    let high = z >= 185 ? 1 : 0
    if (z >= 185 && z <= 212 && abs(x - rampX(z)) < 5.53) high = rampHeight(z)
    const radius = Math.hypot(x + 251, z - 221)
    if (radius >= 8.4 && radius <= 15.15) high = 9.12
    const near = index.at(x, z)
    if (near)
      for (const b of near) {
        const dx = x - b.x,
          dz = z - b.z
        const a = abs(dx * b.u + dz * b.v) / b.w,
          bz = abs(dz * b.u - dx * b.v) / b.d
        if (a > 0.5 || bz > 0.5) continue
        high = max(high, b.top + b.rise * (1 - 2 * (b.gable ? a : bz)))
      }
    return high
  }
  return {
    group,
    height,
    update(t, pos) {
      group.visible = pos.z > -345 && pos.z < 910 && abs(pos.x) < 815
    },
  }
}
