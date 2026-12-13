import * as T from 'three'
import { Mason, TAU } from './geometry.js'
import { random } from './cases.js'

const ashlar = 0xffe8cd,
  ivory = 0xffedbd,
  brass = 0xeeb24d,
  gilt = 0xffdb65
const wood = 0x69382b,
  oak = 0x412624,
  iron = 0x27303b,
  slate = 0x334452
const sides = [-1, 1]
const { sin, cos, PI, abs, sqrt } = Math

// Reusable painted surfaces, cut once for each city. Relief on top is geometry.
function paint(maps, name, draw) {
  const key = 'landmark-' + name
  const old = maps.findIndex((m) => m?.name === key)
  if (old > 0) return old
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  draw(ctx)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.name = key
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return maps.push(t) - 1
}

function masonry(maps) {
  return paint(maps, 'coursed-stone', (ctx) => {
    const r = random(178)
    ctx.fillStyle = '#766251'
    ctx.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 10; j++) {
      const y = 51.2 * j
      for (let i = -1; i < 6; i++) {
        const x = ((i + (j % 2) / 2) * 512) / 6
        const tint = 72 + 21 * r()
        ctx.fillStyle = 'hsl(36,25%,' + tint + '%)'
        ctx.fillRect(x, y, 84, 49.5)
        ctx.fillStyle = '#fff7df'
        ctx.fillRect(x, y, 84, 1.2)
        ctx.fillStyle = '#6b514729'
        ctx.fillRect(x, y + 48, 84, 1.8)
        for (let n = 0; n < 185; n++) {
          ctx.fillStyle = r() > 0.5 ? '#55302315' : '#ffffed39'
          ctx.fillRect(x + r() * 80, y + r() * 48, 0.7 + r() * 3, 0.9 + r() * 2)
        }
      }
    }
  })
}

function pennant(maps, emblem) {
  return paint(maps, 'emblem-' + emblem, (ctx) => {
    const gold = '#ffd575'
    ctx.fillStyle = ['#991936', '#0c5a60', '#16355a', '#bd301b'][emblem]
    ctx.fillRect(0, 0, 512, 512)
    ctx.strokeStyle = ctx.fillStyle = gold
    ctx.lineWidth = 11
    ctx.strokeRect(20, 20, 472, 472)
    ctx.lineWidth = 3
    ctx.strokeRect(37, 37, 438, 438)
    ctx.translate(256, 256)
    for (const x of sides)
      for (const y of sides) {
        ctx.beginPath()
        ctx.arc(x * 178, y * 178, 11, 0, TAU)
        ctx.fill()
      }
    ctx.lineWidth = 13
    if (emblem === 0) {
      // Armillary sphere with an oblique zodiac band.
      ctx.save()
      ctx.scale(1, 0.72)
      ctx.rotate(-0.3)
      for (const w of [160, 82, 8]) {
        ctx.beginPath()
        ctx.ellipse(0, 0, w, 160, 0, 0, TAU)
        ctx.stroke()
      }
      for (const y of [-95, 0, 95]) {
        ctx.beginPath()
        ctx.ellipse(0, y, y ? 128 : 158, 27, 0, 0, TAU)
        ctx.stroke()
      }
      ctx.rotate(-0.49)
      ctx.fillRect(-174, -19, 348, 38)
      ctx.restore()
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath()
        ctx.arc(j * 50, 174, 9 - abs(j), 0, TAU)
        ctx.fill()
      }
      ctx.fillRect(-52, -180, 104, 11)
      ctx.fillRect(-6, -203, 12, 48)
    } else if (emblem === 1) {
      for (let j = 0; j < 16; j++) {
        ctx.rotate(PI / 8)
        ctx.beginPath()
        ctx.moveTo(-17, 76)
        ctx.lineTo(0, j % 2 ? 140 : 189)
        ctx.lineTo(17, 76)
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(0, 0, 65, 0, TAU)
      ctx.fill()
    } else if (emblem === 2) {
      ctx.fill(new Path2D('M-158 -72 L-69 8 L0 -117 L69 8 L158 -72 L115 78 H-115Z'))
      ctx.fillRect(-118, 93, 236, 23)
      for (const j of [-1, 0, 1]) {
        ctx.beginPath()
        ctx.arc(j * 158, j ? -84 : -120, 21, 0, TAU)
        ctx.fill()
      }
    } else {
      ctx.fill(new Path2D('M-38 -162H38L22 -22L164 -40V40L22 22L38 162H-38L-22 22L-164 40V-40L-22 -22Z'))
      ctx.fillStyle = '#ffede0'
      ctx.fillRect(-133, -9, 266, 18)
      ctx.fillRect(-9, -133, 18, 266)
    }
  })
}

// Point maps the width of the arch, height and depth into the building's frame.
// Model the vault as well as the faces so a pass under the bridge has a ceiling.
function vault(M, point, radius, spring, rise, top, depth, edge, stone, pale, texture, divisions = 12) {
  for (let j = 0; j < divisions; j++) {
    const a = (PI * j) / divisions,
      b = (PI * (j + 1)) / divisions
    const u = (t) => cos(t) * radius
    const y = (t) => spring + sin(t) * rise
    const wall = (t, d) => point(u(t), y(t), d)
    M.quad(
      wall(a, -depth),
      wall(b, -depth),
      wall(b, depth),
      wall(a, depth),
      0xab9892,
      texture,
      0.28,
      depth * 0.34,
      0.8,
    )
    for (const s of sides) {
      const d = s * depth
      M.quad(
        wall(a, d),
        wall(b, d),
        point(u(b), top, d),
        point(u(a), top, d),
        stone,
        texture,
        abs(u(a) - u(b)) / 4,
        1,
        0.67,
      )
      const lip = d + s * 0.052
      const rim = (t, f) => point((radius + f) * cos(t), spring + (rise + f) * sin(t), lip)
      const w = edge * (abs(j - divisions / 2 + 0.5) < 1 ? 1.23 : 1)
      M.quad(rim(a, -0.02), rim(b, -0.02), rim(b, w), rim(a, w), j % 2 ? pale : stone, 0, 1, 1, 0.82)
    }
  }
}

