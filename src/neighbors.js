import * as T from 'three'
import { random } from './cases.js'
import { rig, tailor, streetFigure, shadowDisk } from './crowd.js'
import { stands } from './stands.js'

// These are fictional neighbours. Their names, speech and clothes are stable
// when the same stretch of country streams back into view.
const names = {
  london: {
    women:
      'Rose Nan Alice Nell Bess Mary Hester Bridget Jane Faith Anne Margery Judith Joan Ruth Martha'.split(
        ' ',
      ),
    men: 'Simon Jack Hugh Matthew John Walter Edward Will Seth George Edmund Abel Daniel Robin Ralph Giles'.split(
      ' ',
    ),
    family:
      'Rooke Sharp Wells Marsh Ford Dyer Dale Field March Lowe Pratt Finch Hale Wood Frost Barrow Green Ward Birch Reed Sparrow Mott Parry Nash'.split(
        ' ',
      ),
  },
  lisbon: {
    women:
      'Joana Rosa Antónia Leonor Maria Ana Isabel Madalena Catarina Inês Teresa Mariana Francisca Luzia Beatriz Clara'.split(
        ' ',
      ),
    men: 'Diogo João Manuel António Luís Tomé Álvaro Simão André Pedro Bento Henrique Gaspar Gabriel Francisco José'.split(
      ' ',
    ),
    family:
      'Costa Pinto Pires Ribeiro Martins Pereira Faria Gomes Mendes Ferreira Santos Lopes Silva Teixeira Vieira Coelho Leal Rosa Sousa Dias Correia Melo Duarte Cardoso'.split(
        ' ',
      ),
  },
}
const women = new Set([...names.lisbon.women, ...names.london.women])
const visits = {
  london: {
    mill: [
      'miller|sack mender|corn dealer',
      'A white parrot flew in while I was grinding [rye|oats|barley]. Then it shook itself. Was that you?',
      'I can tell [the baker|the carter|my sister] by the sound of those boots. You’ll have to knock.',
      'The wind has [turned my cap inside out|taken the washing|lifted a tile off the shed]. A fine day for flour.',
      'Don’t say “Whoa” when the cart comes. Last time we had to [carry the sacks in ourselves|send for a carrot|unload it in the lane].',
      'There’s a little [grey|white|brown] mouse that comes for the sweepings. We weigh her every Friday.',
    ],
    orchard: [
      'apple seller|grafter|fruit grower',
      'The last [pear|apple] in the loft has a bite out of it. [Too wide for a mouse.|I thought I’d locked the door.|I’ve been blamed.]',
      'My father grafted [two|four|six] kinds of apple on one tree. In winter even he can’t tell which branch is which.',
      'You’d think the [thrushes|blackbirds|starlings] would leave some of the windfalls for cider.',
      'I pruned that crooked tree so well [my aunt|the gardener|our parson] walked straight by the gate.',
      'You can have a [baked apple|slice of pear|bit of quince paste] if you say “Good morning” in the gardener’s voice.',
    ],
    inn: [
      'innkeeper|tapster|host',
      'A man paid for his bed with [a map of Hull|a singing lesson|a recipe for ink]. [My mother|The cook|My brother] reckons we owe him change.',
      'Someone taught our [magpie|starling|jackdaw] to call for another round. Nobody ever pays for it.',
      'The [dairyman|baker|carrier] says a crown went down with that ship. My question is how to get the pepper dry.',
      'We’ve a bed for everyone except the [fiddler|piper|drummer]. He keeps finding people who want to dance.',
      'If you hear [snoring|whistling|singing] in the loft, it’s the ostler. The guests are still at supper.',
    ],
    chapel: [
      'bell ringer|sexton|candle maker',
      'One [rook|dove|crow] stays on the tower when I ring. I think the poor thing’s deaf.',
      'I asked [the clerk|my brother|the vicar] to sing a little softer. He went up an octave.',
      'The choir could use [another treble|a voice like yours|someone who knows the tune]. We pay in bread.',
      'A [mason|traveller|shepherd] carved his initials in the pew. The next fellow added a heart.',
      'The wind’s got into the [organ|loft|bell tower] again. Listen for the low note.',
    ],
    farm: [
      'smallholder|dairy keeper|farmhand',
      'I sent the lad to fetch [a pail|a shovel|my other boot]. He came back with a lamb.',
      'Keep off the [gatepost|barn door|cart]. The rooster takes a very dim view of rivals.',
      'The [red|white|spotted] cow knows how to lift the latch. We could do with a parrot to warn us.',
      'Our scarecrow wears [my best hat|the parson’s old coat|a lace collar]. The crows come from miles to see it.',
      'The fox has had [two hens|a goose|three ducks] this week. You’re the first bird I’ve seen come back.',
    ],
  },
  lisbon: {
    mill: [
      'miller|grain seller|sack mender',
      'They say the priest can make paper fly. So can I. Look where the wind took [my bill|the flour tally|my marriage lines].',
      'When the sails stop we [play cards|eat figs|have a nap]. I like a calm afternoon.',
      'I mended a sail with [an old shirt|a strip of sailcloth|a piece of my apron]. Look for the blue patch.',
      'You could ride a sail all the way round. [My nephew tried.|A swallow showed me how.|Mind you let go at the top.]',
      'You’ve caught me measuring flour with [a bowl|a cup|a ladle]. The cat’s asleep in the scales.',
    ],
    orchard: [
      'fruit seller|grafter|gardener',
      'If you want the sweetest [figs|grapes|plums], go where the wasps go.',
      'I wrap the [figs|peaches|pears] in vine leaves. Half of Lisbon thinks I sell little green parcels.',
      'They’ve ordered [two baskets|a whole cart|three baskets] of lemons for the palace. What a lot of lemonade.',
      'In this heat even the [lizards|doves|goats] wait for the shade to move before they do.',
      'The best [fig|pear|peach] on the tree is always the one the birds have tried first.',
    ],
    inn: [
      'innkeeper|host|cook',
      'The last sailor brought me [a piece of coral|a glass bead|a little brass bell] from Brazil. Did you come on his ship?',
      'Somebody put [a lemon pip|a cherry stone|a pin] under one leg of the table. Now it wobbles to the music.',
      'The [ferryman|post boy|cook] wants to know if that priest can make the wine go uphill.',
      'I’ve [a brazier of sardines|a loaf of bread|a bowl of olives] and twelve hungry mouths. Thirteen now.',
      'There’s a [parrot|canary|finch] in the yard that sings for its supper. You two ought to form a choir.',
    ],
    chapel: [
      'bell ringer|sacristan|wax seller',
      'The candle’s gone soft in the heat. It’s bowing to [the saint|the choir|the organist].',
      'A [swallow|swift|sparrow] has built a nest above the door. Every wedding begins with a little song.',
      'The blue tiles came by [donkey|cart|boat]. I fitted the pieces of one broken angel back together myself.',
      'If you ring the little bell twice, [my father|the priest|the choir] will come looking for me.',
      'I was told the priest’s invention could carry [books|people|a chest of gold]. How about our organ?',
    ],
    farm: [
      'smallholder|goatherd|farmhand',
      'We tied a bell to [the oldest goat|the white goat|our red cow]. Now the whole herd comes when the chapel rings.',
      'Do you see the [river|palace|castle] from up there? I used to, before the tree grew so tall.',
      'We were spreading [figs|grapes|almonds] to dry when your shadow passed over. I thought we’d finally have rain.',
      'I lent the [priest|gardener|miller] a donkey to go to town. The donkey’s been back twice.',
      'I can cross the yard without stepping in the sun if [the mule|the cart|my brother] stands just there.',
    ],
  },
}

