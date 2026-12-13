// Original miniature portraits. The order follows the two courier rolls in cases.js.
// Headwear, hair, skin, face width, direction, whiskers and the cut of the collar.
const rolls = {
  lisbon: [
    ['cocked', '#382820', '#ce875c', 1.04, 1, 'twirl', 'lace'],
    ['kerchief', '#57301d', '#edac73', 0.96, -1, '', 'cape'],
    ['knot', '#30221f', '#ad6245', 0.88, 1, '', 'lace'],
    ['scarf', '#251d20', '#905137', 0.96, -1, 'point', 'band'],
    ['brim', '#9e8564', '#d5986a', 1.08, -1, 'full', 'tabs'],
    ['cap', '#322127', '#804935', 1.02, 1, '', 'cape'],
    ['curls', '#8e4121', '#f5bd89', 0.91, -1, '', 'tabs'],
    ['hood', '#744227', '#e9a16e', 1.03, -1, '', 'lace'],
  ],
  london: [
    ['hood', '#412926', '#efbd91', 0.91, 1, '', 'cape'],
    ['tall', '#875027', '#ebaa7b', 0.87, -1, '', 'tabs'],
    ['curls', '#ad5126', '#fac69a', 1.02, -1, '', 'lace'],
    ['flat', '#893c21', '#d78556', 1.07, 1, 'full', 'band'],
    ['brim', '#332323', '#ae684b', 0.98, -1, 'twirl', 'lace'],
    ['cap', '#7d4327', '#e4a36c', 1.06, 1, '', 'tabs'],
    ['knot', '#3d251e', '#c88159', 0.91, -1, '', 'cape'],
    ['scarf', '#b3a48c', '#d69365', 1.09, 1, 'point', 'band'],
  ],
}

const ink = '#302422',
  paper = '#fff2cb',
  brass = '#e9ad40',
  cream = '#f8e3b3'
const path = (d, fill = 'none', stroke = ink, w = 1.8) =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>'
const oval = (x, y, a, b, fill, stroke = 'none', w = 1) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  a +
  '" ry="' +
  b +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  w +
  '"/>'
const group = (transform, body) => '<g transform="' + transform + '">' + body + '</g>'
const repeat = (n, fn) => Array.from({ length: n }, (_, k) => fn(k)).join('')

function seal(bee) {
  const wax = '#b32116',
    light = '#ff7e50',
    dark = '#6e1516'
  const edge = path(
    'M-6-26Q2-30 11-25Q20-25 22-17Q29-12 26-3Q30 6 24 13Q21 25 9 24Q3 30-6 26Q-15 28-20 21Q-30 16-26 6Q-31-4-25-10Q-26-19-15-22Z',
    wax,
    dark,
    2.1,
  )
  const relief = bee
    ? path(
        'M-2-3C-8-17-22-13-14-4Q-10 1-3 1Q-17-2-14 6Q-10 10-3 4M2-3C8-17 22-13 14-4Q10 1 3 1Q17-2 14 6Q10 10 3 4',
        cream,
        dark,
        1.1,
      ) +
      path('M-3-9Q-7-17-10-15M3-9Q7-17 10-15M-4 3L-10 12M4 3L10 12', 'none', cream, 1.7) +
      oval(0, -9, 3.5, 3.8, cream, dark) +
      oval(0, -2, 5.2, 5, cream, dark) +
      path('M0 16Q-8 11-5 3L0 1L5 3Q8 11 0 16Z', cream, dark, 1.25) +
      path('M-5 6Q0 8 5 6M-4 11Q0 13 4 11', 'none', wax, 2.2)
    : path(
        'M-6 5Q-18 7-16-2Q-19-9-11-10Q-9-17-3-15Q1-20 6-15Q12-16 12-10Q19-8 16-3Q20 5 7 5L3 4L3 10L11 15H-11L-3 10V5Z',
        cream,
        dark,
        1.4,
      ) +
      path('M-2 11V1L-9-6M2 11V0L10-6M0-1V-11', 'none', wax, 1.8) +
      path('M-5-2L-11-1M6-3L10-2M0-7L4-10', 'none', wax, 1.2)
  return group(
    'translate(129 145)',
    edge +
      oval(0, 0, 21, 21, dark, light, 1.8) +
      oval(0, 0, 19, 19, wax, dark, 1.2) +
      path('M-22-9Q-17-22-5-23M9 23Q20 19 23 10', 'none', light, 1.5) +
      relief,
  )
}

function pin(moon) {
  const backing = oval(0, 0, 17, 17, '#32282b', '#f8c573', 1.4)
  return group(
    'translate(43 128)',
    backing +
      (moon
        ? path('M8-13A15 15 0 1 0 10 12A13 13 0 0 1 8-13Z', '#efac30', '#fff1a0', 1.6) +
          path('M-2-11Q-17 0-4 11', 'none', '#fff2a2', 1.7)
        : path('M0-15L4-5L15-4L7 3L9 14L0 8L-9 14L-7 3L-15-4L-4-5Z', '#faf9ed', '#cad4df', 1.4) +
          path(
            'M0 0L0-14L4-5ZM0 0L14-4L7 3ZM0 0L9 13L0 8ZM0 0L-9 13L-7 3ZM0 0L-14-4L-4-5Z',
            '#9aaec6',
            'none',
          )),
  )
}

