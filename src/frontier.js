import * as T from 'three'
import {
  span,
  stride,
  fieldHeight,
  hamlet,
  hash,
  inBorough,
  fieldsAt,
  planTiles,
  sample,
  keyFor,
} from './country.js'
import { earth, dressTile, pastureMaterial } from './pastures.js'
import { boroughStops, boroughWalks } from './boroughPlan.js'
import { southwark } from './southwark.js'
import { local, neighbors } from './neighbors.js'

const { floor, abs, hypot, max } = Math
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
export function frontier(scene, city, maps) {
  const london = city === 'london'
  const district = london ? southwark(scene, maps) : null
  const borough = london
    ? boroughStops.map((v, i) => ({
        ...v,
        key: 's' + i,
        id: 20 + i,
        kind: 'borough',
        seed: hash(i, 1665),
        outpost: true,
      }))
    : []
  const land = pastureMaterial(city)
  const tiles = new Map()
  const rows = span / stride + 1
  let center = null,
    requests = [],
    stops = [],
    walks = [],
    evicted = 0,
    created = 0,
    high = 0
  function grid(x, z) {
    const i = floor(x / span),
      j = floor(z / span)
    const t = tiles.get(keyFor(i, j))
    return t ? t.heights[((x - i * span) / stride) * rows + (z - j * span) / stride] : sample(city, x, z)
  }
  function ground(x, z) {
    if (inBorough(city, x, z)) return 1
    return max(0, fieldHeight(city, x, z, grid))
  }
  const people = neighbors(scene, city, ground)
  function contact(v) {
    return { ...v, ...local(city, v.seed, v.kind), id: 30, y: ground(v.x, v.z), outpost: true }
  }
  function clear(group) {
    group.removeFromParent()
    group.traverse((o) => {
      if (!o.isMesh) return
      o.geometry.dispose()
      if (o.material !== land) o.material.dispose()
    })
  }
  function load(item) {
    const { key, i, j, detail } = item
    let tile = tiles.get(key)
    if (!tile) {
      const root = new T.Group()
      const v = hamlet(city, i, j)
      const heights = earth(root, land, city, i, j, v)
      tile = { i, j, root, heights, v, detail: null }
      tiles.set(key, tile)
      created++
      scene.add(root)
    }
    if (detail && !tile.detail) {
      const root = new T.Group()
      root.userData.evening = scene.userData.evening
      tile.root.add(root)
      tile.detail = { root, ...dressTile(root, city, i, j, maps, ground, tile.v) }
      if (tile.v) tile.contact = contact(tile.v)
    }
  }
  function refresh(p) {
    center = { x: p.x, z: p.z }
    const next = []
    for (const [key, tile] of tiles) {
      const d = hypot((tile.i + 0.5) * span - p.x, (tile.j + 0.5) * span - p.z)
      if (d > 641) {
        clear(tile.root)
        tiles.delete(key)
        evicted++
      } else if (d > 454 && tile.detail) {
        clear(tile.detail.root)
        tile.detail = tile.contact = null
      }
    }
    for (const item of planTiles(p.x, p.z)) {
      const tile = tiles.get(item.key)
      const detail = item.d < 394
      if (!tile || (detail && !tile.detail)) next.push({ ...item, detail })
    }
    // Ground first on a jump. A normal crossing enqueues only the new rim.
    requests = next
  }
  function populate() {
    stops = borough.slice()
    walks = london ? boroughWalks.slice() : []
    for (const t of tiles.values()) {
      if (t.contact) stops.push(t.contact)
      if (t.detail?.walks.length) walks.push(...t.detail.walks)
    }
  }
  function stream(p, initial = false) {
    const moved = !center ? Infinity : dist(p, center)
    const jump = moved > 96
    if (moved > 24) refresh(p)
    if (!requests.length) return
    const start = performance.now()
    // On instant travel, synchronously cover the landing area. For normal
    // movement all creation is incremental, far beyond the camera's focus.
    let n = 0
    while (requests.length) {
      const next = requests[0]
      if (!initial && !(jump && next.d < 240) && n && (n >= 2 || performance.now() - start > 1.7)) break
      load(requests.shift())
      n++
    }
    high = max(high, performance.now() - start)
    populate()
  }
  function height(x, z) {
    let y = ground(x, z)
    if (district && x >= -285 && x <= 245 && z > 177 && z < 376) y = max(y, district.height(x, z))
    for (let a = floor((x - 3) / span); a <= floor((x + 3) / span); a++)
      for (let b = floor((z - 3) / span); b <= floor((z + 3) / span); b++) {
        const list = tiles.get(keyFor(a, b))?.detail?.blocks
        if (list)
          for (const o of list)
            if (abs(o[0] - x) < o[2] + 0.5 && abs(o[1] - z) < o[3] + 0.5) y = max(y, o[4])
      }
    return y
  }
  function destinations(p, radius = 3) {
    const contacts = fieldsAt(city, p.x, p.z, radius).map(contact)
    for (const b of borough) if (dist(p, b) < (radius + 1) * span) contacts.push(b)
    return contacts.sort((a, b) => dist(a, p) - dist(b, p))
  }
  function nearest(p, r = 17) {
    let best = null
    for (const v of stops) {
      const d = dist(v, p)
      if (d < r) {
        r = d
        best = v
      }
    }
    return best
  }
  function update(t, p, blast) {
    if (district) {
      district.group.visible = hypot(max(0, abs(p.x + 20) - 260), max(0, abs(p.z - 277) - 93)) < 530
      if (district.group.visible) district.update(t, p)
    }
    people.update(t, p, blast, stops, walks)
    for (const { detail } of tiles.values()) if (detail?.sails) detail.sails.rotation.z = t * 0.64
  }
  function stats(p) {
    let detail = 0
    for (const t of tiles.values()) if (t.detail) detail++
    return {
      tiles: tiles.size,
      detail,
      queue: requests.length,
      created,
      evicted,
      ground: ground(p.x, p.z),
      peakBuild: high,
      loaded: !!tiles.get(keyFor(floor(p.x / span), floor(p.z / span)))?.detail,
    }
  }
  function dispose() {
    for (const t of tiles.values()) clear(t.root)
    tiles.clear()
    land.dispose()
    people.dispose()
  }
  return { ground, stream, height, update, destinations, nearest, stats, dispose, borough }
}