// A place can be keyed by either a numeric tile seed or a named stop.
function hash(key) {
  let h = 2166136261
  const text = String(key)
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}
export function local(city, seed, kind) {
  const r = random(hash(city + ' ' + seed + ' ' + kind))
  const pick = (list) => list[Math.floor(r() * list.length)]
  const book = names[city]
  const person = pick(r() < 0.5 ? book.women : book.men) + ' ' + pick(book.family)
  const [trades, ...stories] = visits[city][kind] || visits[city].farm
  const trade = pick(trades.split('|'))
  const line = pick(stories).replace(/\[([^\]]+)\]/g, (_, options) => pick(options.split('|')))
  return { person, trade, line }
}

const { min, max, hypot, atan2, sin, cos, PI } = Math
const TAU = PI * 2
const capacity = 32
const hues = {
  london: [0x8b3545, 0x534b72, 0x415947, 0xa26d2f, 0x267075, 0x432d31, 0x2e5072, 0x963b26],
  lisbon: [0x27618c, 0x27565a, 0xb4462c, 0x3b7c77, 0xb18138, 0x962b44, 0x415a79, 0x63753a],
}
const trim = [0xe9bf67, 0xdead5e, 0xd3a78c, 0xcba96b, 0xd5884f]
const hair = [0x312425, 0x432828, 0x906450, 0x856250, 0x38262b, 0x6d4f42, 0x8e8672]
const skin = [0xefad79, 0xad6d4e, 0x8e513b, 0xcb8056, 0xe6a16c, 0x73432f, 0xe69b6a, 0xe9b48f]
const palette = new Map()
const dyes = ['coat', 'braid', 'hairDye', 'complexion']
const attributes = [...dyes, 'gait', 'look', 'manner']
const turn = (a, b) => atan2(sin(b - a), cos(b - a))
function dress(city, key, contact) {
  const r = random(hash(key))
  const choose = (colors) => {
    const c = colors[Math.floor(r() * colors.length)]
    if (!palette.has(c)) palette.set(c, new T.Color(c))
    return palette.get(c)
  }
  const size = contact ? 1.06 + 0.09 * r() : 0.87 + 0.2 * r()
  return {
    contact: !!contact,
    skirt: contact ? women.has(contact.person.split(' ')[0]) : r() < 0.48,
    coat: choose(hues[city]),
    braid: choose(contact ? trim : hues[city]),
    hairDye: choose(hair),
    complexion: choose(skin),
    size,
    width: size * (0.93 + 0.21 * r()),
    speed: 0.85 + 0.62 * r(),
    phase: r() * TAU,
    stride: r() * TAU,
    pause: 0,
    fear: 0,
    yaw: 0,
    lane: (r() > 0.5 ? 1 : -1) * (0.35 + r() * 0.45),
    pace: r(),
    dir: r() > 0.5 ? 1 : -1,
  }
}

