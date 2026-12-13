import { Mason, TAU } from './geometry.js'

// Based on the 1597 plan reproduced by Historic Royal Palaces. The foreshore,
// ditches and wards are compressed, with the keep prominent from the Thames.
export function whiteTower(scene, maps, block, flag, walks) {
  const m = new Mason(),
    box = m.box.bind(m),
    shaft = m.shaft.bind(m),
    wall = m.quad.bind(m)
  const pale = 0xffe0ac,
    rag = 0xc2b39d,
    stone = 0xe1cdae,
    lead = 0x435566,
    dark = 0x26242b,
    red = 0xab5131
  const texture = maps.findIndex((t) => t?.name === 'landmark-coursed-stone')
  const mat = texture > 0 ? texture : 7
  const inner = [
    [110, 23],
    [113, -7],
    [137, -12],
    [160, -7],
    [163, 26],
    [145, 31],
    [118, 27],
  ]
  const outer = [
    [99, 25],
    [108, -12],
    [135, -19],
    [165, -11],
    [171, 31],
    [150, 36],
    [116, 32],
  ]
  const center = [136, 6]
  function vec(a, b) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      d = Math.hypot(dx, dz)
    return [dx / d, dz / d, d]
  }
  function interpolate(a, b, f) {
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }
  for (let j = 0; j < inner.length; j++) {
    const k = (j + 1) % inner.length,
      A = inner[j],
      B = inner[k],
      C = outer[k],
      D = outer[j]
    const V = (p, y) => [p[0], y, p[1]]
    wall(V(A, 1.76), V(B, 1.76), V(C, 1.76), V(D, 1.76), 0x32474a)
    m.face([V(A, 1.79), V(B, 1.79), V(center, 1.79)], 0xd1b78d, 7, 4, 4)
    const [u, v, len] = vec(A, B)
    for (let i = 0; i < len; i += 2) {
      const [x, z] = interpolate(A, B, i / len)
      block(x, z, 2, 2, 8.2)
      if (i % 4 === 0) box(x, 7.86, z, 1.88, 1, 1.64, stone)
    }
    for (let [a, b, y] of [
      [A, B, 7.94],
      [D, C, 2.34],
    ]) {
      const p = (pt, h, w) => [pt[0] + v * w, h, pt[1] - u * w]
      for (const side of [-1, 1]) {
        const d = side * (y > 3 ? 0.89 : 0.37)
        wall(p(a, 0.6, d), p(b, 0.6, d), p(b, y, d), p(a, y, d), stone, mat, len / 7, 1.83, 0.39)
        wall(
          p(a, y - 0.39, d * 1.11),
          p(b, y - 0.39, d * 1.11),
          p(b, y, d * 1.11),
          p(a, y, d * 1.11),
          pale,
        )
      }
      wall(p(a, y, -0.89), p(b, y, -0.89), p(b, y, 0.89), p(a, y, 0.89), rag)
    }
    for (let i = 1; i < 4; i++) {
      const [x, z] = interpolate(A, B, 0.25 * i)
      shaft(x, 1.84, z, 1.05, 6.3, rag, 7, 0.68)
    }
  }
  function turret(x, z, h, r) {
    shaft(x, 1.26, z, r, h - 1.26, rag, 12)
    for (const y of [h - 0.65, h * 0.61, 2]) shaft(x, y, z, r * 1.06, 0.28, pale, 12)
    for (let j = 0; j < 10; j++) {
      const a = (j * TAU) / 10,
        dx = Math.sin(a),
        dz = Math.cos(a)
      box(x + dx * r * 0.84, h, z + dz * r * 0.84, r * 0.42, 0.92, r * 0.42, stone)
      box(x + dx * r * 0.985, h - 2.87, z + dz * r * 0.985, 0.33, 1.38, 0.33, dark)
    }
    block(x, z, r * 2, r * 2, h + 1)
  }
  for (const [j, [x, z]] of inner.entries()) turret(x, z, j === 3 ? 12 : 10, j === 3 ? 4 : 2.34)
  for (const [x, z, w, d, h] of [
    [125, -3, 19, 5, 8],
    [147, -4, 18, 5, 8],
    [155, 6, 5, 12, 7],
    [130, 20, 12, 6, 8],
    [117, 11, 5, 14, 6],
    [152, 22, 13, 7, 8],
    [125, 7, 7, 6, 6],
  ]) {
    box(x, 1.6, z, w, h, d, 0xffecd5, 3)
    m.roof(x, h + 1.6, z, w + 0.42, d + 0.4, 2.67, h === 8 ? 0xf3e2dc : 0xa68d71, h === 8 ? 6 : 5)
    block(x, z, w, d, h + 4.27)
  }
  box(104, 1.63, 23, 12, 0.73, 4, 0x674531, 8)
  for (const z of [18, 23]) walks.push([119, z, 129, z, 1.84])
  // Tower Wharf and the roof spanning the water entrance.
  for (let i = 0; i < 24; i++) {
    const x = 104 + 2.85 * i
    shaft(x, -1, 44.4, 0.24, 2.94, 0x623824)
    box(x, 1.03, 42.66, 2.84, 0.17, 3.64, 0xa77c52, 8)
  }
  for (let s of [-1, 1]) turret(129 + s * 4.92, 35.9, 10.5, 2.46)
  box(129, 5.2, 35, 9.2, 4.56, 6, stone, mat)
  for (let j = -2; j <= 2; j++) box(129 + j * 1.42, 6.6, 38.03, 0.48, 1.41, 0.19, dark)
  box(129, 2.32, 36.94, 6, 3, 0.7, dark)
  m.roof(129, 9.65, 35, 10, 6.7, 2.76, 0xc9b9b4, 6, 0.12)
  block(129, 35, 12, 6, 12.4)
  const x = 139,
    z = 8,
    H = 24
  box(x, 1.64, z, 18.7, H - 1.64, 16.5, 0xffefd5, mat)
  box(x, 1.64, z, 19.8, 3.2, 17.68, rag, mat)
  for (const y of [4.72, 21.82, 23.85]) {
    box(x, y, z, 19.37, 0.39, 17.28, pale)
  }
  box(x, H + 0.14, z, 18.92, 0.24, 16.8, lead)
  block(x, z, 19.87, 17.68, H + 0.32)
  for (const s of [-1, 1])
    for (let face of [true, false]) {
      const a = (u, y, f = 0) => (face ? [x + u, y, z + (8.25 + f) * s] : [x + (9.35 + f) * s, y, z + u])
      const lintel = (u, y, w, h, d, c) => box(...a(u, y, 0.04), face ? w : d, h, face ? d : w, c)
      for (let j = -2; j <= 2; j++) {
        const f = face ? 3.41 : 2.93
        const u = j * f
        if (j > -2) lintel(u - f / 2, 4.9, 0.68, 17, 0.68, pale)
        for (let y of [6.9, 12.5, 18.4]) {
          const h = y < 10 ? 1.46 : 2.35,
            w = y < 10 ? 0.65 : 1.17
          lintel(u, y - 0.24, w + 0.41, h + 0.39, 0.29, stone)
          lintel(u, y, w, h, 0.39, dark)
          for (let j = 0; j < 6; j++) {
            const curve = (n) =>
              a(
                u + Math.cos((n * Math.PI) / 6) * w * 0.5,
                y + h + Math.sin((n * Math.PI) / 6) * w * 0.5,
                0.229,
              )
            m.face([curve(j), a(u, y + h, 0.23), curve(j + 1)], dark)
            m.rod(curve(j), curve(j + 1), 0.136, pale, 4)
          }
          lintel(u, y - 0.2, w + 0.48, 0.21, 0.64, pale)
          if (y > 10) lintel(u, y, 0.12, h, 0.44, 0xdac9ad)
        }
      }
      for (let i = -5; i <= 5; i++) lintel(i * 1.52, H + 0.2, 0.94, 0.9, 1.07, pale)
    }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const a = x + s * 8.51,
        b = z + t * 7.63
      const round = s > 0 && t < 0,
        R = round ? 2.29 : 1.86
      if (round) shaft(a, 1.73, b, R, 26.6, pale, 14)
      else box(a, 1.7, b, 3.35, 26.63, 3.35, 0xfbe3b8, mat)
      for (const y of [22.8, 27.71, 28.36]) {
        if (round) shaft(a, y, b, R + 0.23, 0.31, stone, 14)
        else box(a, y, b, 3.83, 0.35, 3.83, pale)
      }
      for (let j of [-1, 1]) {
        box(a + j * 0.52, 25.38, b + 1.71 * t, 0.47, 1.41, 0.13, dark)
        box(a + 1.69 * s, 25.38, b + j * 0.5, 0.13, 1.41, 0.47, dark)
      }
      let y = 28.62
      for (const [r0, r1, h] of [
        [1.15, 0.94, 0.54],
        [0.94, 0.99, 0.74],
        [0.99, 0.85, 0.78],
        [0.85, 0.46, 0.72],
        [0.46, 0.21, 0.51],
        [0.21, 0.12, 0.44],
        [0.28, 0.28, 0.3],
        [0.29, 0.05, 0.7],
      ]) {
        shaft(a, y, b, R * r0, h, lead, 10, R * r1)
        y += h
      }
      shaft(a, y, b, 0.081, 1.53, 0xe7b86b, 5)
      box(a + 0.35, y + 1, b, 1, 0.35, 0.11, 0xd29d3a)
      block(a, b, 4.33, 4.33, y + 1)
    }
  flag(x, 24.51, z, 0xbd2821, 5.2)
  const batch = m.build(scene, maps)
  for (const o of batch.children) o.layers.enable(1)
}
