import * as T from 'three'
import { Mason, TAU } from './geometry.js'

const { abs, cos, sin, max, min, PI } = Math
const oak = 0x4a302b,
  chalk = 0xffecc2,
  slate = 0x38343b,
  iron = 0x282e34,
  flax = 0xe2bc76
const pair = [-1, 1]

// The rural meshes share the ordinary masonry batches. Local +z faces the lane.
function frame(M, x, y, z, a = 0) {
  const c = cos(a),
    s = sin(a)
  const p = (u, h, v) => [x + c * u - s * v, y + h, z + s * u + c * v]
  function panel(x0, y0, x1, y1, d, col, shade = 0.8) {
    M.quad(p(x0, y0, d), p(x1, y0, d), p(x1, y1, d), p(x0, y1, d), col, 0, 1, 1, shade)
  }
  function wall(x0, z0, x1, z1, bottom, top, col, shade = 0.61) {
    M.quad(p(x0, bottom, z0), p(x1, bottom, z1), p(x1, top, z1), p(x0, top, z0), col, 0, 1, 1, shade)
  }
  function roof(u, h, v, w, d, r, l, straw = false, hip = 0.025) {
    const W = w / 2,
      D = d / 2,
      U = W - w * hip
    const col = straw ? 0xcfa062 : l ? 0xffe2bf : 0xe1d6c6
    const tile = straw ? 0 : l ? 5 : 6
    for (const side of pair) {
      const f = v + side * D
      if (straw) {
        // Layered bundles of reed, dark at the cuts and pale on the stems.
        const strip = (a, t, dy = 0) =>
          p(u + a * side * (W - t * (W - U)), h + r * t + dy, v + side * D * (1 - t))
        for (let j = 0; j < 15; j++) {
          const a = j / 7.5 - 1,
            b = (j + 1) / 7.5 - 1
          const tone = [0xbf8b50, 0xc69452, 0xc39255, 0xc58d50][j % 4]
          M.quad(strip(a, 0), strip(b, 0), strip(b, 1), strip(a, 1), tone, 0, 1, 1, 0.64)
        }
        for (const t of [0.15, 0.51, 0.8]) {
          M.quad(
            strip(-1, t, 0.04),
            strip(1, t, 0.04),
            strip(1, t + 0.03, 0.04),
            strip(-1, t + 0.03, 0.04),
            0xeaba6e,
            0,
            1,
            1,
            0.39,
          )
        }
      } else
        M.quad(
          p(u - side * W, h, f),
          p(u + side * W, h, f),
          p(u + side * U, h + r, v),
          p(u - side * U, h + r, v),
          col,
          tile,
          w / 3.7,
          d / 6,
          0.85,
        )
      panel(u - W, h - (straw ? 0.32 : 0.16), u + W, h, f, straw ? 0x93623e : oak)
      if (hip)
        M.face(
          [p(u + side * W, h, f), p(u + side * W, h, v - side * D), p(u + side * U, h + r, v)],
          col,
          tile,
          d / 4,
          d / 7,
          0.7,
        )
      else
        for (const q of pair) {
          const e = u + side * W
          M.quad(
            p(e, h - 0.18, v + q * D),
            p(e, h + r - 0.18, v),
            p(e, h + r + 0.03, v),
            p(e, h + 0.03, v + q * D),
            oak,
          )
        }
    }
    M.rod(
      p(u - U - 0.12, h + r, v),
      p(u + U + 0.12, h + r, v),
      straw ? 0.24 : 0.12,
      straw ? 0xe6bf78 : l ? 0xbb5937 : 0x81716b,
      4,
    )
  }
  return { p, panel, wall, roof }
}

function shadow(M, x, z, w, d, ground) {
  if (!ground) return
  const y = ground(x, z) + (w > 3 ? 0.31 : 0.068)
  const p = (a, b) => [x + a, ground(x + a, z + b) + 0.038, z + b]
  const ring = [
    p(-w, 0),
    p(-0.74 * w, 0.8 * d),
    p(0.49 * w, d),
    p(w, 0.12 * d),
    p(0.65 * w, -0.83 * d),
    p(-0.66 * w, -d),
  ]
  for (let i = 0; i < 6; i++)
    M.face([ring[i], ring[(i + 1) % 6], [x, y, z]], 0x594429, 0, 1, 1, w > 3 ? 3.15 : 2.36)
}

// Three-sided boughs taper to a single point. Fine twigs are triangular;
// a branch on the other side of a fork faces in a different direction.
function twig(M, A, B, r, col, round) {
  const dx = B[0] - A[0],
    dz = B[2] - A[2],
    inv = r / (Math.sqrt(dx * dx + dz * dz) || 1)
  const left = [A[0] - dz * inv, A[1], A[2] + dx * inv]
  const right = [A[0] + dz * inv, A[1], A[2] - dx * inv]
  M.face([left, right, B], col)
  if (round) {
    const up = [A[0] - dx * inv, A[1] + r, A[2] - dz * inv]
    M.face([right, up, B], col)
    M.face([up, left, B], col)
  }
}

