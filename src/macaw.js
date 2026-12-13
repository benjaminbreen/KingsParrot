import * as THREE from 'three'

// Each vane carries its colour and two bytes for the distance along
// and away from the shaft. A whole wing takes one draw.
const { sin, cos, PI, sqrt, abs, pow, max, min } = Math
const TAU = PI * 2
const mix = (a, b, f) => a + (b - a) * f
const clamp = (x) => min(1, max(0, x))
const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x))
const rgb = new Map()
function color(hex) {
  if (typeof hex !== 'number') return hex
  if (!rgb.has(hex)) rgb.set(hex, new THREE.Color(hex))
  return rgb.get(hex)
}
function tint(c, v) {
  return color(c).clone().multiplyScalar(v)
}
function blend(a, b, f) {
  return color(a).clone().lerp(color(b), clamp(f))
}

function paint() {
  const positions = [],
    colors = [],
    vanes = [],
    faces = []
  function patch(w, h, sample) {
    const start = positions.length / 3
    for (let j = 0; j <= h; j++) {
      for (let i = 0; i <= w; i++) {
        const [x, y, z, col, tip = 0, edge = 0] = sample(i / w, j / h)
        positions.push(x, y, z)
        vanes.push(Math.round(tip * 255), Math.round(edge * 255))
        const { r, g, b } = color(col)
        colors.push(r, g, b)
        if (!i || !j) continue
        const p = start + j * (w + 1) + i
        faces.push(p - w - 2, p - w - 1, p, p, p - 1, p - w - 2)
      }
    }
  }
  function oval(x, y, z, a, b, c, col, seg = 12, roll = 0, yaw = 0) {
    patch(seg, Math.ceil(seg * 0.6), (u, v) => {
      const angle = TAU * u,
        lat = PI * (v - 0.5)
      const i = sin(angle) * cos(lat),
        j = sin(lat),
        k = cos(angle) * cos(lat)
      const px = a * i * cos(roll) - b * j * sin(roll),
        py = b * j * cos(roll) + a * i * sin(roll)
      return [
        x + px * cos(yaw) + c * k * sin(yaw),
        y + py,
        z + c * k * cos(yaw) - px * sin(yaw),
        typeof col === 'function' ? col(i, j, k) : col,
      ]
    })
  }
  function geometry(poses) {
    const geom = new THREE.BufferGeometry()
    geom.setIndex(faces)
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geom.setAttribute('uv', new THREE.Uint8BufferAttribute(vanes, 2, true))
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geom.computeVertexNormals()
    if (poses) {
      const m = geom.morphAttributes
      m.position = []
      m.normal = []
      for (const pose of poses) {
        const coords = new Float32Array(positions.length)
        for (let n = 0; n < coords.length; n += 3) {
          const p = pose(positions[n], positions[n + 1], positions[n + 2])
          coords[n] = p[0]
          coords[n + 1] = p[1]
          coords[n + 2] = p[2]
        }
        const target = new THREE.BufferGeometry()
        target.setIndex(geom.index)
        target.setAttribute('position', new THREE.BufferAttribute(coords, 3))
        target.computeVertexNormals()
        m.position.push(target.attributes.position)
        m.normal.push(target.attributes.normal)
      }
    }
    return geom
  }
  return { patch, oval, geometry }
}

const red = [0x580a22, 0xf21529, 0xff5827]
const yellow = [0x9e2004, 0xffae04, 0xffef49]
const blue = [0x110b42, 0x132bb6, 0x2996fd]
const azure = [0x090f5b, 0x005cce, 0x0bd5ec]
const ruby = [0x570134, 0xc30133, 0xff3420]