// Span centres are compressed, with a taller waterway at the parrot's racing line.
// Both the masonry and the flight bounds are cut from this same set of arches.
function londonBridge(M, maps, flag, walks, stone) {
  const rand = random(1647)
  const box = M.box.bind(M),
    rod = M.rod.bind(M),
    shaft = M.shaft.bind(M)
  const x = -135,
    deck = 9.65,
    half = 7.05
  const cuts = [41, 49, 57, 66, 84]
  for (let j = 1; j <= 15; j++) cuts.push(84 + j * (101 / 15))
  const spans = []
  const blocks = []
  for (let j = 0; j < 19; j++) {
    const a = cuts[j],
      b = cuts[j + 1],
      z = (a + b) / 2
    const special = j === 3
    const r = (b - a) / 2 - (special ? 1.56 : 0.94)
    const spring = special ? 2.68 : 3.85 + rand() * 0.7
    const rise = (special ? 8.35 : 7.47 + rand() * 0.5) - spring
    spans.push({ r, z, spring, rise })
    vault(
      M,
      (u, y, d) => [x + d, y, z + u],
      r,
      spring,
      rise,
      deck - 0.37,
      half,
      special ? 0.64 : 0.47,
      0xbaa996,
      0xe3cdaa,
      stone,
      special ? 20 : 10,
    )
    for (const s of sides) {
      const w = (b - a) / 2 - r
      box(x, -2, z + s * (r + w / 2), half * 2, deck + 1.63, w + 0.01, 0xb5a494, stone)
      box(x, spring - 0.27, z + s * (r + w / 2), half * 2 + 0.47, 0.27, w + 0.25, 0xe1c5a2)
    }
  }
  // Projecting starlings, their timber casings and piles, and the piers between arches.
  for (const z of cuts) {
    box(x, -1.32, z, 16, 2.07, 2.8, wood, 8)
    box(x, 0.74, z, 16.35, 0.14, 2.99, 0x956e57, 8)
    for (const s of sides) {
      const tip = x + s * 10.35,
        foot = x + s * 7.95
      M.face(
        [
          [foot, 0.86, z + 1.45],
          [tip, 0.86, z],
          [foot, 0.86, z - 1.45],
        ],
        0x8d6a4d,
        8,
      )
      for (const q of sides) {
        const end = z + q * 1.45
        M.quad([foot, -1, end], [tip, -1, z], [tip, 0.86, z], [foot, 0.86, end], wood, 8)
        for (let i = 0; i < 3; i++) {
          shaft(foot + s * 0.84 * i, -1.1, end - 0.47 * q * i, 0.155, 2.19 + rand() * 0.25, oak, 5)
        }
        rod([foot, 0.73, end], [tip, 0.73, z], 0.095, 0xa97645, 4)
      }
      box(x + s * (half + 0.19), 0.8, z, 0.72, deck - 1.12, 1.38, 0xc2b2a4, stone)
      box(x + s * (half + 0.23), 2.1, z, 0.94, 0.3, 1.66, 0xe6ceb2)
      box(x + s * (half + 0.23), 8.75, z, 0.94, 0.39, 1.73, 0xe6ceb2)
    }
  }
  box(x, deck - 0.38, 113, 15.35, 0.37, 144, 0xcaac90)
  M.quad(
    [x - 7.62, deck, 185],
    [x + 7.62, deck, 185],
    [x + 7.62, deck, 41],
    [x - 7.62, deck, 41],
    0xb89976,
    7,
    3.5,
    30,
  )
  for (let j = 0; j < 29; j++)
    box(x, 0.6, 30.45 + j * 0.372, 14.7, 0.35 + 8.7 * ((j + 1) / 29), 0.382, 0xbba998, stone)
  for (const s of sides) {
    // The cleared northern stretch left by the fire of 1633.
    const a = x + 7.19 * s
    rod([a, 2.34, 30.5], [a, 10.91, 41], 0.19, wood, 4)
    for (let j = 0; j < 8; j++) box(a, 0.58, 31.1 + 1.32 * j, 0.37, 2.2 + 1.07 * j, 0.42, oak)
    for (let j = 0; j < 26; j++) box(a, deck, 41 + j * 1.52, 0.21, 1.44, 0.22, oak)
    for (const h of [0.25, 0.76, 1.29]) box(a, deck + h, 60.25, 0.17, 0.13, 38.55, wood)
    box(x + s * 2.75, deck, 129, 1.02, 0.119, 98, 0x856452, 8)
    for (const b of [44, 76, 108]) walks.unshift([x + s * 0.92, b, x + s * 0.92, b + 30, deck + 0.04])
  }
  // Jettied upper floors, leaded oriels and hanging signs face two ways.
  const signs = [1, 2, 3].map((e) => pennant(maps, e))
  function shop(z, width, s, index) {
    const h = 9.1 + rand() * 5.5,
      peak = 2.7 + rand() * 2
    const y = deck + h,
      a = x + 5.91 * s
    const c = [0xffefa8, 0xc4d4d9, 0xffc587, 0xd8bfb1, 0xf8f2d2, 0xdbaf92][Math.floor(rand() * 6)]
    const timber = rand() < 0.77
    box(a, deck, z, 5.57, h, width, c, timber ? 3 : 4, 0.55)
    box(a, deck + 3.03, z, 6.06, 0.31, width + 0.04, timber ? oak : 0xd2b99e)
    box(a, y - 0.18, z, 6.03, 0.34, width + 0.11, oak)
    box(a, deck - 0.27, z, 5.79, 0.3, width, wood, 8)
    M.roof(a, y, z, 6.33, width + 0.26, peak, 0xffffff, rand() > 0.22 ? 6 : 5, 0)
    box(a + 0.92 * s, y - 0.4, z + 1.75, 0.86, peak + 1.35, 0.63, 0xc46f52, stone)
    box(a + 0.92 * s, y + peak + 0.75, z + 1.75, 1.11, 0.19, 0.84, oak)
    for (const q of sides) {
      const face = a + q * 3.184
      for (const j of sides)
        rod([face, y - 0.07, z + j * (width / 2 + 0.19)], [face, y + peak + 0.06, z], 0.126, oak, 4)
      box(face, y, z, 0.15, peak, 0.19, wood)
      box(face, y + 0.36, z, 0.16, 1.17, 1.13, iron)
      box(face + 0.08 * q, y + 0.44, z, 0.061, 0.99, 0.87, index % 5 ? 0x64828e : 0xffb845)
      box(face + 0.13 * q, y + 0.41, z, 0.08, 1.09, 0.101, oak)
    }
    for (const q of sides) {
      const f = x + s * 8.73,
        b = z + q * (width / 2 - 0.22)
      rod([f, deck - 0.12, b], [f - s * 1.7, deck - (b < 82 ? 1.35 : 2.25), b], 0.157, oak, 4)
      box(f, deck + 0.4, b, 0.21, h - 0.4, 0.2, oak)
    }
    if (index % 3 !== 0) {
      const f = x + s * 8.91
      box(f, deck + 3.48, z, 1.02, 2.62, 2.85, oak)
      box(f, deck + 3.71, z, 1.045, 2.01, 2.57, rand() < 0.37 ? 0xfebb59 : 0x6a858c)
      for (let j = -2; j <= 2; j++) box(f + s * 0.52, deck + 3.61, z + j * 0.609, 0.08, 2.22, 0.091, oak)
      box(f, deck + 4.99, z, 1.16, 0.12, 2.9, wood)
      box(f, deck + 6.07, z, 1.35, 0.22, 3.03, 0x495360)
    }
    const signZ = z - width * (0.16 + rand() * 0.26)
    const outside = x + s * (1.5 + 0.46 * rand()),
      inside = x + s * 2.72
    if (index % 4 !== 1) {
      const h = deck + 3.9 + rand() * 1.43
      box(x + s * 2.35, h, signZ, 1.9, 0.093, 0.115, oak)
      rod([x + s * 2.89, h + 0.72, signZ], [outside, h, signZ], 0.046, brass, 4)
      M.quad(
        [outside, h - 1.38, signZ],
        [inside, h - 1.38, signZ],
        [inside, h, signZ],
        [outside, h, signZ],
        0xffffff,
        signs[index % 3],
      )
    } else {
      for (const t of sides) shaft(x + s * 2.87, deck, z + t * 1.62, 0.38, 0.95, oak, 7)
    }
    blocks.push({ z, width, s, y: y + peak })
  }
  for (const s of sides) {
    for (let j = 0; j < 9; j++) shop(82.9 + j * 6.37, 6.33, s, j + s + 1)
    for (let j = 0; j < 4; j++) shop(151.3 + j * 7, 6.93, s, j)
  }
  // Nonsuch House occupied the full width of the roadway near the southern end.
  const gate = 142
  box(x, deck + 5.85, gate, 16.9, 11.65, 10.05, 0xffefc3, 3)
  for (const h of [5.75, 11.31, 17.39]) {
    box(x, deck + h, gate, 17.72, 0.44, 10.55, oak)
    box(x, deck + h + 0.22, gate, 17.81, 0.093, 10.6, brass)
  }
  M.roof(x, deck + 17.79, gate, 17.9, 10.85, 6.66, 0xfff7e6, 6, 0.2)
  for (const s of sides) {
    box(x + s * 5.92, deck, gate, 5.72, 5.79, 10, 0xdfc9ab, stone)
    const front = gate + s * 5.39
    M.quad(
      [x - 2.4, deck + 5.45, front],
      [x + 2.4, deck + 5.45, front],
      [x + 2.4, deck + 11.53, front],
      [x - 2.4, deck + 11.53, front],
      0xffffff,
      signs[1],
    )
    box(x, deck + 11.52, front, 5.33, 0.13, 0.18, brass)
    for (const q of sides) {
      const a = x + s * 7.27,
        b = gate + q * 4.75
      shaft(a, deck + 1.28, b, 1.46, 17, 0xd8b98e, 8, 1.78)
      for (const h of [6.15, 11.63, 17.86]) {
        shaft(a, deck + h, b, 1.93, 0.46, oak)
        shaft(a, deck + h + 0.24, b, 1.945, 0.115, gilt)
        for (const j of sides) box(a, deck + h - 3.52, b + j * 0.67, 3.02, 2.76, 0.49, iron)
      }
      const crown = deck + 18.3
      shaft(a, crown, b, 2.05, 1.7, 0x426562, 8, 1.3)
      shaft(a, crown + 1.7, b, 1.3, 1.8, 0x557875, 8, 1.64)
      shaft(a, crown + 3.5, b, 1.64, 3.92, 0x335455, 8, 0.11)
      shaft(a, crown + 7.27, b, 0.26, 1.1, gilt, 5, 0.03)
    }
  }
  flag(x, deck + 24.22, gate, 0xb8292c, 4.3)
  box(x, deck + 8.4, 181, 16, 6.1, 9, 0xb5a494, stone)
  for (const s of sides) box(x + s * 5.43, deck, 181, 5.14, 8.4, 9, 0xb5a494, stone)
  vault(
    M,
    (u, y, d) => [x + u, y, 181 + d],
    2.86,
    deck + 4.36,
    3.31,
    deck + 8.4,
    4.5,
    0.55,
    0xb5a494,
    ashlar,
    stone,
  )
  for (let j = -4; j <= 4; j++) box(x + 1.8 * j, deck + 14.48, 181, 1.14, 1.7, 9, 0xc3aa93)
  for (const s of sides) {
    shaft(x + s * 7.3, deck, 179, 2.79, 17.45, 0xb8a494, 8)
    shaft(x + s * 7.3, deck + 17.45, 179, 2.95, 6.34, slate, 8, 0.05)
  }
  function opening(z) {
    for (const span of spans) {
      const offset = abs(z - span.z)
      if (offset < span.r - 0.41)
        return span.spring + span.rise * sqrt(1 - (offset / span.r) ** 2) - 0.67
    }
    return 0
  }
  return {
    height(a, z, y) {
      const dx = abs(a - x)
      if (dx > 10.67 || z < 30.25 || z > 185) return 0
      if (z < 41) return dx < 7.68 ? 1.31 + ((deck - 1.31) * (z - 30.25)) / 10.75 : 0
      if (y < deck - 0.8) {
        if (opening(z)) return 0
        return dx < 8 ? deck : 1.16
      }
      if (dx > 9.56) return 0
      if (dx > 2.66 && z > 79)
        for (const b of blocks) if (b.s * (a - x) > 0 && abs(z - b.z) < b.width / 2 + 0.33) return b.y
      return dx < 7.97 ? deck : 0
    },
    ceiling(a, z, y) {
      if (abs(a - x) > 7.75 || y >= deck - 0.8 || z < 41 || z > 185) return 62
      return opening(z) || 62
    },
  }
}