function leaves(M, x, y, z, w, h, light, deep, rand, n = 6) {
  const cap = [x + w * (rand() - 0.5) * 0.4, y + h, z + w * (rand() - 0.5) * 0.4],
    base = [x, y - h * 0.63, z]
  const offset = rand() * TAU
  let first, prev
  for (let i = 0; i <= n; i++) {
    const a = offset + (TAU * i) / n
    const radius = w * (0.83 + 0.23 * rand())
    const pt =
      i === n ? first : [x + radius * cos(a), y + h * (rand() - 0.56) * 0.45, z + radius * sin(a)]
    if (i === 0) first = pt
    else {
      M.face([pt, prev, cap], light, 0, 1, 1, 0.51 + rand() * 0.26)
      M.face([prev, pt, base], deep, 0, 1, 1, 1.2)
    }
    prev = pt
  }
}

export function tree(M, city, x, y, z, scale, rand, ground) {
  const l = city === 'lisbon'
  const v = rand(),
    s = scale * (0.9 + 0.21 * rand()),
    a = TAU * rand()
  const P = (u, h, w) => [x + s * u, y + s * h, z + s * w]
  const bark = l ? 0x614536 : 0x59433b
  const bare = !l && v < 0.63
  const cypress = l && v < 0.25
  const pine = !l && v > 0.82
  const umbrella = l && v > 0.79
  const height = umbrella ? 4.6 : bare ? 3.95 : 3.52
  M.shaft(x, y - s * 0.28, z, s * (bare ? 0.27 : 0.22), (height + 0.28) * s, bark, 4, 0.075 * s)
  shadow(M, x + 0.46 * s, z - 0.28 * s, 1.4 * s, 1.09 * s, ground)
  if (bare) {
    for (let j = 0; j < 6; j++) {
      const h = 1.42 + 0.32 * j,
        angle = a + 2.4 * j
      const reach = 2.35 - 0.17 * j,
        tip = 4.21 + 0.32 * j + rand()
      const C = cos(angle),
        S = sin(angle)
      const fork = P(reach * C * 0.62, h + 0.55 * (tip - h), reach * S * 0.62)
      twig(M, P(0, h, 0), P(reach * C, tip, reach * S), 0.146 * s, bark, true)
      twig(M, fork, P(reach * C - S * 0.82, tip + 0.38, reach * S + C * 0.82), 0.086 * s, bark, false)
      twig(M, fork, P(0.78 * reach * C + S, tip - 0.72, 0.78 * reach * S - C), 0.092 * s, bark, false)
      twig(M, fork, P(0.48 * reach * C, tip + 0.15, 0.48 * reach * S), 0.073 * s, bark, false)
    }
  } else if (cypress || pine) {
    for (let i = 0; i < 3; i++) {
      const w = cypress ? 0.86 - 0.13 * i : 1.81 - i * 0.38
      leaves(
        M,
        x,
        y + s * (1.9 + i * 1.3),
        z,
        s * w,
        s * (cypress ? 2.8 : 2.17),
        [0x354c35, 0x4a6239, 0x57783d][i],
        0x263931,
        rand,
      )
    }
  } else {
    const olive = l && v < 0.52
    const tone = olive ? 0x98a65d : umbrella ? 0x648345 : l ? 0x9eac39 : 0x627437
    for (let j = 0; j < 3; j++) {
      const angle = a + (j * TAU) / 3
      const centre = P(1.12 * cos(angle), height + (umbrella ? 0.38 : 0.38 * j), 1.12 * sin(angle))
      twig(M, P(0, height - 1.67, 0), centre, 0.131 * s, bark, true)
      leaves(
        M,
        ...centre,
        (umbrella ? 1.87 : 1.6) * s,
        (umbrella ? 1.04 : 1.52) * s,
        j === 0 ? (olive ? 0x738e5f : 0x637f3b) : tone,
        olive ? 0x485e39 : 0x374b28,
        rand,
      )
    }
  }
}

function stack(M, x, y, z, s) {
  M.shaft(x, y - 0.21 * s, z, s * 0.87, s * 1.47, 0xd4a354, 7, s * 1.06)
  M.shaft(x, y + 1.23 * s, z, 1.18 * s, 1.25 * s, 0xefbe65, 7, s * 0.21)
  M.shaft(x, y + 2.4 * s, z, s * 0.24, 0.22 * s, 0x956433, 5, 0.14 * s)
}

export function detail(M, city, x, y, z, rand, ground) {
  const s = 0.72 + 0.6 * rand()
  shadow(M, x + 0.38, z - 0.12, 1.8 * s, 1.12 * s, ground)
  if (rand() < 0.42) stack(M, x, y, z, s)
  else {
    // A low, knotted hedgerow, or a stand of broom with yellow flowers.
    const broom = city === 'lisbon' && rand() < 0.58
    const a = TAU * rand()
    for (let i = -1; i <= 1; i++) {
      const size = s * (1.1 - 0.26 * abs(i))
      leaves(
        M,
        x + i * s * cos(a),
        y + 0.25 * size,
        z + i * s * sin(a),
        size,
        0.93 * size,
        broom ? 0xc6af42 : 0x828b3f,
        0x52623b,
        rand,
        5,
      )
    }
  }
}