// Cross section: elliptical camber, dark web, pale central shaft, narrow rim.
function feather(sheet, ground, ax, az, bx, bz, radius, height, palette, bend = 0, n = 11, sheen = 1) {
  const dx = bx - ax,
    dz = bz - az,
    l = Math.hypot(dx, dz)
  const detail = n >= 12,
    flight = ground === airfoil,
    cool = palette === azure || palette === blue,
    variation = sin(123.74 * ax + 73.31 * bz + 4.2 * bx),
    scale = 1 + 0.025 * variation
  const profile = detail ? [-1, -0.83, -0.35, 0, 0.31, 0.85, 1] : [-1, -0.7, 0, 0.76, 1]
  sheet.patch(n, profile.length - 1, (u, t) => {
    const v = profile[Math.round(t * (profile.length - 1))]
    // The outer web narrows where the long quills separate at the tip.
    const q = 1 - (1 - u) ** (detail ? 1.24 : 1.45)
    const wave = sin(PI * q),
      taper = ease((q - 0.6) / 0.4)
    const r = radius * pow(max(0, sin((0.1 + 0.9 * q) * PI)), detail ? 0.41 : 0.29)
    const width = flight && detail ? 1 - 0.18 * v - 0.15 * taper * v : 1
    const lateral = (v * r * width + bend * wave + variation * r * wave * 0.07) / l
    const along = q * scale - 0.31 * (r / l) * v * v * taper
    const x = ax + dx * along + dz * lateral,
      z = az + dz * along - dx * lateral
    const arc = (1 - v * v) * r * (detail ? 0.21 : 0.27) + (v === 0 ? r * 0.024 : 0)
    const twist = flight ? v : v * Math.sign(bx)
    const base = height + arc + 0.015 * l * wave - 0.145 * r * twist + variation * 0.003 * q
    const y = ground(x, z) + base * (flight ? 0.18 + 0.82 * ease((z - leading(x) + 0.018) / 0.115) : 1)
    const shaftSide = v < 0 ? 0.13 : 0
    const hue = blend(palette[0], palette[1], ease((q - 0.12) / 0.7))
    const shade = blend(hue, palette[2], taper * (cool ? 0.7 : 0.42) + shaftSide)
    if (palette === yellow) {
      // Each yellow covert ends in a slightly different length of green.
      const band = 0.723 + variation * 0.052 - 0.03 * v
      shade.lerp(color(0x28b64a), ease((q - band) * 9))
      shade.lerp(color(0x008a87), ease((q - band - 0.095) * 9))
    }
    if (cool && detail) shade.lerp(color(0x0d1248), ease((q - 0.915) * 11) * 0.69)
    const tinting = abs(v) === 1 ? 0.27 : v === 0 ? 1.12 : v > 0 ? 0.61 : 1.04
    const dye = tint(shade, tinting * sheen * (1 + 0.09 * variation + 0.04 * cos(32 * q + x * 13)))
    // A warm accent runs along the short feathers at the shoulder.
    if (palette === red && flight) {
      const crest = ease((0.18 - (z - leading(x))) * 10)
      const glint = crest * (0.27 + 0.73 * sin(x * 4.1) ** 2) * (1 - 0.56 * abs(v))
      dye.g += 0.33 * glint
      dye.b += 0.055 * glint
      dye.r += 0.54 * glint
    }
    return [x, y, z, dye, q, abs(v)]
  })
}

