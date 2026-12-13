import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newHunt } from '../src/silk.js'

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-7, `Expected ${expected}, got ${actual}`)
}

function rectangle(g, left, top, right, bottom, gap = 0) {
  g.aim(right, bottom)
  g.aim(left, bottom)
  g.aim(left, top)
  g.aim(right, top)
  g.aim(right, bottom - gap)
}

test('the clock waits for input, then runs even while the macaw hovers', () => {
  const g = newHunt(15, 2)
  g.bell()
  g.step(60)
  assert.equal(g.time, 0)
  assert.equal(g.left, 45)
  assert.equal(g.started, false)
  assert.deepEqual(g.events, [])
  g.step(0.5, 1, 0)
  g.step(44)
  near(g.left, 0.5)
  assert.equal(g.done, false)
  g.step(1)
  assert.equal(g.done, true)
  assert.equal(g.left, 0)
  const { x, y, time } = g
  g.bell()
  g.step(2, 0, -1)
  assert.deepEqual([g.x, g.y, g.time, g.frozen], [x, y, time, 0])
})

test('arrow keys replace a queued drag, normalize diagonals and stop at the edge', () => {
  const g = newHunt(85, 1)
  g.aim(-20, 40)
  assert.deepEqual(g.path, [{ x: -g.width, y: g.height }])
  const y = g.y
  g.step(0.4, 1, -1)
  assert.equal(g.path.length, 0)
  near(Math.hypot(g.x, g.y - y), 0.4 * 6.1)
  near(g.x, y - g.y)
  g.step(3, 1, -1)
  assert.deepEqual([g.x, g.y], [g.width, -g.height])
  assert.equal(g.speed, 0)
})

test('a keyboard loop catches one moth and clears the trail behind it', () => {
  const g = newHunt(1, 0)
  g.step(0.02, 0, -1)
  g.bell()
  // The moth to the right of the starting position is alone on this page.
  for (const [dx, dy] of [
    [3.8, 0],
    [0, -4],
    [1.7, 0],
    [0, 4],
    [-1.7, 0],
  ]) {
    g.step(Math.hypot(dx, dy) / 6.1, Math.sign(dx), Math.sign(dy))
  }
  assert.equal(g.got, 1)
  assert.equal(g.score, 100)
  assert.equal(g.bestLoop, 1)
  assert.equal(g.events.at(-1), 'silk')
  assert.equal(g.bursts[0].stars.length, 1)
  assert.ok(g.thread.every((p) => Math.hypot(p.x - g.x, p.y - g.y) < 0.4))
  g.step(0.75)
  assert.equal(g.bursts.length, 0)
})

test('an open drag misses the first pair until the last stroke closes it', () => {
  const g = newHunt(1, 0)
  g.step(0.02, 0, -1)
  g.bell()
  rectangle(g, -3, -2.48, -0.4, -0.96, 0.6)
  g.step(1.7)
  assert.equal(g.path.length, 0)
  assert.equal(g.got, 0)
  assert.equal(g.score, 0)
  g.aim(-0.4, -0.96)
  g.step(0.1)
  assert.equal(g.got, 2)
  assert.equal(g.bestLoop, 2)
  assert.equal(g.score, 300)
  assert.equal(g.events.at(-1), 'chord')
  assert.ok(g.moths[0].found && g.moths[1].found)
  rectangle(g, -3, -2.48, -0.4, -0.96)
  g.step(1.2)
  assert.equal(g.score, 300)
})

test('an empty loop resets the trail even when the oldest points fall away as it closes', () => {
  const g = newHunt(1, 0)
  g.aim(6.2, 3.3)
  g.aim(6.2, -3.2)
  g.aim(5.6, -3.2)
  g.aim(5.6, -2.5)
  g.aim(4.6, -2.5)
  g.aim(4.6, -3.2)
  g.aim(5.6, -3.2)
  for (let i = 0; i < 180; i++) g.step(1 / 60)
  assert.equal(g.got, 0)
  assert.equal(g.path.length, 0)
  assert.ok(g.thread.length > 0)
  assert.ok(g.thread.every((p) => Math.hypot(p.x - g.x, p.y - g.y) < 0.2))
})

