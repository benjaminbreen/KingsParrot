import { watermen } from './wherries.js'
import { layout, shore } from './planning.js'
import { houses, groundwork } from './fabric.js'
import { whiteTower } from './tower.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { inlay, lantern } from './rooms.js'
import { Mason, source, TAU } from './geometry.js'
import { terrain, random } from './cases.js'
import { createCrowd } from './crowd.js'
import { makeLandmarks } from './landmarks.js'

export function makeCity(scene, city, sites, maps) {
  const l = city === 'lisbon',
    rand = random(l ? 1709 : 1665),
    pick = (a) => a[Math.floor(rand() * a.length)]
  const rock = l ? 0xf8dbab : 0xb39980,
    trim = l ? 0xffedc3 : 0xd6cbb6,
    oak = 0x593327,
    dark = 0x242027,
    tile = l ? 5 : 6,
    gold = 0xffc450,
    ink = 0x163339,
    wood = 0x8a4c2b
  const M = new Mason(),
    box = M.box.bind(M),
    rod = M.rod.bind(M),
    shaft = M.shaft.bind(M),
    quad = M.quad.bind(M)
  const walks = [],
    cast = [],
    flags = [],
    lights = [],
    ships = [],
    fire = [],
    stationProps = [],
    cages = []
  const floor = terrain.bind(null, city)
  const limits = []
  function block(x, z, w, d, y) {
    limits.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, y])
  }
  // Draw the church stonework once. The stage uses three cuts of the same
  // masonry, with the glazing and carved tracery recessed behind its piers.
  function stonework(kind) {
    if (typeof document === 'undefined') return 7
    const key = city + '-' + kind
    const index = maps.findIndex((m) => m?.name === key)
    if (index > 0) return index
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d')
    const bell = kind === 'belfry',
      wall = kind === 'wall'
    const R = random(l ? 316 : 127)
    canvas.width = canvas.height = bell ? 512 : 1024
    ctx.scale(canvas.width / 1000, canvas.height / 1000)
    const stone = l ? '#e2bc83' : '#a69c8d',
      edge = l ? '#ffebbf' : '#e0d9c2',
      gloom = l ? '#6b3923' : '#3e3637'
    function rect(x, y, w, h, c) {
      ctx.fillStyle = c
      ctx.fillRect(x, y, w, h)
    }
    function line(x, y, p, q, c, w) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(p, q)
      ctx.strokeStyle = c
      ctx.lineWidth = w
      ctx.stroke()
    }
    function arc(x, y, r, col, w = 0) {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TAU)
      if (w) {
        ctx.strokeStyle = col
        ctx.lineWidth = w
        ctx.stroke()
      } else {
        ctx.fillStyle = col
        ctx.fill()
      }
    }
    function mould(x, y, w, h) {
      rect(x, y + 6, w, h + 3, gloom)
      rect(x, y, w, h, stone)
      rect(x, y, w, 4, edge)
      rect(x + 1, y + h - 3, w, 3, '#53302188')
    }
    rect(0, 0, 1000, 1000, gloom)
    const brick = bell ? 46 : l ? 26 : 19
    for (let j = 0; j * brick < 1000; j++) {
      let x = -R() * brick * 3
      while (x < 1000) {
        const y = j * brick,
          w = brick * (1.2 + R() * 2.1),
          v = R()
        const color = l
          ? 'hsl(' + (29 + R() * 9) + ' 55% ' + (67 + v * 16) + '%)'
          : 'hsl(' + (17 + R() * 20) + ' 12% ' + (45 + v * 19) + '%)'
        rect(x, y, w - 0.97, brick - 0.9, color)
        rect(x, y, w - 1, 1.7, '#fff7d761')
        rect(x + w - 4, y + 3, 2, brick - 5, '#44231938')
        x += w
      }
    }
    function arch(x, y, w, h, type, pointed = !l) {
      const r = w / 2,
        rise = r * (pointed ? 1.56 : 1),
        base = y + h,
        top = y + rise
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(x - r, base)
      ctx.lineTo(x - r, top)
      ctx.bezierCurveTo(x - r, top - 0.62 * rise, x - r * 0.52, y + (pointed ? 0.3 * r : 0), x, y)
      ctx.bezierCurveTo(x + r * 0.52, y + (pointed ? 0.3 * r : 0), x + r, top - 0.62 * rise, x + r, top)
      ctx.lineTo(x + r, base)
      ctx.closePath()
      ctx.shadowColor = '#20132199'
      ctx.shadowOffsetY = 9
      ctx.shadowBlur = 14
      for (const [size, c] of [
        [0.36, gloom],
        [0.31, edge],
        [0.25, stone],
        [0.16, gloom],
        [0.128, edge],
        [0.079, '#50382a'],
      ]) {
        ctx.strokeStyle = c
        ctx.lineWidth = r * size
        ctx.stroke()
        ctx.shadowColor = 'transparent'
      }
      ctx.clip()
      rect(x - r, y, w, h, '#151a21')
      if (type === 'door') {
        for (let k = -4; k < 4; k++)
          rect(x + 1 + k * r * 0.25, y, 0.25 * r - 2, h, k % 2 ? '#754733' : '#5e3224')
        for (let s of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const a = x + s * r * 0.49,
              b = top + (j * (base - top)) / 3
            rect(a - r * 0.4, b, r * 0.8, (base - top) / 3 - 7, '#381d1d')
            rect(a - r * 0.35, b + 6, r * 0.7, (base - top) / 3 - 17, '#693820')
            arc(a, b + 10, 3, '#e9b44e')
          }
        rect(x - 4, y, 8, h, gloom)
        arc(x - 15, base - h * 0.38, 8, '#edb365', 3)
        arc(x + 15, base - h * 0.38, 8, '#edb365', 3)
      } else if (type === 'bell') {
        rect(x - r, top, w, 13, '#9c6133')
        rect(x - 8, top + 10, 16, 0.31 * h, '#5a422b')
        arc(x, top + 0.396 * h, 0.09 * r, '#b5843c')
        for (let i = 0; i < 30; i++) {
          const v = i / 30,
            d = r * (0.32 + 0.42 * v ** 4)
          rect(x - d, top + 17 + i * 0.011 * h, 2 * d, h * 0.012, 'hsl(32,47%,' + (34 + v * 17) + '%)')
          rect(x - d * 0.78, top + 17 + i * 0.011 * h, d * 0.24, h * 0.012, '#ffdc85aa')
        }
        rect(x - r * 0.8, top + 0.36 * h, r * 1.6, 9, '#efb955')
      } else {
        const panes = ['#174554', '#285666', '#652831', '#825231', '#38666b', '#22455a']
        const pitch = w / 8
        for (let i = -4; i < 4; i++)
          for (let j = 0; j < h / pitch; j++) {
            rect(x + i * pitch + 1, y + j * pitch + 1, pitch - 2, pitch - 2, panes[~~(R() * 6)])
          }
        const grid = pointed ? 4 : 3
        for (let i = 1; i < grid; i++) {
          const a = x - r + (i * w) / grid
          rect(a - 4, top, 8, h, stone)
          rect(a - 4, top, 2, h, edge)
        }
        for (let j = 1; j <= 2; j++) rect(x - r, top + (j * (base - top)) / 3, w, 5, stone)
        for (let i = 0; i < 6; i++) {
          const a = (TAU * i) / 6
          arc(x + r * 0.46 * Math.cos(a), top + r * 0.46 * Math.sin(a), r * 0.219, edge, 4.3)
        }
        arc(x, top, r * 0.23, '#dda749')
      }
      const grad = ctx.createLinearGradient(x - r, y, x + r, y)
      grad.addColorStop(0, '#090513cc')
      grad.addColorStop(0.38, '#09051336')
      grad.addColorStop(0.86, '#09051314')
      grad.addColorStop(1, '#09051388')
      rect(x - r, y, w, h, grad)
      ctx.restore()
      if (type !== 'door') mould(x - r * 1.19, base, r * 2.38, 9)
    }
    if (bell) {
      for (const s of [-1, 1]) arch(500 + 186 * s, 125, 264, 645, 'bell')
      mould(0, 814, 1000, 47)
      for (let i = 0; i < 15; i++) mould(1 + 68 * i, 46, 51, 44)
    } else if (wall) {
      for (const h of [73, 610, 873, 963]) mould(0, h, 1000, 18)
      for (let i = 0; i < 5; i++) {
        arch(100 + 200 * i, 154, 123, 390, 'glass')
        arch(100 + 200 * i, 683, 83, 155, 'glass')
      }
      for (let i = 0; i < 45; i++) mould(2 + i * 22, 9, 16, 38)
    } else {
      for (const h of [53, 485, 511, 956]) mould(0, h, 1000, 21)
      for (const s of [-1, 1]) {
        arch(500 + 292 * s, 111, 128, 314, 'glass')
        arch(500 + 292 * s, 624, 141, 245, 'glass')
      }
      arch(500, 550, 240, 460, 'door')
      for (const [r, c] of [
        [193, gloom],
        [188, edge],
        [178, stone],
        [163, gloom],
        [158, edge],
        [151, '#1a2d37'],
      ])
        arc(500, 264, r, c)
      for (let i = 0; i < 12; i++) {
        ctx.save()
        ctx.translate(500, 264)
        ctx.rotate((i * TAU) / 12)
        rect(-3, -153, 6, 131, stone)
        arc(0, -125, 8, '#ffcd65')
        ctx.rotate(TAU / 24)
        arc(0, -106, 25, edge, 5)
        arc(0, -106, 21, i % 3 ? '#3b747c' : '#992926')
        arc(0, -106, 8, '#e6be66')
        ctx.restore()
      }
      arc(500, 264, 64, edge, 8)
      arc(500, 264, 37, gloom)
      arc(500, 264, 26, '#e2ae4d')
    }
    const patina = ctx.getImageData(0, 0, canvas.width, canvas.height),
      px = patina.data
    for (let k = 0; k < px.length; k += 4) {
      const d = (R() - 0.52) * 23
      px[k] += d
      px[k + 1] += d
      px[k + 2] += d
    }
    ctx.putImageData(patina, 0, 0)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    tex.name = key
    return maps.push(tex) - 1
  }
  function pinnacle(x, y, z, h, r, c) {
    shaft(x, y, z, r, 0.18 * h, c, 6, r * 0.83)
    shaft(x, y + h * 0.18, z, r * 0.68, h * 0.42, c, 6, r * 0.32)
    shaft(x, y + h * 0.6, z, r * 0.64, h * 0.4, c, 6, 0.023)
  }
  function tower(x, y, z, size, spire = true, plain = false) {
    const w = size,
      a = w * 0.472,
      top = y + w * 1.6
    const color = l ? 0xffefd5 : 0xccbfab
    box(x, y, z, w, w * 0.79, w, color, 7)
    box(x, y + w * 0.785, z, w, w * 0.815, w, 0xffffff, stonework('belfry'))
    for (const [f, m, s, c] of [
      [0.67, 0.05, 1.03, rock],
      [0.755, 0.045, 1.089, trim],
      [1.554, 0.058, 1.05, rock],
      [1.612, 0.051, 1.12, trim],
    ]) {
      box(x, y + w * f, z, w * s, w * m, w * s, c)
    }
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        const b = x + a * s,
          d = z + a * q
        box(b, y, d, 0.53, w * 1.56, 0.53, trim)
        box(b, y + w * 1.47, d, 0.75, 0.42, 0.75, rock)
        pinnacle(b, top + 0.06 * w, d, w * 0.27, 0.22, trim)
      }
    const cover = l ? 0x426569 : 0x354557
    let cap = top + w * 0.069
    if (plain) {
      for (let i = -2; i <= 2; i++)
        for (const sign of [-1, 1]) {
          box(x + i * w * 0.19, cap, z + sign * a, w * 0.108, 0.9, 0.35, trim)
          box(x + sign * a, cap, z + i * w * 0.19, 0.35, 0.9, w * 0.108, trim)
        }
      block(x, z, w, w, cap + 1)
      return
    }
    if (spire) {
      shaft(x, cap, z, w * 0.585, w * 0.27, cover, 8, w * 0.389)
      cap += w * 0.27
      shaft(x, cap, z, w * 0.383, w * 1.34, cover, 8, 0.13)
      for (let i = 0; i < 8; i++) {
        const t = (TAU * i) / 8,
          r = w * 0.384
        rod(
          [x + r * Math.cos(t), cap, z + r * Math.sin(t)],
          [x, cap + w * 1.34, z],
          0.047,
          l ? 0x718e89 : 0x646f73,
          3,
          0.026,
        )
      }
      cap += w * 1.34
    } else {
      const v = l ? 0x498487 : 0x3a4e61
      shaft(x, cap, z, w * 0.468, 0.16 * w, v, 12, 0.423 * w)
      shaft(x, cap + 0.16 * w, z, w * 0.423, 0.163 * w, v, 12, 0.277 * w)
      shaft(x, cap + 0.323 * w, z, w * 0.277, 0.113 * w, v, 12, 0.081 * w)
      shaft(x, cap + 0.42 * w, z, 0.32, 0.49, trim, 6, 0.25)
      cap += w * 0.42 + 0.49
    }
    shaft(x, cap, z, 0.243, 0.32, gold, 7, 0.09)
    shaft(x, cap + 0.23, z, 0.068, 1.74, gold, 6)
    box(x, cap + 1.31, z, 1.14, 0.115, 0.105, gold)
    block(x, z, w, w, cap)
  }
  function church(x, z, y, id) {
    const w = 18,
      h = 18,
      t = y + h,
      face = stonework('front'),
      flank = stonework('wall')
    const paint = l ? 0xfff4e7 : 0xeee4d7
    for (const s of [-1, 1]) {
      const b = z + 11.5 * s
      quad(
        [x - 9 * s, y, b],
        [x + 9 * s, y, b],
        [x + 9 * s, t, b],
        [x - 9 * s, t, b],
        paint,
        face,
        1,
        1,
        0.57,
      )
      const a = x + 9 * s
      quad(
        [a, y, z + 11.5 * s],
        [a, y, z - 11.5 * s],
        [a, t, z - 11.5 * s],
        [a, t, z + 11.5 * s],
        paint,
        flank,
        1,
        1,
        0.65,
      )
      for (let k = 0; k <= 5; k++) {
        const c = z + (k - 2.5) * 4.46
        box(a, y, c, 1.56, 5.28, 1.03, rock, 7)
        box(a, y + 5.28, c, 1.22, 6.32, 0.92, trim)
        box(a, y + 11.6, c, 0.94, 5.67, 0.76, rock, 7)
        for (const j of [5.2, 11.51, 16.68]) box(a, y + j, c, j > 6 ? 1.12 : 1.7, 0.36, 1.06, trim)
        if (!l) pinnacle(a, t - 0.06, c, 2.57, 0.43, trim)
      }
      for (const q of [-1, 1]) {
        const d = x + q * 3.45
        shaft(d, y, b, 0.36, 8.67, trim, 8)
        box(d, y + 0.17, b, 0.99, 0.73, 0.92, rock)
        box(d, y + 8.25, b, 1.14, 0.47, 1.1, trim)
        shaft(d, y + 8.72, b, 0.286, 8.64, trim, 8)
        box(d, t - 1.45, b, 0.91, 0.44, 0.89, trim)
      }
      box(x, y + 8.43, b, 18.4, 0.23, 0.5, trim)
      box(x, y + 8.26, b, 18.18, 0.17, 0.32, rock)
      // Raised archivolt catching light above the painted rose.
      for (let j = 0; j < 20; j++) {
        const pt = (i) => [
          x + 3.375 * Math.sin((TAU * i) / 20),
          t - 4.752 + 3.375 * Math.cos((TAU * i) / 20),
          b,
        ]
        rod(pt(j), pt(j + 1), 0.142, trim, 4)
      }
    }
    box(x, t - 0.71, z, w + 0.51, 0.38, 23.49, rock)
    box(x, t - 0.33, z, w + 1, 0.42, 23.94, trim)
    M.roof(x, t + 0.09, z, w + 1, 24, 5, 0xffffff, tile, l ? 0.31 : 0.13)
    if (l) {
      if (id === 2) {
        for (let i of [-1, 1]) tower(x + 8 * i, y + 14, z + 8, 6.3, false, true)
        tower(x, y + 17, z - 3.4, 7.9, false)
      } else if (id === 1) {
        tower(x - 7.9, y + 10, z + 7, 5.7, false)
        const ring = (h, r, up, R, col) => shaft(x, y + h, z - 2.4, r, up, col, 16, R)
        ring(19, 6, 3.4, 5.32, trim)
        ring(22.4, 5.6, 1, 5.6, rock)
        for (let i = 0; i < 7; i++) {
          const f = (k) => Math.cos(k * 0.2) * 5.56
          ring(23.4 + i * 0.77, f(i), 0.78, f(i + 1), 0x526f6a)
        }
        ring(28.6, 1.11, 2, 1.12, trim)
        ring(30.6, 1.3, 1.45, 0.11, 0x425a61)
        block(x, z - 2.4, 11, 11, y + 32.1)
      } else {
        for (const j of [-1, 1])
          for (let k = -2; k <= 2; k++) pinnacle(x + j * 8.7, y + 17.8, z + k * 4.5, 3.47, 0.67, trim)
        tower(x + 6.4, y + 14, z - 7.6, 5.3, true)
      }
    } else if (id === 2) {
      // The rebuilt brick tower of All Hallows, at the west end.
      box(x, y + 14, z + 8, 6.81, 12.4, 6.81, 0xc26c46, 7)
      for (const k of [18, 22, 26]) box(x, y + k, z + 8, 7.38, 0.36, 7.33, trim)
      for (const sign of [-1, 1])
        for (const j of [-1, 0, 1]) {
          box(x + sign * 3.42, y + 22.7, z + 8 + j * 1.26, 0.16, 2.87, 0.74, ink)
          box(x + j * 1.26, y + 22.7, z + 8 + sign * 3.42, 0.74, 2.87, 0.16, ink)
        }
      shaft(x, y + 26.4, z + 8, 2.24, 4.93, trim, 8, 1.87)
      shaft(x, y + 31.33, z + 8, 2.07, 3.75, 0x414158, 8, 0.14)
      shaft(x, y + 35, z + 8, 0.094, 1.8, gold, 5)
      box(x + 0.44, y + 36.19, z + 8, 1.32, 0.44, 0.144, gold)
      block(x, z + 8, 7, 7, y + 35.7)
    } else tower(x, y + 14, z + 7, 6.37, id === 0, id === 1)
    block(x, z, 21, 23, y + 23)
  }
  function tree(x, y, z, w) {
    const h = w * 1.46,
      toss = random(1317 * x + 338 * z)
    shaft(x, y, z, w * 0.102, h, oak, 6, 0.112)
    for (let k = 0; k < 6; k++) {
      const a = k * 2.4,
        b = x + Math.sin(a) * w * 0.65,
        d = z + Math.cos(a) * w * 0.65,
        up = y + h * (0.68 + rand() * 0.5)
      rod([x, y + h * 0.42, z], [b, up, d], 0.132, oak, 4, 0.049)
      if (!l) {
        for (let i = 0; i < 3; i++) {
          const u = b + rand() * 2 - 1,
            v = up + rand() * 2 + 0.4,
            f = d + rand() * 2 - 1
          rod([b, up, d], [u, v, f], 0.063, oak, 3, 0.018)
          for (let s of [-1, 1])
            rod(
              [u - 0.26 * (u - b), v - 0.26 * (v - up), f - 0.26 * (f - d)],
              [u + s * 0.84, v + toss() * 0.85 + 0.33, f + toss() * 1.2 - 0.6],
              0.029,
              0x45272a,
              3,
              0.003,
            )
        }
      } else {
        const r = w * (0.38 + rand() * 0.35)
        const lower = pick([0x254630, 0x315130, 0x506326]),
          upper = pick([0x748229, 0x8e962c, 0x445f22, 0x676d1b])
        const leafRing = (t, pitch, scale) =>
          Array.from({ length: 7 }, (_, i) => {
            const angle = (TAU * i) / 7 + pitch,
              span = scale * r * (0.79 + toss() * 0.36)
            return [b + Math.sin(angle) * span, up + r * (t + 0.19 * toss()), d + Math.cos(angle) * span]
          })
        const low = leafRing(-0.5, 0.11, 0.74),
          mid = leafRing(-0.086, 0, 1),
          high = leafRing(0.388, 0.14, 0.74)
        for (let i = 0; i < 7; i++) {
          const j = (i + 1) % 7
          M.face([low[i], low[j], [b, up - r * 0.926, d]], lower)
          quad(low[i], low[j], mid[j], mid[i], lower, 0, 1, 1, 0.69)
          quad(mid[i], mid[j], high[j], high[i], upper, 0, 1, 1, 0.66)
          M.face([high[i], high[j], [b, up + 0.86 * r, d]], upper)
          const [u, v, g] = mid[i]
          for (let q = 0; q < 3; q++) {
            const dx = (q - 1) * 0.21 * r,
              dz = (toss() - 0.5) * 0.4 * r
            M.face(
              [
                [u, v, g],
                [u + dx + 0.16, v + 0.27, g + dz],
                [u + dx, v + 0.43 + toss() * 0.28, g + dz + 0.29],
              ],
              toss() > 0.5 ? 0x96a44b : 0x63752d,
            )
          }
        }
        for (let j = 0; j < 4; j++) {
          const aa = rand() * TAU,
            f = d + Math.sin(aa) * r * 0.954,
            u = b + Math.cos(aa) * r * 0.954,
            v = up + r * (toss() - 0.7) * 0.65
          shaft(u, v - 0.13, f, 0.014, 0.13, 0xe5701d, 4, 0.167)
          shaft(u, v, f, 0.167, 0.142, 0xffae21, 4, 0.019)
        }
      }
    }
  }
  function flag(x, y, z, c, len = 3) {
    shaft(x, y, z, 0.045, len * 1.4, oak, 5)
    const geo = new T.PlaneGeometry(len, len * 0.54, 8, 2)
    geo.translate(len / 2, -len * 0.27, 0)
    const mat = new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })
    const mesh = new T.Mesh(geo, mat)
    scene.add(mesh)
    mesh.position.set(x, y + len * 1.36, z)
    flags.push(mesh)
  }
  function clothes(x, y, z, w) {
    const h = (i) => y - Math.sin(i * Math.PI) * 0.8
    for (let k = 0; k < 8; k++) {
      const a = x + (w * k) / 8,
        b = a + w / 8,
        c = h(k / 8),
        d = h((k + 1) / 8)
      rod([a, c, z], [b, d, z], 0.025, oak, 3)
      if (rand() > 0.16)
        quad(
          [a + 0.18, c - 1.6, z + 0.49],
          [b - 0.05, d - 1.6, z + 0.38],
          [b - 0.19, d, z],
          [a + 0.19, c, z],
          pick([0xf6edd4, 0xfbe8bb, 0xb32720, 0xdbac4d, 0x3f7281]),
        )
    }
  }
  function market(x, y, z) {
    for (let i of [-1, 1]) for (let k of [-1, 1]) shaft(x + i * 2, y, z + k, 0.07, 2.9, oak, 4)
    box(x, y + 0.65, z, 4, 0.38, 2, wood, 8)
    const c = pick([0xb0331a, 0x245868, 0x9d3239, 0xd89029])
    for (let i = -4; i < 4; i++) {
      let a = x + i * 0.58
      quad(
        [a, y + 2.65, z + 1.42],
        [a + 0.58, y + 2.65, z + 1.42],
        [a + 0.58, y + 3.45, z - 1.3],
        [a, y + 3.45, z - 1.3],
        i % 2 ? trim : c,
      )
      box(a + 0.29, y + 2.35, z + 1.4, 0.58, 0.31, 0.04, i % 2 ? trim : c)
      for (let j = 0; j < 4; j++)
        shaft(
          a + rand() * 0.47,
          y + 1,
          z + rand() * 1.4 - 0.7,
          0.13,
          0.19,
          i % 2 ? 0xe48418 : 0xbd3124,
          4,
          0.08,
        )
    }
  }
  const extras = l
    ? {
        0: [
          ['João V', 'king'],
          ['A servant', 'sailor'],
        ],
        1: [['Maria Ana', 'queen']],
        2: [['A tutor', 'scholar']],
      }
    : {
        0: [['Samuel Pepys', 'clerk']],
        1: [
          ['Robert Boyle', 'noble'],
          ['Lord Brouncker', 'noble'],
          ['Samuel Pepys', 'clerk'],
        ],
        2: [
          ['Dr Goddard', 'scholar'],
          ['Dr Whistler', 'noble'],
        ],
        5: [['William Batten', 'noble']],
      }
  function station(s) {
    const { x, y, z, baseZ: b, id, prop } = s,
      base = floor(x, b)
    if (id === 6) {
      box(x, base - 3, b, 10, 23, 11, 0xfad6ab, l ? 1 : 4)
      box(x, y - 2, b, 12, 1, 12, trim)
      box(x, y - 1, b, 11, 1, 12.5, wood, 8)
      for (const n of [-1, 1]) for (const k of [-1, 1]) shaft(x + 4.6 * n, y, b + 4.4 * k, 0.42, 7, rock)
      M.roof(x, y + 7, b, 13, 13, 5, 0xffffff, tile, 0.42)
      shaft(x, y + 3.5, b, 1.7, 3, gold, 12, 0.53)
      shaft(x, y + 3, b, 0.37, 1.6, oak)
      flag(x + 4.4, y + 6, b, 0xb71e1a, 4.5)
      for (let i = 0; i < 52; i++) {
        const a = TAU * rand(),
          r = 1 + rand() * 0.43
        rod(
          [x + r * Math.sin(a), y + 0.05, z + r * Math.cos(a)],
          [x + r * Math.sin(a + 0.97), y + rand() * 0.37, z + r * Math.cos(a + 0.97)],
          0.063,
          pick([wood, oak, 0x9f6e36]),
          4,
        )
      }
      block(x, b, 11, 12, y + 12)
      return
    }
    const w = 22,
      bottom = y - 1.9
    box(x, base - 3.2, b, w, bottom - base + 3.2, 14, trim, l ? 1 : 4)
    for (let i = -3; i <= 3; i++) box(x + i * 3, bottom - 2.7, b + 7, 1.8, 2.65, 0.15, oak)
    box(x, bottom - 0.27, b, w + 0.7, 0.3, 15, trim)
    // Three-sided stage. The roof projects over the room but leaves the perch open.
    box(x, bottom, b - 5.95, w, 6.1, 2, rock, 8)
    box(x, bottom, b, w, 0.2, 14, 0xf3cfa8, 8)
    for (let k = -2; k <= 2; k++) {
      let a = x + k * 4
      box(a, bottom + 0.83, b - 4.85, 3.56, 4.48, 0.22, oak)
      const cloth = k === 0 && l && id < 2 ? 'banner' : Math.abs(k) === 1 ? 'window' : 'shelves'
      const surface = inlay(maps, cloth)
      quad(
        [a - 1.65, bottom + 1, b - 4.54],
        [a + 1.65, bottom + 1, b - 4.54],
        [a + 1.65, bottom + 5.14, b - 4.54],
        [a - 1.65, bottom + 5.14, b - 4.54],
        cloth === 'window' ? 0xffffff : 0xffebcc,
        surface,
      )
      for (let j of [-1, 1]) {
        box(a + j * 1.68, bottom + 0.97, b - 4.55, 0.061, 4.24, 0.12, gold)
        box(a + j * 1.78, bottom + 0.93, b - 4.58, 0.048, 4.3, 0.09, wood)
      }
      for (let yy of [0.9, 5.17]) box(a, bottom + yy, b - 4.52, 3.54, 0.077, 0.14, gold)
    }
    for (const n of [-1, 1])
      for (let i = -1; i <= 1; i++) {
        shaft(x + 10 * n, bottom, b + i * 5, 0.48, 6.4, trim, 8)
        box(x + 10 * n, bottom + 5.55, b + i * 5, 1.6, 0.61, 1.6, rock)
      }
    for (let n of [-1, 1]) {
      box(x + 8.9 * n, bottom + 0.2, b + 4.72, 1.34, 5.9, 0.43, 0xb02920)
      box(x + 8.9 * n, bottom + 1, b + 4.74, 1.43, 0.23, 0.48, gold)
      box(x + 5.1 * n, bottom + 5.14, b + 4, 5.85, 0.97, 0.26, 0x8c211b)
      for (let j = 0; j < 6; j++) shaft(x + (j * 0.9 + 3) * n, bottom + 4.82, b + 4, 0.1, 0.39, gold)
    }
    box(x, bottom + 6.1, b, w + 0.7, 0.59, 14.6, trim)
    M.roof(x, bottom + 6.7, b, w + 1.3, 15.1, l ? 3.9 : 4.7, 0xffffff, tile, 0.21)
    flag(x - 7, bottom + 9, b, id % 2 ? 0xd73920 : 0x1a6162, 4.5)
    if (l && id === 0) tower(x - 8.85, y + 3.2, b - 3, 4.15)
    if (!l && id === 4) tower(x + 7, y + 3.8, b - 3.7, 4.5)
    block(x, b, 22, 14, y + 9)
    for (let j = -9; j <= 9; j += 3) shaft(x + j, bottom, b + 7.2, 0.135, 1.9, trim)
    box(x, y - 0.22, b + 7.2, 19, 0.22, 0.52, wood)
    box(x, y - 0.42, b + 7.51, 0.86, 0.38, 0.77, oak, 8)
    box(x, y - 0.18, b + 7.54, 0.92, 0.056, 0.83, gold)
    box(x, y - 0.062, b + 7.55, 0.94, 0.065, 0.85, gold)
    for (let j of [-1, 0, 1])
      rod([x + j * 0.28, y - 0.31, b + 7.89], [x + j * 0.28, y - 0.31, b + 7.92], 0.047, gold, 8)
    box(x, bottom + 1.12, b + 1, 6, 0.21, 2.3, wood, 8)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) shaft(x + i * 2.7, bottom, b + 1 + j * 0.76, 0.116, 1.18, oak)
    const table = bottom + 1.35
    for (let j = -2; j <= 2; j++) {
      const a = x + j * 1.02
      if (prop === 'Feast') {
        shaft(a, table, b + 1.48, 0.52, 0.035, trim)
        shaft(a, table + 0.05, b + 1.5, 0.31, 0.19, 0xcf7123, 7, 0.18)
        shaft(a, table, b + 0.62, 0.139, 0.48, gold)
      } else {
        box(a, table, b + 1.6, 1, 0.09, 0.63, 0xffdf98)
        shaft(a, table + 0.09, b + 1.7, 0.075, 0.04, 0xb42616)
      }
    }
    if (prop === 'Pump' || prop === 'Globe') {
      shaft(x, table, b + 1, 0.79, 0.31, gold)
      if (prop === 'Pump') {
        for (const n of [-1, 1]) shaft(x + n * 0.72, table, b + 1, 0.08, 2, gold)
        const glass = new T.Mesh(
          new T.SphereGeometry(0.77, 20, 12),
          new T.MeshPhongMaterial({ color: 0x95e9ef, transparent: true, opacity: 0.33, shininess: 90 }),
        )
        glass.scale.y = 1.3
        glass.position.set(x, table + 1.11, b + 1)
        scene.add(glass)
        box(x, table + 1.99, b + 1, 1.8, 0.14, 0.21, oak)
        shaft(x, table + 0.3, b + 1, 0.16, 0.59, trim)
      }
      const { ball: thing, shell } = lantern(prop)
      thing.position.set(x, table + 1.1, b + 1)
      scene.add(thing)
      stationProps.push({ thing, shell, prop, table })
    } else if (prop === 'Press') {
      for (const j of [-1, 1]) box(x + j * 1.36, table, b + 0.9, 0.3, 2.44, 0.38, oak)
      box(x, table + 2.31, b + 0.9, 3, 0.32, 0.6, wood)
      shaft(x, table + 0.26, b + 0.9, 0.21, 2.75, ink)
      box(x, table + 0.2, b + 0.9, 2.4, 0.2, 1, oak)
    } else if (prop === 'Throne' || prop === 'Study') {
      for (let j of [-1, 1]) {
        shaft(x + j * 0.56, table, b + 0.74, 0.18, 0.17, gold, 10)
        shaft(x + j * 0.56, table + 0.14, b + 0.74, 0.055, 0.37, gold, 8)
        shaft(x + j * 0.56, table + 0.45, b + 0.74, 0.09, 0.31, gold, 10, 0.2)
      }
      box(x, table, b + 1.64, 1.68, 0.14, 0.83, 0xb53121)
      box(x, table + 0.14, b + 1.62, 1.55, 0.03, 0.74, 0xffdfa2)
      for (let j = 0; j < 6; j++)
        box(x - 0.23, table + 0.172, b + 1.4 + j * 0.08, 0.75, 0.004, 0.018, 0x392014)
      rod([x + 0.06, table + 0.21, b + 1.5], [x + 0.59, table + 0.21, b + 1.5], 0.03, gold, 6)
      shaft(x + 0.61, table + 0.19, b + 1.5, 0.099, 0.041, gold, 10)
    } else if (prop !== 'Feast') {
      box(x - 0.2, table, b + 0.83, 1.68, 0.78, 1.05, 0x70492f, 8)
      for (let j of [-1, 1]) box(x - 0.2 + j * 0.53, table, b + 0.83, 0.12, 0.82, 1.09, gold)
    }
    for (const j of [-1, 1]) {
      shaft(x + 2.61 * j, table, b + 1, 0.083, 0.87, trim)
      shaft(x + 2.61 * j, table + 0.84, b + 1, 0.102, 0.25, gold, 6, 0.001)
    }
    cast.push({ center: x, x: x - 1.21, y: bottom + 0.2, z: b - 0.59, role: s.role, name: s.person })
    for (const [i, [name, role]] of (extras[id] || []).entries())
      cast.push({ center: x, x: x + [1.45, -3.51, 3.7][i], y: bottom + 0.2, z: b - 0.58, role, name })
    rod([x, y - 0.25, b + 7.85], [x, y - 0.12, b + 8.31], 0.058, oak, 8)
    rod([x - 0.36, y - 0.066, b + 8.31], [x + 0.36, y - 0.066, b + 8.31], 0.082, wood, 12)
    for (let n of [-1, 1]) shaft(x + n * 0.34, y - 0.15, b + 8.31, 0.1, 0.17, gold)
    s.z = b + 8.31
  }
  const plan = layout(city)
  const moorings = []
  groundwork(scene, city, maps, plan, M)
  const roofHeight = houses(scene, city, maps, plan, lights)
  for (const stop of sites) station(stop)
  for (const [id, [x, z]] of plan.churches.entries()) {
    const h = floor(x, z)
    const from = new Map(Array.from(M.batches, ([k, v]) => [k, v.pos.length]))
    const n = limits.length
    box(x, h - 4, z, 18.8, 4.15, 23.6, rock, 7)
    church(x, z, h, id)
    // Rotate nave, foundation and flight bounds together. The west door
    // now faces along a lane instead of all churches facing the river.
    const west = !l || id !== 1
    const factor = l ? [1.08, 0.89, 1.04][id] : [0.88, 0.73, 0.86][id]
    for (const [k, mesh] of M.batches) {
      const arr = mesh.pos
      for (let j = from.get(k) || 0; j < arr.length; j += 3) {
        if (west) {
          const a = arr[j] - x
          arr[j] = x - (arr[j + 2] - z)
          arr[j + 2] = z + a
        }
        arr[j + 1] = h + (arr[j + 1] - h) * factor
      }
    }
    for (let j = n; j < limits.length; j++) {
      const [a, b, c, d, H] = limits[j]
      limits[j] = west
        ? [x - d + z, x - c + z, z + a - x, z + b - x, h + (H - h) * factor]
        : [a, b, c, d, h + (H - h) * factor]
    }
  }
  for (const [x, z, w] of plan.trees) tree(x, floor(x, z) - 0.09, z, w)
  function roadWalk(x, z, a, b) {
    if (Math.max(Math.abs(x), Math.abs(a)) > 186 || Math.min(z, b) < -154) return
    walks.push([x, z, a, b, floor(x, z) + 0.05, true])
  }
  for (const [name, width, pts] of plan.roads) {
    for (let j = 1; j < pts.length; j++) {
      const [x, z] = pts[j - 1],
        [a, b] = pts[j]
      roadWalk(x, z, a, b)
    }
  }
  // Spread traffic between districts even where there are hundreds of short lanes.
  const mix = random(l ? 853 : 192)
  for (let i = walks.length - 1; i > 0; i--) {
    const j = Math.floor(mix() * (i + 1))
    ;[walks[j], walks[i]] = [walks[i], walks[j]]
  }
  walks.length = Math.min(70, walks.length)
  // Break the long linear piers into timber landings and river stairs.
  for (let i = -9; i <= 9; i++) {
    const x = i * 20 + rand() * 7 - 3
    if (l ? x > -37 && x < 32 : (x < -121 && x > -150) || (x > 92 && x < 182)) continue
    const z = shore(city, x)
    roadWalk(x - 5, shore(city, x - 5) - 1.7, x + 5, shore(city, x + 5) - 1.7)
    if (i % 4 === 0) {
      market(x, 1, z - (l ? 3.7 : 1.1))
      continue
    }
    const length = Math.max(6, Math.min(56 - z, 7 + rand() * 12)),
      w = 3 + rand() * 4.7
    const steps = i % 3 === 0
    if (steps) {
      for (let j = 0; j < 7; j++) box(x, -1, z + j * 0.69, w, 2 - j * 0.21, 0.83, 0xc7b295, 7)
    } else {
      box(x, 0.12, z + length / 2 - 0.3, w, 0.416, length + 1.2, wood, 8)
      for (let k = 0; k < length; k += 1.23) box(x, 0.55, z + k, w, 0.09, 0.075, 0x532d21)
      for (let k = 0; k <= length; k += 3.26)
        for (const j of [-1, 1]) {
          const a = x + j * w * 0.5
          shaft(a, -2, z + k, 0.181, 3, oak)
          shaft(a, 0.86, z + k, 0.198, 0.075, 0x2e2523)
        }
    }
    for (let j = 0; j < 6; j++) {
      const a = x + rand() * 5 - 2.5,
        b = shore(city, a) - 0.64 - rand() * 1.22
      if (j % 2) box(a, 1, b, 0.94, 1, 0.94, wood, 8)
      else {
        shaft(a, 1, b, 0.46, 1.19, wood, 9)
        for (const h of [1.16, 1.97]) shaft(a, h, b, 0.465, 0.09, ink)
      }
    }
    const a = x + w * 0.5 + 2.35,
      t = z + length * 0.68 + 1.46
    moorings.push([a, t])
  }
  const fleet = watermen(scene, city, maps, moorings)
  const landmarks = makeLandmarks({ scene, city, maps, block, flag, walks, tree })
  if (l) {
    for (const [x, z] of [
      [3, 26],
      [12, 26],
      [21, 26],
      [17, 10],
      [-18, -134],
      [-11, -134],
      [-4, -134],
      [-16, -121],
      [-9, -121],
      [1, -121],
    ])
      market(x, floor(x, z), z)
    for (const [j, x] of [73, 79, 86, 96, 103, 120, 126, 132].entries()) {
      const z = 29 + Math.sin(j * 1.6) * 1.62
      market(x, 1, z)
      if (j % 2 === 0) market(x + 3, 1, 16.8)
      for (let k = 0; k < 4; k++) {
        const u = x + mix() * 4 - 2,
          v = z + 3 + mix() * 1.3
        shaft(u, 1, v, 0.38, 0.8, 0xaf7038, 7, 0.57)
        shaft(u, 1.79, v, 0.49, 0.12, pick([0xe78434, 0xc33b14, 0x596d2e]), 6, 0.26)
      }
    }
    for (const [x, z] of [
      [47, -14],
      [-13, -115],
      [-7, -115],
      [-21, -139],
      [134, 20],
      [147, 22],
      [113, 14],
      [75, 11],
      [110, 38],
    ])
      tree(x, floor(x, z), z, 2.76)
    for (const [x, z, a, b] of [
      [70, 24, 143, 24],
      [71, 36, 133, 36],
      [77, 21, 115, 21],
      [16, 21, 27, 21],
      [0, 32, 20, 32],
      [-22, -128, 1, -128],
      [-14, -117, -14, -130],
      [-118, 32, -74, 32],
    ]) {
      for (let i = 0; i < 4; i++) roadWalk(x, z + i * 0.49, a, b + i * 0.49)
    }
    // Two hulls on the stocks in the riverside shipyard.
    for (const [x, z] of [
      [-112, 26],
      [-79, 21],
    ]) {
      for (let i = -2; i <= 2; i++) box(x + i * 2, 1, z, 0.49, 0.32, 17, wood)
      for (let j = -7; j <= 7; j++) {
        const half = 3.2 - j * j * 0.045
        box(x, 1.24, z + j, half * 1.25, 0.48, 0.47, oak)
        for (let s of [-1, 1])
          rod(
            [x + s * half * 0.55, 1.43, z + j],
            [x + s * half, 4.16 + 0.024 * j * j, z + j],
            0.14,
            wood,
            4,
          )
      }
      for (let s of [-1, 1])
        for (let j = 0; j < 4; j++) box(x + s * 4, 1, z - 6 + j * 4, 0.18, 5, 0.18, oak)
      rod([x - 4, 6, z + 2], [x + 4, 6, z + 2], 0.21, oak, 4)
    }
  } else {
    whiteTower(scene, maps, block, flag, walks)
    for (const [x, z] of [
      [-47, -58],
      [-40, -58],
      [-31, -54],
      [-24, -54],
      [-84, 30],
      [-76, 30],
      [-78, -137],
      [-60, -137],
      [-8, -113],
    ])
      market(x, floor(x, z), z)
    for (const [x, z, a, b] of [
      [-89, 34, -70, 34],
      [-49, -52, -38, -52],
      [-11, -108, 7, -109],
      [97, 40, 165, 40],
      [89, 23, 90, -16],
      [-80, -114, -52, -114],
      [-139, -79, -109, -79],
      [-6, 33, 15, 33],
    ]) {
      for (let i = 0; i < 4; i++) roadWalk(x, z + i * 0.54, a, b + i * 0.54)
    }
    for (const [x, z] of [
      [96, -29],
      [104, -29],
      [117, -33],
      [125, -30],
      [84, 16],
      [-5, -115],
      [-12, -113],
      [-63, -133],
      [-75, -134],
    ]) {
      tree(x, floor(x, z), z, 3.6)
    }
  }
  // A few lines of washing hang in protected back courts.
  for (const [i, lot] of plan.lots.entries()) {
    if (lot.outer || i % 17 !== 0 || Math.abs(lot.v) > 0.45 || lot.w < 6) continue
    clothes(lot.x - lot.w * 0.38, lot.y + lot.h * 0.48, lot.z + lot.d * 0.5 + 0.14, lot.w * 0.71)
  }
  // Far hills, houses across the water and the outline of the opposite bank.
  {
    const roll = random(l ? 915 : 211),
      n = 428
    const { sin, cos, pow } = Math
    // Rounded contour lines leave an open reach of water around the ships.
    // The two higher ridges have independent crests so the valleys overlap.
    function bank(a, offset = 0) {
      const x = sin(a),
        z = cos(a),
        r = 1 / pow(x ** 4 + z ** 4, 0.25)
      const bend = 6 * cos(7 * a) + 3 * sin(13 * a) + 1.9 * cos(19 * a)
      return [x * r * (281 + bend + offset), z * r * ((l ? 220 : 208) + bend + offset) - 25]
    }
    const bands = [-7, 2, 17, 43, 72, 101, 142]
    const tones = l
      ? [0xc5ae7a, 0x68825e, 0x71815a, 0x71816e, 0x6a8186, 0x707a8b]
      : [0x846e57, 0x68615b, 0x686c66, 0x6a6f69, 0x797c81, 0x808492]
    let last
    for (let j = 0; j <= n; j++) {
      const a = (TAU * (j % n)) / n
      const shelf = 1.7 + 0.51 * cos(a * 11) + 0.39 * sin(a * 19)
      const ridge =
        0.52 + 0.25 * cos(7 * a) + 0.16 * sin(15 * a) + 0.057 * cos(26 * a) + 0.036 * sin(51 * a)
      const peak =
        0.52 + 0.21 * sin(9 * a) + 0.15 * cos(18 * a) + 0.06 * sin(34 * a) + 0.032 * cos(71 * a)
      const ripple = sin(74 * a) * 0.68 + sin(a * 123) * 0.67 + sin(a * 49) * 0.8
      const point = bank(a, 1)
      // Recede at the ends of the reach instead of closing it with a cliff.
      const strand = Math.min(1, Math.abs(point[1] - 90) / 86)
      const heights = [
        -4,
        shelf,
        shelf + ridge * 3,
        5 + strand * (ripple + ridge * (l ? 22 : 7)),
        7 + strand * (ripple + peak * (l ? 34 : 11)),
        9 + ripple + strand * (l ? 34 : 12) * (0.58 + 0.32 * cos(5 * a) + 0.18 * sin(18 * a)),
        12 +
          ripple +
          strand * (l ? 35 : 16) * (0.55 + 0.26 * sin(8 * a) + 0.14 * cos(21 * a) + 0.049 * sin(49 * a)),
      ]
      const strip = bands.map((s, i) => {
        const [x, z] = bank(a, s)
        return [x, heights[i], z]
      })
      if (last)
        for (let i = 0; i < bands.length - 1; i++) {
          quad(
            strip[i],
            last[i],
            last[i + 1],
            strip[i + 1],
            tones[i],
            7,
            1,
            i + 1,
            i === 0 ? 0.59 : 0.87,
          )
        }
      last = strip
      if (j === n || (j % 2 && roll() < 0.44)) continue
      if (j % 3 !== 1 && strand > 0.4) {
        const [u, y, v] = strip[3],
          h = 1.1 + 3.4 * roll()
        for (let k = 0; k < 4; k++) {
          const x = u + roll() * 10 - 5,
            z = v + roll() * 5 - 2.5
          const leaf = l ? (roll() > 0.64 ? 0x4c6350 : 0x526949) : 0x5c594b
          const w = 1.05 + roll() * 1.7
          M.face(
            [
              [x - w, y - 2, z],
              [x + w, y - 2, z],
              [x, y + h, z],
            ],
            leaf,
          )
          M.face(
            [
              [x, y - 2, z - w],
              [x, y - 2, z + w],
              [x, y + h, z],
            ],
            leaf,
          )
        }
        if (l && j % 8 === 0) {
          box(u, y - 1.8, v, 8, 5, 6, 0xffe7b5)
          M.roof(u, y + 3.2, v, 8.5, 6.5, 1.72, 0xf3bc92, 5)
        }
      }
      const [x, y, z] = strip[2]
      const high = 3 + roll() * 6
      if (l || roll() < 0.4) {
        const c = roll() < 0.48 ? 0x274e43 : 0x536342
        // Narrow cypresses and the occasional wider crown.
        const w = roll() > 0.37 ? 1.32 : 2.6
        shaft(x, y - 0.93, z, w, high + 0.93, c, 5, 0.05)
        if (roll() > 0.53) shaft(x + 2, y - 1, z + 0.89, w * 0.85, high * 0.73, c, 5, 0.05)
      }
    }
    // Tiny roof silhouettes use two slates and gable faces without ridge rods.
    function distantHouse(a, along, rise, width, depth) {
      const [x, z] = bank(a, along)
      const h = rise + (along > 22 ? 6 : 0)
      const r = l ? 2 + roll() * 1.32 : 2.65 + roll() * 2.96
      const f = z - depth * 0.5,
        b = z + depth * 0.5,
        u = x - width * 0.5,
        v = x + width * 0.5
      const color = l ? (roll() < 0.56 ? 0xffd295 : 0xfde5c3) : roll() < 0.5 ? 0xbda790 : 0xb78269
      box(x, -1, z, width, h + 1, depth, color, (l ? 1 : 3) + (roll() < 0.4 ? 1 : 0))
      const roof = l ? 0xb45938 : 0x43424b
      quad([u, h, f], [u, h, b], [x, h + r, b], [x, h + r, f], 0xf4dabe, tile, 2, 1, 0.84)
      quad([v, h, b], [v, h, f], [x, h + r, f], [x, h + r, b], 0xf4dabe, tile, 2, 1, 0.84)
      if (along < 21 && !l && Math.abs(a) < 1.23) {
        const [wharfX, wharfZ] = bank(a, 1)
        box(wharfX, -1.44, wharfZ, 13, 2.56, 5.8, 0x82614d, 8)
        for (const k of [-1, 0, 1]) box(wharfX + k * 4.78, -1, wharfZ - 2.93, 0.43, 2.85, 0.41, oak)
        box(x, h - 0.26, f - 0.11, width + 0.18, 0.29, 0.26, roof)
        box(x, h, f - 0.07, 0.16, r, 0.19, oak)
      }
      M.face(
        [
          [v, h, f],
          [u, h, f],
          [x, h + r, f],
        ],
        color,
      )
      M.face(
        [
          [u, h, b],
          [v, h, b],
          [x, h + r, b],
        ],
        color,
      )
      if (!l && roll() < 0.55) box(x + 0.82, h + 1, z + 0.75, 1.25, r + 1.75, 1.25, 0x734434)
    }
    for (let i = -33; i <= 33; i++) {
      const a = 0.042 * i
      if (l && cos(a * 16.4) < -0.07) continue
      if (!l && roll() < 0.125) continue
      distantHouse(a, 9 + roll() * 7, 5 + roll() * (l ? 6 : 10), 7 + roll() * 5, 9 + roll() * 7)
      if (roll() > 0.44) distantHouse(a + 0.028, 28, 7 + roll() * 7, 9 + roll() * 5, 11 + roll() * 5)
    }
    for (const a of l
      ? [-1.116, -0.387, 0.394, 1.129]
      : [-1.155, -0.717, -0.265, 0.215, 0.654, 1.05, 1.42]) {
      const [x, z] = bank(a, 23),
        h = (l ? 17 : 23) + roll() * 7
      box(x, 0, z, 5, h, 5, l ? 0xf0cf9e : 0xbaad9d, 7)
      box(x, h - 5, z, 5.21, 5, 5.21, 0xe2cfbc, stonework('belfry'))
      box(x, h, z, 5.7, 0.52, 5.7, trim)
      const top = l ? 5 : 9 + roll() * 9
      shaft(x, h + 0.5, z, 3.4, top, l ? 0x4e7469 : 0x364051, 8, 0.03)
      shaft(x, h + top, z, 0.094, 1.9, gold, 4)
      box(x, h + top + 1.27, z, 1.27, 0.14, 0.13, gold)
    }
  }
  if (!l) {
    // Old St Paul's stands beyond the playable western edge. Its crossing
    // tower had lost its spire long before Pepys made this walk.
    const x = -238,
      z = -64
    box(x, 5, z, 63, 17, 15, 0xe9d5af, stonework('wall'))
    M.roof(x, 22, z, 64, 16, 6, 0xbfb9b6, 6, 0.05)
    box(x, 6, z, 16, 16, 36, 0xe9d5af, stonework('wall'))
    M.roof(x, 22, z, 17, 37, 5.7, 0xc1beb8, 6, 0.28)
    tower(x, 21, z, 12, false, true)
    for (let j = -5; j <= 5; j++)
      for (let q of [-1, 1]) {
        box(x + j * 5.3, 5, z + q * 7.53, 0.85, 17, 1.25, trim)
        pinnacle(x + j * 5.3, 22, z + q * 7.53, 2.5, 0.59, trim)
      }
  }
  if (walks.length > 126) walks.splice(0, walks.length - 126)
  M.build(scene, maps)
  const crowd = createCrowd(scene, city, walks, cast, floor)
  const candle = new T.PointLight(0xffbb69, 0, 8, 1.2)
  scene.add(candle)
  const load = new GLTFLoader()
  const ready = load.loadAsync(source('merchant.glb')).then((g) => {
    // A small reflection doesn't need every knot, railing and coil of rope.
    // Retain the silhouette and share the vertex buffers with the full model.
    const reflection = []
    g.scene.traverse((part) => {
      if (!part.isMesh) return
      const geo = part.geometry,
        pts = geo.attributes.position,
        idx = geo.index.array
      const a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3(),
        keep = []
      for (let j = 0; j < idx.length; j += 3) {
        a.fromBufferAttribute(pts, idx[j])
        b.fromBufferAttribute(pts, idx[j + 1]).sub(a)
        c.fromBufferAttribute(pts, idx[j + 2]).sub(a)
        if (b.cross(c).lengthSq() > 0.0036) keep.push(idx[j], idx[j + 1], idx[j + 2])
      }
      if (keep.length) {
        const small = new T.BufferGeometry()
        small.setIndex(keep)
        for (const key in geo.attributes) small.setAttribute(key, geo.attributes[key])
        const proxy = new T.Mesh(small, part.material)
        proxy.layers.set(1)
        reflection.push(proxy)
      }
    })
    for (const [x, z, dir, size] of [
      [-99, 82, -1.3, 1.13],
      [54, 75, 1.33, 0.95],
      [137, 94, -0.82, 1.24],
      [-26, 116, 0.84, 1.35],
      [80, 143, -1.72, 0.79],
      [-161, 110, 2, 0.9],
    ]) {
      const ship = g.scene.clone()
      ship.position.set(x, -0.6, z)
      ship.rotation.order = 'YXZ'
      ship.rotation.y = dir
      ship.scale.setScalar(size)
      ship.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true
          c.receiveShadow = true
        }
      })
      for (const part of reflection) ship.add(part.clone())
      scene.add(ship)
      ships.push(ship)
    }
  })
  const smoke = new T.BufferGeometry()
  const smokePoints = new Float32Array(lights.length * 12 * 3)
  smoke.setAttribute('position', new T.BufferAttribute(smokePoints, 3))
  const mist = document.createElement('canvas')
  mist.width = mist.height = 64
  const brush = mist.getContext('2d'),
    fade = brush.createRadialGradient(32, 32, 0, 32, 32, 32)
  fade.addColorStop(0, 'rgba(255,255,255,1)')
  fade.addColorStop(1, 'rgba(255,255,255,0)')
  brush.fillStyle = fade
  brush.fillRect(0, 0, 64, 64)
  const soot = new T.Points(
    smoke,
    new T.PointsMaterial({
      map: new T.CanvasTexture(mist),
      color: 0x887a78,
      opacity: 0.088,
      transparent: true,
      size: 3.27,
      depthWrite: false,
    }),
  )
  soot.material.map.userData.unique = true
  soot.frustumCulled = false
  scene.add(soot)
  let lastAltitude = Infinity
  function height(x, z, altitude = lastAltitude) {
    let h = Math.max(floor(x, z), roofHeight(x, z))
    for (const b of limits)
      if (x > b[0] - 0.38 && x < b[1] + 0.38 && z > b[2] - 0.38 && z < b[3] + 0.38) h = Math.max(h, b[4])
    return Math.max(h, landmarks?.height(x, z, altitude) ?? 0)
  }
  return {
    height,
    ships,
    ceiling: landmarks?.ceiling ?? (() => 62),
    ready,
    update(t, pos, scare, demo, where) {
      lastAltitude = pos.y
      fleet.update(t)
      crowd.update(t, pos, scare)
      for (let i = 0; i < flags.length; i++) {
        const att = flags[i].geometry.attributes.position
        for (let j = 0; j < att.count; j++) {
          const x = att.getX(j)
          att.setZ(j, x * 0.13 * Math.sin(x * 3.3 - t * 6 + i))
        }
        att.needsUpdate = true
      }
      candle.intensity = 0
      if (where && where.id < 6) {
        candle.position.set(where.x, where.y + 1.71, where.baseZ + 1.8)
        candle.intensity = 5 + 0.6 * Math.sin(11 * t)
      }
      for (const { thing, shell, prop, table } of stationProps) {
        const live = where?.prop === prop && demo
        if (prop === 'Globe') {
          const lift = live ? Math.sin((Math.PI * demo.age) / 6) ** 2 : 0.5 + 0.5 * Math.sin(t * 1.67)
          thing.position.y = table + 1.12 + 1.87 * lift
          shell.material.emissiveIntensity = 0.19 + 0.9 * lift
        } else {
          thing.scale.y = (1 + 0.19 * Math.sin(t * 18)) * (live ? 1 - demo.pumps * 0.13 : 1)
          thing.visible = live ? demo.pumps < 4 : t % 5.7 < 3.74
          if (live) candle.intensity = thing.visible ? 6.7 - demo.pumps : 1.6
        }
      }
      for (let i = 0; i < ships.length; i++) {
        ships[i].rotation.z = 0.03 * Math.sin(t * 1.45 + i)
        ships[i].position.y = -0.59 + 0.14 * Math.sin(t * 1.16 + i)
      }
      for (let i = 0; i < lights.length; i++)
        for (let j = 0; j < 12; j++) {
          const a = (j + t * 1.65 + i * 0.73) % 12,
            n = (i * 12 + j) * 3,
            [x, y, z] = lights[i]
          smokePoints[n] =
            x + a * a * (0.023 + 0.013 * Math.sin(i)) + 0.46 * Math.sin(i + t * 1.4 - a * 0.5)
          smokePoints[n + 1] = y + a * (0.58 + 0.19 * Math.cos(i * 3))
          smokePoints[n + 2] = z + Math.sin(a * 0.73 + i) * 0.51
        }
      smoke.attributes.position.needsUpdate = true
    },
  }
}
