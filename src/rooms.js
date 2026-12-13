import * as T from 'three'
import { random } from './cases.js'

// Woodcuts, leaded windows, upholstery and the woven silk standard behind the dais.
export function inlay(maps, style) {
  let id = maps.findIndex((t) => t?.name === style)
  if (id >= 0) return id
  const paper = document.createElement('canvas'),
    c = paper.getContext('2d'),
    r = random(702)
  const w = 512,
    h = 640
  paper.width = w
  paper.height = h
  const fill = (x, y, w, h, out) => {
    c.fillStyle = out
    c.fillRect(x, y, w, h)
  }
  const oval = (x, y, w, h, fc, sc = null, d = 2) => {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    if (fc) {
      c.fillStyle = fc
      c.fill()
    }
    if (sc) {
      c.lineWidth = d
      c.strokeStyle = sc
      c.stroke()
    }
  }
  const line = (x, y, u, v, color, d) => {
    c.lineWidth = d
    c.strokeStyle = color
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  const brass = '#d99d41',
    gilt = '#ffd78e'
  if (style === 'window') {
    const bg = c.createLinearGradient(0, 0, 0, 640)
    bg.addColorStop(0, '#396b89')
    bg.addColorStop(0.68, '#ffd696')
    bg.addColorStop(1, '#c25517')
    fill(0, 0, w, h, bg)
    for (let i = 0; i < 30; i++) fill(r() * w, 410 + r() * 150, 21 + r() * 45, 240, '#71372266')
    for (let j = -640; j < 1200; j += 53) {
      line(j, 0, j - 420, h, '#272925', 4)
      line(j, 0, j + 420, h, '#272925', 4)
    }
    for (let x of [6, 246, 497]) fill(x, 0, 10, 640, '#351f13')
    for (let y of [5, 183, 483, 626]) fill(0, y, w, 10, '#352310')
  } else if (style === 'shelves') {
    fill(0, 0, w, h, '#120707')
    for (let i = 0; i < 6; i++) {
      let y = 106 * i + 92
      for (let x = 0; x < 500; ) {
        let d = r() * 21 + 11,
          H = 55 + r() * 36
        fill(
          x,
          y - H,
          d - 2,
          H,
          ['#633023', '#6c281e', '#225152', '#4d332a', '#9f6d37', '#ba7734'][Math.floor(r() * 6)],
        )
        for (const k of [H - 5, H - 10, H * 0.58, 8]) fill(x, y - k, d - 1, 2, brass)
        fill(x + 2, y - H, 2, H, '#ffcd9922')
        x += d
      }
      fill(0, y, w, 10, '#532a13')
      fill(0, y, w, 2, '#b27742')
    }
  } else {
    fill(0, 0, w, h, style === 'banner' ? '#951b20' : '#18414b')
    for (let y = -12; y < h + 84; y += 64) {
      for (let x = ((y + 12) % 128) - 52; x < w + 60; x += 128) {
        c.save()
        c.translate(x, y)
        c.rotate(0.7854)
        c.strokeStyle = '#ffb5384d'
        c.lineWidth = 2
        c.strokeRect(-43, -43, 86, 86)
        for (let k = 0; k < 4; k++) {
          c.rotate(Math.PI / 2)
          oval(16, 0, 10, 4, '#eab75590')
          oval(6, 0, 4, 3, '#f4d59388')
        }
        c.restore()
      }
    }
    for (const k of [9, 17, 43]) {
      c.strokeStyle = brass
      c.lineWidth = k === 17 ? 7 : 2
      c.strokeRect(k, k, w - k * 2, h - k * 2)
    }
    for (let i = 0; i < 32; i++) {
      let x = w / 2 + Math.cos((i * Math.PI) / 16) * 137,
        y = h / 2 + Math.sin((i * Math.PI) / 16) * 168
      oval(x, y, 6, 6, gilt)
    }
    oval(w / 2, h / 2, 123, 150, '#2f1711', brass, 7)
    oval(w / 2, h / 2, 113, 138, '#782523', gilt, 2)
    const star = new Path2D('M178 288 L184 218 L218 258 L256 203 L294 258 L328 218 L334 288 Z')
    c.fillStyle = brass
    c.fill(star)
    c.lineWidth = 4
    c.strokeStyle = gilt
    c.stroke(star)
    for (let i = 0; i < 5; i++) oval(196 + 30 * i, 276, 5, 6, i % 2 ? '#135463' : '#c31a10')
    const shield = new Path2D('M192 310 H320 V367 Q320 407 256 430 Q192 407 192 367 Z')
    c.fillStyle = '#fff2cc'
    c.fill(shield)
    c.strokeStyle = brass
    c.stroke(shield)
    for (let [x, y] of [
      [256, 338],
      [256, 366],
      [256, 394],
      [224, 366],
      [288, 366],
    ]) {
      oval(x, y, 11, 12, '#244770')
      for (let j = -1; j <= 1; j++) oval(x + j * 4, y + j * 4, 1.7, 1.7, gilt)
    }
    for (let x = 0; x < w; x++)
      fill(x, 0, 1, h, 'rgba(5,0,9,' + (0.13 + 0.11 * Math.cos(x * 0.084)) + ')')
  }
  for (let j = 0; j < 30000; j++)
    fill(w * r(), h * r(), r() * 3, 1, r() > 0.5 ? '#ffffff1c' : '#08050727')
  const map = new T.CanvasTexture(paper)
  map.colorSpace = T.SRGBColorSpace
  map.name = style
  map.anisotropy = 4
  maps.push(map)
  return maps.length - 1
}

export function lantern(prop) {
  const ball = new T.Group()
  const shell = new T.Mesh(
    new T.SphereGeometry(0.76, 28, 18),
    new T.MeshStandardMaterial({
      color: prop === 'Pump' ? 0xffbb43 : 0xffecc1,
      emissive: 0xff6f12,
      emissiveIntensity: 0.65,
      roughness: 0.72,
    }),
  )
  ball.add(shell)
  if (prop === 'Pump') {
    shell.scale.set(0.133, 0.297, 0.128)
    const vertices = shell.geometry.attributes.position
    for (let i = 0; i < vertices.count; i++) {
      const y = vertices.getY(i),
        a = 0.86 - y * 0.77
      vertices.setXYZ(i, vertices.getX(i) * a + 0.21 * y * y, y, vertices.getZ(i) * a)
    }
    shell.geometry.computeVertexNormals()
    shell.material.emissiveIntensity = 1.57
    const flame = new T.Mesh(
      new T.SphereGeometry(0.047, 10, 8),
      new T.MeshBasicMaterial({ color: 0xfffacc }),
    )
    flame.scale.set(1, 2.22, 1)
    flame.position.set(0.009, -0.047, 0.064)
    ball.add(flame)
  } else {
    const amber = new T.MeshLambertMaterial({ color: 0xf5b85a })
    for (let i = 0; i < 6; i++) {
      const hoop = new T.Mesh(new T.TorusGeometry(0.762, 0.009, 4, 44), amber)
      hoop.rotation.y = (i * Math.PI) / 6
      ball.add(hoop)
    }
    const rim = new T.Mesh(new T.CylinderGeometry(0.32, 0.21, 0.12, 24), amber)
    rim.position.y = -0.73
    ball.add(rim)
  }
  return { ball, shell }
}

import { Mason, TAU } from './geometry.js'

const { sin, cos, PI, abs, min, max } = Math
const brass = 0xc98b31,
  gilt = 0xffdc75,
  ebon = 0x271816,
  oak = 0x673821,
  garnet = 0xab1d1e,
  paper = 0xffe6aa,
  patina = 0x18665e

// Furniture cloth, paintings and demonstration drawings are made by hand
// at the scale of the room. No outside images or web fonts are required.
function illustration(subject, tavern = false) {
  const board = document.createElement('canvas')
  board.width = 768
  board.height = 512
  const g = board.getContext('2d'),
    r = random(tavern ? 602 : 127)
  const rect = (x, y, w, h, col) => {
    g.fillStyle = col
    g.fillRect(x, y, w, h)
  }
  function draw(d, fill, stroke, w = 2) {
    if (fill) {
      g.fillStyle = fill
      g.fill(d)
    }
    if (stroke) {
      g.lineWidth = w
      g.strokeStyle = stroke
      g.stroke(d)
    }
  }
  function line(a, b, x, y, col, w = 2) {
    const d = new Path2D()
    d.moveTo(a, b)
    d.lineTo(x, y)
    draw(d, null, col, w)
  }
  function circle(x, y, a, b, col, edge, w) {
    const d = new Path2D()
    d.ellipse(x, y, a, b, 0, 0, TAU)
    draw(d, col, edge, w)
  }
  function grad(colors) {
    const c = g.createLinearGradient(0, 0, 0, 512)
    colors.forEach((col, i) => c.addColorStop(i / (colors.length - 1), col))
    rect(0, 0, 768, 512, c)
  }
  if (subject === 'cloth') {
    const tone = tavern ? '#194246' : '#731227',
      edge = '#e7ba65'
    rect(0, 0, 768, 512, tone)
    for (let y = 0; y < 600; y += 80)
      for (let x = 0; x < 800; x += 96) {
        g.save()
        g.translate(x + (y % 160) * 0.6, y)
        g.scale(0.64, 0.57)
        g.rotate(PI / 4)
        g.strokeStyle = '#eba44766'
        g.lineWidth = 2
        g.strokeRect(-42, -42, 84, 84)
        for (let i = 0; i < 4; i++) {
          g.rotate(PI / 2)
          circle(20, 0, 14, 6, '#cea150aa')
          circle(32, 9, 8, 4, '#eeac4d77')
        }
        circle(0, 0, 5, 5, edge)
        g.restore()
      }
    for (const y of [7, 11, 37, 440, 447, 499, 507]) rect(0, y, 768, 4, edge)
    for (let x = 0; x < 768; x += 24) {
      line(x, 478, x + 12, 457, edge, 4)
      line(x + 12, 457, x + 24, 478, edge, 4)
      circle(x + 12, 481, 3, 5, '#fff1be')
      circle(x, 25, 6, 5, '#efbd6d')
    }
    for (let x = 0; x < 768; x++)
      rect(x, 0, 1, 512, 'rgba(24,3,8,' + (0.18 + 0.16 * cos(x * 0.083) + 0.1 * sin(x * 0.13)) + ')')
    for (let y = 0; y < 512; y += 3) rect(0, y, 768, 1, '#15000033')
  } else if (subject === 'air' || subject === 'wings') {
    const chalk = '#f8edc3cc',
      gold = '#edb366'
    grad(['#254548', '#122e34', '#0c2421'])
    for (let j = 0; j < 760; j++) {
      const x = r() * 768,
        y = 512 * r()
      line(x, y, x + r() * 78, y - 4, '#c4d4c40c', r() * 12)
    }
    for (let k = 0; k < 2; k++) {
      g.save()
      g.translate(6 * r(), 5 * r())
      g.globalAlpha = k === 0 ? 0.85 : 0.29
      if (subject === 'air') {
        circle(368, 204, 94, 119, null, chalk, 3)
        circle(368, 204, 68, 119, null, gold, 1.4)
        circle(368, 205, 95, 12, null, chalk)
        for (let i = 0; i < 9; i++) {
          line(255 - 19 * i, 82 + 22 * i, 210 - 18 * i, 56 + 16 * i, chalk)
          line(520 + 13 * i, 112 + 18 * i, 573 + 16 * i, 83 + 20 * i, chalk)
        }
        for (const s of [-1, 1]) {
          const x = 368 + s * 120
          line(x, 73, x, 341, chalk, 5)
          circle(x, 71, 7, 7, gold)
        }
        line(225, 338, 521, 338, chalk, 6)
        line(234, 83, 497, 83, chalk, 4)
        line(367, 280, 367, 192, chalk, 7)
        draw(new Path2D('M367 189Q331 175 372 135Q401 180 367 189Z'), gold, chalk)
        draw(new Path2D('M362 341V437H570V264H617V438'), null, chalk, 5)
        for (let j = 0; j < 14; j++) line(566, 281 + j * 9, 581, 281 + j * 9, gold)
        circle(636, 348, 38, 38, null, gold, 4)
        line(636, 348, 688, 394, chalk, 5)
        circle(688, 394, 8, 8, chalk)
      } else {
        for (const s of [-1, 1]) {
          g.save()
          g.translate(387, 0)
          g.scale(s, 1)
          for (let j = 0; j < 14; j++) {
            const d = new Path2D()
            d.moveTo(28 + j * 4, 225 - j * 2)
            d.quadraticCurveTo(70 + j * 7, 101, 151 + j * 12, 152 + j * 3)
            d.quadraticCurveTo(134 + j * 10, 183 + j * 4, 35 + j * 4, 242 + j * 2)
            draw(d, null, chalk, 2)
          }
          line(0, 385, 278, 95, gold, 2)
          line(0, 382, 322, 324, gold, 1)
          circle(204, 332, 51, 51, null, chalk)
          for (let j = 0; j < 8; j++)
            line(204, 332, 204 + 51 * cos((j * PI) / 4), 332 + 51 * sin((j * PI) / 4), chalk, 1)
          g.restore()
        }
        draw(new Path2D('M294 214Q361 247 471 218Q450 292 385 289Q326 289 294 214Z'), null, gold, 5)
        line(386, 284, 386, 114, chalk, 4)
        circle(386, 102, 29, 29, null, gold, 4)
        draw(new Path2D('M467 217L514 192L486 245L464 235Z'), null, chalk)
      }
      for (let j = 0; j < 3; j++) {
        line(30, 367 + j * 35, 180, 367 + j * 35, chalk, 1.2)
        for (let i = 0; i < 8; i++)
          line(32 + i * 18, 367 + j * 35, 35 + i * 18, 349 + 35 * j + r() * 33, chalk, 2.3)
      }
      g.restore()
    }
  } else {
    // Copper, ochre and blue-grey build the sunset on a miniature sea piece.
    const light = tavern ? '#ffd89d' : '#ffe8b4'
    grad(
      tavern
        ? ['#150f24', '#494057', '#b45128', '#ffb45a', '#683222', '#19151f']
        : ['#183642', '#64726c', '#df945d', '#f5c782', '#2d5664', '#152d38'],
    )
    for (let i = 0; i < 1100; i++) {
      const x = r() * 768,
        y = r() * 250
      circle(x, y, 15 + r() * 109, 1 + r() * 12, i % 3 ? '#170e1633' : '#ffdb8e28')
    }
    circle(488, 259, 57, 57, '#ffbc5b44')
    circle(488, 259, 27, 27, light)
    for (let x = 0; x < 768; x += 12) {
      const h = 39 + 32 * cos(x * 0.008) + 22 * sin(x * 0.021) + r() * 26
      rect(x, 311 - h, 14, h, '#4c3428')
      if (r() < 0.07) line(x, 310, x, 310 - h * 1.7, '#492c23', 6)
    }
    for (let i = 0; i < 1350; i++) {
      const x = 768 * r(),
        y = 302 + r() * 210
      line(
        x,
        y,
        x + r() * 59,
        y + r() * 3,
        abs(x - 467) < (y - 200) * r() * 0.56 ? '#f6c46a7f' : i % 3 ? '#0d283866' : '#bee5e146',
        1 + r() * 4,
      )
    }
    for (const [x, y, s] of [
      [615, 345, 0.57],
      [282, 389, 1.37],
      [132, 327, 0.34],
    ]) {
      g.save()
      g.translate(x, y)
      g.scale(s, s)
      draw(new Path2D('M-114 -35L-49 -22L100 -25L71 0L-75 0Z'), '#160f14')
      line(-99, -24, 91, -18, '#bd8243', 3)
      for (let i = -78; i < 82; i += 12) circle(i, -12, 3, 2, '#f1b156')
      for (const [x, h] of [
        [-62, 103],
        [-12, 184],
        [51, 146],
      ]) {
        line(x, -16, x, -h, '#2b1511', 4)
        line(x, -h, x - 28, -h - 5, '#a4341a', 7)
        for (let i = 0; i < 3; i++) {
          const w = h * (0.112 + 0.042 * i),
            y = -h + 16 + (i * (h - 38)) / 3,
            b = y + (h - 44) / 3
          const d = new Path2D()
          d.moveTo(x - w, y)
          d.quadraticCurveTo(x - w + 11, b, x - w, b)
          d.lineTo(x + w, b)
          d.quadraticCurveTo(x + w - 16, b, x + w, y)
          d.closePath()
          draw(d, i === 0 ? light : '#b9915d', '#402116', 1.7)
          line(x - w + 4, y, x - w + 8, b, '#714d32', 5)
        }
        line(x, -h + 9, -97, -24, '#21131a', 1)
        line(x, -h + 11, 90, -23, '#21131a', 1)
      }
      g.restore()
    }
  }
  const shade = g.createRadialGradient(384, 256, 100, 384, 256, 490)
  shade.addColorStop(0, '#00000000')
  shade.addColorStop(1, '#150408ad')
  rect(0, 0, 768, 512, shade)
  const img = g.getImageData(0, 0, 768, 512)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() * 22 - 11
    for (let j = 0; j < 3; j++) img.data[i + j] += v
  }
  g.putImageData(img, 0, 0)
  const tex = new T.CanvasTexture(board)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}

