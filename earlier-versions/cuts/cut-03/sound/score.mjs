// the film, third cut: the sound. Two beats a second, 12 pictures a beat; the film is cut on the same count.
// Nothing here knows a time of its own: every sound is asked for by the film (the film: cue(shot, picture, name)), and the music is laid
// between shot starts. So picture and sound cannot drift apart. Made by ear of nobody: it is written, not heard (see the film's page).
//   node sound/score.mjs [out.wav]
import { writeFileSync } from 'node:fs'
import * as D from './dsp.mjs'
import { SHOTS, TOTAL, FPS, cues } from '../animation/film.js'
const { SR, TAU, Bus, SVF, Osc, mtof, lerp, clamp } = D
const sec = TOTAL / FPS + 2.5, AT = Object.fromEntries(SHOTS.map(q => [q.id, q.at])), T = (id, f = 0) => (AT[id] + f) / FPS, B = .5
const mus = new Bus(sec), fx = new Bus(sec), rv = new Bus(sec); D.seed(707)
const span = (t, d, fn) => { const i0 = Math.round(t * SR), n = Math.ceil(d * SR); for (let i = 0; i < n; i++) fn(i0 + i, i / SR, i / n) }

// ---- instruments of this film
function whistle(b, t, m, dur, { v = .1, pan = 0, send = .35, bend = 0 } = {}) { const f = mtof(m), F = new SVF(); let p = 0; span(t, dur + .08, (i, s) => { const e = Math.min(1, s * 60) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .08)), vib = 1 + .008 * Math.sin(TAU * 5.6 * s) * clamp((s - .12) * 6), g = f * vib * 2 ** (bend * Math.exp(-s * 30) / 12); p += g / SR; const y = (Math.sin(TAU * p) + .12 * Math.sin(TAU * 2 * p) + F.run(D.nz(), g * 2, 6).bp * .25) * e * v; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function marimba(b, t, m, { v = .16, pan = 0, send = .25, d = .5 } = {}) { const f = mtof(m); let p = 0, q = 0; span(t, d * 1.6, (i, s) => { p += f / SR; q += f * 3.94 / SR; const y = (Math.sin(TAU * p) * Math.exp(-s * 5 / d) + .35 * Math.sin(TAU * q) * Math.exp(-s * 22 / d) + D.nz() * .2 * Math.exp(-s * 500)) * Math.min(1, s * 900) * v; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function kazoo(b, t, m, dur, { v = .09, pan = 0, send = .2 } = {}) { const f = mtof(m), o = new Osc('saw'), F = new SVF(), G = new SVF(); span(t, dur + .05, (i, s) => { const e = Math.min(1, s * 80) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .05)), vib = 1 + .012 * Math.sin(TAU * 6.5 * s), x = o.next(f * vib), y = (F.run(x, 1150, 4).bp * 1.2 + G.run(x, 2500, 5).bp * .5 + x * .08) * e * v; b.add(i, Math.tanh(y * 3) / 3, pan); rv.add(i, y * send, -pan) }) }
const wood = (b, t, { hi = 0, v = .16, pan = 0 } = {}) => D.bonk(b, t, { v, f: hi ? 980 : 640, pan, rev: rv })
const whoosh = (b, t, d, { v = .12, up = 1, pan = 0, f0 = 500, f1 = 3800 } = {}) => D.air(b, t, d, u => up ? lerp(f0, f1, u ** 1.5) : lerp(f1, f0, u ** .7), D.hump(up ? .7 : .25), { v, q: 1.4, pan, rev: rv, send: .2 })
function creak(b, t, d, { v = .05, f0 = 300, f1 = 520, pan = 0 } = {}) { const o = new Osc('saw'), F = new SVF(); let g = 0; span(t, d, (i, s, u) => { const rate = lerp(18, 34, u), stick = Math.sin(TAU * rate * s) > -.2 ? 1 : .15; g += (stick - g) * .02; const f = lerp(f0, f1, u) * (1 + .01 * Math.sin(s * 90)), y = F.run(o.next(f), f * 3.2, 3).bp * g * Math.min(1, s * 40, (d - s) * 30) * v; b.add(i, y, pan); rv.add(i, y * .15, pan) }) }
function ratchet(b, t, d, { v = .1, pan = 0, f0 = 500, f1 = 1200 } = {}) { let tt = 0; while (tt < d) { const u = tt / d; D.bonk(b, t + tt, { v: v * (.6 + .4 * u), f: lerp(f0, f1, u), pan }); tt += lerp(.075, .028, u) } }
function rattle(b, t, d, { v = .07, pan = 0, f = 900 } = {}) { for (let tt = 0; tt < d; tt += 1 / 24) D.bonk(b, t + tt, { v: v * (.7 + .6 * D.rnd()), f: f * (.9 + .25 * D.rnd()), pan }) }
function gong(b, t, d, { v = .2, f = 82, pan = 0 } = {}) { let p = 0, q = 0; span(t, d, (i, s) => { const k = Math.exp(-s * 3 / d), w = 1 + .02 * Math.sin(TAU * 7 * s); p += f * w / SR; q += f * 1.5 * w / SR; const y = (Math.sin(TAU * p) + .5 * Math.sin(TAU * q)) * k * (1 + .5 * Math.sin(TAU * 9 * s) * k) * Math.min(1, s * 300) * v; b.add(i, y, pan); rv.add(i, y * .3, -pan) }) }
function strum(b, t, notes, { v = .1, pan = -.2, up = 0, dur = .35 } = {}) { const N = up ? notes.slice().reverse() : notes; N.forEach((m, i) => D.pluck(b, t + i * .012, m, { v: v * (1 - .08 * i), dur, damp: .45, pan: pan + i * .05, rev: rv, send: .2 })) }
function dizzy(b, t, d, { v = .03 } = {}) { let p = 0, q = 0; span(t, d, (i, s, u) => { const w = Math.sin(TAU * 3.2 * s); p += (880 + 60 * w) / SR; q += (1320 - 90 * w) / SR; const y = (Math.sin(TAU * p) + .6 * Math.sin(TAU * q)) * Math.sin(Math.PI * u) * v; b.add(i, y, .5 * w); rv.add(i, y * .4, -.5 * w) }) }
const violetChord = (t, v = 1) => { [79, 83, 86, 91].forEach((m, i) => D.bell(mus, t + i * .06, m, { v: .075 * v * (i === 3 ? .6 : 1), dur: 1.8, ratio: 3.01, idx: 1.2, pan: -.3 + i * .2, rev: rv, send: .6 })) }

// ---- the tune. G, and a line that goes up: the three words of the card are its first three notes
const PROG = [[55, 59, 62], [60, 64, 67], [55, 59, 62], [62, 66, 69], [55, 59, 62], [60, 64, 67], [62, 66, 69], [55, 59, 62]], ROOT = [43, 48, 43, 50, 43, 48, 50, 43], FIFTH = [50, 55, 50, 45, 50, 55, 45, 50]
function groove(t0, beats, { bass = 1, uke = 1, shake = 1, clap = 0, kick = 0, bar0 = 0, v = 1, tr = 0, every = 0 } = {}) { for (let i = 0; i < beats; i++) { const t = t0 + i * B, bar = (bar0 + Math.floor(i / 4)) % 8, bt = i % 4, ch = PROG[bar].map(m => m + 12 + tr)
  if (bass && (bt === 0 || bt === 2)) D.pluck(mus, t, (bt ? FIFTH[bar] : ROOT[bar]) + tr, { v: .34 * v * bass, dur: .5, damp: .6, pan: 0, rev: rv, send: .1 })
  if (uke) strum(mus, t + B / 2, ch, { v: .085 * v * uke, up: i % 2 })
  if (shake) { D.hat(mus, t, { v: .035 * v * shake, d: .03, pan: .3 }); D.hat(mus, t + B / 2, { v: .06 * v * shake, d: .04, pan: .3 }) }
  if (clap && (every || bt === 1 || bt === 3)) D.clap(mus, t, { v: .12 * v * clap, rev: rv })
  if (kick && (bt === 0 || bt === 2)) D.kick(mus, t, { v: .35 * v * kick, f: 52, d: .22, click: .3 }) } }
const THEME = [[[0, 74, .5], [.5, 76, .5], [1, 79, 1], [2, 83, 2]], [[0, 81, 1], [1, 79, 1], [2, 76, 1], [3, 79, 1]], [[0, 74, .5], [.5, 76, .5], [1, 79, 1], [2, 83, 2]], [[0, 81, 1], [1, 78, 1], [2, 74, 2]],
  [[0, 83, 1], [1, 86, 1], [2, 83, 1], [3, 79, 1]], [[0, 76, 1], [1, 79, 1], [2, 81, 1], [3, 79, 1]], [[0, 78, 1], [1, 81, 1], [2, 86, 2]], [[0, 79, 3]]]
const melody = (t0, bars, fn, { bar0 = 0, tr = 0, until = 1e9 } = {}) => { for (let i = 0; i < bars; i++) for (const [bt, m, d] of THEME[(bar0 + i) % 8]) { const t = t0 + (i * 4 + bt) * B; if (t < until - .01) fn(t, m + tr, Math.min(d * B * .92, until - t - .02)) } }
const ost = (t0, beats, { v = .06, bar0 = 0 } = {}) => { for (let i = 0; i < Math.round(beats * 2); i++) { const ch = PROG[(bar0 + Math.floor(i / 8)) % 8]; marimba(mus, t0 + i * B / 2, ch[[0, 2, 1, 2][i % 4]] + 12, { v: v * (i % 2 ? .8 : 1), pan: .15, d: .4 }) } }

// ---- what the film asks for
const H = {
  tock: (t, c) => wood(fx, t, { hi: c.hi, v: c.other ? .06 : .09, pan: c.other ? .5 : -.3 }),
  sigh: (t, c) => D.sigh(fx, t, c.d / FPS, { v: .06, pan: -.2 }),
  fall: (t, c) => D.glide(fx, t, c.d / FPS, c.up ? 620 : 1900, c.up ? 1500 : 470, { v: c.short ? .05 : .065, type: 'sin', shape: c.up ? .45 : 1.5, pan: .1, rev: rv, trem: .01, env: u => Math.min(1, u * 8) * (c.up ? Math.sin(Math.PI * u) ** .5 : .3 + .7 * u) * Math.min(1, (1 - u) * 30) }),
  gasp: t => D.sigh(fx, t, .16, { v: .1, up: true }),
  bonk: (t, c) => { D.bonk(fx, t, { v: c.big ? .6 : .35, f: 520, rev: rv }); D.tom(fx, t, 120, { v: .5, d: .25 }); D.pop(fx, t, { v: .3, f: 300, up: .5, d: .08 }) },
  boing: (t, c) => D.boing(fx, t, c.up ? 190 : 150, { v: .16, d: .7, rev: rv }),
  thud: (t, c) => { D.kick(fx, t, { v: (c.big ? .8 : .5) * (c.v ?? 1), f: 44, d: .22, click: .3 }); D.air(fx, t, .12, () => 300, u => 1 - u, { v: .08 * (c.v ?? 1), q: .8, mode: 'lp' }) },
  clack: (t, c) => D.bonk(fx, t, { v: .22 * (c.v ?? 1), f: 1500, pan: .1 }),
  dizzy: (t, c) => dizzy(fx, t, c.d / FPS),
  rattle: (t, c) => rattle(fx, t, c.d / FPS, { v: .05 }),
  sprout: t => D.pop(fx, t, { v: .2, f: 500, up: 2.2, d: .09, rev: rv }),
  draw: (t, c) => D.nib(fx, t, c.d / FPS, { v: c.soft ? .2 : .32, pan: .1, soft: c.soft ? .5 : 0, beats: 5 }),
  loop: (t, c) => D.slide(fx, t, .22, c.hi ? 700 : 560, c.hi ? 1050 : 840, { v: .05, rev: rv }),
  rise: (t, c) => D.slide(fx, t, c.long ? 1.0 : .32, c.long ? 360 : 500, c.long ? 2400 : 1300, { v: .07 * (c.v ?? 1), rev: rv, vib: .012 }),
  bloom: (t, c) => violetChord(t, c.last ? 1.25 : 1),
  bloomS: t => [67, 71, 74].forEach((m, i) => marimba(mus, t + i * .05, m + 12, { v: .1, pan: -.2 + i * .2 })),
  take: t => D.pop(fx, t, { v: .14, f: 700, up: 1.5, d: .05 }),
  pick: t => D.snap(fx, t, { v: .12 }),
  pluck: (t, c) => D.pluck(fx, t, 62, { v: .3 * (c.v ?? 1), dur: .6, damp: .4, rev: rv }),
  creak: (t, c) => creak(fx, t, c.d / FPS, { v: .05 }),
  twang: t => { D.pluck(fx, t, 43, { v: .5, dur: 1.2, damp: .3, rev: rv }); D.boing(fx, t, 98, { v: .14, d: .9, wob: 9 }) },
  strain: (t, c) => creak(fx, t, c.d / FPS, { v: .04, f0: 420, f1: 470 }),
  zip: t => { whoosh(fx, t, .3, { v: .22, up: 1 }); D.slide(fx, t, .26, 300, 1700, { v: .08, rev: rv }) },
  thump: (t, c) => { D.kick(fx, t, { v: .6 * (c.v ?? 1), f: 50, d: .2 }); D.tom(fx, t, 90, { v: .3 * (c.v ?? 1), d: .2 }) },
  wobble: (t, c) => D.boing(fx, t, 330, { v: .07 * (c.v ?? 1), d: .8, wob: 7, deep: .2, rev: rv }),
  turn: t => D.slide(fx, t, .14, 620, 900, { v: .04, rev: rv }),
  nod: t => D.pop(fx, t, { v: .08, f: 640, up: .7, d: .05 }),
  tink: t => D.bell(fx, t, 86, { v: .06, dur: .8, rev: rv }),
  flick: t => D.snap(fx, t, { v: .25 }),
  whip: (t, c) => whoosh(fx, t, .22, { v: .14, up: c.back ? 0 : 1, f0: 700, f1: 4200 }),
  bop: t => { D.bonk(fx, t, { v: .35, f: 820, rev: rv }); D.boing(fx, t, 260, { v: .1, d: .5 }) },
  shake: (t, c) => rattle(fx, t, c.d / FPS * .6, { v: .03, f: 1400 }),
  say: (t, c) => { kazoo(fx, t, c.hi ? 67 : 62, .2, { v: .1, pan: -.2 }); kazoo(fx, t + .26, c.hi ? 72 : 67, .3, { v: .1, pan: -.2 }) },
  crank: (t, c) => ratchet(fx, t, c.d / FPS, { v: .08 }),
  shoot: (t, c) => { D.slide(fx, t, c.long ? 1.1 : .34, 300, c.long ? 2600 : 3000, { v: .09, rev: rv, vib: .01 }); D.pop(fx, t, { v: .3, f: 240, up: 3, d: .07 }); whoosh(fx, t, c.long ? .9 : .3, { v: .1 }) },
  ding: (t, c) => { D.bell(fx, t, 91, { v: .1 * (c.v ?? 1), dur: 1.4, rev: rv }); D.bell(fx, t + .01, 98, { v: .04 * (c.v ?? 1), dur: 1, rev: rv }) },
  pip: (t, c) => D.pop(fx, t, { v: .12, f: [700, 840, 940, 1120][c.n % 4], up: 1.3, d: .05, rev: rv }),
  look: (t, c) => D.glide(fx, t, c.d / FPS, 520, 700, { v: .025, type: 'sin', shape: 1, rev: rv }),
  situp: (t, c) => D.slide(fx, t, .18, 300, 460, { v: .04 * (c.v ?? 1) }),
  toe: t => D.pop(fx, t, { v: .06, f: 900, up: 1.2, d: .03 }),
  make: (t, c) => { const N = [67, 71, 74, 79, 76, 81, 83, 86, 79, 88, 91]; marimba(mus, t, N[c.n % N.length], { v: .2 }); D.pop(fx, t, { v: .2, f: 260 + 30 * c.n, up: 2.4, d: .07, rev: rv }); D.nib(fx, t, .36, { v: .3, pan: -.2, beats: 9 }) },
  mod: (t, c) => { D.boing(fx, t, 180 + 22 * (c.n % 8), { v: .13, d: .5, wob: 11 }); D.slide(fx, t + .08, .2, 500, 1000 + 80 * (c.n % 8), { v: .05, rev: rv }) },
  jerk: t => whoosh(fx, t, .12, { v: .05, f0: 900, f1: 3000 }),
  whee: (t, c) => D.slide(fx, t, .3, c.up ? 700 : 600, c.up ? 1500 : 1200, { v: .05, rev: rv, vib: .03 }),
  step: (t, c) => D.tom(fx, t, (c.n ?? 0) % 2 ? 104 : 88, { v: .16 * (c.v ?? 1), d: .12, pan: -.1 }),
  slam: (t, c) => D.tom(fx, t, 180 - c.n * 14, { v: .3, d: .2, pan: c.n % 2 ? .4 : -.4 }),
  doink: t => { D.bonk(fx, t, { v: .7, f: 300, rev: rv }); D.kick(fx, t, { v: .9, f: 46, d: .3 }); D.boing(fx, t, 120, { v: .2, d: 1.1, wob: 8, deep: .3 }); D.crash(fx, t, { v: .08, d: .8, rev: rv }) },
  ringwall: (t, c) => gong(fx, t, c.d / FPS * 1.4, { v: c.big ? .22 : .16, f: c.big ? 73 : 82 }),
  slap: t => D.clap(fx, t, { v: .2, rev: rv }),
  pat: t => D.clap(fx, t, { v: .1 }),
  skid: (t, c) => D.squeak(fx, t, .14, { v: .04, f: 1300 + 100 * c.n }),
  puff: t => D.air(fx, t, .3, () => 600, u => (1 - u) ** 2, { v: .12, q: .7, mode: 'lp' }),
  stretch: (t, c) => { D.glide(fx, t, c.d / FPS, 70, 330, { v: .06, type: 'saw', shape: .6, rev: rv, env: u => Math.min(1, u * 6) * (.4 + .6 * u) * Math.min(1, (1 - u) * 20) }); creak(fx, t, c.d / FPS, { v: .05, f0: 200, f1: 700 }) },
  voim: t => { D.pluck(fx, t, 38, { v: .6, dur: 1.4, damp: .25, rev: rv }); D.pop(fx, t, { v: .4, f: 200, up: 4, d: .1, rev: rv }); D.boing(fx, t, 80, { v: .18, d: 1.2, wob: 7 }); D.crash(fx, t, { v: .06, d: .7, rev: rv }) },
  rub: (t, c) => D.squeak(fx, t, c.d / FPS, { v: .02, f: 700 }),
  round: (t, c) => { const N = [67, 71, 74, 79, 81, 83, 86, 88, 91]; kazoo(mus, t, N[c.n % N.length] - 12, .22, { v: .08, pan: .25 }); marimba(mus, t, N[c.n % N.length], { v: .12, pan: .25 }); D.pop(fx, t, { v: .12, f: 400, up: 1.8, d: .05 }) },
  stomp: (t, c) => { D.kick(fx, t, { v: c.big ? .8 : .5, f: 50, d: .2 }); D.clap(fx, t, { v: .12, rev: rv }) },
  hum: (t, c) => D.pad(mus, t, [43, 50], c.d / FPS, { v: .035, cut: 520, a: .4, r: .5, rev: rv }),
  meet: t => { whistle(mus, t, 74, 1.4, { v: .07, pan: -.4 }); kazoo(mus, t + .25, 71, 1.15, { v: .05, pan: .4 }) },
  knot: t => { D.pop(fx, t, { v: .16, f: 900, up: 1.6, d: .04 }); D.bell(fx, t, 93, { v: .03, dur: .5 }) },
  breath: (t, c) => { D.boom(fx, t, { v: .18 + .08 * c.n, f: 40, from: 70, d: .5 }); D.pad(mus, t, [55, 59, 62].map(m => m + 2 * c.n), c.d / FPS, { v: .03 + .012 * c.n, cut: 700 + 500 * c.n, a: .15, r: .3, rev: rv }) },
  swell: (t, c) => D.glide(fx, t, c.d / FPS, 110, 520, { v: .05, type: 'saw', shape: 1.6, rev: rv, env: u => u ** 1.5 * Math.min(1, (1 - u) * 40) }),
  plop: t => { D.pop(fx, t, { v: .7, f: 140, up: 5, d: .12, rev: rv }); D.boom(fx, t, { v: .6, f: 38, from: 110, d: .9, rev: rv }); D.crash(fx, t, { v: .16, d: 1.6, rev: rv }); D.snap(fx, t, { v: .4 }) },
  pop2: t => D.pop(fx, t, { v: .3, f: 420, up: 3, d: .07, rev: rv }),
  scatter: (t, c) => { const N = [91, 88, 86, 83, 81, 79, 76, 74, 71, 69, 67, 64, 62]; for (let i = 0; i < 30; i++) { const u = i / 30, tt = t + c.d / FPS * u ** 1.5 + D.rnd() * .04, m = N[Math.min(N.length - 1, Math.floor(u * N.length + D.rnd() * 2))]; (i % 3 ? marimba : (b, a, mm, o) => D.pluck(b, a, mm, { ...o, dur: .5 }))(mus, tt, m, { v: .1 * (1 - .6 * u), pan: D.nz() * .8 }) } },
  hang: t => D.bell(fx, t, 98, { v: .03, dur: 1.2, rev: rv }),
  end: t => { D.pluck(mus, t, 43, { v: .4, dur: 1.6, damp: .5, rev: rv }); D.bell(mus, t, 91, { v: .06, dur: 2, rev: rv }); strum(mus, t, [55, 59, 62, 67, 71, 74], { v: .08, dur: 1.4 }) },
}
const C = cues(), missing = new Set(); for (const c of C) { const h = H[c.name]; if (h) h(c.F / FPS, c); else missing.add(c.name) } if (missing.size) console.log('no sound for:', [...missing].join(' '))

// ---- the music between
// he is bored: two lazy notes, the second one sinks
whistle(mus, T('bored', 48), 76, .45, { v: .03, pan: -.3 }); whistle(mus, T('bored', 60), 74, .8, { v: .03, pan: -.3, bend: 1 })
// the phone has something to say: three small bells while we read
for (const [i, m] of [83, 86, 91].entries()) D.bell(mus, T('above', 6 + i * 12), m, { v: .035, dur: 1.2, pan: -.2, rev: rv, send: .7 })
// once there is a violet there is a pattern under everything, until he pulls
ost(T('far', 54), 5, { v: .05 }); ost(T('flower', 12), 7, { v: .045, bar0: 1 }); ost(T('flower', 156), 2, { v: .04, bar0: 3 }); ost(T('up', 24), 4.5, { v: .045, bar0: 4 })
// up there: the band comes in a little more with each thing that works, and is all there when he runs
groove(T('build', 0), 4, { bass: .7, uke: 0, shake: .6, v: .7 }); strum(mus, T('build', 48), [43, 55, 59, 62, 67, 71], { v: .11, dur: .9 }); [67, 71, 74, 79].forEach((m, i) => marimba(mus, T('build', 48) + i * .06, m + 12, { v: .11, pan: .2 }))
groove(T('build', 48), 4, { bass: 1, uke: .6, shake: .8, bar0: 1, v: .8 }); groove(T('build', 96), 4, { bass: 1, uke: .9, shake: 1, bar0: 3, v: .9 }); strum(mus, T('build', 100), [50, 57, 62, 66, 69], { v: .1, dur: .8 })
const RUN = T('build', 144), STOP = T('wall', 48), runBeats = Math.round((STOP - RUN) / B)
groove(RUN, runBeats, { clap: 1, kick: 1, v: 1 }); melody(RUN, Math.ceil(runBeats / 4), (t, m, d) => { whistle(mus, t, m, d, { v: .085, pan: -.15 }); if (d > .6) D.bell(mus, t, m + 12, { v: .03, dur: .8, pan: .3, rev: rv }) }, { until: STOP })
D.crash(mus, T('orgy', 0), { v: .1, d: 1.2, rev: rv }); groove(T('orgy', 0), 5, { bass: 0, uke: .5, shake: 0, clap: .8, every: 1, bar0: Math.floor((T('orgy', 0) - RUN) / B / 4) % 8 })
// the other one's turn: the same tune a fourth up, on something that buzzes, and somebody claps on every beat
groove(T('other', 162), 2.5 | 0, { bass: .8, uke: 0, shake: 1, tr: 5, v: .8 }); const NUTS = T('other', 192), nb = Math.round((T('look', 0) - NUTS) / B)
groove(NUTS, nb, { clap: 1.2, every: 1, kick: 1, tr: 5, bar0: 4 }); melody(NUTS, Math.ceil(nb / 4), (t, m, d) => kazoo(mus, t, m - 12, d, { v: .1, pan: .2 }), { bar0: 4, tr: 5, until: T('look', 0) })
// the card: the bonk, and then the first three notes of the tune, once, for the three words
{ const t = T('card', 0); for (const [i, m] of [74, 76, 79].entries()) { whistle(mus, t + (i + 1) * B / 2, m + 12, B / 2 * .9, { v: .07 }); D.bell(mus, t + (i + 1) * B / 2, m + 12, { v: .05, dur: 1, rev: rv }) } whistle(mus, t + 2 * B, 95, B * 1.6, { v: .06 }); strum(mus, t + 2 * B, [43, 55, 59, 62, 67, 71], { v: .1, dur: 1.2 }) }

// ---- the room, and out
const room = D.room(rv, { size: .8, decay: 1.3, damp: .4 }), n = Math.round((TOTAL / FPS + .02) * SR), L = new Float32Array(n), R = new Float32Array(n); let pk = 0
for (let i = 0; i < n; i++) { const l = mus.l[i] * .9 + fx.l[i] + room.l[i] * .55, r = mus.r[i] * .9 + fx.r[i] + room.r[i] * .55; L[i] = Math.tanh(l * 1.5) / 1.5; R[i] = Math.tanh(r * 1.5) / 1.5; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])) }
const fo = Math.round(.25 * SR); for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k }
const g = .89 / pk; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g }
const out = process.argv[2] ?? 'out/film.wav'; writeFileSync(out, D.wav(L, R))
// what was made, in numbers: how loud each shot is, so that a silent or a deafening one is seen without being heard
const db = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1); let rep = []; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), b2 = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let s2 = 0, p2 = 0; for (let i = a; i < b2; i++) { s2 += L[i] * L[i] + R[i] * R[i]; p2 = Math.max(p2, Math.abs(L[i]), Math.abs(R[i])) } rep.push(`${q.id} ${db(Math.sqrt(s2 / (2 * (b2 - a))))}/${db(p2)}`) }
console.log(out, (n / SR).toFixed(2) + ' s', 'peak before', pk.toFixed(2), 'cues', C.length); console.log('rms/peak dB by shot:', rep.join('  '))