export function makeLandmarks({ scene, city, maps, block, flag, walks, tree }) {
  const M = new Mason(),
    blocks = masonry(maps)
  let bounds
  if (city === 'london') bounds = londonBridge(M, maps, flag, walks, blocks)
  else {
    palace(M, maps, flag, walks, block, tree, blocks)
    castle(M, flag, block, tree, blocks)
  }
  M.build(scene, maps).children.forEach((mesh) => mesh.layers.enable(1))
  return bounds
}

// Individual windows include weathered lioz stone, leaded lights and carved frames.
function palaceWindow(maps) {
  return paint(maps, 'palace-window', (ctx) => {
    const r = random(6)
    function fill(x, y, w, h, color) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }
    fill(0, 0, 512, 512, '#73482f')
    fill(3, 3, 506, 506, '#efd1a0')
    fill(10, 10, 492, 488, '#aa7041')
    fill(17, 18, 478, 470, '#ffeac0')
    fill(52, 36, 408, 440, '#996035')
    fill(63, 44, 386, 423, '#402c20')
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 6; j++) {
        const x = 77 + i * 90,
          y = 58 + j * 66
        const c = 18 + (6 - j) * 3.3 + r() * 9
        fill(x, y, 86, 63, 'hsl(191,25%,' + c + '%)')
        fill(x, y, 86, 3, '#26313a')
        ctx.strokeStyle = '#acb6a6ba'
        ctx.lineWidth = 2
        ctx.stroke(new Path2D('M' + x + ' ' + (y + 31) + 'l43 -31 43 31 -43 31Z'))
      }
    for (const x of [66, 248, 430]) {
      fill(x, 47, 14, 409, '#3f2319')
      fill(x, 47, 4, 409, '#d39043')
    }
    fill(63, 181, 385, 14, '#543419')
    fill(63, 181, 385, 3, '#f4c163')
    for (const x of [28, 468]) {
      for (let i = 0; i < 5; i++) {
        fill(x, 56 + 85 * i, 15, 62, '#dcab71')
        fill(x, 56 + 85 * i, 3, 62, '#b37747')
      }
    }
  })
}

