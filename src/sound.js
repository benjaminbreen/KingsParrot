// Two original divisions over repeating basses. The Lisbon tune moves in
// three, the London tune in two groups of three. Each measure lasts twelve
// ticks. Zero in the melody is a rest, a repeated pitch sustains its note.
const scores = {
  lisbon: {
    step: 0.148,
    bass: [45, 40, 45, 43, 48, 43, 45, 40, 45, 40, 45, 43, 48, 43, 40, 45],
    chords: {
      45: [57, 60, 64, 69],
      40: [56, 59, 64, 68],
      43: [55, 59, 62, 67],
      48: [55, 60, 64, 67],
    },
    tune: [
      [76, 76, 76, 77, 76, 74],
      [72, 71, 71, 68, 69, 71],
      [72, 72, 72, 76, 76, 79],
      [77, 76, 74, 74, 71, 74],
      [76, 76, 72, 72, 0, 67],
      [69, 71, 74, 72, 71, 67],
      [69, 71, 72, 74, 76, 77],
      [76, 76, 76, 76, 0, 0],
      [81, 81, 81, 79, 77, 76],
      [74, 72, 71, 68, 69, 71],
      [72, 76, 79, 76, 72, 69],
      [71, 74, 77, 74, 71, 67],
      [67, 72, 76, 79, 76, 72],
      [74, 74, 71, 72, 74, 76],
      [72, 71, 69, 68, 71, 68],
      [69, 69, 69, 69, 0, 0],
    ],
    broken: [0, 2, 1, 3, 2, 1],
    steps: [0, 2, 4, 6, 8, 10],
    scale: [0, 2, 3, 5, 7, 8, 11],
    key: 69,
  },
  london: {
    step: 0.132,
    bass: [38, 41, 43, 45, 38, 46, 45, 38, 41, 48, 46, 45, 43, 38, 45, 38],
    chords: {
      38: [53, 57, 62, 65],
      41: [53, 57, 60, 65],
      43: [55, 58, 62, 67],
      45: [52, 57, 61, 64],
      46: [53, 58, 62, 65],
      48: [55, 60, 64, 67],
    },
    tune: [
      [69, 74, 77, 76, 74, 69],
      [72, 72, 69, 65, 65, 69],
      [70, 74, 79, 77, 76, 74],
      [76, 76, 73, 69, 69, 0],
      [81, 81, 77, 74, 76, 77],
      [74, 72, 70, 65, 65, 67],
      [69, 73, 76, 79, 77, 76],
      [74, 74, 74, 74, 0, 0],
      [72, 69, 65, 69, 72, 77],
      [76, 76, 72, 67, 69, 70],
      [74, 74, 70, 65, 70, 74],
      [73, 76, 81, 79, 77, 76],
      [77, 76, 74, 79, 77, 76],
      [77, 74, 69, 65, 67, 69],
      [70, 69, 67, 69, 73, 76],
      [74, 74, 74, 74, 0, 69],
    ],
    broken: [1, 3, 2, 1, 2, 3],
    steps: [0, 2, 4, 6, 8, 10],
    scale: [0, 2, 3, 5, 7, 8, 11],
    key: 62,
  },
}
const clamp = (n) => Math.max(0, Math.min(1, n))
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12)
const silence = 0.00001
const levels = { title: 0.88, fly: 0.81, pause: 0, dialog: 0.21, chase: 1, heist: 0.89, end: 0.78 }
const pano = (n) => (Math.random() * 2 - 1) * n

// A chromatic descent for the cats. Each bar has a bass pair, an offbeat
// double stop and a little three-note answer for the reed, all in semitones.
const caper = [
  [0, 7, 3, 7, 0, 3, 7],
  [-1, 7, 2, 7, 8, 7, 2],
  [-2, 7, 3, 7, 3, 0, -2],
  [-3, 5, 0, 5, -3, 0, 5],
  [-4, 5, 0, 5, 8, 5, 0],
  [-5, 3, 0, 3, 3, 0, -5],
  [-7, 2, -4, 2, -4, 2, 5],
  [-5, 2, -1, 5, 7, 2, -1],
]