function leading(x) {
  return -0.215 - 0.108 * sin(2.87 * (x - 0.08))
}
function airfoil(x, z) {
  const distal = ease((x - 0.96) / 0.83)
  return (
    0.068 + 0.082 * sin(2.34 * x) - 0.038 * x - 0.135 * (z - leading(x)) + distal * (0.107 - 0.116 * z)
  )
}
function wingGeometry() {
  const w = paint()
  // The rounded leading edge is continuous, including its underside.
  w.patch(30, 16, (u, v) => {
    const x = 0.046 + 1.19 * u
    const a = TAU * v,
      r = (0.169 - 0.032 * u) * sqrt(1 - pow(u, 7))
    const z = leading(x) + r * (1 + cos(a)) - 0.029 + 0.112 * pow(u, 8)
    const y = airfoil(x, z) + r * ((0.423 - 0.154 * u) * sin(a) + 0.083)
    const leadingEdge = blend(0x91032a, 0xff3816, 0.45 + 0.46 * sin(a) - 0.28 * cos(a))
    return [x, y, z, blend(leadingEdge, 0xff7026, 0.53 * ease((sin(a) - 0.71) * 3.5))]
  })
  // The innermost quills rest against the flank as the wings rise.
  for (let j = 0; j < 3; j++) {
    feather(
      w,
      airfoil,
      0.059,
      -0.097,
      0.108 + j * 0.047,
      0.383 - 0.014 * j,
      0.074,
      0.023,
      blue,
      -0.004,
      12,
      0.71,
    )
  }
  // Ten secondaries and a fan of ten long primaries.
  for (let j = 0; j < 10; j++) {
    const f = j / 9
    feather(
      w,
      airfoil,
      0.072 + f * 0.6,
      -0.102 - f * 0.09,
      0.225 + 0.685 * f,
      0.308 + 0.084 * f + 0.057 * sin(f * PI),
      0.069 - 0.003 * f,
      0.006,
      j % 3 === 1 ? azure : blue,
      -0.028,
      13,
      0.89 + 0.11 * sin(j * 8),
    )
  }
  const tips = [
    [1.001, 0.397],
    [1.11, 0.41],
    [1.213, 0.414],
    [1.33, 0.403],
    [1.46, 0.386],
    [1.604, 0.319],
    [1.696, 0.25],
    [1.74, 0.147],
    [1.714, 0.064],
    [1.588, -0.049],
  ]
  tips.forEach(([x, z], j) => {
    const f = j / 9
    feather(
      w,
      airfoil,
      0.682 + f * 0.201,
      -0.181 - 0.102 * f,
      x,
      z,
      0.083 - 0.022 * f,
      0.007 + 0.002 * j,
      j === 0 || j === 9 ? azure : blue,
      -0.062 - 0.046 * f,
      16,
      1.05 - 0.27 * f,
    )
  })
  // Coverts fan from the wrist in a succession of shorter overlapping scales.
  for (let j = 0; j < 17; j++) {
    const u = j / 16,
      x = 0.086 + 0.824 * u,
      a = leading(x)
    const reach = 0.144 + 0.28 * pow(u, 2.35),
      f = ease((u - 0.62) / 0.44)
    const rear = 0.168 - 0.054 * sin(u * 6.1) - 0.29 * f + 0.017 * sin(j * 2.1)
    feather(
      w,
      airfoil,
      x,
      a + 0.062,
      x + reach,
      rear,
      0.071,
      0.048,
      yellow,
      -0.026,
      11,
      0.98 - 0.08 * sin(j * 57),
    )
  }
  for (let j = 0; j < 16; j++) {
    const u = j / 15,
      x = 0.063 + 0.875 * u,
      a = leading(x)
    const z = a + 0.239 + 0.045 * cos(6.2 * u) - 0.065 * pow(u, 6)
    feather(
      w,
      airfoil,
      x,
      a + 0.061,
      x + 0.118 + 0.091 * u * u,
      z,
      0.064,
      0.081 - 0.006 * u,
      red,
      -0.018,
      9,
    )
  }
  for (let j = 0; j < 14; j++) {
    const u = j / 13,
      x = 0.055 + 0.855 * u,
      a = leading(x)
    feather(
      w,
      airfoil,
      x,
      a + 0.056,
      x + 0.115 + 0.031 * u,
      a + 0.146 - 0.031 * u,
      0.058,
      0.104 - 0.018 * u,
      red,
      -0.021,
      8,
      0.97 + 0.09 * cos(j * 3),
    )
  }
  for (let j = 0; j < 6; j++) {
    const f = j / 5
    feather(
      w,
      airfoil,
      0.073 + 0.07 * f,
      -0.176,
      0.154 + 0.22 * f,
      0.224 - 0.185 * f,
      0.055,
      0.111 - 0.01 * f,
      red,
      -0.023,
      9,
    )
  }
  // Flex at the wrist on upstroke and downstroke, then sweep or tuck.
  function flex(angle, sweep) {
    return (x, y, z) => {
      const h = ease((x - 0.41) / 0.88),
        a = angle * h,
        span = x - 0.715
      // On recovery the wrist trails the elbow. Long primaries twist out
      // of the oncoming air, then close up together for the power stroke.
      const web = z - leading(x)
      const trailing = (web - 0.22) * h * angle
      const spread = ease((x - 1.04) / 0.65)
      const drift = spread * (z - 0.11) * (angle < 0 ? -0.17 : 0.23)
      return [
        x + (cos(a) - 1) * span - sin(a) * y,
        y * cos(a) + span * sin(a) + trailing * 0.43,
        z + sweep * h * span + drift,
      ]
    }
  }
  function dive(x, y, z) {
    const a = 0.64 * ease((x - 0.11) / 1.09)
    return [x * cos(a) - z * sin(a), y * 0.62 - 0.17 * x, z * cos(a) + x * sin(a)]
  }
  function folded(x, y, z) {
    const u = (x - 0.067) / 1.633,
      v = z - leading(x)
    const along = -0.264 + 0.975 * u + (0.285 - 0.13 * u) * v
    const high =
      -0.147 - 0.068 * u + (0.55 - 0.21 * u) * v + 0.062 * sin(PI * u) * (1 - u) + 0.026 * cos(PI * u)
    const radius = sqrt(max(0.065, 1 - pow((along - 0.04) / 0.57, 2) - pow(high / 0.35, 2)))
    const width = 0.204 * radius + 0.038 + (y - airfoil(x, z)) * 0.56 + 0.019 * sin(u * PI)
    return [width * (0.64 + 0.36 * ease((u + 0.022) / 0.112)), high, along]
  }
  return w.geometry([flex(-0.74, 0.32), flex(0.59, -0.086), dive, folded])
}

