import { test } from 'node:test'
import assert from 'node:assert/strict'
import { layout, shore, corners, bounds, overlap } from '../src/planning.js'
import { places, chronicles } from '../src/cases.js'
import { newSurvey, locationName } from '../src/survey.js'
import { PerspectiveCamera } from 'three'

for (const city of ['lisbon', 'london']) {
  test(city + ' streets, wharves and house plots', () => {
    const p = layout(city)
    assert.ok(p.roads.length >= 70)
    assert.ok(p.lots.length > 600)
    assert.equal(p.sites.length, 7)
    assert.ok(p.sources.length >= 4)
    for (const [i, [x, z]] of p.water.entries()) {
      if (i) assert.ok(p.water[i - 1][0] < x)
      assert.equal(shore(city, x), z)
    }
    for (const [i, b] of p.lots.entries()) {
      assert.ok(p.reserved.every((t) => !overlap(t, b)))
      for (let j = 0; j < i; j++) assert.ok(!overlap(p.lots[j], b))
      for (const [x, z] of corners(b)) assert.ok(z <= shore(city, x))
      // Eaves project over the lane. The full walking strip stays clear.
      for (const road of p.streets) assert.ok(!overlap(road, b, -0.16))
    }
    const sites = places(city)
    for (const [j, [x, z]] of p.sites.entries()) {
      const stage = sites[j]
      assert.equal(stage.baseZ, z)
      assert.equal(stage.x, x)
      const clear = bounds(x, z + 9, 10, 6)
      assert.ok(!p.lots.some((b) => overlap(b, clear)))
      assert.ok(stage.y < 50)
      for (const [i, s] of sites.entries()) {
        if (i !== j) assert.ok(Math.hypot(stage.x - s.x, stage.z - s.z) > 20)
      }
    }
    assert.equal(chronicles[city].entries.at(-1).body, p.note)
  })
  test(city + ' aerial views remain finite at different zoom levels', () => {
    const view = newSurvey(city, 0),
      camera = new PerspectiveCamera(46, 1.6, 0.08, 700)
    const keys = new Set()
    for (let i = 0; i < view.list.length; i++) {
      view.select(i)
      for (const n of [0.1, 10, 1]) {
        view.zoom(n)
        view.step(0.063, keys, camera)
        assert.ok(camera.position.toArray().every(Number.isFinite))
        assert.ok(camera.position.y > 20)
      }
    }
    assert.ok(locationName(city, 0, 100))
  })
}
test('distinct banks and landmark approaches', () => {
  assert.equal(shore('london', -135), 41)
  assert.equal(locationName('london', -135, 70), 'London Bridge')
  assert.equal(locationName('london', 132, 10), 'Tower of London')
  assert.equal(locationName('lisbon', -8, -126), 'Rossio')
  assert.equal(locationName('lisbon', 120, -135), 'Castelo de São Jorge')
  assert.equal(locationName('lisbon', 0, 24), 'Terreiro do Paço')
})
