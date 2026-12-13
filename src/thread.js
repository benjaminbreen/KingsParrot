import { leaves, specimen } from './specimen.js'

// Illustrations for the cabinet and the loop a player draws in the air.
export function mountPlate(city, index) {
  const frame = document.getElementById('mothPlate')
  const wings = specimen(city, index)
  const c = frame.getContext('2d')
  c.translate(580, 580)
  const tau = 2 * Math.PI
  const line = (radius, start = 0, end = tau) => {
    c.beginPath()
    c.arc(0, 0, radius, start, end)
    c.stroke()
  }
  const accent = leaves[city][index][4]
  const glow = c.createRadialGradient(0, 0, 75, 0, 0, 545)
  glow.addColorStop(0, accent + '77')
  glow.addColorStop(0.53, accent + '2c')
  glow.addColorStop(1, accent + '00')
  c.fillStyle = glow
  c.fillRect(-560, -560, 1120, 1120)
  c.strokeStyle = '#fcd79994'
  c.lineWidth = 1.4
  for (const radius of [333, 431, 440, 504, 510]) line(radius)
  for (let i = 0; i < 180; i++) {
    c.rotate(tau / 180)
    c.beginPath()
    c.moveTo(0, 501)
    c.lineTo(0, i % 15 === 0 ? 450 : i % 5 === 0 ? 470 : 491)
    c.stroke()
    if (i % 15 === 0) {
      c.fillStyle = '#f8db96'
      c.beginPath()
      c.moveTo(-6, 469)
      c.lineTo(0, 444)
      c.lineTo(6, 469)
      c.lineTo(0, 478)
      c.fill()
      c.strokeStyle = '#fcd79930'
      c.beginPath()
      c.moveTo(0, 439)
      c.lineTo(0, 0)
      c.stroke()
      c.strokeStyle = '#fcd79994'
    }
  }
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    c.translate(0, 510)
    line(16)
    line(12)
    c.fillStyle = '#fff3c4'
    c.beginPath()
    c.arc(0, 0, 6, 0, tau)
    c.fill()
    c.translate(0, -510)
  }
  c.shadowColor = '#070512'
  c.shadowBlur = 46
  c.shadowOffsetY = 27
  c.drawImage(wings, -540, -372)
}
const tau = 2 * Math.PI
function diamond(c, x, y, r) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.lineTo(x + r * 0.55, y)
  c.lineTo(x, y + r)
  c.lineTo(x - r * 0.55, y)
  c.fill()
}
export function drawThread(canvas, g, frame, t) {
  const { width, height, scale } = frame
  const ratio = Math.min(devicePixelRatio, 1.6)
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
  }
  const c = canvas.getContext('2d')
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.clearRect(0, 0, width, height)
  c.translate(width * 0.5, height * 0.5)
  c.scale(scale, scale)
  c.lineCap = c.lineJoin = 'round'
  const line = (color, thick) => {
    c.lineWidth = thick
    c.strokeStyle = color
    c.stroke()
  }
  const trail = (points) => {
    c.beginPath()
    for (const p of points) c.lineTo(p.x, p.y)
  }
  // A running stitch around the first pair demonstrates the closing gesture.
  if (!g.started && !g.level) {
    const [a, b] = g.moths
    const x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2
    const r = Math.hypot(a.x - b.x, a.y - b.y) / 2 + 0.77
    const progress = Math.min(1, (t % 3.2) / 2.15) * tau
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.setLineDash([0.06, 0.103])
    line('#ffe8a9bd', 0.024)
    c.setLineDash([])
    c.beginPath()
    c.arc(x, y, r, 1.13, 1.13 + progress)
    line('#ffca753b', 0.115)
    line('#ffe8ad', 0.033)
    c.fillStyle = '#fffbe3'
    diamond(c, x + r * Math.cos(1.13 + progress), y + r * Math.sin(1.13 + progress), 0.123)
  }
  for (const m of g.moths) {
    if (m.found) continue
    c.save()
    c.translate(m.x, m.y)
    const bad = m.ink && !g.frozen
    c.rotate((m.ink ? -1 : 1) * t * 0.72)
    const col = bad ? '#ff486a' : g.frozen ? '#72eaff' : '#ffecaa'
    c.fillStyle = col
    if (m.ink) {
      c.beginPath()
      c.arc(0, 0, 0.57, 0, tau)
      line(col + '45', 0.077)
      line(col, 0.022)
    }
    for (let j = 0; j < 8; j++) {
      c.rotate(tau / 8)
      diamond(c, 0.58, 0, bad ? 0.066 : 0.038 + 0.014 * Math.sin(t * 3 + j))
    }
    c.restore()
  }
  if (g.path.length) {
    trail([g, ...g.path])
    c.setLineDash([0.025, 0.074])
    line('#f9f6df9e', 0.034)
    c.setLineDash([])
  }
  if (g.thread.length > 1) {
    const col = g.frozen ? '#8bf6ff' : '#ffbc4e'
    trail(g.thread)
    line('#29112470', 0.18)
    line(col + '5d', 0.13)
    line(col, 0.061)
    line('#fffdee', 0.025)
    c.fillStyle = '#fff8cc'
    for (let i = 0; i < g.thread.length - 2; i += 5) {
      const p = g.thread[i]
      diamond(
        c,
        p.x + 0.11 * Math.cos(i + t * 2.2),
        p.y + 0.085 * Math.sin(i - 0.6 * t),
        0.027 * (1.5 + Math.sin(i - t * 4)),
      )
    }
    const p = g.thread[0]
    diamond(c, p.x, p.y, 0.109)
  }
  for (const b of g.bursts) {
    c.save()
    const a = b.age / 0.65
    c.globalAlpha = (1 - a) ** 2
    const color = b.spoiled ? '#ff4767' : '#ffdf81'
    trail(b.loop)
    c.closePath()
    c.fillStyle = color + '70'
    c.fill()
    line(color, 0.079)
    line('#fff6df', 0.023)
    for (const star of b.stars) {
      c.fillStyle = color
      for (let i = 0; i < 21; i++) {
        const x = star.x + Math.cos(i * 12.31) * Math.sqrt(a) * ((i % 5) * 0.33 + 0.63)
        const y = star.y + Math.sin(i * 12.31) * Math.sqrt(a) * ((i % 5) * 0.33 + 0.63)
        diamond(c, x, y, 0.125 * (1 - a))
      }
    }
    c.restore()
  }
}
