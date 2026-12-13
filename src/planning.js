// Metres here are game units. East is +x, south is +z. Both the flight chart
// and the masonry read these same centre lines, waterfront and property bounds.
import { lisbonPlan } from './lisbonPlan.js'
import { londonPlan } from './londonPlan.js'
export const plans = { lisbon: lisbonPlan, london: londonPlan }
const { min, max, abs, hypot, sqrt, cos, sin, floor, ceil, atan2, exp } = Math
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
export function shore(city, x) {
  const points = plans[city].water
  let a = points[0]
  if (x <= a[0]) return a[1]
  for (let i = 1; i < points.length; i++) {
    const b = points[i]
    if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
    a = b
  }
  return a[1]
}
function hill(x, z, cx, cz, w, d) {
  const a = (x - cx) / w,
    b = (z - cz) / d
  return exp(-a * a - b * b)
}
export function terrain(city, x, z) {
  const dy = shore(city, x) - z
  if (dy < -0.001) return 0
  if (city === 'london') {
    // The land climbs gently north from the stairs on the Thames.
    return 1 + ease((dy - 20) / 147) * (2.6 + 2.3 * hill(x, z, -82, -100, 90, 91))
  }
  const east = ease((x - 31 - 0.08 * z) / 93),
    west = ease((-x - 47 + 0.04 * z) / 91)
  const grade = ease((40 - z) / 85) * ease((dy - 4) / 45)
  return (
    1 +
    grade *
      (west * (7 + 10 * hill(x, z, -115, -35, 52, 74)) +
        east * (7 + 13 * hill(x, z, 121, -123, 91, 103) + 2.7 * hill(x, z, 90, -32, 41, 35)) +
        2.12 * ease((-z - 29) / 143))
  )
}

