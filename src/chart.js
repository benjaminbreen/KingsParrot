import { bounds, corners, layout, overlap, shore } from './planning.js'

// The plan follows the playable streets, south-facing windows and quays.
// A separate backing sheet keeps the stippling and thousands of engraved
// lines stationary as the bird moves across the chart.
const sheets = new Map()
const { sin, cos, PI, round, min, max, abs } = Math
const tau = PI * 2,
  width = 1280,
  height = 850
const X = (x) => 640 + x * 3.225,
  Y = (z) => 34 + (157 + z) * 2.82
const ink = '#173b3b',
  sepia = '#70513b',
  scarlet = '#ab321b',
  ochre = '#d19a43',
  vellum = '#ffedc1'
const roman = 'Georgia, serif'
function tools(c) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  function path(d, fill, stroke = ink, w = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill(d)
    }
    if (stroke) {
      c.lineWidth = w
      c.strokeStyle = stroke
      c.stroke(d)
    }
  }
  function line(p, stroke = ink, w = 1, fill) {
    const d = new Path2D()
    d.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) d.lineTo(p[i], p[i + 1])
    if (fill) d.closePath()
    path(d, fill, stroke, w)
  }
  function rect(x, y, w, h, fill, stroke, lineWidth = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fillRect(x, y, w, h)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = lineWidth
      c.strokeRect(x, y, w, h)
    }
  }
  function circle(x, y, r, fill, stroke, w) {
    const d = new Path2D()
    d.arc(x, y, r, 0, tau)
    path(d, fill, stroke, w)
  }
  function type(txt, x, y, font, col = ink, halo, width = 4) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = font
    if (halo) {
      c.lineWidth = width
      c.strokeStyle = halo
      c.strokeText(txt, x, y)
    }
    c.fillStyle = col
    c.fillText(txt, x, y)
  }
  return { path, line, rect, circle, type }
}
function makeSheet(city, sites) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const g = c.getContext('2d', { willReadFrequently: true })
  const l = city === 'lisbon',
    plan = layout(city),
    project = ([x, z]) => [X(x), Y(z)],
    bank = plan.water.map(project),
    riverTop = min(...bank.map((p) => p[1]))
  let seed = l ? 1709 : 1665
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const choose = (a) => a[Math.floor(rnd() * a.length)]
  const { path, line, rect, circle, type } = tools(g)
  const umber = '#795931',
    fine = '#364a40',
    light = '#f5e1b1'
  rect(0, 0, width, height, '#e9d7ae')
  g.save()
  g.beginPath()
  g.rect(24, 24, width - 48, height - 48)
  g.clip()
  function wash(x, y, r, tint) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r)
    fill.addColorStop(0, tint)
    fill.addColorStop(1, tint.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, fill)
  }
  for (let i = 0; i < 280; i++) {
    wash(
      width * rnd(),
      height * rnd(),
      80 + 100 * rnd(),
      choose(['#b9a45536', '#9d875317', '#ffffdb60']),
    )
  }
  // Short curves in the water break around the piles and walled quay.
  g.save()
  g.beginPath()
  g.moveTo(0, height)
  for (const p of bank) g.lineTo(...p)
  g.lineTo(width, height)
  g.closePath()
  g.clip()
  const river = g.createLinearGradient(0, riverTop, 0, height)
  river.addColorStop(0, '#739f97')
  river.addColorStop(0.23, '#a2bcb0')
  river.addColorStop(1, '#c4d1b7')
  rect(0, riverTop, width, height - riverTop, river)
  for (let y = riverTop + 4; y < height; y += 4) {
    for (let x = -70; x < width; ) {
      const len = 6 + 70 * rnd(),
        v = 3 * rnd()
      const d = new Path2D()
      d.moveTo(x, y + v)
      d.bezierCurveTo(x + len * 0.4, y + v + 1.6, x + len * 0.6, y + v - 2.8, x + len, y + v)
      path(d, null, choose(['#23494177', '#fff4c0a8', '#42655d8c']), 0.36 + 0.81 * rnd())
      x += len + rnd() * 14
    }
  }
  for (let i = 0; i < 1000; i++) {
    const x = rnd() * width,
      y = riverTop + rnd() * (height - riverTop)
    line([x, y, x + 3, y - 1, x + 7, y, x + 9, y - 0.6], i % 3 ? '#376a5a7a' : '#fbefbfaa', 0.64)
  }
  for (let k = 1; k < 7; k++)
    line(
      bank.flatMap(([x, y]) => [x, y + k * 2.8 + rnd()]),
      k % 2 ? '#295955af' : '#fdf0b999',
      0.78,
    )
  g.restore()
  // The larger public buildings are cut as elevations, like the churches
  // on seventeenth-century bird's-eye plans.
  function house(x, y, w, h, kind = '') {
    const stage = kind === 'site',
      church = kind === 'church'
    const roof = stage
      ? '#b9774d'
      : l
        ? choose(['#d49466', '#bc7e54', '#d6a67a', '#c6855c'])
        : choose(['#a7a28b', '#a09d85', '#97977f', '#b6ab8c'])
    const slope = h * (l ? 0.5 : 0.63),
      hipped = l || stage
    const edge = hipped ? min(w * 0.22, h * 0.4) : 0
    const base = y + h * 0.48,
      top = base - h
    const ridge = top + slope * 0.21,
      step = top + slope
    line(
      [
        x - w / 2,
        base,
        x + w / 2,
        base,
        x + w / 2 + 6,
        base - 5,
        x + w / 2 + 6,
        top - 1,
        x - w / 2 + 5,
        top - 1,
      ],
      null,
      0,
      '#87765091',
    )
    rect(x - w / 2, step, w, base - step, '#efe2bc', fine, 0.95)
    const cols = max(3, Math.floor(w / 6.4))
    for (let i = 0; i < cols; i++) {
      const left = x - w / 2 + (w * (i + 0.5)) / cols
      rect(left - 1, step + 2, 2, 3, '#4f5041')
      if (base - step > 10) rect(left - 1, step + 7, 2, base - step - 8, '#877151')
    }
    if (!l && !stage) line([x - w / 2, step + 6, x + w / 2, step + 6], umber, 0.65)
    const e = x - w / 2,
      f = x + w / 2
    line([e, step, e + edge, top, f - edge, top, f, step], fine, 1, roof)
    line([e, step, e + edge * 1.8, ridge, f - edge * 1.8, ridge, f, step], sepia, 0.86)
    for (let j = 0; j < w - 5; j += 2 + rnd() * 1.2) {
      const u = (j + 2) / w
      line(
        [e + edge * 1.8 + (w - edge * 3.6) * u, ridge + 1, e + w * u, step - 1],
        l ? '#663a2d9e' : '#283e39ae',
        0.6,
      )
    }
    if (l) {
      for (let j = 3; j < step - ridge; j += 3.4) {
        const m = (1 - j / (step - ridge)) * edge * 1.8
        line([e + m, ridge + j, f - m, ridge + j], '#94583585', 0.56)
      }
    } else {
      for (let i = 0; i < w / 28; i++) {
        const ax = e + 5 + i * 20 + 4 * rnd()
        rect(ax, top - 3, 3, 6, '#b39772', fine, 0.7)
        line([ax - 1, top - 3, ax + 4, top - 3], fine, 1.2)
      }
      if (!church && !stage) line([x - 4, step - 1, x, step - 6, x + 4, step - 1], fine, 0.7, light)
    }
    if (stage) {
      const arches = Math.floor((w - 8) / 20)
      for (let i = -arches; i <= arches; i++) {
        const a = x + i * 10
        const d = new Path2D()
        d.moveTo(a - 2.8, base)
        d.lineTo(a - 2.8, base - 6)
        d.arc(a, base - 6, 2.8, PI, tau)
        d.lineTo(a + 2.8, base)
        path(d, ink, umber, 0.7)
      }
      line([x - 13, step, x, step - 7, x + 13, step], fine, 1, light)
      circle(x, step - 2.7, 1.3, scarlet)
    }
  }
  function spire(x, y, w) {
    rect(x - w / 2, y - w * 1.74, w, w * 1.74, light, fine, 1.3)
    rect(x - w * 0.46, y - w * 1.67, w * 0.24, w * 1.63, '#88785c')
    for (let i = -1; i <= 1; i++) {
      const k = x + (i * w) / 4
      rect(k - 1, y - w * 1.45, 2, w * 0.34, ink)
    }
    const top = y - w * 1.7,
      apex = y - w * (l ? 2.45 : 3.42)
    line([x - 0.61 * w, top, x, apex, x + 0.61 * w, top], fine, 1.2, l ? '#a24a34' : '#375351')
    line([x, apex, x - 0.18 * w, top, x + 0.08 * w, top], null, 1, '#e0c69891')
    line([x, apex, x, apex - 7], ink, 1.1)
    line([x - 2.5, apex - 4, x + 2.5, apex - 4], ink, 1.1)
  }
  function grove(x, y) {
    line([x, y, x + 5, y + 3], '#605f42', 0.9)
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      circle(
        x + 4 * sin(a),
        y + 3 * cos(a) - 5,
        3.4 + rnd() * 2,
        choose(['#7c8a5e', '#a3a769', '#8e9760']),
        fine,
        0.74,
      )
    }
    for (let i = 0; i < 7; i++) {
      const ax = x - 5 + 8 * rnd(),
        ay = y - 7 + 7 * rnd()
      line([ax, ay, ax + 2, ay - 2], fine, 0.57)
    }
  }
  function stall(x, y) {
    line([x - 9, y, x - 7, y - 8, x + 9, y - 8, x + 7, y], fine, 1, '#9e5d42')
    for (let i = 0; i < 3; i++) line([x + i * 5 - 7, y - 1, x + i * 5 - 5, y - 7], light, 2.5)
    rect(x - 8, y, 15, 3, '#987951', fine, 0.7)
  }
  const mix = ([x, y], [a, b], t) => [x + (a - x) * t, y + (b - y) * t]
  const length = ([x, y], [a, b]) => Math.hypot(a - x, b - y)
  // The hatching follows each house's own ridge. The two exposed walls
  // drop from the eaves to the exact four corners used for flight.
  function roof(lot) {
    const { gable, h, small, rise } = lot
    const lift = 0.5 * h,
      base = corners(lot).map(project)
    if (gable) base.push(base.shift())
    const eaves = base.map(([x, y]) => [x - lift * 0.23, y - lift])
    const [a, b, c, d] = eaves
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        p = eaves[i],
        q = eaves[j],
        dx = q[0] - p[0],
        dy = q[1] - p[1]
      if (dx - dy * 0.23 < 0) continue
      line([...p, ...q, ...base[j], ...base[i]], fine, 0.74, dy > 0 ? '#af926a' : '#efe1b8')
      const n = Math.floor(abs(dx - 0.23 * dy) / 5)
      for (let k = 0; k < n; k++) {
        const [x, y] = mix(p, q, (k + 0.5) / n)
        line([x + 0.23, y + 1, x + lift * 0.15, y + lift * 0.67], '#403d32', 1.35)
      }
      if (!l && h > 12) line([...mix(p, base[i], 0.69), ...mix(q, base[j], 0.69)], fine, 0.8)
    }
    const near = mix(a, d, 0.5),
      far = mix(b, c, 0.5)
    const hip = gable ? 0 : (l ? 0.34 : 0.16) * min(1, lot.d / lot.w)
    const crest = (u) => {
      const [x, y] = mix(near, far, u)
      return [x - rise * 0.15, y - rise * 0.65]
    }
    const left = crest(hip),
      right = crest(1 - hip)
    const tile = l
      ? choose(['#d28b58', '#d3a072', '#c3774e', '#dc995f'])
      : choose(['#a89e82', '#b6ac8e', '#939689', '#a2a48f', '#ae8865'])
    line([...a, ...b, ...c, ...d], fine, 0.92, tile)
    for (const [u, v, r, s] of [
      [a, b, left, right],
      [c, d, right, left],
    ]) {
      const shaded = v[0] - u[0] + v[1] - u[1] > 0
      line([...u, ...v, ...s, ...r], fine, 0.68, shaded ? '#4f3c3046' : '#fff0b82e')
      const n = Math.ceil(length(u, v) / (shaded ? 2.35 : 3.35))
      for (let k = 1; k < n; k++) {
        const t = (k + 0.2 * rnd()) / n
        line([...mix(u, v, t), ...mix(r, s, t)], shaded ? '#34322cb3' : '#72523b9e', 0.58)
      }
      if (l && !small)
        for (const t of [0.33, 0.66]) line([...mix(u, r, t), ...mix(v, s, t)], '#822d2199', 0.56)
    }
    for (const [u, v, r] of [
      [b, c, right],
      [d, a, left],
    ]) {
      if (gable && v[0] - u[0] < 0.23 * (v[1] - u[1])) continue
      line([...u, ...v, ...r], fine, 0.7, gable ? '#edd7ab' : '#66432a42')
      if (gable) line([...mix(u, v, 0.5), ...r], fine, 0.7)
    }
    line([...left, ...right], l ? '#793522' : ink, 0.94)
    if (!l && !small && lot.salt % 3) {
      const [x, y] = mix(left, right, lot.salt % 2 ? 0.19 : 0.83)
      rect(x - 1.4, y - 4.2, 2.9, 5.4, '#c4936f', fine, 0.67)
      line([x - 2.1, y - 4.2, x + 2.1, y - 4.2], fine, 1.1)
    }
  }

  // Pale lanes join cleanly at intersections. Draw the kerbs first,
  // then the road surfaces and the figures walking along their axes.
  for (const [name, polygon] of plan.squares) {
    const garden = /garden|churchyard/i.test(name)
    line(polygon.map(project).flat(), '#97764f95', 0.86, garden ? '#acac72aa' : '#e4c18e88')
  }
  for (const [tint, extra] of [
    ['#997852', 1.6],
    ['#fff0c4', 0],
  ]) {
    for (const [, breadth, points] of plan.roads)
      line(points.map(project).flat(), tint, breadth * 2.97 + extra)
  }
  for (const road of plan.streets) {
    const { x, z, u, v, w, d } = road
    for (let i = 0; i < w * 0.81; i++) {
      const a = (rnd() - 0.5) * w,
        b = (rnd() - 0.5) * (d - 1)
      const px = X(x + a * u - b * v),
        py = Y(z + a * v + b * u)
      line([px, py, px + 2.3 * u, py + 2.1 * v], '#664b307f', 0.61)
      if (rnd() < 0.099) {
        line([px, py, px + 3.2, py - 1.2], '#8163419e', 0.92)
        line([px, py, px + 0.2, py - 2.1], rnd() < 0.25 ? scarlet : '#66473c', 1.18)
        circle(px + 0.3, py - 3.1, 0.86, ink)
      }
    }
  }
  const lots = plan.lots.filter((p) => p.z1 > -162 && p.x1 > -193 && p.x0 < 193)
  for (const lot of lots)
    line(
      corners(lot)
        .map(project)
        .flatMap(([x, y]) => [x + lot.h * 0.28, y + 2]),
      null,
      0,
      '#6648274a',
    )
  for (const lot of lots.sort((a, b) => a.z1 - b.z1)) roof(lot)
  for (const [x, z] of plan.trees) grove(X(x), Y(z))
  for (const [a, b] of plan.churches) {
    const x = X(a),
      y = Y(b)
    house(x, y, 55, 52, 'church')
    if (l) {
      spire(x - 22, y + 26, 13)
      spire(x + 22, y + 26, 13)
    } else spire(x, y + 7, 13)
    for (let k = 0; k < 4; k++) grove(x - 32, y + 28 - 13 * k)
  }
  for (const site of sites) {
    const x = X(site.x),
      y = Y(site.baseZ ?? plan.sites[site.id][1])
    if (site.id === 6) {
      for (let j = -1; j <= 1; j++) grove(x + j * 16, y + 15)
      spire(x, y + 16, 19)
    } else {
      house(x, y, 72, 44, 'site')
      if (l && site.id === 0) spire(x - 30, y + 7, 12)
      if (!l && site.id === 4) spire(x + 25, y + 6, 12)
      line([x - 17, y - 20, x - 17, y - 37, x - 4, y - 34, x - 17, y - 31], ink, 0.86, scarlet)
    }
  }
  // Follow each break in the quay, including the stairs and the gaps
  // between working wharves. The long bridge and palace have clear berths.
  line(
    bank.flatMap(([x, y]) => [x, y - 3]),
    '#b89463',
    6,
  )
  line(bank.flat(), ink, 2)
  for (let i = 1; i < bank.length; i++) {
    const p = bank[i - 1],
      q = bank[i],
      n = Math.ceil(length(p, q) / 5)
    for (let j = 0; j < n; j++) {
      const [x, y] = mix(p, q, j / n)
      line([x, y - 1, x + 2, y - 5], fine, 0.78)
    }
  }
  for (let i = -9; i <= 9; i++) {
    const u = i * 20 + rnd() * 5 - 2
    if (l ? u > -37 && u < 32 : (u < -121 && u > -150) || (u > 92 && u < 182)) continue
    const x = X(u),
      y = Y(shore(city, u))
    if (i % 4 === 0) {
      stall(x, y - 6)
      continue
    }
    const steps = i % 3 === 0,
      n = steps ? 4 : 6 + round(rnd() * 5)
    rect(x - 8, y, 16, n * 4, steps ? '#dac59e' : '#b59669', fine, 1)
    for (let j = 0; j <= n; j++) {
      line([x - 8, y + j * 4, x + 8, y + j * 4], fine, 0.62)
      if (!steps && j % 2 === 0) for (const s of [-1, 1]) circle(x + s * 8, y + j * 4, 1.7, ink)
    }
    const k = y + n * 2 - 9
    line(
      [x + 15, k + 17, x + 20, k + 6, x + 25, k + 17, x + 22, k + 27, x + 16, k + 27],
      fine,
      1,
      '#937550',
    )
    if (i % 2) line([x + 20, k + 13, x + 20, k + 1, x + 32, k + 19, x + 20, k + 17], ink, 0.83, vellum)
  }
  function walls(points) {
    const ring = points.map(project)
    line(ring.flat(), ink, 1.5, '#d7c48e')
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i],
        q = ring[(i + 1) % ring.length]
      line([...p, ...q], ink, 8.5)
      line([...p, ...q], '#ac8959', 6.6)
      line([p[0], p[1] - 2, q[0], q[1] - 2], light, 2.7)
      const n = Math.ceil(length(p, q) / 5)
      for (let j = 0; j < n; j++) {
        const [x, y] = mix(p, q, j / n)
        rect(x - 1.3, y - 5.4, 2.6, 2.8, light, sepia, 0.6)
      }
    }
  }
  function turret(u, z, size, tall = false) {
    const x = X(u),
      y = Y(z) + 5,
      w = size / 2
    const h = tall ? size * 1.26 : size * 0.94
    rect(x - w, y - h, size, h, '#ecd6a7', fine, 1.2)
    rect(x + w / 3, y - h, w * 0.62, h, '#ad9067')
    for (const s of [-1, 1]) line([x + (s * w) / 3, y - h + 4, x + (s * w) / 3, y - h + 7], fine, 1.55)
    if (l) {
      rect(x - w, y - h - 2, size, 3.8, vellum, fine, 0.8)
      for (let j = -2; j <= 2; j++) rect(x + (j * size) / 5 - 1.2, y - h - 4, 2.4, 3, light, fine, 0.6)
    } else {
      line([x - w - 1, y - h, x, y - h - w, x + w + 1, y - h], ink, 0.87, '#637467')
      line([x - w + 1, y - h - 1, x, y - h - w], light, 0.86)
    }
    if (tall) line([x, y - h - 2, x, y - h - 22, x + 16, y - h - 18, x, y - h - 13], ink, 0.96, scarlet)
  }
  if (l) {
    // Castelo de São Jorge and the arcaded gallery of the Paço da Ribeira.
    const ring = [
      [100, -153],
      [152, -153],
      [152, -137],
      [100, -137],
    ]
    line(
      [
        X(86),
        Y(-164),
        X(166),
        Y(-164),
        X(163),
        Y(-129),
        X(147),
        Y(-124),
        X(95),
        Y(-126),
        X(87),
        Y(-130),
      ],
      fine,
      1,
      '#b1ab6f',
    )
    walls(ring)
    for (const p of [...ring, [116, -137], [134, -137], [127, -153]]) turret(...p, 16)
    turret(121, -146, 21, true)
    for (let i = 0; i < 6; i++) grove(X(96 + 11 * i), Y(-130))
    for (const [x, z] of [
      [3, 26],
      [12, 26],
      [21, 26],
      [17, 10],
    ])
      stall(X(x), Y(z))
    for (let i = -3; i <= 3; i++) {
      stall(X(103 + i * 9), Y(19))
      stall(X(103 + i * 9), Y(35))
    }
    house(X(-2.5), Y(-2), 118, 36, 'site')
    const a = X(-20.25),
      b = Y(39)
    for (let j = 4; j > 0; j--) house(X(-16.35), b - j * 21, 29, 22)
    house(a, b + 4, 54, 43, 'site')
    line([a - 28, b - 5, a - 10, b - 32, a + 10, b - 32, a + 28, b - 5], ink, 1.2, '#486367')
    line([a, b - 32, a, b - 57, a + 18, b - 51, a, b - 46], ink, 1, scarlet)
    for (let i = -2; i <= 2; i++) rect(a + i * 9 - 2, b + 2, 4, 8, ink)
  } else {
    for (const [x, z] of [
      [-46, -56],
      [-38, -56],
      [-30, -56],
      [-78, 33],
      [-84, 33],
    ])
      stall(X(x), Y(z))
    // Follow the same moat, wharf and gate as the model in tower.js.
    const outer = [
      [99, 25],
      [108, -12],
      [135, -19],
      [165, -11],
      [171, 31],
      [150, 36],
      [116, 32],
    ]
    const inner = [
      [110, 23],
      [113, -7],
      [137, -12],
      [160, -7],
      [163, 26],
      [145, 31],
      [118, 27],
    ]
    line(outer.map(project).flat(), ink, 2.5, '#81a8a0')
    line([...outer, outer[0]].map(project).flat(), vellum, 0.9)
    for (let i = 0; i < 130; i++) {
      const a = Math.floor(rnd() * outer.length),
        p = outer[a],
        q = outer[(a + 1) % outer.length]
      const [x, y] = project(mix(mix(p, q, rnd()), [136, 6], 0.15))
      line([x - 2, y, x + 3, y], i % 2 ? '#f8ecc586' : '#28494586', 0.75)
    }
    walls(inner)
    rect(X(98), Y(22), 39, 9, '#b98c60', fine, 1)
    for (const p of inner) turret(...p, 13)
    for (const p of [
      [125, -3, 50, 15],
      [147, -4, 48, 15],
      [155, 6, 17, 33],
      [130, 20, 32, 17],
      [117, 11, 16, 36],
      [152, 22, 32, 18],
    ])
      house(X(p[0]), Y(p[1]), p[2], p[3])
    const x = X(139),
      y = Y(8)
    rect(x - 29, y - 23, 58, 45, '#e4d5ae', fine, 1.3)
    rect(x - 29, y - 23, 58, 20, '#778285', fine, 1.2)
    for (let j = -2; j <= 2; j++) {
      for (const t of [1, 9, 16]) rect(x + j * 9 - 1.25, y + t, 2.5, 3.7, ink)
      line([x + j * 9, y - 22, x + j * 9, y - 4], ink, 0.65)
    }
    for (const h of [-4, 0, 21]) line([x - 29, y + h, x + 29, y + h], fine, 0.9)
    line([x, y - 16, x, y - 43, x + 19, y - 39, x + 1, y - 34], ink, 1.1, scarlet)
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) {
        const a = x + dx * 27,
          b = y + dz * 20
        rect(a - 5, b - 20, 10, 27, light, ink, 1)
        for (const s of [-1, 1]) rect(a + s * 2 - 0.8, b - 16, 1.6, 4, ink)
        const crown = new Path2D()
        crown.moveTo(a - 6, b - 20)
        crown.bezierCurveTo(a - 7, b - 29, a - 3, b - 25, a, b - 34)
        crown.bezierCurveTo(a + 3, b - 25, a + 7, b - 29, a + 6, b - 20)
        crown.closePath()
        path(crown, '#466069', ink, 1)
        line([a - 2.5, b - 21, a - 2, b - 26], vellum, 0.87)
        line([a, b - 32, a, b - 38, a + 4, b - 37], sepia, 0.93)
      }
    rect(X(103), Y(41), 220, 9, '#be996a', sepia, 1.1)
    for (let i = 0; i < 24; i++) circle(X(104 + 2.85 * i), Y(44.4), 1.45, ink)
    house(X(129), Y(35), 31, 21)
    for (const u of [124, 134]) turret(u, 36, 13)
    const a = X(-135),
      bridge = Y(shore(city, -135))
    rect(a - 19, bridge - 6, 38, 259, '#d3b580', ink, 1.3)
    for (const s of [-1, 1]) {
      line([a + s * 16, bridge - 4, a + s * 16, bridge + 251], sepia, 1)
      for (let j = 0; j < 7; j++) {
        const b = bridge + 15 + 30 * j
        line([a + s * 15, b - 6, a + s * 26, b, a + s * 15, b + 6], ink, 0.91, '#b18a5f')
        house(a + s * 13, bridge + 123 + j * 19, 18, 20)
      }
    }
    g.save()
    g.translate(a - 37, bridge + 102)
    g.rotate(-PI / 2)
    type('London Bridge', 0, 0, 'italic 17px ' + roman, ink, '#bdcbb1', 4)
    g.restore()
  }
  function ship(x, y, scale, flip) {
    g.save()
    g.translate(x, y)
    g.scale(scale * flip, scale)
    for (let i = 0; i < 18; i++) {
      const a = (rnd() - 0.5) * 122,
        b = 6 + rnd() * 9
      line([a, b, a + 17 * rnd(), b], i % 3 ? ink : vellum, 0.85)
    }
    line([-45, -14, -29, -10, 43, -8, 37, 4, 28, 8, -29, 8, -36, 1], ink, 1.4, '#765a3d')
    line([-46, -10, -25, -5, 47, -7], vellum, 1.3)
    line([-40, -5, -24, -1, 38, -2], ink, 1.7)
    for (let x = -32; x < 34; x += 6) rect(x, 0.6, 2.3, 2, vellum)
    line([37, -8, 64, -24], ink, 1.4)
    for (const [x, h] of [
      [-29, 42],
      [-6, 69],
      [23, 55],
    ]) {
      line([x, -7, x, -h], ink, 1.7)
      line([x, -h + 4, -40, -12, x, -h + 10, 45, -10], ink, 0.74)
      line([x, -h, x - 17, -h - 3, x - 12, -h, x - 17, -h + 3, x, -h + 4], ink, 0.64, scarlet)
      for (let i = 0; i < 2; i++) {
        const top = -h + 8 + i * (h - 18) * 0.5,
          bot = top + (h - 18) * 0.46,
          w = (h / 4) * (i === 0 ? 0.76 : 1)
        const sail = new Path2D()
        sail.moveTo(x - w, top)
        sail.lineTo(x + w, top + 2)
        sail.quadraticCurveTo(x + w - 6, bot - 5, x + w, bot)
        sail.quadraticCurveTo(x, bot + 7, x - w, bot)
        sail.quadraticCurveTo(x - w + 6, top + 4, x - w, top)
        path(sail, '#f4dfab', ink, 1.2)
        for (let n = 0; n < 4; n++)
          line([x - w + 1 + n * 2, top + 1, x - w + 4 + n * 2, bot - 1], sepia, 0.6)
      }
    }
    g.restore()
  }
  for (const [x, z, f, s] of [
    [-100, 75, -1, 0.87],
    [51, 73, 1, 0.73],
    [5, 115, -1, 1.23],
    [-76, 113, 1, 0.94],
    [-168, 105, 1, 0.84],
  ]) {
    ship(X(x), Y(z), s, f)
  }
  g.restore()
  // Alternating divisions and pin pricks around the plate.
  for (const m of [10, 13, 16, 23, 25])
    rect(m, m, width - m * 2, height - m * 2, null, ink, m === 10 || m === 23 ? 1.6 : 0.8)
  for (const [x, y, w, k] of [
    [16, 16, 1248, 0],
    [1264, 16, 818, 1],
    [1264, 834, 1248, 2],
    [16, 834, 818, 3],
  ]) {
    g.save()
    g.translate(x, y)
    g.rotate((k * PI) / 2)
    const count = round(w / 16)
    for (let i = 0; i < count; i += 2) rect((i * w) / count, 0, w / count, 7, ink)
    for (let i = 0; i < count; i++) circle(((i + 0.5) * w) / count, 3.5, 0.81, i % 2 ? ink : vellum)
    g.restore()
  }
  // Wind rose with fleur-de-lis and half-winds.
  g.save()
  g.translate(1160, 727)
  g.scale(0.91, 0.91)
  for (const [r, border, fill] of [
    [93, 2, light],
    [89, 1.1, '#eed39a'],
    [85, 1.4, '#f5e3b8'],
    [67, 1, null],
    [62, 1, null],
    [48, 1, null],
  ]) {
    circle(0, 0, r, fill, ink, border)
  }
  for (let k = 0; k < 128; k++) {
    const a = (k * tau) / 128,
      h = k % 4 ? 3 : 6
    line([sin(a) * 62, cos(a) * 62, sin(a) * (62 + h), cos(a) * (62 + h)], ink, 0.7)
  }
  for (let k = 0; k < 16; k++) {
    const a = (k * PI) / 8
    const r = k % 2 === 1 ? 42 : k % 4 === 2 ? 58 : 69
    g.save()
    g.rotate(a)
    line([0, -r, 8, -12, 0, 0, -8, -12], ink, 1.05, k % 4 === 0 ? scarlet : ink)
    line([0, -r, 0, 0, -8, -12], ink, 0.86, vellum)
    g.restore()
  }
  for (let k = 0; k < 16; k++) {
    const a = (k * PI) / 8,
      x = 76 * sin(a),
      y = -76 * cos(a)
    if (k % 4) circle(x, y, 1.65, ochre, ink, 1)
    else if (k) type([null, 'E', 'S', l ? 'O' : 'W'][k / 4], x, y + 1, 'bold 17px ' + roman, ink)
  }
  path(
    new Path2D(
      'M0 -90 C12 -81 -1 -81 2 -72 C4 -90 20 -77 8 -73 C13 -81 6 -77 3 -70 L-3 -70 C-6 -77 -13 -81 -8 -73 C-20 -77 -4 -90 -2 -72 C1 -81 -12 -81 0 -90Z',
    ),
    scarlet,
    ink,
    0.95,
  )
  circle(0, 0, 9, ochre, ink, 1.5)
  circle(0, 0, 5, scarlet, ink, 1)
  g.restore()
  // Crown and rolled cartouche.
  g.save()
  g.translate(895, 750)
  g.scale(0.83, 0.83)
  for (const s of [-1, 1]) {
    g.save()
    g.scale(s, 1)
    path(
      new Path2D(
        'M128 -53 C185 -93 219 -44 175 -28 C220 -29 206 21 172 18 C207 45 182 86 136 53 L90 41 L93 -40Z',
      ),
      '#c8a05c',
      ink,
      2,
    )
    path(
      new Path2D(
        'M152 -40 C203 -77 209 -35 171 -30 C205 -50 175 -57 155 -31 M155 33 C203 62 184 21 166 24 C199 35 148 64 149 20Z',
      ),
      vellum,
      ink,
      1.5,
    )
    for (let i = 0; i < 10; i++)
      line([150 + i * 2, -55 + i * 0.12, 148 + i * 2, -46 + i * 0.07], sepia, 0.65)
    path(
      new Path2D(
        'M148 -33 C164 -12 205 -21 184 0 C172 12 153 7 166 -4 C177 -10 166 9 183 -2 C200 -11 157 -2 148 -14Z',
      ),
      ochre,
      ink,
      1.3,
    )
    g.restore()
  }
  path(
    new Path2D(
      'M-145 -44 Q-138 -62 -111 -58 C-57 -49 -45 -73 0 -60 C45 -73 57 -49 111 -58 Q138 -62 145 -44 Q176 0 145 41 Q139 59 113 55 C78 47 47 70 0 64 C-47 70 -78 47 -113 55 Q-139 59 -145 41 Q-176 0 -145 -44Z',
    ),
    vellum,
    ink,
    2,
  )
  path(
    new Path2D(
      'M-143 -37 Q-162 -1 -142 33 M143 -37 Q162 -1 142 33 M-128 -46 L-38 -46 M128 -46 L38 -46 M-128 46 L-44 46 M128 46 L44 46',
    ),
    null,
    ink,
    1.1,
  )
  line([-19, -48, -26, -68, -10, -58, 0, -76, 10, -58, 26, -68, 19, -48], ink, 1.55, ochre)
  for (const x of [-26, 0, 26]) circle(x, x === 0 ? -76 : -68, 3.1, scarlet, ink, 1)
  rect(-20, -49, 40, 6, ochre, ink, 1.2)
  for (let i = -2; i <= 2; i++) circle(8 * i, -46, 1.77, i % 2 ? ink : scarlet)
  type(l ? 'LISBOA' : 'LONDON', 0, -8, 'bold 53px Bodoni, ' + roman)
  type(l ? '8 August 1709' : '15 February 1665', 0, 30, 'italic 23px ' + roman, scarlet)
  type('✧', 0, 52, '23px Georgia', ink)
  g.restore()
  // Linen tooth, foxing and worn edges on this sheet alone.
  for (let i = 0; i < 2700; i++) {
    const x = rnd() * width,
      y = rnd() * height
    line([x, y, x + rnd() * 4, y - 0.8], i % 3 ? '#652a1a44' : '#fff8ef99', 0.56)
  }
  const image = g.getImageData(0, 0, width, height),
    data = image.data
  for (let y = 0, n = 0; y < height; y++) {
    const row = 0.9 * (rnd() - 0.5) + 0.9 * (y % 3)
    for (let x = 0; x < width; x++, n += 4) {
      const d = min(y, height - y, x, width - x),
        burn = max(0, 1 - d / 43) ** 2
      const value = 12 * (rnd() - 0.5) + row + (x % 3) * 0.36 - 33 * burn
      data[n] += value
      data[n + 1] += value - 7 * burn
      data[n + 2] += value - 12 * burn
    }
  }
  g.putImageData(image, 0, 0)
  return c
}