function cottage(M, l, x, z, w, d, angle, ground, rand, block, style) {
  const y = ground(x, z),
    W = w / 2,
    D = d / 2
  const { p, wall, panel, roof } = frame(M, x, y, z, angle)
  const inn = style === 'inn',
    chapel = style === 'chapel',
    barn = style === 'barn'
  const two = inn || (!barn && !chapel && rand() < 0.46)
  const timber = !l && !chapel
  const straw = timber && !inn && rand() < 0.55
  const h = chapel ? 6.3 : (two ? 6.51 : barn ? 4.5 : 3.54) + rand() * 0.53
  const rise = d * (l ? 0.287 : straw ? 0.47 : 0.385)
  const hip = l && !chapel ? 0.137 : 0
  const palette = l ? [0xffefce, 0xffdaa0, 0xfff5d7, 0xffc69b] : [0xffebc7, 0xf5d59e, 0xdcb892, 0xffe5ce]
  const plaster =
    barn && !l
      ? [0x94513a, 0x8b6543, 0xad714f][Math.floor(3 * rand())]
      : chapel
        ? l
          ? 0xffefd8
          : 0xb5a594
        : palette[Math.floor(rand() * 4)]
  const trim = l ? (rand() < 0.53 ? 0x34657a : 0xd18e39) : 0x523733
  const jamb = chapel ? 0xb39676 : timber ? 0x432925 : chalk
  const pane = l ? 0x204452 : 0x39404a
  const shutters = l ? (rand() > 0.44 ? 0x336462 : 0x497687) : 0x67342b
  const chimney = !barn && !chapel && (!l || rand() > 0.39)
  const atlas = l ? 1 : 3
  function insert(a, b, c, d, door = false) {
    const uvs = M.batch(atlas).uv
    const start = uvs.length
    const [s, t, e, f] = door
      ? l
        ? [0.364, 0.008, 0.625, 0.33]
        : [0.361, 0.014, 0.642, 0.342]
      : l
        ? [0.08, 0.105, 0.263, 0.333]
        : [0.063, 0.078, 0.292, 0.301]
    M.quad(a, b, c, d, 0xfff1d5, atlas, 1, 1, 0.73)
    for (let i = start; i < uvs.length; i += 2) {
      uvs[i] = uvs[i] ? e : s
      uvs[i + 1] = uvs[i + 1] ? f : t
    }
  }
  // The skirt extends below all four corners, including on hillside sites.
  for (const side of pair) {
    wall(-W, side * D, W, side * D, -2, h, plaster, 0.56)
    wall(W * side, -D, W * side, D, -2, h, plaster, 0.56)
    if (!hip) M.face([p(W * side, h, -D), p(W * side, h, D), p(W * side, h + rise, 0)], plaster)
    if (timber) {
      for (const f of [h - 0.21, ...(two ? [h / 2] : [])]) {
        panel(-W, f, W, f + 0.17, side * (D + 0.032), oak)
        wall(side * (W + 0.032), -D, side * (W + 0.032), D, f, f + 0.17, oak)
      }
      for (let j = 0; j < 5; j++) {
        const t = (W - 0.094) * (j * 0.5 - 1)
        panel(t - 0.088, -1, t + 0.088, h, side * (D + 0.042), jamb)
      }
      for (const t of [-D + 0.12, 0, D - 0.12]) {
        wall(side * (W + 0.045), t - 0.105, side * (W + 0.045), t + 0.105, -1, h, jamb)
      }
      const A = side * (W + 0.059)
      for (const q of pair) {
        M.quad(p(A, 0.44, q * (D - 0.2)), p(A, 0.64, q * (D - 0.08)), p(A, 3.09, 0), p(A, 2.83, 0), oak)
      }
      if (!hip) {
        wall(A, -0.089, A, 0.089, h, h + rise - 0.02, oak)
        wall(A, -D, A, D, h - 0.05, h + 0.14, oak)
      }
    } else {
      panel(-W, -1, W, 0.54, side * (D + 0.025), trim)
      wall(side * (W + 0.025), -D, side * (W + 0.025), D, -1, 0.54, trim)
      for (const v of pair) panel(v * W, -1, v * (W - 0.29), h, side * (D + 0.03), trim)
    }
    const levels = two ? [1.08, 4.12] : [chapel ? 2 : 1.13]
    const opening = barn ? 0.53 : min(1.07, w * 0.12)
    for (const f of levels) {
      const glassH = chapel ? 2.98 : barn ? 0.67 : 1.28
      const glass = rand() < 0.2 ? 0xffb452 : pane
      for (const q of pair) {
        const v = side * (D + 0.074)
        const X = q * W * 0.68
        const a = X - opening * 0.5,
          b = X + opening * 0.5
        panel(a - 0.09, f - 0.1, b + 0.09, f + glassH + 0.11, v, jamb)
        panel(a, f, b, f + glassH, v * 1.005, glass)
        if (!barn) {
          if (chapel || glass !== pane) {
            panel(a, f + glassH * 0.58, b, f + glassH * 0.58 + 0.062, v * 1.009, jamb)
            panel(X - 0.028, f, X + 0.028, f + glassH, v * 1.009, jamb)
          } else {
            const k = v + side * 0.042
            insert(p(a, f, k), p(b, f, k), p(b, f + glassH, k), p(a, f + glassH, k))
            panel(a - 0.18, f - 0.12, b + 0.18, f + 0.014, k + side * 0.056, jamb)
          }
          if (l)
            for (const r of pair)
              panel(X + r * opening * 0.63, f, X + r * opening * 0.92, f + glassH, v, shutters)
          if (chapel)
            M.face([p(a, f + glassH, v), p(b, f + glassH, v), p(X, f + glassH + 0.69, v)], pane)
        }
      }
      if (!timber || f > 4) {
        const a = side * (W + 0.09)
        for (const q of pair) {
          const t = q * D * 0.47
          wall(a, t - 0.65, a, t + 0.65, f - 0.07, f + glassH + 0.1, jamb)
          const k = a + side * 0.039
          insert(
            p(k, f, t - 0.54),
            p(k, f, t + 0.54),
            p(k, f + glassH, t + 0.54),
            p(k, f + glassH, t - 0.54),
          )
        }
      }
      if (f > 4) {
        const k = side * (D + 0.112)
        insert(p(-0.47, f, k), p(0.47, f, k), p(0.47, f + 1.28, k), p(-0.47, f + 1.28, k))
      }
    }
    if (timber) {
      const g = side * (W + 0.094)
      const bottom = h + 0.42
      insert(
        p(g, bottom, -0.46),
        p(g, bottom, 0.46),
        p(g, bottom + 0.86, 0.46),
        p(g, bottom + 0.86, -0.46),
      )
      for (const q of pair) {
        const stripe = q * (D - 0.33)
        M.quad(
          p(g, h, stripe),
          p(g, h + 0.17, stripe),
          p(g, h + rise - 0.15, 0),
          p(g, h + rise - 0.32, 0),
          oak,
        )
      }
      // Sunken wooden planks, the width of the barn doors.
      if (barn) {
        const v = side * (D + 0.02)
        for (let i = 0; i < 12; i++) {
          const t = w * (i / 12 - 0.5)
          panel(t, -0.27, t + 0.047, h - 0.18, v, 0x703e2c)
        }
      }
    }
    for (const q of pair) {
      const tx = q * (W - 0.2)
      panel(tx - 0.22, -0.04, tx + 0.22, h - 0.1, side * (D + 0.054), trim)
    }
    panel(-W, -1, W, 0.24, side * (D + 0.112), l ? trim : 0x655043)
    wall(side * (W + 0.049), -D, side * (W + 0.049), D, -1, 0.27, l ? trim : 0x655043)
    panel(-W, h - 0.25, W, h, side * (D + 0.064), l ? 0xb96533 : oak)
  }
  const gate = barn ? 1.67 : chapel ? 1.04 : 0.64
  const door = barn ? 3.36 : chapel ? 3.69 : 2.28
  panel(-gate - 0.14, -1, gate + 0.14, door + 0.19, D + 0.11, jamb)
  panel(-gate, -1, gate, door, D + 0.13, l ? 0x285451 : barn ? 0x482726 : 0x84432d)
  for (const t of [0.53, door * 0.72]) panel(-gate, t, gate, t + 0.113, D + 0.16, oak)
  panel(-0.04, -1, 0.04, door, D + 0.165, oak)
  if (!barn) {
    const u = D + 0.196
    insert(p(-gate, 0, u), p(gate, 0, u), p(gate, door, u), p(-gate, door, u), true)
  }
  if (l && two) {
    // A shallow gallery and contrasting plaster bands face the kitchen yard.
    const v = -D - 0.82
    M.quad(p(-2.01, 3.41, -D), p(-2.01, 3.41, v), p(2.01, 3.41, v), p(2.01, 3.41, -D), 0xd4ab7e)
    panel(-2.03, 3.22, 2.03, 3.44, v, trim)
    panel(-2.03, 4.1, 2.03, 4.18, v, iron)
    for (let k = -6; k <= 6; k++) panel(k / 3 - 0.033, 3.43, k / 3 + 0.033, 4.14, v, iron)
    for (const side of pair) {
      panel(-W, 3.08, W, 3.2, side * (D + 0.06), trim)
      wall(side * (W + 0.06), -D, side * (W + 0.06), D, 3.08, 3.2, trim)
      M.rod(p(1.78 * side, 2.62, -D), p(1.78 * side, 3.4, v), 0.082, oak, 4)
    }
  }
  // Roof overhangs and ridge caps catch the sun at a low angle.
  roof(0, h, 0, w + 0.53, d + 0.61, rise, l, straw, hip)
  const top = h + rise
  if (chimney) {
    const [u, base, v] = p(W * 0.59, top - 1.75, -0.34)
    const masonry = l ? chalk : 0x994b37
    M.box(u, base, v, 0.91, 2.53, 0.82, masonry)
    M.box(u, base + 2.53, v, 1.12, 0.24, 1.01, l ? 0xc76539 : 0x673630)
    if (l) M.box(u, base + 2.77, v, 0.81, 0.29, 0.69, chalk)
    else M.shaft(u, base + 2.77, v, 0.24, 0.62, 0xa75d43, 5, 0.194)
    block(u, v, 1.11, 1.02, base + 3.39)
  }
  if (inn) {
    for (let i = -3; i < 3; i++) {
      const c = i % 2 ? 0xb93424 : chalk
      M.quad(p(i, 2.56, D + 2.4), p(i + 1, 2.56, D + 2.4), p(i + 1, 3.32, D), p(i, 3.32, D), c)
      panel(i, 2.27, i + 1, 2.56, D + 2.4, c)
    }
    for (const q of pair) M.shaft(...p(q * 2.94, -1, D + 2.32), 0.095, 3.59, oak, 4)
    const [u, , v] = p(0, 0, D + 1.2)
    block(u, v, 6.11, 2.55, y + 3.16)
    // A sign hung edge-on to the approach.
    M.rod(p(W - 0.38, 4.39, D), p(W - 0.38, 4.39, D + 2.45), 0.09, iron, 4)
    wall(W - 0.38, D + 0.74, W - 0.38, D + 2.28, 3.19, 4.32, 0x175144)
    for (const q of pair)
      wall(W - 0.38 + q * 0.01, D + 0.99, W - 0.38 + q * 0.01, D + 2.03, 3.52, 3.95, flax)
  }
  if (chapel) {
    const [u, , v] = p(-W + 1.22, 0, 0)
    const a = l ? 1.68 : 2.29
    M.box(u, y - 1, v, a * 2, 13.2, a * 2, plaster)
    for (let j = 0; j < 4; j++) {
      const { p, panel } = frame(M, u, y, v, j * PI * 0.5)
      const radius = a * 0.34
      panel(-radius - 0.16, 9.11, radius + 0.16, 11.06, a + 0.025, trim)
      panel(-radius, 9.11, radius, 11.06, a + 0.05, iron)
      for (let i = 0; i < 8; i++) {
        const A = (t) => p(cos((t * PI) / 8) * radius, 11.048 + sin((t * PI) / 8) * radius, a + 0.05)
        M.face([p(0, 11.048, a + 0.05), A(i), A(i + 1)], iron)
        const B = (t) =>
          p(cos((t * PI) / 8) * (radius + 0.16), 11.048 + sin((t * PI) / 8) * (radius + 0.16), a + 0.05)
        M.quad(A(i), A(i + 1), B(i + 1), B(i), trim)
      }
      panel(-0.046, 10.26, 0.046, 11.48, a + 0.07, oak)
      M.face([p(-0.31, 9.65, a + 0.12), p(0.31, 9.65, a + 0.12), p(0, 10.58, a + 0.09)], flax)
      panel(-0.37, 9.61, 0.37, 9.74, a + 0.15, 0xffcf62)
      panel(-0.074, 9.51, 0.074, 9.63, a + 0.16, flax)
    }
    for (const f of [8.69, 12.14]) M.box(u, y + f, v, 2 * a + 0.54, 0.35, 2 * a + 0.54, trim)
    if (l) {
      M.shaft(u, y + 12.48, v, a + 0.1, 2.12, 0x478580, 8, 0.41)
      M.shaft(u, y + 14.58, v, 0.17, 1.93, 0xffc152, 4)
      M.box(u, y + 15.89, v, 1.28, 0.21, 0.15, 0xffce6c)
    } else {
      for (const i of pair)
        for (const j of pair) {
          M.shaft(u + i * a, y + 11.65, v + j * a, 0.57, 1.94, 0xc9b191, 4)
          M.shaft(u + i * a, y + 13.58, v + j * a, 0.56, 1.08, slate, 4, 0.01)
        }
      M.shaft(u, y + 12.49, v, a + 0.05, 5.26, slate, 8, 0.03)
    }
    block(u, v, a * 2 + 0.55, a * 2 + 0.55, y + (l ? 16.51 : 17.75))
  }
  const c = abs(cos(angle)),
    s = abs(sin(angle))
  // Separate the lower eaves from the ridge. A glancing pass need not
  // force the macaw to climb to the very tip of a chimney or steeple.
  block(x, z, w * c + d * s + 0.5, d * c + w * s + 0.5, y + h + rise * 0.48)
  block(x, z, w * c + 0.46 * d * s, d * c * 0.46 + w * s, y + top)
}

