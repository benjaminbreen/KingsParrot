import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import {
  inBorough,
  fieldHeight,
  hamlet,
  fieldsAt,
  keyFor,
  planTiles,
  river,
  span,
} from '../src/country.js'
import { frontier } from '../src/frontier.js'
import { district, letter, routes } from '../src/dispatches.js'

for (const city of ['london', 'lisbon']) {
  test(city + ' shares continuous terrain across positive and negative seams', () => {
    for (let n = -27; n < 28; n++) {
      const x = n * span,
        z = Math.round(-370 * Math.sin(n))
      for (const [a, b] of [
        [x, z],
        [z, x],
      ]) {
        const h = fieldHeight(city, a, b)
        assert.ok(Number.isFinite(h))
        assert.ok(Math.abs(h - fieldHeight(city, a - 0.0001, b + 0.0001)) < 0.002)
        assert.ok(
          planTiles(a, b).some((t) => t.key === keyFor(Math.floor(a / span), Math.floor(b / span))),
        )
      }
      const [left, right] = river(city, x)
      assert.ok(right - left > 72)
      assert.ok(fieldHeight(city, x, (left + right) / 2) < -0.5)
    }
  })
  test(city + ' hamlets keep open level crossroads and seeded locations on both banks', () => {
    const mill = hamlet(city, -1, 3)
    assert.equal(mill.kind, 'mill')
    const all = fieldsAt(city, 0, 0, 11)
    assert.ok(all.length > 100)
    assert.equal(new Set(all.map((x) => x.kind)).size, 5)
    for (const p of all) {
      assert.deepEqual(hamlet(city, Math.floor(p.x / span), Math.floor(p.z / span)), p)
      const h = fieldHeight(city, p.x, p.z)
      assert.ok(h > 0)
      for (const [u, v] of [
        [7, 0],
        [-8, 4],
        [5, 6],
        [-2, -9],
      ])
        assert.ok(Math.abs(fieldHeight(city, p.x + u, p.z + v) - h) < 0.001)
    }
  })
  test(city + ' unloads geometry and recovers the same neighbours after a long flight', () => {
    const scene = new Scene()
    const world = frontier(scene, city, [])
    const p = { x: -64, z: 432, y: 32 }
    world.stream(p, true)
    const mill = world.nearest(p, 30)
    assert.equal(mill.kind, 'mill')
    const current = world.destinations(p)
    const job = letter(city, mill, current, 0, 721385)
    assert.ok(job && job.to.person && job.to.key !== mill.key)
    assert.equal(new Set(job.words).size, 3)
    assert.equal(routes(city, p, current, job, null)[0].key, job.to.key)
    if (city === 'london') assert.equal(district(city, { x: -134, z: 263 }, null), 'Southwark')
    let released = 0
    scene.traverse((obj) => obj.geometry?.addEventListener('dispose', () => released++))
    for (let i = 0; i < 240; i++) {
      const step = { x: p.x + i * 16, z: p.z - i * 6 }
      world.stream(step)
      const state = world.stats(step)
      assert.ok(state.loaded && state.tiles < 95 && state.detail < 53)
      assert.ok(
        Math.abs(
          state.ground -
            (inBorough(city, step.x, step.z) ? 1 : Math.max(0, fieldHeight(city, step.x, step.z))),
        ) < 0.001,
      )
    }
    assert.ok(released > 60)
    assert.equal(world.nearest(p, 30), null)
    world.stream(p, true)
    assert.deepEqual(world.nearest(p, 30), mill)
    assert.deepEqual(letter(city, mill, world.destinations(p), 0, 721385), job)
    world.dispose()
  })
}
