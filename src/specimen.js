import { random } from './cases.js'

// Imaginary insects folded from the three leaves of a letter in each city.
// Each row specifies the velvet ground, scales, gilding and eyespot colours.
export const leaves = {
  lisbon: [
    [
      'The orange seller',
      'Terreiro do Paço',
      '#731e43',
      '#fb6234',
      '#ffcd58',
      '#fff4c1',
      '#146873',
      'Mother, the priest’s little paper globe went up. I know because every face was turned to the window. Even the man who counts the oranges on my barrow.',
    ],
    [
      'The blue tile',
      'Rossio',
      '#16255a',
      '#1669c8',
      '#42e8d9',
      '#eaffec',
      '#fe9127',
      'While they watched, I rolled one orange indoors. The boy in the blue coat rolled it back to me. Under the rind I found a bit of paper.',
    ],
    [
      'The pilot light',
      'Castelo de São Jorge',
      '#312045',
      '#a53885',
      '#ff9cb2',
      '#fff1aa',
      '#6cc6da',
      'It was my own drawing of a ship with wings. The boy had put a ladder down from it. At the foot, in a very small hand, he had written my name.',
    ],
  ],
  london: [
    [
      'The peppercorn',
      'London Bridge',
      '#163145',
      '#087f90',
      '#7df2d0',
      '#fff2a6',
      '#f26234',
      'Dear Ned, the men at dinner could talk of nothing but the crown. I put one peppercorn in my pocket, the first thing of yours to come home from the wreck.',
    ],
    [
      'The glass bell',
      'Gresham College',
      '#322362',
      '#6866dc',
      '#aeceff',
      '#fffadc',
      '#ff9e68',
      'I took it to the college. A gentleman there lent me a glass. The pepper had a seam round the middle and small teeth, perfect as a watch wheel.',
    ],
    [
      'The lost sovereign',
      'The Tower',
      '#5a1d3e',
      '#ca3b30',
      '#ffb126',
      '#fff3ba',
      '#23ccd0',
      'At supper it opened. Out walked a beetle with a little gold crown. I have given it the whole spice box. Let the Company dredge for another.',
    ],
  ],
}
const cache = new Map()
const pi = Math.PI
export function specimen(city, level, ink = false) {
  const key = ink ? 'ink' : city + level
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 840
  const c = canvas.getContext('2d')
  c.translate(540, 384)
  c.lineCap = 'round'
  const index = ink ? 6 : level + (city === 'london' ? 3 : 0)
  const r = random(731 + index)
  const [base, mid, light, ivory, eye] = ink
    ? ['#0d0522', '#220e21', '#a0294b', '#ff4d5e', '#190218']
    : leaves[city][level].slice(2, 7)
  function stroke(path, color, w = 2) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(path)
  }
  function fill(path, color) {
    c.fillStyle = color
    c.fill(path)
  }
  function oval(x, y, w, h, color, rot = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, rot, 0, 2 * pi)
    c.fillStyle = color
    c.fill()
  }
  function ring(x, y, size, tilt) {
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.scale(size, size)
    for (const [radius, color] of [
      [1, ivory],
      [0.95, base],
      [0.83, light],
      [0.76, mid],
      [0.62, base],
      [0.45, eye],
      [0.35, base],
    ]) {
      oval(0, 0, radius, radius * 0.88, color)
    }
    oval(-0.15, -0.11, 0.087, 0.15, ivory, 0.45)
    c.restore()
  }
  const tail = [
    'Q310 365 245 325',
    'Q315 318 376 218',
    'Q296 453 216 383',
    'Q310 420 206 362',
    'Q325 310 248 296',
    'Q253 430 164 368',
    'L262 324',
  ][index]
  const lower = new Path2D(
    'M0 6Q340 -156 378 71Q378 144 321 174Q294 211 308 250' + tail + ' C128 230 74 323 15 98Z',
  )
  const upper = new Path2D(
    [
      'M0 -42C170 -232 354 -287 485 -270Q491 -94 402 -16C321 46 234 -19 170 58Q87 112 0 15Z',
      'M0 -38Q196 -303 506 -324Q395 -203 420 -85Q299 -64 250 -4Q142 97 0 67Z',
      'M0 -49C96 -132 310 -349 469 -294Q502 -245 449 -151Q468 -96 384 -53Q389 3 315 16Q254 90 0 51Z',
      'M0 -30Q149 -203 506 -309Q488 -99 368 -41Q253 -42 201 53Q85 99 0 25Z',
      'M0 -27Q169 -345 416 -268C512 -180 386 -91 359 -50Q335 19 237 38Q120 127 0 20Z',
      'M0 -42C268 -310 404 -211 496 -341Q478 -137 406 -109Q460 -61 309 -12Q303 65 0 32Z',
      'M0 -48L510 -332L416 -64L315 -104L302 32L198 -9L110 72L0 40Z',
    ][index],
  )
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (const [back, shape] of [
      [true, lower],
      [false, upper],
    ]) {
      const gradient = c.createRadialGradient(65, 0, 12, 0, 0, back ? 391 : 550)
      for (const [t, col] of [
        [0, base],
        [0.29, mid],
        [0.57, light],
        [0.76, mid],
        [1, base],
      ])
        gradient.addColorStop(t, col)
      c.save()
      c.clip(shape)
      fill(shape, gradient)
      if (ink) fill(shape, '#120924aa')
      // Curl the veins and hatched bands towards the outside edges.
      const incl = back ? 1.23 : -0.26
      for (let i = 0; i < 27; i++) {
        const a = incl - 1.2 + i * 0.093
        const x = 700 * Math.cos(a),
          y = 700 * Math.sin(a)
        const stripe = new Path2D('M8 5 Q' + x * 0.56 + ' ' + (y * 0.39 - 57) + ' ' + x + ' ' + y)
        stroke(stripe, i % 3 === 0 ? base + 'cf' : base + '63', i % 3 === 0 ? 6 : 2)
        if (i % 3 === 0) stroke(stripe, ivory + 'bb', 1.6)
      }
      for (let j = 0; j < 2600; j++) {
        const x = r() * 510,
          y = r() * 765 - 346
        if (!ink && j % 7 === 0) oval(x, y, 1, 6, ivory + '5c', Math.atan2(y, x) - pi * 0.5)
        else oval(x, y, 2 * r(), 0.5 + 1.39 * r(), j % 2 ? ivory + '86' : base + '82')
      }
      for (const [col, w] of [
        [base, 59],
        [mid, 43],
        [ivory, 22],
        [base, 16],
        [light, 9],
      ])
        stroke(shape, col, w)
      c.restore()
      stroke(shape, ivory, 3)
    }
    for (let j = 0; j < 9; j++) {
      const a = j / 8
      oval(104 + 208 * a, 211 - 115 * a * a, 5 + 5 * a, 13, ivory, 0.8 * a)
      oval(207 + 208 * a, -62 - 123 * a * a, 9, 18, light, 0.21 + a * 0.57)
      oval(207 + 208 * a, -62 - 123 * a * a, 5, 10, ivory, 0.21 + a * 0.57)
    }
    if (!ink) {
      ring(178, 125, 61 + level * 7, 0.49)
      ring(241, -139, 48 + (index % 3) * 8, -0.58)
      ring(353, -205, 18, -0.81)
      for (let i = 0; i < 7; i++) oval(41 + i * 15, 8 + i * 6, 3, 11, ivory, 0.83)
    } else {
      stroke(new Path2D('M141 -154 L296 -18 M296 -154 L141 -18'), ivory, 30)
    }
    stroke(new Path2D('M12 -66Q16 -174 142 -228'), ivory, 5)
    for (let i = 1; i <= 30; i++) {
      const t = i / 30,
        x = 12 + 8 * t + 122 * t * t,
        y = -66 - 216 * t + 54 * t * t
      const h = 22 * Math.sin(t * pi)
      stroke(new Path2D('M' + x + ' ' + y + ' l' + -h * 0.42 + ' ' + -h), light, 2.4)
    }
    c.restore()
  }
  for (let i = 13; i >= 0; i--) {
    const w = 32 - i * 1.8
    oval(0, i * 15 - 12, w, 24, base)
    oval(0, i * 15 - 15, w - 3, 16, light)
    oval(0, i * 15 - 23, w - 3, 14, mid)
  }
  oval(0, -75, 29, 27, base)
  for (let j = 0; j < 200; j++) {
    const a = r() * 2 * pi,
      t = r()
    oval(
      28 * t * Math.cos(a),
      -39 + 43 * t * Math.sin(a),
      2,
      16,
      j % 2 ? ivory : light,
      -Math.cos(a) * 0.5,
    )
  }
  for (const s of [-1, 1]) oval(20 * s, -85, 7, 8, ivory)
  cache.set(key, canvas)
  return canvas
}