// The two types share one axle, with the geometry expressed in its own frame.
// In Surrey the wooden buck pivots on a post. The Portuguese sails spread
// triangular cloth above a cylindrical whitewashed tower.
function windmill(M, l, x, z, ground, block) {
  const y = ground(x, z),
    hub = y + (l ? 9.54 : 10.2)
  // The sails face travellers approaching from the river.
  const front = z > 0 ? -1 : 1
  shadow(M, x + 0.75, z - 0.34, 4.37, 4.06, ground)
  if (l) {
    M.shaft(x, y - 1, z, 3.53, 10.48, chalk, 12, 2.94)
    M.shaft(x, y - 0.16, z, 3.55, 1.03, 0x256281, 12, 3.5)
    M.shaft(x, y + 9.39, z, 3.28, 2.71, slate, 12, 0.23)
    M.shaft(x, y + 9.15, z, 3.35, 0.29, 0x824527, 12)
    M.shaft(x, y + 12.06, z, 0.15, 0.65, oak, 6)
    M.shaft(x, y + 12.7, z, 0.26, 0.39, flax, 6, 0.02)
    M.box(x, y - 0.22, z + 3.34 * front, 1.19, 2.75, 0.25, 0x235067)
    for (const j of pair) M.box(x + j * 0.661, y - 0.22, z + 3.34 * front, 0.142, 2.89, 0.26, 0x477399)
    M.box(x, y + 2.47, z + 3.36 * front, 1.68, 0.19, 0.42, 0x477399)
    for (const j of [1.1, 1.75]) M.box(x, y + j, z + 3.48 * front, 1.19, 0.085, 0.11, oak)
    M.box(x, y + 6.37, z + 3.12 * front, 1.23, 0.21, 0.47, 0xd4ad89)
    M.box(x, y + 6.37, z - 3.12 * front, 1.23, 0.21, 0.47, 0xd4ad89)
    for (const s of pair) {
      M.box(x + s * 3.15, y + 5.21, z, 0.22, 1.17, 0.82, iron)
      M.box(x, y + 6.54, z + s * 3.09, 0.93, 1.39, 0.17, iron)
    }
  } else {
    M.shaft(x, y - 0.7, z, 0.9, 5.3, oak, 8)
    for (const i of pair)
      for (const j of pair) {
        const a = x + i * 2.62,
          b = z + j * 2.54
        M.box(a, y - 0.82, b, 1.5, 1.75, 1.34, 0x897269)
        M.rod([a, y + 0.86, b], [x, y + 4.01, z], 0.39, oak, 4)
      }
    M.box(x, y + 4, z, 5.68, 7.63, 5.87, 0x945338)
    for (const i of pair) {
      for (let k = 0; k < 14; k++) {
        M.quad(
          [x - 2.84, y + 4 + k * 0.55, z + i * 2.96],
          [x + 2.84, y + 4 + k * 0.55, z + i * 2.96],
          [x + 2.84, y + 4.55 + k * 0.55, z + i * 2.96],
          [x - 2.84, y + 4.55 + k * 0.55, z + i * 2.96],
          0x9c603d,
          0,
          1,
          1,
          0.65,
        )
      }
      M.box(x + i * 2.84, y + 8.23, z, 0.21, 1.24, 1.07, iron)
      for (const q of pair) {
        M.rod(
          [x + i * 2.86, y + 4.13, z + q * 2.91],
          [x + i * 2.86, y + 11.53, z + q * 2.91],
          0.135,
          oak,
          4,
        )
        M.rod([x + i * 2.88, y + 4.13, z + q * 2.91], [x + i * 2.88, y + 7.46, z], 0.096, oak, 4)
      }
      M.rod(
        [x + i * 0.8, y + 4.17, z - 2.85 * front],
        [x + i * 0.8, y - 0.12, z - 7.04 * front],
        0.12,
        oak,
        4,
      )
    }
    for (const f of [4.13, 7.51, 11.42]) M.box(x, y + f, z, 5.87, 0.2, 6.08, oak)
    for (let i = 0; i < 9; i++)
      M.box(x, y + 0.43 * i, z + front * (-7 + i * 0.45), 1.88, 0.18, 0.46, 0x915a36)
    M.box(x, y + 4, z - 2.97 * front, 1.38, 2.16, 0.13, iron)
    frame(M, x, y, z, PI / 2).roof(0, 11.58, 0, 6.67, 6.43, 2.87, false, false, 0.12)
  }
  const reach = l ? 7.76 : 8.25
  M.rod([x, hub, z + 1.72 * front], [x, hub, z + 4.93 * front], 0.47, oak, 8)
  const rig = new Mason()
  for (let i = 0; i < 4; i++) {
    // Rotate in the plane of the four sails, about the windshaft.
    const a = i * PI * 0.5,
      c = cos(a),
      s = sin(a)
    const at = (x, y, z = 0) => [x * c - y * s, x * s + y * c, z]
    rig.rod(at(0, 0), at(0, reach), 0.168, oak, 4, 0.066)
    if (l) {
      rig.rod(at(0, 3.78), at(-3.09, 3.85), 0.079, oak, 4)
      rig.face([at(-3.04, 3.86, 0.07), at(-0.04, 0.84, 0.09), at(-0.04, reach - 0.11, 0.38)], 0xfff2d2)
      rig.rod(at(-3.04, 3.86, 0.08), at(0, reach, 0.41), 0.042, flax, 3)
      for (const sign of pair)
        for (let j = 1; j < 5; j++) {
          const x = -j * 0.52,
            y1 = 0.84 + ((-x - 0.04) * 3.02) / 3,
            y2 = 7.65 - ((-x - 0.04) * 3.79) / 3
          const seam = (u, v) => at(u, v, 0.09 + 0.049 * (u + 0.04) + 0.0426 * (v - 0.84) + sign * 0.011)
          rig.quad(seam(x, y1), seam(x + 0.027, y1), seam(x + 0.027, y2), seam(x, y2), 0xc7a97d)
        }
    } else {
      rig.quad(at(0, 1.89), at(1.45, 2.19, 0.23), at(1.45, reach - 0.18, 0.62), at(0, reach), 0xffebbf)
      rig.rod(at(1.46, 2.17, 0.23), at(1.46, reach - 0.15, 0.62), 0.05, oak, 3)
      for (let j = 0; j < 7; j++) {
        const d = j * 0.945 + 2
        rig.quad(
          at(-0.42, d, 0.05),
          at(1.52, d + 0.21, 0.35 + 0.063 * j),
          at(1.52, d + 0.29, 0.35 + 0.063 * j),
          at(-0.42, d + 0.08, 0.05),
          0x945732,
        )
      }
    }
    // A scrap of the miller's apron repairs both faces of one sail.
    if (i === 0)
      for (const sign of pair) {
        const patch = (u, v) => {
          const s = l ? -1.55 + u * 1.17 : 0.17 + u * 0.52,
            t = l ? 4.22 + v * 1.26 : 5.08 + v * 0.74
          const h = l ? 0.09 + 0.049 * (s + 0.04) + 0.0426 * (t - 0.84) : (s * 0.62) / 1.45
          return at(s, t, h + sign * 0.028)
        }
        rig.quad(patch(0, 0), patch(1, 0), patch(1, 1), patch(0, 1), 0x1869ac)
      }
  }
  rig.rod([0, 0, -0.2], [0, 0, 0.59], 0.48, 0xab5934, 8, 0.34)
  const sails = rig.build(new T.Group(), []).children[0]
  sails.removeFromParent()
  sails.position.set(x, hub, z + 4.09 * front)
  sails.rotation.y = front < 0 ? PI : 0
  sails.castShadow = sails.receiveShadow = false
  block(x, z, 6.88, 6.76, y + (l ? 13.09 : 14.45))
  block(x, z + 4.32 * front, reach * 2, 1.52, hub + reach)
  return sails
}

