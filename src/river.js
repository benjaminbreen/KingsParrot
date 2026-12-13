import * as T from 'three'
import { random, clamp } from './cases.js'
import { Mason, TAU } from './geometry.js'
import { plumage } from './songbirds.js'

const { sin, cos, abs, max, min, hypot, exp } = Math
export { winCount } from './cases.js'

export function crown(parent) {
  const m = new Mason(),
    gold = 0xffb734
  m.shaft(0, 0.148, 0, 0.144, 0.042, gold, 24, 0.151)
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12
    const v = (a, r, y) => [r * sin(a), y, r * cos(a)]
    const tip = v(a, 0.164, i % 2 ? 0.229 : 0.252)
    m.face([v(a - Math.PI / 12, 0.151, 0.188), v(a + Math.PI / 12, 0.151, 0.188), tip], gold)
    m.rod(tip, v(a, 0.164, tip[1] + 0.016), 0.017, i % 2 ? 0xf33526 : 0xffdd68)
    if (!(i % 2)) m.rod(v(a, 0.148, 0.17), v(a, 0.158, 0.17), 0.015, 0x008dac)
  }
  const k = m.build(parent, [])
  k.children[0].material.emissive.set(0x552d00)
  k.rotation.z = 0.09
  return k
}

// The same wind plays back for each retry. Success depends on the player's line.
export function windCourse(seed, city) {
  const r = random(seed ^ 0x9166)
  const first = r() * TAU,
    second = r() * TAU
  const dir = city === 'lisbon' ? 1 : -1
  function path(d) {
    const amp = clamp(d / 39, 0, 1) * clamp((286 - d) / 44, 0, 1)
    const z = 75 + dir * amp * (sin(d * 0.048 + first) * 6.3 + cos(0.079 * d + second) * 1.16)
    const y = 3.58 + amp * (3.65 + sin(0.058 * d + second) * 3.5 + sin(0.024 * d) * 1.49)
    return { x: 156 - d, y: max(1.87, y), z }
  }
  const mail = Array.from({ length: 21 }, (_, i) => path(20 + 13.5 * i))
  const state = {
    mail,
    path,
    d: 0,
    vz: 0,
    vy: 0,
    got: 0,
    chain: 0,
    peak: 0,
    score: 0,
    next: 0,
    y: 3.58,
    z: 75,
    start: 2.4,
    result: 0,
    done: false,
    speed: 0,
    step(dt, a, b, aim) {
      if (this.done) return
      this.result -= dt
      if (this.start > 0) {
        this.start -= dt
        return
      }
      const k = 1 - exp(-dt * 10)
      const speed = (this.speed = 17.8 + this.d / 47 + min(3, this.chain * 0.3))
      this.d += dt * speed
      if (aim) {
        a = clamp((this.z - aim.z) * 0.37, -1, 1)
        b = clamp((aim.y - this.y) * 0.41, -1, 1)
      }
      this.vz += (-a * 13 - this.vz) * k
      this.vy += (b * 11.6 - this.vy) * k
      const radius = 3.35 + min(8.85, max(0, (282 - this.d) * 0.54))
      // The narrows funnel every bird under a central arch.
      this.y = clamp(this.y + this.vy * dt, 1.54, min(16, 4.61 + max(0, 282 - this.d) * 0.51))
      this.z = clamp(this.z + this.vz * dt, 75 - radius, 75 + radius)
      const p = mail[this.next]
      if (p && 156 - this.d <= p.x) {
        const h = hypot(this.z - p.z, this.y - p.y)
        this.next++
        this.result = 0.51
        this.hit = h < 3.46
        this.perfect = h < 1.38
        if (this.hit) {
          this.got++
          this.chain++
          this.peak = max(this.peak, this.chain)
          this.gain = (this.perfect ? 150 : 100) + min(100, (this.chain - 1) * 10)
          this.score += this.gain
        } else this.chain = 0
      }
      if (this.d >= 314) this.done = true
    },
  }
  return state
}

