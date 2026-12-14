// Street connections adapted from Newcourt & Faithorne, 1658.
// https://ideal-homes.gre.ac.uk/southwark/assets/maps/borough/1658.html
// The central lanes are widened for flight. The open gardens beyond them
// condense the long stretch south to St George and the fork for Kent.
import { bounds, spatial } from './planning.js'
import { random } from './cases.js'

export const boroughRoads = [
  [
    'Borough High Street',
    11,
    [
      [-135, 185],
      [-139, 212],
      [-145, 231],
      [-153, 256],
      [-157, 277],
      [-158, 299],
      [-168, 333],
      [-193, 370],
    ],
  ],
  [
    'Tooley Street',
    7,
    [
      [-139, 212],
      [-106, 212],
      [-70, 217],
      [-37, 225],
      [-4, 235],
      [52, 239],
      [97, 242],
      [155, 234],
      [220, 240],
    ],
  ],
  [
    'Bankside',
    5,
    [
      [-280, 197],
      [-248, 194],
      [-210, 191],
      [-179, 192],
      [-144, 201],
      [-139, 212],
    ],
  ],
  [
    'Bermondsey Street',
    7,
    [
      [-6, 235],
      [19, 259],
      [36, 282],
      [69, 324],
      [86, 370],
    ],
  ],
  [
    'Kent Street',
    7,
    [
      [-168, 333],
      [-132, 335],
      [-90, 346],
      [-41, 370],
    ],
  ],
  [
    'St Thomas Street',
    5,
    [
      [-151, 251],
      [-116, 254],
      [-75, 251],
      [-52, 252],
    ],
  ],
  [
    'Clink Street',
    4.6,
    [
      [-257, 194],
      [-225, 212],
      [-196, 218],
      [-190, 233],
      [-171, 240],
      [-148, 239],
    ],
  ],
  [
    'Deadman’s Place',
    3.5,
    [
      [-227, 212],
      [-225, 251],
      [-217, 268],
      [-155, 273],
    ],
  ],
  [
    'Red Cross Street',
    3.6,
    [
      [-200, 218],
      [-199, 273],
      [-205, 315],
      [-213, 370],
    ],
  ],
  [
    'Winchester Wharf',
    4,
    [
      [-212, 185],
      [-219, 193],
      [-222, 212],
    ],
  ],
  [
    'Stoney Street',
    4,
    [
      [-196, 218],
      [-184, 204],
      [-180, 192],
    ],
  ],
  [
    'George Yard',
    4,
    [
      [-157, 302],
      [-103, 303],
    ],
  ],
  [
    'Pickleherring Stairs',
    4.8,
    [
      [64, 185],
      [64, 215],
      [55, 239],
    ],
  ],
  [
    'Horselydown',
    4,
    [
      [153, 186],
      [144, 212],
      [148, 235],
      [157, 278],
      [172, 289],
    ],
  ],
  [
    'Potters Fields',
    4,
    [
      [-39, 186],
      [-42, 206],
      [-37, 225],
    ],
  ],
  [
    'The tanners’ lane',
    2.8,
    [
      [-41, 227],
      [-39, 269],
      [-18, 287],
      [49, 298],
    ],
  ],
  [
    'The gardens',
    3,
    [
      [-190, 295],
      [-191, 336],
      [-179, 349],
    ],
  ],
  [
    'Horselydown Lane',
    4,
    [
      [100, 190],
      [110, 212],
      [110, 240],
      [125, 296],
      [152, 326],
    ],
  ],
  [
    'Shad Thames',
    3.7,
    [
      [71, 209],
      [112, 203],
      [158, 207],
      [214, 198],
      [240, 202],
    ],
  ],
  [
    'The river stairs',
    3.7,
    [
      [-70, 185],
      [-70, 217],
    ],
  ],
  [
    'Fish stalls',
    3,
    [
      [-11, 185],
      [-8, 208],
      [-15, 232],
    ],
  ],
  [
    'The tanyards',
    3,
    [
      [52, 239],
      [48, 283],
      [70, 306],
      [66, 322],
    ],
  ],
]

