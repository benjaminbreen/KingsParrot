import { drawCountry, district, range, letter, routes } from './dispatches.js'
import { outside } from './country.js'
import { boroughRoads } from './boroughPlan.js'
import { drawThread, mountPlate } from './thread.js'
import { leaves } from './specimen.js'
import { newSurvey, controlSurvey } from './survey.js'
import { front } from './front.js'
import { caseFile, chronicles, clamp, evidence, fresh, goal, winCount } from './cases.js'
import { cameo } from './cameos.js'
import { Sound } from './sound.js'
import { icon, flourish } from './icons.js'
import { chart } from './chart.js'
import { trinkets } from './trinkets.js'
import { labCity, installLab, manual } from './lab.js'

const $ = (id) => document.getElementById(id),
  ui = $('page'),
  sound = new Sound()
const titleCase = (c) => c.charAt(0).toUpperCase() + c.slice(1)
const key = (c) => 'kings-parrot.1.' + c

const get = (k) => {
  if (labCity) return null
  try {
    return JSON.parse(localStorage.getItem(key(k)))
  } catch {
    return null
  }
}
function put(k, v) {
  if (labCity) return
  try {
    localStorage.setItem(key(k), JSON.stringify(v))
  } catch {
    note('Storage unavailable. This flight will last while the page stays open.')
  }
}
let mode = 'title',
  s,
  f,
  e,
  focus = 0,
  here = -1,
  mute = get('mute') || false,
  quality = get('quality') || 1,
  voices = get('voice') !== false
let duration = 0,
  elapsed = 0,
  practice = false,
  token = 0,
  timeout,
  choice = [0, 0],
  hits,
  desk,
  deskPointer,
  lastScore
let shelf = [],
  liftPointer = null,
  last = 0,
  nextTick = 0,
  streak = 0,
  low = false,
  firstMove = 0
let history = [],
  melodyTime = 0,
  answer = [],
  listenIndex = -1
