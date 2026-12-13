// Painted fronts share a single sheet per city. The alpha channel of a pane
// carries its candlelight, so lead bars and shutters stay dark after sunset.
import * as T from 'three'
import { random } from './cases.js'
export function shopSheet(maps, city) {
  const name = 'panes-' + city
  const found = maps.findIndex((m) => m?.name === name)
  if (found > 0) return found
  const l = city === 'lisbon'
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')
  const rect = (x, y, w, h, ink) => {
    c.fillStyle = ink
    c.fillRect(x, y, w, h)
  }
  const path = (pts, col, w = 2, fill = false) => {
    c.beginPath()
    for (let k = 0; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1])
    if (fill) {
      c.fillStyle = col
      c.fill()
    } else {
      c.strokeStyle = col
      c.lineWidth = w
      c.stroke()
    }
  }
  function grad(x, y, w, h, bottom, top) {
    const g = c.createLinearGradient(x, y, x + w, y + h)
    g.addColorStop(0, bottom)
    g.addColorStop(1, top)
    return g
  }
  const dark = '#281c18',
    shadow = '#190d135c',
    cream = '#ffebc7',
    sand = '#ceab78'
  for (let k = 0; k < 16; k++) {
    const r = random(k * 1237 + (l ? 1214 : 1516)),
      pick = (a) => a[(r() * a.length) | 0]
    c.save()
    c.translate((k % 4) * 512, (k >> 2) * 512)
    c.beginPath()
    c.rect(0, 0, 512, 512)
    c.clip()
    const storeys = [2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5][k]
    const floors = 512 / storeys,
      cols = k % 3 === 1 ? 3 : 2,
      bay = 512 / cols
    const lumber = pick(['#50311e', '#362421', '#462b21', '#372625', '#342721'])
    const shutter = pick(
      l
        ? ['#226260', '#425543', '#315047', '#536c6f', '#486e84', '#854331']
        : ['#355159', '#61362a', '#635745', '#4c3c2d'],
    )
    const timber = !l && k % 4 !== 3,
      brick = !l && !timber
    const wall = pick(
      l
        ? ['#ffedce', '#fff6da', '#f9bc87', '#cc815c', '#e5b278', '#fceacb', '#f5d6af', '#f5b19b']
        : ['#cda777', '#e6d5b9', '#f9e7cc', '#d9bd99', '#a49c89'],
    )
    const sill = l ? pick(['#e6bc89', '#e6dec6', '#fff2db', '#d4b282']) : lumber
    rect(0, 0, 512, 512, wall)
    if (brick) {
      for (let j = 0; j < 65; j++)
        for (let i = -1; i < 24; i++)
          rect(
            i * 22 + (j % 2) * 11,
            j * 8,
            21,
            7.1,
            pick(['#a55d41', '#99533a', '#7a412f', '#b76e50', '#864337']),
          )
    } else {
      for (let i = 0; i < 4400; i++) {
        rect(r() * 512, r() * 512, 1 + r() * 17, r() * 3, r() < 0.5 ? '#7854330d' : '#fff6cd16')
      }
    }
    function moulding(x, y, w, h, tone = sill) {
      rect(x + 3, y + 4, w + 3, h + 2, shadow)
      rect(x, y, w, h, tone)
      rect(x, y, w, Math.min(2, h * 0.22), '#ffe1a773')
      rect(x, y + h - 2, w, 2, '#290c0a80')
    }
    for (let floor = 0; floor < storeys; floor++) {
      const top = floor * floors
      const ground = floor === storeys - 1
      if (timber) {
        for (let j = 0; j <= cols; j++) {
          const x = j * bay
          rect(x - 9, top, 18, floors, lumber)
          rect(x - 8, top, 2, floors, '#c58d5766')
          if (j === cols) continue
          for (const s of [-1, 1]) {
            const a = s === 1 ? x : x + bay
            const end = a + s * bay * (k % 2 ? 0.34 : 0.24)
            path([a, top + floors - 3, end, top + 17], lumber, 9)
            if (k % 3) path([a, top + 7, end, top + floors - 2], lumber, 6)
          }
        }
      }
      moulding(1, top, 510, l ? 5 : 11)
      rect(0, top, 512, ground ? 31 : 19, grad(0, top, 0, ground ? 31 : 19, shadow, '#28130600'))
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5) * bay
        const h = floors * (ground ? 0.81 : l ? 0.66 : 0.57),
          w = Math.min(bay * (l ? 0.48 : 0.72), l ? 92 : 142)
        const t = top + floors * (ground ? 0.19 : 0.195)
        let door = ground && i === k % cols
        if (door) {
          rect(x - w * 0.55, t - 5, w * 1.1, h + 8, sill)
          rect(x - w * 0.48, t, w * 0.96, h, dark)
          for (let j = -3; j <= 2; j++)
            rect(x + j * w * 0.134, t + h * 0.17, w * 0.132 - 1, h * 0.83, shutter)
          for (let j of [0, 1])
            for (let u of [-1, 1]) {
              rect(x + u * w * 0.192 - w * 0.14, t + h * (0.24 + j * 0.35), w * 0.28, h * 0.29, shadow)
              rect(
                x + u * w * 0.192 - w * 0.14 + 2,
                t + h * (0.24 + j * 0.35) + 3,
                w * 0.28 - 5,
                h * 0.29 - 5,
                shutter,
              )
            }
          rect(x - w * 0.11, t + h * 0.56, 5, 6, '#fdc766')
          continue
        }
        const frame = l ? 8 : 6
        rect(x - w / 2 - frame + 7, t - frame + 8, w + frame * 2 + 4, h + frame * 2, shadow)
        rect(x - w / 2 - frame, t - frame, w + frame * 2, h + frame * 2, sill)
        rect(x - w / 2 - 2, t - 2, w + 4, h + 4, dark)
        const panes = l ? 2 : k % 3 === 2 ? 4 : 3,
          sw = w / panes
        const light = r() < 0.39
        for (let j = 0; j < panes; j++) {
          const a = x - w / 2 + sw * j
          rect(
            a,
            t,
            sw - 3,
            h,
            grad(
              a,
              t,
              sw,
              h,
              pick(['#152327', '#171c25', '#393132']),
              pick(['#739597', '#4c5960', '#4b4340', '#2b3e40']),
            ),
          )
          if (!l)
            for (let t2 = 0; t2 < 5; t2++) {
              rect(a, t + (h * t2) / 5, sw - 3, 1.7, '#c0c1a364')
              path([a, t + (h * t2) / 5, a + sw - 3, t + (h * (t2 + 1)) / 5], '#d5bea85c', 1)
            }
          rect(a, t + h * 0.32, sw, 3, l ? cream : lumber)
          if (l) rect(a, t + h * 0.65, sw, 2, cream)
          if (j !== 0) rect(a - 3, t, 4, h, l ? cream : lumber)
        }
        if (light) {
          c.save()
          c.globalCompositeOperation = 'destination-out'
          const amount = 0.32 + r() * 0.55
          for (let j = 0; j < panes; j++) {
            const a = x - w / 2 + sw * j
            const glow = grad(
              a,
              t,
              0,
              h,
              'rgba(0,0,0,' + amount * 0.52 + ')',
              'rgba(0,0,0,' + amount + ')',
            )
            for (let m = 0; m < 3; m++) rect(a + 2, t + (h * m) / 3 + 2, sw - 6, h / 3 - 4, glow)
          }
          c.restore()
        }
        if (l && r() < 0.61) {
          for (let s of [-1, 1]) {
            const a = s === -1 ? x - w * 0.5 - frame - w * 0.222 : x + w * 0.5 + frame
            rect(a + 4, t + 4, w * 0.22, h, shadow)
            rect(a, t, w * 0.22, h, shutter)
            for (let b = 4; b < h - 2; b += 5) rect(a + 2, t + b, w * 0.22 - 4, 2, '#151b2180')
            rect(a + 1, t, 2, h, '#c3b98f80')
          }
        }
        moulding(x - w * 0.6, t + h + 3, w * 1.2, 6)
        if (l && k % 2 === 0) moulding(x - w * 0.66, t - 11, w * 1.32, 6)
        if (ground && k % 2) {
          rect(x - w * 0.66, t, w * 1.32, h * 0.33, shadow)
          for (let j = 0; j < 7; j++)
            rect(x - w * 0.66 + j * w * 0.19, t - 5, w * 0.19, h * 0.18, j % 2 === 0 ? shutter : cream)
        }
      }
      if (timber) for (let i = 1; i < 18; i++) rect(i * 28, top + floors - 17, 6, 13, lumber)
    }
    for (let a of [0, 493]) {
      rect(a, 0, 19, 512, timber ? lumber : sill)
      if (l || brick) for (let y = 0; y < 512; y += 22) moulding(a - 4, y, 24, 21)
    }
    for (let j = 0; j < 128; j++) rect(0, j * 4, 512, 1, j % 5 ? '#21150911' : '#ffefcf14')
    rect(0, 0, 512, 65, grad(0, 0, 0, 65, '#1d0d0c99', '#1d0d0c00'))
    rect(0, 410, 512, 102, grad(0, 410, 0, 102, '#19080800', '#1f152273'))
    c.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.name = name
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  map.userData.panes = true
  return maps.push(map) - 1
}
