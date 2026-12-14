import { Mason, TAU } from './geometry.js'

// The rail is perpendicular to the bird's heading. Offset the tool chest
// to leave the long tail feathers free of its lid.
function stand(m, stop) {
  const board = 0x9b5c36,
    dark = 0x532e25,
    bright = 0xd48b46,
    metal = 0x302832,
    brass = 0xffbd4b
  const x = stop.x + 1.1,
    y = stop.y,
    z = stop.z + 1.3
  const box = (u, h, v, w, d, l, c) => m.box(x + u, y + h, z + v, w, d, l, c)
  const shaft = (u, h, v, w, d, c, end = w, n = 8) => m.shaft(x + u, y + h, z + v, w, d, c, n, end)
  const P = (u, h, v) => [x + u, y + h, z + v]
  const rod = (a, b, w, c) => m.rod(P(...a), P(...b), w, c, 5)
  const livery = stop.seed % 2 === 0 ? 0x24646a : 0x963746
  const center = -0.28
  box(center, -0.05, -0.11, 0.79, 0.65, 0.52, dark)
  for (let i = 0; i < 4; i++)
    box(center, 0.051 + i * 0.139, -0.092, 0.8, 0.126, 0.539, i % 2 ? board : 0xb66d3d)
  box(center, 0.613, -0.11, 0.838, 0.081, 0.58, bright)
  for (const s of [-1, 1]) {
    const u = center + 0.305 * s
    box(u, 0.016, -0.1, 0.062, 0.682, 0.583, metal)
    for (const h of [0.11, 0.57]) box(u, h, 0.2, 0.028, 0.03, 0.016, brass)
  }
  box(center, 0.39, 0.197, 0.118, 0.166, 0.032, brass)
  box(center, 0.433, 0.215, 0.022, 0.054, 0.01, metal)
  shaft(0, 0.65, 0, 0.076, 0.405, livery)
  for (const h of [0.7, 0.94]) shaft(0, h, 0, 0.083, 0.03, brass)
  const rail = (d) => [0.574 * d, 1.055, -0.819 * d]
  rod(rail(-0.29), rail(0.29), 0.076, board)
  for (const s of [-1, 1]) rod(rail(s * 0.253), rail(s * 0.273), 0.079, brass)
  const u = -0.439,
    v = -0.059
  function profile(rows) {
    let h = 0.694
    for (const [w, r, d, color] of rows) {
      shaft(u, h, v, w, d, color, r, 10)
      h += d
    }
  }
  switch (stop.kind === 'borough' ? stop.trade : stop.kind) {
    case 'orchard':
    case 'orange seller':
    case 'herb seller':
      profile([
        [0.127, 0.186, 0.125, 0xb26e3d],
        [0.194, 0.194, 0.025, 0xe59b5a],
      ])
      if (stop.trade === 'herb seller') {
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10
          const x = u + 0.176 * Math.cos(a),
            z = v + 0.176 * Math.sin(a)
          rod([u, 0.78, v], [x, 0.95 + 0.029 * (i % 4), z], 0.028, i % 2 ? 0x869345 : 0x4b7e37)
          if (i % 2) shaft(x, 1.02, z, 0.041, 0.045, 0xa78cd4, 0.016)
        }
      } else {
        for (let i = 0; i <= 6; i++) {
          const x = u + (i === 6 ? 0 : 0.106 * Math.cos((i * TAU) / 6)),
            z = v + (i === 6 ? 0 : 0.106 * Math.sin((i * TAU) / 6))
          const h = i === 6 ? 0.878 : 0.829
          const c = stop.trade === 'orange seller' ? 0xff932c : i % 2 ? 0xd43a23 : 0xcdd652
          shaft(x, h, z, 0.031, 0.044, c, 0.058, 6)
          shaft(x, h + 0.044, z, 0.058, 0.047, c, 0.024, 6)
        }
      }
      break
    case 'potter':
      for (let i = 0; i < 3; i++)
        shaft(u, 0.694 + i * 0.029, v, 0.108, 0.029, i === 1 ? 0x2d4f98 : 0xfff3cc, 0.161, 12)
      for (const [i, r] of [0.157, 0.145, 0.122, 0.112, 0.068, 0.049, 0.023].entries()) {
        const z = 0.13 + 0.007 * i
        m.rod(P(u, 0.93, z), P(u, 0.93, z + 0.008), r, i % 2 ? 0x2b5a9c : 0xe3ead7, 16)
      }
      break
    case 'rope maker':
    case 'waterman':
      shaft(u, 0.695, v, 0.058, 0.213, dark)
      for (let i = 0; i < 5; i++)
        shaft(u, 0.695 + i * 0.033, v, 0.143, 0.032, i % 2 ? 0xe2a858 : 0xf8cf8c, 0.151)
      rod([u + 0.09, 0.85, 0.044], [u + 0.13, 0.694, 0.213], 0.016, 0xe2a858)
      rod([u + 0.13, 0.694, 0.213], [u + 0.058, 0.446, 0.239], 0.016, 0xe2a858)
      break
    case 'inn':
      profile([
        [0.087, 0.162, 0.113, 0x98674a],
        [0.162, 0.171, 0.082, 0x34686b],
        [0.172, 0.081, 0.079, 0xf9dfa3],
        [0.081, 0.067, 0.08, 0x34686b],
        [0.082, 0.088, 0.032, brass],
      ])
      rod([u, 0.981, v], [u - 0.19, 0.93, v], 0.018, 0x98674a)
      rod([u - 0.19, 0.93, v], [u - 0.14, 0.81, v], 0.018, 0x98674a)
      break
    case 'chapel':
      profile([
        [0.148, 0.149, 0.022, metal],
        [0.162, 0.093, 0.096, brass],
        [0.093, 0.084, 0.064, 0xc07428],
        [0.081, 0.039, 0.056, brass],
        [0.027, 0.025, 0.136, dark],
        [0.046, 0.038, 0.068, brass],
      ])
      break
    case 'mill':
      profile([
        [0.109, 0.155, 0.08, 0xe6cf98],
        [0.155, 0.17, 0.145, 0xffedce],
        [0.17, 0.049, 0.095, 0xe6cf98],
        [0.052, 0.056, 0.025, livery],
        [0.054, 0.086, 0.065, 0xffedce],
      ])
      break
    default:
      profile([
        [0.122, 0.144, 0.139, livery],
        [0.149, 0.149, 0.024, brass],
      ])
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9
        rod(
          [u, 0.808, v],
          [u + 0.11 * Math.cos(a), 1.02 + (i % 3) * 0.043, v + 0.11 * Math.sin(a)],
          0.026,
          i % 2 ? 0xefbc4b : 0xf8d684,
        )
      }
  }
}

// Rebuild only when a stand enters or leaves the local set. All the
// chests, tools and rails share one material and one draw.
export function stands(scene) {
  let signature = '',
    body
  function clear() {
    if (!body) return
    body.removeFromParent()
    for (const mesh of body.children) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    body = null
  }
  function update(visible) {
    const next = visible
      .map(({ stop: s }) => s.x + ',' + s.z)
      .sort()
      .join('|')
    if (signature === next) return
    signature = next
    clear()
    if (!visible.length) return
    const model = new Mason()
    for (const { stop } of visible) stand(model, stop)
    body = model.build(scene, [])
    body.name = 'Perches'
    for (const mesh of body.children) mesh.castShadow = false
  }
  return { update, dispose: clear }
}
