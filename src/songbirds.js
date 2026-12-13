import * as T from 'three'

const { sin, cos, PI, atan2, exp, max, min, abs } = Math
const tau = PI * 2,
  V = (...p) => new T.Vector3(...p)
const gilt = 0xffca58,
  bronze = 0xb47323,
  gold = 0xffeaa2,
  blue = 0x17526a,
  red = 0xb12d12
const dyes = new Map()
function dye(hex) {
  if (!dyes.has(hex)) dyes.set(hex, new T.Color(hex))
  return dyes.get(hex)
}

// The three birds each occupy one mesh. Only the wing and tail vertices
// change between poses, so no individual feathers need a draw call.
function model() {
  const xyz = [],
    col = [],
    index = [],
    joint = []
  function sheet(w, h, tag, point) {
    const start = xyz.length / 3
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        const [x, y, z, c, b = 1] = point(i / w, j / h)
        const rgb = dye(c)
        xyz.push(x, y, z)
        col.push(rgb.r * b, rgb.g * b, rgb.b * b)
        joint.push(tag)
        if (i && j) {
          const a = start + j * (w + 1) + i
          index.push(a - w - 2, a - w - 1, a, a, a - 1, a - w - 2)
        }
      }
  }
  function oval(x, y, z, w, h, d, color, k = 10, tag = 0) {
    sheet(k, Math.ceil(k * 0.6), tag, (u, v) => {
      const lat = (v - 0.5) * PI,
        a = u * tau
      return [
        x + w * sin(a) * cos(lat),
        y + h * sin(lat),
        z + d * cos(a) * cos(lat),
        color,
        0.73 + 0.41 * v,
      ]
    })
  }
  function rod(p, q, r, color, k = 5, end = r) {
    const a = V(...p),
      b = V(...q),
      axis = b.clone().sub(a).normalize()
    const n = V()
      .crossVectors(axis, abs(axis.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0))
      .normalize()
    const m = V().crossVectors(n, axis)
    sheet(k, 1, 0, (u, v) => {
      const r0 = v ? end : r
      const p = (v ? b : a)
        .clone()
        .addScaledVector(n, cos(tau * u) * r0)
        .addScaledVector(m, sin(tau * u) * r0)
      return [p.x, p.y, p.z, color, 0.82 + 0.24 * sin(tau * u)]
    })
  }
  function geometry(poses) {
    const g = new T.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.computeVertexNormals()
    if (poses) {
      g.morphAttributes.position = []
      g.morphAttributes.normal = []
      for (const fn of poses) {
        const target = new T.BufferGeometry(),
          points = new Float32Array(xyz.length)
        for (let i = 0; i < xyz.length; i += 3)
          points.set(fn(xyz[i], xyz[i + 1], xyz[i + 2], joint[i / 3]), i)
        target.setIndex(g.index)
        target.setAttribute('position', new T.BufferAttribute(points, 3))
        target.computeVertexNormals()
        g.morphAttributes.position.push(target.attributes.position)
        g.morphAttributes.normal.push(target.attributes.normal)
      }
    }
    return g
  }
  return { oval, sheet, rod, geometry }
}