function bonnet(style, hair, accent) {
  const light = '#f6d7a0',
    shade = '#493225'
  switch (style) {
    case 'brim':
    case 'tall':
      return (
        path(
          'M22 47Q15 38 48 38L53 ' +
            (style === 'tall' ? '14L95 17' : '26Q71 11 98 23') +
            'L107 36Q151 26 127 44Q84 63 22 47Z',
          '#2a2b30',
        ) +
        path('M48 31Q77 38 103 29L106 36Q75 46 47 39Z', accent) +
        path('M26 44Q58 54 129 36', 'none', '#d2a669', 1.6) +
        path('M88 33L92 26L100 26L103 35L94 39Z', brass) +
        (style === 'brim' ? path('M93 31Q99 5 126 22L116 23L119 29L110 26Q99 22 93 31Z', light) : '')
      )
    case 'cocked':
      return (
        path('M41 38Q72 5 104 30L107 45Z', '#392c27') +
        path('M16 39Q51 40 80 22Q100 37 133 32L108 53Q67 49 41 55Z', '#222a2f') +
        path('M25 42Q48 45 79 28Q106 42 125 36', 'none', brass, 3) +
        oval(100, 42, 7, 7, accent, light, 2) +
        oval(100, 42, 3, 3, brass)
      )
    case 'hood':
      return (
        path(
          'M28 114Q10 80 44 27Q73-4 108 28Q132 55 122 113L99 94Q112 68 99 47L71 32Q36 46 46 85L53 98Z',
          '#272933',
        ) +
        path('M42 81Q32 46 70 31Q107 41 107 80', 'none', light, 4) +
        path('M30 101Q20 69 45 32M114 99Q129 58 102 34', 'none', '#a89165', 2)
      )
    case 'kerchief':
      return (
        path('M36 77Q17 47 42 28Q76 3 111 33Q136 57 109 86L102 52Q97 37 77 40Q39 43 36 77Z', '#c68328') +
        path('M37 56Q62 14 112 44M36 49Q62 15 104 36', 'none', light, 2) +
        path('M87 29Q104 12 110 26L109 33Q130 24 129 40Q109 47 87 29Z', accent)
      )
    case 'cap':
      return (
        path(
          'M34 68Q22 62 30 45Q23 25 48 24Q59 9 76 20Q99 10 106 26Q133 27 120 55Q131 70 109 84Q108 48 96 46L69 36L45 47L39 84Z',
          paper,
        ) +
        path(
          'M33 63Q24 50 41 41Q50 26 65 30Q84 24 93 34Q113 32 114 55M40 65Q44 52 55 48',
          'none',
          '#a57845',
          2,
        )
      )
    case 'scarf':
      return (
        path('M38 53Q28 37 54 22Q94 7 114 42L111 56Q70 37 38 53Z', accent) +
        path('M39 47Q69 31 114 49', 'none', light, 2.5) +
        path('M108 47Q122 32 127 51L117 59Q135 69 124 91L109 67Z', accent)
      )
    case 'flat':
      return (
        path('M27 53Q14 38 32 31Q71 9 116 32Q146 50 105 50L54 54Z', '#7a3823') +
        path('M24 47Q64 37 112 42L107 49Q48 52 24 47Z', shade) +
        path('M40 35Q74 23 111 34', 'none', '#d89853', 1.7)
      )
    case 'knot':
      return (
        oval(80, 24, 23, 14, hair, ink, 2) +
        path('M47 39Q69 19 105 34', 'none', accent, 7) +
        repeat(8, (k) => oval(49 + k * 7, 36 - 7 * Math.sin(k * 0.48), 2.8, 2.8, paper, shade, 0.8))
      )
    default:
      return repeat(
        6,
        (k) =>
          oval(44 + k * 12, 39 - 11 * Math.sin(k * 0.63), 11, 11 + (k % 2) * 4, hair, ink, 1.3) +
          path(
            'M' + (39 + k * 12) + ' ' + (39 - 11 * Math.sin(k * 0.63)) + 'q3-9 10-5',
            'none',
            '#efaa687d',
            2,
          ),
      )
  }
}

