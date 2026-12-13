// The front of a building follows its street. A plot retains its true bearing
// for collision, shade and drawing on the chart.
import * as T from 'three'
import { Mason } from './geometry.js'
import { random } from './cases.js'
import { bounds, corners, shore, spatial, terrain } from './planning.js'
import { shopSheet } from './shops.js'
const { min, max, abs, sin, cos, PI, floor } = Math

function paintGround(city, plan) {
  const c = document.createElement('canvas')
  c.width = 2048
  c.height = 1024
  const g = c.getContext('2d'),
    l = city === 'lisbon',
    r = random(21867)
  g.scale(2048 / 560, 1024 / 300)
  g.translate(280, 244)
  function path(pts, color, width = 0) {
    g.beginPath()
    for (const [x, z] of pts) g.lineTo(x, z)
    if (width > 0) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    } else {
      g.fillStyle = color
      g.fill()
    }
  }
  g.lineJoin = g.lineCap = 'round'
  g.fillStyle = l ? '#cba876' : '#907863'
  g.fillRect(-280, -244, 560, 300)
  for (let i = 0; i < 2800; i++) {
    const x = r() * 550 - 275,
      y = r() * 283 - 237
    g.fillStyle = l ? (i % 3 ? '#87844813' : '#59463815') : i % 3 ? '#46333013' : '#77875612'
    g.fillRect(x, y, 5 + r() * 12, 3 + r() * 11)
  }
  for (const [, w, line] of plan.roads) path(line, l ? '#ac8962' : '#766359', w + 1.1)
  for (const [, w, line] of plan.roads) {
    path(line, l ? '#e0bd91' : '#ac9583', w)
    path(line, l ? '#d2ac82' : '#8c7769', w * 0.66)
    path(line, l ? '#e1c192' : '#a28e79', w * 0.54)
    path(line, l ? '#bea47e' : '#715947', 0.18)
  }
  for (const [, poly] of plan.squares) path(poly, l ? '#f4d9ac' : '#b5a18e')
  path(plan.water, l ? '#eecf9e' : '#af9272', l ? 12 : 6.3)
  path(plan.water, '#7e6756', 0.89)
  // Bake soft contact shading around buildings, with a second long band on
  // the colder side. The entire street surface takes one sample of this atlas.
  for (const b of [...plan.lots, ...plan.reserved.filter((b) => b.w < 33 && b.d > 8)]) {
    g.save()
    g.translate(b.x, b.z)
    g.rotate(b.angle)
    for (const [s, color] of [
      [1.75, '#24162324'],
      [0.87, '#25172936'],
      [0.38, '#130f1e60'],
      [0.1, '#1f161aa0'],
    ]) {
      g.fillStyle = color
      g.fillRect(-b.w * 0.5 - s, -b.d * 0.5 - s, b.w + 2 * s, b.d + 2 * s)
    }
    g.restore()
  }
  for (const [x, z, w] of plan.trees) {
    g.beginPath()
    g.arc(x, z, w, 0, 2 * PI)
    g.fillStyle = '#20261955'
    g.fill()
  }
  for (let i = 0; i < 9000; i++) {
    const x = r() * 510 - 255,
      z = r() * 236 - 188
    g.fillStyle = i % 2 ? '#fff1c11b' : '#42292615'
    g.fillRect(x, z, 0.24 + r() * 1.75, 0.26 + r() * 0.48)
  }
  // Feather the rough edges of the yards, then draw wheels and foot traffic.
  for (const [, w, pts] of plan.roads) {
    if (w > 4.7) {
      path(pts, l ? '#60392332' : '#34212a2d', w * 0.37)
      path(pts, l ? '#f1d6ab59' : '#e6c4a638', w * 0.26)
    }
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function lampGlow(plan) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 512, 256)
  g.scale(512 / 560, 256 / 300)
  g.translate(280, 244)
  g.globalCompositeOperation = 'lighter'
  for (const b of plan.lots) {
    if (b.outer || b.salt % 4 > 0) continue
    const w = b.d / 2 + 0.31
    const a = b.x - w * b.v,
      z = b.z + w * b.u
    const radiance = g.createRadialGradient(a, z, 0, a, z, 2.94 + (b.salt % 3) * 0.7)
    radiance.addColorStop(0, '#ffd862')
    radiance.addColorStop(0.41, '#ee913170')
    radiance.addColorStop(1, '#de721000')
    g.fillStyle = radiance
    g.fillRect(a - 5, z - 5, 10, 10)
  }
  return new T.CanvasTexture(c)
}
export function groundwork(scene, city, maps, plan, M) {
  const xs = [
    ...new Set([
      -280,
      ...plan.water.map((p) => p[0]),
      ...Array.from({ length: 126 }, (_, i) => i * 4.4 - 275),
      280,
    ]),
  ].sort((a, b) => a - b)
  const positions = [],
    uv = [],
    indices = [],
    n = 62
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i],
      edge = shore(city, x)
    for (let j = 0; j <= n; j++) {
      const z = edge - ((n - j) * (edge + 244)) / n,
        h = terrain(city, x, z),
        k = positions.length / 3
      positions.push(x, h, z)
      uv.push((x + 280) / 560, 1 - (z + 244) / 300)
      if (i && j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
    }
    if (i) {
      const a = xs[i - 1],
        b = shore(city, a)
      M.quad([a, -2, b], [x, -2, edge], [x, 1, edge], [a, 1, b], 0xe3bb93, 7, (x - a) / 4, 0.62, 0.46)
      M.rod([a, 1, b], [x, 1, edge], 0.19, city === 'lisbon' ? 0xe8cf9d : 0x8b7a65, 4)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ map: paintGround(city, plan) })
  mat.map.userData.unique = true
  const pool = city === 'london' ? lampGlow(plan) : null
  if (pool) mat.addEventListener('dispose', () => pool.dispose())
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.stones = { value: maps[7] }
    shader.fragmentShader =
      'uniform sampler2D stones;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
     #include <map_fragment>
     vec3 pavers=texture2D(stones,vMapUv*vec2(83.,44.)).rgb;
     diffuseColor.rgb*=.54+.96*pavers;
   `,
      )
    if (pool) {
      shader.uniforms.twilight = scene.userData.evening
      shader.uniforms.glow = { value: pool }
      shader.fragmentShader =
        'uniform float twilight; uniform sampler2D glow;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        outgoingLight+=texture2D(glow,vMapUv).rgb*vec3(.31,.131,.045)*twilight;
        #include <opaque_fragment>
     `,
        )
    }
  }
  const m = new T.Mesh(geo, mat)
  m.receiveShadow = true
  scene.add(m)
}
function place(M, lot, atlas, city, lights, index) {
  const l = city === 'lisbon'
  const { x, z, u, v, w, d, h, gable, rise, outer, small } = lot
  const r = random(lot.salt),
    pick = (arr) => arr[Math.floor(r() * arr.length)]
  const tile = l ? 5 : r() < 0.52 ? 6 : 5
  const a = w * 0.5,
    b = d * 0.5
  const surface = corners(lot).map(([px, pz]) => terrain(city, px, pz))
  const base = min(...surface) - 0.16
  const top = lot.y + h,
    peak = top + rise
  const palette = l
    ? [0xfff5e5, 0xfff2db, 0xe8f2f6, 0xffdaaf, 0xffdbc4, 0xfff8e6, 0xf5edd4]
    : [0xe9e6e5, 0xfcebcf, 0xdbc8b1, 0xd7cbc1, 0xffecd8, 0xfff7e9]
  const col = pick(palette),
    clay = tile === 5
  const roof = l
    ? pick([0xe4ac84, 0xffedd5, 0xffdbc5, 0xfffbf9, 0xffcda7, 0xe9c6a7, 0xf1edda])
    : clay
      ? pick([0x935b4a, 0xb48e76, 0x805d51, 0xa47769, 0x996f57, 0xa68974])
      : pick([0x897971, 0xb4aaa3, 0xd9c1a5, 0xa89b92, 0xc3beb2])
  const trim = l ? pick([0xffffff, 0xffe2af, 0xe6c59f, 0xded6bd]) : pick([0x67412a, 0x342520, 0x593327])
  const dark = l ? 0x74432f : 0x322524
  const P = (i, y, j) => [x + u * i - v * j, y, z + v * i + u * j]
  const rod = (p, q, t, color, k = 4) => M.rod(p, q, t, color, k)
  const quad = M.quad.bind(M)
  const k = small
    ? 0
    : (h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 7 : 10) +
      Math.floor(r() * (h < 8 ? 3 : h < 11 ? 6 : h < 14 ? 6 : 6))
  const lip = !l && gable && !small && !outer ? 0.38 : 0.02
  function facade(A, B, C, D, idx) {
    const i = idx % 4,
      j = floor(idx / 4)
    const batch = M.batch(atlas)
    quad(A, B, C, D, col, atlas, 1, 1, l ? 0.51 : 0.43)
    const p = batch.uv.length - 8,
      lo = (i + 0.008) / 4,
      hi = (i + 0.992) / 4,
      y0 = 1 - (j + 0.992) / 4,
      y1 = 1 - (j + 0.008) / 4
    batch.uv.splice(p, 8, lo, y0, hi, y0, hi, y1, lo, y1)
  }
  // Projecting upper floors give the black-and-white houses their deep eaves.
  for (const sign of [-1, 1]) {
    const q = sign * b + lip * (sign > 0)
    facade(P(-a * sign, base, q), P(a * sign, base, q), P(a * sign, top, q), P(-a * sign, top, q), k)
    facade(
      P(a * sign, base, b + lip),
      P(a * sign, base, -b),
      P(a * sign, top, -b),
      P(a * sign, top, b + lip),
      k,
    )
  }
  const pad = outer ? 0.16 : 0.24,
    ax = a + pad,
    bz = b + pad
  const ridge = (color) => (l ? 0xdc7442 : color === 6 ? 0x48454a : 0x773d2b)
  const roofFace = (A, B, C, D, n1, n2) => quad(A, B, C, D, roof, tile, n1 / 6.2, n2 / 5.4, 0.76)
  if (gable) {
    for (const t of [-1, 1]) {
      const g = bz * t + lip * (t > 0)
      roofFace(
        P(ax * t, top, g),
        P(ax * t, top, -bz * t + lip * (t < 0)),
        P(0, peak, -bz * t + lip * (t < 0)),
        P(0, peak, g),
        bz * 2,
        ax + rise * 0.41,
      )
      const A = P(-ax * t, top, g),
        B = P(ax * t, top, g),
        C = P(0, peak, g)
      M.face([A, B, C], t > 0 ? 0xe7d0ac : 0xbdab94, 7, 1, 0.9, 0.55)
      if (!outer && !small) {
        quad(P(-ax, top - 0.28, g), P(ax, top - 0.28, g), P(ax, top, g), P(-ax, top, g), trim)
        for (let s of [-1, 1]) {
          const e = ax * s
          quad(
            P(e, top, g + 0.01 * t),
            P(e * 0.91, top, g + 0.01 * t),
            P(0, peak - 0.17, g + 0.01 * t),
            P(0, peak + 0.09, g + 0.01 * t),
            dark,
          )
          quad(
            P(e * 0.84, top, g + 0.02 * t),
            P(e * 0.73, top, g + 0.02 * t),
            P(0, top + rise * 0.53, g + 0.02 * t),
            P(0, top + rise * 0.66, g + 0.02 * t),
            trim,
          )
        }
        quad(
          P(-0.12, top, g + 0.023 * t),
          P(0.12, top, g + 0.023 * t),
          P(0.12, peak, g + 0.023 * t),
          P(-0.12, peak, g + 0.023 * t),
          trim,
        )
        if (t > 0 && rise > 2.4) {
          quad(
            P(-0.41, top + 0.41, g + 0.05),
            P(0.41, top + 0.41, g + 0.05),
            P(0.41, top + 1.52, g + 0.05),
            P(-0.41, top + 1.52, g + 0.05),
            0x352722,
          )
          quad(
            P(-0.25, top + 0.54, g + 0.075),
            P(0.25, top + 0.54, g + 0.075),
            P(0.25, top + 1.38, g + 0.075),
            P(-0.25, top + 1.38, g + 0.075),
            r() < 0.35 ? 0xd3a467 : 0x496065,
          )
        }
      }
    }
  } else {
    const lean = outer ? 0.23 : l ? 0.56 + r() * 0.33 : 0.09 + r() * 0.39
    const ridgeLen = ax - min(ax, bz) * lean
    for (let s of [-1, 1]) {
      const A = P(-ax * s, top, bz * s),
        B = P(ax * s, top, bz * s),
        C = P(ridgeLen * s, peak, 0),
        D = P(-ridgeLen * s, peak, 0)
      roofFace(A, B, C, D, ax * 2, bz + rise * 0.42)
      M.face([B, P(ax * s, top, -bz * s), C], roof, tile, bz / 3.1, rise / 3.62, 0.64)
      if (outer) continue
      quad(P(-ax * s, top - 0.35, bz * s), P(ax * s, top - 0.35, bz * s), B, A, trim)
      quad(
        P(-ax * s, top - 0.39, bz * s),
        P(ax * s, top - 0.39, bz * s),
        P(ax * s, top - 0.15, bz * s),
        P(-ax * s, top - 0.15, bz * s),
        dark,
      )
      if (l && !small && s === 1) {
        for (const u of [-1, 1]) rod(P(u * ax, top, bz), P(ridgeLen * u, peak, 0), 0.074, 0xd87342, 3)
        rod(C, D, 0.09, ridge(tile), 3)
      }
    }
  }
  if (outer) return
  // High chimney stacks and paired clay pots make a different silhouette
  // from the squat, capped chimneys on a limewashed house.
  if (!small && (!l || r() < 0.53)) {
    const cx = (r() < 0.5 ? -0.54 : 0.54) * a,
      cz = (r() - 0.5) * b * 0.89
    const height = peak + (l ? 0.39 + r() * 0.67 : 0.95 + r() * 1.5)
    const clay = l ? 0xfde1b5 : pick([0x713c2c, 0x7d3e27, 0x9e6345, 0x693b35])
    function stack(y0, y1, w, d, t, tCap = false) {
      const A = P(cx - w, y1, cz + d),
        B = P(cx + w, y1, cz + d),
        C = P(cx + w, y1, cz - d),
        D = P(cx - w, y1, cz - d)
      for (const [p, q] of [
        [A, B],
        [B, C],
        [C, D],
        [D, A],
      ])
        quad([p[0], y0, p[2]], [q[0], y0, q[2]], q, p, t, 0, 1, 1, 0.5)
      if (tCap) quad(A, B, C, D, dark)
    }
    stack(top, height, 0.47, 0.32, clay)
    stack(height - 0.19, height + 0.1, 0.55, 0.43, l ? 0xa44724 : clay, true)
    if (!l && r() < 0.58) {
      for (const n of [-1, 1])
        rod(P(cx + 0.26 * n, height + 0.03, cz), P(cx + 0.26 * n, height + 0.68, cz), 0.21, clay, 4)
    }
    if (!l && r() < 0.185) lights.push(P(cx, height + 0.54, cz))
  }
  if (small) return
  // Doors, linen, painted awnings, overhanging shop signs and iron balconies.
  const side = r() < 0.5 ? -1 : 1
  const f = b + lip + 0.018,
    post = h > 10 ? 3 : 2
  if (l && r() < 0.67) {
    const y = top - (top - base) * (k > 6 ? 0.53 : 0.385)
    const len = a * 0.78
    quad(P(-len, y, f + 0.76), P(len, y, f + 0.76), P(len, y, f), P(-len, y, f), 0xf2d6b3)
    quad(
      P(-len, y - 0.16, f + 0.76),
      P(len, y - 0.16, f + 0.76),
      P(len, y, f + 0.76),
      P(-len, y, f + 0.76),
      trim,
    )
    for (let j = 0; j <= 10; j++) {
      const d = len * (j / 5 - 1)
      quad(
        P(d - 0.032, y, f + 0.73),
        P(d + 0.032, y, f + 0.73),
        P(d + 0.032, y + 0.83, f + 0.73),
        P(d - 0.032, y + 0.83, f + 0.73),
        0x20413e,
      )
    }
    quad(
      P(-len, y + 0.76, f + 0.73),
      P(len, y + 0.76, f + 0.73),
      P(len, y + 0.87, f + 0.73),
      P(-len, y + 0.87, f + 0.73),
      0x253330,
    )
    if (r() < 0.55) {
      const n = side * a * 0.35
      quad(
        P(n - 0.6, y - 0.46, f + 0.81),
        P(n + 0.6, y - 0.38, f + 0.84),
        P(n + 0.6, y + 0.87, f + 0.78),
        P(n - 0.6, y + 0.87, f + 0.78),
        pick([0xffebc9, 0xd74532, 0x2c8181]),
      )
    }
  } else if (!l && r() < 0.72) {
    for (let n = 1; n <= post; n++) {
      const y = top - ((top - base) * n) / (k > 6 ? 4 : 3)
      quad(
        P(-a, y, f + 0.18),
        P(a, y, f + 0.18),
        P(a, y + 0.26, f + 0.18),
        P(-a, y + 0.26, f + 0.18),
        trim,
      )
      quad(
        P(-a, y + 0.26, f + 0.18),
        P(a, y + 0.26, f + 0.18),
        P(a, y + 0.26, f - 0.04),
        P(-a, y + 0.26, f - 0.04),
        0x744934,
      )
    }
  }
  if (r() < 0.31) {
    const y = base + 3.16,
      canopy = pick([0xaf3929, 0x12554a, 0xb16e21, 0x2b6471])
    for (let j = -3; j <= 3; j++) {
      const u = side * 0.36 * a + j * 0.468,
        tone = j % 2 ? canopy : 0xffe6be
      quad(
        P(u, y - 0.48, f + 1.32),
        P(u + 0.478, y - 0.48, f + 1.32),
        P(u + 0.478, y, f),
        P(u, y, f),
        tone,
      )
      quad(
        P(u, y - 0.77, f + 1.32),
        P(u + 0.478, y - 0.77, f + 1.32),
        P(u + 0.478, y - 0.48, f + 1.32),
        P(u, y - 0.48, f + 1.32),
        tone,
      )
    }
  } else if (!l && r() < 0.52) {
    const n = side * 0.74 * a,
      y = base + 4.02
    rod(P(n, y, f), P(n, y + 0.08, f + 1.54), 0.062, dark)
    quad(
      P(n, y - 1.18, f + 0.31),
      P(n, y - 1.18, f + 1.37),
      P(n, y, f + 1.37),
      P(n, y, f + 0.31),
      pick([0x64221e, 0x12423d, 0x242127]),
    )
    for (let t of [-0.016, 0.016])
      M.face(
        [P(n + t, y - 0.82, f + 0.56), P(n + t, y - 0.82, f + 1.15), P(n + t, y - 0.25, f + 0.83)],
        0xe9ad45,
      )
  }
}
export function houses(scene, city, maps, plan, lights) {
  const atlas = shopSheet(maps, city)
  const index = spatial()
  const sections = [new Mason(), new Mason(), new Mason()]
  for (const [i, b] of plan.lots.entries()) {
    const row = b.outer ? 2 : b.z > 6 ? 1 : 0
    place(sections[row], b, atlas, city, lights, i)
    if (!b.outer) index.add(b)
  }
  for (const [i, m] of sections.entries()) {
    const group = m.build(scene, maps)
    for (const obj of group.children) {
      if (i === 1) obj.layers.enable(1)
      if (i === 2) {
        obj.castShadow = false
        obj.receiveShadow = false
      }
    }
  }
  return function height(x, z) {
    let high = 0
    const list = index.at(x, z)
    if (list)
      for (const p of list) {
        const dx = x - p.x,
          dz = z - p.z
        const a = abs(p.u * dx + p.v * dz),
          b = abs(p.v * dx - p.u * dz)
        if (a > p.w * 0.5 + 0.39 || b > p.d * 0.5 + 0.58) continue
        const fraction = p.gable ? (a * 2) / p.w : (b * 2) / p.d
        high = max(high, p.y + p.h + p.rise * max(0, 1 - fraction))
      }
    return high
  }
}
