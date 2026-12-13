// On the table one unit is about a wing length. All play happens in the x,z plane.
import { random, clamp } from './cases.js'
const { sin, cos, hypot, atan2, PI, min, max } = Math
const distance = (p, q) => hypot(p.x - q.x, p.z - q.z)
const spot = (x, z) => ({ x, z })
const turn = (a, b, f) => a + atan2(sin(b - a), cos(b - a)) * f

export function prowl(seed, level, friends = 0, emit = () => {}) {
  const roll = random(seed + level * 997)
  const flip = roll() < 0.5 ? 1 : -1
  const home = spot(-6.62, flip * 2.63)
  const parcel = (x, z, type = 'note') => ({ ...spot(x, flip * z), type, taken: false })
  const goods = [
    [parcel(6.25, -2.2)],
    [parcel(1.9, -2.73), parcel(5.9, 2.4)],
    [parcel(-3.7, -2.73, 'key'), parcel(6.37, 0.15)],
  ][level]
  const money = [
    parcel(-6.37, -1.86, 'coin'),
    parcel(-0.6, 2.55, 'coin'),
    parcel(6.28, level === 1 ? -2.27 : level === 0 ? 2.25 : -2.49, 'coin'),
  ]
  money[0].z += roll() - 0.5
  money[1].x = level === 0 ? 2.1 + roll() * 0.96 : roll() * 2 - 1
  const start = (i) => ({
    ...spot(i ? 4.4 : -0.05, flip * (i ? -1.86 : -0.31)),
    yaw: i ? 1.25 : 2.14,
    state: 'creep',
    timer: 0,
    cooldown: i ? 2 : 1,
    jump: 0,
    idx: i,
  })
  const g = {
    level,
    home,
    goods,
    money,
    cats: Array.from({ length: level === 2 ? 2 : 1 }, (_, i) => start(i)),
    bird: { ...home, yaw: 1.2, vx: 0, vz: 0 },
    time: 0,
    started: false,
    done: false,
    reset: 0,
    misses: 0,
    cry: 0,
    recharge: 3.85 - friends * 0.38,
    aim: null,
    barks: 0,
    get coins() {
      return money.filter((v) => v.taken).length
    },
    get held() {
      return goods.filter((v) => v.taken).length
    },
    get goal() {
      return goods.find((v) => !v.taken) ?? home
    },
    get score() {
      return max(10, Math.round(600 + g.coins * 300 - g.misses * 75 - g.time * 9))
    },
    bark() {
      if (g.cry > 0 || g.reset > 0 || g.done) return
      g.started = true
      g.cry = g.recharge
      g.barks++
      for (const c of g.cats) {
        c.state = 'flee'
        c.timer = 1.58
        c.cooldown = 2.12
        c.jump = 0
        const sign = c.x < g.bird.x ? -1 : 1
        c.target = spot(sign * 7, (c.z < g.bird.z ? -1 : 1) * 3.18)
      }
      emit('bark', g.bird)
    },
    move(x, z) {
      if (g.done || g.reset > 0) return
      g.aim = spot(clamp(x, -7.4, 7.4), clamp(z, -3.8, 3.8))
      g.started = true
    },
    step(dt, x = 0, z = 0) {
      if (g.done) return
      if (g.reset > 0) {
        g.reset = max(0, g.reset - dt)
        if (!g.reset) {
          Object.assign(g.bird, home, { vx: 0, vz: 0, yaw: 1.2 })
          g.cats.forEach((c, i) => Object.assign(c, start(i)))
          g.started = false
          g.aim = null
          g.cry = 0
        }
        return
      }
      if (x || z) {
        g.aim = null
        g.started = true
      }
      if (!g.started) return
      const b = g.bird
      if (g.aim) {
        const d = distance(g.aim, b)
        if (d > 0.08) {
          x = (g.aim.x - b.x) / max(0.6, d)
          z = (g.aim.z - b.z) / max(0.6, d)
        } else g.aim = null
      }
      let v = 6.3 / max(1, hypot(x, z)),
        k = 1 - Math.exp(-dt * 14)
      b.vx += (x * v - b.vx) * k
      b.vz += (z * v - b.vz) * k
      if (x || z) b.yaw = turn(b.yaw, atan2(x, -z), k)
      b.x = clamp(b.x + b.vx * dt, -7.41, 7.41)
      b.z = clamp(b.z + b.vz * dt, -3.8, 3.8)
      g.cry = max(0, g.cry - dt)
      g.time += dt
      if (level === 1) {
        goods[0].x = 1.9 + sin(g.time * 1.61) * 1.57
        goods[1].z = flip * (1.76 + cos(g.time * 1.83) * 1.32)
      }
      for (const p of [...money, ...goods]) {
        if (p.taken || distance(p, b) > 1.04) continue
        if (level === 2 && p === goods[1] && !goods[0].taken) continue
        p.taken = true
        emit(p.type === 'coin' ? 'coin' : 'grab', p)
      }
      if (g.goal === home && distance(b, home) < 1.29) {
        g.done = true
        emit('done', home)
        return
      }
      for (const c of g.cats) {
        const d = distance(b, c)
        c.timer = max(0, c.timer - dt)
        c.cooldown = max(0, c.cooldown - dt)
        const easy = max(0.42, 1 - g.misses * 0.14)
        let speed = (2.2 + level * 0.43) * easy
        let target = spot(b.x + b.vx * 0.14, b.z + b.vz * 0.14)
        if (c.state === 'stalk') {
          if (!c.timer) {
            c.state = 'pounce'
            c.timer = 0.32
            c.from = spot(c.x, c.z)
            emit('pounce', c)
          }
          continue
        } else if (c.state === 'pounce') {
          const p = 1 - c.timer / 0.32
          c.x = c.from.x + (c.target.x - c.from.x) * p
          c.z = c.from.z + (c.target.z - c.from.z) * p
          c.jump = sin(PI * p)
          if (c.timer) continue
          c.state = 'rest'
          c.timer = 0.72
          c.cooldown = 1.49
          if (distance(c, b) < 1.39) {
            g.reset = 1.17
            g.misses++
            emit('caught', b)
            return
          } else emit('miss', c)
          continue
        } else if (c.state === 'rest' || c.state === 'flee') {
          if (!c.timer) c.state = 'creep'
          else if (c.state === 'rest') continue
          else {
            target = c.target
            speed = 6.45
          }
        } else if (!c.cooldown && d < 4.43 && g.misses < 4) {
          c.state = 'stalk'
          c.timer = 0.48 + 0.06 * g.misses
          c.target = spot(clamp(b.x + b.vx * 0.28, -7.4, 7.4), clamp(b.z + b.vz * 0.28, -3.8, 3.8))
          c.yaw = atan2(c.target.x - c.x, c.z - c.target.z)
          emit('hiss', c)
          continue
        } else if (d < 0.92 && g.time > 1.04 && g.misses < 5) {
          g.reset = 1.17
          g.misses++
          emit('caught', b)
          return
        }
        const len = distance(c, target)
        if (len > 0.001) {
          const f = min((dt * speed) / len, 1)
          c.yaw = turn(c.yaw, atan2(target.x - c.x, c.z - target.z), k)
          c.x = clamp(c.x + (target.x - c.x) * f, -7.44, 7.44)
          c.z = clamp(c.z + (target.z - c.z) * f, -3.8, 3.8)
        }
      }
    },
  }
  return g
}