function paddock(M, x, z, side, ground, l) {
  const c = l ? 0xd7bc8b : 0x654438
  const post = (a, b) => [a, ground(a, b), b]
  for (const dz of pair) {
    const A = post(x - side * 3.15, z + dz * 4)
    M.shaft(...A, 0.164, 1.15, c, 4)
    for (let j = 0; j < 3; j++) {
      const C = post(x, z + dz * (4 - 2 * j))
      if (j !== 2 || dz === 1) M.shaft(...C, 0.182, 1.22, c, 4)
      const D = j ? post(x, z + dz * (6 - 2 * j)) : A
      for (const up of [0.36, 0.88]) {
        M.quad(
          [C[0], C[1] + up, C[2]],
          [D[0], D[1] + up, D[2]],
          [D[0], D[1] + up + 0.136, D[2]],
          [C[0], C[1] + up + 0.136, C[2]],
          c,
        )
      }
    }
  }
}

function wagon(M, x, z, ground, l) {
  const y = ground(x, z)
  const paint = l ? 0x336271 : 0x93362b
  M.box(x, y + 0.67, z, 3.58, 0.26, 1.51, oak)
  M.box(x, y + 0.92, z, 3.45, 0.43, 1.46, flax)
  shadow(M, x + 0.4, z - 0.08, 2.9, 1.41, ground)
  for (const i of pair) {
    const Z = z + 0.93 * i
    M.box(x, y + 0.86, z + i * 0.75, 3.56, 0.6, 0.1, paint)
    M.box(x, y + 1.42, z + i * 0.75, 3.61, 0.082, 0.13, flax)
    M.box(x + 2.98, y + 0.72, z + i * 0.61, 2.49, 0.13, 0.13, oak)
    M.box(x + i * 1.75, y + 0.92, z, 0.13, 0.56, 1.57, paint)
    for (const j of pair) {
      const X = x + j * 1.27
      const at = (u, r) => [X + cos(u) * r, y + 0.72 + sin(u) * r, Z]
      for (let n = 0; n < 10; n++) {
        const a = (TAU * n) / 10,
          b = (TAU * (n + 1)) / 10
        M.quad(at(a, 0.72), at(a, 0.613), at(b, 0.613), at(b, 0.72), oak)
        if (n % 2 === 0)
          M.quad(at(a - 0.09, 0.66), at(a + 0.09, 0.66), at(a + 1, 0.073), at(a - 1, 0.073), 0xbf772f)
      }
      M.rod([X, y + 0.72, z + i * 0.81], [X, y + 0.72, z + i * 1.092], 0.139, iron, 4)
    }
    M.shaft(x + i * 0.75, y + 1.34, z, 0.68, 0.48, 0xe2b975, 6, 0.39)
  }
  M.box(x, y + 1.29, z, 3.16, 0.23, 1.31, 0xc39552)
}