function tailGeometry() {
  const sheet = paint()
  const base = (x, z) => -0.018 * z - x * x * 1.37 - 0.053 * sin(z * PI)
  for (let i = 5; i >= 0; i--) {
    for (const s of [-1, 1]) {
      const width = 0.029 + 0.058 * i,
        reach = [1.08, 0.905, 0.764, 0.671, 0.558, 0.483][i]
      feather(
        sheet,
        base,
        0.018 * i * s,
        0,
        width * s,
        reach,
        i < 2 ? 0.065 : 0.059,
        0.012 * (5 - i),
        i === 0 ? red : i === 1 ? ruby : i === 2 ? blue : azure,
        -0.017 * s,
        15,
      )
    }
  }
  for (let j = -4; j <= 4; j++) {
    feather(
      sheet,
      base,
      j * 0.017,
      0.033,
      j * 0.045,
      0.215 + 0.055 * abs(j) - 0.031 * cos(j * 7.5),
      0.061,
      0.089,
      abs(j) < 2 ? ruby : azure,
      0.003 * j,
      10,
    )
  }
  for (let j = -4; j <= 4; j++) {
    feather(
      sheet,
      base,
      j * 0.012,
      -0.082,
      j * 0.041,
      0.271 - 0.034 * abs(j),
      0.052,
      0.112 - 0.002 * abs(j),
      abs(j) < 2 ? red : azure,
      0.002 * j,
      8,
    )
  }
  return sheet.geometry([
    (x, y, z) => [x * (1 - 0.79 * ease(z / 0.52)), y + 0.019 * sin(14 * x), z * (1 - 0.094 * ease(z))],
    (x, y, z) => [x, y + 0.14 * z * z, z - 0.01 * z * z],
  ])
}

function bodyGeometry() {
  const sheet = paint()
  sheet.oval(
    0,
    0,
    0.012,
    0.214,
    0.215,
    0.431,
    (x, y, z) => {
      return blend(0xa6062a, 0xfb381b, 0.54 + y * 0.29 - z * 0.39 + 0.042 * sin(59 * z + x * 5))
    },
    32,
  )
  // Overlapping arcs of red mantle feathers protect the back of the neck.
  for (let row = 0; row < 7; row++) {
    for (let j = -5; j <= 5; j++) {
      const az = -0.28 + row * 0.085,
        bz = az + 0.173 - 0.007 * abs(j) + 0.013 * sin(j * 17 + row * 2.48)
      const angle = 0.26 * (j + (row % 2 === 1 ? 0 : 0.48))
      sheet.patch(7, 4, (u, v) => {
        const a =
          angle * (1 - 0.118 * u) + 0.237 * (2 * v - 1) * pow(max(0, sin(PI * (0.08 + 0.92 * u))), 0.44)
        const z = mix(az, bz, u)
        const r =
          0.216 * sqrt(max(0.02, 1 - pow((z - 0.012) / 0.43, 2))) +
          0.0056 * (7 - row) +
          0.007 * sin(PI * v) +
          0.005 * sin(PI * u) -
          0.061 * ease((-z - 0.069) / 0.17) * ease(abs(a) / 1.08)
        const c = blend(
          row > 3 ? 0x660121 : 0x8d0928,
          row > 4 ? 0xe50b33 : 0xff3812,
          0.05 + 0.83 * u + 0.1 * sin(78 * j + row),
        )
        return [
          r * sin(a),
          r * cos(a),
          z,
          tint(c, (0.5 + 0.52 * sin(v * PI)) * (0.43 + 0.61 * cos(a))),
          u * 0.99,
          abs(2 * v - 1),
        ]
      })
    }
  }
  for (let row = 0; row < 5; row++) {
    for (let j = -5; j <= 5; j++) {
      sheet.patch(6, 4, (u, v) => {
        const az = -0.346 + row * 0.109,
          z = az + 0.184 * u
        const a = PI + 0.282 * (j + 0.5 * (row % 2)) + 0.215 * (v * 2 - 1) * pow(sin(PI * u), 0.47)
        const r =
          0.216 * sqrt(1 - ((z - 0.012) / 0.43) ** 2) +
          0.0025 * (5 - row) +
          0.005 * sin(PI * v) -
          0.023 * ease((-z - 0.12) / 0.13)
        const shade = blend(0xab0c28, 0xf9371b, 0.33 - 0.3 * z + 0.19 * sin(PI * v) + 0.35 * u)
        return [r * sin(a), r * cos(a), z, shade, u, abs(2 * v - 1)]
      })
    }
  }
  return sheet.geometry()
}