function galleryTiles(maps) {
  return paint(maps, 'galeria', (ctx) => {
    const r = random(875)
    ctx.fillStyle = '#716854'
    ctx.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 6; i++) {
        ctx.save()
        ctx.translate(((i + 0.5) * 512) / 6, ((j + 0.5) * 512) / 6)
        ctx.fillStyle = r() > 0.4 ? '#f7f0d7' : '#f2eacf'
        ctx.fillRect(-42, -42, 84, 84)
        for (let k = 0; k < 4; k++) {
          ctx.rotate(PI / 2)
          ctx.fillStyle = '#16478b'
          ctx.fill(new Path2D('M0 5 C-21 23 0 28 0 38 C0 28 21 23 0 5'))
          ctx.fill(new Path2D('M42 42 H11 Q41 30 42 11Z'))
          ctx.strokeStyle = '#3260a1'
          ctx.lineWidth = 3
          ctx.stroke(new Path2D('M8 8 Q35 14 30 26 Q20 35 15 22 Q14 13 24 20'))
        }
        ctx.fillStyle = '#0b3a7a'
        ctx.beginPath()
        ctx.arc(0, 0, 6.6, 0, TAU)
        ctx.fill()
        ctx.restore()
      }
  })
}

function palace(M, maps, flag, walks, block, tree, stone) {
  const box = M.box.bind(M),
    rod = M.rod.bind(M),
    shaft = M.shaft.bind(M)
  const window = palaceWindow(maps),
    sphere = pennant(maps, 0),
    cross = pennant(maps, 3)
  const limestone = 0xe1bb87,
    stucco = 0xf6d39c,
    roof = 0x426177
  const X = -20.25,
    Z = 39,
    W = 16.8
  // At the river's edge the bulky square Torreão rises out of its earlier bastion.
  for (const [base, height, extra, tone, mat] of [
    [-2.3, 3.63, 2.64, 0xc69a70, stone],
    [1.32, 0.31, 2.77, ashlar],
    [1.63, 1.27, 1.17, limestone, stone],
    [2.89, 0.27, 1.59, ivory],
    [3.16, 16.92, 0, stucco, stone],
    [19.84, 0.37, 1.12, limestone],
    [20.21, 0.58, 0.95, 0xe2ba79],
    [20.79, 0.36, 1.79, ivory],
    [21.14, 0.29, 1.99, 0xa6774b],
  ])
    box(X, base, Z, W + extra, height, W + extra, tone, mat ?? 0)
  for (const h of [3.26, 7.64, 14.08, 19.64]) {
    box(X, h, Z, W + 0.87, 0.24, W + 0.87, 0xbc8b62)
    box(X, h + 0.24, Z, W + 1.24, 0.21, W + 1.24, ivory)
  }
  for (const s of sides)
    for (const q of sides) {
      const x = X + s * 8.11,
        z = Z + q * 8.11
      box(x, 3.14, z, 1.21, 17.26, 1.21, 0xf0d8ad)
      for (let j = 0; j < 12; j++) box(x, 3.21 + 1.39 * j, z, 1.34, 0.64, 1.34, ashlar)
      box(x, 21.37, z, 1.08, 1.09, 1.08, limestone)
      shaft(x, 22.44, z, 0.6, 0.4, ivory, 8, 0.28)
      shaft(x, 22.84, z, 0.26, 0.49, brass, 8, 0.5)
      shaft(x, 23.33, z, 0.5, 1.3, gilt, 8, 0.02)
    }
  // Four elevations share the same relief. The upper and lower lights are smaller
  // than the richly framed main floor and its projecting balcony.
  for (const s of sides)
    for (const across of [true, false]) {
      const loc = (u, y, d = 0) =>
        across ? [X + u, y, Z + (8.4 + d) * s] : [X + (8.4 + d) * s, y, Z + u]
      const detail = (u, y, d, w, h, t, c) => box(...loc(u, y, d), across ? w : t, h, across ? t : w, c)
      for (let i = -2; i <= 2; i++) {
        const u = 2.91 * i
        for (const [y, h, w] of [
          [4.25, 2.66, 1.74],
          [8.74, 3.91, 2.07],
          [15.25, 2.79, 1.9],
        ]) {
          const p = (a, b) => loc(u + a, y + b, 0.105)
          M.quad(p(-w / 2, 0), p(w / 2, 0), p(w / 2, h), p(-w / 2, h), 0xffffff, window)
          detail(u, y - 0.16, 0.16, w + 0.28, 0.16, 0.43, ivory)
          detail(u, y + h, 0.16, w + 0.26, 0.16, 0.41, ivory)
          if (y < 8) continue
          const left = loc(u - 1.15, y + h + 0.13, 0.18)
          const right = loc(u + 1.15, y + h + 0.13, 0.18)
          const peak = loc(u, y + h + (i % 2 ? 0.59 : 0.86), 0.18)
          M.face([left, right, peak], 0xe0ae6b)
          for (const pt of [left, right]) rod(pt, peak, 0.108, ivory, 4)
        }
        if (abs(i) === 2) continue
        for (const k of sides) {
          const v = u + k * 1.21
          detail(v, 8.37, 0.077, 0.24, 4.34, 0.22, 0xffe7b4)
          detail(v, 12.54, 0.119, 0.43, 0.28, 0.27, ivory)
          rod(loc(v, 7.13, 0.21), loc(v, 8.29, 1.03), 0.19, limestone, 4, 0.29)
        }
      }
      detail(0, 8.26, 0.7, 8.72, 0.33, 1.6, ivory)
      for (const h of [8.69, 9.43]) detail(0, h, 1.36, 8.62, 0.076, 0.12, iron)
      for (let j = -14; j <= 14; j++) {
        detail(j * 0.3, 8.58, 1.37, 0.047, 0.89, 0.052, iron)
        if (j % 4 === 0) shaft(...loc(j * 0.3, 9.51, 1.36), 0.093, 0.24, brass, 5, 0.03)
      }
      for (const k of sides) detail(k * 4.24, 9.42, 0.71, 0.115, 0.089, 1.37, iron)
      M.quad(
        loc(-0.96, 6.53, 1.55),
        loc(0.96, 6.53, 1.55),
        loc(0.96, 9.51, 1.43),
        loc(-0.96, 9.51, 1.43),
        0xffffff,
        sphere,
      )
      for (let j = -8; j <= 8; j++) detail(j, 20.37, 0.58, 0.38, 0.43, 0.54, ivory)
    }
  // Flared slate roof with seams following the change of pitch and a glazed lantern.
  const eaves = [
    [9.51, 21.39],
    [8.21, 22.07],
    [7.25, 23.23],
    [5.51, 26.87],
    [4.22, 28.39],
    [2.09, 29.12],
  ]
  for (let i = 1; i < eaves.length; i++) {
    const [a, y] = eaves[i - 1],
      [b, top] = eaves[i]
    for (const s of sides)
      for (const along of [true, false]) {
        const p = (u, h, d) => (along ? [X + u, h, Z + s * d] : [X + s * d, h, Z + u])
        M.quad(
          p(-a, y, a),
          p(a, y, a),
          p(b, top, b),
          p(-b, top, b),
          0xd5efff,
          6,
          a / 2,
          (top - y) / 3,
          0.81,
        )
        for (let j = -2; j <= 2; j++) {
          const t = j * 0.5
          rod(p(t * a, y, a), p(t * b, top, b), abs(j) === 2 ? 0.104 : 0.057, 0x759193, 4)
        }
      }
  }
  box(X, 29.1, Z, 4.58, 0.32, 4.58, ivory)
  shaft(X, 29.41, Z, 1.84, 2.5, iron)
  for (let j = 0; j < 8; j++)
    shaft(X + 1.87 * cos((j * PI) / 4), 29.4, Z + 1.87 * sin((j * PI) / 4), 0.17, 2.5, ivory)
  for (const [y, w, t, h, c] of [
    [31.86, 2.27, 2.27, 0.4, brass],
    [32.26, 2.34, 1.51, 0.49, roof],
    [32.75, 1.51, 1.91, 0.89, roof],
    [33.64, 1.91, 1.62, 0.83, roof],
    [34.47, 1.62, 0.191, 1.39, 0x607486],
    [35.86, 0.24, 0.17, 1.84, brass],
  ])
    shaft(X, y, Z, w, h, c, 8, t)
  box(X, 37, Z, 1.58, 0.19, 0.2, gilt)
  block(X, Z, 18.85, 18.85, 22.52)
  block(X, Z, 14, 14, 27.78)
  block(X, Z, 5, 5, 35.64)

  // The projecting gallery runs north from the tower, facing the Terreiro.
  const left = -16.35
  box(left, 0.47, 16.88, 8.97, 1.02, 28.5, limestone, stone)
  box(left, 1.43, 16.88, 9.33, 0.21, 28.5, ivory)
  const tiles = galleryTiles(maps)
  box(left - 0.58, 1.57, 16.88, 5.2, 11.38, 28.53, 0xc79569, stone)
  for (let j = 0; j < 7; j++) {
    const z = 5 + 4 * j
    for (const y of [1.61, 7.1]) {
      const main = y > 7
      vault(
        M,
        (u, v, d) => [left + d, v, z + u],
        1.61,
        y + 2.68,
        1.7,
        y + 5.08,
        4.21,
        0.26,
        ashlar,
        ivory,
        stone,
        10,
      )
      box(left, y, z - 2, 8.42, 5.08, 0.79, limestone, stone)
      const a = left + 4.28
      const rear = left + 2.06
      M.quad(
        [rear, y, z - 2],
        [rear, y, z + 2],
        [rear, y + 4.73, z + 2],
        [rear, y + 4.73, z - 2],
        0xdbe5e2,
        tiles,
        2,
        2.5,
      )
      box(rear, y + 0.13, z, 0.16, 3.68, 2.24, 0x563426, 8)
      if (main)
        M.quad(
          [rear + 0.1, y + 0.18, z - 1.06],
          [rear + 0.1, y + 0.18, z + 1.06],
          [rear + 0.1, y + 3.76, z + 1.06],
          [rear + 0.1, y + 3.76, z - 1.06],
          0xf7e2ca,
          window,
        )
      shaft(a, y, z - 2, 0.475, 0.48, ivory)
      shaft(a, y + 0.48, z - 2, 0.33, 1.91, ashlar, 8, 0.27)
      shaft(a, y + 2.39, z - 2, 0.36, 0.33, ivory, 8, 0.52)
      // Twisted mouldings run up the shafts facing the square.
      for (const s of sides) {
        const knot = (t) => [
          a + 0.309 * s * sin((t * PI) / 5),
          y + 0.49 + t * 0.118,
          z - 2 + 0.309 * s * cos((t * PI) / 5),
        ]
        for (let t = 0; t < 16; t++) rod(knot(t), knot(t + 1), 0.071, 0xf4d291, 4)
      }
      if (!main) continue
      box(a, y + 0.84, z, 0.24, 0.139, 3.76, ivory)
      for (let i = -4; i <= 4; i++) shaft(a, y, z + 0.35 * i, 0.098, 0.89, ivory, 5, 0.058)
      if (j % 2 === 0) {
        M.quad(
          [a + 0.46, y - 2.46, z - 0.97],
          [a + 0.46, y - 2.46, z + 0.97],
          [a + 0.19, y + 0.94, z + 0.97],
          [a + 0.19, y + 0.94, z - 0.97],
          0xffffff,
          j % 4 ? cross : sphere,
        )
      }
    }
  }
  for (const y of [6.65, 12.17]) {
    box(left, y, 16.97, 8.87, 0.27, 28.55, limestone)
    box(left, y + 0.27, 16.97, 9.24, 0.2, 28.55, ivory)
  }
  box(left, 12.61, 16.97, 8.65, 0.42, 28.54, ivory)
  for (const s of sides) {
    const x = left + s * 4.76
    M.quad(
      [x, 13, 1.67],
      [x, 13, 31.25],
      [left, 15.4, 31.25],
      [left, 15.4, -1.22],
      0xffefcf,
      5,
      5.2,
      1.04,
      0.84,
    )
  }
  rod([left, 15.4, -1.22], [left, 15.4, 31.25], 0.145, 0xc86334, 5)
  M.face(
    [
      [left + 4.76, 13, 1.67],
      [left - 4.76, 13, 1.67],
      [left, 15.4, -1.22],
    ],
    0xffefcf,
    5,
    1.7,
    0.8,
  )
  block(left, 17, 9, 28.6, 15.3)
  // North face of the square with raised thresholds and balconies.
  const wallZ = -2.05
  box(-2.2, 0.79, wallZ, 36.86, 12.32, 10.33, 0xf5d39c, stone)
  for (const y of [1.87, 6.88, 12.52]) {
    box(-2.2, y, wallZ, 37.12, 0.28, 10.85, limestone)
    box(-2.2, y + 0.28, wallZ, 37.47, 0.31, 11.25, ivory)
  }
  for (const x of [-10.82, 15.1]) {
    box(x, 1.96, 3.32, 0.99, 10.71, 0.66, ashlar)
    for (const y of [1.82, 6.49, 12.11]) box(x, y, 3.38, 1.24, 0.52, 0.83, ivory)
  }
  for (let j = -2; j <= 3; j++) {
    const x = j * 4
    box(x, 2, 3.19, 2.48, 4.37, 0.18, wood, 8)
    box(x, 2, 3.31, 0.077, 4.37, 0.089, oak)
    for (const s of sides) {
      box(x + 0.57 * s, 4.4, 3.31, 0.92, 1.54, 0.083, 0x572f20, 8)
      box(x + 0.57 * s, 2.36, 3.31, 0.92, 1.35, 0.078, 0x572f20, 8)
      rod([x + 0.22 * s, 4, 3.31], [x + 0.22 * s, 4, 3.47], 0.082, brass, 6)
    }
    for (const k of sides) box(x + k * 1.32, 2, 3.24, 0.21, 4.67, 0.27, ivory)
    box(x, 6.38, 3.31, 3.06, 0.34, 0.35, ivory)
    for (let t = -1; t <= 1; t++) box(x, 1, 4.45 - 0.39 * t, 3.21, 0.65 + 0.33 * t, 0.49, limestone)
    for (const k of sides) {
      const a = x + k * 0.89
      M.quad(
        [a - 0.8, 7.92, 3.16],
        [a + 0.8, 7.92, 3.16],
        [a + 0.8, 11.75, 3.16],
        [a - 0.8, 11.75, 3.16],
        0xffffff,
        window,
      )
    }
    box(x, 7.71, 3.62, 3.66, 0.32, 1.15, ivory)
    for (let t = -5; t <= 5; t++) box(x + 0.33 * t, 8, 4.11, 0.051, 0.91, 0.051, iron)
    box(x, 8.91, 4.11, 3.51, 0.081, 0.091, iron)
    box(x, 11.83, 3.19, 3.44, 0.17, 0.37, ivory)
    if (j % 2 === 0) {
      M.quad(
        [x - 1, 5.81, 4.31],
        [x + 1, 5.81, 4.31],
        [x + 1, 8.96, 4.18],
        [x - 1, 8.96, 4.18],
        0xffffff,
        j ? cross : sphere,
      )
    }
  }
  M.roof(-2.2, 13.11, wallZ, 37.8, 11.71, 3.76, 0xffffff, 5, 0.13)
  M.face(
    [
      [-4.28, 13.11, 3.8],
      [4.28, 13.11, 3.8],
      [0, 15.76, 3.8],
    ],
    stucco,
  )
  for (const s of sides) {
    rod([s * 4.43, 13.12, 3.87], [0, 15.81, 3.87], 0.19, ivory, 4)
    M.face(
      [
        [s * 4.28, 13.11, 3.8],
        [0, 15.76, 3.8],
        [0, 15.76, -1.38],
      ],
      ivory,
    )
  }
  rod([0, 14.17, 3.81], [0, 14.17, 4.06], 0.92, 0xb57844, 16)
  rod([0, 14.17, 4.06], [0, 14.17, 4.17], 0.77, 0x8e1e16, 16)
  box(0, 13.57, 4.19, 0.19, 1.19, 0.08, gilt)
  box(0, 14.08, 4.19, 1.17, 0.19, 0.08, gilt)
  block(-2.2, wallZ, 37.81, 11.61, 16.85)
  for (const x of [-14, 14]) flag(x, 15.92, wallZ, 0xc32820, 4.11)
  walks.unshift(
    [-9, 7.43, 14.21, 7.43, 1],
    [-9, 18, 13.45, 18, 1],
    [-3, 5.8, -3, 25, 1],
    [2.2, 5.8, 2.2, 25, 1],
    [9.5, 6.5, 9.5, 24, 1],
  )
  for (const a of [19.93, 24.15]) for (const z of [5, 19.77, 25.3]) tree(a, 1, z, 2.62)
  coach(M, maps, -7.26, 1, 12.13)
  block(-7.26, 12.13, 2.12, 4.62, 3.95)
}