export function flyingPost(scene, ships) {
  const root = new T.Group()
  root.visible = false
  scene.add(root)
  const points = new T.BufferGeometry()
  const dots = Array.from({ length: 192 }, () => new T.Vector3())
  const flecks = new T.Points(
    points,
    new T.PointsMaterial({ color: 0xffdc69, transparent: true, size: 0.129, depthWrite: false }),
  )
  root.add(flecks)
  const B = new Mason()
  B.box(0, -0.538, 0, 0.095, 1.055, 1.64, 0xfffacf)
  B.box(0.054, -0.538, 0, 0.029, 1.065, 0.077, 0xd1121d)
  B.shaft(0, -0.041, 0, 0.096, 0.093, 0xffba36)
  B.rod([0.07, 0, 0], [0.154, 0, 0], 0.19, 0xce2318, 13)
  for (let k of [-1, 1]) B.rod([0.07, 0.5, k * 0.79], [0.07, 0, 0], 0.023, 0x87603d)
  const model = B.build(new T.Group(), [])
  model.children[0].material.emissive.set(0x694322)
  const letters = Array.from({ length: 21 }, () => {
    const p = model.clone()
    const ring = new T.Mesh(
      new T.TorusGeometry(1.63, 0.041, 4, 36),
      new T.MeshBasicMaterial({ color: 0xffe585 }),
    )
    ring.rotation.y = Math.PI / 2
    root.add(ring, p)
    return { p, ring }
  })
  const blue = new T.Mesh(
    plumage(2),
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  blue.scale.setScalar(2.2)
  root.add(blue)
  const wake = new Float32Array(32 * 3)
  const tail = new T.BufferGeometry()
  tail.setAttribute('position', new T.BufferAttribute(wake, 3))
  const sash = new T.Line(tail, new T.LineBasicMaterial({ color: 0x65eaff }))
  sash.frustumCulled = false
  root.add(sash)
  const moor = ships.map((s) => s.position.z)
  function begin(state) {
    root.visible = true
    // Make a clear channel for the sprint.
    ships[0].position.z = 102
    ships[1].position.z = 104
    ships[2].position.z = 112
    for (const [i, v] of dots.entries()) {
      const p = state.path(i * 1.54)
      v.set(p.x, p.y, p.z)
    }
    points.setFromPoints(dots)
    for (let i = 0; i < 32; i++) wake.set([138, 5, 75], i * 3)
  }
  function end() {
    root.visible = false
    for (const [i, s] of ships.entries()) s.position.z = moor[i]
  }
  function animate(state, t) {
    for (const [i, { p, ring }] of letters.entries()) {
      const a = state.mail[i]
      p.visible = ring.visible = i >= state.next && i < state.next + 7
      if (!p.visible) continue
      p.position.set(a.x, a.y + 0.14 * sin(t * 4 + i), a.z)
      p.rotation.set(0.16 * sin(t * 3 + i), 0.21 * sin(3 * t + i), 0.2 * cos(3 * t + i))
      ring.position.copy(p.position)
      ring.scale.setScalar(i === state.next ? 1.2 + 0.11 * sin(t * 8) : 0.77)
    }
    const q = state.path(state.d + 23)
    blue.position.set(q.x, q.y + 0.26 * sin(t * 5), q.z)
    blue.rotation.set(0, Math.PI / 2, sin((state.d + 9) * 0.048) * 0.31)
    blue.morphTargetInfluences[0] = max(0, sin(t * 19))
    blue.morphTargetInfluences[1] = max(0, -sin(t * 19))
    wake.copyWithin(3, 0, wake.length - 3)
    blue.position.toArray(wake, 0)
    tail.attributes.position.needsUpdate = true
    points.setDrawRange(max(0, Math.floor(state.d / 1.54)), 59)
    flecks.material.opacity = 0.71 + 0.23 * sin(t * 4)
  }
  return { begin, end, animate }
}