// Oriented rectangles stay aligned to the actual lane. Local +z is the front.
export function bounds(x, z, w, d, angle = 0) {
  const u = cos(angle),
    v = sin(angle)
  const X = (abs(u * w) + abs(v * d)) * 0.5,
    Z = (abs(v * w) + abs(u * d)) * 0.5
  return { x, z, w, d, u, v, angle, x0: x - X, x1: x + X, z0: z - Z, z1: z + Z }
}
export function corners(b) {
  const A = b.u * b.w * 0.5,
    B = b.v * b.w * 0.5,
    C = -b.v * b.d * 0.5,
    D = b.u * b.d * 0.5
  return [
    [b.x - A + C, b.z - B + D],
    [b.x + A + C, b.z + B + D],
    [b.x + A - C, b.z + B - D],
    [b.x - A - C, b.z - B - D],
  ]
}
export function overlap(a, b, margin = 0) {
  if (a.x0 >= b.x1 + margin || a.x1 <= b.x0 - margin || a.z0 >= b.z1 + margin || a.z1 <= b.z0 - margin)
    return false
  const dx = b.x - a.x,
    dz = b.z - a.z,
    c = abs(b.u * a.u + b.v * a.v),
    s = abs(b.u * a.v - b.v * a.u)
  return (
    abs(dx * a.u + dz * a.v) < (a.w + b.w * c + b.d * s) * 0.5 + margin &&
    abs(dx * a.v - dz * a.u) < (a.d + b.w * s + b.d * c) * 0.5 + margin &&
    abs(dx * b.u + dz * b.v) < (b.w + a.w * c + a.d * s) * 0.5 + margin &&
    abs(dx * b.v - dz * b.u) < (b.d + a.w * s + a.d * c) * 0.5 + margin
  )
}
export function contains(poly, x, z) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i],
      [c, d] = poly[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
  }
  return inside
}
function segment(a, b, w) {
  const x = b[0] - a[0],
    z = b[1] - a[1]
  return bounds(a[0] + x / 2, a[1] + z / 2, hypot(x, z), w, atan2(z, x))
}
function samplePoints(line, cb) {
  for (let j = 1; j < line.length; j++) cb(line[j - 1], line[j])
}
export function spatial() {
  const grid = new Map()
  function bins(b, margin, fn) {
    const i0 = floor((b.x0 - margin) / 16),
      i1 = floor((b.x1 + margin) / 16)
    const j0 = floor((b.z0 - margin) / 16),
      j1 = floor((b.z1 + margin) / 16)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (fn(i + j * 1024)) return true
    return false
  }
  return {
    add(b) {
      bins(b, 0.01, (key) => {
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(b)
      })
    },
    detect(b, margin = 0) {
      return bins(b, margin, (key) => {
        const list = grid.get(key)
        if (list) for (const item of list) if (overlap(b, item, margin)) return true
      })
    },
    at(x, z) {
      return grid.get(floor(x / 16) + floor(z / 16) * 1024)
    },
  }
}
const cached = {}
export function layout(city) {
  if (cached[city]) return cached[city]
  const plan = plans[city],
    l = city === 'lisbon'
  let seed = l ? 941782 : 75412
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const blocked = spatial(),
    roads = [],
    waterfront = [],
    lots = [],
    trees = [],
    reserved = []
  const exclude = (x, z, w, d) => {
    const b = bounds(x, z, w, d)
    reserved.push(b)
    blocked.add(b)
  }
  plan.sites.forEach(([x, z], i) => {
    exclude(x, z, i === 6 ? 14 : 23.5, i === 6 ? 14 : 16)
    exclude(x, z + 10, 12, 7.6)
  })
  for (const [x, z] of plan.churches) exclude(x, z, 24.6, 24.4)
  if (l) {
    exclude(-20, 39, 21, 21)
    exclude(-16, 17, 11.5, 31)
    exclude(-2.5, -2, 40, 15)

    exclude(126, -146, 80, 44)
  } else {
    exclude(-135, 39, 18, 20)
    exclude(135.5, 11, 79, 68)
  }
  for (const [, poly] of plan.squares) {
    samplePoints([...poly, poly[0]], (a, b) => blocked.add(segment(a, b, 0.2)))
  }
  const addRoad = (name, width, points) =>
    samplePoints(points, (a, b) => {
      const s = segment(a, b, width)
      if (s.w < 0.1) return
      s.name = name
      roads.push(s)
      blocked.add(bounds(s.x, s.z, s.w + width * 0.64, width - 0.21, s.angle))
    })
  for (const [name, w, points] of plan.roads) addRoad(name, w, points)
  // The riverside is an irregular succession of back walls, stairs, landing
  // places and open stretches. Each frontage follows its part of the bank.
  samplePoints(plan.water, (a, b) => {
    const strip = segment(a, b, 1)
    if (strip.w < 0.05) return
    const wide = l ? 6.3 : 2.85
    const line = bounds(
      strip.x + strip.v * wide * 0.5,
      strip.z - strip.u * wide * 0.5,
      strip.w,
      wide,
      strip.angle,
    )
    blocked.add(line)
    waterfront.push(line)
  })
  function legal(b) {
    return (
      !blocked.detect(b, 0.016) &&
      !plan.squares.some(([, poly]) => contains(poly, b.x, b.z)) &&
      b.z1 < shore(city, b.x) - 0.32
    )
  }
  function addLot(b, small = false, outer = false) {
    const depth = terrain(city, b.x, b.z),
      roll = r(),
      salt = (r() * 1e6) | 0
    const h = small
      ? 4.1 + r() * 4.9
      : outer
        ? 7 + r() * 9
        : (l ? 6.5 : 7.5) + (roll < 0.18 ? 0 : roll < 0.58 ? 3 : roll < 0.9 ? 5.3 : 7.8) + r() * 1.75
    const gable = !l && r() < (outer ? 0.35 : 0.7)
    const rise =
      (gable ? min(5.6, b.w * 0.59) : min(l ? 3.6 : 4.85, (l ? 0.29 : 0.41) * b.d)) * (0.86 + r() * 0.35)
    Object.assign(b, { y: depth, h, rise, gable, salt, small, outer })
    lots.push(b)
    blocked.add(b)
  }
  // Subdivide the frontage, giving long runs of contiguous eaves. Near an
  // intersection try a shallower plot, then shorten its face towards the corner.
  function row(road, side, small) {
    const angle = road.angle + (side < 0 ? Math.PI : 0)
    const u = cos(angle),
      v = sin(angle)
    let s = -road.w * 0.5
    const maxW = small ? 4.4 : l ? 9.5 : 7.2
    while (s < road.w * 0.5 - 2.8) {
      let width = min(road.w * 0.5 - s, maxW * (0.68 + 0.59 * r()))
      if (road.w * 0.5 - s - width < 3.4) width = road.w * 0.5 - s
      const off = road.d * 0.5 + (small ? 0.27 : 0.07) + r() * 0.22
      const depth = small ? 5.7 : 7 + r() * 4
      let fit
      for (let w = width; !fit && w >= 3.3; w -= 1.39) {
        const a = s + w / 2
        for (let d = depth; d >= 3.65; d -= 1.24) {
          const b = bounds(
            road.x + u * a + v * (off + d / 2),
            road.z + v * a - u * (off + d / 2),
            w - 0.045,
            d,
            angle,
          )
          if (legal(b)) {
            fit = b
            break
          }
        }
      }
      if (fit) {
        addLot(fit, small)
        s += fit.w + 0.045
      } else s += small ? 1.84 : 1.13
    }
  }
  const order = [...roads].sort((a, b) => b.d - a.d || b.w - a.w)
  for (const q of waterfront) row(q, 1, false)
  for (const road of order) for (const side of [1, -1]) row(road, side, false)
  for (const road of order) for (const side of [-1, 1]) row(road, side, true)
  // Populate deeper courts with mews and workshops. Select the bearing of
  // the nearest frontage, including short alleys that bend off a larger lane.
  for (let i = 0; i < 4000; i++) {
    const x = r() * 395 - 197,
      z = r() * 196 - 162
    if (z > shore(city, x) - 4 || !legal(bounds(x, z, 3.45, 3.45))) continue
    let best = Infinity,
      angle = 0
    for (const road of roads) {
      const dx = x - road.x,
        dz = z - road.z
      const a = max(0, abs(road.u * dx + road.v * dz) - road.w / 2),
        b = dx * road.v - dz * road.u
      const distance = a * a + b * b
      if (distance < best) {
        angle = road.angle + (b > 0 ? 0 : Math.PI)
        best = distance
      }
    }
    const wild = best > 430
    const b = bounds(
      x,
      z,
      4.45 + r() * 4.1,
      5.1 + r() * 3.62,
      angle + (r() - 0.5) * (wild ? 0.34 : 0.09),
    )
    if (legal(b)) addLot(b, best < 105 && r() < 0.56)
    else if (trees.length < (l ? 76 : 31) && r() < 0.15 && legal(bounds(x, z, 3.8, 3.8))) {
      trees.push([x, z, 1.7 + r() * 1.21])
      blocked.add(bounds(x, z, 3.8, 3.8))
    }
  }
  // The skyline continues beyond the flight limits.
  for (let j = 0; j < 2000; j++) {
    const x = r() * 536 - 268,
      z = r() * 257 - 224
    if ((abs(x) < 193 && z > -160) || z > shore(city, x) - 8) continue
    if (!l && x < -199 && abs(z + 64) < 22) continue
    const b = bounds(x, z, 8 + r() * 9, 8 + r() * 7, (r() - 0.5) * 0.61)
    if (legal(b)) addLot(b, false, true)
  }
  return (cached[city] = { ...plan, lots, streets: roads, waterfront, trees, reserved })
}
