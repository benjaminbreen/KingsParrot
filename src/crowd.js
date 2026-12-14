import * as T from 'three'

const { PI, sin, cos, abs, min, max, atan2, hypot } = Math
const TAU = 2 * PI
const linen = 0xffefcc,
  ink = 0x241c23,
  gold = 0xeaae4f,
  oxblood = 0xa12929
const cloth = 'coat',
  skin = 'skin',
  hair = 'hair',
  trim = 'trim'
const dyeAttributes = ['coat', 'braid', 'complexion', 'hairDye']
const movingAttributes = [...dyeAttributes, 'gait', 'look', 'manner']
const tints = new Map()
function tint(rgb) {
  if (!tints.has(rgb)) tints.set(rgb, new T.Color(rgb))
  return tints.get(rgb)
}

// One mesh per silhouette. Joint and dye indices are baked into the cloth,
// so the same person can walk, look up, and wear different colours in one draw.
function tailor(role, london, name, fine) {
  const queen = role === 'queen',
    king = role === 'king'
  const noble = role === 'noble',
    cardinal = /conti/i.test(name)
  const cleric = role === 'priest' || cardinal
  const lady = queen || role === 'woman' || role === 'hawker'
  const court = king || queen || noble
  const sailor = role === 'sailor',
    clerk = role === 'clerk'
  const pepys = /pepys/i.test(name),
    hooke = /hooke/i.test(name),
    boyle = /boyle/i.test(name)
  const wig = king || noble || pepys || /brouncker|povey|creed|whistler|goddard/i.test(name)
  const londonHat = london && (role === 'merchant' || role === 'traveller')
  const hat = !lady && !cleric && !wig && !sailor && role !== 'scholar' && !clerk
  const p = [],
    c = [],
    f = [],
    tags = []
  let bone = 0
  const n = fine ? 14 : 7
  function point(x, y, z, col, light = 1) {
    const dye = col === cloth ? 1 : col === skin ? 2 : col === hair ? 3 : col === trim ? 4 : 0
    const rgb = dye ? null : tint(col)
    p.push(x, y, z)
    if (rgb) c.push(rgb.r * light, rgb.g * light, rgb.b * light)
    else c.push(light, light, light)
    tags.push(bone, dye)
  }
  // Sections from hem to neckline: height, half-width, depth, offset, shade.
  function form(col, rows, count = n, fold = 0, angle = PI, alter) {
    const off = p.length / 3,
      stride = count + (angle === PI ? 0 : 1)
    for (let j = 0; j < rows.length; j++) {
      const [y, a, b = a, x = 0, z = 0, shade = 1] = rows[j]
      for (let i = 0; i < stride; i++) {
        const u = angle * ((2 * i) / count - 1)
        const pleat = fold * cos(u * (fine ? 12 : 5))
        let xyz = [x + sin(u) * a * (1 + pleat), y, z + cos(u) * b * (1 + pleat)]
        if (alter) xyz = alter(...xyz, u, j)
        point(...xyz, col, shade * (1 + pleat * 1.7))
        const q = off + j * stride + i,
          r = off + j * stride + ((i + 1) % stride)
        if (j && (angle === PI || i < count)) f.push(q - stride, r - stride, q, q, r - stride, r)
      }
    }
  }
  function oval(x, y, z, a, b, d, col, s = fine ? 10 : 5, h = fine ? 6 : 3, lean = 0) {
    const rows = []
    for (let k = 0; k <= h; k++) {
      const v = PI * (k / h - 0.5),
        w = max(0.005, cos(v))
      rows.push([y + sin(v) * b, a * w, d * w, x + sin(v) * lean, z, 0.9 + 0.14 * sin(v)])
    }
    form(col, rows, s)
  }
  function band(y, x, z, w, h, d, col, detail = n) {
    form(
      col,
      [
        [y - h / 2, w, d, x, z, 0.74],
        [y + h / 2, w, d, x, z, 1.12],
      ],
      detail,
    )
  }
  function block(x, y, z, w, h, d, col) {
    const q = p.length / 3
    for (const b of [-1, 1]) {
      for (const a of [-1, 1]) {
        for (const k of [-1, 1])
          point(x + (w * k) / 2, y + (h * a) / 2, z + (d * b) / 2, col, 1 + 0.15 * a)
      }
    }
    for (const [a, b, c, d] of [
      [0, 2, 3, 1],
      [4, 5, 7, 6],
      [0, 1, 5, 4],
      [2, 6, 7, 3],
      [0, 4, 6, 2],
      [1, 3, 7, 5],
    ]) {
      f.push(q + a, q + b, q + c, q + a, q + c, q + d)
    }
  }
  function jewel(x, y, z, d, col = gold) {
    oval(x, y, z, d, d, d, col, 6, 3)
  }
  function ribbon(a, b, w, col) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      r = (w * 0.5) / hypot(dx, dy)
    const j = p.length / 3
    for (const [x, y, z] of [a, b]) {
      point(x + dy * r, y - dx * r, z, col, 0.79)
      point(x - dy * r, y + dx * r, z, col, 1.1)
    }
    f.push(j + 2, j + 1, j, j + 3, j + 1, j + 2)
  }
  for (const s of [-1, 1]) {
    bone = s < 0 ? 1 : 2
    const x = 0.101 * s
    if (!lady && !cleric) {
      form(
        0xd5c8aa,
        [
          [0.045, 0.043, 0.045, x],
          [0.16, 0.042, 0.042, x],
          [0.32, 0.065, 0.061, x, -0.02],
          [0.51, 0.057, 0.06, x],
        ],
        fine ? 9 : 5,
      )
      form(
        sailor ? 0x39313b : trim,
        [
          [0.4, 0.072, 0.07, x],
          [0.455, 0.077, 0.07, x],
          [0.5, 0.095, 0.094, x],
          [0.77, 0.101, 0.13, x],
          [0.94, 0.086, 0.1, x],
        ],
        fine ? 9 : 5,
      )
      if (fine) band(0.445, x, 0, 0.079, 0.02, 0.076, cloth)
    } else {
      band(0.13, x, 0, 0.047, 0.15, 0.05, ink, 5)
    }
    oval(x, 0.057, 0.055, 0.071, 0.071, 0.144, 0x281f20, fine ? 10 : 6, 4)
    if (fine) oval(x, 0.112, 0.108, 0.039, 0.017, 0.024, cleric ? ink : gold, 6, 3)
  }

  bone = 0
  if (lady || cleric) {
    const width = queen ? 0.46 : cleric ? 0.265 : 0.355
    const pleats = fine ? 32 : 12
    form(
      cleric ? cloth : trim,
      [
        [0.097, width * 0.9, width * 0.71, 0, -0.035, 0.49],
        [0.125, width, width * 0.8, 0, -0.035, 0.8],
        [0.23, width * 0.982, width * 0.78, 0, -0.025],
        [0.77, 0.21, 0.18],
        [1.073, 0.139, 0.123, 0, 0, 0.61],
      ],
      pleats,
      0.061,
    )
    if (!cleric) {
      const border = queen ? gold : linen
      form(
        cloth,
        [
          [0.145, width * 1.03, width * 0.85, 0, -0.033, 0.85],
          [0.232, width * 1.025, width * 0.85, 0, -0.033],
          [0.77, 0.229, 0.21],
          [1.068, 0.149, 0.132],
        ],
        pleats,
        0.045,
      )
      form(
        queen ? trim : 0xe3ce9b,
        [
          [0.21, width * 0.99, width * 0.837, 0, 0.017, 0.75],
          [0.26, width * 0.98, width * 0.824, 0, 0.017],
          [0.76, 0.239, 0.22, 0, 0.011],
          [1.039, 0.164, 0.146],
        ],
        fine ? 14 : 6,
        0.033,
        queen ? 0.51 : 0.77,
      )
      if (fine) {
        form(
          border,
          [
            [0.22, width * 1.04, width * 0.86, 0, -0.032, 0.9],
            [0.241, width * 1.04, width * 0.86, 0, -0.032, 1.25],
          ],
          pleats,
          0.045,
        )
        form(
          border,
          [
            [0.26, width * 0.991, width * 0.86, 0, 0.023],
            [0.272, width * 0.991, width * 0.852, 0, 0.023],
          ],
          14,
          0.033,
          queen ? 0.51 : 0.77,
        )
      }
    }
  } else {
    const hem = sailor ? 0.83 : 0.61
    form(
      cloth,
      [
        [hem, 0.221, 0.164, 0, -0.022, 0.59],
        [hem + 0.027, 0.229, 0.168, 0, -0.022],
        [0.84, 0.193, 0.152, 0, -0.009],
        [1.05, 0.152, 0.133, 0, 0, 0.81],
      ],
      fine ? 20 : 8,
      0.034,
    )
    if (court) band(hem + 0.034, 0, -0.022, 0.232, 0.023, 0.172, gold, 20)
  }
  form(
    cloth,
    [
      [0.92, 0.174, 0.144, 0, 0, 0.74],
      [1.056, 0.153, 0.135],
      [1.27, 0.202, 0.157, 0, 0.004],
      [1.394, 0.216, 0.126, 0, -0.004, 0.93],
      [1.46, 0.1, 0.092, 0, -0.01, 0.63],
      [1.48, 0.05, 0.056],
    ],
    n,
    0.018,
  )
  band(1.006, 0, 0, 0.169, court ? 0.049 : 0.058, 0.149, cleric ? trim : lady ? trim : 0x45251b)
  if (!cleric) {
    if (!lady)
      form(
        trim,
        [
          [0.743, 0.208, 0.15, 0, 0.014],
          [1.03, 0.164, 0.147, 0, 0.01],
          [1.27, 0.201, 0.167, 0, 0.008],
          [1.411, 0.2, 0.134],
        ],
        fine ? 6 : 3,
        0,
        0.32,
      )
    if (fine) {
      for (let j = 0; j < 7; j++) {
        const y = (lady ? 1.04 : 0.815) + j * (lady ? 0.046 : 0.078),
          z = 0.172 - max(0, 1.27 - y) * 0.032
        jewel(lady ? 0 : -0.035, y, z, lady ? 0.009 : 0.012, court ? gold : 0xcd9447)
      }
      if (!lady) {
        for (const s of [-1, 1]) {
          ribbon([s * 0.046, 0.769, 0.154], [s * 0.046, 1.3, 0.17], 0.012, court ? gold : cloth)
          ribbon([0.11 * s, 0.88, 0.126], [0.184 * s, 0.93, 0.061], 0.019, trim)
        }
      }
    }
  }
  band(1.478, 0, 0.004, 0.078, 0.138, 0.074, skin)
  if (lady) {
    form(
      queen ? skin : linen,
      [
        [1.29, 0.088, 0.067, 0, 0.1],
        [1.347, 0.176, 0.125, 0, 0.046],
        [1.411, 0.211, 0.119, 0, 0.024],
        [1.464, 0.096, 0.086],
      ],
      n,
    )
    if (fine)
      for (let i = -6; i <= 6; i++) {
        const t = i / 6
        jewel(0.128 * t, 1.353 + 0.069 * t * t, 0.171 - 0.074 * t * t, 0.013, 0xfff8dd)
      }
    jewel(0, 1.33, 0.172, 0.026, queen ? 0x67c1bd : gold)
  } else {
    band(1.463, 0, 0, 0.115, 0.054, 0.102, sailor ? oxblood : linen)
    const lace = cleric ? linen : sailor ? oxblood : 0xffedcd
    for (const s of [-1, 1]) {
      form(
        lace,
        [
          [cleric ? 1.31 : 1.247, 0.032, 0.01, 0.048 * s, 0.17, 0.81],
          [1.345, 0.042, 0.022, 0.042 * s, 0.147],
          [1.44, 0.063, 0.054, 0.032 * s, 0.085],
        ],
        fine ? 9 : 5,
        0.058,
      )
    }
    if (fine && !cleric) oval(0, 1.406, 0.135, 0.063, 0.043, 0.037, lace)
    if (king || noble) {
      const sash = king ? 0x1f6497 : oxblood
      ribbon([-0.153, 1.39, 0.123], [-0.015, 1.209, 0.188], 0.056, sash)
      ribbon([-0.015, 1.209, 0.188], [0.147, 1.002, 0.117], 0.056, sash)
      for (let j = 0; j < 11; j++)
        jewel((j - 5) * 0.027, 1.204 + 0.13 * ((j - 5) / 5) ** 2, 0.193 - abs(j - 5) * 0.008, 0.013)
      jewel(0, 1.175, 0.189, 0.035, 0xe99926)
    }
    if (cardinal) {
      ribbon([0, 1.18, 0.184], [0, 1.06, 0.181], 0.026, gold)
      ribbon([-0.05, 1.146, 0.184], [0.05, 1.146, 0.184], 0.023, gold)
    }
    if (role === 'traveller' || cleric)
      form(
        cloth,
        [
          [1.196, 0.327, 0.191, 0, -0.008, 0.7],
          [1.327, 0.3, 0.176],
          [1.425, 0.218, 0.132],
          [1.475, 0.109, 0.1],
        ],
        n,
        0.023,
      )
    if (cleric) {
      form(
        cloth,
        [
          [0.642, 0.205, 0.195, 0, 0, 0.78],
          [1.02, 0.19, 0.154],
          [1.221, 0.217, 0.169],
        ],
        14,
        0.041,
      )
      for (let k = 0; k < 8; k++)
        jewel(0, 1.144 - k * 0.067, 0.18 + max(0, k - 3) * 0.006, 0.009, cardinal ? 0xe48e49 : 0x685351)
      band(1.014, 0, 0, 0.196, 0.062, 0.166, cardinal ? 0x7f1721 : 0x38242a)
    }
  }

  for (const s of [-1, 1]) {
    bone = s < 0 ? 3 : 4
    const x = s * 0.224
    form(
      cloth,
      [
        [1.035, 0.073, 0.084, x * 1.12, 0.016, 0.73],
        [1.17, 0.078, 0.081, x * 1.1],
        [1.332, 0.091, 0.104, x],
        [1.396, 0.077, 0.085, x * 0.91],
        [1.426, 0.02, 0.04, x * 0.9],
      ],
      fine ? 10 : 6,
      0.033,
    )
    if (lady) oval(x, 1.314, 0, 0.108, 0.132, 0.126, cloth)
    bone = s < 0 ? 6 : 7
    form(
      lady ? skin : cloth,
      [
        [0.824, 0.049, 0.051, x * 1.05, 0.096],
        [0.949, 0.069, 0.069, x * 1.11, 0.049],
        [1.125, 0.079, 0.081, x * 1.12, 0],
      ],
      fine ? 9 : 5,
    )
    const y = lady ? 1.057 : 0.926,
      z = lady ? 0.018 : 0.065
    form(
      queen || lady ? linen : trim,
      [
        [y - 0.068, 0.09, 0.096, x * 1.09, z + 0.016, 0.72],
        [y + 0.047, 0.106, 0.107, x * 1.11, z - 0.012],
        [y + 0.055, 0.071, 0.074, x * 1.1, z - 0.01],
      ],
      fine ? 10 : 6,
      0.054,
    )
    if (fine) {
      band(y + 0.026, x * 1.112, z - 0.009, 0.111, 0.014, 0.113, court ? gold : cloth)
      if (!lady) band(0.844, x * 1.045, 0.1, 0.077, 0.055, 0.078, linen)
    }
    oval(x * 1.037, 0.781, 0.114, 0.054, 0.084, 0.061, skin, fine ? 9 : 5, 4)
    if (fine) {
      oval(x * 0.84, 0.803, 0.148, 0.029, 0.041, 0.022, skin, 6, 4)
      if (role === 'scholar' && s < 0) {
        block(x - 0.074, 0.783, 0.163, 0.064, 0.268, 0.196, 0xe8c782)
        for (const side of [-1, 1])
          block(x - 0.074 + 0.038 * side, 0.783, 0.163, 0.014, 0.286, 0.202, 0x6d281d)
        block(x - 0.074, 0.783, 0.057, 0.092, 0.286, 0.019, 0x6d281d)
        for (let k = -1; k <= 1; k++)
          block(x - 0.074, 0.78 + 0.102 * k, 0.057, 0.095, 0.011, 0.023, gold)
      }
      if ((clerk || /pepys/i.test(name)) && s > 0) {
        band(0.796, x, 0.174, 0.044, 0.311, 0.044, 0xf4cc84)
        band(0.792, x, 0.174, 0.045, 0.038, 0.045, oxblood)
      }
    }
    if (!fine && s === 1 && role === 'hawker') {
      form(
        0xaa6843,
        [
          [0.41, 0.113, 0.174, 0.341, 0.069, 0.56],
          [0.594, 0.17, 0.201, 0.342, 0.061],
          [0.61, 0.161, 0.192, 0.342, 0.061],
        ],
        7,
      )
      for (let j = -1; j <= 1; j++)
        oval(0.327, 0.616, 0.05 + j * 0.095, 0.061, 0.059, 0.071, j === 1 ? oxblood : 0xf4972d)
      for (let k = 0; k < 7; k++)
        oval(
          0.316 - 0.073 * cos((PI * k) / 6),
          0.61 + 0.166 * sin((PI * k) / 6),
          0.06,
          0.029,
          0.042,
          0.022,
          0xbb8846,
          4,
          3,
        )
    }
  }
  bone = 5
  if (fine) {
    // Model the sitters individually. Cheeks, eyes, lips, curls and embroidery
    // use the same instanced palette as the rest of the person.
    const creed = /creed/i.test(name),
      pupil = /joaquim/i.test(name)
    const elder = /batten|goddard|brouncker|tutor/i.test(name)
    const round = pepys || queen || pupil || /brouncker/i.test(name)
    const jaw = round ? 0.102 : lady || hooke ? 0.072 : 0.089
    const cheek = round ? 0.132 : hooke || boyle ? 0.113 : 0.124
    const nose = hooke || boyle ? 0.205 : lady || pupil ? 0.163 : pepys ? 0.183 : 0.188
    const arch = hooke ? -0.013 : king ? 0.009 : elder ? -0.008 : 0.001
    const lip = lady ? 0x9c3940 : 0x854031
    const blush = !name ? skin : lady ? 0xeb947c : sailor ? 0xce7049 : 0xe3895e
    const smile = pepys || creed || pupil || queen ? 0.008 : hooke || elder ? -0.006 : 0.002
    const start = p.length
    form(
      skin,
      [
        [1.481, 0.031, 0.043, 0, 0.044, 0.66],
        [1.493, 0.064, 0.074, 0, 0.042, 0.78],
        [1.52, jaw, 0.103, 0, 0.032, 0.86],
        [1.561, cheek * 0.93, 0.124, 0, 0.019, 0.95],
        [1.598, cheek, 0.13, 0, 0.017, 1.05],
        [1.631, cheek, 0.132, 0, 0.012, 0.92],
        [1.682, cheek, 0.139, 0, 0.008, 1.05],
        [1.73, cheek * 0.946, 0.119, 0, 0.015, 0.98],
        [1.77, 0.082, 0.088, 0, 0.02, 0.87],
        [1.803, 0.04, 0.04, 0, 0, 0.8],
      ],
      24,
      0,
      PI,
      (x, y, z, a, j) => [x, y, z + (j === 4 ? 0.008 : j === 5 ? -0.007 : 0) * Math.max(0, cos(a)) ** 4],
    )
    oval(0, 1.7, -0.045, 0.152, 0.163, 0.142, hair, 16, 10)
    // A tapered bridge and two narrow nostrils.
    form(
      skin,
      [
        [1.574, 0.009, 0.01, 0, 0.151, 0.62],
        [1.581, 0.023, 0.023, 0, nose - 0.027, 0.78],
        [1.594, 0.021, 0.031, 0, nose - 0.031, 1.08],
        [1.628, 0.016, 0.021, 0, 0.142, 1.02],
        [1.655, 0.022, 0.013, 0, 0.134, 0.92],
      ],
      11,
    )
    const eyewidth = round ? 0.055 : 0.053
    for (const s of [-1, 1]) {
      const x = eyewidth * s
      oval(0.125 * s, 1.605, 0.003, 0.031, 0.048, 0.027, skin, 9, 5)
      oval(0.132 * s, 1.602, 0.024, 0.015, 0.025, 0.009, blush, 7, 4)
      oval(0.019 * s, 1.586, 0.154, 0.015, 0.011, 0.014, skin, 8, 4)
      oval(0.017 * s, 1.58, 0.166, 0.007, 0.003, 0.008, 0x7d3823, 6, 3)
      if (lady) {
        oval(s * 0.127, 1.553, 0.049, 0.013, 0.021, 0.01, gold, 8, 4)
        oval(s * 0.127, 1.528, 0.05, 0.013, 0.018, 0.012, linen, 7, 4)
      }
      // Narrow blush and a reflected glint keep eyes readable across the table.
      oval(s * 0.076, 1.591, 0.116, 0.025, 0.012, 0.009, blush, 9, 4)
      bone = 8
      const glance = /boyle/i.test(name) ? -0.004 : pepys ? 0.003 : 0
      const iris = king || boyle || lady ? 0x31535b : hooke ? 0x504426 : 0x52261a
      oval(x, 1.622, 0.128, 0.033, 0.018, 0.01, 0xfff3de, 11, 5)
      oval(x + glance, 1.621, 0.139, 0.016, 0.018, 0.008, iris, 9, 5)
      oval(x + glance, 1.621, 0.146, 0.009, 0.014, 0.004, 0x171222, 9, 4)
      jewel(x - 0.005 + glance, 1.628, 0.15, 0.0049, 0xfffdf5)
      ribbon([s * 0.023, 1.625, 0.14], [x, 1.641, 0.145], 0.005, 0x462724)
      ribbon([x, 1.641, 0.145], [s * 0.088, 1.627, 0.127], lady ? 0.008 : 0.005, 0x462724)
      bone = 5
      // Eye socket, eyebrows, crow's feet and mouth corners.
      const h = 1.661 + arch * 0.36 + (s === 1 && hooke ? 0.012 : 0)
      const brow = elder ? 0x644433 : hair
      ribbon([s * 0.021, h + arch, 0.15], [s * 0.063, h + 0.005, 0.139], elder ? 0.015 : 0.011, brow)
      ribbon([s * 0.063, h + 0.005, 0.139], [s * 0.094, h - 0.011, 0.109], 0.007, brow)
      if (elder) {
        ribbon([s * 0.081, 1.614, 0.123], [s * 0.103, 1.607, 0.092], 0.003, 0x9e583c)
        ribbon([s * 0.027, 1.578, 0.161], [s * 0.049, 1.553, 0.132], 0.003, 0xb76745)
      }
      ribbon([0, 1.55, 0.147], [s * 0.016, 1.553, 0.145], 0.007, lip)
      ribbon([s * 0.016, 1.553, 0.145], [s * 0.038, 1.55 + smile, 0.136], 0.005, lip)
      if (sailor || /batten|factor/i.test(name)) {
        oval(0.034 * s, 1.564, 0.151, 0.013, 0.027, 0.013, hair, 7, 5, -s * 0.029)
        oval(0.057 * s, 1.548, 0.136, 0.012, 0.021, 0.008, hair, 7, 4, s * 0.009)
      }
    }
    bone = 9
    oval(0, 1.546, 0.143, 0.032, 0.005, 0.006, 0x4a191a, 9, 4)
    oval(0, 1.543, 0.146, 0.023, 0.005, 0.004, lip, 9, 4)
    bone = 5
    if (sailor || /batten|tutor/i.test(name)) {
      oval(0, 1.501, 0.106, 0.054, 0.037, 0.027, hair, 8, 4)
      oval(0, 1.493, 0.127, 0.024, 0.036, 0.015, hair, 7, 4)
    }
    // Each lock follows a helix, with one brighter edge and a tucked end.
    function lock(x, y, z, r, length, turns, lean, phase) {
      const rows = [],
        count = turns > 1 ? 13 : 8
      for (let j = 0; j <= count; j++) {
        const t = j / count,
          a = t * turns * TAU + phase,
          d = r * (0.39 + 0.59 * sin(PI * t) ** 0.49)
        rows.push([
          y - length * (1 - t),
          d,
          d * 1.23,
          x + lean * (1 - t) + r * 0.57 * sin(a),
          z + r * 0.75 * cos(a),
          0.66 + 0.34 * t + 0.27 * cos(a - 0.33),
        ])
      }
      form(hair, rows, 6, 0.051)
    }
    const full = wig || queen || hooke || role === 'scholar'
    const fall = queen
      ? 0.167
      : king
        ? 0.377
        : boyle
          ? 0.302
          : pepys
            ? 0.286
            : creed
              ? 0.378
              : hooke
                ? 0.266
                : elder
                  ? 0.34
                  : pupil
                    ? 0.234
                    : 0.21
    if (full)
      for (const s of [-1, 1]) {
        const hung = hooke ? 0.026 : king ? 0.055 : 0.041
        const vol = queen ? 0.059 : king ? 0.087 : creed ? 0.07 : hooke ? 0.04 : 0.066
        for (let j = 0; j < 4; j++) {
          const start = 0.126 + vol * sin(j * 1.23) * 0.54
          const curl = hooke || boyle ? 1.03 : king || pepys ? 2.05 : 1.69
          lock(
            s * start,
            1.788 - j * 0.014,
            0.086 - 0.073 * j,
            hung,
            fall + j * 0.026,
            curl,
            0.034 * s,
            j * 1.8 + s,
          )
          if (wig)
            lock(
              s * (start + 0.027),
              1.756 - j * 0.018,
              0.047 - 0.054 * j,
              0.026,
              fall * 0.97,
              2.44,
              0.049 * s,
              j * 1.7,
            )
        }
        for (let j = 0; j < 3; j++) {
          const a = 0.021 + 0.041 * j,
            part = boyle ? 0.042 : hooke ? -0.034 : queen ? 0.009 : 0.007
          lock(
            s * a,
            1.837 + part - j * 0.018,
            0.087 - hung * 0.14,
            hung * 0.88,
            0.106 + 0.015 * j - (boyle ? 0.018 : 0),
            0.65,
            0.027 * s,
            j + 1.3 * s,
          )
        }
        if (queen) {
          oval(0.071 * s, 1.832, -0.026, 0.115, 0.158, 0.132, hair, 12, 7)
          for (let i = 0; i < 5; i++) jewel(0.125 * s, 1.847 - 0.031 * i, 0.127, 0.011, linen)
        }
      }
    if (!full || hooke || lady) {
      for (const s of [-1, 1]) {
        lock(0.128 * s, 1.751, 0.032, 0.031, cleric ? 0.133 : 0.23, 1.09, 0.013 * s, s)
        for (let i = 0; i < 3; i++) {
          const x = s * (0.017 + i * 0.044)
          lock(x, 1.81 - 0.016 * i, 0.104, 0.034, hooke ? 0.123 : 0.083, 0.53, 0.024 * s, s * i)
        }
      }
    }
    if (wig) {
      oval(0, 1.797, -0.057, 0.181, 0.129, 0.151, hair, 14, 8)
      for (let i = -2; i <= 2; i++)
        lock(0.048 * i, 1.882 - 0.011 * abs(i), 0.026, 0.055, 0.101, 1.15, 0.022 * i, i)
    }
    const scale = hooke ? 1.127 : lady ? 1.06 : pupil ? 1.14 : 1.089
    for (let i = start; i < p.length; i += 3) {
      p[i] *= scale
      p[i + 1] = 1.48 + (p[i + 1] - 1.48) * scale
      p[i + 2] *= scale
    }
  } else {
    oval(0, 1.634, 0.012, 0.131, 0.155, 0.139, skin, 8, 5)
    oval(0, 1.701, -0.051, 0.156, 0.162, 0.14, hair, n, 5)
    for (const s of [-1, 1]) {
      oval(s * 0.059, 1.625, 0.132, 0.018, 0.012, 0.009, ink, 4, 3)
      if (!lady) oval(0.116 * s, 1.616, -0.05, 0.044, 0.153, 0.097, hair, n, 4)
    }
    oval(0, 1.593, 0.141, 0.023, 0.039, 0.03, skin, 4, 4)
  }
  if (hat) {
    const brim = londonHat ? 0.286 : 0.263
    form(
      ink,
      [
        [1.74, 0.09, 0.091],
        [1.742, brim, brim],
        [1.765, brim, brim],
        [1.769, 0.104, 0.112],
      ],
      fine ? 20 : 10,
      0,
      PI,
      (x, y, z, u, i) => [
        x,
        y + (i === 1 || i === 2 ? (london ? 0.045 * cos(u - 0.83) : 0.061 + 0.051 * cos(u * 3)) : 0),
        z,
      ],
    )
    form(
      ink,
      [
        [1.742, 0.157, 0.163],
        [londonHat ? 1.965 : 1.891, 0.128, 0.136],
        [londonHat ? 1.978 : 1.907, 0.002, 0.002],
      ],
      n,
    )
    band(1.797, 0, 0, 0.157, 0.038, 0.173, trim)
    if (fine) jewel(0, 1.805, 0.176, 0.024, gold)
  } else if (lady && !queen) {
    oval(0, 1.736, -0.056, 0.19, 0.139, 0.181, role === 'hawker' ? trim : linen, n, 5)
    for (const s of [-1, 1]) oval(0.132 * s, 1.67, 0.019, 0.049, 0.147, 0.119, linen, n, 4, -0.006 * s)
  } else if (sailor || (clerk && !wig) || cleric) {
    oval(0, 1.784, -0.011, 0.172, 0.079, 0.176, sailor ? trim : cardinal ? 0xc82123 : ink, n, 4)
  }
  if (king || queen) {
    if (queen) oval(0, 1.892, -0.061, 0.151, 0.132, 0.131, hair)
    const base = queen ? 1.95 : 1.915
    oval(0, base + 0.046, 0, 0.133, 0.072, 0.13, 0x99112a)
    form(
      gold,
      [
        [base, 0.128, 0.134],
        [base + 0.04, 0.146, 0.146],
        [base + 0.065, 0.144, 0.141],
      ],
      16,
    )
    for (let j = 0; j < 9; j++) {
      const x = 0.14 * sin((j * TAU) / 9),
        z = 0.14 * cos((j * TAU) / 9)
      oval(x, base + 0.074, z, 0.021, 0.047, 0.021, gold, 6, 4)
      jewel(x, base + 0.119, z, 0.015, linen)
      jewel(x * 1.05, base + 0.037, z * 1.05, 0.018, j % 2 ? 0x007b85 : oxblood)
    }
  }
  if (fine) {
    bone = 0
    // A generous falling band, gold couching at court and lace at each cuff.
    if (!cleric && !sailor && !lady)
      for (const s of [-1, 1]) {
        const drape = king || pepys ? 0.21 : london ? 0.172 : 0.138
        const edge = king || pepys || boyle ? 0.154 : 0.122
        form(
          linen,
          [
            [1.42 - drape, edge * 0.41, 0.015, s * edge * 0.44, 0.177, 0.83],
            [1.445 - drape, edge * 0.42, 0.017, s * edge * 0.44, 0.176, 1],
            [1.379, 0.059, 0.023, s * 0.062, 0.148, 1],
            [1.448, 0.055, 0.043, s * 0.058, 0.092, 0.86],
          ],
          14,
          0.06,
        )
        for (let j = 0; j < 7; j++) {
          const k = j / 6
          oval(
            s * (0.013 + edge * 0.78 * k),
            1.42 - drape + 0.008 * cos(k * PI * 2),
            0.18,
            0.013,
            0.018,
            0.009,
            linen,
            5,
            3,
          )
        }
        if (king || pepys || role === 'noble') {
          oval(s * 0.048, 1.402, 0.151, 0.04, 0.018, 0.019, trim, 9, 4, 0.015 * s)
          jewel(0, 1.403, 0.164, 0.017, gold)
        }
      }
    if (court || pepys || lady || hooke) {
      const thread = court ? gold : trim
      for (const s of [-1, 1]) {
        for (let j = 0; j < 9; j++) {
          const x = s * (0.078 + j * 0.003),
            y = 1.032 + j * 0.035,
            z = 0.144 + 0.017 * sin(j * 0.44)
          ribbon([x, y, z], [x + 0.015 * s, y + 0.02, z - 0.008], 0.006, thread)
          ribbon([x + 0.015 * s, y + 0.02, z - 0.008], [x, y + 0.036, z + 0.001], 0.005, thread)
          jewel(x, y, z + 0.003, 0.007, thread)
        }
        if (queen) {
          for (let j = 0; j < 6; j++) {
            const x = s * (0.077 + 0.031 * j),
              z = 0.232 + 0.008 * j,
              y = 0.718 - 0.087 * j
            oval(x, y, z, 0.011, 0.033, 0.015, gold, 6, 4, 0.024 * s)
          }
        }
      }
    }
    if (king || queen) {
      for (let k = -5; k <= 5; k++)
        jewel(0.03 * k, 1.227 + 0.008 * k * k, 0.181 - 0.0027 * k * k, 0.011, linen)
      jewel(0, 1.225, 0.201, 0.017, 0x32baa8)
    }
    if (cleric) {
      for (const s of [-1, 1]) {
        ribbon([0.098 * s, 1.387, 0.159], [0.008 * s, 1.198, 0.204], 0.006, 0xc5ab77)
      }
      ribbon([0, 1.21, 0.208], [0, 1.117, 0.205], 0.014, gold)
      ribbon([-0.034, 1.175, 0.207], [0.034, 1.175, 0.207], 0.013, gold)
    }
    for (const s of [-1, 1]) {
      bone = s < 0 ? 6 : 7
      for (let k = 0; k < 4; k++) {
        oval(
          (0.202 + 0.016 * k) * s,
          0.74,
          0.144 - 0.007 * k,
          0.012,
          0.038 - k * 0.002,
          0.011,
          skin,
          6,
          4,
        )
      }
      if (!lady) {
        for (let k = -3; k < 4; k++) {
          oval(s * 0.234 + k * 0.017, 0.819, 0.155 - 0.004 * k * k, 0.011, 0.027, 0.013, linen, 5, 3)
        }
      }
      if (s > 0 && (king || pepys)) jewel(0.234, 0.765, 0.173, 0.012, gold)
      if (s > 0 && (hooke || cleric || /creed|joaquim/i.test(name))) {
        // Plume with a gilt ferrule.
        ribbon([0.206, 0.729, 0.168], [0.298, 1.016, 0.173], 0.008, 0xe0bb82)
        for (let i = 0; i < 8; i++) {
          const y = 0.892 + 0.018 * i,
            x = 0.257 + 0.006 * i
          ribbon([x, y, 0.172], [x - 0.054 + i * 0.006, y + 0.067, 0.172], 0.013, linen)
          ribbon([x, y, 0.172], [x + 0.057 - i * 0.005, y + 0.051, 0.17], 0.014, 0xd7be8e)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  geo.setAttribute('joint', new T.Float32BufferAttribute(tags, 2))
  geo.setIndex(f)
  geo.computeVertexNormals()
  return geo
}

// Pose values are per person. A joint uses its own pivot in model space.
// Beyond the nearest few roofs the people are only a few pixels high.
// Preserve the same stride and dyes, with fewer seams and no facial geometry.
function streetFigure(skirt) {
  const xyz = [],
    joint = [],
    col = [],
    index = []
  function cut(x, y, r, h, top, color, dye = 0, bone = 0, sides = 5) {
    const c = new T.Color(color),
      n = xyz.length / 3
    for (let i = 0; i < sides; i++) {
      const a = (i * TAU) / sides
      for (let k = 0; k < 2; k++) {
        const radius = k ? top : r
        xyz.push(x + cos(a) * radius, y + k * h, sin(a) * radius * 0.87)
        joint.push(bone, dye)
        col.push(c.r, c.g, c.b)
      }
      const j = n + i * 2,
        b = n + ((i + 1) % sides) * 2
      index.push(j, j + 1, b, b, j + 1, b + 1)
      if (i > 0 && i < sides - 1) index.push(n + 1, b + 1, j + 1)
    }
  }
  for (const s of [-1, 1]) {
    cut(0.101 * s, 0.022, 0.072, 0.78, 0.107, 0x422e21, 0, s < 0 ? 1 : 2, 4)
    cut(0.234 * s, 0.82, 0.066, 0.52, 0.091, 0xffffff, 1, s < 0 ? 3 : 4, 4)
  }
  cut(0, skirt ? 0.18 : 0.58, skirt ? 0.348 : 0.257, skirt ? 0.79 : 0.39, 0.17, 0xb9b4b0, 1)
  cut(0, 0.97, 0.178, 0.426, 0.267, 0xffffff, 1)
  cut(0, 1.37, 0.241, 0.11, 0.13, 0xffeaca)
  cut(0, 1.48, 0.15, 0.255, 0.171, 0xffffff, 2, 5)
  cut(0, 1.71, 0.245, 0.047, 0.236, skirt ? 0xf5e1c6 : 0x392b21, 0, 5, 6)
  cut(0, 1.75, 0.172, 0.166, 0.127, skirt ? 0xece2d4 : 0x37231c, 0, 5)
  const g = new T.BufferGeometry()
  for (const [key, a, d] of [
    ['position', xyz, 3],
    ['color', col, 3],
    ['joint', joint, 2],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(a, d))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Forearms inherit the shoulder swing after bending at the elbow.
function rig(shader) {
  shader.vertexShader =
    `
    attribute vec2 joint;
    attribute vec3 coat, complexion, hairDye, braid;
    attribute vec4 gait, look, manner;
    mat2 swivel(float a) {
      float s=sin(a),c=cos(a);
      return mat2(c,s,-s,c);
    }
    vec3 pose(vec3 q,float translatePivot) {
      float j=joint.x;
      if(j==5.||j==8.||j==9.){
        if(j==8.)q.y=mix(q.y,1.632*translatePivot,manner.x);
        if(j==9.)q.y-=.006*manner.y*translatePivot;
        vec3 neck=translatePivot*vec3(0.,1.47,0.);
        q-=neck;
        q.xy=swivel(manner.z)*q.xy;
        q.yz=swivel(look.y)*q.yz;
        q.xz=swivel(-look.x)*q.xz;
        return q+neck;
      } else if(j>2.){
        bool right=j==4.||j==7.;
        float side=right?1.:-1.;
        if(j>5.) {
          vec3 elbow=translatePivot*vec3(.245*side,1.095,.0);
          q-=elbow;
          q.yz=swivel(right?look.w:look.z)*q.yz;
          q.xz=swivel(side*manner.w)*q.xz;
          q+=elbow;
        }
        vec3 shoulder=translatePivot*vec3(.218*side,1.358,0.);
        q-=shoulder;
        q.yz=swivel(right?gait.w:gait.z)*q.yz;
        return q+shoulder;
      } else if(j>0.){
        vec3 hip=translatePivot*vec3(0.,.842,0.);
        q-=hip;
        q.yz=swivel(j==1.?gait.x:gait.y)*q.yz;
        return q+hip;
      }
      return q;
    }
  ` +
    shader.vertexShader
      .replace('#include <begin_vertex>', 'vec3 transformed = pose(position, 1.0);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = pose(normal, 0.0);')
      .replace(
        '#include <color_vertex>',
        `
      #include <color_vertex>
      if(joint.y==1.) vColor.xyz*=coat;
      if(joint.y==2.) vColor.xyz*=complexion;
      if(joint.y==3.) vColor.xyz*=hairDye;
      if(joint.y==4.) vColor.xyz*=braid;
    `,
      )
}

const dyes = [
  0x79383b, 0xb95534, 0xaa7634, 0x35636a, 0x774053, 0x6d6648, 0x594936, 0x454865, 0x61725e, 0x8e6341,
]
const skins = [0xdb875d, 0xcf7853, 0xf4aa77, 0xf3b884, 0x885139, 0x76402b, 0x9c5639, 0xd78a52]
const wigs = [0x33221c, 0x261c1d, 0x824a28, 0x453327, 0x8a6c55]
const liveries = {
  king: [0x9f222e, 0xf0b345, 0x45291c],
  queen: [0x256975, 0xd49438, 0x6a4024],
  priest: [0x28242a, 0x41383a, 0x261717],
  noble: [0x395981, 0xb37732, 0x543625],
  scholar: [0x443242, 0x814931, 0x3f2c23],
  merchant: [0x733c2a, 0xad7435, 0x4d2f1a],
  sailor: [0xd4ba90, 0xb32b1a, 0x492e23],
  clerk: [0x255653, 0xbc7c36, 0x392315],
  woman: [0x9a3030, 0xedb253, 0x492c20],
}

function shadowDisk(count) {
  const p = [],
    rgb = [],
    idx = [],
    seg = 12
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < seg; i++) {
      const angle = (TAU * i) / seg,
        r = [0, 0.45, 1][k],
        a = k * seg + i,
        b = k * seg + ((i + 1) % seg)
      p.push(sin(angle) * r * 0.429, 0.016, cos(angle) * r * 0.32)
      rgb.push(0.056, 0.021, 0.018, [0.46, 0.29, 0][k])
      if (k) idx.push(a - seg, a, b, b, b - seg, a - seg)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 4))
  g.setIndex(idx)
  const m = new T.InstancedMesh(
    g,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    count,
  )
  m.material.forceSinglePass = true
  m.frustumCulled = false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return m
}

export function createCrowd(scene, city, walks = [], cast = [], floor = null) {
  const london = city === 'london'
  let seed = london ? 13203 : 109
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const choose = (a) => a[Math.floor(rand() * a.length)]
  const group = new T.Group()
  group.name = 'Street life'
  scene.add(group)
  const paint = new T.MeshLambertMaterial({ vertexColors: true })
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  paint.onBeforeCompile = depth.onBeforeCompile = rig
  const batches = [],
    people = []
  function batch(role, count, name = '') {
    const important = !!name
    const geo =
      role === 'distant' || role === 'dress'
        ? streetFigure(role === 'dress')
        : tailor(role, london, name, important)
    const mesh = new T.InstancedMesh(geo, paint, count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name = name || role
    mesh.frustumCulled = false
    mesh.castShadow = important
    mesh.receiveShadow = true
    mesh.customDepthMaterial = depth
    const attribs = geo.attributes
    for (const k of movingAttributes) {
      const dim = dyeAttributes.includes(k) ? 3 : 4
      geo.setAttribute(
        k,
        new T.InstancedBufferAttribute(new Float32Array(count * dim), dim).setUsage(T.DynamicDrawUsage),
      )
    }
    group.add(mesh)
    const b = { mesh, attribs }
    batches.push(b)
    return b
  }
  function person(b, role, name, x, y, z) {
    let colors = name && liveries[role]
    if (/conti/i.test(name)) colors = [0xa51e2b, 0xbd2734, 0x958070]
    if (/batten/i.test(name)) colors = [0x61302a, 0x977441, 0x8f7257]
    if (/whistler/i.test(name)) colors = [0x294948, 0xa2702e, 0x3b2c1d]
    if (/goddard/i.test(name)) colors = [0x282831, 0x473433, 0x968268]
    if (/servant/i.test(name)) colors = [0x8b4229, 0xda9b55, 0x6e4327]
    if (/pepys/i.test(name)) colors = [0x552548, 0xbc804d, 0x493121]
    if (/hooke/i.test(name)) colors = [0x175264, 0x995023, 0x5e301b]
    if (/creed/i.test(name)) colors = [0x205a54, 0xc7862b, 0x2d2020]
    if (/joaquim/i.test(name)) colors = [0x2758a1, 0xc88231, 0x975332]
    if (/bartolomeu/i.test(name)) colors = [0x251f29, 0x493039, 0x2c1614]
    if (/maria ana/i.test(name)) colors = [0x177973, 0xb57c20, 0x904a25]
    if (/tutor/i.test(name)) colors = [0x503121, 0x263338, 0x92806f]
    if (/boyle/i.test(name)) colors = [0x2a2a32, 0x725440, 0x825a39]
    if (/brouncker/i.test(name)) colors = [0x6a3043, 0xb59551, 0x674731]
    const [fabric, border, hue] = colors || [choose(dyes), choose(dyes), choose(wigs)]
    const shade = name
      ? role === 'sailor'
        ? 0xc87b52
        : role === 'woman' || role === 'queen'
          ? 0xf6bc92
          : 0xe69a68
      : choose(skins)
    const size = name
      ? /joaquim/i.test(name)
        ? 0.84
        : /hooke/i.test(name)
          ? 0.963
          : 1
      : 0.82 + 0.22 * rand()
    const scale = size * (name ? (/boyle|creed|joão/i.test(name) ? 1.34 : 1.275) : 1)
    const breadth = /pepys|batten|brouncker/i.test(name)
      ? 1.13
      : /hooke|boyle|joaquim/i.test(name)
        ? 0.92
        : 1
    const manner = /hooke|tutor|robert boyle/i.test(name)
      ? 1
      : /pepys|creed/i.test(name)
        ? 2
        : role === 'king' || role === 'queen'
          ? 3
          : role === 'priest' || role === 'woman'
            ? 4
            : 0
    const obj = {
      manner,
      b,
      role,
      name,
      x,
      y,
      z,
      scale,
      bulk: scale * (name ? breadth : 0.92 + 0.25 * rand()),
      phase: TAU * rand(),
      fear: 0,
      coat: tint(fabric),
      braid: tint(border),
      hairDye: tint(hue),
      complexion: tint(shade),
    }
    people.push(obj)
    return obj
  }
  const lanes = walks.filter(([x, z, ex, ez]) => hypot(ex - x, ez - z) > 2)
  const roles = ['woman', 'merchant', 'sailor', 'traveller', 'hawker', 'clerk']
  const per = min(21, Math.ceil((lanes.length * 2.65) / roles.length))
  if (per > 0) {
    const batchFor = roles.map((role) => batch(role, per))
    for (let j = 0; j < per; j++) {
      const offset = (rand() * roles.length) | 0
      for (let k = 0; k < roles.length; k++) {
        const n = j * roles.length + k
        const i = (k + offset) % roles.length
        const [x, z, ex, ez, y = 0] = lanes[n % lanes.length]
        const d = hypot(ex - x, ez - z)
        const npc = person(batchFor[i], roles[i], '', x, y, z)
        Object.assign(npc, {
          road: lanes[n % lanes.length][5],
          x0: x,
          z0: z,
          dx: (ex - x) / d,
          dz: (ez - z) / d,
          length: d,
          speed: 0.89 + rand() * 0.56,
          dist: ((rand() * 0.42 + 0.5 * Math.floor(n / lanes.length)) % 1) * d,
          dir: rand() > 0.5 ? -1 : 1,
          side: (rand() - 0.5) * 1.52,
          heading: 0,
        })
        npc.heading = atan2(npc.dir * npc.dx, npc.dir * npc.dz)
      }
    }
  }
  for (const a of cast) {
    if (a.role === 'nest') continue
    const role = a.role || 'merchant',
      name = a.person || a.name || role
    const x = a.center
    const offset = a.x - x,
      extra = abs(offset) > 2
    const shift = extra ? 3.02 : /leonor/i.test(name) ? 1.04 : /tutor/i.test(name) ? 1.27 : 1.56
    const who = person(
      batch(role, 1, name),
      role,
      name,
      x + Math.sign(offset) * shift,
      a.y || 0,
      a.z + (extra ? -0.086 : 0.06),
    )
    who.facing = -Math.sign(offset) * (extra ? 0.51 : 0.32)
  }
  const figures = [batch('distant', people.length), batch('dress', people.length)]
  const disks = shadowDisk(max(people.length, 1))
  group.add(disks)
  const model = new T.Object3D()
  let lastTime
  function update(t, bird, scare = 0) {
    const dt = lastTime === undefined ? 0 : min(0.08, max(0, t - lastTime))
    lastTime = t
    for (const { mesh } of batches) mesh.count = 0
    disks.count = 0
    for (const o of people) {
      const dx = bird.x - o.x,
        dz = bird.z - o.z,
        dy = bird.y - o.y - 1.62
      const r2 = dx * dx + dz * dz + dy * dy
      const kick = scare > 0 && r2 < 14 * 14 ? scare * (1 - r2 / 196) : 0
      const fleeing = !o.name && o.fear > 0.11
      if (kick > 0.18 && o.fear < 0.14 && !o.name) {
        o.dir = o.dx * dx + o.dz * dz > 0 ? -1 : 1
      }
      o.fear = max(kick, o.fear - dt * 0.76)
      const near = max(0, 1 - r2 / 88)
      let bob = 0,
        turn = 0,
        step = 0,
        left = 0,
        right = 0,
        lElbow = 0,
        rElbow = 0
      if (!o.name) {
        const dist = dt * o.speed * (1 + 2.75 * o.fear)
        o.dist += dist * o.dir
        if (o.dist < 0 || o.dist > o.length) {
          o.dir *= -1
          o.dist = o.dist < 0 ? -o.dist : 2 * o.length - o.dist
        }
        o.phase += (dist * 5.5) / (o.scale * (1 + 0.48 * o.fear))
        const lane = o.side + 0.13 * sin(o.phase * 0.23) + Math.sign(o.side) * 0.54 * o.fear
        o.x = o.x0 + o.dx * o.dist + o.dz * lane
        o.z = o.z0 + o.dz * o.dist - o.dx * lane
        if (o.road && floor) o.y = floor(o.x, o.z) + 0.05
        const target = atan2(o.dir * o.dx, o.dir * o.dz)
        const delta = target - o.heading
        o.heading += atan2(sin(delta), cos(delta)) * min(1, dt * 11)
        if (r2 > 218 * 218) continue
        turn = o.heading + 0.045 * cos(o.phase)
        const swing = sin(o.phase)
        const skirt = o.role === 'woman' || o.role === 'hawker'
        step = (skirt ? 0.176 : 0.322) * swing * (1 + o.fear * 0.55)
        bob = 0.001 + (0.014 + 0.043 * o.fear) * (1 - swing * swing)
        left = -step * 0.88 - 0.083 - o.fear * 0.52
        right = o.role === 'hawker' ? 0.015 : step * 0.86 - 0.073 - o.fear * 0.38
        lElbow = -0.077 - o.fear * 0.49
        rElbow = o.role === 'hawker' ? 0 : -0.068 - o.fear * 0.68
      } else {
        if (r2 > 112 * 112) continue
        const phase = t * 2.32 + o.phase
        const gesture = max(0, sin(phase * 0.64)) ** 2
        bob = 0.007 * sin(phase)
        turn = o.facing + 0.11 * sin(0.78 * phase) + 0.035 * sin(0.27 * phase)
        left = -0.034 - 0.08 * sin(phase) - o.fear * 0.44
        right = 0.024 - 0.21 * gesture - 0.44 * o.fear
        lElbow = o.role === 'scholar' ? -1.26 : -0.12 - 0.36 * max(0, cos(0.6 * phase))
        rElbow = -0.14 - 0.97 * gesture - 0.28 * near
        const reply = max(0, cos(0.76 * phase + o.phase)) ** 2
        if (o.manner === 1) {
          left = -0.15
          lElbow = -1.46 + 0.15 * sin(0.7 * phase)
          right = -0.24 - 0.38 * reply
          rElbow = -0.83 - 0.87 * gesture
        } else if (o.manner === 2) {
          left = -0.15 - 0.46 * reply
          lElbow = -0.51 - 0.91 * reply
          right = -0.37 - 0.49 * gesture
          rElbow = -1.15 - 0.46 * gesture
        } else if (o.manner === 3) {
          lElbow = -1.06 - 0.32 * gesture
          rElbow = -1.45 - 0.48 * reply
          right = -0.12 - 0.43 * reply
        } else if (o.manner === 4) {
          left = -0.41 - 0.31 * gesture
          lElbow = -1.02 - 0.54 * reply
          rElbow = -1.1 - 0.46 * gesture
          right = -0.18 - 0.64 * reply
        }
      }
      const gaze = (o.name ? 0.22 + 0.78 * near : near) * (fleeing ? 0.31 : 1)
      const yaw = atan2(dx, dz) - turn
      const focus = max(-0.83, min(0.83, atan2(sin(yaw), cos(yaw))))
      const glance = (o.name ? 0.32 : 0.135) * sin(1.18 * t + o.phase) + 0.054 * sin(4.17 * t)
      const aim = atan2(-dy, hypot(dx, dz))
      const { mesh, attribs } =
        r2 > (o.name ? 29 * 29 : 54 * 54)
          ? figures[+(o.role === 'woman' || o.role === 'hawker' || o.role === 'queen')]
          : o.b
      const i = mesh.count++
      const blink = 0.94 * max(0, cos(1.74 * t + o.phase)) ** 195
      const speech = max(0, sin(t * 1.7 + o.phase)) * (1 + 0.64 * cos(23 * t))
      const tilt = o.name ? 0.058 * sin(2.3 * t + o.phase) + 0.086 * sin(0.83 * t + o.phase) : 0
      attribs.manner.setXYZW(i, blink, speech, tilt, o.name ? 0.25 + 0.12 * cos(t * 2 + o.phase) : 0)
      attribs.gait.setXYZW(i, step, -step, left, right)
      attribs.look.setXYZW(
        i,
        glance * (1 - gaze) + focus * gaze,
        max(-0.71, min(0.36, aim)) * gaze +
          (o.name ? 0.074 : 0.033) * cos(3 * t + o.phase) +
          (o.manner === 1 ? 0.099 : 0),
        lElbow,
        rElbow,
      )
      for (const k of dyeAttributes) {
        const color = o[k]
        attribs[k].setXYZ(i, color.r, color.g, color.b)
      }
      model.scale.set(o.bulk, o.scale, o.bulk)
      model.position.set(o.x, o.y + bob, o.z)
      model.rotation.set(
        o.name ? 0.019 * sin(t * 2.1 + o.phase) + (o.manner === 1 ? 0.033 : 0) : 0.048 + 0.083 * o.fear,
        turn,
        o.name ? 0.022 * sin(0.84 * t + o.phase) : 0,
        'YXZ',
      )
      model.updateMatrix()
      mesh.setMatrixAt(i, model.matrix)
      model.rotation.set(0, turn, 0)
      model.position.y = o.y
      model.updateMatrix()
      disks.setMatrixAt(disks.count++, model.matrix)
    }
    for (const { mesh, attribs } of batches) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = true
      for (const k of movingAttributes) attribs[k].needsUpdate = true
    }
    disks.instanceMatrix.needsUpdate = true
  }
  update(0, new T.Vector3(), 0)
  return { update }
}

export { tailor, streetFigure, rig, shadowDisk }