test('ink spoils the entire loop and takes three seconds unless the bell is ringing', () => {
  for (const freeze of [false, true]) {
    const g = newHunt(7, 1)
    g.step(0.02, 0, -1)
    if (freeze) g.bell()
    rectangle(g, -3.58, -2.48, -0.77, 1.2)
    g.step(1.9)
    const burst = g.bursts[0]
    assert.equal(burst.spoiled, !freeze)
    assert.ok(burst.stars.some((m) => !m.ink))
    assert.ok(g.moths.every((m) => !m.ink || !m.found))
    if (freeze) {
      near(g.left, 49.98)
      assert.equal(g.mistakes, 0)
      assert.equal(g.got, 3)
      assert.equal(g.score, 600)
    } else {
      assert.ok(burst.stars.some((m) => m.ink))
      near(g.left, 50 - g.time - 3)
      assert.equal(g.mistakes, 1)
      assert.equal(g.got, 0)
      assert.equal(g.score, 0)
      assert.equal(g.events.at(-1), 'miss')
    }
  }
})

test('the bell stills every moth and the clock, then recharges during flight', () => {
  const g = newHunt(9, 2)
  const positions = () => g.moths.map(({ x, y }) => [x, y])
  g.step(0.2, 1, 0)
  const still = positions()
  g.bell()
  g.step(3)
  g.bell()
  assert.deepEqual(positions(), still)
  near(g.left, 44.8)
  assert.deepEqual(g.events, ['chime'])
  g.step(1)
  assert.notDeepEqual(positions(), still)
  assert.equal(g.frozen, 0)
  assert.ok(g.left < 44.1)
  g.bell()
  assert.equal(g.frozen, 0)
  g.step(6.1)
  g.bell()
  assert.ok(g.frozen > 0)
  assert.deepEqual(g.events, ['chime', 'chime'])
})

test('rotating the screen keeps the hunt in sync and rescales every queued turn and trail point', () => {
  const g = newHunt(15, 2)
  g.resize(9, 3.92)
  rectangle(g, -5, -2, -1, 1)
  g.step(0.42)
  assert.ok(g.path.length && g.thread.length > 1)
  const positions = () => [g, ...g.path, ...g.thread].map((p) => [p.x / g.width, p.y / g.height])
  const before = positions()
  g.resize(3.95, 6)
  const after = positions()
  assert.equal(before.length, after.length)
  for (const [i, [x, y]] of before.entries()) {
    near(after[i][0], x)
    near(after[i][1], y)
  }
  // The first pair has a minimum separation on narrow screens. Compare
  // with a hunt that started in portrait and has flown for the same time.
  const portrait = newHunt(15, 2)
  portrait.resize(3.95, 6)
  portrait.step(0.42, 1, 0)
  assert.deepEqual(g.moths, portrait.moths)
  g.step(2)
  near(g.x, -3.95 / 9)
  near(g.y, 6 / 3.92)
})

test('all three pages can be completed by drawing small loops around visible moths', () => {
  for (let level = 0; level < 3; level++) {
    for (let seed = 1; seed <= 48; seed++) {
      const g = newHunt(seed, level)
      const dt = 1 / [20, 30, 60, 90][seed % 4]
      if (seed % 3 === 0) g.resize(9, 3.92)
      if (seed % 3 === 1) g.resize(3.95, 6)
      g.step(dt, 0, -1)
      let points = 0
      for (let attempt = 0; attempt < 50 && !g.done; attempt++) {
        g.bell()
        const distance = (m) => Math.hypot(m.x - g.x, m.y - g.y)
        const target = g.moths
          .filter((m) => !m.ink && !m.found)
          .sort((a, b) => distance(a) - distance(b))[0]
        // Wait if the ink would wake up before the next trip and loop.
        if (g.frozen < 0.82 + distance(target) / 7.3) {
          g.step(g.cooldown + dt)
          continue
        }
        const { x, y } = target
        rectangle(g, x - 0.56, y - 0.56, x + 0.56, y + 0.56)
        for (let i = 0; i * dt < 4 && g.path.length && !g.done; i++) {
          const before = g.got
          g.step(dt)
          const caught = g.got - before
          points += 50 * caught * (caught + 1)
        }
      }
      assert.ok(g.done && g.got === g.count, `Page ${level + 1} in seed ${seed}`)
      assert.ok(g.left > 0)
      assert.equal(g.mistakes, 0)
      assert.equal(g.score, points + Math.ceil(g.left) * 10)
    }
  }
})