export function village(M, city, x, z, ground, rand, kind, block) {
  const l = city === 'lisbon'
  const east = rand() < 0.5 ? -1 : 1,
    north = rand() < 0.5 ? -1 : 1
  let sails = null
  for (const i of pair)
    for (const j of pair) {
      const dx = east * i,
        dz = north * j
      const main = i === 1 && j === 1
      if (main && kind === 'mill') {
        sails = windmill(M, l, x + dx * 12, z + dz * 12, ground, block)
        continue
      }
      const style = main ? kind : i === 1 && j === -1 ? 'barn' : 'home'
      const big = main && (style === 'inn' || style === 'chapel')
      const w = big ? 10.34 : 6.48 + rand() * 2.49
      const d = big ? 7.36 : 5.5 + rand() * 1.15
      const u = x + dx * (10.9 + rand() * 1.86),
        v = z + dz * (10.2 + rand() * 1.86)
      const angle = (big || rand() > 0.53 ? (dz < 0 ? 0 : PI) : dx * PI * 0.5) + (rand() - 0.5) * 0.21
      shadow(M, u + 0.81, v - 0.63, max(w, d) * 0.63, d * 0.77, ground)
      cottage(M, l, u, v, w, d, angle, ground, rand, block, style)
      // Yards vary with the owners' trade.
      if (main && kind === 'orchard') {
        for (let k = 0; k < 3; k++)
          for (let row = 0; row < 2; row++) {
            const tx = x + dx * (18 + 4 * row),
              tz = z + dz * (7 + 4 * k)
            tree(M, city, tx, ground(tx, tz), tz, 0.65, rand, ground)
            block(tx, tz, 1.25, 1.25, ground(tx, tz) + 3.45)
          }
      } else {
        const tx = x + dx * (18.6 + rand() * 2),
          tz = z + dz * (7.2 + rand() * 6)
        tree(M, city, tx, ground(tx, tz), tz, 0.91, rand, ground)
        block(tx, tz, 1.75, 1.75, ground(tx, tz) + 4.8)
        if (i === -1) paddock(M, x + dx * 21, z + dz * 10, dx, ground, l)
      }
    }
  const extra = kind === 'inn' || kind === 'farm' ? 2 : 1
  for (let j = 0; j < extra; j++) {
    const u = x + (j ? east : -east) * (8 + rand() * 3.33),
      v = z - north * (20.71 + rand() * 0.54)
    cottage(M, l, u, v, 7.18, 5.53, north > 0 ? 0 : PI, ground, rand, block, 'barn')
  }
  for (let i = 0; i < 3; i++) {
    const a = x - east * (16.4 + 2.33 * i),
      b = z + north * (18.2 - i * 1.28)
    const s = 0.75 + rand() * 0.46
    stack(M, a, ground(a, b), b, s)
    block(a, b, s * 1.79, s * 1.79, ground(a, b) + s * 2.44)
  }
  wagon(M, x - east * 17.65, z + north * 4.41, ground, l)
  block(x - east * 17.65, z + north * 4.41, 3.53, 2.04, ground(x - east * 17.65, z + north * 4.41) + 1.8)
  // Kitchen plots separated by grass paths, outside the lane itself.
  for (const side of pair) {
    const u = x + side * 9,
      v = z + north * 19.24
    if (kind === 'mill' && side === east) continue
    for (let j = 0; j < 4; j++) {
      const b = v + j * north * 1.25
      const strip = (dx, dz, h) => [u + dx, ground(u + dx, b + dz) + h, b + dz]
      M.quad(
        strip(-4, -0.51, 0.057),
        strip(-4, 0.51, 0.057),
        strip(4, 0.51, 0.057),
        strip(4, -0.51, 0.057),
        0x794628,
      )
      for (const sign of pair) {
        M.quad(
          strip(-3.78, 0.36 * sign, 0.12),
          strip(3.78, 0.36 * sign, 0.12),
          strip(3.78, 0, 0.44),
          strip(-3.78, 0, 0.44),
          j % 2 ? 0x779140 : 0x5a7946,
        )
      }
    }
  }
  // A roofed well stands just off the corner at the crossroads.
  const u = x - east * 5.32,
    v = z - north * 6.41,
    y = ground(u, v)
  M.shaft(u, y - 0.31, v, 1.09, 1.13, 0xba9371, 8)
  M.shaft(u, y + 0.78, v, 1.19, 0.27, 0xdac09b, 8)
  M.shaft(u, y + 1.04, v, 0.9, 0.041, 0x252e32, 8)
  for (const q of pair) M.shaft(u + q * 0.95, y + 0.86, v, 0.112, 1.9, oak, 4)
  frame(M, u, y, v).roof(0, 2.67, 0, 2.66, 2.43, 0.88, l)
  block(u, v, 2.64, 2.36, y + 3.55)
  return { sails }
}
