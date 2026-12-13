import { plans, terrain } from './planning.js'
export { terrain } from './planning.js'
import { lisbon } from './lisbon.js'
import { london } from './london.js'
import { plots } from './plots.js'

function withPlan(record, plan) {
  const refs = plan.sources.map((_, i) => record.sources.length + i)
  return {
    ...record,
    sources: [...record.sources, ...plan.sources.map(([title, url]) => ({ title, url }))],
    entries: [
      ...record.entries,
      {
        title: plan === plans.lisbon ? 'Before the earthquake' : 'Before the Great Fire',
        place: 'The street plan',
        body: plan.note,
        refs,
      },
    ],
  }
}
export const chronicles = {
  lisbon: withPlan(lisbon, plans.lisbon),
  london: withPlan(london, plans.london),
}
export const winCount = 14
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export function random(seed) {
  let x = seed | 0
  return () => {
    x = (x + 0x6d2b79f5) | 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const stations = {
  lisbon: [
    ['Casa da Índia', 'Bartolomeu Lourenço', 'priest', 0, 'Globe'],
    ['The royal gallery', 'João V', 'king', 2, 'Throne'],
    ['House of Fontes', 'Joaquim Francisco', 'noble', 9, 'Study'],
    ['The print shop', 'Leonor, a compositor', 'woman', 1, 'Press'],
    ['Ribeira das Naus', 'Manuel, a shipwright', 'sailor', 10, 'Wharf'],
    ['Royal chancery', 'Simão, a clerk', 'clerk', 5, 'Desk'],
    ['The belfry', 'Your nest', 'nest', 11, 'Nest'],
  ],
  london: [
    ['Trinity House', 'John Creed', 'noble', 1, 'Feast'],
    ['Gresham College', 'Robert Hooke', 'scholar', 7, 'Pump'],
    ['Crown Tavern', 'Samuel Pepys', 'clerk', 10, 'Feast'],
    ['East India House', 'Nan, a copyist', 'woman', 4, 'Desk'],
    ['Royal Exchange', 'Kit, a factor', 'merchant', 9, 'Wharf'],
    ['Seething Lane', 'Tom, a porter', 'sailor', 11, 'Desk'],
    ['The belfry', 'Your nest', 'nest', 0, 'Nest'],
  ],
}
export function places(city) {
  return stations[city].map(([name, person, role, entry, prop], id) => {
    const [x, z] = plans[city].sites[id]
    const y = terrain(city, x, z) + (id === 6 ? 21 : id === 1 ? 10 : 6)
    return { id, name, x, y, z: z + (id === 6 ? 6 : 8.31), baseZ: z, person, role, entry, prop }
  })
}
const phrases = {
  lisbon: [
    [
      'Bartolomeu',
      'Bring me the paper',
      'a priest who makes things fly',
      'something a printer can buy by the ream',
    ],
    [
      'João V',
      'Fetch the keys',
      'the nineteen-year-old who wears the crown',
      'something that opens a lock',
    ],
    ['Joaquim', 'Take down that bird', 'the marquess’s young heir', 'the removal of a winged nuisance'],
  ],
  london: [
    [
      'Creed',
      'Fetch a pen',
      'the gentleman who dined with Pepys at noon',
      'a thing that began as part of a goose',
    ],
    [
      'Hooke',
      'Put out the light',
      'the man who can draw air out of a vessel',
      'a way to make this room dark',
    ],
    ['Pepys', 'Send up supper', 'the newest Fellow who keeps a diary', 'the last meal of the day'],
  ],
}
const scenes = {
  lisbon: [
    [
      'The trial',
      'Bartolomeu Lourenço lights the fire himself. A little globe of paper rises level with the ambassadors’ hall. As it settles back down, a servant quietly puts away a very long stick.',
      'Bring me the paper! I want a record of what went up. By supper they’ll have me halfway to India.',
    ],
    [
      'A dangerous privilege',
      'A page reads out the grant of 19 April. Fly the machine without leave and you forfeit everything. Half goes to the inventor. The other half goes to whoever turns you in.',
      'Fetch the keys. A man who knows how to fly ought to be able to get into his own workshop.',
    ],
    [
      'A machine with a beak',
      'Joaquim covers his arithmetic as you land. Beneath it lies a drawing of a ship with wings. A magnet hangs over the deck. He looks from your beak to the prow and back again.',
      'Take down that bird! One can scarcely keep a secret if it flies in at every window.',
    ],
  ],
  london: [
    [
      'Pepper on the tide',
      'Noon at Trinity House. Pepys and Creed hear how pepper washed ashore on Scilly and gave away the wreck of the Royal Oak. The survivors spent two nights on a rock. Pepys wants the story in writing.',
      'Fetch a pen. Mr Pepys will want every particular and by supper he will have forgotten half.',
    ],
    [
      'The air runs out',
      'Lord Brouncker takes Pepys by the hand. The Royal Society has a new Fellow. Robert Boyle looks on as Hooke shows how a fire dies under glass. Pump the air away and it dies sooner.',
      'Put out the light. The gentleman at the back would like to be astonished a second time.',
    ],
    [
      'The other Crown',
      'Down an alley behind the Exchange the company squeezes into the Crown. Dr Whistler is here, and Dr Goddard. Pepys will stay talking until ten and give his diary almost none of the conversation.',
      'Send up supper! I have signed my name in a great book and it has given me a prodigious appetite.',
    ],
  ],
}
const couriers = {
  lisbon: ['Vasco', 'Catarina', 'Inês', 'Gonçalo', 'Baltasar', 'Rosa', 'Duarte', 'Teresa'],
  london: ['Hester', 'Ned', 'Prue', 'Dick', 'Will', 'Moll', 'Alice', 'Jack'],
}
export const traits = [
  ['a red coat', 'a blue coat'],
  ['a silver star', 'a brass moon'],
  ['an oak seal', 'a bee seal'],
]
export const evidence = ['A torn cuff', 'A badge rubbing', 'A wax impression']
export function descriptors(n) {
  return traits.map((v, i) => v[(n >> i) & 1])
}
// The same stolen order has a different effect at each window.
const reactions = {
  lisbon: [
    [
      'Leonor yanks a sheet from under the pouch. Three hundred little letters go skittering across the boards.',
      'Leonor feels for the keys in her apron. They are still in the press cupboard, on the wrong side of the lock.',
      'Leonor ducks behind the press and snatches a broom. The apprentice, who has seen you, points loyally at a pigeon.',
    ],
    [
      'Manuel unrolls the plans for a ship. The far end rolls straight off the bench and takes him with it.',
      'The shipwright heaves up a ring of keys big enough to moor a boat. His apprentice has to help.',
      'Manuel takes a step towards you. Behind him an apprentice does your cry again, two octaves too low. Manuel turns.',
    ],
    [
      'Simão tests each sheet against the light. The good paper is kept for days when the king might actually read it.',
      'Simão bows to an empty doorway and goes for the keys. The pouch hangs on the back of the door.',
      'Simão climbs on his chair. You climb one shelf higher. The chair has nowhere else to go.',
    ],
  ],
  london: [
    [
      'Nan has a pen in her hand, one behind her ear and one in her hair. She goes to the cupboard for a fourth.',
      'Nan blows out the candle. A thin line of street light falls across the clasp of the pouch.',
      'Nan lifts the silver cover on a plate to see what is left. A mouse looks up in some alarm.',
    ],
    [
      'Kit looks for his quill in the account book. He has just entered it as an expense.',
      'Kit shuts the ledger before the room goes dark. His lace cuff is still inside it.',
      'Kit rings for supper. A boy arrives with the bill for yesterday’s. Negotiations begin.',
    ],
    [
      'Tom puts out a hand for a feather. You offer him a fine view of your tail, just beyond his reach.',
      'Tom lowers the lantern and turns his back. For a moment your shadow covers the whole of Seething Lane.',
      'Tom sets the tray on his head and takes the stairs two at a time. The pouch stays on its peg.',
    ],
  ],
}
function instruction(city, i, voice, words) {
  const requests =
    city === 'lisbon'
      ? [
          'I’ve a press to mind. I’ll stop it for ' + voice + ', if the order is for ' + words + '.',
          'If you’re ' + voice + ', sing out! The lad below says you’re after ' + words + '.',
          'I have a request here for ' + words + '. I must hear it from ' + voice + ' in person.',
        ]
      : [
          'I can make out the signature. It’s ' +
            voice +
            '. The rest looks like a request for ' +
            words +
            '.',
          'I know the voice of ' + voice + '. I’ll open up when I hear him ask for ' + words + '.',
          'My instructions are to wait here for ' + voice + '. He’ll want ' + words + '.',
        ]
  return requests[i]
}
export function caseFile(city, seed, legacy = false) {
  const r = random(seed),
    pick = (n) => Math.floor(r() * n)
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = pick(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  // Saves from the original release drew from the first three cases only.
  const { scheme, witnesses, slips } = plots[city][pick(legacy ? 3 : plots[city].length)],
    culprit = pick(8)
  const order = shuffle([0, 1, 2]),
    offset = 1 + pick(2),
    bits = shuffle([0, 1, 2])
  const sites = places(city)
  const jobs = order.map((v, i) => {
    const cmd = order[(i + offset) % 3],
      k = bits[i]
    return {
      voice: v,
      cmd,
      trait: k,
      hint: instruction(city, i, phrases[city][v][2], phrases[city][cmd][3]),
      reaction: reactions[city][i][cmd],
      message: slips[i],
      proof: descriptors(culprit)[k],
    }
  })
  const registry = shuffle(couriers[city].map((name, i) => ({ name, id: i, signs: descriptors(i) })))
  const aeries = shuffle(
    city === 'lisbon'
      ? [
          [-146, -60],
          [-68, -67],
          [15, -37],
          [72, 11],
          [133, -95],
          [-131, 5],
        ]
      : [
          [-94, -53],
          [-52, -81],
          [36, -50],
          [43, 13],
          [101, -98],
          [-104, 5],
        ],
  ).slice(0, 3)
  const route = [
    [-10, 27, 70],
    [-66, 22, 91],
    [-137, 23, 55],
    [-139, 31, -45],
    [-75, 33, -119],
    [0, 36, -90],
    [58, 36, -44],
    [116, 42, -53],
  ]
  if (pick(2)) route.reverse()
  for (const p of route) {
    p[0] += pick(19) - 9
    p[1] += pick(6)
    p[2] += pick(15) - 7
  }
  return {
    sites,
    scheme,
    culprit,
    registry,
    jobs,
    route,
    aeries,
    melodies: aeries.map((_, i) => Array.from({ length: 3 + i }, () => pick(3))),
    scenes: scenes[city].map((scene, i) => [...scene, witnesses[i]]),
    phrases: phrases[city],
  }
}
export function fresh(city, seed) {
  return {
    city,
    seed,
    edition: 2,
    heard: [],
    clues: [],
    loot: [],
    rescued: [],
    found: [],
    misses: 0,
    accused: false,
    best: 0,
    finish: '',
    time: 0,
  }
}
export function goal(s, f) {
  if (s.finish) return 6
  if (s.heard.length < 3) return s.heard.length
  if (s.clues.length < 3) return 3 + f.jobs.findIndex((_, i) => !s.clues.includes(i))
  return 6
}
