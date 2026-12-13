import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prowl } from '../src/prowl.js'
import { windCourse, winCount } from '../src/river.js'
import { caseFile } from '../src/cases.js'

test('older plots keep the same witness order, courier and route', () => {
  for (const city of ['london', 'lisbon']) {
    const known = new Set()
    for (let seed = 0; seed < 240; seed++) {
      const a = caseFile(city, seed, true),
        b = caseFile(city, seed)
      known.add(a.scheme[0] + a.culprit)
      for (const key of ['route', 'culprit', 'registry', 'jobs', 'melodies']) {
        if (key === 'jobs')
          assert.deepEqual(
            a.jobs.map((j) => j.proof),
            b.jobs.map((j) => j.proof),
          )
        else assert.deepEqual(a[key], b[key])
      }
    }
    assert.equal(known.size, 24)
  }
})
test('table waits for first movement and the bark drives away both cats', () => {
  const g = prowl(452, 2)
  for (let i = 0; i < 60; i++) g.step(1 / 30)
  assert.equal(g.time, 0)
  g.bark()
  g.bark()
  assert.equal(g.barks, 1)
  assert.ok(g.cats.every((c) => c.state === 'flee'))
  for (let i = 0; i < 42; i++) g.step(1 / 10)
  g.bark()
  assert.equal(g.barks, 2)
})
test('a missed pounce is escapable and a catch preserves the stolen key', () => {
  const g = prowl(2002, 2)
  g.move(g.goal.x, g.goal.z)
  for (let j = 0; j < 480 && !g.misses; j++) g.step(1 / 60)
  assert.ok(g.misses)
  assert.ok(g.goods[0].taken)
  for (let j = 0; j < 90; j++) g.step(1 / 60)
  assert.equal(g.goal, g.goods[1])
  assert.equal(g.cry, 0)
  assert.equal(g.started, false)
})
test('all three tables can be cleared with every coin, without companions', () => {
  for (let seed = 1; seed <= 72; seed++)
    for (let level = 0; level < 3; level++) {
      const g = prowl(seed, level)
      for (let n = 0; n < 2400 && !g.done; n++) {
        const p = g.money.find((c) => !c.taken) || g.goal
        g.move(p.x, p.z)
        if (g.cats.some((c) => c.state === 'stalk')) g.bark()
        g.step(1 / [20, 30, 60, 90][seed % 4])
      }
      assert.equal(g.coins, 3)
      assert.ok(g.done, 'stuck on table ' + level + ' in seed ' + seed)
    }
})
test('each river course is winnable with keyboard controls and passes below the arch', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const g = windCourse(seed, seed % 2 ? 'lisbon' : 'london')
    const step = 1 / [20, 30, 60, 90][seed % 4]
    while (!g.done) {
      const p = g.path(g.d + 2.7)
      const input = (v) => (Math.abs(v) < 0.18 ? 0 : Math.sign(v))
      g.step(step, input(g.z - p.z), input(p.y - g.y))
      if (Math.abs(291 - g.d) < 8) {
        assert.ok(g.y < 5)
        assert.ok(Math.abs(g.z - 75) < 4)
      }
    }
    assert.equal(g.next, 21)
    assert.ok(g.got >= winCount)
  }
})
