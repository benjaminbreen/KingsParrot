// The fifth row on the house sheet holds the small details. The front of a
// dormer uses the lower half of a square. Its pointed top uses the other half.
import { random } from './cases.js'

export function atticSheet(c, lisbon) {
  const roll = random(18301)
  c.save()
  c.translate(0, 2048)
  const rect = (x, y, w, h, ink) => {
    c.fillStyle = ink
    c.fillRect(x, y, w, h)
  }
  function line(p, ink, w, fill = false) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    if (fill) {
      c.fillStyle = ink
      c.fill()
    } else {
      c.strokeStyle = ink
      c.lineWidth = w
      c.stroke()
    }
  }
  function disc(x, y, r, ink, w = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (!w) {
      c.fillStyle = ink
      c.fill()
    } else {
      c.lineWidth = w
      c.strokeStyle = ink
      c.stroke()
    }
  }
  const cream = '#ffefc3',
    gold = '#f7bb58',
    dark = '#211519'
  const timber = lisbon ? '#326365' : '#48251c'
  const wood = (p, w) => {
    line(
      p.map((v, i) => (i % 2 ? v + 6 : v)),
      '#1b060782',
      w + 3,
    )
    line(p, timber, w)
    line(
      p.map((v, i) => (i % 2 ? v - w * 0.32 : v)),
      '#e7b4808c',
      2.5,
    )
  }
  function glass(x, y, w, h, candle) {
    const tint = c.createLinearGradient(x, y, x + w * 0.26, y + h)
    tint.addColorStop(0, '#0a171d')
    tint.addColorStop(0.46, '#558095')
    tint.addColorStop(0.5, '#8a9696')
    tint.addColorStop(0.58, '#383b40')
    tint.addColorStop(1, '#17151a')
    rect(x - 6, y - 7, w + 12, h + 15, dark)
    rect(x, y, w, h, tint)
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    if (candle) {
      c.globalCompositeOperation = 'destination-out'
      rect(x, y, w, h, '#000a')
      c.globalCompositeOperation = 'source-over'
    }
    for (let j = -8; j <= 10; j++)
      for (const sign of [-1, 1]) {
        const a = x + j * 21
        line([a, y, a + sign * h * 0.66, y + h], '#281b1eaf', 2)
      }
    c.restore()
    rect(x + w / 2 - 4, y, 8, h, timber)
    rect(x, y + h * 0.36, w, 7, timber)
    rect(x - 16, y + h + 5, w + 32, 10, timber)
    rect(x - 16, y + h + 5, w + 32, 3, '#d6b187')
  }
  for (let k = 0; k < 3; k++) {
    c.save()
    c.translate(k * 512, 0)
    c.beginPath()
    c.rect(0, 0, 512, 512)
    c.clip()
    // Lisbon has hipped roofs. The same space holds three patterned rugs.
    if (lisbon) {
      const dye = ['#9b241a', '#124557', '#cb7017'][k]
      rect(0, 0, 512, 512, dye)
      for (const i of [12, 23, 63, 69, 86]) {
        c.lineWidth = i === 63 ? 12 : 4
        c.strokeStyle = i === 63 ? '#241725' : gold
        c.strokeRect(i, i, 512 - i * 2, 512 - i * 2)
      }
      for (let i = 0; i < 4; i++) {
        c.translate(512, 0)
        c.rotate(Math.PI / 2)
        for (let j = 0; j < 10; j++) {
          const x = 42 + j * 47
          line([x - 16, 42, x, 27, x + 16, 42, x, 56], gold, 0, true)
          disc(x, 42, 6, dye)
        }
      }
      for (const [x, y, r] of [
        [131, 131, 38],
        [381, 131, 38],
        [131, 381, 38],
        [381, 381, 38],
        [256, 256, 150],
      ]) {
        for (let n = 0; n < 3; n++) {
          const points = []
          for (let i = 0; i < 16; i++) {
            const t = (i * Math.PI) / 8,
              h = r * (i % 2 ? 0.62 : 1) * (1 - n * 0.22)
            points.push(x + h * Math.cos(t), y + h * Math.sin(t))
          }
          line(points, [cream, '#232440', gold][n], 0, true)
        }
        disc(x, y, r * 0.18, dye)
      }
      for (let x = 0; x < 512; x += 3)
        rect(x, 0, 3, 512, 'rgba(35,0,22,' + (0.13 + 0.12 * Math.sin(x * 0.079)) + ')')
      for (let y = 0; y < 512; y += 3) rect(0, y, 512, 1, '#ffeec72a')
      c.restore()
      continue
    }
    rect(0, 0, 512, 512, ['#e3c292', '#fff1cf', '#c07552'][k])
    if (k === 2)
      for (let y = 0; y < 42; y++)
        for (let x = -1; x < 18; x++)
          rect(x * 30 + (y % 2) * 15, y * 13, 29, 12, roll() < 0.5 ? '#8c4533' : '#ac6646')
    for (let j = 0; j < 2300; j++)
      rect(roll() * 512, roll() * 512, roll() * 20, roll() * 4, roll() < 0.5 ? '#30101a1c' : '#ffeec620')
    // Bargeboards and pargeted infill.
    for (const sign of [-1, 1]) {
      const arm = (n) => 256 + sign * n
      const p = [256, 0, arm(256), 512]
      line(p, '#14081142', 120)
      wood(p, 69)
      line([256, 24, arm(244), 512], '#d7925a', 5)
      if (k !== 2) {
        wood([arm(12), 502, arm(172), 360], 18)
        wood([arm(144), 512, arm(144), 310], 16)
        wood([arm(173), 486, arm(173), 395], 9)
        wood([arm(9), 127, arm(82), 260], 13)
      }
      for (let j = 0; j < 10; j++) {
        disc(arm(j * 24 + 6), j * 48 + 54, 6, '#2f160e')
        disc(arm(j * 24 + 5), j * 48 + 52, 4, '#e8ae71')
      }
    }
    wood([0, 486, 512, 486], 37)
    if (k < 2) {
      wood([256, 34, 256, 486], 20)
      wood([101, 306, 413, 306], 15)
      if (k === 0) glass(167, 270, 178, 164, true)
      else {
        glass(152, 324, 96, 108, false)
        glass(264, 324, 96, 108, true)
        disc(256, 225, 41, timber)
        disc(256, 225, 34, '#b67740')
        disc(256, 225, 25, dark)
        for (let j = -2; j <= 2; j++) rect(241, 224 + j * 8, 30, 3, '#9c7059')
      }
    } else {
      disc(256, 355, 91, dark)
      disc(256, 355, 86, '#d5af83')
      disc(256, 355, 68, dark)
      for (let n = 0; n < 12; n++) {
        const a = (n * Math.PI) / 6,
          x = Math.cos(a),
          y = Math.sin(a)
        line([256 + 69 * x, 355 + 69 * y, 256 + 88 * x, 355 + 88 * y], '#684a3b', 4)
      }
      for (let j = -3; j <= 3; j++) {
        const dx = Math.sqrt(3600 - j * j * 225)
        rect(256 - dx, 355 + 15 * j, 2 * dx, 7, '#744632')
      }
    }
    c.restore()
  }
  // Two dormer fronts and two pointed hoods. Each is 256 pixels wide.
  c.translate(1536, 0)
  for (let n = 0; n < 2; n++) {
    c.save()
    c.translate(n * 256, 0)
    rect(0, 0, 256, 512, lisbon ? '#ffe5bd' : '#ecce9f')
    wood([0, 243, 128, 7, 256, 243], 46)
    wood([128, 38, 128, 255], 18)
    wood([28, 233, 128, 142, 228, 233], 18)
    wood([0, 244, 256, 244], 26)
    wood([18, 261, 18, 512], 21)
    wood([238, 261, 238, 512], 21)
    wood([0, 487, 256, 487], 20)
    glass(46, 283, 164, 167, n === 0)
    c.restore()
  }

  // Sixteen merchant signs, 128 pixels square.
  c.translate(-1536, 512)
  for (let i = 0; i < 16; i++) {
    c.save()
    c.translate(128 * i, 0)
    rect(0, 0, 128, 128, dark)
    rect(4, 4, 120, 120, gold)
    rect(7, 7, 114, 114, ['#8d2d22', '#0e4c50', '#402641', '#243959', '#873c22'][i % 5])
    for (const x of [17, 111]) for (const y of [17, 111]) disc(x, y, 4, gold)
    disc(64, 64, 47, gold, 1.5)
    if (i % 4 === 0) {
      for (let n = 0; n < 14; n++) {
        c.save()
        c.translate(64, 64)
        c.rotate((n * Math.PI) / 7)
        line([-6, 21, 0, n % 2 ? 43 : 34, 6, 21], gold, 0, true)
        c.restore()
      }
      disc(64, 64, 22, gold)
      disc(58, 61, 2, dark)
      disc(70, 61, 2, dark)
      line([55, 72, 64, 75, 73, 72], dark, 2)
    } else if (i % 4 === 1) {
      line([26, 71, 100, 71, 88, 86, 43, 86], gold, 0, true)
      line([62, 73, 62, 27, 84, 32, 62, 40], gold, 3)
      line([66, 40, 66, 67, 95, 67], cream, 0, true)
      line([57, 31, 57, 67, 31, 67], cream, 0, true)
      for (let x = 32; x < 92; x += 20) line([x, 93, x + 10, 89, x + 20, 93], cream, 2)
    } else if (i % 4 === 2) {
      line([29, 45, 45, 62, 64, 30, 83, 62, 99, 45, 88, 80, 40, 80], gold, 0, true)
      rect(41, 84, 46, 6, cream)
      for (const [x, y] of [
        [29, 44],
        [64, 30],
        [99, 44],
      ])
        disc(x, y, 5, cream)
      disc(64, 63, 7, '#a03526')
    } else {
      line([39, 40, 91, 40, 84, 64, 65, 76, 45, 64], gold, 0, true)
      line([44, 43, 85, 43, 82, 54, 46, 54], '#cc3921', 0, true)
      rect(59, 73, 11, 16, gold)
      rect(45, 87, 40, 7, cream)
    }
    c.restore()
  }
  c.restore()
}
