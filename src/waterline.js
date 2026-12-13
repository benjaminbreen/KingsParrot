import * as T from 'three'

// Intersect the actual hulls, bridge piers, piles and seawalls with the tide.
// A little foam can then follow hundreds of contours in a single texture read.
// Cut each mesh in its own coordinates, only transforming the points of contact.
function section(mesh, path, levels) {
  const geo = mesh.geometry
  const m = mesh.matrixWorld.elements
  const p = geo.attributes.position
  const indices = geo.index.array
  let low = Infinity,
    high = -Infinity
  for (let i = 0; i < p.count; i++) {
    const y = p.getX(i) * m[1] + p.getY(i) * m[5] + p.getZ(i) * m[9] + m[13] + 0.5
    levels[i] = y
    if (y < low) low = y
    if (y > high) high = y
  }
  if (low > 0 || high <= 0) return
  function cut(a, b, first) {
    const t = levels[a] / (levels[a] - levels[b])
    const x = p.getX(a) * (1 - t) + p.getX(b) * t
    const y = p.getY(a) * (1 - t) + p.getY(b) * t
    const z = p.getZ(a) * (1 - t) + p.getZ(b) * t
    const u = x * m[0] + y * m[4] + z * m[8] + m[12]
    const v = x * m[2] + y * m[6] + z * m[10] + m[14]
    if (first) path.moveTo(u, v)
    else path.lineTo(u, v)
  }
  for (let j = 0; j < indices.length; j += 3) {
    const a = indices[j],
      b = indices[j + 1],
      c = indices[j + 2]
    const A = levels[a] > 0,
      B = levels[b] > 0,
      C = levels[c] > 0
    if (A === B && B === C) continue
    if (A !== B) cut(a, b, true)
    if (B !== C) cut(b, c, A === B)
    if (C !== A) cut(c, a, false)
  }
}

export function waterline(scene, ships) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const tex = new T.CanvasTexture(canvas)
  tex.flipY = false
  const coast = new Path2D()
  const moving = new Map(
    ships.map((ship) => [ship, { path: new Path2D(), x: ship.position.x, z: ship.position.z }]),
  )
  scene.updateMatrixWorld(true)
  let levels = new Float32Array(0)
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || !mesh.geometry.index || !mesh.castShadow || !mesh.layers.isEnabled(0)) return
    const n = mesh.geometry.attributes.position.count
    if (levels.length < n) levels = new Float32Array(n)
    let parent = mesh.parent
    while (parent && !moving.has(parent)) parent = parent.parent
    section(mesh, moving.get(parent)?.path ?? coast, levels)
  })
  // River dash moves the merchantmen out of the channel. Translate their
  // existing outlines when this happens, ignoring the ordinary rocking.
  let lastZ
  function update() {
    const z = ships[0]?.position.z ?? 0
    if (z === lastZ) return
    lastZ = z
    const path = new Path2D(coast)
    for (const [ship, hull] of moving) {
      path.addPath(hull.path, { e: ship.position.x - hull.x, f: ship.position.z - hull.z })
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 1024, 512)
    ctx.setTransform(2.5, 0, 0, 2.5, 512, 0)
    ctx.lineCap = ctx.lineJoin = 'round'
    for (const [width, color] of [
      [7, '#171717'],
      [4.4, '#303030'],
      [2.7, '#555'],
      [1.56, '#888'],
      [0.9, '#bbb'],
      [0.43, 'white'],
    ]) {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke(path)
    }
    tex.needsUpdate = true
  }
  return { tex, update }
}