export function chart(canvas, city, sites, position, yaw, focus, loot = [], route = [], cages = []) {
  const c = canvas.getContext('2d')
  const { line, circle, type } = tools(c)
  if (!sheets.has(city)) sheets.set(city, makeSheet(city, sites))
  c.save()
  c.drawImage(sheets.get(city), 0, 0)
  const points = sites.map((s) => ({ id: s.id, x: X(s.x), y: Y(s.z) }))
  const convert = ([x, , z]) => [X(x), Y(z)]
  const player = [X(position.x), Y(position.z)]
  const gates = route.map(convert)
  const obstacles = [
    ...points.map((p) => [p.x, p.y, 30]),
    ...cages.map((o) => [X(o.x), Y(o.z), 29]),
    ...gates.map(([x, y]) => [x, y, 20]),
  ]
  // When treasure or the bird sits directly over a perch, a short leader
  // keeps the numbered seal visible and the click target in its true place.
  function pin([x, y], size) {
    const clear = (a, b) => obstacles.every(([u, v, r]) => Math.hypot(a - u, b - v) > r + size)
    if (clear(x, y)) {
      obstacles.push([x, y, size])
      return [x, y]
    }
    for (let d = 18; d <= 100; d += 5) {
      for (let j = 0; j < 16; j++) {
        const a = x + d * sin((tau * j) / 16),
          b = y - d * cos((tau * j) / 16)
        if (
          a < 24 + size ||
          a > width - 24 - size ||
          b < 24 + size ||
          b > height - 24 - size ||
          !clear(a, b)
        )
          continue
        line([x, y, a, b], vellum, 4.4)
        line([x, y, a, b], ink, 1.7)
        obstacles.push([a, b, size])
        return [a, b]
      }
    }
    return [x, y]
  }
  const arrowPoint = pin(player, 26)
  const gems = loot.map((v) => pin(convert(v), 16))
  if (gates.length) {
    const pixels = gates.flat()
    line(pixels, '#fff6d5c4', 6)
    c.setLineDash([7, 6])
    line(pixels, '#036061', 3)
    c.setLineDash([])
  }
  // The footprints of lettered ribbons, leaders and street names are
  // measured in canvas pixels. Keep the chart readable on the chase, too.
  const reserved = [bounds(895, 750, 341, 138), bounds(1160, 727, 169, 171)]
  const ribbonFont = 'bold 22px ' + roman
  const segment = (x, y, a, b) =>
    bounds((x + a) / 2, (y + b) / 2, Math.hypot(a - x, b - y), 6, Math.atan2(b - y, a - x))
  const routes = gates.slice(1).map(([x, y], i) => segment(x, y, ...gates[i]))
  const ribbons = []
  for (const [i, p] of points.entries()) {
    const { id, x, y } = p
    const label = id === 6 ? sites[i].name + ' · Nest' : sites[i].name
    c.font = ribbonFont
    const w = Math.ceil(c.measureText(label).width / 2) + 18
    let best,
      score = Infinity
    for (const dy of [51, -51, 0, 70, -70, 92, -92, 115, -115, 138, -138, 161, -161]) {
      if (score < abs(dy) * 0.72) continue
      for (const f of [0, 0.4, -0.4, 0.76, -0.76, 1, -1, 1.34, -1.34]) {
        const dx = f * (w + 34)
        const ax = max(29 + w, min(width - 29 - w, x + dx)),
          ay = y + dy
        if (ay < 47 || ay > height - 47) continue
        const box = bounds(ax, ay, w * 2, 38),
          leader = segment(x, y, ax, ay)
        let value = abs(ax - x) * 0.49 + abs(dy) * 0.72 + (dy < 0 ? 9 : 0)
        if (value >= score) continue
        for (const [ox, oy, r] of obstacles) {
          if (Math.hypot(max(0, abs(ax - ox) - w), max(0, abs(ay - oy) - 19)) < r)
            value += r >= 24 ? 5000 : 500
          if ((ox !== x || oy !== y) && overlap(leader, bounds(ox, oy, r * 1.7, r * 1.7))) value += 80
        }
        for (const prior of reserved) {
          if (overlap(box, prior, 4)) value += 10000
          if (overlap(leader, prior)) value += 150
        }
        for (const prior of ribbons) if (overlap(box, prior.leader)) value += 160
        for (const road of routes) if (overlap(box, road)) value += 64
        if (value < score) {
          score = value
          best = { a: ax, b: ay, w, box, leader, x, y, id, label }
        }
      }
    }
    const { a, b, box } = best
    p.bounds = [a - w, b - 19, a + w, b + 19]
    ribbons.push(best)
    reserved.push(box)
  }
  for (const { x, y, a, b, leader } of ribbons) {
    line([x, y, a, b], vellum, 5)
    line([x, y, a, b], ink, 2)
    reserved.push(leader)
  }
  for (const [x, y, r] of obstacles) reserved.push(bounds(x, y, r * 2, r * 2))
  reserved.push(...routes)
  // Most lettering sits directly on the street. Move the two long names
  // of castles to the foot of their walls so the towers can still be read.
  for (const [name, u, z, bearing] of layout(city).labels) {
    const title = name === name.toUpperCase()
    const font = (title ? 'bold 15px ' : 'italic bold 17px ') + roman
    const angle = Math.atan2(2.82 * sin(bearing), 3.225 * cos(bearing))
    const x = X(u),
      y = Y(name === 'Tower of London' ? 49 : name === 'Castelo de São Jorge' ? -126 : z)
    c.font = font
    const w = c.measureText(name).width + 6
    for (const step of [0, 12, -12, 24, -24]) {
      const a = x + step * cos(angle),
        b = y + step * sin(angle)
      const box = bounds(a, b, w, 21, angle)
      if (box.x0 < 28 || box.x1 > width - 28 || box.z0 < 28 || box.z1 > height - 28) continue
      if (reserved.some((o) => overlap(box, o, 1))) continue
      c.save()
      c.translate(a, b)
      c.rotate(angle)
      type(name, 0, 0, font, ink, name === 'Tower of London' ? '#bdcbb1' : '#fff0c4', 5)
      c.restore()
      reserved.push(box)
      break
    }
  }
  for (const [x, z] of [
    [-47, 78],
    [-50, 72],
    [-55, 65],
    [-37, 113],
    [-114, 96],
    [-30, 66],
  ]) {
    const box = bounds(X(x), Y(z), 168, 30)
    if (reserved.some((o) => overlap(o, box, 2))) continue
    type(
      city === 'lisbon' ? 'R I O   T E J O' : 'T H A M E S',
      X(x),
      Y(z),
      'italic 24px ' + roman,
      ink,
      '#bdcbb1',
      5,
    )
    break
  }
  for (const { a, b, w, id, label } of ribbons) {
    const current = id === focus
    const fill = current ? scarlet : '#fff0c9',
      stroke = current ? '#fff2cc' : ink
    const flanks = [
      a - w,
      b - 18,
      a + w,
      b - 18,
      a + w - 7,
      b,
      a + w,
      b + 18,
      a - w,
      b + 18,
      a - w + 7,
      b,
    ]
    line(flanks, ink, 3.2, fill)
    line([a - w + 7, b - 14, a + w - 7, b - 14], current ? ochre : '#94724c', 0.8)
    line([a - w + 7, b + 14, a + w - 7, b + 14], current ? ochre : '#94724c', 0.8)
    type(label, a, b + 1.5, ribbonFont, stroke)
  }
  if (gates.length) {
    for (const [i, [x, y]] of gates.entries()) {
      const r = i === 0 ? 14 : 10
      circle(x, y, r, null, vellum, 9)
      circle(x, y, r, null, ink, 6)
      circle(x, y, r, null, '#23e0c4', 3)
    }
  }
  for (const [x, y] of gems) {
    const d = [x, y - 14, x + 10, y, x, y + 14, x - 10, y]
    line(d, vellum, 6, '#ffc11e')
    line(d, ink, 2.4, '#ffbb06')
    line([x, y - 12, x + 7, y, x, y + 2], null, 0, '#fff59b')
    line([x, y + 12, x - 7, y, x, y + 2], null, 0, '#ae4921')
  }
  for (const { x, y, id } of points) {
    const current = id === focus,
      r = current ? 24 : 20
    circle(x, y, r + 3, vellum, ink, 1.8)
    circle(x, y, r, current ? scarlet : ink, ink, 1.4)
    circle(x, y, r - 3, null, '#e4c47d', 1.15)
    type(String(id + 1), x, y + 1.5, 'bold ' + (current ? 29 : 25) + 'px ' + roman, vellum)
  }
  for (const o of cages) {
    const x = X(o.x),
      y = Y(o.z)
    circle(x, y, 19, vellum, ink, 2.2)
    circle(x, y, 16, o.id === focus ? scarlet : '#226857', ink, 1)
    type('♪', x, y, 'bold 25px serif', vellum)
    points.push({ id: o.id, x, y, bounds: [x - 19, y - 19, x + 19, y + 19] })
  }
  c.translate(...arrowPoint)
  c.rotate(Math.atan2(3.225 * sin(yaw), 2.82 * cos(yaw)))
  const arrow = [0, -26, 15, 16, 0, 10, -15, 16]
  line(arrow, vellum, 8, '#e43816')
  line(arrow, ink, 2.8, '#e43816')
  line([0, -17, 0, 7, -10, 11], null, 0, '#fe8754')
  c.restore()
  return points
}