// Share the city's joint and cloth shader. Only the nearest host gets a close
// model. Two more silhouettes at each smaller scale, shadows and the stalls
// bring the maximum to seven draws.
export function neighbors(scene, city, ground) {
  const group = new T.Group()
  group.name = 'Neighbours'
  scene.add(group)
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  const perches = stands(scene)
  material.onBeforeCompile = (shader) => {
    rig(shader)
    // A little light reflected from the street reaches faces under the eaves.
    shader.uniforms.evening = scene.userData.evening ?? { value: 0 }
    shader.fragmentShader =
      'uniform float evening;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight+=diffuseColor.rgb*mix(.165,.038,evening);\n#include <opaque_fragment>',
      )
  }
  const batches = []
  const shadows = shadowDisk(capacity)
  shadows.count = 0
  group.add(shadows)
  const model = new T.Object3D()
  const order = []
  function batch(level, skirt) {
    const key = level * 2 + Number(skirt)
    if (batches[key]) return batches[key]
    const role = skirt ? (level === 2 ? 'woman' : 'hawker') : level === 2 ? 'traveller' : 'merchant'
    const geo = level === 0 ? streetFigure(skirt) : tailor(role, city === 'london', '', level === 2)
    for (const name of attributes) {
      const n = dyes.includes(name) ? 3 : 4
      geo.setAttribute(
        name,
        new T.InstancedBufferAttribute(new Float32Array(capacity * n), n).setUsage(T.DynamicDrawUsage),
      )
    }
    const mesh = new T.InstancedMesh(geo, material, capacity)
    mesh.name = level === 0 ? 'Distant walkers' : level === 2 ? 'Host' : role
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    group.add(mesh)
    batches[key] = mesh
    return mesh
  }

  let people = new Map(),
    next = 0,
    last,
    x0 = Infinity,
    z0 = Infinity
  let paths = 0,
    hosts = 0
  // Select the closest roads, including long roads with both ends out of sight.
  // Retain the same clothes, face, heading and step between selections.
  function refresh(t, p, stops, walks) {
    const near = new Map()
    const consider = []
    for (const stop of stops) {
      const dx = stop.x - p.x,
        dz = stop.z - p.z,
        d2 = dx * dx + dz * dz
      if (d2 > 144 * 144) continue
      consider.push({ stop, d2 })
    }
    consider.sort((a, b) => a.d2 - b.d2)
    if (consider.length > capacity) consider.length = capacity
    perches.update(consider)
    for (const { stop } of consider) {
      const key = 'host/' + stop.x + '/' + stop.z + '/' + stop.person
      const o = people.get(key) || dress(city, key + '/' + stop.seed, stop)
      o.x = stop.x
      o.y = stop.y
      o.z = stop.z
      near.set(key, o)
    }
    consider.length = 0
    for (const [[x, z], [ex, ez]] of walks) {
      const u = ex - x,
        v = ez - z,
        span = u * u + v * v
      if (span < 4) continue
      const ratio = min(1, max(0, ((p.x - x) * u + (p.z - z) * v) / span))
      const dx = x + u * ratio - p.x,
        dz = z + v * ratio - p.z,
        d2 = dx * dx + dz * dz
      if (d2 > 121 * 121) continue
      consider.push({ x, z, ex, ez, d2, length: Math.sqrt(span) })
    }
    consider.sort((a, b) => a.d2 - b.d2)
    for (const { x, z, ex, ez, length } of consider) {
      if (near.size === capacity) break
      const n = length > 34 ? 3 : length > 15 ? 2 : 1
      // Leave room for the macaw to perch beside the host. A lane across
      // their meeting place bows behind them, keeping both faces visible.
      let bend
      const dx = (ex - x) / length,
        dz = (ez - z) / length
      for (const stop of stops) {
        const u = stop.x - x,
          v = stop.z - z
        const along = u * dx + v * dz
        if (along < -2 || along > length + 2) continue
        const side = u * dz - v * dx
        if (Math.abs(side) > 1.65) continue
        const edge = Math.abs(dx) > 0.75 ? Math.sign(dx) * 1.25 : side > 0 ? -2 : 2
        bend = { along, offset: side + edge }
        break
      }
      for (let j = 0; j < n && near.size < capacity; j++) {
        const key = x + '/' + z + '/' + ex + '/' + ez + '/' + j
        let o = people.get(key)
        if (!o) {
          o = dress(city, key)
          o.x0 = x
          o.z0 = z
          o.dx = dx
          o.dz = dz
          o.length = length
          o.distance = ((j + o.pace) * length) / n
          o.yaw = atan2(o.dir * o.dx, o.dir * o.dz)
        }
        o.bend = bend
        if (o.x === undefined) locate(o)
        near.set(key, o)
      }
    }
    people = near
    order.length = 0
    for (const o of people.values()) order.push(o)
    x0 = p.x
    z0 = p.z
    paths = walks.length
    hosts = stops.length
    next = t + 0.23
  }
  function locate(o) {
    let offset = o.lane + 0.08 * cos(o.stride * 0.5)
    if (o.bend) {
      const f = min(1, max(0, (7 - Math.abs(o.bend.along - o.distance)) / 4))
      offset += (o.bend.offset + 0.35 * o.lane - offset) * f * f * (3 - 2 * f)
    }
    o.x = o.x0 + o.distance * o.dx + offset * o.dz
    o.z = o.z0 + o.distance * o.dz - offset * o.dx
    o.y = ground(o.x, o.z) + 0.04
  }
  function update(t, pos, blast = 0, stops = [], walks = []) {
    if (
      t >= next ||
      Math.abs(x0 - pos.x) + Math.abs(z0 - pos.z) > 9 ||
      paths !== walks.length ||
      hosts !== stops.length
    ) {
      refresh(t, pos, stops, walks)
    }
    const dt = last === undefined ? 0 : min(0.1, max(0, t - last))
    last = t
    for (const mesh of group.children) mesh.count = 0
    let detailed = 0,
      fine = 0
    for (const o of order)
      o.d2 = (pos.x - o.x) ** 2 + (pos.z - o.z) ** 2 + (pos.y - o.y - 1.64 * o.size) ** 2
    order.sort((a, b) => a.d2 - b.d2)
    for (const o of order) {
      const dx = pos.x - o.x,
        dz = pos.z - o.z,
        dy = pos.y - o.y - 1.64 * o.size
      const d2 = o.d2
      const fear = blast > 0 ? max(0, 1 - d2 / 225) * blast : 0
      const near = max(0, 1 - d2 / 196)
      const startled = fear > 0.18 && o.fear < 0.1
      o.fear = max(fear, o.fear - dt * 0.71)
      const phase = t * 2.29 + o.phase
      let step = 0,
        bob = 0.005 * sin(phase),
        hello = 0
      if (o.contact) {
        hello = max(0, sin(phase * 0.88)) ** 2 * (0.34 + 0.66 * near)
        o.yaw = 0.079 * cos(phase * 0.5) + 0.29 * near * max(-0.94, min(0.94, atan2(dx, dz)))
      } else {
        if (startled) {
          o.dir = o.dx * dx + o.dz * dz > 0 ? -1 : 1
          o.pause = 0
        }
        // People stop to turn at the ends of a lane. A cry makes them
        // break off, turn away from the bird and hurry down the same lane.
        o.pause = max(0, o.pause - dt)
        const delta = o.pause ? 0 : dt * o.speed * (1 + 2.8 * o.fear)
        o.distance += delta * o.dir
        if (o.distance < 0 || o.distance > o.length) {
          o.distance = max(0, min(o.length, o.distance))
          o.dir *= -1
          o.pause = o.fear > 0.1 ? 0.06 : 0.42 + 0.36 * o.pace
        }
        o.yaw += turn(o.yaw, atan2(o.dir * o.dx, o.dir * o.dz)) * min(1, dt * 9.7)
        o.stride += (delta * 5.45) / (o.size * (1 + 0.46 * o.fear))
        step = sin(o.stride) * (o.skirt ? 0.17 : 0.308) * (1 + 0.56 * o.fear) * (o.pause ? 0.11 : 1)
        bob = 0.007 + 0.021 * Math.abs(cos(o.stride)) * (1 + o.fear)
        locate(o)
      }
      if (d2 > 128 * 128) continue
      let level = 0
      if (o.contact && d2 < 14 * 14 && fine < 1) {
        level = 2
        fine++
      } else if (d2 < 38 * 38 && detailed < 6) {
        level = 1
        detailed++
      }
      const mesh = batch(level, o.skirt),
        a = mesh.geometry.attributes,
        i = mesh.count++
      for (const name of dyes) {
        const col = o[name]
        a[name].setXYZ(i, col.r, col.g, col.b)
      }
      const focus = near * (1 - o.fear * 0.73)
      const look = max(-0.84, min(0.84, turn(o.yaw, atan2(dx, dz))))
      const wave = 0.26 * hello * sin(phase * 5)
      const basket = o.skirt && level === 1
      a.gait.setXYZW(
        i,
        step,
        -step,
        -0.06 - step * 0.87 - 0.49 * o.fear,
        basket ? 0 : step * 0.86 - 0.84 * hello - 0.53 * o.fear,
      )
      a.look.setXYZW(
        i,
        0.17 * sin(phase) * (1 - focus) + look * focus,
        max(-0.78, min(0.4, atan2(-dy, hypot(dx, dz)))) * focus + 0.05 * cos(phase * 1.16),
        -0.1 - 0.39 * o.fear - 0.22 * hello,
        basket ? 0 : -0.08 - 1.22 * hello - 0.5 * o.fear + wave,
      )
      a.manner.setXYZW(
        i,
        0.92 * max(0, cos(t * 1.67 + o.phase)) ** 130,
        max(0, sin(phase * 7)) * focus,
        0.058 * sin(phase),
        0.11 + 0.38 * hello + wave,
      )
      model.position.set(o.x, o.y + bob, o.z)
      model.scale.set(o.width, o.size, o.width)
      model.rotation.set(o.contact ? -0.14 * o.fear : 0.04 + 0.091 * o.fear, o.yaw, -0.04 * hello, 'YXZ')
      model.updateMatrix()
      mesh.setMatrixAt(i, model.matrix)
      if (d2 < 58 * 58) {
        model.rotation.set(0, o.yaw, 0)
        model.position.y = o.y
        model.updateMatrix()
        shadows.setMatrixAt(shadows.count++, model.matrix)
      }
    }
    for (const mesh of group.children) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh !== shadows)
        for (const name of attributes) mesh.geometry.attributes[name].needsUpdate = true
    }
  }
  function dispose() {
    scene.remove(group)
    perches.dispose()
    for (const mesh of group.children) {
      mesh.dispose()
      mesh.geometry.dispose()
    }
    material.dispose()
    shadows.material.dispose()
    people.clear()
    order.length = 0
  }
  return { update, dispose }
}