function headGeometry() {
  const h = paint(),
    a = 0.204,
    b = 0.201,
    c = 0.222
  h.oval(0, 0, 0, a, b, c, (x, y, z) => blend(0x990522, 0xfd2116, 0.45 + y * 0.51 - z * 0.39), 32)
  // White facial skin, tiny crimson feather tracks and an arched red brow.
  const face = (s, y, z, d = 0) => [
    s * (a * sqrt(max(0.001, 1 - (y / b) ** 2 - (z / c) ** 2)) + 0.005 + d),
    y,
    z,
  ]
  for (const s of [-1, 1]) {
    h.patch(32, 8, (u, v) => {
      const angle = TAU * u
      const y = -0.006 + 0.112 * v * sin(angle)
      const z = -0.061 + 0.144 * v * cos(angle) - y * 0.16
      return [...face(s, y, z), blend(0xffefd5, 0xcd9c84, 0.52 * pow(v, 5) - y)]
    })
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6 - j; i++) {
        h.patch(4, 2, (u, v) => {
          const t = (i + 0.87 * u) / (6 - j)
          const z = mix(-0.154 + 0.009 * j, 0.082 - 0.017 * j, t)
          const y =
            -0.016 - 0.024 * j + 0.047 * t - 0.045 * sin(t * PI) + 0.004 * sin(PI * u) * (v * 2 - 1)
          return [...face(s, y, z, 0.002), 0xb12822]
        })
      }
    }
    h.patch(16, 5, (u, v) => {
      const z = mix(-0.163, 0.055, u)
      const y = 0.085 - 0.052 * u + 0.033 * sin(PI * u) + 0.01 * sin(PI * u) * (2 * v - 1)
      return [...face(s, y, z, 0.003), blend(0x98162b, 0xfc571c, v)]
    })
  }
  // Short feathers follow the curve of the crown, down behind the ears.
  for (let row = 0; row < 4; row++) {
    const amount = row === 3 ? 9 : 5
    for (let j = -amount; j <= amount; j++) {
      const tilt = (j + 0.38 * (row % 2)) * 0.156
      const offset = 0.096 * sin(78.13 * j + 9.531 * row)
      h.patch(5, 4, (u, v) => {
        const spread = (2 * v - 1) * 0.142 * pow(sin(PI * u), 0.32)
        const angle = tilt + spread + offset * u * 0.38
        const pitch = -0.81 + row * 0.364 + (0.86 + offset) * u
        const f = 1 + 0.026 * sin(v * PI) + 0.018 * (4 - row) * u
        const r = f * cos(pitch)
        const dye = blend(0xb80623, 0xff3917, 0.68 + offset - row * 0.095 + u * 0.24)
        return [a * r * sin(angle), b * r * cos(angle), c * f * sin(pitch), dye, u, abs(2 * v - 1)]
      })
    }
  }
  // Cross-sections turn from vertical at the cere to horizontal at the hook.
  const stations = [
    [-0.132, 0.004, 0.105, 0.097, 0],
    [-0.171, 0.009, 0.121, 0.097, 0],
    [-0.212, 0.014, 0.105, 0.089, 0.14],
    [-0.262, 0.005, 0.082, 0.067, 0.43],
    [-0.305, -0.035, 0.054, 0.045, 0.95],
    [-0.318, -0.084, 0.032, 0.029, 1.52],
    [-0.306, -0.135, 0.013, 0.014, 1.87],
    [-0.29, -0.16, 0.001, 0.001, 2.2],
  ]
  const path = new THREE.CatmullRomCurve3(stations.map(([z, y, w]) => new THREE.Vector3(z, y, w)))
  h.patch(25, 22, (u, v) => {
    const p = path.getPoint(u),
      f = u * 7,
      i = min(6, Math.floor(f))
    const r = mix(stations[i][3], stations[i + 1][3], f - i)
    const tilt = mix(stations[i][4], stations[i + 1][4], f - i)
    const n = sin(v * TAU),
      side = cos(v * TAU)
    const horn = blend(0xbe885e, 0xffefbd, 0.56 + 0.55 * n + 0.07 * cos(63 * u))
    const c = blend(horn, 0x251826, max(ease((u - 0.75) / 0.13), ease((-n - 0.54) * 4) * (1 - 0.8 * u)))
    return [p.z * side, p.y + n * r * cos(tilt), p.x - r * n * sin(tilt), c]
  })
  for (const s of [-1, 1]) {
    h.oval(0.084 * s, 0.061, -0.202, 0.015, 0.009, 0.014, 0x966344, 12)
    h.oval(0.085 * s, 0.064, -0.206, 0.011, 0.008, 0.011, 0x482632, 10)
  }
  return h.geometry()
}

