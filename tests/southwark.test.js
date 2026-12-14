import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { southwark, boroughStops, boroughWalks } from '../src/southwark.js'
import { boroughPlan } from '../src/boroughPlan.js'
import { overlap } from '../src/planning.js'

const district = southwark(new Scene(), [])
test('the bridge joins the south bank with a continuous descent to Borough High Street', () => {
  for (let j = 0; j <= 108; j++) {
    const t = j / 108
    const h = district.height(-135 - 4 * t, 185 + 27 * t)
    assert.ok(Math.abs(h - (9.65 - 8.65 * t)) < 0.001)
  }
  assert.equal(district.height(-139, 213), 1)
})
test('Southwark roads, neighbours and camera approaches stay clear', () => {
  const { lots, roads } = boroughPlan()
  assert.ok(lots.length > 200)
  for (const lot of lots) assert.ok(!roads.some((road) => overlap(lot, road)))
  for (const { x, y, z, name } of boroughStops) {
    for (let j = 0; j <= 10; j++) assert.equal(district.height(x + 0.075 * j, z + 0.445 * j), y, name)
  }
  for (const [[x, z], [a, b]] of boroughWalks) {
    for (let j = 0; j <= 60; j++)
      assert.equal(district.height(x + ((a - x) * j) / 60, z + ((b - z) * j) / 60), 1)
  }
})
test('the arena has an open centre, the church a tower and the district bounded geometry', () => {
  assert.equal(district.height(-251, 221), 1)
  assert.ok(district.height(-242, 221) > 8)
  assert.ok(district.height(-165, 215) > 32)
  let triangles = 0
  district.group.traverse((mesh) => {
    if (!mesh.isMesh) return
    triangles += mesh.geometry.index.count / 3
    for (const attr of Object.values(mesh.geometry.attributes))
      assert.ok(attr.array.every(Number.isFinite))
  })
  assert.ok(triangles > 0 && triangles < 65000)
})