function softSpot() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')
  const gradient = g.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [x, a] of [
    [0, 1],
    [0.09, 0.77],
    [0.3, 0.23],
    [0.64, 0.06],
    [1, 0],
  ])
    gradient.addColorStop(x, 'rgba(255,255,255,' + a + ')')
  g.fillStyle = gradient
  g.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(c)
}

// Stage coordinates are relative to the inner floor, in the same frame as
// the actors, the moving balloon and the glass vessel built by makeCity.
function furnish(scene, site, city, glow) {
  const group = new T.Group()
  group.name = site.name + ' · furnishings'
  group.position.set(site.x, site.y - 1.9, site.baseZ)
  scene.add(group)
  const r = random(site.id * 608 + 111),
    table = 1.35
  const { prop, id } = site
  const tavern = prop === 'Feast' && id === 2,
    court = prop === 'Throne' || prop === 'Globe'
  const banquet = prop === 'Feast',
    pump = prop === 'Pump'
  const sea = banquet || prop === 'Wharf' || prop === 'Desk'
  const velvet = court || tavern ? 0x9b1627 : pump ? 0x264459 : 0x1b5d52
  const geo = new Mason(),
    box = geo.box.bind(geo),
    rod = geo.rod.bind(geo),
    spindle = geo.shaft.bind(geo)
  const maps = [null, illustration('cloth', pump || tavern || id === 3)]
  const flames = []
  function orb(x, y, z, a, b, d, col, n = 10) {
    for (let i = 0; i < 5; i++) {
      const point = (u, t) => [x + a * sin(u) * cos(t), y + b * sin(t), z + d * cos(u) * cos(t)]
      const v = PI * (i / 5 - 0.5)
      for (let j = 0; j < n; j++) {
        const u = (j * TAU) / n
        geo.quad(
          point(u, v),
          point(u + TAU / n, v),
          point(u + TAU / n, v + PI / 5),
          point(u, v + PI / 5),
          col,
        )
      }
    }
  }
  function curve(f, k, r, c) {
    for (let j = 0; j < k; j++) rod(f(j / k), f((j + 1) / k), r, c, 5)
  }
  function scroll(x, y, z, dist, width, col) {
    rod([x - width * 0.5, y, z], [x + width * 0.5, y, z], dist, col, 11)
    for (const k of [-0.38, 0.38])
      rod([x + width * k - 0.019, y, z], [x + width * k + 0.019, y, z], dist + 0.006, 0x8c270f, 10)
  }
  function book(x, y, z, w, k, col) {
    box(x, y, z, w, 0.024, k, col)
    box(x, y + 0.024, z, w - 0.021, 0.097, k - 0.026, 0xe8c086)
    box(x, y + 0.122, z, w, 0.024, k, col)
    box(x, y + 0.012, z + k * 0.5, w, 0.118, 0.026, col)
    for (const s of [-0.42, -0.35, 0.35, 0.42])
      box(x + w * s, y + 0.014, z + k * 0.5 + 0.011, 0.022, 0.116, 0.014, brass)
  }
  function sparkle(x, y, z, scale, intensity, kind) {
    const light = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color: kind === 2 ? 0xfff0b3 : 0xff942e,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: intensity,
        transparent: true,
      }),
    )
    light.position.set(x, y, z)
    light.scale.setScalar(scale)
    group.add(light)
    flames.push({ light, intensity, scale, kind })
  }
  function taper(x, y, z, h, main = false) {
    if (!main) {
      spindle(x, y, z, 0.044, h, paper, 9)
      spindle(x, y + h, z, 0.012, 0.064, ebon)
    }
    const wick = y + h,
      tip = main ? 0.22 : 0.119
    if (main) {
      spindle(x, wick - 0.036, z, 0.109, 0.13, 0xf89a23, 12, 0.061)
      spindle(x, wick + 0.087, z, 0.062, 0.142, 0xffe292, 12, 0.001)
    }
    sparkle(x, wick + tip * 0.38, z + 0.045, main ? 1.42 : 0.89, 0.63, 1)
    sparkle(x, wick + tip * 0.34, z + 0.085, main ? 0.403 : 0.235, 0.94, 2)
  }
  function stand(x, z) {
    const y = 1.32
    spindle(x, 0.2, z, 0.36, 0.11, brass, 10, 0.31)
    spindle(x, 0.31, z, 0.13, 1, oak, 10, 0.098)
    for (const h of [0.45, 0.91, 1.2]) spindle(x, h, z, 0.17, 0.078, gilt, 9, 0.13)
    spindle(x, y, z, 0.079, 0.84, brass, 9, 0.056)
    for (let k = -1; k <= 1; k++) {
      const h = 2.16 - 0.23 * abs(k)
      if (k)
        curve(
          (u) => [x + k * 0.43 * sin((PI * u) / 2), y + 0.24 + 0.37 * u - 0.19 * sin(PI * u), z],
          8,
          0.035,
          brass,
        )
      const X = x + 0.43 * k
      spindle(X, h - 0.02, z, 0.065, 0.093, gilt, 8, 0.155)
      spindle(X, h + 0.064, z, 0.14, 0.027, brass, 10, 0.057)
      taper(X, h + 0.09, z, 0.32)
    }
  }
  function goblet(x, z) {
    spindle(x, table + 0.704, z, 0.217, 0.064, brass, 16, 0.233)
    spindle(x, table + 0.762, z, 0.227, 0.007, 0x631526, 16)
    spindle(x, table + 0.762, z, 0.231, 0.01, gilt, 16, 0.213)
    for (let k = 0; k < 12; k++) {
      const a = (k * TAU) / 12
      rod(
        [x + 0.113 * sin(a), table + 0.515, z + 0.113 * cos(a)],
        [x + 0.195 * sin(a), table + 0.71, z + 0.195 * cos(a)],
        0.012,
        gilt,
      )
    }
    spindle(x, table + 0.255, z, 0.078, 0.061, gilt, 10, 0.092)
  }
  function flask(x, z, y) {
    const glass = 0x103d35
    spindle(x, y, z, 0.109, 0.245, glass, 12, 0.14)
    spindle(x, y + 0.24, z, 0.14, 0.095, glass, 12, 0.049)
    spindle(x, y + 0.334, z, 0.05, 0.217, glass, 10)
    spindle(x, y + 0.542, z, 0.065, 0.031, brass)
    spindle(x, y + 0.573, z, 0.041, 0.05, oak)
    rod([x + 0.062, y + 0.065, z + 0.112], [x + 0.06, y + 0.26, z + 0.114], 0.01, 0x7eb0a0)
  }
  function quill(x, z, y) {
    spindle(x, y, z, 0.117, 0.129, ebon, 7, 0.098)
    spindle(x, y + 0.129, z, 0.092, 0.052, brass)
    const line = (t) => [x + t * 0.27, y + 0.11 + t * 0.52, z - 0.08 * t]
    rod(line(0), line(1), 0.008, paper)
    for (let i = 0; i < 17; i++) {
      const u = 0.28 + i * 0.039,
        a = line(u),
        b = line(u + 0.12),
        w = 0.055 * sin((i * PI) / 17)
      for (const s of [-1, 1])
        geo.face([a, [b[0] + w * s, b[1] - 0.016 * s, b[2]], line(u + 0.067)], paper)
    }
  }

  // Velvet falls, gilded cords and a scalloped pelmet over the leaded glass.
  for (const s of [-1, 1]) {
    const cx = s * 4
    rod([cx - 2, 5.19, -4.27], [cx + 2, 5.19, -4.27], 0.066, brass, 8)
    for (const side of [-1, 1]) {
      const fold = (u, v) => {
        const width = 0.24 + 0.7 * abs(v - 0.4) + 0.27 * (1 - v) ** 4
        return [
          cx + side * (1.814 - u * width),
          0.43 + 4.78 * v + 0.097 * cos(u * TAU * 2) * (1 - v) ** 7,
          -4.15 + 0.118 * sin(u * TAU * 3.5) + 0.26 * abs(v - 0.4),
        ]
      }
      for (let i = 0; i < 22; i++)
        for (let j = 0; j < 8; j++) {
          const u = i / 22,
            U = (i + 1) / 22,
            v = j / 8,
            V = (j + 1) / 8
          geo.quad(fold(u, v), fold(U, v), fold(U, V), fold(u, V), velvet, 0, 1, 1, 0.73)
        }
      const tie = fold(0.5, 0.38)
      rod([tie[0] - 0.23, tie[1], -3.956], [tie[0] + 0.23, tie[1] + 0.04, -3.956], 0.032, gilt)
      rod([tie[0], tie[1], -3.96], [tie[0] + 0.1, tie[1] - 0.37, -3.91], 0.015, brass)
      spindle(tie[0] + 0.1, tie[1] - 0.49, -3.91, 0.065, 0.123, gilt, 6, 0.026)
    }
    const hem = (u) => [
      cx - 1.93 + 3.86 * u,
      4.905 - 0.45 * abs(sin(PI * u * 2)),
      -3.881 + 0.054 * cos(42 * u),
    ]
    for (let i = 0; i < 38; i++) {
      const a = hem(i / 38),
        b = hem((i + 1) / 38)
      geo.quad(a, b, [b[0], 5.22, b[2]], [a[0], 5.22, a[2]], velvet)
      rod(a, b, 0.023, gilt, 4)
    }
    if (id !== 3) stand(s * 4.45, -2.81)
    box(cx, 0.846, -4.369, 3.72, 0.145, 0.384, oak)
    box(cx, 0.936, -4.331, 3.71, 0.044, 0.45, brass)
  }
  box(0, 0.682, -4.561, 19.5, 0.088, 0.14, brass)
  for (let x = -9.5; x < 10; x += 0.48) box(x, 0.216, -4.702, 0.054, 0.45, 0.194, oak)
  // A signed edge to the table and a woven runner below the existing papers.
  geo.quad(
    [-3, 1.339, 2.155],
    [3, 1.339, 2.155],
    [3, 1.339, -0.136],
    [-3, 1.339, -0.136],
    0xffffff,
    1,
    3,
    1,
  )
  geo.quad(
    [-3, 0.824, 2.163],
    [3, 0.824, 2.163],
    [3, 1.341, 2.163],
    [-3, 1.341, 2.163],
    0xffffff,
    1,
    7,
    1,
  )
  for (let i = 0; i < 92; i++) {
    const x = -2.975 + i * 0.0653
    rod([x, 0.832, 2.17], [x + 0.006, 0.748 + 0.009 * sin(i), 2.19], 0.009, brass, 4, 0.023)
  }
  for (const s of [-1, 1]) {
    // Turned candlesticks around the original pair of tapers.
    const x = s * 2.61
    spindle(x, table, 1, 0.228, 0.077, brass, 12, 0.162)
    spindle(x, table + 0.077, 1, 0.166, 0.086, gilt, 14, 0.103)
    spindle(x, table + 0.163, 1, 0.103, 0.201, brass, 10, 0.096)
    spindle(x, table + 0.349, 1, 0.1, 0.062, gilt, 10, 0.159)
    spindle(x, table + 0.41, 1, 0.175, 0.021, brass, 12, 0.125)
    taper(x, table, 1, 0.862, true)
  }
  if (!banquet) {
    for (let j = -2; j <= 2; j++) {
      if (!j && (pump || court || prop === 'Study')) continue
      const x = j * 1.02,
        z = 1.6,
        y = table + 0.094
      for (let k = 0; k < 6; k++) {
        const row = z - 0.219 + 0.074 * k
        for (let a = x - 0.398; a < x + 0.36; ) {
          const d = 0.03 + 0.1 * r()
          if ((k < 3 || abs(x - a) > 0.15) && a + d < x + 0.43)
            rod([a, y, row], [a + d, y, row - 0.009 * r()], 0.0045, 0x77422a, 3)
          a += d + 0.018
        }
      }
      for (const s of [-1, 1])
        rod([x, y + 0.003, z + 0.1], [x + 0.139 * s, y + 0.003, z + 0.297], 0.019, garnet, 4)
      spindle(x, table + 0.132, 1.7, 0.036, 0.008, brass, 6)
    }
  }
  if (pump || sea || prop === 'Study') {
    const subject = pump ? 'air' : prop === 'Study' ? 'wings' : 'sea'
    maps.push(illustration(subject, tavern))
    const x = pump ? -3.96 : 0,
      y = 3.155,
      z = pump ? -3.67 : -4.183
    const w = pump ? 2.67 : 3.47,
      h = (w * 2) / 3
    box(x, y - h / 2 - 0.142, z - 0.173, w + 0.292, h + 0.284, 0.142, ebon)
    geo.quad(
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
      0xffffff,
      2,
    )
    for (const s of [-1, 1]) {
      for (const [i, col] of [
        [0, brass],
        [1, oak],
        [2, gilt],
      ]) {
        box(x, y + s * (h / 2 + 0.026 + i * 0.054) - 0.027, z, w + 0.3, 0.055, 0.069 + i * 0.024, col)
        box(
          x + s * (w / 2 + 0.024 + i * 0.054),
          y - h / 2 - 0.12,
          z,
          0.055,
          h + 0.24,
          0.075 + i * 0.021,
          col,
        )
      }
      if (!pump)
        for (let k = -12; k <= 12; k++)
          orb(x + k * 0.141, y + s * (h / 2 + 0.077), z + 0.06, 0.023, 0.025, 0.018, brass, 6)
    }
  }
  let gear
  if (pump || prop === 'Globe') {
    for (const [h, rad, col] of [
      [0.02, 0.838, ebon],
      [0.061, 0.825, gilt],
      [0.11, 0.815, brass],
      [0.235, 0.825, gilt],
      [0.29, 0.808, ebon],
    ]) {
      spindle(0, table + h, 1, rad, 0.041, col, 36)
    }
    for (let i = 0; i < 34; i++) {
      const a = (i * TAU) / 34
      orb(0.815 * sin(a), table + 0.191, 1 + 0.815 * cos(a), 0.018, 0.041, 0.017, i % 3 ? ebon : gilt, 6)
    }
    if (!pump) {
      for (let i = 0; i < 5; i++)
        scroll(
          -1.83,
          table + 0.085 + Math.floor(i / 3) * 0.15,
          0.41 + 0.168 * (i % 3) + 0.081 * Math.floor(i / 3),
          0.079,
          0.84,
          0xdeb075,
        )
      quill(1.951, 0.97, table)
      book(1.545, 0.245 + table, 0.538, 0.978, 0.575, 0x653433)
      book(1.56, 0.092 + table, 0.538, 1.062, 0.643, patina)
      box(1.55, table, 0.537, 1.115, 0.098, 0.721, oak)
    }
  }
  if (pump) {
    for (const s of [-1, 1]) {
      const x = s * 0.72
      for (const [y, w] of [
        [0.23, 0.162],
        [0.358, 0.124],
        [0.421, 0.103],
        [1.789, 0.112],
        [1.862, 0.143],
        [2.121, 0.113],
      ]) {
        spindle(x, table + y, 1, w, 0.062, brass, 10, w * 0.95)
      }
      orb(x, table + 2.229, 1, 0.076, 0.106, 0.076, gilt)
      box(x, table + 0.427, 1.078, 0.035, 1.362, 0.018, 0x532511)
      orb(x, table + 2.055, 1.128, 0.05, 0.048, 0.027, gilt)
    }
    for (const y of [2, 2.102]) box(0, table + y, 1.116, 1.813, 0.017, 0.025, brass)
    spindle(0, table + 2.135, 1, 0.129, 0.083, brass, 14, 0.086)
    spindle(0, table + 2.205, 1, 0.036, 0.141, gilt)
    rod([-0.117, table + 2.324, 1], [0.117, table + 2.324, 1], 0.021, brass, 7)
    // A rack, brass cylinder and free-running crank below the glass.
    const cx = 1.202,
      cy = table + 0.48,
      cz = 1.7
    curve((t) => [0.734 + 0.623 * t, table + 0.169, t * t * 0.194 + 1.03], 7, 0.051, brass)
    spindle(1.28, table, 1.109, 0.225, 0.122, ebon, 15)
    spindle(1.28, table + 0.091, 1.109, 0.173, 0.56, 0x985530, 18)
    for (const y of [0.12, 0.177, 0.571, 0.621]) spindle(1.28, table + y, 1.109, 0.194, 0.035, gilt, 18)
    spindle(1.28, table + 0.625, 1.109, 0.052, 0.219, 0x493225, 10)
    rod([1.116, table + 0.836, 1.109], [1.434, table + 0.836, 1.109], 0.035, brass)
    box(0.959, table + 0.172, 1.399, 0.062, 0.721, 0.072, brass)
    for (let k = 0; k < 14; k++) box(1.016, table + 0.197 + 0.046 * k, 1.4, 0.064, 0.019, 0.078, brass)
    rod([cx, cy, 1.143], [cx, cy, cz + 0.1], 0.063, ebon, 9)
    const wheel = new Mason()
    const edge = (t) => [0.278 * cos(t), 0.278 * sin(t), 0]
    for (let k = 0; k < 30; k++) {
      const p = edge((k * TAU) / 30)
      wheel.rod(p, edge(((k + 1) * TAU) / 30), 0.026, gilt)
      wheel.rod(p, [p[0] * 1.126, p[1] * 1.126, 0], 0.016, brass, 4)
      if (k % 5 === 0) wheel.rod([0, 0, 0], p, 0.017, brass)
    }
    wheel.rod([0.225, 0, 0], [0.225, 0, 0.21], 0.025, brass)
    wheel.rod([0.225, 0, 0.18], [0.225, 0, 0.31], 0.041, oak, 8)
    wheel.rod([0, 0, 0], [0, 0, 0.105], 0.07, brass, 9)
    gear = wheel.build(group, maps)
    gear.position.set(cx, cy, cz)
    for (const o of gear.children) o.castShadow = false
    quill(-1.67, 0.906, table)
    book(-1.143, table, 0.34, 0.719, 0.37, patina)
    flask(-2.13, 0.449, table)
  } else if (banquet) {
    // Five raised pies, gilt drinking vessels and small heaps of fruit.
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.02
      spindle(x, table + 0.239, 1.5, 0.225, 0.032, 0xf2b153, 12, 0.205)
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12
        orb(
          x + 0.201 * sin(a),
          table + 0.257,
          1.5 + 0.201 * cos(a),
          0.043,
          0.041,
          0.042,
          k % 2 ? 0xe78c35 : 0xefad4b,
          6,
        )
        orb(x + 0.446 * sin(a), table + 0.038, 1.48 + 0.446 * cos(a), 0.022, 0.012, 0.023, 0x28728a, 5)
      }
      for (let j = -2; j <= 2; j++) {
        const d = 0.154 - abs(j) * 0.018,
          a = j * 0.067
        rod([x - d, table + 0.288, 1.5 + a], [x + d, table + 0.288, 1.5 + a], 0.012, 0xb66524, 5)
        rod([x + a, table + 0.29, 1.5 - d], [x + a, table + 0.29, 1.5 + d], 0.014, 0xd88b35, 5)
      }
      for (let k = 0; k < 10; k++)
        orb(
          x + 0.264 + r() * 0.11,
          table + 0.068 + r() * 0.048,
          1.321 + 0.19 * r(),
          0.04,
          0.04,
          0.04,
          k % 3 ? 0x6a253a : 0x953347,
          6,
        )
      for (let k = 0; k < 3; k++)
        orb(
          x - 0.326,
          table + 0.092,
          1.35 + 0.111 * k,
          0.057,
          0.055,
          0.055,
          k === 1 ? 0xe99c23 : 0x8b9427,
          6,
        )
      spindle(x, table + 0.467, 0.62, 0.147, 0.038, gilt, 14)
      spindle(x, table + 0.505, 0.62, 0.142, 0.005, 0x61202a, 14)
      for (const h of [0.055, 0.086, 0.354, 0.418]) spindle(x, table + h, 0.62, 0.15, 0.023, brass, 12)
      curve((t) => [x + 0.119 + 0.121 * sin(t * PI), table + 0.388 - 0.268 * t, 0.62], 8, 0.02, brass)
    }
    flask(-1.49, 0.485, table)
    flask(1.654, 0.446, table)
    if (!tavern)
      for (let k = 0; k < 40; k++)
        orb(0.39 + 0.35 * r(), table + 0.026, 0.56 + 0.319 * r(), 0.013, 0.013, 0.013, 0x351d1a, 5)
  } else if (prop === 'Throne' || prop === 'Study') {
    for (const s of [-1, 1]) goblet(0.56 * s, 0.74)
    for (let j = 0; j < 3; j++)
      book(
        (prop === 'Study' ? 1.93 : 1.56) - j * 0.061,
        table + 0.147 * j,
        0.54,
        1.14 - 0.14 * j,
        0.68,
        [0x992f27, patina, oak][j],
      )
    quill(-1.22, 0.95, table)
    scroll(-1.674, table + 0.088, 0.54, 0.086, 0.89, 0xe8bc72)
    for (let j = -5; j <= 5; j++) box(0.142 * j, table + 0.141, 2.043, 0.016, 0.015, 0.03, gilt)
    if (prop === 'Study') {
      const cx = 1.97,
        y = table + 0.769,
        z = 0.493
      for (const slope of [-0.76, 0.14, 1.04])
        curve(
          (t) => [
            cx + 0.353 * sin(t * TAU) * sin(slope),
            y + 0.35 * cos(t * TAU),
            z + 0.35 * sin(t * TAU) * cos(slope),
          ],
          28,
          0.014,
          brass,
        )
      curve(
        (t) => [cx + 0.369 * sin(t * TAU), y + 0.11 * sin(t * TAU), z + 0.369 * cos(t * TAU)],
        28,
        0.013,
        gilt,
      )
      orb(cx, y, z, 0.086, 0.086, 0.086, patina)
    }
  } else if (prop !== 'Globe') {
    book(1.75, table, 0.653, 0.831, 0.681, 0x28554b)
    quill(1.841, 0.679, table + 0.161)
    for (let k = 0; k < 5; k++)
      scroll(
        -1.922,
        table + 0.074 + Math.floor(k / 3) * 0.142,
        0.51 + 0.15 * (k % 3),
        0.067,
        0.74,
        paper,
      )
    if (prop === 'Press') {
      rod([0, table + 0.26, 0.91], [-0.27, table + 1.7, 1.89], 0.047, brass, 6)
      for (let i = 0; i < 12; i++)
        spindle(0, table + 0.396 + 0.159 * i, 0.9, 0.226, 0.067, 0x46352b, 10, 0.204)
      box(0, table + 0.41, 0.9, 1.85, 0.137, 0.88, 0x5a3421)
      box(0, table + 0.56, 0.91, 1.92, 0.036, 0.921, paper)
    } else {
      box(-0.2, table + 0.318, 1.376, 0.33, 0.354, 0.061, brass)
      orb(-0.2, table + 0.553, 1.414, 0.043, 0.048, 0.027, ebon)
      box(-0.2, table + 0.425, 1.41, 0.039, 0.145, 0.02, ebon)
      for (const s of [-1, 1])
        for (const y of [0.125, 0.715])
          orb(-0.2 + s * 0.531, table + y, 1.394, 0.039, 0.038, 0.028, gilt)
    }
  }
  const meshes = geo.build(group, maps)
  for (const mesh of meshes.children) {
    mesh.castShadow = false
    mesh.receiveShadow = false
    if (mesh.material.map) {
      mesh.material.emissiveMap = mesh.material.map
      mesh.material.emissive.setRGB(0.11, 0.083, 0.068)
    }
  }
  return { group, flames, gear }
}

