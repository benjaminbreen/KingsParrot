import test from 'node:test'
import assert from 'node:assert/strict'
import { caseFile, chronicles, descriptors, fresh, goal } from '../src/cases.js'
import { trinkets } from '../src/trinkets.js'

for (const city of ['lisbon', 'london']) {
  test(city + ' evidence links and treasures', () => {
    const d = chronicles[city]
    assert.equal(d.entries.length, 14)
    for (const a of d.entries)
      for (const i of a.refs) assert.ok(new URL(d.sources[i].url).protocol === 'https:')
    for (const t of trinkets[city]) assert.ok(d.entries[t.entry])
  })
  test(city + ' unique solutions, stable casts, reproducible plots', () => {
    const variations = new Set(),
      first = caseFile(city, 5)
    for (let seed = 1; seed <= 2000; seed++) {
      const f = caseFile(city, seed),
        s = fresh(city, seed)
      assert.deepEqual(f.sites, first.sites)
      assert.deepEqual(caseFile(city, seed), f)
      for (let n = 0; n < 3; n++) {
        assert.equal(goal(s, f), n)
        s.heard.push(n)
      }
      for (const j of f.jobs) {
        assert.ok(j.message.length > 24)
        assert.ok(f.scheme[5])
        assert.notEqual(j.voice, j.cmd)
        assert.ok(f.phrases[j.voice])
        assert.ok(f.phrases[j.cmd])
      }
      for (const i of [2, 0, 1]) {
        assert.ok(!s.clues.includes(goal(s, f) - 3))
        s.clues.push(i)
      }
      assert.equal(goal(s, f), 6)
      const matches = f.registry.filter((r) => f.jobs.every((j) => r.signs[j.trait] === j.proof))
      assert.deepEqual(
        matches.map((r) => r.id),
        [f.culprit],
      )
      assert.deepEqual(matches[0].signs, descriptors(f.culprit))
      for (const [x, y, z] of f.route) assert.ok(Math.abs(x) < 166 && Math.abs(z) < 137 && y < 62)
      variations.add(f.scheme[0] + f.culprit)
    }
    assert.equal(variations.size, 40)
  })
}
