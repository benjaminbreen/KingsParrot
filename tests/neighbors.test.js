import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { local, neighbors } from '../src/neighbors.js'

test('place seeds give residents the same names and stories on a return visit', () => {
  for (const city of ['london', 'lisbon'])
    for (const kind of ['orchard', 'mill', 'farm', 'inn', 'chapel']) {
      const lines = new Set(),
        names = new Set()
      for (let i = 0; i < 128; i++) {
        const a = local(city, i, kind)
        assert.deepEqual(local(city, i, kind), a)
        assert.ok(a.trade && a.person && a.line.length > 22)
        assert.doesNotMatch(a.line, /\[|\]|\||undefined/)
        lines.add(a.line)
        names.add(a.person)
      }
      assert.ok(lines.size >= 12)
      assert.ok(names.size > 90)
    }
})
function people(scene) {
  return scene.children[0].children.filter((mesh) => mesh.visible && mesh.geometry.attributes.gait)
}
function countMeshes(scene) {
  const meshes = scene.children[0].children
  assert.ok(meshes.length <= 7)
  let count = 0
  for (const mesh of people(scene)) {
    count += mesh.count
    assert.ok(mesh.count > 0)
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    const { gait, look, manner } = mesh.geometry.attributes
    for (const attr of [gait, look, manner]) assert.ok(attr.array.every(Number.isFinite))
  }
  assert.ok(count <= 32)
  return count
}
test('the population pool stays bounded and reuses each silhouette between distant villages', () => {
  const scene = new T.Scene()
  const cast = neighbors(scene, 'lisbon', () => 1)
  const streets = Array.from({ length: 40 }, (_, i) => [
    [-16, i * 2],
    [16, i * 2],
  ])
  const stop = { ...local('lisbon', 42, 'mill'), x: 0, y: 1, z: 0, seed: 42 }
  const bird = { x: 0, y: 2.4, z: 1.5 }
  cast.update(1, bird, 0, [stop], streets)
  assert.equal(countMeshes(scene), 32)
  const host = people(scene).find((mesh) => mesh.name === 'Host')
  const coat = host.geometry.attributes.coat.array.slice(0, 3)
  for (let i = 1; i < 50; i++) {
    const x = i * 180
    cast.update(
      1 + i,
      { ...bird, x },
      0,
      [{ ...stop, x, person: i % 2 ? 'Inês Silva' : 'José Rosa' }],
      streets,
    )
    assert.equal(countMeshes(scene), 1)
  }
  cast.update(51, { ...bird, x: 50000 }, 0, [stop], streets)
  assert.equal(countMeshes(scene), 0)
  cast.update(52, bird, 0, [stop], streets)
  assert.equal(countMeshes(scene), 32)
  assert.ok(host.visible)
  assert.deepEqual(host.geometry.attributes.coat.array.slice(0, 3), coat)
  cast.dispose()
  assert.equal(scene.children.length, 0)
})
test('walkers follow terrain, move away from a call and give the perch room', () => {
  const scene = new T.Scene()
  const ground = (x, z) => 1 + x * 0.04 + z * 0.03
  const cast = neighbors(scene, 'london', ground)
  const stops = [{ x: 0, z: 0, y: 1, person: 'Joan Finch' }]
  const walks = [
    [
      [-18, 0.95],
      [18, 0.95],
    ],
    [
      [0.8, -19],
      [0.8, 19],
    ],
  ]
  let wave = false,
    startled = false
  for (let i = 0; i < 300; i++) {
    const blast = i === 80 ? 1 : 0
    cast.update(i / 10, { x: 0, y: 2.4, z: 1.5 }, blast, stops, walks)
    for (const mesh of people(scene)) {
      const { gait } = mesh.geometry.attributes
      if (mesh.name === 'Host') {
        if (gait.getW(0) < -0.6) wave = true
        continue
      }
      for (let j = 0; j < mesh.count; j++) {
        const m = mesh.instanceMatrix.array
        const x = m[16 * j + 12],
          y = m[16 * j + 13],
          z = m[16 * j + 14]
        assert.ok(y >= ground(x, z) && y <= ground(x, z) + 0.1)
        assert.ok(Math.hypot(x, z) > 0.8 && Math.hypot(x, z - 1.5) > 0.8)
        if (blast && gait.getZ(j) + gait.getX(j) * 0.87 < -0.15) startled = true
      }
    }
  }
  assert.ok(wave && startled)
  cast.dispose()
})

test('trade counters share a draw and survive a change in which seller is closest', () => {
  const scene = new T.Scene()
  const cast = neighbors(scene, 'london', () => 1)
  const stops = ['orange seller', 'rope maker', 'potter', 'herb seller', 'bell ringer'].map(
    (trade, i) => ({
      ...local('london', i, 'farm'),
      kind: 'borough',
      seed: i,
      x: i * 19,
      y: 1,
      z: 5,
      trade,
    }),
  )
  cast.update(0, stops[0], 0, stops)
  const [mesh] = scene.getObjectByName('Perches').children
  assert.equal(scene.getObjectByName('Perches').children.length, 1)
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
  let released = false
  mesh.geometry.addEventListener('dispose', () => {
    released = true
  })
  cast.update(1, stops[3], 0, stops)
  assert.equal(mesh, scene.getObjectByName('Perches').children[0])
  assert.ok(!released)
  cast.update(2, { x: 400, y: 8, z: 500 }, 0, stops)
  assert.ok(released)
  assert.equal(scene.getObjectByName('Perches'), undefined)
  cast.dispose()
})