// The six people and their words are invented.
export const boroughStops = [
  {
    x: -70,
    y: 1,
    z: 189,
    name: 'Tooley Street wharf',
    person: 'Jane Barlow',
    trade: 'rope maker',
    line: 'Your foot is cleverer than mine. Hold this end of the line and I’ll show you how to twist three strands into one.',
  },
  {
    x: -212,
    y: 1,
    z: 189,
    name: 'Winchester Wharf',
    person: 'Kit Dale',
    trade: 'waterman',
    line: 'When I call “Oars!” from the stairs, the echo answers from the bridge. Yesterday it asked me for sixpence. Was that you?',
  },
  {
    x: -150,
    y: 1,
    z: 249,
    name: 'Borough Market',
    person: 'Nell Ames',
    trade: 'orange seller',
    line: 'I put a little orange peel on the coals. Half the street can smell it. I could sell the same orange all winter.',
  },
  {
    x: -127,
    y: 1,
    z: 303,
    name: 'The George Inn',
    person: 'Will Pace',
    trade: 'ostler',
    line: 'The grey mare knows the bells on every wagon from Kent. She lifts her head at the one that brings apples.',
  },
  {
    x: -84,
    y: 1,
    z: 265,
    name: 'St Thomas’s Hospital',
    person: 'Joan Finch',
    trade: 'herb seller',
    line: 'A sailor asked for a sprig of rosemary. He held it under his nose and stood quite still. Then he said, “My mother’s yard.”',
  },
  {
    x: 64,
    y: 1,
    z: 194,
    name: 'Pickleherring Stairs',
    person: 'Tom Pike',
    trade: 'potter',
    line: 'See the blue dashes on the edge of my dish? I count them as I paint. The one you pecked at has a hundred and one.',
  },
]

export const boroughWalks = [
  [
    [-268, 196],
    [-231, 193],
  ],
  [
    [-204, 191],
    [-182, 192],
  ],
  [
    [-176, 193],
    [-148, 200],
  ],
  [
    [-137, 218],
    [-147, 247],
  ],
  [
    [-152, 258],
    [-156, 280],
  ],
  [
    [-158, 283],
    [-158, 299],
  ],
  [
    [-161, 310],
    [-166, 331],
  ],
  [
    [-151, 302],
    [-130, 303],
  ],
  [
    [-124, 302],
    [-115, 302],
  ],
  [
    [-229, 213],
    [-226, 248],
  ],
  [
    [-221, 213],
    [-200, 217],
  ],
  [
    [-184, 235],
    [-171, 240],
  ],
  [
    [-146, 251],
    [-119, 254],
  ],
  [
    [-116, 254],
    [-75, 251],
  ],
  [
    [-131, 212],
    [-103, 212],
  ],
  [
    [-98, 213],
    [-70, 217],
  ],
  [
    [-67, 217],
    [-38, 225],
  ],
  [
    [-34, 226],
    [-9, 234],
  ],
  [
    [1, 236],
    [39, 238],
  ],
  [
    [56, 239],
    [91, 241],
  ],
  [
    [-70, 194],
    [-70, 214],
  ],
  [
    [-40, 188],
    [-42, 206],
  ],
  [
    [-11, 187],
    [-8, 207],
  ],
  [
    [64, 197],
    [64, 215],
  ],
  [
    [101, 190],
    [109, 211],
  ],
  [
    [155, 206],
    [203, 200],
  ],
  [
    [-4, 237],
    [16, 256],
  ],
  [
    [23, 266],
    [36, 282],
  ],
  [
    [41, 288],
    [63, 317],
  ],
  [
    [-147, 334],
    [-104, 342],
  ],
  [
    [82, 360],
    [70, 325],
  ],
  [
    [146, 215],
    [148, 233],
  ],
]