// Inspired by the surviving Viennese wedding coach, Museu Nacional dos Coches
// V 0006. Its position in the square is an artistic choice.
function coach(M, maps, x, y, z) {
  const oxblood = 0x991821,
    cherry = 0x681522,
    darkGold = 0xb5732a
  const medallion = paint(maps, 'maria-ana', (ctx) => {
    ctx.fillStyle = '#951b1b'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = ctx.strokeStyle = '#ffda76'
    ctx.lineWidth = 21
    ctx.strokeRect(12, 12, 488, 488)
    ctx.beginPath()
    ctx.arc(256, 256, 206, 0, TAU)
    ctx.stroke()
    ctx.stroke(
      new Path2D(
        'M91 352 H185 M318 352 H417 M138 352V163L256 343L371 163V352 M99 163 H138 M371 163 H408',
      ),
    )
  })
  const bar = (u, v, d, w, h, l, c) => M.box(x + u, y + v, z + d, w, h, l, c)
  bar(0, 0.64, 0, 0.36, 0.16, 4.25, darkGold)
  bar(0, 0.93, 0, 1.38, 0.71, 2.45, oxblood)
  bar(0, 1.64, 0, 1.4, 0.94, 2.48, 0x354754)
  bar(0, 2.59, 0, 1.59, 0.16, 2.69, cherry)
  bar(0, 1.26, 1.74, 1.44, 0.41, 0.67, oxblood)
  bar(0, 1.62, 1.74, 1.56, 0.08, 0.72, brass)
  for (const h of [0.91, 1.52, 1.7, 2.53, 2.73]) bar(0, h, 0, 1.54, 0.086, 2.62, gilt)
  for (const s of sides) {
    bar(s * 0.74, 0.73, 0, 0.083, 0.084, 4.18, brass)
    bar(s * 0.33, 0.58, 3.18, 0.078, 0.073, 2.79, darkGold)
    for (const k of sides) {
      const a = x + s * 0.738
      M.rod([a, y + 0.72, z + 2.02 * k], [a, y + 1.48, z + 1.23 * k], 0.058, gilt, 5)
      M.shaft(a, y + 2.8, z + 1.23 * k, 0.096, 0.12, brass, 6, 0.018)
      for (const i of [0.38, 1.19]) bar(s * 0.699, 0.93, k * i, 0.085, 1.66, 0.07, gilt)
      const center = z + k * 0.782
      M.quad(
        [a, y + 0.98, center - 0.34],
        [a, y + 0.98, center + 0.34],
        [a, y + 1.54, center + 0.34],
        [a, y + 1.54, center - 0.34],
        0xffffff,
        medallion,
      )
      const radius = k < 0 ? 0.84 : 0.59,
        h = y + radius,
        b = z + 1.62 * k
      const rim = (angle) => [x + s * 0.934, h + radius * cos(angle), b + radius * sin(angle)]
      M.rod([x, h, b], [x + 1.051 * s, h, b], 0.117, darkGold, 8)
      for (let j = 0; j < 20; j++) {
        M.rod(rim((j * PI) / 10), rim(((j + 1) * PI) / 10), 0.071, 0x5a321e, 4)
        if (j % 2 === 0) M.rod([x + 0.95 * s, h, b], rim((j * PI) / 10), 0.048, brass, 4, 0.029)
      }
    }
  }
}

