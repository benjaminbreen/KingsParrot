// The front of a building follows its street. A plot retains its true bearing
// for collision, shade and drawing on the chart.
import * as T from 'three'
import { Mason } from './geometry.js'
import { random } from './cases.js'
import { corners, shore, spatial, terrain } from './planning.js'
import { shopSheet, shopHeight, levels } from './shops.js'
const { min, max, abs, floor } = Math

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
  g.fillStyle = l ? '#bda175' : '#7c675d'
  g.fillRect(-280, -244, 560, 300)
  for (let i = 0; i < 2800; i++) {
    const x = r() * 550 - 275,
      y = r() * 283 - 237
    g.fillStyle = l ? (i % 3 ? '#87844813' : '#59463815') : i % 3 ? '#46333013' : '#77875612'
    g.fillRect(x, y, 5 + r() * 12, 3 + r() * 11)
  }
  for (const [, w, line] of plan.roads) path(line, l ? '#ac8962' : '#766359', w + 1.1)
  for (const [, w, line] of plan.roads) {
    path(line, l ? '#efd09d' : '#b99f8a', w)
    path(line, l ? '#b7936f' : '#70615a', w * 0.66)
    path(line, l ? '#ddbd94' : '#9e8a76', w * 0.55)
    path(line, l ? '#bea47e' : '#715947', 0.18)
  }
  for (const [, poly] of plan.squares) path(poly, l ? '#f4d9ac' : '#b5a18e')
  path(plan.water, l ? '#eecf9e' : '#af9272', l ? 12 : 6.3)
  path(plan.water, '#7e6756', 0.89)
  // Mud around the steps, wheel tracks and the lighter rim of the quay.
  for (let i = 0; i < 1100; i++) {
    const x = r() * 506 - 253,
      y = shore(city, x) - r() * (l ? 6 : 3)
    g.fillStyle = r() < 0.66 ? '#351d2323' : '#ffe9c137'
    g.fillRect(x, y, r() * 2.4 + 0.2, r() * 0.46 + 0.11)
  }
  for (const [, w, pts] of plan.roads) {
    if (w > 4.7) {
      path(pts, l ? '#6a351f4c' : '#291b2442', w * 0.38)
      path(pts, l ? '#f1d6ab70' : '#f3d7b360', w * 0.27)
    }
  }
  // Shade the feet of buildings and trees in the ground texture.
  for (const b of [...plan.lots, ...plan.reserved.filter((b) => b.w < 33 && b.d > 8)]) {
    g.save()
    g.translate(b.x, b.z)
    g.rotate(b.angle)
    for (const [s, color] of [
      [2.8, '#2018260f'],
      [1.8, '#25192319'],
      [1.18, '#24162329'],
      [0.75, '#25172935'],
      [0.45, '#190f1e50'],
      [0.25, '#190f1e67'],
      [0.12, '#1f161aa0'],
    ]) {
      g.fillStyle = color
      g.fillRect(-b.w * 0.5 - s, -b.d * 0.5 - s, b.w + 2 * s, b.d + 2 * s)
    }
    g.restore()
  }
  for (const [x, z, w] of plan.trees) {
    const radius = w * 1.5
    const shade = g.createRadialGradient(x, z, 0, x, z, radius)
    shade.addColorStop(0, '#101620ac')
    shade.addColorStop(0.72, '#20221a38')
    shade.addColorStop(1, '#20221a00')
    g.fillStyle = shade
    g.fillRect(x - radius, z - radius, radius * 2, radius * 2)
  }
  for (let i = 0; i < 9000; i++) {
    const x = r() * 510 - 255,
      z = r() * 236 - 188
    g.fillStyle = i % 2 ? '#fff1c11b' : '#42292615'
    g.fillRect(x, z, 0.24 + r() * 1.75, 0.26 + r() * 0.48)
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
     vec3 pavers=texture2D(stones,vMapUv*vec2(97.,52.)).rgb;
     // Colder joints contrast with smooth, lighter stone. Let the ground
     // painting show through the rougher grey paving of the lanes.
     diffuseColor.rgb*=vec3(.14,.21,.29)+1.43*pavers;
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
function place(M, lot, atlas, city, lights) {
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
    ? [0xfffefa, 0xfff7e2, 0xbde9ff, 0xffe197, 0xffc3af, 0xfff8e6, 0xddd8b9]
    : [0xe9e6e5, 0xfcebcf, 0xdbc8b1, 0xd7cbc1, 0xffecd8, 0xfff7e9]
  const col = pick(palette),
    clay = tile === 5
  const roof = l
    ? pick([0xe4ac84, 0xffedd5, 0xffdbc5, 0xfffbf9, 0xffcda7, 0xe9c6a7, 0xf1edda])
    : clay
      ? pick([0xbc8360, 0xbb9476, 0x916559, 0xe9b8a6, 0xa78572, 0xb69989])
      : pick([0xb3a99e, 0xe9d7c3, 0xeedecf, 0xb0b5bf, 0xe1ddd1])
  const trim = l ? pick([0xffffff, 0xffe2af, 0xe6c59f, 0xded6bd]) : pick([0x67412a, 0x342520, 0x593327])
  const dark = l ? 0x74432f : 0x322524
  const P = (i, y, j) => [x + u * i - v * j, y, z + v * i + u * j]
  const rod = (p, q, t, color, k = 4) => M.rod(p, q, t, color, k)
  const quad = M.quad.bind(M)
  const k = small ? 0 : (h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 7 : 10) + Math.floor(r() * (h < 8 ? 3 : 6))
  const lip = !l && gable && !small && !outer ? 0.38 : 0.02
  // Keep the sample a few pixels inside each patch, even at oblique angles.
  function panel(points, x, y, width, height, tint, shade = 1) {
    M.face(points, tint, atlas, 1, 1, shade)
    const uv = M.batch(atlas).uv,
      lo = (x + 3) / 2048,
      hi = (x + width - 3) / 2048,
      y0 = 1 - (y + height - 3) / shopHeight,
      y1 = 1 - (y + 3) / shopHeight
    if (points.length === 4) uv.splice(-8, 8, lo, y0, hi, y0, hi, y1, lo, y1)
    else uv.splice(-6, 6, lo, y0, hi, y0, (lo + hi) * 0.5, y1)
  }
  function facade(A, B, C, D, idx) {
    panel([A, B, C, D], (idx % 4) * 512, floor(idx / 4) * 512, 512, 512, col, l ? 0.46 : 0.39)
  }
  function signboard(points) {
    panel(points, (lot.salt % 16) * 128, 2560, 128, 128, 0xffffff)
  }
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
  const ridge = tile === 5 ? (l ? 0xd67640 : 0x9e5132) : 0x686570
  const style = random(lot.salt ^ 138275)
  const start = style(),
    band = style()
  // Project each tiled slope from its eave. Stretching a square to the ridge
  // had made the tile courses diverge on the two halves of a hip.
  function roofFace(A, B, C, D, width, run, inset = 0) {
    const U = tile === 5 ? 4.5 : 4.3,
      V = tile === 5 ? 4.05 : 3.65
    const yEnd = band + Math.hypot(run, C[1] - A[1]) / V
    M.face(D ? [A, B, C, D] : [A, B, C], roof, tile, 1, 1, 0.68)
    const uv = M.batch(tile).uv
    if (D)
      uv.splice(
        -8,
        8,
        start,
        band,
        start + width / U,
        band,
        start + (width - inset) / U,
        yEnd,
        start + inset / U,
        yEnd,
      )
    else uv.splice(-6, 6, start, band, start + width / U, band, start + (width * 0.5) / U, yEnd)
  }
  // Each dormer sits on the roof plane. Its cheeks run into that same plane
  // where the pitched hood meets the tiles.
  function attic(sign, middle, span, run, turn) {
    if (outer || small || run < 2.25 || rise < 1.9 || span < 2.35) return
    const scale = min(1, rise * 0.38),
      half = 0.81 * scale
    const front = run * 0.78
    const sill = top + rise * (1 - front / run)
    const overhang = 0.145
    const sillTop = sill + scale * 1.12,
      crest = sillTop + scale * 0.82
    const hit = (run * (peak - sillTop)) / rise,
      end = (run * (peak - crest)) / rise
    const X = (i, y, j) => (turn ? P(j * sign, y, middle - i * sign) : P(middle + i * sign, y, j * sign))
    const A = X(-half, sillTop, front),
      B = X(half, sillTop, front)
    const swatch = 1536 + 256 * (lot.salt % 2)
    panel(
      [X(-half, sill - 0.08, front), X(half, sill - 0.08, front), B, A],
      swatch,
      2304,
      256,
      256,
      col,
      0.69,
    )
    panel([A, B, X(0, crest, front)], swatch, 2048, 256, 256, col, 0.78)
    for (const s of [-1, 1]) {
      const a = half * s
      M.face([X(a, sill, front), X(a, sillTop, front), X(a, sillTop, hit)], trim, 0, 1, 1, 0.44)
      const e = a + overhang * s
      roofFace(
        X(e, sillTop - 0.05, front + overhang),
        X(e, sillTop - 0.05, hit - 0.1),
        X(0, crest + 0.04, end - 0.1),
        X(0, crest + 0.04, front + overhang),
        front - hit + overhang,
        half,
      )
    }
  }
  if (gable) {
    for (const t of [-1, 1]) {
      const g = bz * t + lip * (t > 0)
      roofFace(
        P(ax * t, top, g),
        P(ax * t, top, -bz * t + lip * (t < 0)),
        P(0, peak, -bz * t + lip * (t < 0)),
        P(0, peak, g),
        bz * 2 + lip,
        ax,
      )
      const A = P(-ax * t, top, g),
        B = P(ax * t, top, g),
        C = P(0, peak, g)
      panel([A, B, C], (lot.salt % 3) * 512, 2048, 512, 512, col, 0.78)
      if (!outer && !small) {
        const o = g + t * 0.038
        quad(
          P(-ax, top - 0.22, o),
          P(ax, top - 0.22, o),
          P(ax, top + 0.1, o),
          P(-ax, top + 0.1, o),
          trim,
        )
        for (const n of [-1, 1]) {
          const e = n * (ax + 0.06)
          quad(
            P(e, top - 0.18, o),
            P(e * 0.9, top - 0.12, o),
            P(0, peak - 0.19, o),
            P(0, peak + 0.11, o),
            dark,
          )
          quad(
            P(e, top - 0.18, o),
            P(e, top - 0.18, g - t * 0.26),
            P(0, peak + 0.11, g - t * 0.26),
            P(0, peak + 0.11, o),
            ridge,
          )
        }
        if (t > 0 && style() < 0.48) {
          const side = style() > 0.5 ? 1 : -1
          attic(side, b * 0.45, bz, ax, true)
          if (b > 4.2 && style() < 0.58) attic(side, -b * 0.45, bz, ax, true)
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
      roofFace(A, B, C, D, ax * 2, bz, ax - ridgeLen)
      roofFace(B, P(ax * s, top, -bz * s), C, null, bz * 2, ax - ridgeLen)
      if (outer) continue
      quad(P(-ax * s, top - 0.35, bz * s), P(ax * s, top - 0.35, bz * s), B, A, trim)
      quad(
        P(-ax * s, top - 0.39, bz * s),
        P(ax * s, top - 0.39, bz * s),
        P(ax * s, top - 0.15, bz * s),
        P(-ax * s, top - 0.15, bz * s),
        dark,
      )
      if (!small) {
        // A thin run of caps catches the sun along each hip.
        for (const u of [-1, 1]) {
          const edge = P(u * ax, top + 0.114, bz * s),
            end = P(ridgeLen * u, peak + 0.114, 0)
          quad(P(u * (ax - 0.135), top, bz * s), edge, end, P((ridgeLen - 0.135) * u, peak, 0), ridge)
          quad(edge, P(u * ax, top, (bz - 0.135) * s), P(ridgeLen * u, peak, -0.135 * s), end, ridge)
        }
        if (s === 1) {
          rod(C, D, 0.117, ridge, 3)
          if (style() < (l ? 0.35 : 0.78) && ridgeLen > 1.05) {
            const mult = ax > 4 && ridgeLen > 1.98 && style() < 0.61
            attic(1, mult ? -1.38 : 0, ax, bz, false)
            if (mult) attic(1, 1.38, ax, bz, false)
          }
        }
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
    post = levels[k] - 1
  if (l && r() < 0.67) {
    const y = top - ((top - base) * (levels[k] > 3 && style() < 0.64 ? 2 : 1)) / levels[k]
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
    if (r() < 0.61) {
      const n = side * a * 0.31,
        w = min(0.88, a * 0.42)
      panel(
        [
          P(n - w, y - 0.86, f + 0.88),
          P(n + w, y - 0.81, f + 0.94),
          P(n + w, y + 0.87, f + 0.78),
          P(n - w, y + 0.87, f + 0.78),
        ],
        (lot.salt % 3) * 512,
        2048,
        512,
        512,
        0xffffff,
        0.72,
      )
    }
  } else if (!l && r() < 0.72) {
    for (let n = 1; n <= post; n++) {
      const y = top - ((top - base) * n) / levels[k]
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
  const head = max(base + 2.5, min(base + 4.18, base + (top - base) / levels[k]))
  if (r() < 0.42) {
    const y = head - 0.06,
      canopy = pick([0xae3427, 0x12594b, 0xd89423, 0x2a6c82, 0x8b2c34])
    const span = min(a * 0.94, 2.42),
      mid = side * (a - span) * 0.55
    const X = (u, y, d) => P(mid + (u * span) / 3.5, y, f + d)
    for (let j = -3; j <= 3; j++) {
      const tone = j % 2 ? canopy : 0xffebc5
      const A = X(j - 0.5, y - 0.49, 1.51),
        B = X(j + 0.5, y - 0.49, 1.51)
      quad(A, B, X(j + 0.5, y, 0), X(j - 0.5, y, 0), tone)
      quad(X(j - 0.49, y - 0.82, 1.51), X(j + 0.49, y - 0.82, 1.51), B, A, tone, 0, 1, 1, 0.72)
      M.face([X(j - 0.49, y - 0.82, 1.51), X(j + 0.49, y - 0.82, 1.51), X(j, y - 0.98, 1.51)], tone)
    }
  } else if (r() < (l ? 0.28 : 0.66)) {
    const x = side * 0.68 * a,
      y = head + 1.1
    rod(P(x, y, f), P(x, y + 0.08, f + 1.86), 0.065, dark)
    const X = (v, d) => P(x, y + v, f + d)
    signboard([X(-1.48, 0.29), X(-1.48, 1.7), X(-0.07, 1.7), X(-0.07, 0.29)])
  }
}
// Derive small ridges from the color samples that have already been read.
// The surface smooths out with the mip level of distant roofs.
function glaze(shader) {
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <normal_fragment_maps>',
      `
      #include <normal_fragment_maps>
      float clay=dot(diffuseColor.rgb,vec3(.56,.32,.12));
      vec3 slope=normalize(dFdx(vViewPosition))*dFdx(clay)+normalize(dFdy(vViewPosition))*dFdy(clay);
      normal=normalize(normal+1.45*slope);
    `,
    )
    .replace(
      '#include <opaque_fragment>',
      `
      #if NUM_DIR_LIGHTS > 0
        vec3 bisection=normalize(normalize(vViewPosition)+directionalLights[0].direction);
        float shine=pow(max(0.,dot(normal,bisection)),28.);
        outgoingLight+=reflectedLight.directDiffuse*shine*vec3(.46,.62,.8);
      #endif
      #include <opaque_fragment>
    `,
    )
}

export function houses(scene, city, maps, plan, lights) {
  const atlas = shopSheet(maps, city)
  const index = spatial()
  const sections = [new Mason(), new Mason(), new Mason()]
  for (const b of plan.lots) {
    const row = b.outer ? 2 : b.z > 6 ? 1 : 0
    place(sections[row], b, atlas, city, lights)
    if (!b.outer) index.add(b)
  }
  for (const [i, m] of sections.entries()) {
    const group = m.build(scene, maps)
    for (const obj of group.children) {
      const mat = obj.material
      if (mat.map === maps[5] || mat.map === maps[6]) mat.onBeforeCompile = glaze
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