const save = () => put(s.city, s)
const data = () => chronicles[s.city]
const seed = () => (labCity ? 721385 : (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000)
const button = (action, label, cls = '', attrs = '') =>
  '<button type="button" data-do="' +
  action +
  '" class="' +
  cls +
  '" ' +
  attrs +
  '>' +
  label +
  '</button>'
const btn = (a, b) => button(a, b + icon('arrow'), 'primary')
const glyph = (a, b, t) => button(a, icon(b), 'icon', 'title="' + t + '" aria-label="' + t + '"')
const audioBtn = () => glyph('audio', mute ? 'silent' : 'sound', mute ? 'Unmute' : 'Mute')
const esc = () => glyph('back', 'cross', 'Close · Esc')
const backBtn = () => button('back', icon('back') + ' Back', 'plain')
const chip = (x) => '<kbd>' + x + '</kbd>'
const hint = (x, y) => chip(x) + ' ' + y
const tag = (t) => '<div class="tag">' + t + '</div>'
const left = (h, wide = '') => '<div class="left ' + wide + '"><div>' + h + '</div></div>'
const panel = (head, body, cls = '') =>
  '<section class="panel ' + cls + '"><header>' + tag(head) + esc() + '</header>' + body + '</section>'
function note(message, d = 3200) {
  const n = $('toast')
  n.innerHTML = message
  n.classList.add('on')
  clearTimeout(timeout)
  timeout = setTimeout(() => n.classList.remove('on'), d)
}
function speak(person, cmd, parrot = false) {
  if (!voices || mute || !window.speechSynthesis) return
  try {
    const synth = window.speechSynthesis
    const list = synth.getVoices().filter((v) => v.localService && /^en[-_]/.test(v.lang))
    if (!list.length) return
    const voice = new SpeechSynthesisUtterance(f.phrases[cmd][1] + '!')
    const local = list.filter(
      (v) => /Daniel|Reed|Eddy|Arthur|Oliver|Rocko/.test(v.name) && v.lang.startsWith('en-GB'),
    )
    voice.voice = (local.length >= 3 ? local : list)[person % (local.length >= 3 ? local : list).length]
    voice.pitch = [0.89, 1.05, 1.23][person] + (parrot ? 0.43 : 0)
    voice.rate = parrot ? 1.19 : 0.92
    voice.volume = 0.87
    synth.cancel()
    synth.speak(voice)
  } catch {}
}
function unlock() {
  sound.unlock()
  sound.mute(mute)
}
function show(name, html) {
  if (desk && name !== 'heist') {
    desk.dispose()
    desk = null
    deskPointer = null
  }
  mode = name
  document.body.dataset.view = name
  if (name !== 'fly') document.body.classList.remove('cinema')
  ui.innerHTML = html
  ui.scrollTop = 0
  if (name !== 'fly' && e) {
    e.keys.clear()
    e.drive = false
    e.stick = e.lift = 0
    drag = stick = liftPointer = null
  }
  const scene =
    name === 'river'
      ? 'chase'
      : name === 'fly'
        ? e.chase >= 0
          ? 'chase'
          : 'fly'
        : name === 'title'
          ? 'title'
          : name === 'end'
            ? 'end'
            : ['pause', 'map', 'help', 'book', 'loading'].includes(name)
              ? 'pause'
              : 'dialog'
  sound.mode(
    name === 'hunt' ? 'silk' : name === 'still' ? 'pause' : name === 'heist' ? 'heist' : scene,
    s?.city,
  )
  $('toast').classList.remove('on')
}
function stack(fn) {
  history.push(fn)
}
function back() {
  if (mode === 'guest') return takeWing()
  if (mode === 'map' && e.survey) return survey()
  if (mode === 'ending' && s?.pending) return
  if (history.length) return history.pop()()
  if (mode === 'title' || mode === 'loading') return
  if (!e) return menu()
  if (here >= 0) return depart()
  fly()
}
function menu() {
  token++
  history = []
  s = null
  f = null
  if (e) {
    e.destroy()
    e = null
  }
  const c = document.createElement('canvas')
  c.id = 'world'
  c.setAttribute('aria-label', 'Parrot flight')
  $('world').replaceWith(c)
  const cityRow = (c) => {
    const old = get(c)
    const sub = old ? (old.finish ? 'Revisit' : 'Continue') + ' · ' + old.seed : chronicles[c].headline
    return button(
      'city-' + c,
      icon(c) +
        '<span><b>' +
        titleCase(c) +
        '</b><small>' +
        chronicles[c].date.split(', ')[1] +
        '</small></span><i>' +
        sub +
        '</i>' +
        icon('arrow'),
      'destination',
    )
  }
  show(
    'title',
    front() +
      '<div class="cover"><div class="wordmark">' +
      flourish +
      '<b>The</b><h1>King’s<br>Parrot</h1></div><div class="tickets">' +
      cityRow('lisbon') +
      cityRow('london') +
      '</div><footer>' +
      button('help', 'How to fly', 'plain') +
      '<em>✦</em>' +
      button('archive', 'The evidence', 'plain') +
      '</footer></div><nav>' +
      audioBtn() +
      '</nav>',
  )
}
async function start(city, reset = false) {
  const id = ++token
  history = []
  here = -1
  course = guest = offer = null
  stamp = 0
  autoLocal = false
  elapsed = duration = practice = 0
  low = false
  streak = 0
  firstMove = 0
  if (e) {
    e.destroy()
    e = null
  }
  const old = get(city)
  s = (!reset && old) || fresh(city, seed())
  if (reset && old) {
    const lastCase = caseFile(city, old.seed, !old.edition)
    for (let n = 0; n < 100; n++) {
      const plan = caseFile(city, s.seed)
      if (plan.culprit !== lastCase.culprit && plan.scheme[0] !== lastCase.scheme[0]) break
      s = fresh(city, seed())
    }
  }
  s.rescued ??= []
  s.moths ??= {}
  lightIndex = 0
  s.thefts ??= {}
  s.ruledOut ??= []
  f = caseFile(city, s.seed, !s.edition)
  focus = goal(s, f)
  show(
    'loading',
    left(
      tag(chronicles[city].date) +
        '<h2>' +
        data().headline +
        '</h2><p>' +
        data().intro +
        '</p><div class="loading">' +
        icon('feather') +
        ' Taking wing</div>',
    ),
  )
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  try {
    const { engine } = await import('./flight.js')
    const world = await engine($('world'), city, f, s, sound)
    if (token !== id) {
      world.destroy()
      return
    }
    e = world
    e.setQuality(quality)
    e.spawn(f.sites[focus], s.from != null ? f.sites[s.from] : null)
    if (
      !s.pending &&
      Array.isArray(s.journey) &&
      s.journey.length === 4 &&
      s.journey.every(Number.isFinite)
    ) {
      e.place(...s.journey)
      course = s.postbag?.to || null
    }
    save()
    fly()
    if (s.pending) {
      here = 6
      elapsed = s.pending
      e.land(f.sites[6])
      spoils()
    }
    last = performance.now()
    if (!manual) requestAnimationFrame((t) => tick(t, id))
    if (!s.heard.length && !s.journey && !labCity)
      note(
        city === 'lisbon'
          ? 'The king is about to see a priest make paper fly.'
          : 'At Trinity House, Pepys is hearing of a wreck.',
        5100,
      )
  } catch (err) {
    console.error(err)
    show(
      'error',
      left(
        '<h2>The city could not open.</h2><p>This game needs WebGL 2. Try a recent desktop browser with graphics acceleration enabled.</p>' +
          btn('menu', 'Back to the title'),
      ),
    )
  }
}
// A field post uses its own destination. Choosing a witness on the city
// chart never overwrites an unfinished errand or the state of the case.
let chartStops = [],
  course = null,
  guest = null,
  offer = null,
  stamp = 0,
  autoLocal = false
function region() {
  if (active()) return
  e.survey = null
  chartStops = routes(s.city, e.pos, e.world.destinations(e.pos, 5), s.postbag, course)
  const rows = chartStops
    .map((p, i) =>
      button(
        'visit-' + i,
        '<i>' +
          (i + 1) +
          '</i><span>' +
          p.name +
          '<small>' +
          p.person +
          ' · ' +
          p.trade +
          '</small></span><em>' +
          range(e.pos, p) +
          '</em>',
        p.key === s.postbag?.to.key ? 'special' : '',
      ),
    )
    .join('')
  show(
    'region',
    panel(
      'The country post &nbsp;·&nbsp; ' + (s.delivered || 0) + ' delivered',
      '<div class="routes"><div><canvas width="926" height="730" id="county" aria-label="Regional chart. Choose a destination from the list or the numbered stops."></canvas><p>' +
        (s.postbag
          ? 'Repeat “' + s.postbag.words[s.postbag.correct] + '” to ' + s.postbag.to.person + '.'
          : 'Choose a stop to follow the wind there. Perch with <b>E</b> to take a message. The countryside and its people are invented.') +
        '</p></div><div class="destinations">' +
        rows +
        '</div></div><footer>' +
        button('recall', 'Return to ' + titleCase(s.city) + ' · T', 'plain') +
        button('citychart', 'City chart', 'plain') +
        button('sail', e.cruise ? 'Stop cruising' : 'Cruise · G', 'plain') +
        button('back', 'Resume', 'plain') +
        '</footer>',
      'regional ledger',
    ),
  )
  const canvas = $('county')
  const markers = drawCountry(canvas, s.city, e.pos, e.yaw, chartStops, course, s.postbag, boroughRoads)
  canvas.onclick = (ev) => {
    const b = canvas.getBoundingClientRect()
    const a = markers.find(
      (m) =>
        Math.hypot(
          m.x - ((ev.clientX - b.left) * canvas.width) / b.width,
          m.y - ((ev.clientY - b.top) * canvas.height) / b.height,
        ) < 25,
    )
    if (a) visit(a.i)
  }
}
function visit(i) {
  if (!chartStops[i]) return
  course = chartStops[i]
  autoLocal = false
  e.cruise = false
  e.auto = true
  e.aim(course)
  fly()
}
function setSail() {
  e.auto = false
  e.cruise = !e.cruise
  if (mode !== 'fly') fly()
  if (!e.cruise) note('Hovering', 1100)
}
function recall() {
  if (active()) return
  course = guest = null
  autoLocal = false
  e.survey = null
  focus = goal(s, f)
  e.place(s.city === 'london' ? -163 : 124, 38, s.city === 'london' ? 65 : 61, 0)
  e.spawn(target())
  delete s.journey
  fly()
  save()
  note('Back in ' + titleCase(s.city) + (s.postbag ? ' · B to resume the delivery' : ''), 2200)
}
function keepPosition() {
  if (!e || !s || mode !== 'fly' || active()) return
  if (outside(s.city, e.pos.x, e.pos.z)) s.journey = [e.pos.x, e.pos.y, e.pos.z, e.yaw]
  else delete s.journey
  save()
}
function callOn(v) {
  guest = v
  offer = s.postbag ? null : letter(s.city, v, e.world.destinations(v, 4), s.delivered || 0, s.seed)
  e.land(guest)
  s.journey = [v.x, v.y + 10, v.z + 4, e.yaw]
  sound.event('land')
  save()
  chat()
}
function chat(miss = false) {
  const v = guest,
    msg = s.postbag
  let body = '<blockquote>' + v.line + '</blockquote>'
  if (msg?.to.key === v.key) {
    body =
      '<p>' +
      (miss
        ? 'That sign is new to me. Give me the name once more.'
        : 'What sign did they tell you to look for in ' + msg.from + '?') +
      '</p>' +
      msg.words
        .map((word, i) => button('repeatword-' + i, chip(i + 1) + ' ' + word, 'phrase'))
        .join('') +
      (miss ? '<p class="aside">You remember “' + msg.words[msg.correct] + '”.</p>' : '')
  } else if (offer) {
    body +=
      '<p>' +
      offer.ask +
      ' Take the words <strong>“' +
      offer.words[offer.correct] +
      '”</strong> to ' +
      offer.to.person +
      ' in ' +
      offer.to.name +
      '.</p>' +
      btn('carry', 'Carry the message · ' + range(v, offer.to))
  } else if (msg) body += '<p class="aside">' + msg.to.person + ' is waiting at ' + msg.to.name + '.</p>'
  show(
    'guest',
    left(
      tag(v.name + ' &nbsp;·&nbsp; ' + v.trade) +
        '<h2>' +
        v.person +
        '</h2>' +
        body +
        '<footer>' +
        button('takewing', 'Take flight', 'plain') +
        '</footer>',
    ),
  )
}
function repeatWord(i) {
  const msg = s.postbag
  if (!msg || msg.to.key !== guest?.key) return
  if (msg.correct !== i) {
    msg.missed = true
    sound.event('miss')
    chat(true)
    return
  }
  const swift = msg.seconds <= msg.par && !msg.missed
  s.delivered = (s.delivered || 0) + 1
  s.swift = (s.swift || 0) + (swift ? 1 : 0)
  delete s.postbag
  save()
  sound.event('clue')
  show(
    'guest',
    left(
      tag(guest.name + ' &nbsp;·&nbsp; ' + Math.ceil(msg.seconds) + ' s') +
        '<h2>' +
        (swift ? 'By express' : 'Word delivered') +
        '</h2><blockquote>' +
        msg.reply +
        '</blockquote>' +
        '<p>Messages delivered · ' +
        s.delivered +
        ' &nbsp; Express · ' +
        s.swift +
        '</p>' +
        (swift && s.swift <= 5 ? '<p class="aside">You gained a little speed in cruise.</p>' : '') +
        btn('another', 'Ask for another message') +
        '<footer>' +
        button('takewing', 'Take flight', 'plain') +
        '</footer>',
    ),
  )
}
function takeWing(carry = false) {
  if (carry && offer) s.postbag = offer
  course = s.postbag?.to || null
  autoLocal = false
  guest = offer = null
  e.leave(course || { x: e.pos.x, z: e.pos.z + 24 })
  fly()
  keepPosition()
  if (carry) note('Deliver in ' + s.postbag.par + ' s for express · G to cruise · Q for a guide', 4000)
}
function updateRegion(now) {
  const { x, z } = e.pos
  const away = outside(s.city, x, z)
  const stop = e.world.nearest(e.pos, 67)
  if (!e.auto && (!course || autoLocal)) {
    const local = away ? stop || e.world.nearest(e.pos, 178) : null
    if ((course?.key || null) !== (local?.key || null)) {
      course = local
      autoLocal = !!local
      document.querySelector('.objective h3').textContent = jobName()
    }
  }
  if (now > stamp) {
    stamp = now + 3600
    if (away || s.journey || s.postbag) keepPosition()
  }
  const n = $('routeLink')
  const name = away ? 'Country post' : s.city === 'london' ? 'Southwark & beyond' : 'Beyond the Tagus'
  if (n && n.textContent !== name) n.textContent = name
  return district(s.city, e.pos, stop)
}
window.addEventListener('pagehide', keepPosition)

function active() {
  return e.chase >= 0
}
function target() {
  if (active()) {
    let [x, y, z] = f.route[e.chase]
    return { x, y, z }
  }
  if (course) return course
  return focus < 7 ? f.sites[focus] : e.cages[focus - 7]
}
function jobName() {
  if (course && !active())
    return (s.postbag?.to.key === course.key ? 'Deliver to ' : 'Meet ') + course.person
  return focus >= 7 && !active()
    ? 'Free the ' + target().name.toLowerCase()
    : active()
      ? 'Escape through the rings'
      : focus < 3
        ? 'Listen to ' + f.sites[focus].person
        : focus < 6
          ? 'Fool ' + f.sites[focus].person.split(',')[0]
          : s.finish
            ? 'Return to your collection'
            : s.clues.length < 3
              ? 'Visit your nest'
              : 'Find the courier'
}
let nextPlace = 0
function fly() {
  nextPlace = 0
  e.survey = null
  history = []
  here = -1
  const controls =
    '<div class="touch"><div id="stick"><i></i></div><div class="thumbs">' +
    button('ascend', '↑') +
    button('cry', icon('feather')) +
    button('descend', '↓') +
    button('guide', 'Glide') +
    '</div></div>'
  show(
    'fly',
    '<div class="objective">' +
      tag(titleCase(s.city) + ' &nbsp;·&nbsp; ' + data().date.split(', ')[1]) +
      '<h3>' +
      jobName() +
      '</h3><div id="track"></div>' +
      (!active()
        ? button(
            'region',
            chip('B') +
              ' <span id="routeLink">' +
              (s.city === 'london' ? 'Southwark & beyond' : 'Beyond the Tagus') +
              '</span> ↗',
            'outside',
          )
        : '') +
      '</div><nav>' +
      (!active()
        ? button(
            'cabinet',
            icon('moth') + '<span>Paper moths</span>',
            'post nightPost',
            'title="Paper moths · N" aria-label="Paper moths"',
          )
        : '') +
      (!active()
        ? button(
            'post',
            icon('crown') + '<span>River dash</span>',
            'post',
            'title="River dash · R" aria-label="River dash"',
          )
        : '') +
      (s.heard.length && !active() ? glyph('papers', 'feather', 'Case papers · K') : '') +
      (!active() ? glyph('survey', 'survey', 'Bird’s-eye view · V') : '') +
      glyph('map', 'map', 'City map · M') +
      glyph('book', 'book', 'Field book · J') +
      audioBtn() +
      glyph('pause', 'pause', 'Pause · Esc') +
      '</nav><div id="hudPin"><button data-do="guide" class="pin"><span></span> <small></small></button><i></i></div><div id="districtName"></div><div id="speed"></div><div id="flightMessage"></div><div id="keys">' +
      hint('W', 'Fly') +
      hint('A D', 'Turn') +
      hint('Space', 'Rise') +
      hint('Shift', 'Dive') +
      hint('F', 'Cry & dash') +
      hint('Q', 'Follow wind') +
      (!active() ? hint('G', 'Cruise') : '') +
      '</div>' +
      controls,
  )
  nextTick = 0
}
function nearest() {
  const p = e.pos
  let best = Infinity,
    site = null
  for (const a of [...f.sites, ...e.cages.filter((c) => !s.rescued.includes(c.id - 7))]) {
    const h = Math.hypot(a.x - p.x, a.z - p.z)
    if (h < (a.id >= 7 ? 12 : 15.6) && Math.abs(a.y - p.y) < 35 && h < best) {
      best = h
      site = a
    }
  }
  if (site || active()) return site
  const host = e.world.nearest(p)
  return host && p.y - host.y < 45 ? host : null
}
function updateHUD(time) {
  const p = e.pos,
    t = target(),
    dx = t.x - p.x,
    dz = t.z - p.z
  const dist = Math.hypot(dx, dz),
    angle = Math.atan2(dx, -dz) - e.yaw
  const field = $('hudPin')
  if (!field) return
  const race = active(),
    point = e.screen({ x: t.x, y: race ? t.y : t.y + 4, z: t.z })
  let x = point.x,
    y = point.y
  const outside = point.behind || x < 80 || x > innerWidth - 80 || y < 110 || y > innerHeight - 140
  if (point.behind) {
    x = Math.sin(angle) > 0 ? innerWidth : 0
    y = innerHeight * 0.56
  }
  x = clamp(x, Math.min(113, innerWidth * 0.28), innerWidth - Math.min(113, innerWidth * 0.28))
  y = clamp(y, Math.min(127, innerHeight * 0.33), Math.max(innerHeight * 0.52, innerHeight - 158))
  field.style.transform = 'translate(' + x + 'px,' + y + 'px)'
  if (time < nextTick) return
  nextTick = time + 80
  if (!race && time >= nextPlace) {
    const district = $('districtName')
    const name = updateRegion(time)
    if (name !== district.textContent) {
      district.textContent = name
      nextPlace = time + 740
    } else nextPlace = time + 180
  }
  const near = race ? null : nearest()
  const direction = outside
    ? point.behind
      ? Math.sin(angle) > 0
        ? '→'
        : '←'
      : point.y > innerHeight - 140
        ? '↓'
        : point.x < 80
          ? '←'
          : point.x > innerWidth - 80
            ? '→'
            : '↑'
    : ''
  const label = race ? 'Ring ' + (e.chase + 1) : t.name
  field.hidden = course ? near?.key === course.key : near?.id === focus
  field.querySelector('span').textContent = (direction ? direction + ' ' : '') + label
  field.querySelector('small').textContent = Math.round(dist) + ' m'
  field.querySelector('i').hidden = outside || race
  $('speed').innerHTML =
    icon('feather') +
    '<strong>' +
    Math.max(0, Math.round(e.speed * 3.6)) +
    '</strong> km/h &nbsp; · &nbsp; ' +
    Math.floor(p.y) +
    ' m ' +
    (e.skimming && !race ? '<strong class="skim">Skim</strong>' : '') +
    '<i style="--chg:' +
    Math.round(100 - (100 * e.cooldown) / e.charge) +
    '%"></i>'
  const msg = $('flightMessage')
  const act = near
    ? near.outpost
      ? button('greet', chip('E') + ' Talk to ' + near.person, 'landing')
      : button('land-' + near.id, chip('E') + ' Perch at ' + near.name, 'landing')
    : e.auto
      ? button('guide', chip('Q') + ' Steer freely', 'glide')
      : e.cruise
        ? button('sail', chip('G') + ' Cruising · S to brake', 'glide')
        : race
          ? '<b>' +
            (t.y > p.y + 5 ? 'Climb to the ring' : t.y < p.y - 5 ? 'Dive to the ring' : 'Keep level') +
            '</b>'
          : ''
  if (msg.dataset.html !== act) {
    msg.dataset.html = act
    msg.innerHTML = act
  }
  $('track').innerHTML = race
    ? '<b>' +
      e.chase +
      ' / ' +
      f.route.length +
      ' &nbsp; · &nbsp; ' +
      Math.ceil(Math.max(0, duration - elapsed)) +
      ' s</b>'
    : course
      ? s.postbag?.to.key === course.key
        ? Math.ceil(s.postbag.seconds) + ' s · Express in ' + s.postbag.par + ' s'
        : course.trade + ' · ' + (s.delivered || 0) + ' delivered'
      : s.heard.length +
        ' / 3 voices &nbsp; · &nbsp; ' +
        s.clues.length +
        ' / 3 clues &nbsp; · &nbsp; ' +
        s.loot.length +
        ' / 8 finds' +
        (s.rescued.length ? ' &nbsp; · &nbsp; ' + s.rescued.length + ' / 3 birds' : '')
}
function tick(now, id, render = true) {
  if (!e || token !== id) return
  if (!manual) requestAnimationFrame((t) => tick(t, id))
  if (document.hidden) {
    last = now
    return
  }
  if (
    ![
      'fly',
      'guest',
      'story',
      'lock',
      'heist',
      'river',
      'survey',
      'hunt',
      'cabinet',
      'read',
      'nest',
      'ending',
      'end',
      'caught',
      'cage',
      'inspect',
    ].includes(mode)
  ) {
    last = now
    return
  }
  if (
    mode !== 'hunt' &&
    mode !== 'survey' &&
    mode !== 'river' &&
    mode !== 'heist' &&
    mode !== 'fly' &&
    now - last < 32 &&
    !manual
  )
    return
  const ms = now - last
  const dt = clamp(ms * 0.001, 0.001, 0.067)
  last = now
  if (mode === 'fly') {
    s.time += dt
    if (s.postbag && !active()) s.postbag.seconds += dt
    if (e.speed > 2) firstMove += dt
    if (firstMove > 11) $('keys').classList.add('faint')
    if (active()) {
      elapsed += dt
      const t = target()
      if (e.pos.distanceTo(t) < 8.35) {
        sound.event('ring')
        e.sparkle()
        e.chase++
        if (e.chase === f.route.length) {
          raceWin()
          return
        }
      }
      if (elapsed >= duration) {
        caught()
        return
      }
    }
    if (dt > 0.044 && ++streak > 36 && !low && quality >= 1) {
      low = true
      e.setQuality(0.66)
    }
    if (dt < 0.032) streak = 0
  }
  if (mode === 'cage') sing(dt)
  if (mode === 'heist') {
    if ($('break')) return
    s.time += dt
    desk.update(dt, e.keys)
    if (desk.g.done) snatch()
    return
  }
  e.step(
    dt,
    mode === 'fly' || mode === 'river',
    target(),
    Math.min(1, (s.heard.length + s.clues.length) / 7 + (s.finish ? 0.14 : 0)),
    (i) => {
      s.loot.push(i)
      save()
      sound.event('coin')
      note(
        icon('gem') +
          ' ' +
          trinkets[s.city][i].name +
          ' &nbsp; · &nbsp; ' +
          s.loot.length +
          ' / 8 &nbsp; · &nbsp; J for the field book',
      )
    },
    render,
  )
  lab?.capture(dt, render, ms)
  if (mode === 'survey') {
    const view = e.survey
    const name = view.name || district(s.city, view, e.world.nearest(view, 67))
    if ($('district').textContent !== name) $('district').textContent = name
  }
  if (mode === 'hunt') catching(now)
  if (mode === 'river') showDash()
  if (mode === 'fly') updateHUD(now)
}
let plateIndex = 0,
  threadPointer = null
const lights = ['Story', 'Moonlight', 'Sunset', 'Daylight']
let lightIndex = 0
function cycleLight() {
  lightIndex = (lightIndex + 1) % 4
  e.light = [null, 1, s.city === 'lisbon' ? 0.65 : 0.235, 0][lightIndex]
  if (mode === 'pause') pause()
  else note(lights[lightIndex], 1700)
}
function mount() {
  return (
    '<figure class="glass"><canvas width="1160" height="1160" id="mothPlate" aria-label="An illustrated paper moth"></canvas><figcaption>' +
    leaves[s.city][plateIndex][0] +
    '</figcaption></figure>'
  )
}
function collection(level) {
  if (active()) return
  const records = s.moths
  const next = [0, 1, 2].find((i) => !records[i])
  plateIndex = level ?? next ?? 0
  if (plateIndex > 0 && !records[plateIndex - 1]) return
  e.moths(plateIndex)
  const [, place, , , , , , letter] = leaves[s.city][plateIndex]
  const score = records[plateIndex]
  const tabs = leaves[s.city]
    .map(([title], i) =>
      button(
        'platelet-' + i,
        (i && !records[i - 1] ? icon('lock') : records[i] ? icon('moth') : '') + ['I', 'II', 'III'][i],
        i === plateIndex ? 'chosen' : '',
        'aria-label="' +
          title +
          '" aria-pressed="' +
          (i === plateIndex) +
          '" ' +
          (i && !records[i - 1] ? 'disabled' : ''),
      ),
    )
    .join('')
  show(
    'cabinet',
    mount() +
      left(
        tag(titleCase(s.city) + ' &nbsp;·&nbsp; A story after dark') +
          '<h2>Paper moths</h2><div class="chapters">' +
          tabs +
          '</div>' +
          (score
            ? '<blockquote>' + letter + '</blockquote>' + tag('Best · ' + score + ' points')
            : '<p>' +
              (plateIndex === 0
                ? 'A letter left by the candle has sprouted wings. Catch the pieces to read it.'
                : 'The next page is loose above ' +
                  place +
                  '. Black moths carry ink. A loop with ink costs three seconds.') +
              '</p>') +
          '<p class="aside">Drag or use the arrows to fly a circle around the moths. Cross your own trail to close it. Catch several at once for a bonus.</p>' +
          btn('hatch', (score ? 'Replay' : 'Fly over') + ' ' + place) +
          '<footer>' +
          button('wake', 'Back to the city', 'plain') +
          (score && plateIndex < 2
            ? button('platelet-' + (plateIndex + 1), 'Next page →', 'plain')
            : '') +
          '</footer>',
      ) +
      '<nav>' +
      audioBtn() +
      glyph('wake', 'cross', 'Close · Esc') +
      '</nav>',
  )
  mountPlate(s.city, plateIndex)
}
function hatch(resume = false) {
  if (!resume) e.moths(plateIndex, true)
  threadPointer = null
  const g = e.hunt
  show(
    'hunt',
    '<canvas id="silk"></canvas><div class="lantern">' +
      tag('Paper moths &nbsp;·&nbsp; ' + ['I', 'II', 'III'][plateIndex]) +
      '<b id="tally">0 / ' +
      g.count +
      '</b><span id="points">0 points</span></div>' +
      '<div id="minutes">' +
      Math.ceil(g.left) +
      '</div><nav>' +
      audioBtn() +
      glyph('still', 'pause', 'Pause · Esc') +
      '</nav><div id="fold"></div><div class="silkHelp" id="catchHelp"></div>' +
      button(
        'chime',
        icon('bell') + '<span id="bellLabel">Still time</span>',
        'chime',
        'title="Still time · Space"',
      ),
  )
  last = performance.now()
}
function catching(now) {
  const g = e.hunt
  for (const event of g.events) sound.event(event)
  g.events.length = 0
  drawThread($('silk'), g, e.frame, now * 0.001)
  const set = (id, text) => {
    if ($(id).textContent !== text) $(id).textContent = text
  }
  set('tally', g.got + ' / ' + g.count)
  set('points', g.score + ' points')
  set('minutes', Math.ceil(g.left) + '')
  const bell = $('bellLabel').parentElement
  bell.disabled = g.cooldown > 0 || !g.started
  set(
    'bellLabel',
    g.frozen
      ? 'Still · ' + Math.ceil(g.frozen)
      : g.cooldown
        ? 'Bell · ' + Math.ceil(g.cooldown)
        : 'Still time',
  )
  set('fold', g.life ? g.notice : '')
  $('fold').style.opacity = Math.min(1, g.life * 4)
  set(
    'catchHelp',
    !g.started
      ? g.level
        ? 'Circle the bright moths · Avoid red rings'
        : 'Drag or use arrows to circle the moths'
      : g.time < 6
        ? 'Cross your own trail to close the loop'
        : !g.cooldown
          ? 'Space or bell · Freeze time' + (g.level ? ' & ink' : '')
          : g.level && !g.frozen
            ? 'Keep the red rings out of your loop'
            : 'Several in one loop earn more',
  )
  if (!g.done) return
  const won = g.got === g.count,
    previous = s.moths[plateIndex] || 0
  const [name, , , , , , , letter] = leaves[s.city][plateIndex]
  if (won) {
    s.moths[plateIndex] = Math.max(previous, g.score)
    save()
  }
  sound.event(won ? 'win' : 'bell')
  sound.motor(0, false)
  show(
    'folded',
    mount() +
      left(
        tag(
          g.score +
            ' points &nbsp;·&nbsp; ' +
            (won && g.score > previous ? 'New best' : g.got + ' / ' + g.count + ' caught'),
        ) +
          '<h2>' +
          (won ? name : 'The candle went out') +
          '</h2>' +
          (won
            ? '<blockquote>' + letter + '</blockquote>'
            : '<p>Keep the loops tight. Ring the bell to stop the clock and put the ink to sleep.</p>') +
          '<p class="aside">' +
          (won && plateIndex === 2
            ? 'The letter is whole. You’ve earned a trail of gold in ' + titleCase(s.city) + '.'
            : 'Best loop &nbsp;·&nbsp; ' +
              g.bestLoop +
              ' &emsp; Ink stains &nbsp;·&nbsp; ' +
              g.mistakes) +
          '</p>' +
          (won && plateIndex < 2
            ? btn('platelet-' + (plateIndex + 1), 'Unfold the next page')
            : won
              ? btn('wake', 'Fly with gold')
              : btn('hatch', 'Try again')) +
          '<footer>' +
          button('platelet-' + plateIndex, 'Pages', 'plain') +
          (won ? button('hatch', 'Play again', 'plain') : '') +
          button('wake', 'Back to the city', 'plain') +
          '</footer>',
      ),
  )
  mountPlate(s.city, plateIndex)
}
function still() {
  if (mode !== 'hunt') return
  e.hunt.path.length = 0
  threadPointer = null
  show(
    'still',
    left(
      tag('Paper moths') +
        '<h2>Time suspended</h2><p>Loop around the bright moths and cross your trail. Red rings spoil a loop. Press Space or tap the bell to freeze the moths, ink and clock for three seconds.</p>' +
        btn('rekindle', 'Resume') +
        '<footer>' +
        button('hatch', 'Restart', 'plain') +
        button('wake', 'Back to the city', 'plain') +
        '</footer>',
    ),
  )
}
function aimThread(ev) {
  if (threadPointer !== ev.pointerId) return
  const { width, height, scale } = e.frame
  e.hunt.aim((ev.clientX - width / 2) / scale, (ev.clientY - height / 2) / scale)
}
function wake() {
  e.wake()
  fly()
}

let riverPointer = null
function post() {
  if (active()) return
  show(
    'post',
    left(
      tag((s.city === 'london' ? 'The Thames' : 'The Tagus') + ' &nbsp;·&nbsp; Optional race') +
        '<h2>River dash</h2><p>The blue finch has torn a hole in the mail bag. Catch ' +
        winCount +
        ' of the 21 letters before they hit the water and you can wear the king’s crown.</p>' +
        '<p class="aside">You fly forward on your own. Use the arrow keys to steer and climb, or drag to follow the gold trail. Stay close to each seal for extra points.</p>' +
        (s.postBest
          ? tag('Best &nbsp;·&nbsp; ' + s.postBest + ' points &nbsp;·&nbsp; ' + s.postCount + ' letters')
          : '') +
        btn('dash', 'Race the finch') +
        '<footer>' +
        button('air', 'Back to the city', 'plain') +
        '</footer>',
    ),
  )
}
function dash(resume = false) {
  if (!resume) e.launch()
  sound.event('bell')
  show(
    'river',
    '<div class="objective">' +
      tag((s.city === 'london' ? 'Thames' : 'Tagus') + ' &nbsp;·&nbsp; River dash') +
      '<h3 id="letters"></h3><div id="total"></div></div><nav>' +
      audioBtn() +
      glyph('rest', 'pause', 'Pause · Esc') +
      '</nav>' +
      '<div id="countdown"></div><div id="dashGain"></div><div class="dashFoot"><span>← ↑ ↓ → &nbsp; Steer or drag</span><i><b id="pace"></b></i><span id="chain"></span></div>',
  )
  last = performance.now()
}
function showDash() {
  const g = e.run
  $('letters').textContent = g.got + ' / 21 letters'
  $('total').textContent = g.score + ' points'
  $('chain').textContent = g.chain + ' in a row'
  $('pace').style.width = g.d / 3.14 + '%'
  $('countdown').textContent = g.start > 0 ? Math.ceil(g.start) : g.d < 10 ? 'Fly!' : ''
  $('dashGain').textContent =
    g.result > 0 ? (g.hit ? (g.perfect ? 'Bullseye  ' : '') + '+' + g.gain : 'Miss') : ''
  if (!g.done) return
  const earned = g.got >= winCount
  const record = g.score > (s.postBest || 0)
  s.postBest = Math.max(s.postBest || 0, g.score)
  s.postCount = Math.max(s.postCount || 0, g.got)
  save()
  sound.motor(0, false)
  sound.event(earned ? 'win' : 'bell')
  report(record)
}
function report(record = false) {
  const g = e.run,
    earned = g.got >= winCount
  show(
    'report',
    left(
      tag(
        'River dash &nbsp;·&nbsp; ' + g.score + ' points' + (record ? ' &nbsp;·&nbsp; New best' : ''),
      ) +
        '<h2>' +
        (earned ? 'King of the river' : 'The finch gets away') +
        '</h2><p>You caught ' +
        g.got +
        ' letters, with ' +
        g.peak +
        ' in a row. ' +
        (earned
          ? 'The crown is yours to wear in ' + titleCase(s.city) + '.'
          : s.postCount >= winCount
            ? 'At least you still have your crown.'
            : 'Catch ' + winCount + ' to earn the crown.') +
        '</p>' +
        '<p class="aside">Your best run scored ' +
        s.postBest +
        ' points.</p>' +
        btn('dash', 'Race again') +
        '<footer>' +
        button('air', 'Back to the city', 'plain') +
        button('source-12', icon('book') + ' ' + data().entries[12].title, 'plain') +
        '</footer>',
    ),
  )
}
function rest() {
  if (mode !== 'river') return
  sound.motor(0, false)
  e.steering = null
  riverPointer = null
  show(
    'rest',
    left(
      tag('River dash') +
        '<h2>Catch your breath</h2>' +
        btn('unfreeze', 'Resume') +
        '<footer>' +
        button('dash', 'Restart', 'plain') +
        button('air', 'Back to the city', 'plain') +
        '</footer>',
    ),
  )
}
function air() {
  e.goHome()
  fly()
}
function steerRiver(ev) {
  const box = e.steering
  if (!box || riverPointer !== ev.pointerId) return
  box.z = clamp(box.z - ((ev.clientX - box.mx) * 32) / innerWidth, 63.5, 86.5)
  box.y = clamp(box.y - ((ev.clientY - box.my) * 22) / innerHeight, 1.54, 16)
  box.mx = ev.clientX
  box.my = ev.clientY
}
function guide() {
  e.cruise = false
  e.auto = !e.auto
  if (e.auto) {
    e.aim(target())
    sound.event('swoop')
  }
}
function depart() {
  if (here >= 0 && here < 7) s.from = here
  focus = goal(s, f)
  e.leave(target())
  save()
  sound.event('takeoff')
  fly()
}
function land(i) {
  if (active() || mode !== 'fly' || nearest()?.id !== i) return
  course = null
  autoLocal = false
  delete s.journey
  here = i
  focus = i
  e.land(target())
  sound.event('land')
  lastScore = null
  choice = [0, 0]
  if (!s.found.includes(i)) {
    s.found.push(i)
    save()
  }
  if (i >= 7) return cage()
  if (i === 6) return nest()
  if (i < 3) return story()
  if (s.clues.includes(i - 3)) return readClue()
  lock()
}
const leave = () => button('leave', 'Take flight', 'plain')
const sourceBtn = (i) => button('source-' + i, icon('book') + ' The record', 'plain')
function inspect() {
  e.inside = true
  e.demo = { age: 0, pumps: 0 }
  const a = f.sites[here]
  const labels =
    s.city === 'lisbon'
      ? [
          'Bartolomeu lights the globe before João V.',
          'João V with Maria Ana of Austria.',
          'Joaquim Francisco, the priest’s pupil.',
        ]
      : [
          'John Creed dines with Samuel Pepys.',
          'Hooke, Boyle, Brouncker and the new Fellow.',
          'Pepys and the club at supper.',
        ]
  show(
    'inspect',
    '<div class="peek">' +
      tag('Reconstruction &nbsp;·&nbsp; ' + a.name) +
      '<h3>' +
      labels[here] +
      '</h3>' +
      (a.prop === 'Globe' || a.prop === 'Pump'
        ? button('experiment', a.prop === 'Globe' ? 'Raise the globe' : 'Work the pump', 'primary')
        : '') +
      button('story', icon('back') + ' Return to the sill', 'plain') +
      '</div>',
  )
}
function cage(wrong = false) {
  const bird = target(),
    unlocked = s.heard.length === 3
  const line = f.melodies[here - 7]
  answer = []
  listenIndex = -1
  melodyTime = 0.03
  show(
    'cage',
    left(
      tag('The escaped choir &nbsp;·&nbsp; ' + bird.name) +
        '<h2>' +
        (wrong ? 'Off by a note' : 'Sing for the latch') +
        '</h2>' +
        (unlocked
          ? '<p id="songline">Watch which voice the bird imitates. Then echo the sequence.</p><div class="songkeys">' +
            f.phrases.map((a, i) => button('sing-' + i, chip(i + 1) + a[0])).join('') +
            '</div><div class="songdots">' +
            line.map(() => '<i></i>').join('') +
            '</div><footer>' +
            button('repeat', 'Hear it again', 'plain') +
            leave() +
            '</footer>'
          : '<p>Learn three voices first, then come back to sing this bird out of its cage.</p>' +
            btn('leave', 'Back to the hunt')),
    ),
  )
}
function chirp(i) {
  if (sound.ctx && !mute) sound.peal([523, 659, 784][i], sound.ctx.currentTime + 0.01, 0.16, 0.54)
}
function sing(dt) {
  if (s.heard.length < 3 || melodyTime < 0) return
  melodyTime += dt
  const line = f.melodies[here - 7],
    beat = Math.floor((melodyTime - 0.54) / 0.88)
  if (beat < 0) return
  if (beat >= line.length) {
    melodyTime = -1
    $('songline').textContent = 'Your turn. Tap the voices in the same order or press 1, 2, 3.'
  }
  if (beat < line.length && listenIndex !== beat) {
    listenIndex = beat
    chirp(line[beat])
    speak(line[beat], line[beat], true)
  }
  ui.querySelectorAll('.songkeys button').forEach((b, i) =>
    b.classList.toggle('lit', line[beat] === i && (melodyTime - 0.54) % 0.88 < 0.66),
  )
}
function repeat(i) {
  if (melodyTime >= 0 || s.heard.length < 3) return
  const line = f.melodies[here - 7]
  if (line[answer.length] !== i) {
    sound.event('caught')
    return cage(true)
  }
  chirp(i)
  e.cry()
  answer.push(i)
  ui.querySelectorAll('.songdots i')[answer.length - 1].classList.add('lit')
  if (answer.length === line.length) {
    const a = target()
    if (!s.rescued.includes(here - 7)) s.rescued.push(here - 7)
    sound.event('clue')
    save()
    const perks = [
      'The first bird shortens the wait between dashes.',
      'Two sets of sharp eyes. Your flock can fetch treasures from twice as far away.',
      'All three birds are free. Together you fly faster.',
    ]
    show(
      'read',
      left(
        tag('Flock &nbsp;·&nbsp; ' + s.rescued.length + ' of 3') +
          '<h2>' +
          a.name +
          ' on the wing</h2><p>' +
          perks[s.rescued.length - 1] +
          '</p>' +
          btn('leave', 'Fly together'),
      ),
    )
  }
}
function story() {
  const a = f.sites[here],
    [title, scene, words, clue] = f.scenes[here],
    heard = s.heard.includes(here),
    next = s.heard.length === here
  show(
    'story',
    left(
      tag(a.name + ' &nbsp;·&nbsp; ' + a.person) +
        '<h2>' +
        title +
        '</h2><p>' +
        scene +
        '</p><blockquote>“' +
        words +
        '”</blockquote>' +
        (heard
          ? '<p class="aside">' + clue + '</p>' + btn('leave', 'Back to the sky')
          : next
            ? btn('learn', 'Steal the voice')
            : '<p class="aside">First follow the story to ' +
              f.sites[s.heard.length].name +
              '.</p>' +
              btn('leave', 'Take flight')) +
        '<footer>' +
        sourceBtn(a.entry) +
        button('inspect', 'Peek inside', 'plain') +
        button('hear-' + here, icon('sound') + ' Listen', 'plain') +
        (!heard && next ? leave() : '') +
        '</footer>',
    ),
  )
}
function learn() {
  if (s.heard.length !== here) return
  s.heard.push(here)
  save()
  e.cry()
  speak(here, here, true)
  const phrase = f.phrases[here]
  show(
    'read',
    left(
      tag('Voice ' + s.heard.length + ' of 3 &nbsp;·&nbsp; ' + phrase[0]) +
        '<h2>“' +
        phrase[1] +
        '!”</h2><p>' +
        f.scenes[here][3] +
        '</p>' +
        (s.heard.length === 3
          ? '<p class="aside">Three stops on the courier’s round. At each one, borrow a voice and give an order to get a look at the pouch.</p>'
          : '') +
        btn('leave', 'Fly to ' + f.sites[goal(s, f)].name) +
        '<footer>' +
        sourceBtn(f.sites[here].entry) +
        button('echo-' + here, 'Mimic it again', 'plain') +
        '</footer>',
    ),
  )
}
function lock(fail = '') {
  const a = f.sites[here],
    j = f.jobs[here - 3]
  if (s.heard.length < 3)
    return show(
      'lock',
      left(
        tag(a.name) +
          '<h2>Behind the door</h2><p>' +
          a.person +
          ' is guarding a parcel. You need all three voices to work a trick here.</p>' +
          btn('leave', 'Fly to ' + f.sites[goal(s, f)].name) +
          '<footer>' +
          sourceBtn(a.entry) +
          '</footer>',
      ),
    )
  const wheel = (k, list) =>
    '<div class="wheel">' +
    button('cycle-' + k + '-2', '‹', '', 'aria-label="Previous"') +
    '<span>' +
    tag(k ? 'The words' : 'The voice') +
    list[choice[k]] +
    '</span>' +
    button('cycle-' + k + '-1', '›', '', 'aria-label="Next"') +
    '</div>'
  show(
    'lock',
    left(
      tag(a.name + ' &nbsp;·&nbsp; ' + a.person) +
        '<h2>Throw your voice</h2><blockquote>“' +
        j.hint +
        '”</blockquote>' +
        wheel(
          0,
          f.phrases.map((v) => v[0]),
        ) +
        wheel(
          1,
          f.phrases.map((v) => v[1] + '!'),
        ) +
        (fail ? '<p class="wrong">' + fail + '</p>' : '') +
        btn('say', 'Call through the door') +
        '<footer>' +
        leave() +
        sourceBtn(a.entry) +
        '</footer>',
    ),
  )
}
function say() {
  const j = f.jobs[here - 3]
  e.cry()
  speak(...choice, true)
  if (choice[0] !== j.voice || choice[1] !== j.cmd) {
    s.misses++
    save()
    return lock(
      choice[0] !== j.voice
        ? '“I know that voice. Wrong master.”'
        : '“Yes, yes. But those aren’t the words we agreed!”',
    )
  }
  sound.event('clue')
  heistBrief()
}
function heistBrief() {
  const i = here - 3
  show(
    'read',
    left(
      tag(f.sites[here].name + ' &nbsp;·&nbsp; The house ' + (i === 2 ? 'cats' : 'cat')) +
        '<h2>' +
        ['A light sleeper', 'A draught!', 'Double trouble'][i] +
        '</h2><p>' +
        f.jobs[i].reaction +
        '</p><p class="aside">' +
        [
          'Fly over the letter and bring it back to the blue ring. If the cat gets close, bark like a dog. It takes a few seconds to find your bark again.',
          'Two halves of a letter are blowing across the chart. Catch them in either order. Watch the red circle where the cat is about to land.',
          'Get the little gold key first. Then take the letter and escape. A single bark will scare both cats.',
        ][i] +
        '</p>' +
        btn('steal', 'Onto the table') +
        '<footer>' +
        leave() +
        '</footer>',
    ),
  )
}
function steal() {
  desk = e.heist(here - 3)
  show(
    'heist',
    '<div class="tableHead">' +
      tag(f.sites[here].name) +
      '<h3 id="job"></h3></div>' +
      '<div class="tableSide"><span id="coins"></span>' +
      audioBtn() +
      glyph('break', 'pause', 'Pause · Esc') +
      '</div>' +
      '<span id="aim"></span><span id="puff" hidden></span>' +
      '<div class="tableFoot"><div><span>' +
      chip('W A S D') +
      ' &nbsp;or&nbsp; </span>Tap to fly &nbsp; · &nbsp; Dodge the red circle</div>' +
      button('bark', chip('Space') + '<span id="barkName">Bark like a dog</span>', '', 'id="bark"') +
      '</div>',
  )
  last = performance.now()
}
function pauseDesk() {
  if (!desk || $('break')) return
  e.keys.clear()
  deskPointer = null
  sound.mode('pause', s.city)
  ui.insertAdjacentHTML(
    'beforeend',
    '<div id="break">' +
      left(
        tag(f.sites[here].name) +
          '<h2>Hold still.</h2><p>Swoop over the gold target, then fly back to the blue ring. Bark to frighten the cats. Grab extra coins for a higher score.</p>' +
          btn('continue', 'Keep flying') +
          '<footer>' +
          leave() +
          '</footer>',
      ) +
      '</div>',
  )
}
function resumeDesk() {
  $('break')?.remove()
  sound.mode('heist', s.city)
  last = performance.now()
}
function snatch() {
  const g = desk.g,
    k = here - 3
  s.misses += g.misses
  lastScore = { score: g.score, time: g.time, coins: g.coins, clean: g.misses === 0 }
  if (!(k in s.thefts) || g.score > s.thefts[k].score) s.thefts[k] = lastScore
  if (!s.clues.includes(k)) s.clues.push(k)
  save()
  sound.event('clue')
  readClue()
}
function readClue() {
  const j = f.jobs[here - 3],
    a = f.sites[here]
  const finding = [
    'A bright scrap of wool caught in the clasp. It came off the sleeve of ',
    'On the blotting paper you see an outline pressed in reverse. It can only be ',
    'Two wax crumbs remain on the thread. Fit them together and you get ',
  ][j.trait]
  show(
    'read',
    left(
      tag(a.name + ' &nbsp;·&nbsp; Clue ' + s.clues.length + ' of 3') +
        '<h2>' +
        evidence[j.trait] +
        '</h2><p class="slip">' +
        j.message +
        '</p><p>' +
        finding +
        '<strong>' +
        j.proof +
        '</strong>.</p>' +
        '<p class="aside">' +
        (s.clues.length === 3
          ? f.scheme[2] + ' Find the right courier in the register at your nest.'
          : 'On the back of the slip, a description of the prize. You’re looking for ' +
            f.scheme[1] +
            '.') +
        '</p>' +
        (lastScore
          ? tag(
              (lastScore.clean ? 'Clean escape' : 'Escaped') +
                ' · ' +
                lastScore.coins +
                ' / 3 coins · ' +
                lastScore.score +
                ' points',
            )
          : '') +
        btn('leave', 'Fly to ' + f.sites[goal(s, f)].name) +
        '<footer>' +
        sourceBtn(a.entry) +
        button('papers', 'Case papers', 'plain') +
        button('steal', 'Replay theft', 'plain') +
        '</footer>',
    ),
  )
}
function clues() {
  return s.clues.map((i) => f.jobs[i].proof).join(' &nbsp;·&nbsp; ')
}
function nest() {
  const h = s.finish ? 'A most excellent thief' : s.accused ? 'The key is yours' : 'Home to roost'
  const ready = s.clues.length === 3
  show(
    'nest',
    left(
      tag('The belfry &nbsp;·&nbsp; ' + titleCase(s.city)) +
        '<h2>' +
        h +
        '</h2>' +
        (ready
          ? '<p>' + f.scheme[2] + '</p><p class="aside">' + clues() + '</p>'
          : '<p>A good nest needs three things. A view, an escape route and something belonging to somebody else.</p>') +
        (s.finish
          ? btn('practice', 'Race the bells again')
          : ready
            ? s.accused
              ? btn('brief', 'Take the key')
              : btn('identify', 'Open the register')
            : btn('leave', 'Return to the hunt')) +
        '<footer>' +
        button('loot', icon('gem') + s.loot.length + ' finds', 'plain') +
        button('papers', 'Case papers', 'plain') +
        sourceBtn(f.sites[6].entry) +
        (ready ? leave() : '') +
        '</footer>',
    ),
  )
}
function papers() {
  const slips = s.clues
    .map((i) => {
      const a = f.sites[i + 3],
        j = f.jobs[i],
        score = s.thefts[i]
      return (
        '<article>' +
        tag(a.name) +
        '<h3>' +
        titleCase(j.proof) +
        '</h3><p>' +
        j.message +
        '</p>' +
        (score
          ? '<small>Best theft &nbsp;·&nbsp; ' +
            score.score +
            ' pts &nbsp;·&nbsp; ' +
            score.coins +
            '/3 coins</small>'
          : '') +
        '</article>'
      )
    })
    .join('')
  const voices = s.heard
    .map((i) => {
      const a = f.sites[i],
        phrase = f.phrases[i]
      return (
        '<article>' +
        tag(a.person) +
        '<h3>“' +
        phrase[1] +
        '!”</h3><p>' +
        f.scenes[i][3] +
        '</p>' +
        button('echo-' + i, icon('sound') + ' Mimic', 'plain') +
        '</article>'
      )
    })
    .join('')
  show(
    'papers',
    panel(
      'Case papers &nbsp;·&nbsp; ' + titleCase(s.city) + ' &nbsp;·&nbsp; ' + s.seed,
      '<h2>' +
        (s.clues.length ? f.scheme[0] : 'What I overheard') +
        '</h2>' +
        (slips ? '<div class="scraps">' + slips + '</div>' : '') +
        (voices
          ? '<div class="scraps voices">' + voices + '</div>'
          : '<p>Follow the gold label to learn your first voice.</p>') +
        '<footer>' +
        backBtn() +
        button('study', 'Study the couriers', 'plain') +
        '</footer>',
      'ledger archive',
    ),
  )
}
function identify(message = '', study = false) {
  const list = f.registry
    .map(({ id, name, signs }) => {
      const desc = signs.map((v) => v.replace(/^(an? )/, '')).join(' · ')
      const out = s.ruledOut.includes(id)
      return button(
        (study ? 'ruleout-' : 'accuse-') + id,
        cameo(s.city, id) + '<span>' + name + '</span><small>' + desc + '</small>',
        'portrait' + (out ? ' struck' : ''),
        'aria-label="' + name + ', ' + desc + (out ? ', crossed out' : '') + '" title="' + desc + '"',
      )
    })
    .join('')
  const top = study ? 'Who still fits?' : 'Whose key will you steal?'
  show(
    study ? 'study' : 'register',
    panel(
      'The private register &nbsp;·&nbsp; ' + (s.clues.length ? f.scheme[0] : titleCase(s.city)),
      '<h2>' +
        top +
        '</h2><div class="charge">' +
        (clues() || 'The stolen papers will bear traces of the courier.') +
        '</div>' +
        (study
          ? '<p>Tap a portrait to cross it off or restore it. Choose the courier at the belfry.</p>'
          : '') +
        '<div class="portraits">' +
        list +
        '</div><footer>' +
        (study ? backBtn() : button('nest', 'Back to the nest', 'plain')) +
        button('descriptions', 'Show descriptions', 'plain') +
        (!study ? button('papers', 'Case papers', 'plain') : '') +
        '<strong role="status">' +
        message +
        '</strong></footer>',
      'ledger registry',
    ),
  )
}
function ruleout(i) {
  if (mode !== 'study') return
  const marked = s.ruledOut.includes(i)
  if (marked) s.ruledOut = s.ruledOut.filter((v) => v !== i)
  else s.ruledOut.push(i)
  const b = ui.querySelector('[data-do="ruleout-' + i + '"]')
  b.classList.toggle('struck', !marked)
  b.setAttribute(
    'aria-label',
    b.getAttribute('aria-label').replace(', crossed out', '') + (marked ? '' : ', crossed out'),
  )
  save()
}
function accuse(i) {
  if (i !== f.culprit) {
    if (!s.ruledOut.includes(i)) s.ruledOut.push(i)
    s.misses++
    sound.event('caught')
    save()
    return identify('Wrong pocket. Check the three clues.')
  }
  s.accused = true
  sound.event('clue')
  save()
  brief(false)
}
function brief(training = false) {
  practice = training
  const name = f.registry.find((v) => v.id === f.culprit).name
  show(
    'nest',
    left(
      tag(training ? 'Time trial &nbsp;·&nbsp; optional' : 'The courier &nbsp;·&nbsp; ' + name) +
        '<h2>' +
        f.scheme[0] +
        '</h2><p>' +
        (training
          ? 'The rooftops are yours. Your best time on this route is ' +
            (s.best || 0).toFixed(1) +
            ' seconds.'
          : 'The key turns. Inside you find ' + f.scheme[1] + '. ' + f.scheme[3]) +
        '</p><p class="aside">Beat the bells. Fly through eight gold rings in 60 seconds. Cry for a burst of speed or tap Q to follow the wind. Aim for each ring’s centre.</p>' +
        btn('race', 'Take flight') +
        '<footer>' +
        button('nest', 'Back to the nest', 'plain') +
        '</footer>',
    ),
  )
}
function race() {
  elapsed = 0
  duration = 60
  e.chase = 0
  e.start(target())
  sound.event('bell')
  fly()
  note('Eight rings. Follow the gold. Press Q for help.', 2800)
}
function caught() {
  e.chase = -1
  here = 6
  e.land(f.sites[6])
  s.misses++
  save()
  sound.event('caught')
  show(
    'caught',
    left(
      tag('The bells are ringing') +
        '<h2>Back to the belfry</h2><p>You lost the wind. The key is still in your beak. Tap Q to follow the rings or use W to fly and F for a dash.</p>' +
        btn('race', 'Try the chase again') +
        '<footer>' +
        button('nest', 'Back to the nest', 'plain') +
        '</footer>',
    ),
  )
}
function raceWin() {
  e.chase = -1
  here = 6
  focus = 6
  e.land(f.sites[6])
  sound.event('win')
  s.best = Math.min(s.best || Infinity, elapsed)
  if (!practice) s.pending = elapsed
  save()
  if (practice)
    return show(
      'ending',
      left(
        tag('A clean escape') +
          '<h2>' +
          elapsed.toFixed(1) +
          ' seconds</h2><p>Your best time with this wind is ' +
          s.best.toFixed(1) +
          ' seconds.</p>' +
          btn('race', 'Again') +
          '<footer>' +
          button('nest', 'Home', 'plain') +
          '</footer>',
      ),
    )
  spoils()
}
function spoils() {
  show(
    'ending',
    left(
      tag(elapsed.toFixed(1) + ' seconds &nbsp;·&nbsp; The bells fall silent') +
        '<h2>The spoils</h2><p>Below you a crowd is gathering. One good cry, and the whole street could hear the fraud. Or keep ' +
        f.scheme[1] +
        ' under your wing and trade it for a favour.</p>' +
        btn('finish-public', 'Tell the street') +
        btn('finish-private', 'Bargain for the birds'),
    ),
  )
}
function finish(how) {
  s.finish = how
  delete s.pending
  s.from = 6
  save()
  const second = get(s.city === 'lisbon' ? 'london' : 'lisbon')?.finish
  show(
    'end',
    left(
      tag(titleCase(s.city) + ' &nbsp;·&nbsp; ' + f.scheme[0]) +
        '<h2>' +
        (how === 'public' ? 'The town crier' : 'An open cage') +
        '</h2><p>' +
        (how === 'public' ? f.scheme[4] : f.scheme[5]) +
        '</p><p class="aside">' +
        (second
          ? 'Both cities are yours. In Lisbon, a copyist wrote of papagaios. In London, Lady Batten kept a bird that knew an old friend on sight.'
          : 'Your flight took ' +
            s.best.toFixed(1) +
            ' seconds. You brought home ' +
            s.loot.length +
            ' of eight treasures.') +
        '</p>' +
        btn('roam', 'Fly free') +
        '<footer>' +
        button('menu', 'Change city', 'plain') +
        button('reset', 'Another plot', 'plain') +
        button('book', 'The record', 'plain') +
        '</footer>',
    ),
  )
}
function help() {
  show(
    'help',
    panel(
      'The King’s Parrot &nbsp;·&nbsp; Flight school',
      '<h2>Borrow three voices.</h2><p>Follow the gold label, then perch when prompted. Learn what each person says. At three guarded doors, use the arrows to put one person’s words in another’s mouth. Steal the clues. Name the courier in your belfry.</p>' +
        '<div class="manual">' +
        [
          ['W', 'Fly forward'],
          ['A D', 'Bank left or right'],
          ['S', 'Brake and back up'],
          ['Space', 'Climb or bark on a table'],
          ['Shift', 'Dive and accelerate'],
          ['E', 'Perch near a window'],
          ['F', 'Cry and dash'],
          ['Q', 'Follow the wind'],
          ['G', 'Cruise without holding W'],
          ['B', 'Open the country post'],
          ['T', 'Return to the city'],
          ['R', 'Race the blue finch'],
          ['N', 'Catch paper moths by moonlight'],
          ['L', 'Change the light in free flight'],
          ['V', 'Explore the city from above'],
          ['M', 'Choose a perch'],
          ['J', 'Read the field book'],
          ['K', 'Review the case papers'],
          ['Esc', 'Pause or go back'],
          ['H', 'Hide the flight display'],
        ]
          .map(([k, v]) => '<span>' + hint(k, v) + '</span>')
          .join('') +
        '</div>' +
        '<p>On a table, use the arrow keys or tap where you want to fly. Fly over the letter and return to your blue ring. Press Space to bark. Each optional coin earns 300 points. A fast getaway and fewer catches earn more. Revisit a window to beat your score.</p><p>Gold diamonds mark finds. After learning three voices, visit a music note on the map and echo the bird’s calls. Freed birds shorten your dash cooldown, carry nearby finds to you and speed up flight.</p><p>Drag sideways to steer. Q follows the selected perch or the gold rings until you take control. On touch screens, drag the left stick forward and sideways. Use the arrows to change height. Touch the gold label for a guided glide.</p>' +
        backBtn(),
      'ledger',
    ),
  )
}
function currentView() {
  const name = mode,
    opening = shelf
  const restore = {
    title: menu,
    fly,
    pause,
    story,
    lock,
    read: () => (here < 3 ? story() : readClue()),
    nest,
    register: identify,
    report,
    survey,
    map,
    end: () => finish(s.finish),
    book: () => book(...opening),
    loot,
  }
  return restore[name] || (() => (here >= 0 ? depart() : fly()))
}
function book(city, index = 0) {
  shelf = [city, index]
  const d = chronicles[city],
    entry = d.entries[index]
  const list = d.entries
    .map((item, i) =>
      button(
        'entry-' + city + '-' + i,
        '<i>' + String(i + 1).padStart(2, '0') + '</i> ' + item.title,
        i === index ? 'picked' : '',
      ),
    )
    .join('')
  const sources = entry.refs
    .map(
      (i) =>
        '<a href="' +
        d.sources[i].url +
        '" target="_blank" rel="noopener noreferrer">' +
        d.sources[i].title +
        ' ↗</a>',
    )
    .join('')
  const local = s?.city === city
  const desc =
    city === 'lisbon'
      ? 'The flight follows Leitão Ferreira. The trials have conflicting dates. Joaquim’s visit, the other conversations and the couriers are invented.'
      : 'Pepys’s route and the Company orders come from separate records. The conversations, fraud and link between the two crowns are invented.'
  show(
    'book',
    panel(
      'Field book &nbsp; / &nbsp; ' + d.date,
      '<div class="book"><aside>' +
        tag(titleCase(city)) +
        list +
        '</aside><article>' +
        tag(entry.place) +
        '<h2>' +
        entry.title +
        '</h2><p>' +
        entry.body +
        '</p><div class="sources">' +
        sources +
        '</div><p class="smallprint">' +
        d.calendar +
        ' ' +
        desc +
        ' The map compresses the streets. Buildings, people and rooms are artistic reconstructions.</p><footer>' +
        button(
          'entry-' + (city === 'lisbon' ? 'london' : 'lisbon') + '-0',
          city === 'lisbon' ? 'London, 1665' : 'Lisbon, 1709',
          'plain',
        ) +
        (local ? button('loot', icon('gem') + ' Finds', 'plain') : '') +
        button(
          'entry-' + city + '-' + ((index + 1) % d.entries.length),
          'Next ' + icon('arrow'),
          'plain',
        ) +
        '</footer></article></div>',
      'ledger archive',
    ),
  )
}
function loot() {
  const list = trinkets[s.city]
    .map((a, i) =>
      s.loot.includes(i)
        ? button(
            'trinket-' + a.entry,
            '<strong>' + a.name + ' ↗</strong><small>' + a.body + '</small>',
            'find',
          )
        : '<div class="find empty">' + icon('gem') + ' Still out there</div>',
    )
    .join('')
  show(
    'loot',
    panel(
      'Belfry &nbsp;·&nbsp; ' + s.loot.length + ' of 8',
      '<h2>The things I keep</h2><p>Look for gold diamonds on the map. Fly close to collect them. Each find opens a page of the field book.</p><div class="candidates">' +
        list +
        '</div>' +
        backBtn(),
      'ledger',
    ),
  )
}
function survey() {
  if (active()) return
  if (!e.survey) {
    const p = e.pos
    const origin = outside(s.city, p.x, p.z) ? { x: p.x, z: p.z, yaw: e.yaw } : null
    e.survey = newSurvey(s.city, e.light ?? 0, origin, e.world.ground)
  }
  const v = e.survey
  v.pointers.clear()
  show(
    'survey',
    '<div id="look"></div><div class="objective">' +
      tag(titleCase(s.city) + ' &nbsp;·&nbsp; ' + data().date.split(', ')[1]) +
      '<h3 id="district">' +
      v.name +
      '</h3></div><nav>' +
      glyph('source-13', 'book', 'About this plan') +
      glyph('map', 'map', 'City map · M') +
      glyph('air', 'cross', 'Back to flight · V') +
      '</nav><div class="surveyBottom">' +
      '<div class="viewSwitch">' +
      button('plate-0', '‹', '', 'aria-label="Previous view"') +
      '<span id="plates">' +
      (v.index + 1) +
      ' / ' +
      v.list.length +
      '</span>' +
      button('plate-1', '›', '', 'aria-label="Next view"') +
      '</div>' +
      '<div class="guideText">Drag to orbit &nbsp;·&nbsp; Scroll to zoom &nbsp;·&nbsp; Arrows to pan &nbsp;·&nbsp; H to hide</div>' +
      '<div class="viewSwitch">' +
      button('enlarge-0', '−', '', 'aria-label="Zoom out"') +
      button('enlarge-1', '+', '', 'aria-label="Zoom in"') +
      button(
        'zenith',
        icon('survey'),
        '',
        'title="Look straight down" aria-label="Look straight down"',
      ) +
      button('sunlight', icon('sun'), '', 'title="Change the light" aria-label="Change the light"') +
      '</div></div>',
  )
  controlSurvey(v, $('look'))
  last = performance.now()
}
function map(cityOnly = false) {
  if (!cityOnly && !active() && !e.survey && (course || outside(s.city, e.pos.x, e.pos.z)))
    return region()
  show(
    'map',
    panel(
      'Flight chart &nbsp;·&nbsp; ' + titleCase(s.city),
      '<canvas width="1280" height="850" id="plan" aria-label="Map of the playable city"></canvas><footer><span>' +
        (active() ? 'Follow the rings' : 'Select a perch') +
        ' &nbsp; · &nbsp; ◆ Finds &nbsp; · &nbsp; ♪ Birds</span>' +
        (!active()
          ? button('region', 'Country post', 'plain') +
            button('survey', icon('survey') + ' Bird’s-eye view', 'plain')
          : '') +
        button('source-13', 'About the plan', 'plain') +
        button('back', 'Resume', 'plain') +
        '</footer>',
      'map',
    ),
  )
  hits = chart(
    $('plan'),
    s.city,
    f.sites,
    e.pos,
    e.yaw,
    active() ? -1 : focus,
    e.loot,
    active() ? f.route.slice(e.chase) : [],
    active() ? [] : e.cages.filter((a) => !s.rescued.includes(a.id - 7)),
  )
  $('plan').onclick = (ev) => {
    if (active()) return
    const b = $('plan').getBoundingClientRect(),
      u = (1280 * (ev.clientX - b.x)) / b.width,
      v = (850 * (ev.clientY - b.y)) / b.height
    const a = hits.find((o) => {
      const [l, t, r, b] = o.bounds
      return (u >= l && u <= r && v >= t && v <= b) || Math.hypot(o.x - u, o.y - v) < 29
    })
    if (a) {
      e.survey = null
      course = null
      autoLocal = false
      focus = a.id
      e.auto = false
      e.aim(target())
      fly()
      note('Heading for ' + target().name)
    }
  }
}
function pause() {
  keepPosition()
  if (!s || !e) return
  history = []
  show(
    'pause',
    panel(
      'Flight suspended &nbsp;·&nbsp; Plot ' + s.seed,
      '<h2>' +
        f.scheme[0] +
        '</h2><p>' +
        data().intro +
        '</p>' +
        '<p class="aside">' +
        (s.clues.length ? clues() : jobName()) +
        '</p>' +
        btn('resume', 'Resume') +
        '<div class="prefs">' +
        button('help', 'Controls', 'plain') +
        button('book', 'Field book', 'plain') +
        button('papers', 'Case papers', 'plain') +
        button('light', 'Light · ' + lights[lightIndex], 'plain') +
        (s.moths[2] ? button('gold', 'Gold trail ' + (s.hideGold ? 'off' : 'on'), 'plain') : '') +
        button('voices', 'Voices ' + (voices ? 'on' : 'off'), 'plain') +
        button(
          'quality',
          'Graphics ' + (quality > 1 ? 'fine' : quality < 1 || low ? 'light' : 'standard'),
          'plain',
        ) +
        button('reset', 'New plot', 'plain') +
        button('menu', 'Title screen', 'plain') +
        '</div><p class="smallprint">Each city saves separately in this browser. A chase restarts from the belfry. Spoken phrases use local device voices when available.</p>',
      'pause',
    ),
  )
}
function confirmReset() {
  show(
    'confirm',
    panel(
      'A change of wind',
      '<h2>Another plot?</h2><p>This replaces your ' +
        titleCase(s.city) +
        ' progress, finds and time with a fresh case. The other city keeps its save.</p>' +
        btn('reset-yes', 'Start another case') +
        backBtn(),
    ),
  )
}
function routine(a) {
  if (!a) return
  const [cmd, s1, s2] = a.split('-'),
    i = Number(s1)
  if (cmd !== 'audio') sound.event('click')
  switch (cmd) {
    case 'region':
      return region()
    case 'citychart':
      return map(true)
    case 'recall':
      return recall()
    case 'visit':
      return visit(i)
    case 'sail':
      return setSail()
    case 'greet': {
      const v = nearest()
      if (mode === 'fly' && v?.outpost) return callOn(v)
      return
    }
    case 'another':
      return callOn(guest)
    case 'takewing':
      return takeWing()
    case 'carry':
      return takeWing(true)
    case 'repeatword':
      return repeatWord(i)
    case 'papers':
      stack(currentView())
      return papers()
    case 'study':
      stack(papers)
      return identify('', true)
    case 'ruleout':
      return ruleout(i)
    case 'descriptions': {
      const seen = ui.querySelector('.portraits').classList.toggle('described')
      ui.querySelector('[data-do="descriptions"]').textContent = seen
        ? 'Hide descriptions'
        : 'Show descriptions'
      return
    }
    case 'cabinet':
      return collection()
    case 'platelet':
      return collection(i)
    case 'hatch':
      return hatch()
    case 'chime':
      return e.hunt.bell()
    case 'still':
      return still()
    case 'rekindle':
      return hatch(true)
    case 'wake':
      return wake()
    case 'light':
      return cycleLight()
    case 'gold':
      s.hideGold = !s.hideGold
      save()
      return pause()
    case 'post':
      return post()
    case 'air':
      return air()
    case 'dash':
      return dash()
    case 'rest':
      return rest()
    case 'unfreeze':
      return dash(true)
    case 'city':
      return start(s1)
    case 'loading':
      return
    case 'menu':
      return menu()
    case 'audio':
      mute = !mute
      put('mute', mute)
      sound.mute(mute)
      if (mute) window.speechSynthesis?.cancel()
      document.querySelector('[data-do="audio"]').outerHTML = audioBtn()
      return
    case 'voices':
      voices = !voices
      put('voice', voices)
      pause()
      return
    case 'quality':
      quality = low ? 1 : quality === 1 ? 1.5 : quality > 1 ? 0.62 : 1
      low = false
      streak = 0
      put('quality', quality)
      e.setQuality(quality)
      return pause()
    case 'help':
      stack(currentView())
      return help()
    case 'back':
      return back()
    case 'pause':
      return pause()
    case 'resume':
      return fly()
    case 'survey':
      return survey()
    case 'enlarge':
      return e.survey.zoom(i ? 0.8 : 1.25)
    case 'plate': {
      const v = e.survey
      v.select(v.index + (i ? 1 : -1))
      $('plates').textContent = v.index + 1 + ' / ' + v.list.length
      return
    }
    case 'zenith': {
      const v = e.survey
      if (v.goal.pitch > 1.54) v.select(v.index)
      else {
        v.goal.pitch = 1.555
        v.goal.yaw = 0
      }
      return
    }
    case 'sunlight': {
      const v = e.survey
      v.light = v.light > 0.55 ? 0 : 1
      return
    }
    case 'map':
      return map()
    case 'book':
    case 'archive':
    case 'source':
      stack(currentView())
      return book(s?.city || 'lisbon', i || 0)
    case 'entry':
      return book(s1, Number(s2))
    case 'loot':
      stack(currentView())
      return loot()
    case 'trinket':
      stack(loot)
      return book(s.city, i)
    case 'guide':
      return guide()
    case 'land':
      return land(i)
    case 'leave':
      return depart()
    case 'hear':
    case 'echo':
      e.cry()
      return speak(i, i, cmd === 'echo')
    case 'learn':
      return learn()
    case 'inspect':
      return inspect()
    case 'experiment': {
      const b = ui.querySelector('[data-do=experiment]')
      if (f.sites[here].prop === 'Globe') {
        e.demo.age = 0.01
        sound.event('swoop')
        b.textContent = 'Raise it again'
        ui.querySelector('.peek h3').textContent =
          'Leitão Ferreira describes a gentle rise and fall. The wooden cup comes from an account of an earlier test.'
      } else {
        e.demo.pumps = (e.demo.pumps + 1) % 5
        sound.event(e.demo.pumps === 4 ? 'swoop' : 'flap')
        b.textContent = e.demo.pumps === 4 ? 'Relight the candle' : 'Work the pump'
        ui.querySelector('.peek h3').textContent = [
          'The light burns under glass.',
          'The wick flickers.',
          'Another stroke.',
          'A thread of flame.',
          'The flame dies sooner when the air is drawn out. The stroke count is invented.',
        ][e.demo.pumps]
      }
      return
    }
    case 'story':
      e.inside = false
      return story()
    case 'repeat':
      return cage()
    case 'sing':
      return repeat(i)
    case 'cycle':
      choice[i] = (choice[i] + Number(s2)) % 3
      return lock()
    case 'say':
      return say()
    case 'steal':
      return steal()
    case 'bark':
      if (!$('break')) desk.g.bark()
      return
    case 'break':
      return pauseDesk()
    case 'continue':
      return resumeDesk()
    case 'nest':
      return nest()
    case 'identify':
      return identify()
    case 'accuse':
      return accuse(i)
    case 'brief':
    case 'practice':
      return brief(cmd === 'practice')
    case 'race':
      return race()
    case 'finish':
      return finish(s1)
    case 'roam':
      return depart()
    case 'reset':
      if (s1 === 'yes') return start(s.city, true)
      stack(currentView())
      return confirmReset()
  }
}
ui.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-do]')
  if (!b) return
  unlock()
  routine(b.dataset.do)
})
window.addEventListener('keydown', (ev) => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  const k = ev.code
  if (k === 'Tab') return
  if (k === 'Enter' && ev.target.closest('button,a')) return
  if (
    ['Space', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(k) &&
    ['fly', 'survey', 'river', 'heist', 'lock', 'hunt'].includes(mode)
  )
    ev.preventDefault()
  if (ev.repeat) return
  unlock()
  if (mode === 'hunt') {
    if (k === 'Escape') return still()
    if (k === 'Space') return e.hunt.bell()
    e.keys.add(k)
    return
  }
  if (mode === 'still' && k === 'Escape') return hatch(true)
  if ((mode === 'cabinet' || mode === 'folded') && k === 'Escape') return wake()
  if (mode === 'survey') {
    if (k === 'Escape' || k === 'KeyV') return fly()
    if (k === 'KeyM') return map()
    if (k === 'KeyH') document.body.classList.toggle('cinema')
    if (k === 'KeyJ') return routine('source-13')
    if (k === 'BracketLeft' || k === 'BracketRight')
      return routine(k === 'BracketLeft' ? 'plate-0' : 'plate-1')
    if (k === 'Space') return routine('sunlight')
    e.keys.add(k)
    return
  }
  if (mode === 'map' && k === 'KeyV' && !active()) return survey()
  if (mode === 'river') {
    if (k === 'Escape') rest()
    else e.keys.add(k)
    return
  }
  if ((mode === 'post' || mode === 'report') && k === 'Escape') return air()
  if (mode === 'rest' && k === 'Escape') return dash(true)
  if (mode === 'heist') {
    if ($('break')) {
      if (k === 'Escape' || k === 'Enter') resumeDesk()
    } else if (k === 'Escape') pauseDesk()
    else if (['Space', 'KeyE', 'KeyF'].includes(k)) desk.g.bark()
    else e.keys.add(k)
    return
  }
  if (k === 'Escape' && mode === 'inspect') {
    e.inside = false
    story()
    return
  }
  if (k === 'Escape') {
    document.body.classList.remove('cinema')
    if (mode === 'fly') pause()
    else back()
    return
  }
  if (mode === 'region') {
    if (k === 'KeyB' || k === 'KeyM') return back()
    if (k === 'KeyT') return recall()
    if (/^Digit[1-8]$/.test(k)) return visit(+k.at(-1) - 1)
  }
  if (mode === 'guest' && /^Digit[123]$/.test(k) && s.postbag) return repeatWord(+k.at(-1) - 1)
  if (mode === 'title') {
    if (k === 'Digit1' || k === 'Enter') start('lisbon')
    if (k === 'Digit2') start('london')
    return
  }
  if (mode === 'fly') {
    e.keys.add(k)
    if (k === 'KeyS' || k === 'ArrowDown') e.cruise = false
    if (!active()) {
      if (k === 'KeyG') return setSail()
      if (k === 'KeyB') return region()
      if (k === 'KeyT') return recall()
      if (k === 'KeyE' && nearest()?.outpost) return callOn(nearest())
    }
    if (k === 'KeyV' && !active()) return survey()
    if (k === 'KeyK' && !active()) return routine('papers')
    if (k === 'KeyN' && !active()) return collection()
    if (k === 'KeyL' && !active()) return cycleLight()
    if (k === 'KeyR' && !active()) return post()
    if (k === 'KeyM') map()
    if (k === 'KeyJ') routine('book')
    if (k === 'KeyH') document.body.classList.toggle('cinema')
    if (k === 'KeyQ') guide()
    if (k === 'KeyF') e.cry()
    if (k === 'KeyE' && nearest()) land(nearest().id)
    return
  }
  if ((mode === 'papers' || mode === 'study') && k === 'KeyK') return back()
  if (mode === 'map' && k === 'KeyB' && !active()) return region()
  if ((mode === 'map' && k === 'KeyM') || (mode === 'book' && k === 'KeyJ')) return back()
  if (mode === 'cage' && /^Digit[123]/.test(k)) return repeat(Number(k.slice(-1)) - 1)
  if (mode === 'lock' && s.heard.length === 3 && k.startsWith('Arrow')) {
    routine(
      'cycle-' +
        (['ArrowUp', 'ArrowDown'].includes(k) ? 0 : 1) +
        '-' +
        (['ArrowUp', 'ArrowRight'].includes(k) ? 1 : 2),
    )
    return
  }
  if (['KeyE', 'Enter'].includes(k)) ui.querySelector('.primary')?.click()
})
window.addEventListener('keyup', (ev) => e?.keys.delete(ev.code))
let drag = null,
  stick = null
