import * as T from 'three'
import { TAU } from './geometry.js'

// The blue dashes, yellow accents and tulips refer to Southwark tin-glazed
// earthenware. The decoration and the inn sign are freshly drawn here.
// https://www.londonmuseum.org.uk/collections/v/object-964981/blue-dash-charger/
function paint(sign) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 384
  const g = canvas.getContext('2d')
  const ivory = '#fff5ce',
    blue = '#17408d',
    lake = '#b42f29',
    gold = '#e9ae2a'
  function circle(x, y, r, col) {
    g.fillStyle = col
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.fill()
  }
  function box(x, y, w, h, col) {
    g.fillStyle = col
    g.fillRect(x, y, w, h)
  }
  if (sign) {
    for (const [margin, ink] of [
      [0, '#401d0d'],
      [13, gold],
      [19, '#271e26'],
      [24, '#104447'],
    ])
      box(margin, margin, 384 - margin * 2, 384 - margin * 2, ink)
    circle(192, 159, 108, gold)
    circle(192, 159, 103, '#4c1523')
    g.fillStyle = ivory
    g.beginPath()
    g.moveTo(121, 91)
    g.lineTo(263, 91)
    g.lineTo(263, 160)
    g.quadraticCurveTo(255, 207, 192, 233)
    g.quadraticCurveTo(125, 206, 121, 160)
    g.fill()
    g.save()
    g.clip()
    box(175, 78, 34, 170, lake)
    box(121, 128, 150, 33, lake)
    g.restore()
    for (const x of [52, 330]) for (const y of [51, 331]) circle(x, y, 7, gold)
    g.textAlign = 'center'
    g.fillStyle = ivory
    g.font = 'bold 46px Georgia, serif'
    g.fillText('The George', 192, 326, 258)
  } else {
    circle(192, 192, 191, ivory)
    circle(192, 192, 161, gold)
    circle(192, 192, 153, blue)
    circle(192, 192, 150, ivory)
    circle(192, 192, 112, blue)
    circle(192, 192, 109, ivory)
    g.translate(192, 192)
    g.save()
    for (let i = 0; i < 101; i++) {
      g.rotate(TAU / 101)
      box(-2.5, 165, 5, 20, blue)
    }
    g.restore()
    for (let i = 0; i < 16; i++) {
      g.rotate(TAU / 16)
      circle(0, 132, 10, blue)
      circle(0, 132, 5, gold)
      g.fillStyle = '#507938'
      g.beginPath()
      g.ellipse(22, 128, 8, 4, 0, 0, TAU)
      g.fill()
    }
    for (let i = 0; i < 5; i++) {
      g.rotate(TAU / 5)
      g.fillStyle = blue
      g.beginPath()
      g.moveTo(0, 12)
      g.quadraticCurveTo(-35, 34, -41, 66)
      g.lineTo(-19, 61)
      g.lineTo(0, 96)
      g.lineTo(19, 61)
      g.lineTo(41, 66)
      g.quadraticCurveTo(35, 34, 0, 12)
      g.fill()
      circle(0, 56, 9, gold)
    }
    circle(0, 0, 23, blue)
    circle(0, 0, 14, gold)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.userData.unique = true
  return map
}