export function plumage(i) {
  const b = model()
  const [body, chest, crown, shoulder, wing, edge, beak] = [
    [0xffc000, 0xffe971, 0xffcd0b, 0xe39112, 0x9d4f16, 0xffe760, 0xd17134],
    [0x67c32e, 0xbcf765, 0x88d131, 0x24a940, 0x096777, 0x46e3ca, 0xe33026],
    [0x1987d8, 0xffa95d, 0x29bbff, 0x164ab1, 0x111d5b, 0xe9f8ff, 0x352330],
  ][i]
  b.oval(0, 0, 0, 0.118, 0.118, 0.215, body, 14)
  b.oval(0, -0.031, -0.064, 0.111, 0.111, 0.146, chest, 12)
  b.oval(0, 0.071, -0.145, 0.113, 0.117, 0.12, crown, 15, 3)
  for (const s of [-1, 1]) {
    if (i !== 0) b.oval(0.079 * s, 0.046, -0.179, 0.034, 0.055, 0.061, i === 1 ? 0x165451 : edge, 10, 3)
    b.oval(0.086 * s, 0.084, -0.203, 0.026, 0.028, 0.029, 0xffeabb, 9, 3)
    b.oval(0.095 * s, 0.084, -0.21, 0.024, 0.024, 0.025, 0x130d1b, 10, 3)
    b.oval(0.111 * s, 0.094, -0.219, 0.008, 0.008, 0.008, 0xfafcff, 6, 3)
    b.rod([s * 0.036, -0.053, 0.007], [s * 0.036, -0.133, 0.044], 0.009, bronze)
    b.rod([s * 0.036, -0.13, 0.047], [s * 0.042, -0.14, -0.003], 0.009, bronze, 5, 0.002)
  }
  b.sheet(10, 6, 3, (u, v) => {
    const t = tau * u,
      scale = 1 - v
    return [
      0.055 * scale * sin(t),
      0.045 + 0.044 * scale * cos(t) - (i === 1 ? 0.044 : 0.008) * v * v,
      -0.233 - 0.088 * v,
      beak,
    ]
  })
  if (i === 1) b.oval(0, 0.048, -0.245, 0.049, 0.045, 0.055, beak, 10, 3)
  // The parakeet trails an especially long pair of blue central feathers.
  for (let k = -2; k <= 2; k++) {
    const len = (i === 1 ? 0.44 : 0.3) - abs(k) * 0.043
    b.sheet(7, 4, 2, (u, v) => {
      const w = 0.046 * Math.pow(max(0, sin(PI * u)), 0.49)
      return [
        0.037 * k * (u + 0.33) + (2 * v - 1) * w,
        -0.035 + 0.017 * sin(PI * v) - abs(k) * 0.008,
        0.076 + len * u,
        k === 0 ? body : abs(k) === 1 ? wing : edge,
        0.65 + 0.39 * u,
      ]
    })
  }
  for (const s of [-1, 1]) {
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 10; j++) {
        const f = j / 9,
          start = 0.041 + 0.256 * f,
          front = -0.098 - 0.052 * sin(f * PI)
        const x = 0.137 + 0.497 * f,
          z = 0.223 - 0.24 * f ** 3
        const l = [1, 0.67, 0.48][row]
        const dx = (x - start) * l,
          dz = (z - front) * l
        const angle = atan2(dx, dz)
        b.sheet(7, 4, 1, (u, v) => {
          const a = (v * 2 - 1) * 0.047 * max(0, sin(u * PI)) ** 0.41
          const h = 0.031 + 0.021 * row + 0.049 * sin(PI * f) - 0.05 * u + 0.009 * sin(PI * v)
          const color =
            row === 2
              ? body
              : row === 1
                ? u > 0.75
                  ? edge
                  : shoulder
                : u > 0.85 && j % 2 === 0
                  ? edge
                  : wing
          return [
            s * (start + dx * u + a * cos(angle)),
            h,
            front + dz * u - a * sin(angle),
            color,
            0.59 + 0.31 * u + 0.23 * sin(PI * v),
          ]
        })
      }
    // Filled shoulder underneath the small overlapping coverts.
    b.sheet(8, 4, 1, (u, v) => [
      s * (0.028 + 0.33 * u),
      0.044 + 0.028 * sin(PI * u),
      -0.1 - 0.044 * sin(PI * u) + 0.174 * v,
      shoulder,
    ])
  }
  const stroke = (a) => (x, y, z, k) => {
    if (k !== 1) return [x, y, z]
    const sign = Math.sign(x),
      r = abs(x) - 0.053,
      t = a * (0.78 + 0.41 * abs(x))
    return [sign * (0.053 + r * cos(t) - y * sin(t)), y * cos(t) + r * sin(t), z + 0.025 * a]
  }
  function tuck(x, y, z, tag) {
    if (tag === 1) {
      const f = abs(x) / 0.65
      const q = -0.13 + f * 0.34 + (z + 0.11) * 0.31
      return [Math.sign(x) * (0.107 + 0.55 * y - 0.043 * f), -0.037 + (z + 0.09) * 0.39 + 0.047 * f, q]
    }
    if (tag === 2) return [x * 0.61, y, z]
    if (tag === 3) {
      const v = y - 0.07,
        h = z + 0.15
      return [x, 0.079 + v * 0.89 + h * 0.45, -0.145 + h * 0.89 - v * 0.45]
    }
    return [x, y, z]
  }
  return b.geometry([stroke(1.05), stroke(-0.85), tuck])
}