window.addEventListener('pointerdown', (ev) => {
  if (mode === 'hunt' && !ev.target.closest('button')) {
    threadPointer = ev.pointerId
    e.hunt.path.length = 0
    ev.target.setPointerCapture(ev.pointerId)
    aimThread(ev)
    return
  }
  if (mode === 'river' && !ev.target.closest('button')) {
    riverPointer = ev.pointerId
    e.steering = { z: e.run.z, y: e.run.y, mx: ev.clientX, my: ev.clientY }
    return
  }
  if (mode === 'heist' && !$('break') && !ev.target.closest('button')) {
    deskPointer = ev.pointerId
    desk.point(ev.clientX, ev.clientY)
    return
  }
  if (mode !== 'fly') return
  unlock()
  const btn = ev.target.closest('button')?.dataset.do
  if (btn === 'cry') e.cry()
  if (btn === 'ascend' || btn === 'descend') {
    liftPointer = ev.pointerId
    e.lift = btn === 'ascend' ? 1 : -1
    e.auto = false
    ev.target.setPointerCapture(ev.pointerId)
  }
  if (ev.target.closest('#stick')) {
    const b = $('stick').getBoundingClientRect()
    stick = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: ev.pointerId }
    $('stick').setPointerCapture(stick.id)
    move(ev)
  } else if (!btn) {
    drag = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, mouse: ev.pointerType === 'mouse' }
    ev.target.setPointerCapture(ev.pointerId)
    e.drive = true
  }
})
function move(ev) {
  if (mode === 'hunt') return aimThread(ev)
  if (mode === 'river') return steerRiver(ev)
  if (mode === 'heist' && ev.pointerId === deskPointer) desk.point(ev.clientX, ev.clientY)
  if (mode !== 'fly') return
  if (drag && ev.pointerId === drag.id) {
    e.turn(ev.clientX - drag.x)
    if (drag.mouse) {
      const rise = (drag.y - ev.clientY) / Math.min(124, innerHeight * 0.17)
      e.lift = clamp(Math.sign(rise) * Math.max(0, Math.abs(rise) - 0.08), -1, 1)
    }
    drag.x = ev.clientX
  }
  if (stick && stick.id === ev.pointerId) {
    const x = clamp((ev.clientX - stick.x) / 35, -1, 1),
      y = clamp((ev.clientY - stick.y) / 35, -1, 1)
    e.stick = Math.abs(x) < 0.13 ? 0 : x
    e.drive = y < 0.15
    e.auto = false
    if (y > 0.35) e.keys.add('KeyS')
    else e.keys.delete('KeyS')
    $('stick').firstChild.style.transform = 'translate(' + x * 28 + 'px,' + y * 28 + 'px)'
  }
}
window.addEventListener('pointermove', move)
for (const evName of ['pointerup', 'pointercancel'])
  window.addEventListener(evName, (ev) => {
    if (!e) return
    if (ev.pointerId === threadPointer) threadPointer = null
    if (ev.pointerId === riverPointer) riverPointer = null
    if (ev.pointerId === deskPointer) deskPointer = null
    if (ev.pointerId === drag?.id) {
      if (drag.mouse) e.lift = 0
      drag = null
      e.drive = false
    }
    if (ev.pointerId === stick?.id) {
      stick = null
      e.stick = 0
      e.drive = false
      e.keys.delete('KeyS')
      if ($('stick')) $('stick').firstChild.style.transform = ''
    }
    if (ev.pointerId === liftPointer) {
      e.lift = 0
      liftPointer = null
    }
  })
window.addEventListener('blur', () => {
  if (mode === 'hunt') still()
  if (mode === 'fly') pause()
  if (mode === 'river') rest()
  if (mode === 'heist') pauseDesk()
  e?.keys.clear()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'hunt') still()
  if (document.hidden && mode === 'fly') pause()
  if (document.hidden && mode === 'river') rest()
  if (document.hidden && mode === 'heist') pauseDesk()
  sound.levels()
})
sound.mute(mute)
window.speechSynthesis?.getVoices()
menu()
const lab =
  labCity &&
  installLab(
    () => ({
      engine: e,
      mode,
      seed: s?.seed,
      near: e && nearest()?.name,
      objective: e && target()?.name,
      delivered: s?.delivered || 0,
    }),
    (ms, draw) => tick(last + ms, token, draw),
  )
if (labCity) start(labCity)
