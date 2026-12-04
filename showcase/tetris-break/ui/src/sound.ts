// Sound for Tetris Break. Every sound is made here with the Web Audio API, so the app
// ships no audio files and downloads nothing. Browsers keep audio silent until the
// player acts, so the page calls unlock() on the first key press or click.

const SOUND_KEY = 'tetris-break:sound'
const MUSIC_KEY = 'tetris-break:music'
const MASTER_VOLUME = 0.5
const SFX_VOLUME = 0.6
const MUSIC_VOLUME = 0.16
const LOOKAHEAD_S = 0.25
const TICK_MS = 50

function readPref(key: string, fallback: boolean): boolean {
  try {
    const v = window.localStorage.getItem(key)
    return v === null ? fallback : v === '1'
  } catch {
    return fallback
  }
}

function writePref(key: string, on: boolean) {
  try {
    window.localStorage.setItem(key, on ? '1' : '0')
  } catch {
    // Storage may be blocked; the choice still holds until the page closes.
  }
}

function hz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

type Note = { beat: number; midi: number; len: number; voice: 'lead' | 'bass' }

// Korobeiniki, a public domain Russian folk tune. Each pair is [midi note, beats]; 0 is a rest.
const MELODY: [number, number][] = [
  [76, 1], [71, 0.5], [72, 0.5], [74, 1], [72, 0.5], [71, 0.5],
  [69, 1], [69, 0.5], [72, 0.5], [76, 1], [74, 0.5], [72, 0.5],
  [71, 1.5], [72, 0.5], [74, 1], [76, 1],
  [72, 1], [69, 1], [69, 1], [0, 1],
  [0, 0.5], [74, 1], [77, 0.5], [81, 1], [79, 0.5], [77, 0.5],
  [76, 1.5], [72, 0.5], [76, 1], [74, 0.5], [72, 0.5],
  [71, 1], [71, 0.5], [72, 0.5], [74, 1], [76, 1],
  [72, 1], [69, 1], [69, 1], [0, 1],
]
// One bass root per 4-beat bar, played as eighth notes jumping between root and octave.
const BASS_ROOTS = [40, 45, 40, 45, 38, 36, 40, 45]

function buildLoop(): { notes: Note[]; beats: number } {
  const notes: Note[] = []
  let beat = 0
  for (const [midi, len] of MELODY) {
    if (midi > 0) notes.push({ beat, midi, len, voice: 'lead' })
    beat += len
  }
  BASS_ROOTS.forEach((root, bar) => {
    for (let i = 0; i < 8; i++) {
      notes.push({ beat: bar * 4 + i * 0.5, midi: i % 2 === 0 ? root : root + 12, len: 0.5, voice: 'bass' })
    }
  })
  notes.sort((a, b) => a.beat - b.beat)
  return { notes, beats: beat }
}

const LOOP = buildLoop()

type Tone = { type?: OscillatorType; vol?: number; slide?: number; delay?: number }

class Sound {
  soundOn = readPref(SOUND_KEY, true)
  // Music is on by default; a saved Music off choice still wins.
  musicOn = readPref(MUSIC_KEY, true)
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private sfx: GainNode | null = null
  private music: GainNode | null = null
  private timer = 0
  private pos = 0
  private loops = 0
  private anchorBeat = 0
  private anchorTime = 0
  private beatSec = 60 / 140