function head(data, i) {
  const [hat, hair, skin, w, f, beard, collar] = data
  const dark = beard || hat === 'tall' || hat === 'cocked' || (hat === 'curls' && i === 6)
  const accent = hat === 'scarf' ? '#992625' : i % 2 ? '#ad3c30' : '#226581'
  const a = dark ? 3 : 0,
    m = i % 3
  const locks =
    path('M36 96Q25 89 32 74Q24 48 43 34Q82 9 106 32Q122 43 117 67Q134 88 112 101Q89 117 36 96Z', hair) +
    repeat(
      4,
      (k) =>
        oval(37 - k, 57 + k * 12, 10, 12, hair, ink, 1) +
        oval(107 + k * 2, 53 + k * 13, 10, 12, hair, ink, 1),
    )
  const face =
    path('M44 53Q49 30 76 33Q102 30 105 58L100 79Q94 99 73 104Q57 103 48 87Q41 73 44 53Z', skin) +
    path('M102 48Q113 56 104 72L99 77Q98 96 76 103L90 83L95 53Z', '#633a2b58', 'none') +
    path('M101 62Q113 55 110 69Q109 78 101 78', 'none', ink, 1.5) +
    path(
      'M45 60Q21 49 30 80Q37 98 27 101Q48 106 49 89L44 71Q57 65 54 42L75 35Q91 59 109 56L112 38L80 26Q46 25 45 60Z',
      hair,
    )
  const features =
    repeat(2, (k) => {
      const x = k === 0 ? 57 : 85
      return group(
        'translate(' + x + ' ' + (64 + (k ? m - 1 : 0)) + ')',
        oval(-1, 10, 7, 3.8, '#b3362644') +
          path('M-8 0Q0-5 7 0Q0 6-8 0Z', '#fff1d5', ink, 1.2) +
          oval(-2, 0, 3.1, 3.6, ink) +
          oval(-3, -1, 1, 1, paper) +
          path('M-9-7Q-2-' + (10 + m) + ' 8-' + (6 + k * m), 'none', hair, 3) +
          path('M-7 6L-2 7M2 6L5 5', 'none', '#78442f', 0.85),
      )
    }) +
    path('M69 63L64 76Q68 80 74 77', 'none', '#71351f', 1.9) +
    path('M67 65L64 72', 'none', '#fff2cc9d', 2.6) +
    path(
      'M59 86Q69 ' + (89 + a - m * 2) + ' 80 ' + (85 + m) + 'Q68 95 59 86Z',
      '#9b412f',
      '#58271e',
      1.4,
    ) +
    repeat(4, (k) => path('M' + (91 + k * 2) + ' 74l-4 7', 'none', '#5333248c', 1)) +
    (!dark ? oval(104, 81, 3.3, 5, paper, ink, 1.3) : '')
  let facial = ''
  if (beard === 'point' || beard === 'full')
    facial = path(
      beard === 'full'
        ? 'M44 72Q54 98 68 93Q89 94 99 71L111 84Q105 108 73 115Q39 109 44 72Z'
        : 'M56 93L69 94L81 92Q78 112 67 114Q62 108 56 93Z',
      hair,
    )
  if (beard)
    facial += path(
      'M69 81Q64 77 54 83L46 81Q53 91 67 85Q81 90 93 78Q86 83 81 81Q76 78 69 81Z',
      hair,
      ink,
      1.1,
    )
  return group(
    'translate(76 70) scale(' + f * w + ' 1) translate(-76 -70)',
    locks + face + features + facial + bonnet(hat, hair, accent),
  )
}

function sealBadge(city, id) {
  const data = rolls[city][id],
    collar = data[6],
    coat = id & 1 ? '#185ba0' : '#bb2d20'
  let svg =
    oval(76, 85, 74, 83, '#fff0c6', ink, 2) +
    oval(76, 85, 71, 80, brass, ink, 1.7) +
    oval(76, 85, 66, 75, cream, ink, 1.6)
  svg += repeat(68, (k) => {
    const a = (k * Math.PI) / 34
    return oval(76 + 68.3 * Math.cos(a), 85 + 77.4 * Math.sin(a), 0.94, 1.15, '#74412a')
  })
  svg += repeat(22, (k) => {
    const y = k * 5 + 19,
      u = Math.sqrt(1 - ((y - 85) / 74) ** 2) * 64
    return path('M' + (76 - u) + ' ' + y + 'h' + 2 * u, 'none', '#875b365c', 0.93)
  })
  svg += path('M18 120Q23 106 60 98L93 97Q119 101 134 120Q116 162 73 160Q36 158 18 120Z', coat, ink, 2.1)
  svg += path(
    'M58 99L73 151L94 99L105 114L93 115L97 123L73 157L52 122L57 116L44 112Z',
    '#2c1b2452',
    '#fcc360',
    1.7,
  )
  svg += repeat(4, (k) => oval(77, 127 + 8 * k, 2.3, 2.3, brass, ink, 1))
  svg += path('M57 92L92 91L96 107L72 129L54 105Z', data[2])
  svg += path(
    {
      lace: 'M43 97Q62 111 74 103Q88 108 103 96L97 121Q88 126 87 119Q84 127 77 124L73 110L70 125Q62 126 61 120Q54 125 50 118Z',
      cape: 'M48 89L72 107L100 91L110 108L91 121L75 110L64 124L39 106Z',
      tabs: 'M54 96L74 103L95 95L104 116L80 123L74 107L67 124L45 114Z',
      band: 'M48 96Q67 108 96 95L99 107L81 112L94 130L78 121L66 133L70 113L49 108Z',
    }[collar],
    paper,
  )
  svg += head(data, id)
  return svg + pin(id & 2) + seal(id & 4)
}

export function cameo(city, id) {
  return (
    '<svg class="cameo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 176" role="presentation" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' +
    sealBadge(city, id) +
    '</svg>'
  )
}
