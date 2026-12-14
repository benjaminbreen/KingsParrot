// Explicit opt-in, with isolated saves. The CLI advances the very same tick
// and keyboard state as the live game, skipping only intermediate GPU draws.
export const options = new URLSearchParams(location.search)
export const labCity = ['lisbon', 'london'].includes(options.get('lab')) ? options.get('lab') : null
export const manual = !!labCity && options.has('step')
export function installLab(read, advance) {
  const overlay = document.createElement('pre')
  overlay.id = 'instruments'
  overlay.style.cssText =
    'position:fixed;z-index:20;left:14px;top:23%;background:#041317e6;color:#ebf7da;padding:12px 15px;font:12px/1.5 monospace;pointer-events:none;border-left:2px solid #d7b76b'
  overlay.hidden = manual
  document.body.append(overlay)
  let stuck = 0,
    worst = 0,
    counter = 0,
    travel = 0,
    initial,
    worstFrame = 0
  const trace = []
  const reset = () => {
    trace.length = 0
    stuck = worst = counter = travel = worstFrame = 0
    initial = read().engine.pos.clone()
  }
  const coords = () => {
    const { engine: e, mode, seed, near, objective, delivered } = read()
    const { x, y, z } = e.pos
    return {
      mode,
      seed,
      objective,
      near,
      delivered,
      x,
      y,
      z,
      yaw: e.yaw,
      speed: e.speed,
      auto: e.auto,
      cruise: e.cruise,
      keys: [...e.keys],
      ...e.instruments(),
    }
  }
  function capture(dt, rendered, ms) {
    const { engine: e, mode } = read()
    if (!initial) reset()
    const d = e.pos.distanceTo(initial)
    const held = e.keys.has('KeyW') || e.keys.has('ArrowUp') || e.drive || e.auto || e.cruise
    stuck = held && mode === 'fly' && Math.abs(e.speed) > 5 && d < dt ? stuck + dt : 0
    worst = Math.max(worst, stuck)
    worstFrame = Math.max(worstFrame, ms * 0.001)
    travel += d
    initial.copy(e.pos)
    if (++counter % 5 !== 1 && !(manual && rendered)) return
    const p = coords()
    trace.push({ ...p, dt, ms, rendered, frame: counter, travel, stuck })
    if (trace.length > 1200) trace.splice(0, 100)
    if (overlay.hidden) return
    const fmt = (n) => n.toFixed(1)
    overlay.style.borderColor = stuck > 0.4 ? '#ff6550' : '#d7b76b'
    overlay.textContent = [
      'FLIGHT LAB  /  ' + labCity + '  ' + p.seed + '  ·  ' + p.mode,
      'x ' + fmt(p.x) + '   y ' + fmt(p.y) + '   z ' + fmt(p.z) + '   yaw ' + fmt(p.yaw),
      'speed ' + fmt(p.speed) + ' m/s    floor ' + fmt(p.ground) + '   roof ' + fmt(p.floor),
      'ground tiles ' + p.tiles + '   scenery ' + p.detail + '   queue ' + p.queue,
      p.calls +
        ' draws   ' +
        Math.round(p.triangles / 1000) +
        'k tris    ' +
        p.geometries +
        ' geometries',
      Math.round(ms) + ' ms   ' + Math.round(travel) + ' m    longest stall ' + fmt(worst) + ' s',
      (stuck > 0.4 ? 'STALLED  ' : '') + (p.keys.join(' ') || '—') + (p.auto ? '   guide' : ''),
      'I hide    1 quay    2 opposite bank    3 farm',
      '4 long run    0 reset log    P save JSON',
    ].join('\n')
  }
  const api = {
    reset,
    capture,
    sample() {
      return { ...coords(), stuck, worst, travel, counter, worstFrame }
    },
    trace() {
      return trace.slice()
    },
    jump(x, y, z, yaw = Math.PI) {
      const { mode, engine: e } = read()
      if (mode !== 'fly' || e.chase >= 0)
        throw Error('Leave the activity before moving the start point.')
      e.place(x, y, z, yaw)
      reset()
    },
    advance(frames = 1, hz = 60, render = true) {
      if (!manual) throw Error('Open with &step to advance frames manually.')
      for (let i = 0; i < frames; i++) advance(1000 / hz, render && i === frames - 1)
      return api.sample()
    },
  }
  window.parrotLab = api
  window.addEventListener(
    'keydown',
    (ev) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return
      if (ev.code === 'F3' || ev.code === 'KeyI') {
        ev.preventDefault()
        overlay.hidden = !overlay.hidden
        return
      }
      if (!read().engine || read().mode !== 'fly' || read().engine.chase >= 0) return
      if (ev.code === 'Digit0') reset()
      const points = [
        null,
        [-66, 32, 55],
        [-73, 32, labCity === 'london' ? 191 : 253],
        [-66, 33, 386],
        [1330, 52, 1480],
      ]
      if (/^Digit[1-4]$/.test(ev.code)) {
        ev.stopImmediatePropagation()
        api.jump(...points[+ev.code.at(-1)])
      }
      if (ev.code === 'KeyP') {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify({ city: labCity, summary: api.sample(), trace }, null, 2)], {
            type: 'application/json',
          }),
        )
        a.download = 'flight-' + labCity + '.json'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      }
    },
    true,
  )
  return api
}