// Set dressing is built only on the first visit to a room. The single
// travelling fill light and the dust share one rig across all six rooms.
export function dressRooms(scene, city, sites) {
  const glow = softSpot(),
    stages = new Map()
  const fill = new T.PointLight(0xffce95, 0, 6.9, 1.54)
  scene.add(fill)
  const points = new T.BufferGeometry()
  const r = random(726),
    seeds = Float32Array.from({ length: 84 * 3 }, () => r())
  const positions = new T.BufferAttribute(seeds.slice(), 3)
  positions.setUsage(T.DynamicDrawUsage)
  points.setAttribute('position', positions)
  const dust = new T.Points(
    points,
    new T.PointsMaterial({
      size: 0.053,
      sizeAttenuation: true,
      map: glow,
      color: 0xffdf95,
      transparent: true,
      opacity: 0.75,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  dust.frustumCulled = false
  dust.visible = false
  scene.add(dust)
  let previous = null,
    angle = 0,
    lastStroke = 0,
    rotation = 0,
    lastTime = 0
  function update(t, where, demo = null) {
    const site = where && where.id < 6 ? sites[where.id] : null
    if (previous !== site) {
      if (previous) stages.get(previous.id).group.visible = false
      previous = site
      if (site) {
        if (!stages.has(site.id)) stages.set(site.id, furnish(scene, site, city, glow))
        stages.get(site.id).group.visible = true
        fill.position.set(site.x - 0.21, site.y + 0.838, site.baseZ + 0.873)
        dust.position.set(site.x, site.y, site.baseZ)
      }
      dust.visible = !!site
    }
    if (!site) {
      fill.intensity = 0
      return
    }
    const { flames, gear } = stages.get(site.id)
    fill.intensity = (site.id === 2 ? 4.3 : 3.75) + 0.19 * cos(t * 16) + 0.133 * sin(t * 7)
    if (gear) {
      if (demo) {
        if (demo.pumps !== lastStroke) {
          rotation += PI * 1.54
          lastStroke = demo.pumps
        }
        angle += (rotation - angle) * (1 - Math.exp(-min(0.08, max(0, t - lastTime)) * 8))
      } else {
        angle = rotation = t * 0.372
      }
      gear.rotation.z = -angle
    }
    lastTime = t
    for (let i = 0; i < flames.length; i++) {
      const { light, intensity, scale, kind } = flames[i],
        u = t * 9 + i
      light.material.opacity = intensity * (0.884 + 0.096 * sin(u) + 0.08 * cos(u * 1.73))
      light.scale.y = scale * (kind === 1 ? 1.08 : 1.41) * (1 + 0.126 * sin(u))
      light.scale.x = scale * (kind === 1 ? 1 : 0.61)
    }
    for (let j = 0; j < positions.count; j++) {
      const x = seeds[j * 3],
        y = seeds[j * 3 + 1],
        z = seeds[j * 3 + 2]
      positions.setXYZ(
        j,
        10 * x - 5 + 0.19 * sin(t * z + y * 13),
        ((y * 4 + t * 0.047) % 4) - 1 + 0.075 * sin(t * 0.8 + x * 12),
        z * 5 - 3.44 + 0.22 * cos(t * 0.66 + y),
      )
    }
    positions.needsUpdate = true
  }
  return { update }
}