  // Create or wake the audio context. Call it from a key press or click.
  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return
      try {
        this.ctx = new Ctor()
      } catch {
        return
      }
      this.master = this.ctx.createGain()
      this.master.gain.value = this.soundOn ? MASTER_VOLUME : 0
      this.master.connect(this.ctx.destination)
      this.sfx = this.ctx.createGain()
      this.sfx.gain.value = SFX_VOLUME
      this.sfx.connect(this.master)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // The next key press tries again.
      })
    }
  }

  setSoundOn(on: boolean) {
    this.soundOn = on
    writePref(SOUND_KEY, on)
    if (this.ctx && this.master) this.master.gain.setValueAtTime(on ? MASTER_VOLUME : 0, this.ctx.currentTime)
    if (!on) this.stopMusic()
  }

  setMusicOn(on: boolean) {
    this.musicOn = on
    writePref(MUSIC_KEY, on)
    if (!on) this.stopMusic()
  }

  // Music speeds up a little with each level.
  setLevel(level: number) {
    const bpm = Math.min(200, 140 + (Math.max(1, level) - 1) * 6)
    const next = 60 / bpm
    if (next === this.beatSec) return
    if (this.music) {
      const beat = this.loops * LOOP.beats + LOOP.notes[this.pos].beat
      this.anchorTime = this.timeOf(beat)
      this.anchorBeat = beat
    }
    this.beatSec = next
  }

  startMusic() {
    if (this.music || !this.soundOn || !this.musicOn) return
    const ctx = this.ctx
    if (!ctx || !this.master) return
    this.music = ctx.createGain()
    this.music.gain.value = MUSIC_VOLUME
    this.music.connect(this.master)
    this.pos = 0
    this.loops = 0
    this.anchorBeat = 0
    this.anchorTime = ctx.currentTime + 0.05
    this.timer = window.setInterval(this.tick, TICK_MS)
    this.tick()
  }

  stopMusic() {
    if (this.timer) window.clearInterval(this.timer)
    this.timer = 0
    const bus = this.music
    this.music = null
    if (!bus || !this.ctx) return
    // Fade out so notes already queued do not click, then drop the bus.
    const t = this.ctx.currentTime
    bus.gain.cancelScheduledValues(t)
    bus.gain.setValueAtTime(bus.gain.value, t)
    bus.gain.linearRampToValueAtTime(0, t + 0.05)
    window.setTimeout(() => bus.disconnect(), 400)
  }

  move() { this.tone(220, 0.04, { type: 'square', vol: 0.05 }) }

  turn() { this.tone(440, 0.06, { type: 'square', vol: 0.06, slide: 660 }) }

  soft() { this.tone(150, 0.03, { type: 'triangle', vol: 0.06 }) }

  land() { this.tone(160, 0.08, { type: 'triangle', vol: 0.18, slide: 90 }) }

  hardDrop() {
    this.noise(0.12, 0.3, 900)
    this.tone(110, 0.15, { type: 'sine', vol: 0.35, slide: 50 })
  }

  // More lines, more notes: 2 for a single up to a full arpeggio and a sparkle for four.
  clear(lines: number) {
    const notes = [72, 76, 79, 84].slice(0, Math.min(4, lines + 1))
    notes.forEach((m, i) => this.tone(hz(m), 0.18, { type: 'square', vol: 0.08, delay: i * 0.06 }))
    if (lines >= 4) this.tone(hz(96), 0.3, { type: 'triangle', vol: 0.1, delay: 0.3 })
  }

  levelUp() {
    ;[67, 71, 74, 79].forEach((m, i) => this.tone(hz(m), 0.16, { type: 'triangle', vol: 0.14, delay: 0.25 + i * 0.07 }))
  }

  gameOver() {
    ;[64, 60, 57, 52].forEach((m, i) => this.tone(hz(m), i === 3 ? 0.6 : 0.25, { type: 'triangle', vol: 0.16, delay: i * 0.18 }))
  }

  private timeOf(beat: number): number {
    return this.anchorTime + (beat - this.anchorBeat) * this.beatSec
  }

  private tick = () => {
    const ctx = this.ctx
    const bus = this.music
    if (!ctx || !bus) return
    const horizon = ctx.currentTime + LOOKAHEAD_S
    for (;;) {
      const n = LOOP.notes[this.pos]
      const t = this.timeOf(this.loops * LOOP.beats + n.beat)
      if (t > horizon) break
      if (t >= ctx.currentTime - 0.05) this.note(ctx, bus, n, t)
      this.pos += 1
      if (this.pos >= LOOP.notes.length) {
        this.pos = 0
        this.loops += 1
      }
    }
  }

  private note(ctx: AudioContext, bus: GainNode, n: Note, t: number) {
    const dur = n.len * this.beatSec * 0.9
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = n.voice === 'lead' ? 'square' : 'triangle'
    osc.frequency.setValueAtTime(hz(n.midi), t)
    const vol = n.voice === 'lead' ? 0.35 : 0.5
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g)
    g.connect(bus)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private tone(freq: number, dur: number, opts: Tone = {}) {
    const ctx = this.ctx
    if (!ctx || !this.sfx || !this.soundOn) return
    const t = ctx.currentTime + (opts.delay ?? 0)
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = opts.type ?? 'square'
    osc.frequency.setValueAtTime(freq, t)
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(opts.slide, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.1, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g)
    g.connect(this.sfx)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private noise(dur: number, vol: number, cutoff: number) {
    const ctx = this.ctx
    if (!ctx || !this.sfx || !this.soundOn) return
    const t = ctx.currentTime
    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur))
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    const g = ctx.createGain()
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filter)
    filter.connect(g)
    g.connect(this.sfx)
    src.start(t)
    src.stop(t + dur + 0.02)
  }
}

export const sound = new Sound()