function eyeGeometry() {
  const e = paint()
  e.oval(0, 0, 0, 0.018, 0.046, 0.046, 0x872825, 16)
  e.oval(0.005, 0, 0, 0.021, 0.042, 0.042, 0x27172a, 16)
  e.oval(0.012, 0, 0, 0.018, 0.036, 0.036, (x, y, z) => blend(0xe18212, 0xffeda2, 0.65 - 0.64 * y), 20)
  e.oval(0.02, 0.001, -0.004, 0.015, 0.025, 0.025, 0x0a1424, 16)
  e.oval(0.032, 0.013, -0.014, 0.006, 0.008, 0.008, tint(0xfffbee, 2.2), 10)
  e.oval(0.033, -0.005, 0.008, 0.003, 0.003, 0.003, tint(0x94e2ff, 1.6), 8)
  return e.geometry()
}

function jawGeometry() {
  const j = paint()
  j.oval(
    0,
    -0.006,
    -0.024,
    0.101,
    0.064,
    0.106,
    (x, y, z) => blend(0x100f21, 0x49334b, 0.35 - 0.26 * y),
    22,
  )
  j.oval(0, 0.045, -0.054, 0.066, 0.018, 0.047, 0xbf3a53, 18)
  return j.geometry()
}

function feetGeometry() {
  const f = paint()
  for (const s of [-1, 1]) {
    const x = s * 0.083
    f.oval(x, 0.167, -0.022, 0.053, 0.112, 0.059, 0xc52229, 10)
    f.oval(x, 0.092, -0.004, 0.026, 0.078, 0.026, 0x665460, 8)
    for (let i = 0; i < 6; i++) {
      f.oval(x, 0.05 + i * 0.013, -0.005, 0.027, 0.009, 0.026, 0x766676, 7)
    }
    if (s === 1) {
      f.patch(16, 5, (u, v) => {
        const r = 0.031 + 0.005 * (abs(v - 0.5) > 0.35 ? 1 : 0)
        return [
          x + r * cos(TAU * u),
          0.072 + v * 0.037,
          -0.005 + r * sin(TAU * u),
          blend(0xc9720b, 0xffda62, 0.5 + 0.5 * cos(v * TAU)),
        ]
      })
    }
    for (const dir of [-1, 1]) {
      for (const side of [-1, 1]) {
        const spread = side * 0.045
        f.patch(9, 6, (u, v) => {
          const r = u < 0.68 ? 0.014 + 0.002 * cos(u * 34) : (0.013 * (1 - u)) / 0.32
          const y = 0.018 + 0.022 * sin(PI * u) - 0.023 * ease((u - 0.74) / 0.25)
          return [
            x + spread * u + r * cos(TAU * v),
            y + r * sin(TAU * v),
            0.102 * u * dir,
            u > 0.66 ? 0x1a1422 : 0x665968,
          ]
        })
      }
    }
  }
  return f.geometry()
}

