import * as T from 'three'
import { createMacaw } from './macaw.js'
import { random, clamp } from './cases.js'
import { gilding } from './gilding.js'
import { mouser } from './cat.js'
import { prowl } from './prowl.js'
import { Mason, TAU } from './geometry.js'
const { sin, cos, PI, max, min, hypot } = Math

export function table(renderer, city, seed, level, friends, sound) {
  const scene = new T.Scene(),
    eye = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 100),
    r = random(seed)
  const wood = 0x522820,
    brass = 0xd29947,
    cream = 0xfff5cb
  scene.background = new T.Color(0x0b171b)
  const textures = []
  function paint(c) {
    const t = new T.CanvasTexture(c)
    textures.push(t)
    t.anisotropy = 4
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  function bloom() {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d'),
      r = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    r.addColorStop(0, 'white')
    r.addColorStop(0.33, '#ffffff80')
    r.addColorStop(1, '#ffffff00')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    return paint(c)
  }
  const halo = bloom()
  function joint(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group()
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const obj = new T.Mesh(
      geo,
      typeof mat === 'number' ? new T.MeshStandardMaterial({ color: mat, roughness: 0.65 }) : mat,
    )
    obj.position.set(x, y, z)
    parent.add(obj)
    obj.castShadow = obj.receiveShadow = !obj.material.transparent && !obj.material.isMeshBasicMaterial
    return obj
  }
  const flat = (parent, geo, mat, ...xyz) => {
    const m = mesh(parent, geo, mat, ...xyz)
    m.rotation.x = -PI / 2
    return m
  }
  function ring(parent, r, b, c, y, opacity = 1) {
    return flat(
      parent,
      new T.RingGeometry(r - b, r, 80),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity,
        depthWrite: false,
        side: T.DoubleSide,
      }),
      0,
      y,
      0,
    )
  }
  function disc(parent, x, z, y, scale, color, alpha, blend = T.NormalBlending) {
    return flat(
      parent,
      new T.PlaneGeometry(scale, scale),
      new T.MeshBasicMaterial({
        color,
        map: halo,
        opacity: alpha,
        transparent: true,
        depthWrite: false,
        blending: blend,
      }),
      x,
      y,
      z,
    )
  }
  const base = flat(
    scene,
    new T.PlaneGeometry(18, 10.5),
    new T.MeshStandardMaterial({ map: paint(gilding(city, level)), roughness: 0.74 }),
    0,
    0,
    0,
  )
  base.castShadow = false
  const M = new Mason()
  // Gilded mahogany edge, leather-bound volumes and an ink tray.
  M.box(0, -0.42, 0, 30, 0.408, 25, wood)
  for (let i = -22; i <= 22; i++) {
    let x = i * 0.72
    M.box(x, -0.116, 0, 0.709, 0.111, 22, r() < 0.5 ? 0x683628 : 0x582c22)
    for (let j = 0; j < 5; j++)
      M.box(x + r() * 0.67 - 0.34, -0.006, r() * 12 - 6, 0.013, 0.003, 2 + r() * 6, 0x441b19)
  }
  for (const k of [-1, 1]) {
    M.box(k * 9.02, -0.012, 0, 0.076, 0.052, 10.62, brass)
    M.box(0, -0.012, k * 5.26, 18.13, 0.052, 0.076, brass)
    for (let j = 0; j < 52; j++) M.shaft(k * 8.88, 0.003, j * 0.196 - 5, 0.035, 0.05, brass)
    for (let i = 0; i < 88; i++) M.shaft(i * 0.199 - 8.63, 0.003, k * 5.14, 0.035, 0.048, brass)
  }
  const candles = []
  function candle(x, z, h) {
    const gold = 0xb07337
    disc(scene, x, z, 0.031, 2.68, 0x240f16, 0.95)
    for (const [y, a, b, l] of [
      [0, 0.58, 0.57, 0.08],
      [0.08, 0.51, 0.24, 0.12],
      [0.2, 0.18, 0.11, h],
      [h + 0.18, 0.27, 0.37, 0.19],
      [h + 0.37, 0.38, 0.37, 0.04],
    ]) {
      M.shaft(x, y, z, a, l, gold, 18, b)
    }
    for (let i = 0; i < 5; i++) M.shaft(x, 0.21 + (i * h) / 5, z, 0.169, 0.067, brass, 14)
    M.shaft(x, h + 0.4, z, 0.208, 0.79, 0xffdaa2, 16, 0.19)
    for (let i = 0; i < 16; i++)
      M.shaft(
        x + sin((i * TAU) / 16) * 0.183,
        h + 0.69 + r() * 0.29,
        z + cos((i * TAU) / 16) * 0.183,
        0.025,
        0.24,
        cream,
        5,
        0.046,
      )
    const flame = mesh(
      scene,
      new T.SphereGeometry(1, 9, 9),
      new T.MeshBasicMaterial({ color: 0xfffaca }),
      x,
      h + 1.38,
      z,
    )
    const light = new T.PointLight(0xff892c, 31, 8.6, 1.8)
    light.position.copy(flame.position)
    scene.add(light)
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        transparent: true,
        opacity: 0.58,
        color: 0xff962c,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    glow.position.copy(light.position)
    glow.scale.setScalar(3.1)
    scene.add(glow)
    candles.push({ flame, glow, light })
  }
  candle(-8.47, -2.03, 0.67)
  candle(8.42, 2.97, 1.08)
  function book(x, y, z, a, color) {
    const b = new Mason()
    for (let k of [0, 0.35]) b.box(0, k, 0, 2.47, 0.075, 3.12, color)
    b.box(0, 0.073, 0, 2.35, 0.28, 2.98, 0xecd4a4)
    b.box(-1.18, 0, 0, 0.136, 0.39, 3.12, color)
    for (let i = -2; i <= 2; i++) b.box(-1.18, 0.001, i * 0.636, 0.182, 0.44, 0.068, brass)
    for (let k of [-1, 1])
      for (let d of [0.112, 0.18]) {
        b.box((1.26 - d) * k, 0.425, 0, 0.026, 0.008, 3.12 - 2 * d, brass)
        b.box(0, 0.425, (1.56 - d) * k, 2.49 - d * 2, 0.009, 0.026, brass)
      }
    for (let j = 0; j < 20; j++)
      b.shaft(0.514 * sin((j * PI) / 10), 0.426, 0.682 * cos((j * PI) / 10), 0.053, 0.016, brass, 4)
    const m = b.build(scene, [])
    m.rotation.y = a
    m.position.set(x, y, z)
  }
  book(9.48, 0.03, -3, -0.32, 0x222435)
  book(9.39, 0.46, -2.99, -0.5, 0x8e2f20)
  book(-9.5, 0.03, 3.96, 0.31, 0x193332)
  book(-9.45, 0.47, 4.2, 0.21, 0x782f24)
  for (let i = 0; i < 26; i++) {
    let x = r() * 18 - 9,
      z = (r() < 0.5 ? -1 : 1) * (5.31 + r() * 1.41)
    M.shaft(x, 0.003, z, 0.16, 0.069, brass, 17)
    M.shaft(x, 0.071, z, 0.125, 0.021, 0x89572a, 14)
  }
  M.build(scene, [])
  const sun = new T.DirectionalLight(0xffdeb4, 2.03)
  sun.position.set(-6.4, 11, -4.2)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { top: 9, bottom: -9, left: -12, right: 12, near: 0.1, far: 39 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.012
  sun.shadow.radius = 3
  scene.add(sun, new T.HemisphereLight(0xe7f4ff, 0xffc5b6, 1.37))
  const edge = new T.DirectionalLight(0xc0ecff, 1.3)
  edge.position.set(0, 2, -6)
  scene.add(edge)
  const bird = createMacaw()
  scene.add(bird.root)
  bird.root.scale.setScalar(0.79)
  const shadow = disc(scene, 0, 0, 0.024, 2.47, 0x0c0713, 0.71)
  const flare = new T.PointLight(0xffcc54, 4.9, 2.96)
  scene.add(flare)
  const bark = joint(scene),
    burst = joint(scene)
  for (let i = 0; i < 3; i++) ring(bark, 1 - i * 0.17, 0.021, 0xfff891, 0.075)
  let response = '',
    responseTime = 0,
    elapsed = 0,
    flap = 0,
    burstAge = 2,
    burstPos
  const specks = []
  for (let i = 0; i < 18; i++)
    specks.push(
      mesh(
        burst,
        new T.OctahedronGeometry(0.067 + (i % 3) * 0.015),
        new T.MeshBasicMaterial({ color: i % 2 ? 0xffb13b : 0xffef90 }),
      ),
    )
  function emit(name, p) {
    if (name === 'done') return
    if (name === 'caught' || name === 'grab' || name === 'coin' || name === 'bark') {
      burstAge = 0
      burstPos = p
      response = {
        bark: 'Woof!',
        grab:
          p.type === 'key'
            ? 'The seal comes next!'
            : g.goal === g.home
              ? 'Back to the blue ring!'
              : 'One more scrap!',
        coin: '+300',
        caught: 'A pawful of feathers!',
      }[name]
      responseTime = name === 'caught' ? 1.15 : 0.74
    }
    if (name === 'bark') bark.position.set(p.x, 0, p.z)
    sound.event(name)
  }
  const g = prowl(seed, level, friends, emit)
  const cats = g.cats.map((c, i) => {
    const cat = mouser(i === 1 || level === 1)
    scene.add(cat.root)
    const warn = joint(scene)
    const r = ring(warn, 1.38, 0.069, 0xff2215, 0.066)
    ring(warn, 1.32, 1.31, 0xff260b, 0.052, 0.32)
    const countdown = ring(warn, 1.39, 0.043, 0xffef8c, 0.07)
    const smudge = disc(scene, c.x, c.z, 0.012, 2.75, 0x080311, 0.97)
    return { cat, warn, r, countdown, smudge }
  })
  const glow = new T.MeshBasicMaterial({ color: 0xffe176 }),
    gold = new T.MeshStandardMaterial({
      color: 0xffb82f,
      emissive: 0x732900,
      metalness: 0.35,
      roughness: 0.29,
    })
  function sealed(obj) {
    const m = new Mason()
    m.box(0, 0, 0, 1.32, 0.062, 0.876, 0xfff6d5)
    m.box(0, 0.065, 0, 0.1, 0.029, 0.88, 0xb6301c)
    m.box(0, 0.065, 0, 1.32, 0.028, 0.087, 0xb6301c)
    for (let k of [-1, 1]) m.rod([0.65 * k, 0.069, -0.416], [0, 0.069, 0.108], 0.014, 0xac7650)
    m.shaft(0, 0.08, 0, 0.209, 0.089, 0xb70c0b, 15)
    m.shaft(0, 0.17, 0, 0.15, 0.022, 0xe23112, 15)
    m.shaft(0, 0.19, 0, 0.095, 0.021, 0xe9a240, 5)
    m.build(obj, [])
  }
  const loot = [...g.goods, ...g.money].map((p) => {
    const obj = joint(scene),
      coin = p.type === 'coin'
    const shine = disc(scene, p.x, p.z, 0.039, coin ? 1.84 : 3.51, 0xffa428, 0.7, T.AdditiveBlending)
    if (p.type === 'note') sealed(obj)
    if (p.type === 'key') {
      mesh(obj, new T.TorusGeometry(0.247, 0.099, 9, 20), gold, -0.47, 0, 0).rotation.x = PI / 2
      mesh(obj, new T.BoxGeometry(1, 0.146, 0.13), gold, 0.214, 0, 0)
      for (let i = 0; i < 2; i++)
        mesh(obj, new T.BoxGeometry(0.134, 0.14, 0.265), gold, 0.6 - i * 0.19, 0, 0.135)
    }
    if (coin) {
      mesh(obj, new T.CylinderGeometry(0.323, 0.323, 0.105, 25), gold)
      for (let k of [-1, 1]) {
        mesh(obj, new T.TorusGeometry(0.261, 0.023, 5, 24), glow, 0, k * 0.057, 0).rotation.x = PI / 2
        mesh(obj, new T.OctahedronGeometry(0.18), glow, 0, k * 0.027, 0).scale.set(0.69, 0.55, 1)
      }
    }
    const shade = disc(scene, p.x, p.z, 0.031, coin ? 1.09 : 1.98, 0x160c0b, 0.96)
    return { p, obj, shine, shade }
  })
  const carrying = joint(bird.root, 0.018, -0.04, -0.868)
  sealed(carrying)
  carrying.scale.setScalar(0.52)
  const exit = joint(scene, g.home.x, 0, g.home.z)
  disc(exit, 0, 0, 0.018, 3.4, 0x029ee9, 0.96, T.AdditiveBlending)
  ring(exit, 1.03, 0.081, 0x49ebff, 0.048)
  ring(exit, 1.13, 0.03, 0xe7ffff, 0.048)
  const guide = joint(scene)
  ring(guide, 1.076, 0.049, 0xffdf70, 0.072)
  ring(guide, 1.134, 0.016, 0xffeb9f, 0.073)
  for (let i = 0; i < 8; i++)
    mesh(
      guide,
      new T.OctahedronGeometry(0.087),
      glow,
      sin((i * PI) / 4) * 1.11,
      0.104,
      cos((i * PI) / 4) * 1.11,
    )
  const dest = ring(scene, 0.26, 0.043, cream, 0.076)
  const motes = new T.BufferGeometry().setFromPoints(
    Array.from({ length: 156 }, () => new T.Vector3(24 * r() - 12, 4 * r(), 14 * r() - 7)),
  )
  const dust = new T.Points(
    motes,
    new T.PointsMaterial({
      size: 0.043,
      color: 0xffd57e,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(dust)
  const angle = 1.01
  function fit() {
    const asp = innerWidth / innerHeight,
      h = max(11.9, 18.69 / asp),
      w = h * asp
    Object.assign(eye, { top: h / 2, bottom: -h / 2, left: -w / 2, right: w / 2 })
    eye.position.set(0, 24 * sin(angle), 24 * cos(angle))
    eye.lookAt(0, 0, 0)
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
  }
  fit()
  function label(node, p, y) {
    const v = new T.Vector3(p.x, y, p.z).project(eye)
    node.style.left = (v.x + 1) * 50 + '%'
    node.style.top = (1 - v.y) * 50 + '%'
  }
  function point(x, y) {
    g.move(((x / innerWidth) * 2 - 1) * eye.right, (((y / innerHeight) * 2 - 1) * eye.top) / sin(angle))
  }
  function update(dt, keys) {
    fit()
    const k = (a, b) => +(keys.has(a) || keys.has(b))
    g.step(
      dt,
      k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'),
      k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'),
    )
    elapsed += dt
    const t = elapsed,
      b = g.bird,
      v = hypot(b.vx, b.vz),
      fear = g.cry > g.recharge - 1.64
    bird.update(t, dt, {
      flap: clamp(v / 6 + 0.34, 0, 1),
      bank: 0,
      dive: 0,
      perch: 0,
      call: +(g.cry > g.recharge - 0.4),
    })
    if (v > 1 && t > flap) {
      sound.event('flap')
      flap = t + 0.36
    }
    bird.root.position.set(b.x, 0.93 + 0.079 * sin(5 * t), b.z)
    bird.root.rotation.set(-0.046, -b.yaw, g.reset ? g.reset * 6 : 0, 'YXZ')
    shadow.position.set(b.x, 0.028, b.z)
    carrying.visible = g.held > 0
    for (let i = 0; i < cats.length; i++) {
      const c = g.cats[i],
        { cat, warn, countdown, smudge } = cats[i]
      cat.pose(t, c, !g.started)
      smudge.position.set(c.x, 0.026, c.z)
      smudge.scale.setScalar(1 - c.jump * 0.36)
      warn.visible = c.state === 'stalk' || c.state === 'pounce'
      if (warn.visible) {
        warn.position.set(c.target.x, 0, c.target.z)
        countdown.scale.setScalar(c.state === 'pounce' ? 1 : clamp(1 - c.timer / 0.55, 0.1, 1))
      }
    }
    const p = g.goal
    guide.position.set(p.x, 0, p.z)
    guide.rotation.y = t * 0.96
    guide.scale.setScalar(0.99 + 0.07 * sin(t * 4))
    guide.visible = p !== g.home
    exit.scale.setScalar(1 + 0.044 * sin(t * 4))
    dest.visible = !!g.aim
    if (g.aim) dest.position.set(g.aim.x, 0.072, g.aim.z)
    flare.position.set(p.x, 1.57, p.z)
    flare.color.set(p === g.home ? 0x59feff : 0xffcf5c)
    flare.intensity = 6.7 + sin(t * 5) * 1.72
    const elapsedCry = g.recharge - g.cry
    bark.visible = elapsedCry < 0.51
    bark.scale.setScalar(0.41 + elapsedCry * 21)
    for (const k of bark.children) k.material.opacity = clamp(1 - elapsedCry * 2, 0.01, 1)
    for (const { p, obj, shine, shade } of loot) {
      shine.visible = shade.visible = obj.visible = !p.taken
      obj.position.set(p.x, 0.42 + 0.148 * sin(t * 3 + p.x), p.z)
      shade.position.set(p.x, 0.019, p.z)
      shine.position.set(p.x, 0.029, p.z)
      if (p.type === 'coin') obj.rotation.set(0.84, t * 2 + p.x, 0, 'YXZ')
      else obj.rotation.set(0.122 * sin(t * 4), p.type === 'key' ? 1.1 : 0.32 * cos(t * 1.66), 0.044)
    }
    for (const [i, { flame, glow, light }] of candles.entries()) {
      const f = sin(8 * t + i) * 0.06 + sin(t * 17) * 0.075
      flame.scale.set(0.089, 0.28 + f, 0.079)
      flame.rotation.z = f
      glow.material.opacity = 0.64 + f
      light.intensity = 36 + f * 30
    }
    dust.position.x = 0.78 * sin(t * 0.56)
    dust.position.z = 0.31 * cos(t * 0.83)
    burstAge += dt
    burst.visible = burstAge < 0.6
    if (burst.visible) {
      const q = burstAge / 0.6
      burst.position.set(burstPos.x, 0.56, burstPos.z)
      for (const [i, m] of specks.entries()) {
        m.position.set(cos(i * 2.4) * q * 1.53, sin(i * 0.63) * q + sin(q * PI), sin(i * 2.4) * q * 1.53)
        m.scale.setScalar(1 - q * q)
      }
    }
    const el = (id) => document.getElementById(id)
    responseTime -= dt
    const prompt = p === g.home ? 'Escape' : p.type === 'key' ? 'Key' : level === 1 ? 'Scrap' : 'Letter'
    el('aim').textContent = prompt
    label(el('aim'), p, 1.98)
    el('aim').hidden = g.reset > 0
    el('puff').hidden = responseTime <= 0
    el('puff').textContent = response
    label(el('puff'), b, 2.58)
    el('job').textContent =
      g.reset > 0
        ? 'Caught! Try another line.'
        : p === g.home
          ? 'Fly back to the blue ring'
          : p.type === 'key'
            ? 'Take the key, then the letter'
            : level === 1
              ? g.held
                ? 'Catch the other half'
                : 'Catch the two loose scraps'
              : 'Snatch the sealed letter'
    el('coins').textContent = '✦ ' + g.coins + ' / 3  ·  ' + g.time.toFixed(1) + ' s'
    el('bark').style.setProperty('--ready', 100 * (1 - g.cry / g.recharge) + '%')
    el('bark').disabled = g.cry > 0.01
    el('barkName').textContent =
      g.cry > 0 ? (fear ? 'Run!' : 'Bark in ' + g.cry.toFixed(1) + ' s') : 'Bark like a dog'
    renderer.render(scene, eye)
  }
  function dispose() {
    scene.traverse((obj) => {
      obj.geometry?.dispose()
      obj.material?.dispose()
      obj.shadow?.dispose()
    })
    textures.forEach((t) => t.dispose())
  }
  return { g, point, update, dispose }
}
