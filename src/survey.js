// A free camera for reading the street pattern from the air. A survey leaves
// the bird at the same position, with the same heading and story time.
import { clamp } from './cases.js'
import { terrain, layout, contains, shore } from './planning.js'
const { sin, cos, hypot, abs, max, min } = Math
const plates = {
  lisbon: [
    ['The lower town', 4, -38, 9, 209, 0.91, -0.26],
    ['Terreiro do Paço', -8, 16, 7, 94, 0.466, 0.66],
    ['Rossio', -10, -123, 6, 89, 0.83, 0.43],
    ['The castle hill', 112, -104, 26, 140, 0.39, -0.69],
    ['Praça da Ribeira', 100, 23, 4, 86, 0.58, -0.36],
    ['Ribeira das Naus', -88, 18, 6, 81, 0.52, -0.57],
  ],
  london: [
    ['The City', -9, -38, 9, 220, 0.96, -0.21],
    ['London Bridge', -131, 64, 9, 113, 0.45, 1.11],
    ['The Tower', 136, 10, 9, 104, 0.51, -0.32],
    ['Billingsgate', -80, 24, 6, 100, 0.62, 0.33],
    ['Cornhill', -102, -78, 9, 112, 0.83, -0.45],
    ['Seething Lane', 56, -26, 8, 86, 0.71, 0.78],
  ],
}
const ease = (a, b, rate) => a + (b - a) * rate
const angle = (a, b) => Math.atan2(sin(b - a), cos(b - a))
export function newSurvey(city, stage, anchor = null, ground = (x, z) => terrain(city, x, z)) {
  const list = anchor
    ? [
        ['Above your perch', anchor.x, anchor.z, ground(anchor.x, anchor.z) + 5, 96, 0.74, -anchor.yaw],
        ...plates[city],
      ]
    : plates[city]
  const pointers = new Map()
  const view = { index: 0, stage, light: stage, list, city, pointers, ground }
  let point
  function select(i) {
    view.index = (i + list.length) % list.length
    const [name, x, z, y, d, pitch, yaw] = list[view.index]
    point = { name, x, z, y, d, pitch, yaw }
    view.goal = point
    view.name = name
    if (view.x === undefined || hypot(view.x - x, view.z - z) > 390) Object.assign(view, point)
  }
  select(0)
  view.select = select
  view.zoom = (amount) => {
    point.d = clamp(point.d * amount, 57, 273)
  }
  view.step = (dt, keys, camera) => {
    const k = (a, b) => +(keys.has(a) || keys.has(b))
    const dx = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'),
      dz = k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW')
    const pace = dt * point.d * 0.57
    if (dx || dz) {
      point.x = point.x + (dx * cos(point.yaw) + dz * sin(point.yaw)) * pace
      point.z = point.z + (dz * cos(point.yaw) - dx * sin(point.yaw)) * pace
      point.y = ground(point.x, point.z) + 7
      view.name = ''
    }
    if (k('Minus', 'NumpadSubtract')) view.zoom(1 + dt)
    if (k('Equal', 'NumpadAdd')) view.zoom(1 - dt)
    const f = 1 - Math.exp(-dt * 6)
    for (const a of ['x', 'z', 'y', 'pitch', 'd']) view[a] = ease(view[a], point[a], f)
    view.yaw += angle(view.yaw, point.yaw) * f
    view.stage = ease(view.stage, view.light, f)
    const ext = view.d * cos(view.pitch)
    const x = view.x + sin(view.yaw) * ext,
      z = view.z + cos(view.yaw) * ext
    camera.position.set(x, max(ground(x, z) + 28, view.y + view.d * sin(view.pitch)), z)
    camera.lookAt(view.x, view.y, view.z)
    return view.stage
  }
  return view
}
export function controlSurvey(view, el) {
  const p = view.pointers
  const span = () => {
    const [a, b] = [...p.values()]
    return hypot(b.x - a.x, b.y - a.y)
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    p.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  el.onpointermove = (e) => {
    const a = p.get(e.pointerId)
    if (!a) return
    const before = p.size === 2 ? span() : 0
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    a.x = e.clientX
    a.y = e.clientY
    if (before > 0) return view.zoom(before / max(2, span()))
    const g = view.goal
    if (e.shiftKey || e.buttons === 2) {
      const h = 0.0012 * g.d
      g.x = g.x - h * (dx * cos(g.yaw) + dy * sin(g.yaw))
      g.z = g.z - h * (dy * cos(g.yaw) - dx * sin(g.yaw))
      g.y = view.ground(g.x, g.z) + 7
      view.name = ''
    } else {
      g.yaw -= dx * 0.005
      g.pitch = clamp(g.pitch + dy * 0.004, 0.32, 1.555)
    }
  }
  el.oncontextmenu = (e) => e.preventDefault()
  el.onpointerup = el.onpointercancel = (e) => p.delete(e.pointerId)
  el.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      view.zoom(Math.exp(clamp(e.deltaY, -140, 140) * 0.0021))
    },
    { passive: false },
  )
}
export function locationName(city, x, z) {
  const plan = layout(city)
  if (city === 'lisbon' && x >= 87 && x <= 165 && z < -122) return 'Castelo de São Jorge'
  if (city === 'lisbon' && x > -30 && x < -11 && z > 1 && z < 50) return 'Paço da Ribeira'
  for (const [name, poly] of plan.squares) if (contains(poly, x, z)) return name
  if (city === 'london' && abs(x + 135) < 8 && z > 33 && z <= 185) return 'London Bridge'
  if (z > shore(city, x)) return city === 'london' ? 'Thames' : 'Rio Tejo'
  let near = Infinity,
    name = ''
  for (const b of plan.streets) {
    if (!b.name) continue
    const X = x - b.x,
      Z = z - b.z
    const i = max(0, abs(b.u * X + b.v * Z) - b.w * 0.5)
    const j = max(0, abs(b.v * X - b.u * Z) - b.d * 0.27)
    const q = i * i + j * j
    if (q < near) {
      name = b.name
      near = q
    }
  }
  return near < 190 ? name : city === 'london' ? 'London' : 'Lisboa'
}