// The thin edges pick up skylight. A softer reflection across the shafts
// keeps their colour visible in shade and as the bird banks at dusk.
function plumageLight(shader) {
  shader.vertexShader =
    'varying vec2 vane;\n' +
    shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
     vane = uv;`,
    )
  shader.fragmentShader =
    'varying vec2 vane;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 pigment = diffuseColor.rgb;
      float peak = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
      float feathers = smoothstep(.04, .29, vane.x);
      float tip = smoothstep(.78, 1., vane.x);
      float web = 1. - vane.y;
      float shaft = (1. - smoothstep(.011, .113, vane.y)) * feathers * (1. - .7 * tip);
      // Filaments grow diagonally from either side of the shaft. Fade out
      // both frequencies as they become too small for a screen pixel.
      float ridge = vane.x - .25 * (vane.y + .33 * web * web) * (1. - .65 * tip);
      float footprint = fwidth(ridge);
      float grain = sin(89. * ridge + 1.3 * sin(33. * ridge)) * (1.-smoothstep(.014,.042,footprint));
      float barb = sin(243. * ridge + sin(156. * ridge)) * (1.-smoothstep(.004,.014,footprint));
      float edge = smoothstep(.82, 1., vane.y) * feathers;
      float fibres = (.078 * grain + .126 * barb) * feathers;
      float rim = 1. - saturate(dot(normal, geometryViewDir));
      float top = smoothstep(-.14, .79, normal.y - .34 * normal.x);
      float blue = smoothstep(.06, .43, pigment.b - pigment.r);
      vec3 glint = mix(vec3(1.,.54,.204), vec3(.16,.76,1.), blue);
      vec3 light = mix(vec3(1.,.407,.118), vec3(.134,.59,1.), blue);
      float silk = max(0., dot(normal, vec3(-.368,.83,.418)));
      silk *= silk;
      silk *= silk;
      // Indigo in shadow, turquoise along the crest of a blue feather.
      float flash = smoothstep(.27, .96, silk + .12 * grain);
      outgoingLight += pigment * (.24 + .18 * silk) * (1. - .91 * saturate(peak));
      outgoingLight *= (.78 + .21 * top) * (1. + fibres - .26 * edge);
      outgoingLight += vec3(.01,.116,.13) * blue * flash * feathers * (.26 + .74 * web);
      outgoingLight += glint * (.117 * shaft + .042 * tip * tip * web + .021 * silk * silk);
      outgoingLight += light * (rim * rim * rim * rim) * top * (.142 + .33 * tip) * (1. + fibres);
      #include <opaque_fragment>
    `,
    )
}

