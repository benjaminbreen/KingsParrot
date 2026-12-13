// The table coverings are drawn at the needle scale and lit as textured surfaces.
import { random } from './cases.js'
const { sin, cos, PI } = Math,
  tau = PI * 2

export function gilding(city, level) {
  const c = document.createElement('canvas'),
    w = (c.width = 2304),
    h = (c.height = 1344),
    r = random(level + 7325314),
    ctx = c.getContext('2d')
  const gold = '#e1aa62',
    light = '#ffdb85',
    dark = '#281c20',
    lis = city === 'lisbon'
  const [cloth, thread, rim] = [
    ['#165051', '#8bb39a', '#7e2e23'],
    ['#c9a573', '#3a423c', '#173e4a'],
    ['#222c4f', '#94a8b8', '#6c2129'],
  ][level]
  const ink = level === 1 ? '#763a29' : gold
  const line = (coords, col = ink, width = 2, fill = null) => {
    ctx.lineWidth = width
    ctx.beginPath()
    for (let i = 0; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1])
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (width) {
      ctx.strokeStyle = col
      ctx.stroke()
    }
  }
  const dot = (x, y, r, col = ink, width = 2, fill = null) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (width) {
      ctx.strokeStyle = col
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  const stamp = (x, y, a, s, fn) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.scale(s, s)
    fn()
    ctx.restore()
  }
  const around = (x, y, n, rad, fn) => {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n
      stamp(x + rad * sin(a), y - rad * cos(a), a, 1, () => fn(i))
    }
  }
  const fill = (x, y, ww, hh, col) => {
    ctx.fillStyle = col
    ctx.fillRect(x, y, ww, hh)
  }
  const edge = (offset, col, b = 2) => {
    ctx.strokeStyle = col
    ctx.lineWidth = b
    ctx.strokeRect(offset, offset, w - offset * 2, h - offset * 2)
  }
  const text = (str, x, y, size, col = ink) => {
    ctx.font = 'italic ' + size + 'px Caslon,serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = col
    ctx.fillText(str, x, y)
  }
  function star(x, y, size, col) {
    const a = []
    for (let i = 0; i <= 8; i++) {
      const f = i % 2 ? 0.25 : 1
      a.push(x + sin((i * PI) / 4) * f * size, y + cos((i * PI) / 4) * f * size)
    }
    line(a, col, 0, col)
  }
  function leaf() {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-7, -15, -19, -19, 0, -42)
    ctx.bezierCurveTo(19, -19, 7, -15, 0, 0)
    ctx.fillStyle = gold
    ctx.fill()
    line([0, 0, 0, -34], rim, 1.8)
  }
  function rose(n) {
    dot(0, 0, 77, gold, 3, rim)
    dot(0, 0, 69, light)
    around(0, 0, n, 25, leaf)
    dot(0, 0, 22, gold, 3, dark)
    star(0, 0, 18, light)
  }
  function flower() {
    around(0, 0, 8, 9, () => dot(0, 0, 4, gold, 2, light))
    dot(0, 0, 6, gold, 2, rim)
  }
  function scroll(n) {
    for (let i = 0; i < n; i++) {
      stamp(94 * i, 0, 0, 1, () => {
        ctx.strokeStyle = gold
        ctx.lineWidth = 3.4
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(20, 0, 20, -24, 47, -24)
        ctx.bezierCurveTo(74, -24, 74, 0, 94, 0)
        ctx.stroke()
        stamp(47, 2, 0, 0.86, flower)
        stamp(20, -4, -0.99, 0.71, leaf)
        stamp(74, -4, 0.99, 0.71, leaf)
        stamp(0, 0, PI, 0.64, leaf)
        star(47, 23, 5, light)
      })
    }
  }
  fill(0, 0, w, h, cloth)
  const c1 = ctx.createRadialGradient(w * 0.45, h * 0.46, w * 0.12, w / 2, h / 2, w * 0.55)
  c1.addColorStop(0, '#eea06912')
  c1.addColorStop(1, '#13061169')
  fill(0, 0, w, h, c1)
  ctx.globalAlpha = 0.125
  for (let i = 0; i < 38; i++)
    for (let j = 0; j < 24; j++) {
      const x = i * 64 + (j % 2) * 32,
        y = j * 57
      if (level !== 1) star(x, y, 6, thread)
      else line([x, y, x + 12, y - 4, x + 24, y, x + 36, y - 4, x + 48, y], thread, 1)
    }
  ctx.globalAlpha = 1
  edge(55, rim, 111)
  edge(8, dark, 12)
  edge(19, gold, 5)
  edge(28, light, 1.8)
  edge(92, gold, 4)
  edge(102, dark, 5)
  edge(110, gold, 4)
  edge(121, ink, 1.8)
  stamp(118, 60, 0, 1, () => scroll(22))
  stamp(w - 118, h - 60, PI, 1, () => scroll(22))
  stamp(60, h - 108, -PI / 2, 1, () => scroll(12))
  stamp(w - 60, 108, PI / 2, 1, () => scroll(12))
  for (let x of [102, w - 102]) for (let y of [102, h - 102]) stamp(x, y, 0, 1, () => rose(12))
  function compass(radius) {
    const R = radius
    for (let [a, l] of [
      [1, 5],
      [0.98, 2],
      [0.93, 2],
      [0.85, 4],
      [0.83, 2],
      [0.68, 2],
      [0.64, 1],
      [0.57, 4],
    ])
      dot(0, 0, R * a, ink, l)
    around(0, 0, 144, R * 0.98, (i) => line([0, 0, 0, i % 3 ? R * 0.05 : R * 0.127], ink, i % 3 ? 2 : 4))
    around(0, 0, 16, R * 0.768, (i) => {
      if (i % 4 === 0) text('NESW'[i / 4], 0, R * 0.04, 39)
      else star(0, 0, 10, ink)
      const length = i % 4 ? (i % 2 ? 0.37 : 0.55) : 0.68
      const y = R * 0.768
      line([0, y, 50, y - 58, 0, y - length * R, 0, y], ink, 3, ink)
      line([0, y, -50, y - 58, 0, y - length * R], ink, 3, cloth)
    })
    dot(0, 0, R * 0.16, ink, 4, cloth)
    dot(0, 0, R * 0.128, thread, 2, ink)
    star(0, 0, R * 0.11, cloth)
  }
  function galleon(balloon = false) {
    // copperplate hull and curling stern
    const p = [
      -305, 83, -160, 101, -109, 130, 185, 112, 250, 62, 283, 73, 235, 184, 185, 207, -201, 201, -255,
      151, -305, 83,
    ]
    line(p, ink, 6, cloth)
    for (let y = 132; y < 199; y += 12)
      line(
        [-237 + (y - 132) * 0.52, y - 12, -158, y + 1, 173, y, 235 - (y - 120) * 0.47, y - 19],
        ink,
        3,
      )
    for (let i = -6; i <= 6; i++) dot(i * 32, 154, 6, ink, 2, ink)
    for (let side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const x = side * (i * 33 + 10)
        line([x, 178, x + side * 68, 265], ink, 3)
        line([x + side * 57, 239, x + side * 76, 269, x + side * 59, 256], ink, 4, ink)
      }
    if (balloon) {
      ctx.beginPath()
      ctx.ellipse(0, -144, 292, 138, 0, 0, tau)
      ctx.strokeStyle = ink
      ctx.lineWidth = 6
      ctx.stroke()
      for (let i = 0; i < 10; i++) {
        ctx.beginPath()
        ctx.ellipse(0, -144, 13 + 27 * i, 138, 0, 0, tau)
        ctx.lineWidth = 2
        ctx.stroke()
      }
      for (let i = -3; i <= 3; i++) line([i * 78, -67 + Math.abs(i) * -2, i * 73, 119], ink, 4)
      line([-290, -144, 290, -144], ink, 16)
      dot(0, -144, 73, ink, 6, cloth)
      stamp(0, -144, 0, 0.86, () => rose(10))
      for (let i = 0; i < 15; i++) {
        const a = -27 + i * 6
        line([-160, 112, -299 - i * 8, a - 120, -307 - i * 8, a - 56, -160, 112], ink, 3, cloth)
      }
      dot(294, 42, 43, ink, 4, cloth)
      dot(304, 35, 6, ink, 3, ink)
      line([327, 31, 366, 45, 354, 78, 344, 56, 322, 59], ink, 3, ink)
    } else {
      for (const i of [-1, 0, 1]) {
        const x = i * 168,
          height = i ? 214 : 304
        line([x, 115, x, -height], ink, 7)
        line([x, -height, x + 81, -height + 20, x, -height + 32], ink, 3, ink)
        line([x - 130, 115, x, -height + 17, x + 124, 105], ink, 3)
        for (let j = 0; j < 2; j++) {
          const y = 27 - 142 * j + (i ? 0 : -65),
            l = 91 - 19 * j
          line(
            [
              x - l,
              y - 66,
              x + l,
              y - 66,
              x + l + 24,
              y - 45,
              x + l,
              y + 49,
              x,
              y + 62,
              x - l - 17,
              y + 49,
              x - l + 9,
              y,
              x - l,
              y - 66,
            ],
            ink,
            4,
            cloth,
          )
          for (let k = -3; k <= 3; k++)
            line(
              [x + (k * l) / 4, y - 64, x + (k * l) / 4 + 16, y - 18, x + (k * l) / 4 - 4, y + 48],
              ink,
              1.5,
            )
          line([x - l - 18, y - 66, x + l + 19, y - 66], ink, 7)
          if (!i) star(x, y, 44, ink)
        }
      }
    }
  }
  const cx = w / 2,
    cy = h / 2
  ctx.globalAlpha = 0.78
  if (level === 0) {
    stamp(cx, cy, 0, 1, () => {
      for (let d of [387, 400, 479, 490]) dot(0, 0, d, ink, d === 400 ? 6 : 2)
      around(0, 0, 32, 438, (i) => {
        if (i % 2 === 0) flower()
        else {
          stamp(0, 13, -0.76, 1, leaf)
          stamp(0, 13, 0.76, 1, leaf)
        }
      })
      stamp(0, 7, 0, 0.85, () => galleon(lis))
      text(lis ? 'Passarola' : 'Royal Oak', 0, 303, 48)
    })
    for (let d of [-1, 1])
      for (let i = 0; i < 14; i++) {
        stamp(cx + d * 748, cy, (i / 14) * PI, 1, () => {
          line([0, -228, 0, 228], thread, 1.7)
          for (let k of [-1, 1]) stamp(0, 224 * k, 0, 0.52, flower)
        })
      }
    for (let d of [-1, 1]) stamp(cx + d * 748, cy, 0, 1, () => rose(14))
  } else if (level === 1) {
    for (let i = 0; i < 3; i++) {
      let x = [cx, 404, w - 404][i],
        y = [cy, 355, h - 355][i]
      for (let j = 0; j < 32; j++) {
        let a = (j * PI) / 16,
          u = cos(a),
          v = sin(a)
        let end = Math.min(
          (u < 0 ? x - 125 : w - x - 125) / Math.abs(u),
          (v < 0 ? y - 125 : h - y - 125) / Math.abs(v),
        )
        line([x, y, x + u * end, y + v * end], i ? thread : ink, 1.3)
      }
      stamp(x, y, 0, i ? 0.41 : 1, () => compass(439))
    }
    stamp(477, 905, 0, 0.62, () => galleon(false))
    stamp(w - 477, h - 905, 0, 0.62, () => galleon(false))
  } else {
    for (let n = 0; n < 425; n++) {
      const x = 128 + r() * (w - 256),
        y = 128 + r() * (h - 256)
      star(x, y, r() ** 4 * 11 + 1, ink)
    }
    for (let d of [-1, 1])
      stamp(cx + d * 484, cy, 0, 1, () => {
        for (let i = 1; i < 10; i++) {
          ctx.beginPath()
          ctx.ellipse(0, 0, i * 47, 423, 0, 0, tau)
          ctx.strokeStyle = thread
          ctx.lineWidth = 1.6
          ctx.stroke()
          ctx.beginPath()
          ctx.ellipse(0, 0, 423, 47 * i, 0, 0, tau)
          ctx.stroke()
        }
        dot(0, 0, 446, ink, 6)
        dot(0, 0, 467, ink, 2)
        around(0, 0, 180, 446, (i) => line([0, 0, 0, i % 5 ? -10 : -21], ink, 3))
        for (let j = 0; j < 3; j++) {
          ctx.beginPath()
          ctx.ellipse(0, 0, 490, 134, d * 0.64 + j * 0.02, 0, tau)
          ctx.strokeStyle = gold
          ctx.lineWidth = 2
          ctx.stroke()
        }
        around(0, 0, 28, 251, (i) => {
          if (i % 2) star(0, 0, 19, gold)
          else dot(0, 0, 8, ink, 2, ink)
        })
        if (d === 1) {
          dot(0, 0, 121, gold, 4, light)
          dot(49, -33, 108, ink, 2, cloth)
          star(48, -29, 48, gold)
        } else {
          around(0, 0, 28, 119, (i) => line([-12, 0, 0, i % 2 ? -42 : -81, 12, 0], ink, 2, ink))
          dot(0, 0, 119, gold, 6, rim)
          stamp(0, 0, 0, 1.5, () => rose(16))
        }
      })
  }
  ctx.globalAlpha = 0.11
  for (let y = 0; y < h; y += 3) fill(0, y, w, 1, dark)
  for (let x = 0; x < w; x += 4) fill(x, 0, 1, h, light)
  ctx.globalAlpha = 0.18
  for (let j = 0; j < 50000; j++) fill(r() * w, r() * h, r() * 4, 1, r() < 0.5 ? dark : light)
  return c
}
