import * as T from 'three'
import { windCourse, flyingPost, crown, winCount } from './river.js'
import { dressRooms } from './rooms.js'
import { table } from './table.js'
import { createMacaw } from './macaw.js'
import { makeCity } from './city.js'
import { songbirds } from './songbirds.js'
import { sky } from './air.js'
import { optics } from './optics.js'
import { nocturne } from './nocturne.js'
import { filament } from './filament.js'
import { surfaces } from './geometry.js'
import { clamp, random } from './cases.js'
import { frontier } from './frontier.js'
import { river } from './country.js'

const { sin, cos, atan2, hypot, exp } = Math
const delta = (a, b) => atan2(sin(b - a), cos(b - a))
const V = (...p) => new T.Vector3(...p)
const approach = (a, b, rate, dt) => a + (b - a) * (1 - exp(-rate * dt))
const inBox = (p, b) => hypot(p.x - b.x, p.z - b.z)
const forward = (yaw) => V(sin(yaw), 0, -cos(yaw))
let textures
export async function engine(canvas, city, f, s, sound) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.08, 700)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const lens = optics(renderer, city)
  textures ??= await surfaces()
  const weather = sky(scene, renderer, city, textures.clouds)
  const mistDensity = scene.fog.density
  const center = new T.Group()
  center.userData.evening = scene.userData.evening
  scene.add(center)
  const town = makeCity(center, city, f.sites, textures.maps)
  const world = frontier(scene, city, textures.maps)
  const floorAt = (x, z, y) =>
    Math.max(Math.abs(x) <= 287 && z >= -251 && z <= 188 ? town.height(x, z, y) : 0, world.height(x, z))
  const ceilingAt = (x, z, y) => {
    const h = town.ceiling(x, z, y)
    return h < 62 ? h : Math.max(86, world.ground(x, z) + 52)
  }
  const rooms = dressRooms(scene, city, f.sites)
  await town.ready
  weather.moor(town.ships)
  world.stream({ x: city === 'london' ? -163 : 124, z: 63 }, true)
  const cages = f.aeries.map(([x, z], i) => ({
    id: 7 + i,
    x,
    y:
      Math.max(
        ...Array.from({ length: 8 }, (_, j) =>
          town.height(x + (j % 2) * 2, z + Math.floor(j / 2) * 1.68),
        ),
      ) + 4,
    z,
    name: ['Canary', 'Parakeet', 'Blue finch'][i],
  }))
  const flock = songbirds(
    scene,
    cages.map(({ x, y, z }) => V(x, y, z)),
  )
  const bird = createMacaw()
  const rimLight = new T.PointLight(0xffdeab, 0, 7, 1.65)
  scene.add(rimLight)
  bird.root.traverse((o) => (o.castShadow = false))
  scene.add(bird.root)
  const circlet = crown(bird.root.getObjectByName('Head'))
  let post, stored, paper
  const key = new T.Group(),
    brass = new T.MeshStandardMaterial({ color: 0xffbf29, emissive: 0x662600, metalness: 0.25 })
  for (const [geo, x, y] of [
    [new T.TorusGeometry(0.11, 0.022, 6, 16), 0, 0],
    [new T.BoxGeometry(0.041, 0.32, 0.04), 0, -0.25],
    [new T.BoxGeometry(0.12, 0.06, 0.045), 0.05, -0.39],
    [new T.BoxGeometry(0.104, 0.04, 0.042), 0.05, -0.31],
  ]) {
    const m = new T.Mesh(geo, brass)
    m.position.set(x, y, 0)
    key.add(m)
  }
  key.position.set(0.03, -0.01, -0.605)
  bird.root.add(key)
  const glint = new T.MeshBasicMaterial({ color: 0xfff1a6 }),
    border = new T.MeshBasicMaterial({ color: 0xda5924 })
  const gems = [],
    r = random(s.seed ^ 1214)
  const places = [
    [-72, 37],
    city === 'london' ? [-27, 30] : [14, 19],
    [61, 32],
    [107, -48],
    [-134, -89],
    [-35, -59],
    [18, 73],
    [87, -120],
  ]
  for (let [i, [x, z]] of places.entries()) {
    x += r() * 7 - 3
    z += r() * 5 - 2
    const y = town.height(x, z) + 6 + r() * 2
    const g = new T.Group()
    const k = new T.Mesh(new T.OctahedronGeometry(0.74), brass)
    k.scale.y = 1.6
    g.add(k)
    const aura = new T.Mesh(new T.TorusGeometry(1.49, 0.064, 6, 32), glint)
    g.add(aura)
    g.position.set(x, y, z)
    scene.add(g)
    gems.push({ g, y, i })
  }
  const rings = f.route.map((p, i) => {
    const g = new T.Group()
    for (const [size, w, mat] of [
      [6, 0.185, glint],
      [6.27, 0.096, border],
      [5.69, 0.042, glint],
    ]) {
      const m = new T.Mesh(new T.TorusGeometry(size, w, 6, 60), mat)
      g.add(m)
    }
    for (let j = 0; j < 12; j++) {
      const k = new T.Mesh(new T.OctahedronGeometry(0.33), brass)
      k.position.set(6 * sin(j * 0.5236), 6 * cos(j * 0.5236), 0)
      g.add(k)
    }
    g.position.set(...p)
    scene.add(g)
    return g
  })
  const featherGeo = new T.BufferGeometry(),
    trailGeo = new T.BufferGeometry()
  const particles = new Float32Array(110 * 3),
    wakes = new Float32Array(2 * 22 * 3)
  featherGeo.setAttribute('position', new T.BufferAttribute(particles, 3))
  trailGeo.setAttribute('position', new T.BufferAttribute(wakes, 3))
  const drop = document.createElement('canvas')
  drop.width = drop.height = 64
  const ctx = drop.getContext('2d')
  const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  halo.addColorStop(0, 'white')
  halo.addColorStop(0.21, '#ffffffa3')
  halo.addColorStop(1, '#ffffff00')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = 'white'
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      r = i % 2 ? 4 : 32
    ctx.lineTo(32 + r * cos(a), 32 + r * sin(a))
  }
  ctx.fill()
  const twinkle = new T.CanvasTexture(drop)
  let gold
  const sparks = new T.Points(
    featherGeo,
    new T.PointsMaterial({
      size: 0.207,
      map: twinkle,
      blending: T.AdditiveBlending,
      color: 0xffce51,
      transparent: true,
      depthWrite: false,
    }),
  )
  const trails = new T.LineSegments(
    trailGeo,
    new T.LineBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.6 }),
  )
  for (const m of [sparks, trails]) {
    m.frustumCulled = false
    scene.add(m)
  }
  const pulse = new T.Mesh(
    new T.RingGeometry(0.968, 1, 70),
    new T.MeshBasicMaterial({
      color: 0xffedab,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  scene.add(pulse)
  const mark = new T.Mesh(new T.RingGeometry(1.05, 1.12, 54), glint)
  mark.rotation.x = -Math.PI / 2
  scene.add(mark)
  const keeps = []
  for (let i = 0; i < 8; i++) {
    const gem = new T.Mesh(
      i % 2 ? new T.DodecahedronGeometry(0.25) : new T.TorusGeometry(0.21, 0.064, 5, 12),
      i % 3 ? brass : glint,
    )
    const nest = f.sites[6]
    gem.position.set(nest.x + cos(i * 0.8) * 1.11, nest.y + 0.34, nest.z + sin(i * 0.8) * 1.13)
    scene.add(gem)
    keeps.push(gem)
  }
  const keys = new Set(),
    pos = V(0, 35, 95)
  let yaw = 0,
    lowRun = 0,
    mouseRoll = 0,
    camYaw = 0,
    speed = 0,
    bank = 0,
    up = 0,
    boost = 0,
    blast = 0,
    call = 0,
    cooldown = 0,
    flash = 0,
    where = null,
    time = 0,
    nextFlap = 0,
    remembered = false
  let quality = 1,
    lastW,
    lastH
  const burst = (p) => {
    flash = 0.85
    sparks.position.copy(p)
    for (let j = 0; j < particles.length; j++) particles[j] = Math.random() * 2 - 1
    featherGeo.attributes.position.needsUpdate = true
  }
  function resize() {
    lastW = innerWidth
    lastH = innerHeight
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, quality * 1.2, Math.sqrt(2850000 / (lastW * lastH))),
    )
    renderer.setSize(lastW, lastH, false)
    camera.aspect = lastW / lastH
    camera.updateProjectionMatrix()
  }
  resize()
  let lastDraw = { calls: 0, triangles: 0 }
  const e = {
    keys,
    world,
    cruise: false,
    place(x, y, z, a) {
      pos.set(x, y, z)
      yaw = camYaw = a
      bank = up = speed = boost = blast = cooldown = 0
      lowRun = mouseRoll = 0
      e.stick = e.lift = 0
      remembered = e.auto = e.cruise = e.drive = false
      keys.clear()
    },
    instruments() {
      return {
        floor: floorAt(pos.x, pos.z, pos.y),
        ...world.stats(pos),
        ...lastDraw,
        ...renderer.info.memory,
      }
    },
    light: null,
    night: false,
    get hunt() {
      return paper?.game
    },
    get frame() {
      return paper?.frame
    },
    moths(level, play = false) {
      paper ??= nocturne(scene, city, s.seed)
      e.night = true
      if (play) paper.start(level)
      else paper.preview(level)
    },
    wake() {
      paper?.clear()
      e.night = false
      bird.root.scale.setScalar(1)
    },
    heist(level) {
      return table(renderer, city, s.seed, level, s.rescued.length, sound)
    },
    pos,
    cages,
    run: null,
    survey: null,
    steering: null,
    launch() {
      e.cruise = false
      if (!e.run) stored = { pos: pos.clone(), yaw }
      e.run = windCourse(s.seed, city)
      post ??= flyingPost(scene, town.ships)
      remembered = false
      post.begin(e.run)
      e.steering = null
      e.auto = false
      pos.set(156, 3.58, 75)
      yaw = camYaw = -Math.PI / 2
      bank = up = speed = boost = blast = 0
      keys.clear()
    },
    goHome() {
      if (!e.run) return
      remembered = false
      post.end()
      e.run = e.steering = null
      pos.copy(stored.pos)
      yaw = camYaw = stored.yaw
      bank = up = speed = boost = blast = 0
      keys.clear()
    },
    demo: { age: 0, pumps: 0 },
    inside: false,
    stick: 0,
    lift: 0,
    auto: false,
    chase: -1,
    get yaw() {
      return yaw
    },
    get speed() {
      return speed
    },
    get skimming() {
      return lowRun > 0.5
    },
    get cooldown() {
      return cooldown
    },
    get charge() {
      return 3.1 - (s.rescued.length >= 1 ? 0.78 : 0)
    },
    get camera() {
      return camera
    },
    get loot() {
      return gems.filter((v) => !s.loot.includes(v.i)).map((v) => v.g.position.toArray())
    },
    land(site) {
      e.cruise = false
      remembered = false
      where = site
      e.inside = false
      speed = up = bank = 0
      e.auto = false
      keys.clear()
      pos.set(site.x, site.y + 0.38, site.z + (site.id >= 7 ? 1.39 : 0))
      yaw = site.id === 6 ? 2.46 : site.id >= 7 ? 2.11 : -1.27
      camYaw = yaw
      call = 1
      if (site.outpost) {
        pos.set(site.x + 1.1, site.y + 1.47, site.z + 1.3)
        yaw = camYaw = -0.96
      }
    },
    leave(target) {
      if (where) {
        pos.z += 4
        pos.y += 6
      }
      where = null
      keys.clear()
      speed = 0
      e.aim(target)
      camYaw = yaw
    },
    aim(target) {
      yaw = atan2(target.x - pos.x, pos.z - target.z)
    },
    spawn(target, at) {
      if (at) {
        pos.set(at.x, at.y + 6, at.z + 8)
      } else
        pos.set(city === 'lisbon' ? 124 : -163, city === 'lisbon' ? 32 : 38, city === 'lisbon' ? 61 : 65)
      e.aim(target)
      camYaw = yaw
    },
    start(route) {
      e.chase = 0
      where = null
      const n = f.sites[6]
      pos.set(n.x, n.y + 8, n.z + 6)
      e.aim(route)
      camYaw = yaw
      speed = 11
      bank = up = 0
      boost = 0.4
      keys.clear()
    },
    turn(dx) {
      yaw += dx * 0.0055
      mouseRoll = clamp(mouseRoll + dx * 0.018, -1, 1)
      e.auto = false
    },
    cry() {
      call = 0.89
      sound.event('squawk')
      if (!where && cooldown <= 0) {
        boost = 1.13
        blast = 1
        cooldown = e.charge
        pulse.position.copy(pos)
      }
    },
    setQuality(k) {
      if (k < 0.85 && quality >= 0.85) lens?.release()
      quality = k
      resize()
    },
    destroy() {
      world.dispose()
      paper?.dispose()
      scene.traverse((o) => {
        if (o.material?.map?.userData.unique) o.material.map.dispose()
        if (o.geometry) o.geometry.dispose()
        o.material?.dispose?.()
        o.shadow?.dispose?.()
      })
      twinkle.dispose()
      lens?.dispose()
      weather.dispose()
      renderer.dispose()
    },
    screen(p) {
      const rel = V(p.x, p.y, p.z).project(camera)
      return {
        x: ((rel.x + 1) * innerWidth) / 2,
        y: ((1 - rel.y) * innerHeight) / 2,
        behind: rel.z > 1 || rel.z < 0,
      }
    },
    step(dt, playing, target, stage, collect, render = true) {
      const k = (...names) => (names.some((n) => keys.has(n)) ? 1 : 0)
      if (innerWidth !== lastW || innerHeight !== lastH) resize()
      time += dt
      call = Math.max(0, call - dt)
      flash = Math.max(0, flash - dt)
      const ring = e.chase >= 0,
        dist = inBox(pos, target)
      let diving = 0,
        flap = 0
      const observer = e.night ? { x: 0, z: 35 } : e.survey || pos
      world.stream(observer)
      if (e.run) {
        const g = e.run
        if (playing) {
          const a = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft')
          const b = k('KeyW', 'ArrowUp', 'Space') - k('KeyS', 'ArrowDown', 'ShiftLeft', 'ShiftRight')
          if (a || b) e.steering = null
          const n = g.next,
            ready = g.start
          g.step(dt, a, b, e.steering)
          if (ready > 0 && g.start <= 0) sound.event('takeoff')
          if (g.next !== n) {
            if (g.hit) {
              burst(pos)
              sound.event(g.perfect ? 'ring' : 'coin')
            } else sound.event('miss')
          }
          pos.set(156 - g.d, g.y, g.z)
          bank = approach(bank, -g.vz * 0.076, 10, dt)
          up = g.vy * 0.64
          speed = g.speed
          diving = clamp(-up * 0.12, 0, 1)
          flap = g.start > 0 ? 0.73 : 0.27 + clamp(up * 0.14, 0, 0.6)
        }
        post.animate(g, time)
      } else if (!where && playing) {
        cooldown = Math.max(0, cooldown - dt)
        boost = Math.max(0, boost - dt)
        blast = Math.max(0, blast - dt * 1.52)
        let steer = clamp(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + e.stick, -1, 1)
        let climb = clamp(k('Space') - k('ShiftLeft', 'ShiftRight', 'KeyC') + e.lift, -1, 1)
        let gas = k('KeyW', 'ArrowUp') || e.drive || e.cruise,
          brake = k('KeyS', 'ArrowDown')
        if (brake) {
          e.cruise = false
          boost = 0
        }
        if (steer || climb || brake || gas) e.auto = false
        const skim =
          !e.auto && !ring && gas && !brake && speed > 12 && pos.y - world.ground(pos.x, pos.z) < 5.1
        if (skim && lowRun < 0.02) sound.event('swoop')
        lowRun = approach(lowRun, skim ? 1 : 0, skim ? 2.2 : 1.45, dt)
        if (skim) cooldown = Math.max(0, cooldown - dt)
        let angle = atan2(target.x - pos.x, pos.z - target.z),
          diff = delta(yaw, angle)
        if (e.auto) steer = clamp(diff * 3.6, -1, 1)
        yaw += steer * (e.auto ? 3.8 : 2.1) * dt
        const face = forward(yaw)
        mouseRoll *= exp(-dt * 7)
        bank = approach(bank, clamp(steer + mouseRoll, -1, 1), 5, dt)
        const aiming = e.auto && Math.abs(diff) > 0.66
        const fly = e.auto || gas || boost > 0 || climb < 0
        const top = e.auto
          ? aiming
            ? 6
            : Math.min(ring ? 22 : dist > 95 ? 36 : 24, Math.max(0, (dist - (ring ? 0 : 3)) * 2.6))
          : brake
            ? -6
            : fly
              ? e.cruise
                ? 34 + Math.min(5, s.swift || 0)
                : s.rescued.length === 3
                  ? 28
                  : 22
              : 0
        speed = approach(
          speed,
          top +
            (boost > 0 && !aiming && !brake ? 14 : 0) +
            (climb < 0 && !brake ? 10 : 0) +
            (gas && !brake ? lowRun * 11 : 0),
          gas || e.auto ? 3.2 : 5,
          dt,
        )
        if (e.auto && dist < 4.5 && !ring && Math.abs(pos.y - target.y) < (target.outpost ? 12 : 33)) {
          e.auto = false
          speed = 0
        }
        const dx = face.x * speed * dt,
          dz = face.z * speed * dt
        const nx = pos.x + dx,
          nz = pos.z + dz
        let vY = climb * 15
        if (e.auto)
          vY =
            clamp(
              (ring ? target.y : Math.max(target.y + 6, Math.min(48, dist * 0.6 + target.y))) - pos.y,
              -12,
              12,
            ) * 1.65
        const obstacle = floorAt(nx, nz, pos.y) + 1.43
        const ahead = floorAt(nx + face.x * 4, nz + face.z * 4, pos.y) + 2.15
        if (fly && (!e.auto || dist > 6) && ahead > pos.y && climb >= 0 && obstacle < pos.y + 6)
          vY = Math.max(vY, Math.min(20, (ahead - pos.y) * 3.6))
        if (obstacle > pos.y + 1.6 && (Math.abs(speed) > 1 || e.auto)) {
          vY = Math.max(18, vY)
          if (floorAt(nx, pos.z, pos.y) + 1.42 < pos.y + 1.5) pos.x = nx
          if (floorAt(pos.x, nz, pos.y) + 1.42 < pos.y + 1.5) pos.z = nz
        } else if (obstacle <= pos.y + 1.6) {
          pos.x = nx
          pos.z = nz
        }
        up = approach(up, vY, 6, dt)
        pos.y = clamp(
          pos.y + up * dt,
          floorAt(pos.x, pos.z, pos.y) + 1.45,
          ceilingAt(pos.x, pos.z, pos.y),
        )
        diving = clamp(-up * 0.064, 0, 1)
        flap = clamp(
          0.18 + Math.max(0, up) * 0.06 + (speed < 9 ? 0.63 : 0) + Math.max(0, sin(time * 2.1) * 0.65),
          0,
          1,
        )
        if (flap > 0.55 && time > nextFlap) {
          nextFlap = time + 0.38
          sound.event('flap')
        }
        if (!ring)
          for (const v of gems)
            if (
              !s.loot.includes(v.i) &&
              v.g.position.distanceTo(pos) < (s.rescued.length >= 2 ? 10 : 5)
            ) {
              burst(pos)
              collect(v.i)
            }
      }
      sound.motor(playing ? Math.max(0, speed / 36) : 0, diving > 0.5)
      circlet.visible = s.postCount >= winCount
      key.visible = ring || !!s.finish
      rimLight.intensity = scene.userData.evening.value * 6
      rimLight.position.copy(pos).add(V(-0.7, 2.5, 0.9))
      bird.root.position.copy(pos)
      bird.root.position.y += where ? -0.018 : 0.065 * sin(time * 4)
      bird.root.rotation.set(where ? 0 : up * 0.023, -yaw, -bank * 0.83, 'YXZ')
      bird.update(time, dt, {
        flap: e.night ? 0.68 : flap,
        bank: e.night ? e.hunt?.roll || 0 : bank,
        dive: diving,
        perch: where ? 1 : 0,
        call: Math.min(1, call * 3),
      })
      const survey = e.survey
      bird.root.visible = !survey
      if (e.night) paper.step(time, dt, keys, camera, bird.root, rimLight)
      else if (survey) stage = survey.step(dt, keys, camera)
      else if (e.run) {
        const g = e.run
        const end = clamp((g.d - 253) / 22, 0, 1)
        camera.position.set(pos.x + 6.94, pos.y + 1.88 - end * 0.81, pos.z + g.vz * 0.039)
        camera.lookAt(pos.x - 8.8, pos.y + 0.32, pos.z)
        camera.rotateZ(-bank * 0.098)
      } else if (where && e.inside) {
        const a = where.baseZ
        if (e.demo.age > 0) e.demo.age = Math.min(6, e.demo.age + dt)
        const lift = where.prop === 'Globe' ? 0.9 * Math.sin((Math.PI * e.demo.age) / 6) ** 2 : 0
        camera.position.set(
          where.x + 0.4 * Math.sin(time * 0.6),
          where.y + 1.17 + lift * 0.74,
          a + (where.prop === 'Globe' ? 6.38 : 5.35),
        )
        camera.lookAt(where.x, where.y + 0.06 + lift * 1.24, a - 0.5)
      } else if (where?.outpost) {
        camera.position.set(where.x + 0.75, where.y + 1.92, where.z + 4.85)
        camera.lookAt(where.x - (innerWidth > 720 ? 0.46 : -0.55), where.y + 1.26, where.z + 0.46)
      } else if (where && where.id >= 7) {
        camera.position.set(where.x + 2.5, where.y + 1.05, where.z + 5.2)
        camera.lookAt(where.x - 1.82, where.y + 0.21, where.z + 0.92)
      } else if (where) {
        // Close camera from the open edge of a room. The audience sits beyond the rail.
        let a = where.id === 6 ? -1 : -0.48
        camera.position.set(pos.x + a * 2.35, pos.y + 0.6, pos.z + 3.25)
        camera.lookAt(pos.x - (innerWidth > 720 ? 1.44 : 0), pos.y - 0.09, pos.z - 1.98)
      } else {
        camYaw += delta(camYaw, yaw) * (1 - exp(-9 * dt))
        const fwd = forward(camYaw)
        const len = 5.38 + speed * 0.043
        camera.position.copy(pos).addScaledVector(fwd, -len)
        camera.position.y += 2.16 - up * 0.042
        const floor = floorAt(camera.position.x, camera.position.z, pos.y)
        if (camera.position.y < floor + 0.8) {
          let h = Math.min(6, floor - camera.position.y + 1)
          camera.position.y += h
          if (h >= 5.99)
            for (let i = 1; i <= 8; i++) {
              const x = pos.x - (fwd.x * len * i) / 8,
                z = pos.z - (fwd.z * len * i) / 8
              if (floorAt(x, z, pos.y) > pos.y + 1) {
                camera.position.set(
                  pos.x - (fwd.x * len * (i - 0.53)) / 8,
                  pos.y + 2.8,
                  pos.z - (fwd.z * len * (i - 0.53)) / 8,
                )
                break
              }
            }
        }
        camera.position.y = Math.min(
          camera.position.y,
          ceilingAt(camera.position.x, camera.position.z, pos.y),
        )
        camera.lookAt(pos.x + fwd.x * 2.3, pos.y + 0.29 + up * 0.018, pos.z + fwd.z * 2.3)
        camera.rotateZ(-bank * 0.072)
      }
      let fov = e.run ? 65 + e.run.chain * 0.32 : where ? 46 : 58 + clamp(speed - 16, 0, 18) * 0.65
      if (innerWidth < innerHeight) fov += 14
      if (!e.night)
        camera.fov = survey ? (innerWidth < innerHeight ? 65 : 46) : approach(camera.fov, fov, 6, dt)
      scene.fog.density = survey ? Math.max(0.00245, mistDensity / (1 + survey.d * 0.0088)) : mistDensity
      camera.updateProjectionMatrix()
      mark.visible = !e.night && !survey && !where && !ring && !e.run
      mark.position.set(target.x, target.y + 0.25, target.z)
      mark.scale.setScalar(1.3 + 0.13 * sin(time * 4))
      for (const v of gems) {
        v.g.visible = !e.night && !survey && !e.run && !ring && !s.loot.includes(v.i)
        v.g.position.y = v.y + sin(time * 2 + v.i) * 0.61
        v.g.rotation.y = time * 1.75 + v.i
      }
      for (const [i, m] of keeps.entries()) m.visible = s.loot.includes(i)
      for (const [i, g] of rings.entries()) {
        g.visible = ring && i >= e.chase && i <= e.chase + 1
        if (g.visible) {
          g.lookAt(camera.position)
          g.rotateZ(time * 0.72)
          g.scale.setScalar(i === e.chase ? 1 : 0.48)
        }
      }
      sparks.visible = !e.night && flash > 0
      sparks.scale.setScalar((0.85 - flash) * 6)
      sparks.material.opacity = flash
      pulse.visible = !e.night && blast > 0
      pulse.rotation.x = -1.33
      pulse.scale.setScalar(1 + 16 * (1 - blast))
      pulse.material.opacity = blast
      trails.visible = !e.night && !survey && !where && (speed > 23 || (!!e.run && speed > 3))
      if (!remembered) {
        for (let i = 0; i < wakes.length; i += 3) pos.toArray(wakes, i)
        remembered = true
      }
      const right = V(cos(yaw), 0, sin(yaw))
      for (let i = 0; i < 2; i++) {
        let n = i * 66
        wakes.copyWithin(n + 6, n, n + 60)
        const a = pos.clone().addScaledVector(right, (i ? 1 : -1) * 1.39)
        a.y -= bank * (i ? 1 : -1)
        a.toArray(wakes, n)
        a.addScaledVector(forward(yaw), -0.52).toArray(wakes, n + 3)
      }
      trailGeo.attributes.position.needsUpdate = true
      if (s.moths?.[2]) {
        gold ??= filament(scene, twinkle)
        gold(time, bird.root, speed, !e.night && !survey && !where && !s.hideGold)
      }
      flock.update(time, dt, pos, yaw, s.rescued, !!where || !!e.run || !!survey || e.night, bank)
      if (city === 'lisbon' && !survey) stage *= 0.65
      if (!survey && city === 'london' && s.heard.length === 3) stage = Math.max(0.69, stage)
      if (!survey && !where && e.light !== null) stage = e.light
      weather(time, camera, e.night ? 1 : stage)
      center.visible =
        hypot(
          Math.max(0, Math.abs(observer.x) - 280),
          Math.max(0, observer.z - 186, -244 - observer.z),
        ) < 530
      world.update(time, e.night ? camera.position : observer, survey || e.night ? 0 : blast)
      if (center.visible)
        town.update(
          time,
          e.night ? camera.position : survey || pos,
          survey || e.night ? 0 : blast,
          e.inside ? e.demo : null,
          where,
        )
      rooms.update(time, where, e.inside ? e.demo : null)
      const [north, south] = river(city, observer.x)
      const reflective =
        center.visible &&
        Math.abs(observer.x) < 540 &&
        observer.z < south + 164 &&
        !where &&
        quality >= 0.85 &&
        (e.night || (survey ? survey.z + survey.d * 0.76 > 25 : pos.z > north - 130))
      weather.skim(pos, yaw, survey || e.night ? 0 : speed, reflective)
      if (!render) {
        camera.updateMatrixWorld()
        return
      }
      const reset = renderer.info.autoReset
      renderer.info.autoReset = false
      if (reset) renderer.info.reset()
      if (reflective) weather.reflect(camera)
      const view = quality >= 0.85 && lens ? lens : renderer
      view.render(scene, camera)
      lastDraw = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
      renderer.info.autoReset = reset
    },
    sparkle() {
      burst(pos)
      boost = 0.62
    },
  }
  return e
}