function cageParts() {
  const base = model(),
    gate = model(),
    R = 1,
    arc = (tau * 3) / 20
  const at = (a, y, r = R) => [sin(a) * r, y, cos(a) * r]
  function rim(r, y, h, color, topRadius = r) {
    base.sheet(36, 1, 0, (u, v) => {
      const p = at(tau * u, y + (v - 0.5) * h, v ? topRadius : r)
      return [...p, color, 0.85 + 0.22 * sin(u * tau * 7)]
    })
  }
  function rail(r, h, size, color) {
    base.sheet(36, 6, 0, (u, v) => [
      ...at(tau * u, h + size * sin(tau * v), r + size * cos(tau * v)),
      color,
      0.79 + 0.22 * sin(v * tau),
    ])
  }
  base.rod([0, -4, 0], [0, -1, 0], 0.105, blue, 12, 0.084)
  for (const [y, r] of [
    [-3.92, 0.23],
    [-1.61, 0.14],
    [-1.39, 0.215],
    [-1.18, 0.285],
  ]) {
    base.oval(0, y, 0, r, 0.109, r, gilt, 10)
  }
  rim(0.001, -1.2, 0.33, bronze, 1.02)
  rim(1, -0.95, 0.2, blue)
  rim(1, -0.838, 0.035, gilt, 0.001)
  for (const [h, w] of [
    [-1.061, 0.066],
    [-0.844, 0.053],
    [0.396, 0.049],
    [0.491, 0.026],
  ])
    rail(1, h, w, gilt)
  rim(1, 0.448, 0.088, blue)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20
    if (i >= 3 && i <= 17) base.rod(at(a, -0.86), at(a, 0.42), 0.021, gilt, 6)
    for (const y of [0.441, -0.947]) {
      base.oval(...at(a, y, 1.015), 0.043, 0.036, 0.043, gold, 6)
    }
    for (let j = 0; j < 6; j++) {
      const rib = (t) => at(a, 0.49 + 0.88 * sin(PI * t * 0.5), cos(PI * t * 0.5))
      base.rod(rib(j / 6), rib((j + 1) / 6), 0.023, gilt, 5)
    }
  }
  rail(0.52, 1.24, 0.025, gilt)
  base.oval(0, 1.37, 0, 0.179, 0.103, 0.179, gilt)
  base.oval(0, 1.482, 0, 0.085, 0.082, 0.085, red)
  const ring = (a) => [0.173 * cos(a), 1.687 + 0.173 * sin(a), 0]
  for (let i = 0; i < 16; i++) base.rod(ring((i * tau) / 16), ring(((i + 1) * tau) / 16), 0.028, gilt)
  base.rod([-0.998, -0.168, 0], [0.998, -0.168, 0], 0.036, bronze, 8)
  const hinge = V(...at(-arc, 0)),
    point = (k, y) =>
      V(...at((k * arc) / 3, y))
        .sub(hinge)
        .toArray()
  for (let k = -3; k <= 3; k++) {
    gate.rod(point(k, -0.804), point(k, 0.344), abs(k) === 3 ? 0.036 : 0.018, gilt)
    if (k !== 3) for (const y of [-0.804, 0.344]) gate.rod(point(k, y), point(k + 1, y), 0.034, gilt)
  }
  gate.oval(...point(2, -0.21), 0.129, 0.142, 0.075, bronze)
  gate.oval(...point(2, -0.21), 0.097, 0.105, 0.089, red)
  const [x, y, z] = point(2, -0.21)
  gate.oval(x, y + 0.022, z + 0.091, 0.036, 0.036, 0.018, gold)
  gate.rod([x, y, z + 0.092], [x, y - 0.061, z + 0.092], 0.018, gold, 5, 0.027)
  return { frame: base.geometry(), door: gate.geometry(), hinge }
}