function envelope(param, t, peak, attack, hold, fade) {
  param.setValueAtTime(silence, t)
  param.linearRampToValueAtTime(peak, t + attack)
  if (hold > 0) param.setValueAtTime(peak, t + attack + hold)
  param.exponentialRampToValueAtTime(silence, t + attack + hold + fade)
}
function target(param, v, t, duration = 0.065) {
  param.cancelScheduledValues(t)
  param.setTargetAtTime(v, t, duration)
}
function wave(ctx, parts) {
  const imag = Float32Array.from([0, ...parts])
  return ctx.createPeriodicWave(new Float32Array(imag.length), imag)
}

export class Sound {
  constructor() {
    this.city = 'lisbon'
    this.scene = 'title'
    this.muted = false
    this.speed = 0
    this.dive = false
    this.heistTick = 0
    this.waltz = 0
    this.last = {}
  }
  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) return
    if (!this.ctx) {
      try {
        this.ctx = new Audio()
      } catch {
        return
      }
      this.setup()
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  }
  mute(flag) {
    this.muted = !!flag
    this.levels()
  }
  mode(name, city = 'lisbon') {
    city = city === 'london' ? city : 'lisbon'
    if (this.scene === name && this.city === city) return
    if (name === 'silk' && this.scene !== 'pause') this.waltz = 0
    if (this.city !== city || (name !== 'pause' && name !== 'heist')) this.heistTick = 0
    if (this.city !== city || name === 'title' || name === 'end') {
      this.tick = 0
      this.next = this.ctx ? this.ctx.currentTime + (name === 'end' ? 1.75 : 0.06) : 0
    }
    this.scene = name
    this.city = city
    this.levels()
  }
  levels() {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.quiet = !!globalThis.document?.hidden || this.muted || this.scene === 'pause'
    target(this.master.gain, this.quiet ? 0 : 0.86, t, 0.023)
    target(this.music.gain, levels[this.scene] ?? 0.8, t, 0.128)
    this.air()
  }
  setup() {
    const a = this.ctx
    const guard = a.createDynamicsCompressor()
    guard.threshold.value = -12
    guard.ratio.value = 4
    guard.knee.value = 8
    guard.attack.value = 0.009
    guard.release.value = 0.2
    guard.connect(a.destination)
    this.master = this.gain(guard, 0)
    const hall = a.createConvolver()
    // Short diffuse reflections, followed by the open tail of a stone court.
    const impulse = a.createBuffer(2, Math.floor(a.sampleRate * 1.84), a.sampleRate)
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i)
      let smooth = 0
      for (let j = 0; j < channel.length; j++) {
        const v = j / channel.length
        smooth = 0.62 * smooth + 0.38 * pano(1)
        channel[j] = smooth * (1 - v) ** 3 * Math.min(1, j / 1300)
      }
      for (const s of [0.04, 0.059, 0.117, 0.182])
        channel[Math.round((s + pano(0.007)) * a.sampleRate)] += 1.6
    }
    hall.buffer = impulse
    hall.connect(this.gain(this.master, 0.37))
    const room = this.gain(this.master)
    room.connect(hall)
    this.fx = room
    this.music = this.gain(room)
    this.timbre = {
      gut: wave(a, [1, 0.56, 0.28, 0.13, 0.082, 0.083, 0.015, 0.024]),
      wire: wave(a, [1, 0.38, 0.33, 0.24, 0.12, 0.19, 0.16, 0.11, 0.051, 0.092, 0.08]),
      viol: wave(a, [1, 0.69, 0.34, 0.21, 0.26, 0.17, 0.081, 0.043, 0.12, 0.043, 0.032]),
      wood: wave(a, [1, 0.115, 0.208, 0.046, 0.012, 0.04, 0.013]),
      reed: wave(a, [0.91, 0.36, 0.68, 0.44, 0.47, 0.19, 0.092, 0.046]),
      ruff: wave(a, [0.46, 0.78, 1, 0.83, 0.33, 0.34, 0.19, 0.085, 0.12, 0.04]),
      beak: wave(a, [0.25, 0.76, 0.98, 0.59, 0.54, 0.2, 0.37, 0.72, 0.42, 0.54, 0.24, 0.3, 0.2]),
    }
    this.noise = a.createBuffer(1, 3 * a.sampleRate, a.sampleRate)
    const vals = this.noise.getChannelData(0)
    for (let j = 0; j < vals.length; j++) vals[j] = pano(1)
    this.wind = this.gain(this.master, 0)
    this.breeze = []
    for (const side of [-1, 1]) {
      const filter = a.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 260
      filter.Q.value = 0.64
      filter.connect(this.pan(this.wind, 0.67 * side))
      const air = this.hiss(filter)
      air.loop = true
      air.start(0, side === 1 ? 1.3 : 0.07)
      this.breeze.push(filter.frequency)
    }
    this.tick = 0
    this.next = a.currentTime + 0.04
    this.nextCall = this.next + 7
    this.onVisibility = () => this.levels()
    globalThis.document?.addEventListener('visibilitychange', this.onVisibility)
    this.levels()
    this.pump()
    this.timer = setInterval(() => this.pump(), 55)
  }
  gain(out, vol = 1) {
    const node = this.ctx.createGain()
    node.gain.value = vol
    node.connect(out)
    return node
  }
  pan(out, amount) {
    if (!this.ctx.createStereoPanner || !amount) return out
    const p = this.ctx.createStereoPanner()
    p.pan.value = amount
    p.connect(out)
    return p
  }
  tone(out, voice, f, t, d) {
    const osc = this.ctx.createOscillator()
    if (this.timbre[voice]) osc.setPeriodicWave(this.timbre[voice])
    else osc.type = voice
    osc.frequency.value = f
    osc.connect(out)
    osc.start(t)
    osc.stop(t + d + 0.018)
    return osc
  }
  hiss(out) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.connect(out)
    return src
  }
  noiseNote(out, t, from, to, q, vol, d, attack = 0.011) {
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = q
    filter.frequency.setValueAtTime(from, t)
    filter.frequency.exponentialRampToValueAtTime(to, t + d)
    const g = this.gain(out, 0)
    envelope(g.gain, t, vol, attack, 0.008, d)
    filter.connect(g)
    const src = this.hiss(filter)
    src.start(t, Math.random() * 0.5)
    src.stop(t + attack + d + 0.025)
  }
  pluck(note, t, vol, d, out = this.music, pan = 0) {
    const wire = this.city === 'london',
      f = hz(note)
    const g = this.gain(this.pan(out, pan), 0)
    const env = g.gain
    env.setValueAtTime(silence, t)
    env.linearRampToValueAtTime(vol, t + 0.004)
    env.exponentialRampToValueAtTime(0.29 * vol, t + d * 0.3)
    env.exponentialRampToValueAtTime(silence, t + d)
    const o = this.tone(g, wire ? 'wire' : 'gut', f, t, d)
    o.detune.setValueAtTime(wire ? 5 : 13, t)
    o.detune.exponentialRampToValueAtTime(0.7, t + 0.067)
    // Paired strings beat slightly against each other.
    this.tone(this.gain(g, 0.44), wire ? 'gut' : 'sine', f * (wire ? 1.997 : 0.997), t + 0.006, d)
    this.noiseNote(g, t, wire ? 5300 : 3650, 1150, 1, 0.62, 0.072, 0.001)
  }
  sustain(note, t, v, d, instrument, pan) {
    const g = this.gain(this.pan(this.music, pan), 0)
    const bowed = instrument === 'viol',
      f = hz(note)
    const attack = Math.min(d * 0.28, bowed ? 0.086 : 0.049)
    envelope(g.gain, t, v, attack, d - attack, 0.204)
    const o = this.tone(g, instrument, f, t, d + 0.21)
    const points = Float32Array.from(
      { length: Math.ceil((d + 0.22) * 39) },
      (_, i) => -14 * Math.exp(-i * 0.61) + Math.sin(i * 0.75) * Math.min(7, i * 0.61),
    )
    o.detune.setValueCurveAtTime(points, t, d + 0.2)
    if (bowed) this.tone(this.gain(g, 0.23), 'gut', f * 0.995, t + 0.045, d + 0.18)
    else this.noiseNote(g, t, 3200, 1600, 1.1, 0.16, d + 0.075)
  }
  peal(f, t, v, span, pan = 0) {
    const out = this.pan(this.fx, pan)
    for (const [ratio, weight, duration] of [
      [0.5, 0.39, 1],
      [1, 0.84, 0.94],
      [1.006, 0.31, 0.78],
      [1.2, 0.26, 0.79],
      [1.51, 0.29, 0.61],
      [2.005, 0.25, 0.42],
      [2.71, 0.16, 0.3],
      [3.19, 0.13, 0.15],
      [4.05, 0.1, 0.12],
    ]) {
      const g = this.gain(out, 0),
        d = duration * span
      envelope(g.gain, t, v * weight, 0.004, 0, d)
      this.tone(g, 'sine', f * ratio, t, d + 0.007)
    }
  }
  // The scheduler keeps a short horizon so a pursuit can accelerate mid-bar.
  pump() {
    const now = this.ctx.currentTime
    if (this.quiet) {
      this.next = now + 0.04
      return
    }
    if (this.next < now) this.next = now + 0.015
    const heist = this.scene === 'heist',
      chase = this.scene === 'chase',
      title = this.scene === 'title'
    const s = scores[this.city]
    while (this.next < now + 0.19) {
      const dt =
        s.step *
        (this.scene === 'silk'
          ? 1.16
          : heist
            ? 0.81
            : chase
              ? 0.77
              : title
                ? 1.07
                : 1 - 0.058 * this.speed)
      if (this.scene === 'silk') this.nightMusic(s, this.waltz++, this.next, dt)
      else if (heist) this.tableDance(s, this.heistTick++, this.next, dt)
      else this.division(s, this.tick++, this.next, dt, chase)
      this.next += dt
    }
    if (now > this.nextCall) {
      if (this.scene === 'fly' || title) {
        if (Math.random() < 0.62) this.gull(now + 0.012)
        else this.peal(this.city === 'lisbon' ? 220 : 293.66, now + 0.03, 0.026, 5, pano(0.72))
      }
      this.nextCall = now + 8 + Math.random() * 16
    }
  }
  nightMusic(s, tick, t, step) {
    // A repeating six-beat figure. The two plucked lines exchange parts.
    const beat = tick % 12,
      bar = Math.floor(tick / 12) % 16
    const bass = s.bass[bar],
      chord = s.chords[bass],
      side = bar % 2 ? 0.43 : -0.43
    const pattern = this.city === 'london' ? [0, 1, 3, 2, 1, 2] : [0, 2, 1, 3, 2, 1]
    if (!beat) this.sustain(bass, t, 0.053, step * 10, 'viol', 0.08)
    if (beat % 2 === 0) this.pluck(chord[pattern[beat / 2]], t, 0.075, step * 6, this.music, side)
    if (beat === 3 || beat === 9) {
      const degree = beat === 3 ? 2 : 1
      this.pluck(chord[degree] + 12, t, 0.047, step * 7, this.music, -side)
    }
    if (bar % 4 === 3 && beat === 6) this.sustain(chord[2], t, 0.044, step * 5, 'wood', 0.29)
  }
  knock(out, t, f, vol) {
    const g = this.gain(out, 0)
    envelope(g.gain, t, vol, 0.002, 0, 0.21)
    this.tone(g, 'wood', f, t, 0.22)
    this.tone(this.gain(g, 0.31), 'sine', f * 2.72, t, 0.22)
    this.noiseNote(out, t, 1700, 340, 0.84, vol, 0.084, 0.001)
  }
  tableDance(s, tick, t, step) {
    const bar = Math.floor(tick / 12) % caper.length,
      part = tick % 12,
      answer = Math.floor(tick / (12 * caper.length)) % 2
    const [low, high, a, b, ...call] = caper[bar]
    const london = this.city === 'london'
    if (part === 0 || part === 6) {
      this.pluck(s.key - 24 + (part ? high : low), t, 0.15, step * 5, this.music, -0.17)
      this.knock(this.music, t, part ? 182 : 135, 0.061)
    }
    if (part === (london ? 2 : 3) || part === (london ? 8 : 9)) {
      this.pluck(s.key + a, t, 0.081, step * 2.5, this.music, -0.37)
      this.pluck(s.key + b, t + 0.012, 0.062, step * 2, this.music, -0.28)
    }
    const i = (london ? [3, 5, 9] : [4, 7, 10]).indexOf(part)
    if (i !== -1) {
      const note = s.key + call[answer ? 2 - i : i]
      if ((bar + answer) % 2 === 0) {
        this.sustain(note - 12, t, 0.084, step * (i === 2 ? 1.58 : 0.94), 'reed', 0.32)
      } else if (i !== 1 || bar === 7) {
        this.pluck(note, t, 0.098, step * 4.4, this.music, 0.35)
      }
    }
    if (part === 11 && bar % 2) this.knock(this.music, t, 376, 0.052)
  }
  division(s, tick, t, step, chase) {
    const bar = Math.floor(tick / 12) % 16,
      part = tick % 12
    const cycle = Math.floor(tick / 192) % 4
    const bass = s.bass[bar],
      chord = s.chords[bass],
      tune = s.tune[bar]
    const london = this.city === 'london',
      accent = part % (london ? 6 : 4) === 0
    const quiet = cycle === 2 && !chase
    const recorder = cycle === 1 || cycle === 3 || chase
    t += Math.random() * 0.007
    if (!part) {
      if (quiet) this.pluck(bass + 12, t, 0.072, step * 13, this.music, -0.12)
      else this.sustain(bass, t, 0.085, step * (chase ? 4.5 : 9.7), 'viol', -0.12)
    }
    if (chase && part === 6) this.sustain(bass + 12, t, 0.076, step * 4, 'viol', -0.18)
    const k = s.steps.indexOf(part)
    if (k !== -1 && (!quiet || accent)) {
      const degree = s.broken[k]
      const duration = step * (accent ? 7 : 5)
      this.pluck(chord[degree], t, accent ? 0.085 : 0.065, duration, this.music, -0.36)
      if (accent && (chase || cycle === 1)) {
        this.pluck(chord[(degree + 1) % 4], t + 0.018, 0.05, step * 4, this.music, -0.24)
      }
      if (tune[k] && (!k || tune[k] !== tune[k - 1]) && (!quiet || bar % 4 === 1 || bar % 4 === 2)) {
        let length = 1
        while (tune[k + length] === tune[k]) length++
        const duration = 2 * length * step
        if (recorder) {
          this.sustain(tune[k], t + 0.008, 0.053, duration * 0.84, 'wood', 0.26)
          if (cycle === 3 && length >= 2) {
            const index = s.scale.indexOf((tune[k] - s.key + 24) % 12)
            const trill = index < 0 || index === 6 ? 1 : s.scale[index + 1] - s.scale[index]
            this.pluck(tune[k] + trill, t + duration * 0.54, 0.047, 0.19, this.music, 0.34)
            this.pluck(tune[k], t + duration * 0.7, 0.049, 0.23, this.music, 0.35)
          }
        } else {
          this.pluck(tune[k], t + 0.019, quiet ? 0.068 : 0.103, 0.61 + duration * 0.62, this.music, 0.29)
        }
      }
    }
    if (chase) {
      if (accent) {
        const g = this.gain(this.music, 0)
        envelope(g.gain, t, 0.105, 0.008, 0, 0.27)
        const o = this.tone(g, 'sine', 148, t, 0.286)
        o.frequency.exponentialRampToValueAtTime(63, t + 0.092)
      } else if (part % 2) {
        this.noiseNote(this.music, t, 6800, 4100, 0.9, 0.036, 0.115)
        if (part === 3 || part === 9) this.pluck(chord[2], t, 0.046, step * 2.3, this.music, 0.18)
      }
    }
  }
  motor(speed, diving) {
    this.speed = clamp(Number(speed) || 0)
    this.dive = !!diving
    if (!this.ctx || this.ctx.currentTime < (this.nextMotor || 0)) return
    this.nextMotor = this.ctx.currentTime + 0.048
    this.air()
  }
  air() {
    const t = this.ctx.currentTime
    const moving = this.scene === 'fly' || this.scene === 'chase'
    const speed = moving ? this.speed : 0
    const rush = moving && this.dive
    target(this.wind.gain, (moving ? 0.017 : 0.012) + 0.088 * speed + (rush ? 0.053 : 0), t, 0.16)
    this.breeze.forEach((p, i) =>
      target(p, 145 + 63 * i + (rush ? 710 : 360) * speed + 29 * Math.sin(t * 0.88 + i), t, 0.22),
    )
  }
  gull(t) {
    const out = this.pan(this.fx, pano(0.83))
    const f = 700 + Math.random() * 275
    for (let i = 0; i < 2; i++) {
      const start = t + 0.38 * i,
        g = this.gain(out, 0)
      envelope(g.gain, start, 0.019, 0.06, 0.023, 0.42)
      this.tone(g, 'wood', f, start, 0.54).frequency.setValueCurveAtTime(
        Float32Array.from([0.75, 1, 1.12, 1.08, 0.9, 0.73, 0.65], (x) => x * f * (1 - 0.23 * i)),
        start,
        0.45,
      )
    }
  }
  croak(t, len, pitch) {
    const g = this.gain(this.fx, 0)
    envelope(g.gain, t, 0.22, 0.024, len * 0.37, len * 0.72)
    const note = this.tone(g, 'beak', pitch, t, len * 1.15 + 0.04)
    note.frequency.setValueCurveAtTime(
      Float32Array.from([0.71, 1, 1.07, 1.02, 1.04, 0.97, 0.9, 0.78, 0.64], (k) => k * pitch),
      t,
      len,
    )
    const jitter = this.ctx.createBiquadFilter()
    jitter.type = 'lowpass'
    jitter.frequency.value = 83
    jitter.connect(this.gain(note.frequency, 407))
    const n = this.hiss(jitter)
    n.start(t, Math.random())
    n.stop(t + len + 0.05)
    this.noiseNote(g, t, 2600, 1300, 1.5, 0.93, len + 0.037)
  }
  // A clipped, rough double bark. The second syllable gives the bird away.
  bark(t, f, d) {
    const g = this.gain(this.fx, 0)
    envelope(g.gain, t, 0.29, 0.012, d * 0.43, d * 0.79)
    const o = this.tone(g, 'ruff', f, t, d * 1.24 + 0.014)
    o.frequency.setValueCurveAtTime(
      Float32Array.from([0.66, 1.13, 1.01, 0.87, 0.78, 0.63, 0.51, 0.46], (v) => v * f),
      t,
      d,
    )
    this.tone(this.gain(o.frequency, 36), 'sine', 67, t, d)
    this.noiseNote(g, t, 1190, 310, 0.97, 1.28, d * 1.8, 0.005)
  }
  sweep(out, t, from, to, v, attack, hold, fade) {
    const g = this.gain(out, 0)
    envelope(g.gain, t, v, attack, hold, fade)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, t)
    filter.frequency.exponentialRampToValueAtTime(to, t + attack + hold + fade * 0.4)
    filter.connect(g)
    const src = this.hiss(filter)
    src.start(t, Math.random())
    src.stop(t + attack + hold + fade + 0.01)
  }
  event(kind) {
    if (!this.ctx || this.quiet) return
    const t = this.ctx.currentTime + 0.005
    const gate = kind === 'flap' ? 0.16 : kind === 'swoop' ? 0.19 : kind === 'squawk' ? 0.21 : 0.026
    if (this.last[kind] !== undefined && t - this.last[kind] < gate) return
    this.last[kind] = t
    const out = this.fx,
      key = scores[this.city].key
    const run = (seq, spacing, vol = 0.145, d = 0.75) =>
      seq.forEach((p, i) => {
        this.pluck(key + p, t + spacing * i, vol, d, out, 0.23 * Math.sin(i))
      })
    switch (kind) {
      case 'silk':
      case 'chord':
        run(kind === 'chord' ? [0, 7, 12, 15, 19, 24] : [7, 15, 19], 0.047, 0.12, 0.9)
        this.sweep(out, t, 480, 3300, 0.045, 0.04, 0.06, 0.19)
        break
      case 'chime':
        this.peal(hz(key), t, 0.078, 3.2, -0.54)
        this.peal(hz(key + 7), t + 0.12, 0.05, 3, 0.54)
        break
      case 'bark':
        this.bark(t, 271 + pano(12), 0.18)
        this.bark(t + 0.211, 336 + pano(17), 0.145)
        break
      case 'hiss':
        // The warning has to finish before the leap, 480 ms later.
        this.sweep(out, t, 1670, 2460, 0.167, 0.025, 0.126, 0.22)
        this.sweep(out, t + 0.025, 1340, 520, 0.19, 0.088, 0.035, 0.213)
        break
      case 'pounce': {
        this.sweep(out, t, 370, 1160, 0.25, 0.093, 0.04, 0.21)
        const g = this.gain(out, 0)
        envelope(g.gain, t, 0.109, 0.034, 0.115, 0.185)
        const o = this.tone(g, 'wood', 169, t, 0.34)
        o.frequency.setValueCurveAtTime(new Float32Array([169, 294, 368, 351, 248, 129]), t, 0.23)
        break
      }
      case 'miss':
        this.knock(out, t, 106, 0.19)
        this.sweep(out, t + 0.025, 930, 240, 0.21, 0.016, 0.074, 0.183)
        for (const [i, lag] of [0.025, 0.053, 0.098, 0.17, 0.28].entries())
          this.knock(out, t + lag, 354 - 49 * i, 0.102 - 0.011 * i)
        break
      case 'grab':
        for (const lag of [0, 0.017, 0.052, 0.068, 0.084, 0.12])
          this.noiseNote(out, t + lag, 2850 + pano(600), 825, 1.26, 0.22, 0.112, 0.002)
        run([-5, 0], 0.072, 0.161, 0.46)
        break
      case 'click':
        this.noiseNote(out, t, 2800, 590, 0.8, 0.185, 0.058, 0.001)
        this.pluck(75, t, 0.068, 0.158, out)
        break
      case 'coin':
        run([12, 19], 0.086, 0.113, 0.51)
        this.peal(hz(key + 19), t + 0.085, 0.045, 0.64)
        break
      case 'ring':
        run([7, 12, 15], 0.058, 0.126, 0.58)
        break
      case 'swoop':
        this.noiseNote(out, t, 1900, 153, 0.85, 0.285, 0.59, 0.096)
        this.noiseNote(out, t + 0.09, 580, 88, 1.9, 0.21, 0.45, 0.12)
        break
      case 'flap':
      case 'takeoff':
        this.noiseNote(out, t, 340, 117, 0.54, 0.28, 0.247, 0.038)
        this.noiseNote(out, t + 0.051, 1700, 255, 0.86, 0.066, 0.127, 0.011)
        if (kind === 'takeoff') {
          this.noiseNote(out, t + 0.135, 550, 163, 0.59, 0.265, 0.348, 0.056)
          run([-12, -5, 0, 3, 7], 0.055, 0.081, 0.44)
        }
        break
      case 'land':
        this.noiseNote(out, t, 375, 120, 0.78, 0.42, 0.268)
        for (let i = 0; i < 3; i++)
          this.noiseNote(out, t + 0.035 * i, 2700, 1100, 2, 0.116, 0.084, 0.002)
        break
      case 'squawk':
        this.croak(t, 0.31, 524 + pano(52))
        this.croak(t + 0.288, 0.18, 456 + pano(66))
        break
      case 'bell':
        this.peal(hz(key - 12), t, 0.117, 5.6, -0.23)
        break
      case 'clue':
        run([0, 7, 12, 15, 14, 12], 0.102, 0.145, 1.05)
        break
      case 'caught':
        run([3, 0, -1, -5, -12], 0.116, 0.182, 1.24)
        this.croak(t + 0.37, 0.36, 369)
        break
      case 'win':
        run([-12, -5, 0, 4, 7, 12, 16, 14, 12], 0.116, 0.17, 1.36)
        this.peal(hz(key - 12), t, 0.104, 4.8, -0.47)
        this.peal(hz(key - 5), t + 0.48, 0.094, 4.2, 0.39)
        this.peal(hz(key), t + 0.94, 0.11, 4.2, -0.19)
        break
    }
  }
  dispose() {
    clearInterval(this.timer)
    globalThis.document?.removeEventListener('visibilitychange', this.onVisibility)
    this.ctx?.close().catch(() => {})
    this.ctx = null
  }
}