export function createMacaw() {
  const root = new THREE.Group()
  root.name = 'Scarlet macaw'
  const plumage = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.63,
    side: THREE.DoubleSide,
  })
  plumage.onBeforeCompile = plumageLight
  const glass = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.22,
    side: THREE.DoubleSide,
  })
  function part(parent, name, geometry, x = 0, y = 0, z = 0, material = plumage) {
    const obj = new THREE.Mesh(geometry, material)
    obj.position.set(x, y, z)
    obj.name = name
    obj.castShadow = true
    parent.add(obj)
    return obj
  }
  const body = part(root, 'Mantle', bodyGeometry())
  const head = part(body, 'Head', headGeometry(), 0, 0.108, -0.347)
  const jaw = part(head, 'Mandible', jawGeometry(), 0, -0.078, -0.151)
  const wing = wingGeometry(),
    eye = eyeGeometry()
  const sides = [-1, 1].map((s) => {
    const w = part(body, 'Wing', wing)
    w.scale.x = s
    const e = part(head, 'Eye', eye, 0.174 * s, 0.032, -0.085, glass)
    e.scale.x = s
    e.rotation.y = s * 0.393
    return { s, w, e }
  })
  const tail = part(body, 'Tail', tailGeometry(), 0, -0.012, 0.27)
  const feet = part(root, 'Feet', feetGeometry())
  let settled = 0,
    cycle = 0,
    steering = 0,
    started = false
  function update(t, dt, { flap = 0, bank = 0, dive = 0, perch = 0, call = 0 } = {}) {
    const step = min(0.08, max(0, dt))
    settled = started ? mix(settled, clamp(+perch), 1 - Math.exp(-step * 10)) : clamp(+perch)
    started = true
    const p = ease(settled),
      flight = 1 - p
    const d = clamp(dive) * flight,
      stroke = clamp(flap) * (flight - d)
    cycle = (cycle + TAU * (2.25 + clamp(flap) * 0.62) * step) % TAU
    const lift = sin(cycle),
      follow = sin(cycle - 1.17)
    const beat = (lift + 0.08 * cos(cycle * 2)) * stroke
    const breathing = sin(3 * t) * 0.005
    const talk = clamp(call) * (0.59 + 0.41 * cos(32 * t))
    body.position.y = breathing - 0.031 * beat + 0.008 * talk + 0.045 * p
    body.rotation.x = 0.974 * p + 0.029 * beat + 0.023 * sin(2 * t) - 0.087 * d
    const glance = sin(t * 1.6 + 0.8) * ease(1.7 * cos(2 * t + 0.4))
    const look = ease(3.9 * (sin(t * 2.22) - 0.67))
    head.rotation.order = 'YXZ'
    head.rotation.x = -0.82 * p - 0.042 * beat + talk * 0.16 + 0.049 * sin(t * 3.5) - 0.113 * p * look
    head.rotation.y = 0.47 * p * glance - 0.29 * bank + 0.089 * sin(t * 1.38) + 0.178 * look * flight
    head.rotation.z = 0.11 * p * sin(t * 3.3) + 0.31 * bank + 0.143 * p * look
    head.position.y = 0.108 + 0.008 * sin(t * 4) + 0.016 * talk
    jaw.rotation.x = -0.05 - 0.63 * talk
    const blink = 1 - 0.97 * pow(max(0, cos(1.81 * t + 0.74 + 0.41 * sin(1.29 * t))), 190)
    for (const { s, w, e } of sides) {
      e.scale.y = blink
      const slip = sin(2.28 * t + s * 0.48) * 0.09 + sin(6.24 * t + s * 0.53) * 0.032
      const bend = 0.89 * (follow - lift) * stroke + (slip - 0.062 * s * bank) * (flight - d)
      const morph = w.morphTargetInfluences
      morph[0] = min(flight - d, max(0, -bend))
      morph[1] = min(flight - d, max(0, bend))
      morph[2] = d
      morph[3] = p
      w.rotation.order = 'ZXY'
      w.rotation.z =
        s * (0.094 * (flight - d) + 0.735 * beat + 0.47 * slip * (flight - d) + 0.13 * s * bank * flight)
      // The humerus pivots above the centre of the breast.
      w.position.x = s * 0.108 * max(0, sin(w.rotation.z * s))
      w.rotation.x = -0.152 * stroke * cos(cycle)
      w.rotation.y = s * (0.081 * stroke * cos(cycle) - 0.04 * (flight - d) + 0.035 * s * bank * flight)
    }
    steering = mix(steering, bank, 1 - Math.exp(-8 * step))
    tail.morphTargetInfluences[0] = clamp(
      0.54 + 0.36 * p + 0.46 * d - 0.41 * abs(steering) - 0.23 * stroke,
    )
    tail.morphTargetInfluences[1] = (0.35 + 0.34 * stroke * sin(cycle - 2.11)) * flight
    tail.rotation.x = 0.098 + 0.27 * p + 0.056 * sin(t * 3.7) + 0.074 * stroke * follow
    tail.rotation.y = 0.171 * steering + 0.048 * sin(t * 2.2)
    tail.rotation.z = -steering * 0.32
    feet.position.set(0, -0.193 - 0.147 * p, 0.244 * flight)
    feet.rotation.x = -1.03 * flight
    feet.scale.setScalar(0.78 + 0.22 * p)
  }
  return { root, update }
}