export function furnish(M, maps) {
  const sign = maps.push(paint(true)) - 1,
    dish = maps.push(paint(false)) - 1
  const oak = 0x562b1c,
    wood = 0xb67b43,
    iron = 0x2a1f20
  const box = M.box.bind(M),
    rod = (a, b, w, col = oak) => M.rod(a, b, w, col, 4)
  const barrel = (x, z, h = 0.97) => {
    M.shaft(x, 1, z, 0.4, h, wood, 9)
    for (const y of [0.12, 0.88]) M.shaft(x, 1 + h * y, z, 0.426, 0.065, iron, 9)
  }
  // Plates, each with 101 dashes around its rim, as promised by the potter.
  for (let i = 0; i < 2; i++) {
    box(58, 1.65 + i * 0.99, 195, 6.1, 0.15, 1.08, wood, 8)
    for (let j = 0; j < 7; j++) {
      const x = 55.7 + 0.77 * j,
        y = 2.06 + i * 0.99,
        t = j % 2 ? 0.12 : -0.12
      const X = (a, z) => [x + a * Math.cos(t), y - a * Math.sin(t), z]
      M.rod(X(0, 194.941), X(0, 195.047), 0.35, 0xe8dcab, 18)
      for (let k = 0; k < 18; k++) {
        const a = (k * TAU) / 18,
          b = ((k + 1) * TAU) / 18
        const p = (v) => [x + 0.35 * Math.cos(v), y + 0.35 * Math.sin(v), 195.079]
        M.face([[x, y, 195.05], p(a), p(b)], 0xfffafa, dish, 1, 1, 0.92)
        M.batch(dish).uv.splice(
          -6,
          6,
          0.5,
          0.5,
          0.5 + 0.49 * Math.cos(a + t),
          0.5 + 0.49 * Math.sin(a + t),
          0.5 + 0.49 * Math.cos(b + t),
          0.5 + 0.49 * Math.sin(b + t),
        )
      }
    }
  }
  for (const x of [55.16, 60.84]) box(x, 1, 195, 0.16, 2.58, 0.16, oak)
  // The George's painted board hangs from the rail of the north gallery.
  box(-126, 4.13, 296.5, 2.16, 0.18, 0.79, oak)
  for (const x of [-126.56, -125.44]) rod([x, 4.18, 296.72], [x, 3.85, 296.72], 0.045, iron)
  M.quad(
    [-126.92, 2.04, 296.72],
    [-125.08, 2.04, 296.72],
    [-125.08, 3.88, 296.72],
    [-126.92, 3.88, 296.72],
    0xffefd0,
    sign,
  )
  for (const x of [-132, -131, -130]) barrel(x, 297)
  // Two crossed shafts and a wagon left in the yard.
  box(-120, 1.89, 298.22, 2.64, 0.23, 1.3, wood, 8)
  for (const s of [-1, 1]) {
    const z = 298.22 + s * 0.73
    box(-120, 2.04, z, 2.72, 0.57, 0.11, oak)
    rod([-121.32, 1.89, z], [-123.4, 1.16, z], 0.077, wood)
    for (const x of [-120.96, -119.07]) {
      const p = (a) => [x + 0.57 * Math.cos(a), 1.59 + 0.57 * Math.sin(a), z + 0.13 * s]
      for (let j = 0; j < 10; j++) {
        const a = (TAU * j) / 10
        rod([x, 1.59, z + 0.13 * s], p(a), 0.037, wood)
        rod(p(a), p(a + TAU / 10), 0.07, iron)
      }
    }
  }
  // Pots outside the herb seller's door.
  for (let j = 0; j < 7; j++) {
    const x = -84 + (j < 3 ? -3.66 : 1.1) + (j % 4) * 0.69,
      z = 262.09
    M.shaft(x, 1, z, 0.18, 0.44, 0x9b4830, 8, 0.31)
    M.shaft(x, 1.42, z, 0.32, 0.08, 0xca7849, 8)
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7,
        y = 1.67 + 0.26 * Math.sin(i + j)
      const b = [x + 0.19 * Math.cos(a), y + 0.39, z + 0.19 * Math.sin(a)]
      M.rod([x, 1.42, z], b, 0.114, i % 2 ? 0x71934c : 0x3c712c, 4, 0.01)
      if (j % 3 !== 0)
        M.shaft(b[0], b[1] - 0.18, b[2], 0.06, 0.18, j % 2 ? 0x9775c5 : 0xffc763, 4, 0.015)
    }
  }
  // Hanks of hemp and a rope twisted between two pegs at the stairs.
  for (let j = 0; j < 3; j++) {
    const x = -72.76 + j * 0.69
    box(x, 1, 187.96, 0.16, 1.32, 0.14, oak)
    for (let i = 0; i < 4; i++) {
      const a = [x - 0.1, 2.31, 188.04 + i * 0.052],
        b = [x + 0.15, 2.31, a[2]],
        p = [x - 0.085, 1.45, a[2]]
      rod(a, p, 0.048, wood)
      rod(p, b, 0.048, wood)
      rod(a, b, 0.048, wood)
    }
  }
  box(-72.07, 2.26, 187.96, 1.95, 0.12, 0.19, oak)
  barrel(-214.11, 187.89, 1.13)
  barrel(-215.03, 187.92)
}