export function boroughPlan() {
  const rand = random(16580215)
  const lots = [],
    trees = [],
    greens = [],
    plots = [],
    taken = spatial()
  function reserve(x, z, w, d, angle = 0) {
    taken.add(bounds(x, z, w, d, angle))
  }
  // St Saviour, St Olave, Davies' Bear Garden, the Winchester precinct,
  // the wards of St Thomas and the George's wagon yard.
  for (const p of [
    [-167, 215, 48, 28],
    [-105, 198, 27, 18],
    [-251, 221, 33, 33],
    [-204, 202, 33, 16],
    [-85, 268, 49, 26],
    [-126, 302, 51, 33],
    [-151, 249, 26, 27],
    [-135, 200, 17, 30],
    [67, 204, 48, 34],
    [-165, 346, 22, 18],
  ])
    reserve(...p)
  for (const { x, z } of boroughStops) reserve(x, z + 2, 10, 9)
  const roads = []
  for (const [name, width, line] of boroughRoads) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [x1, z1] = line[i]
      const len = Math.hypot(x1 - x, z1 - z),
        a = Math.atan2(z1 - z, x1 - x)
      const road = bounds((x1 + x) / 2, (z1 + z) / 2, len + 0.6, width, a)
      roads.push({ ...road, name })
      taken.add(road)
    }
  }
  function allowed(b) {
    return b.x0 > -279 && b.x1 < 239 && b.z0 > 186 && b.z1 < 367 && !taken.detect(b, 0.16)
  }
  function add(b, tall, water = false) {
    if (!allowed(b)) return
    const n = tall ? Math.floor(rand() * 7) + 1 : Math.floor(rand() * 3)
    const h = (n === 0 ? 5 : n >= 7 ? 10 : 7.2) + rand() * 1.55
    lots.push({
      ...b,
      h,
      skin: n,
      gable: water || rand() < 0.71,
      rise: b.w * (0.25 + rand() * 0.24),
      water,
    })
    taken.add(b)
  }
  // Rows of narrow gables along the river leave open courts at the stairs.
  for (let x = -280; x < 237; ) {
    const w = 5.6 + rand() * 4.4,
      d = 8 + rand() * 4.7
    if (x < 155 || rand() < 0.46)
      add(bounds(x + w / 2, 189 + d / 2 + rand() * 1.18, w, d, Math.PI), true, true)
    x += w + 0.32
  }
  for (const b of roads) {
    const dense = b.x < 68 && b.z < 317
    for (const s of [1, -1]) {
      for (let t = -b.w / 2; t < b.w / 2; ) {
        const w = 4.9 + rand() * 3.75,
          d = 6.2 + rand() * 4.76,
          offset = s * (b.d / 2 + d / 2 + 0.34 + rand() * 0.36)
        const x = b.x + b.u * (t + w / 2) - b.v * offset,
          z = b.z + b.v * (t + w / 2) + b.u * offset
        if (dense || rand() < (z > 315 ? 0.43 : 0.64))
          add(bounds(x, z, w, d, b.angle + (s > 0 ? Math.PI : 0)), dense)
        t += w + 0.36
      }
    }
  }
  // Some longer rear tenements and work yards behind the first row.
  for (let i = 0; i < 375; i++) {
    const b = bounds(
      -277 + rand() * 468,
      190 + rand() * 128,
      6 + rand() * 4.2,
      7 + rand() * 5,
      (rand() - 0.5) * 0.53,
    )
    if ((b.x < -220 && b.z > 236) || (b.z > 270 && b.x > 0)) continue
    if ((b.z < 227 && b.x < 36) || rand() < 0.56) add(b, false)
  }
  // Long enclosed gardens against the marsh, strips and orchards farther east.
  for (let i = 0; i < 1300; i++) {
    const b = bounds(
      -279 + rand() * 510,
      235 + rand() * 125,
      9 + rand() * 19,
      9 + rand() * 18,
      (rand() - 0.5) * 0.31,
    )
    if (!allowed(b)) continue
    const rows = rand() < 0.45
    plots.push({ ...b, rows })
    taken.add(b)
    if (!rows) {
      for (let j = -b.w / 2 + 2; j < b.w / 2 - 1.7; j += 5.2) {
        for (let k = -b.d / 2 + 2; k < b.d / 2 - 1.6; k += 6.2) {
          if (rand() < 0.54) continue
          trees.push([b.x + b.u * j - b.v * k, b.z + b.v * j + b.u * k, 1.4 + rand() * 0.79])
        }
      }
    }
  }
  for (let i = 0; i < 470; i++) {
    const x = -278 + rand() * 513,
      z = 196 + rand() * 167
    const b = bounds(x, z, 3.9, 3.9)
    if (!allowed(b)) continue
    if (rand() < 0.4) trees.push([x, z, 1.13 + rand() * 1.75])
    else greens.push([x, z, 1.32 + rand() * 0.77])
    taken.add(b)
  }
  return { lots, trees, greens, plots, roads }
}
