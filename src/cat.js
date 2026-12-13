import * as T from 'three'
const { sin, cos } = Math
// Compound joints face local -Z. Ears swivel, the head dips before a jump,
// and the tail goes rigid when the bird barks.
export function mouser(orange) {
  const root = new T.Group(),
    torso = new T.Group(),
    head = new T.Group()
  root.add(torso)
  torso.add(head)
  const fur = orange ? 0xd57727 : 0x29253a,
    tip = orange ? 0x823016 : 0x131422,
    shirt = 0xffefcf
  const mats = new Map()
  const sphere = new T.SphereGeometry(1, 14, 11)
  function shape(g, c, x, y, z, w, h, d, geo = sphere) {
    if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.68 }))
    const m = new T.Mesh(geo, mats.get(c))
    g.add(m)
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    return m
  }
  shape(torso, fur, 0, 0.52, 0.17, 0.477, 0.494, 0.88)
  shape(torso, shirt, 0, 0.48, -0.36, 0.426, 0.42, 0.388)
  for (let i = 0; i < 4; i++) {
    const bend = shape(torso, tip, 0, 0.74, -0.2 + i * 0.23, 0.425, 0.31, 0.08)
    bend.scale.x *= 1 - Math.abs(i - 1.5) * 0.026
  }
  shape(torso, 0xb52a18, 0, 0.75, -0.44, 0.483, 0.451, 0.16)
  shape(torso, 0xe9ac3b, 0, 0.45, -0.772, 0.119, 0.137, 0.113)
  shape(head, fur, 0, 0, 0, 0.601, 0.527, 0.536)
  shape(head, shirt, 0, -0.128, -0.343, 0.439, 0.295, 0.255)
  shape(head, shirt, 0, 0.01, -0.479, 0.139, 0.271, 0.065)
  const eyes = [],
    ears = [],
    legs = [],
    tail = []
  const eyeMat = new T.MeshStandardMaterial({
    color: 0xffcc37,
    emissive: 0xffae00,
    emissiveIntensity: 1.28,
  })
  const whisker = new T.CylinderGeometry(0.008, 0.001, 1, 4)
  for (const lr of [-1, 1]) {
    const ear = new T.Group()
    ear.position.set(0.35 * lr, 0.25, 0)
    ear.rotation.z = -lr * 0.44
    ears.push(ear)
    head.add(ear)
    const triangle = new T.ConeGeometry(1, 1, 4)
    shape(ear, fur, 0, 0.19, 0, 0.286, 0.588, 0.2, triangle).rotation.y = 0.76
    shape(ear, 0xdb8677, 0, 0.216, -0.058, 0.197, 0.429, 0.133, triangle).rotation.y = 0.76
    const eye = new T.Group()
    eye.position.set(0.239 * lr, 0.087, -0.417)
    eye.rotation.set(0, -lr * 0.39, lr * 0.14)
    head.add(eye)
    eyes.push(eye)
    shape(eye, tip, 0, 0, 0, 0.194, 0.196, 0.105)
    shape(eye, 0xffcf4c, 0, 0, -0.042, 0.168, 0.15, 0.1).material = eyeMat
    shape(eye, 0x0d0b16, 0, 0.002, -0.117, 0.072, 0.14, 0.041)
    shape(eye, 0xffffff, -0.043, 0.055, -0.155, 0.038, 0.035, 0.014)
    shape(head, shirt, 0.117 * lr, -0.133, -0.501, 0.183, 0.136, 0.128)
    for (let j = -1; j <= 1; j++) {
      const m = shape(head, 0xffedd2, 0.5 * lr, -0.196 + j * 0.083, -0.494, 1, 0.605, 1, whisker)
      m.rotation.set(0.01, 0.24 * lr, 1.57 + 0.19 * lr * j)
    }
    for (let k of [-1, 1]) {
      const leg = new T.Group()
      legs.push(leg)
      torso.add(leg)
      leg.position.set(lr * 0.311, 0.57, k * 0.46 + 0.086)
      shape(leg, fur, 0, -0.222, 0, 0.159, 0.312, k === 1 ? 0.234 : 0.167)
      shape(leg, shirt, 0, -0.462, -0.062, 0.143, 0.132, 0.213)
    }
  }
  for (let i = -1; i <= 1; i++)
    shape(head, tip, 0.126 * i, 0.379, -0.269, 0.056, 0.102, 0.18).rotation.x = -0.61
  shape(head, 0xe58b7b, 0, -0.062, -0.61, 0.092, 0.071, 0.047)
  for (let i = 0; i < 13; i++)
    tail.push(shape(torso, i === 12 ? shirt : i % 4 === 0 ? tip : fur, 0, 0, 0, 0.124, 0.124, 0.145))
  return {
    root,
    pose(t, c, idle) {
      const g = c.state,
        run = (g === 'creep' && !idle) || g === 'flee',
        flee = g === 'flee',
        low = g === 'stalk',
        s = c.jump
      root.position.set(c.x, 0.035 + s * 1.3, c.z)
      root.rotation.y = -c.yaw
      const phase = t * (flee ? 21 : 13) + c.idx * 3
      torso.position.y = (run ? 0.045 * Math.abs(sin(phase)) : 0) + 0.019 * sin(3.6 * t)
      torso.scale.y = low ? 0.62 : g === 'rest' ? 0.75 : 1
      torso.scale.z = 1 + 0.19 * s
      head.rotation.x = (idle ? 0.66 : 0.399) + 0.069 * sin(t * 4)
      head.rotation.z = idle ? 0.21 * sin(t * 1.9) : 0
      head.rotation.y = idle ? 0.44 * sin(t * 1.21) : 0.02 * sin(t * 3)
      head.position.set(0, 0.99 + 0.023 * sin(phase), -0.607)
      eyeMat.color.set(flee ? 0x79faff : low ? 0xff4023 : 0xffd44d)
      eyeMat.emissive.set(flee ? 0x65cfff : low ? 0xff311c : 0xffac14)
      for (const eye of eyes) eye.scale.y = sin(t * 2.7) > 0.986 && !flee ? 0.1 : low ? 0.58 : 1
      for (const ear of ears) ear.rotation.x = flee ? 0.97 : sin(t * 3.6) * 0.19
      for (const [i, leg] of legs.entries())
        leg.rotation.x =
          (run ? sin(phase + (i % 3 ? 0 : Math.PI)) * 0.63 : 0) + (i % 2 ? -1 : 1) * s * 1.1
      for (let i = 0; i < tail.length; i++) {
        const v = i / 12
        tail[i].position.set(
          (flee ? 0.11 : 0.63) * sin(t * 3.5 + v * 1.86) * v,
          0.61 + v * v * (flee ? 1.45 : 0.89) + 0.081 * sin(v * 4 + t * 3),
          0.89 + (flee ? 0.46 : 0.82) * sin(v * 1.91),
        )
      }
    },
  }
}