export function songbirds(scene, positions) {
  const { frame, door, hinge } = cageParts()
  const brass = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.36,
    metalness: 0.35,
  })
  const feathers = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.74,
  })
  const flock = positions.map((v, i) => {
    const bird = new T.Mesh(plumage(i), feathers)
    const cage = new T.Mesh(frame, brass),
      gate = new T.Mesh(door, brass)
    cage.add(gate)
    cage.position.copy(v)
    gate.position.copy(hinge)
    bird.position.copy(v)
    scene.add(cage, bird)
    return { bird, gate, cage, free: false, first: true, age: 0, offset: V(), yaw: 0 }
  })
  const goal = V(),
    right = V(),
    front = V()
  function update(t, dt, pos, yaw, rescued, perched, bank) {
    right.set(cos(yaw), 0, sin(yaw))
    front.set(sin(yaw), 0, -cos(yaw))
    for (const [i, s] of flock.entries()) {
      const { bird, cage, gate } = s,
        free = rescued.includes(i),
        phase = t + i * 2.12
      if (free && !s.free) s.age = s.first ? 4 : 0
      s.first = false
      s.free = free
      s.age = free ? s.age + dt : 0
      const wing = bird.morphTargetInfluences
      const fold = max(0, 1 - s.age * 4)
      const flutter = sin((5.16 + i * 0.47) * phase * tau) * (0.73 + 0.27 * sin(phase * 2)) * (1 - fold)
      wing[0] = max(0, flutter)
      wing[1] = max(0, -flutter)
      wing[2] = fold
      gate.rotation.y = -min(1, s.age * 4.8) * PI * 0.67
      if (!free) {
        const hop = max(0, sin(phase * 2.3) - 0.954) * 3.7
        bird.visible = true
        bird.position.copy(cage.position)
        bird.position.x += 0.24 * sin(phase * 1.7)
        bird.position.y += 0.006 + hop
        bird.rotation.set(
          0.5 + 0.065 * sin(phase * 4),
          PI + 0.7 * sin(phase * 2.4),
          0.06 * cos(phase * 3),
          'YXZ',
        )
        continue
      }
      if (perched) {
        s.offset.set(0, 0, 0)
        bird.visible = s.age < 1.22
        if (bird.visible) {
          const rise = max(0, (s.age - 0.38) / 0.84)
          bird.position.copy(cage.position)
          bird.position.z += 1.38 * min(1, max(0, s.age - 0.08) / 0.3)
          bird.position.x += 1.57 * sin(rise * PI * 0.91)
          bird.position.y += 3.8 * rise * rise
          bird.rotation.set(
            0.38 * fold + rise * 0.92,
            PI + 1.49 * sin(PI * rise),
            -0.34 * sin(t * 7),
            'YXZ',
          )
        } else {
          bird.position.copy(pos)
          bird.position.z += 5 + i
        }
        continue
      }
      bird.visible = true
      const dir = i === 1 ? 1 : -1
      const lateral = (2.48 + i * 0.22 + 0.33 * sin(phase * 1.6)) * dir
      const loft = 0.4 + 0.52 * i + 0.27 * sin(phase * 2.4) - 0.3 * dir * bank
      const lead = i === 2 ? 1.9 + 0.83 * sin(phase * 1.7) : -0.32 + 0.77 * sin(phase * 1.46)
      goal.copy(right).multiplyScalar(lateral).addScaledVector(front, lead)
      goal.y = loft
      if (!s.offset.lengthSq()) {
        s.offset.copy(goal)
        s.yaw = yaw
      }
      s.offset.lerp(goal, 1 - exp(-dt * (8 + i)))
      const angle = yaw + 0.16 * sin(phase * 1.21) - 0.22 * dir + 0.12 * bank
      s.yaw += atan2(sin(angle - s.yaw), cos(angle - s.yaw)) * (1 - exp(-dt * 6))
      bird.position.copy(pos).add(s.offset)
      bird.position.y += 0.037 * flutter
      if (s.age < 1.12) {
        const f = max(0, (s.age - 0.41) / 0.71),
          smooth = f * f * (3 - 2 * f)
        goal.copy(cage.position)
        goal.z += 1.86 * min(1, max(0, s.age - 0.09) * 3)
        bird.position.lerp(goal, 1 - smooth)
        bird.position.y += 0.93 * sin(f * PI)
        bird.rotation.set(
          0.41 * fold,
          PI + atan2(sin(-s.yaw - PI), cos(-s.yaw - PI)) * smooth,
          0.11 * sin(t * 9),
          'YXZ',
        )
      } else {
        bird.rotation.set(0.11 * sin(phase * 2.4), -s.yaw, -0.69 * bank + 0.23 * sin(phase * 2.5), 'YXZ')
      }
    }
  }
  return { update }
}
