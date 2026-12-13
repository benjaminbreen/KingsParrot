import { clamp, random } from './cases.js'

// Positions use a paper plane facing the camera. One unit is the same distance
// on either axis. A change of orientation folds the whole path into the new box.
const { hypot, sin, cos, PI } = Math
const length = (a, b) => hypot(a.x - b.x, a.y - b.y)
export function enclosed(p, nodes) {
  let inside = false
  for (let i = 0, j = nodes.length - 1; i < nodes.length; j = i++) {
    const a = nodes[i],
      b = nodes[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      inside = !inside
  }
  return inside
}

export function newHunt(seed, level) {
  const roll = random(seed ^ ((level + 1) * 4389))
  const count = 5 + level * 2
  const g = {
    level,
    count,
    got: 0,
    score: 0,
    bestLoop: 0,
    mistakes: 0,
    time: 0,
    left: 55 - level * 5,
    started: false,
    done: false,
    frozen: 0,
    cooldown: 0,
    x: 0,
    y: 2.35,
    yaw: 0,
    roll: 0,
    speed: 0,
    width: 7,
    height: 4,
    moths: [],
    thread: [],
    path: [],
    bursts: [],
    events: [],
    notice: '',
    life: 0,
  }
  function pin(p) {
    p.x = clamp(p.x, -g.width, g.width)
    p.y = clamp(p.y, -g.height, g.height)
    return p
  }
  const point = () => ({ x: g.x, y: g.y })
  // The first pair always offers a double catch. The rest vary with the plot.
  for (let i = 0; i < count + level; i++) {
    const ink = i >= count,
      j = ink ? i - count : i
    let x, y
    if (ink) {
      x = level === 1 ? 0 : j ? -0.27 : 0.37
      y = j ? -0.27 : 0.13
    } else if (i < 2) {
      x = i ? -0.235 : -0.4
      y = i ? -0.33 : -0.41
    } else {
      const angle = ((j - 2 + roll() * 0.38) * PI * 1.53) / (count - 2) - PI * 0.57
      x = 0.73 * cos(angle)
      y = 0.695 * sin(angle)
      if (y > 0.46 && Math.abs(x) < 0.34) x = x < 0 ? -0.34 : 0.34
    }
    const m = {
      x: 0,
      y: 0,
      u: x,
      v: y,
      f: roll() * PI * 2,
      a: roll() * PI * 2,
      ink,
      found: false,
      rate: 0.68 + 0.49 * roll(),
    }
    g.moths.push(m)
  }
  function move(t) {
    for (const [i, m] of g.moths.entries()) {
      const f = m.f + t * m.rate * (1 + 0.26 * level)
      const u = m.ink ? 0.42 : i < 2 ? 0.034 : 0.082 + level * 0.025
      m.x = g.width * (m.u + u * cos(f))
      m.y = g.height * (m.v + u * sin(f * 1.29 + m.a))
      if (i < 2) {
        const k = i === 0 ? -1 : 1
        m.x += k * Math.max(0, 0.65 - g.width * 0.0825)
        m.y += k * 0.19
      }
    }
  }
  let flight = 0
  const thread = g.thread
  const newThread = () => {
    thread.length = 0
    thread.push(point())
  }
  move(0)
  newThread()
  g.resize = (w, h) => {
    if (g.width === w && g.height === h) return
    for (const p of [g, ...g.path, ...thread]) {
      p.x *= w / g.width
      p.y *= h / g.height
    }
    g.width = w
    g.height = h
    g.bursts.length = 0
    move(flight)
  }
  g.aim = (x, y) => {
    const p = pin({ x, y })
    if (g.path.length && length(g.path.at(-1), p) < 0.07) return
    // Preserve tight turns even when a finger moves faster than the macaw.
    if (g.path.length > 80) g.path = g.path.filter((_, i) => i % 2 === 1)
    g.path.push(p)
  }
  function note(text, event) {
    g.life = 1.24
    g.notice = text
    g.events.push(event)
  }
  g.bell = () => {
    if (g.cooldown > 0 || g.done || !g.started) return
    g.frozen = 3.2
    g.cooldown = 10
    note(level ? 'Ink asleep' : 'Time stands still', 'chime')
  }
  function close(index) {
    const loop = thread.slice(index)
    loop.push(point())
    const inside = g.moths.filter((m) => !m.found && enclosed(m, loop))
    if (!inside.length) return false
    const spoiled = !g.frozen && inside.some((m) => m.ink)
    const catchable = inside.filter((m) => !m.ink)
    const n = catchable.length
    if (!spoiled && !n) return false
    if (spoiled) {
      g.mistakes++
      g.left = Math.max(0, g.left - 3)
      note('Ink stain   −3 s', 'miss')
    } else {
      g.got += n
      const gain = n * (100 + 50 * (n - 1))
      g.score += gain
      g.bestLoop = Math.max(g.bestLoop, n)
      for (const m of catchable) m.found = true
      note((n > 1 ? n + ' in one loop   ' : '') + '+' + gain, n > 1 ? 'chord' : 'silk')
      if (g.got === count) {
        g.score += Math.ceil(g.left) * 10
        g.done = true
      }
    }
    g.bursts.push({ loop, spoiled, age: 0, stars: spoiled ? inside : catchable })
    newThread()
    return true
  }
  function trace() {
    if (length(g, thread.at(-1)) < 0.048) return
    let total = length(g, thread.at(-1)),
      crossed = false
    for (let i = thread.length - 2; i >= 0; i--) {
      total += length(thread[i + 1], thread[i])
      if (total > 14.7) {
        thread.splice(0, i + 1)
        break
      }
      if (total > 1.6 && length(g, thread[i]) < 0.34) {
        if (close(i)) return
        if (length(g, thread[i]) < 0.12) crossed = true
      }
    }
    if (crossed) newThread()
    else thread.push(point())
  }
  function step(dt, dx, dy) {
    if (g.done) return
    const a = hypot(dx, dy)
    if (a > 0) g.path.length = 0
    if (!g.started && !a && !g.path.length) return
    g.started = true
    g.time += dt
    g.life = Math.max(0, g.life - dt)
    g.cooldown = Math.max(0, g.cooldown - dt)
    g.frozen = Math.max(0, g.frozen - dt)
    if (!g.frozen) {
      g.left = Math.max(0, g.left - dt)
      flight += dt
      move(flight)
    }
    for (const b of g.bursts) b.age += dt
    while (g.bursts[0]?.age > 0.65) g.bursts.shift()
    const before = point()
    if (a > 0) {
      g.x += (dx / a) * dt * 6.1
      g.y += (dy / a) * dt * 6.1
      pin(g)
    } else if (g.path.length) {
      let budget = dt * Math.min(12, 7.4 + g.path.length * 0.24)
      while (g.path.length && budget > 0 && !g.done) {
        const p = g.path[0],
          d = length(g, p)
        if (d <= budget) {
          g.x = p.x
          g.y = p.y
          g.path.shift()
          trace()
        } else {
          g.x += ((p.x - g.x) * budget) / d
          g.y += ((p.y - g.y) * budget) / d
        }
        budget -= d
      }
    }
    g.speed = length(g, before) / dt
    if (g.speed > 0.001 && !g.done) {
      const yaw = Math.atan2(g.x - before.x, before.y - g.y)
      const turn = Math.atan2(sin(yaw - g.yaw), cos(yaw - g.yaw))
      g.yaw += turn * (1 - Math.exp(-dt * 32))
      g.roll += (clamp(turn, -1, 1) - g.roll) * (1 - Math.exp(-dt * 14))
      trace()
    } else g.roll *= Math.exp(-dt * 9)
    if (g.left <= 0) g.done = true
  }
  g.step = (dt, dx = 0, dy = 0) => {
    const n = Math.max(1, Math.ceil(dt * 90))
    for (let i = 0; i < n; i++) step(dt / n, dx, dy)
  }
  return g
}