// A compressed São Jorge skyline above the eastern streets, beyond the last
// playable block. The trees and curtain wall sit on their own stepped hill.
function castle(M, flag, block, tree, stone) {
  const box = M.box.bind(M)
  const rand = random(1740)
  const x = 126,
    z = -145
  const pale = 0xffcc8b,
    dark = 0x473a30
  const ring = (w, d, h, rough) =>
    Array.from({ length: 36 }, (_, i) => {
      const a = (TAU * i) / 36
      const r = 1 / (sin(a) ** 6 + cos(a) ** 6) ** (1 / 6)
      return [x + w * sin(a) * r, h + rough * (rand() - 0.5), z + d * cos(a) * r]
    })
  let low = ring(39, 21, 12, 4)
  for (const [w, d, h, rough, color] of [
    [37, 17, 23, 3.1, 0xb8895f],
    [36, 16, 24, 3.4, 0x7c852e],
    [34, 14, 29, 1.3, 0xbe9167],
    [33, 13, 30, 0, 0x8a9636],
  ]) {
    const high = ring(w, d, h, rough)
    for (let i = 0; i < high.length; i++) {
      const j = (i + 1) % high.length
      M.quad(low[i], low[j], high[j], high[i], color, 7, 1.5, 1, 0.64)
      if (h === 30) M.face([high[j], high[i], [x, 30, z]], color, 7)
    }
    low = high
  }
  for (const q of sides) {
    const f = z + q * 8
    box(x, 27, f, 53, 10, 2.51, 0xdbad77, stone)
    box(x, 36.66, f, 53.6, 0.42, 2.84, pale)
    for (let j = -17; j <= 17; j++) box(x + j * 1.5, 37.03, f, 0.96, 1.28, 1.82, pale)
    const b = x + q * 26.2
    box(b, 27, z, 2.25, 10, 16, 0xdbad77, stone)
    for (let j = -5; j <= 5; j++) box(b, 37, z + j * 1.5, 1.89, 1.23, 0.86, pale)
  }
  block(x, z, 70, 34, 30)
  block(x, z, 55, 19, 38)
  for (const [a, b, h] of [
    [100, -137, 42],
    [116, -137, 39],
    [134, -137, 43],
    [152, -137, 40],
    [100, -153, 43],
    [127, -153, 41],
    [152, -153, 42],
    [121, -146, 48],
  ]) {
    const w = h > 45 ? 8.9 : 6
    box(a, 26, b, w, h - 26, w, 0xe7bc82, stone)
    box(a, h - 0.52, b, w + 0.41, 0.58, w + 0.41, pale)
    for (const s of sides) {
      const v = (w - 1) / 2
      for (let j = -2; j <= 2; j++) box(a + (j * v) / 2, h, b + s * v, 0.83, 1.19, 1.02, pale)
      for (let j = -1; j <= 1; j++) box(a + s * v, h, b + (j * v) / 2, 1, 1.19, 0.83, pale)
      for (const j of sides) {
        box(a + j, h - 3.83, b + (s * w) / 2, 0.36, 1.96, 0.14, dark)
        box(a + (s * w) / 2, h - 3.83, b + j, 0.14, 1.96, 0.36, dark)
      }
    }
    block(a, b, w, w, h + 1.2)
    if (h >= 46 || h === 42) flag(a, h, b, h === 42 ? 0xf9d9a0 : 0xc1251e, h >= 46 ? 5.9 : 3.4)
  }
  for (let i = 0; i < 16; i++) {
    const a = 95 + i * 4.1,
      b = -132.2 - rand() * 1.18
    if (i % 3 === 0) tree(a, 28, b, 2.65)
    else {
      const h = 4.51 + rand() * 6
      M.shaft(a, 28, b, 1.39, h * 0.66, 0x365039, 7, 1.18)
      M.shaft(a, 28 + h * 0.66, b, 1.18, h * 0.61, 0x60743d, 7, 0.07)
    }
  }
}
