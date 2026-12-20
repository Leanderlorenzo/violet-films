// the film, seventh cut: the sound. The noises are the sixth cut's. The music is new: see below, where it is written.
// Nothing here knows a time of its own: every sound is asked for by the film (cue(shot, picture, name)), and the music is laid
// on shot starts and on pictures inside shots. So picture and sound cannot drift apart.
// Made by ear of nobody: it is written, not heard (see the film's page).
//   node sound/score.mjs [out.wav] [music-alone.wav]
import { writeFileSync } from 'node:fs'
import * as D from './dsp.mjs'
import { SHOTS, TOTAL, FPS, cues } from '../animation/film.js'
const { SR, TAU, Bus, SVF, Osc, mtof, lerp, clamp } = D
const sec = TOTAL / FPS + 2.5, AT = Object.fromEntries(SHOTS.map(q => [q.id, q.at])), T = (id, f = 0) => (AT[id] + f) / FPS, B = .5
const mus = new Bus(sec), fx = new Bus(sec), rv = new Bus(sec), duck = new Float32Array(mus.n).fill(1); D.seed(808)
const span = (t, d, fn) => { const i0 = Math.round(t * SR), n = Math.ceil(d * SR); for (let i = 0; i < n; i++) fn(i0 + i, i / SR, i / n) }
const hu = (ms = 7) => (D.rnd() - .5) * 2 * ms / 1000, ve = (a = .12) => 1 + (D.rnd() - .5) * 2 * a          // nobody plays twice the same
// the music steps back for a moment where something large happens
const dip = (t, depth = .5, hold = .12, back = .5) => span(t - .008, hold + back + .008, (i, s) => { if (i < 0 || i >= duck.length) return; const g = s < .008 ? lerp(1, depth, s / .008) : s < hold ? depth : lerp(depth, 1, ((s - hold) / back) ** .7); duck[i] = Math.min(duck[i], g) })

// ---------------------------------------------------------------------------------------------------- the band
// a string that is plucked, with a body round it (Karplus-Strong; the loop loses what a real string loses: the top first)
function ks(b, t, m, { v = .2, dur = .6, damp = .5, pan = 0, send = .2, body = null, cut = 6000, pick = .5, sub = 0 } = {}) {
  const f = mtof(m), N = Math.max(2, Math.round(SR / f)), d = new Float32Array(N), g = Math.pow(10, -3 / (Math.max(.05, dur) * f)); let z = 0
  for (let i = 0; i < N; i++) { z += (D.nz() - z) * pick; d[i] = z }
  const F = new SVF(), R = body ? body.map(() => new SVF()) : null; let j = 0, last = 0, p = 0
  span(t, dur * 1.5 + .06, (i, s) => { const x = d[j], y0 = g * ((1 - damp * .5) * x + damp * .5 * last); last = x; d[j] = y0; j = (j + 1) % N
    let y = F.run(x, cut, .7).lp; if (R) { let r = 0; for (let q = 0; q < R.length; q++) r += R[q].run(y, body[q][0], 3).bp * body[q][1]; y = y * .6 + r }
    if (sub) { p += f / SR; y += Math.sin(TAU * p) * Math.exp(-s * 4.5 / dur) * sub }
    y *= Math.min(1, s * 2500) * (s > dur ? Math.max(0, 1 - (s - dur) / (dur * .5 + .06)) : 1) * v; b.add(i, y, pan); if (send) rv.add(i, y * send, -pan) }) }
const ubass = (t, m, dur = .42, v = 1) => ks(mus, t + hu(5), m, { v: .3 * v * ve(.08), dur: dur * 1.5, damp: .8, cut: 1050, pick: .26, sub: .55, pan: -.05, send: .05 })
const gtr = (t, notes, { v = 1, up = 0, len = .13, pan = .28 } = {}) => { const N = up ? notes.slice().reverse() : notes, t0 = t + hu(6); N.forEach((m, i) => ks(mus, t0 + i * .009, m, { v: .085 * v * ve(.15) * (1 - .06 * i), dur: len, damp: .55, cut: 3600, pick: .7, body: [[190, .6], [410, .5]], pan: pan + i * .03, send: .12 })) }
const pizz = (t, m, { v = 1, pan = -.25, len = .3 } = {}) => ks(mus, t + hu(5), m, { v: .2 * v * ve(), dur: len, damp: .62, cut: 2500, pick: .42, body: [[280, 1], [520, .6]], pan, send: .32 })
const harp = (t, m, { v = 1, pan = .3 } = {}) => ks(mus, t, m, { v: .11 * v * ve(), dur: 1.3, damp: .3, cut: 5200, pick: .6, pan, send: .45 })
function glock(t, m, { v = 1, pan = .22, send = .55, d = 1.1, b = mus } = {}) { const f = mtof(m), a = .07 * v * ve(.1); let p = 0, q = 0, r = 0; span(t, d * 1.25, (i, s) => { p += f / SR; q += f * 2.756 / SR; r += f * 5.404 / SR; const y = (Math.sin(TAU * p) * Math.exp(-s * 4 / d) + .34 * Math.sin(TAU * q) * Math.exp(-s * 11 / d) + .14 * Math.sin(TAU * r) * Math.exp(-s * 30 / d)) * Math.min(1, s * 3000) * a; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function clar(t, m, dur, { v = 1, pan = -.18, send = .3, bend = 0, soft = 0, b = mus } = {}) { const f = mtof(m), F = new SVF(), N = new SVF(), a = .085 * v; let p = 0; span(t, dur + .07, (i, s) => { const e = Math.min(1, s / .035) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .07)), vib = 1 + .005 * Math.sin(TAU * 5.2 * s) * clamp((s - .18) * 5), g = f * vib * 2 ** (bend * Math.exp(-s * 22) / 12); p += g / SR
  const x = Math.sin(TAU * p) + .42 * Math.sin(TAU * 3 * p) + .2 * Math.sin(TAU * 5 * p) + .09 * Math.sin(TAU * 7 * p) + .04 * Math.sin(TAU * 2 * p), br = N.run(D.nz(), g * 3, 2).bp * .05 * (1 + 2 * Math.exp(-s * 30)), y = F.run(x + br, Math.min(9000, g * (soft ? 4 : 7)), .7).lp * e * a; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function whistle(t, m, dur, { v = 1, pan = -.1, send = .38, bend = 0, fall = 0, b = mus } = {}) { const f = mtof(m), F = new SVF(), a = .085 * v; let p = 0; span(t, dur + .08, (i, s, u) => { const e = Math.min(1, s * 60) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .08)), vib = 1 + .008 * Math.sin(TAU * 5.6 * s) * clamp((s - .12) * 6), g = f * vib * 2 ** ((bend * Math.exp(-s * 30) + fall * clamp(s / dur) ** 2) / 12); p += g / SR; const y = (Math.sin(TAU * p) + .12 * Math.sin(TAU * 2 * p) + F.run(D.nz(), g * 2, 6).bp * .25) * e * a; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function kazoo(t, m, dur, { v = 1, pan = .2, send = .2, b = mus } = {}) { const f = mtof(m), o = new Osc('saw'), F = new SVF(), G = new SVF(), a = .09 * v; span(t, dur + .05, (i, s) => { const e = Math.min(1, s * 80) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .05)), vib = 1 + .012 * Math.sin(TAU * 6.5 * s), x = o.next(f * vib), y = (F.run(x, 1150, 4).bp * 1.2 + G.run(x, 2500, 5).bp * .5 + x * .08) * e * a; b.add(i, Math.tanh(y * 3) / 3, pan); rv.add(i, y * send, -pan) }) }
function tuba(t, m, dur, { v = 1, pan = .1, send = .15, b = mus, bend = 0 } = {}) { const f = mtof(m), o = new Osc('saw', 0), F = new SVF(), a = .16 * v; span(t, dur + .1, (i, s) => { const e = Math.min(1, s / .03) * (s < dur ? 1 : Math.max(0, 1 - (s - dur) / .1)), g = f * 2 ** (bend * clamp(s / dur) / 12), y = F.run(o.next(g * (1 - .012 * Math.exp(-s * 40))), g * (2.2 + 3.5 * Math.exp(-s * 9)), .9).lp * e * a; b.add(i, y, pan); rv.add(i, y * send, -pan) }) }
function timp(t, m, { v = 1, d = .9, pan = -.12, b = mus } = {}) { const f = mtof(m), F = new SVF(), a = .5 * v; let p = 0, q = 0, r = 0; span(t, d * 1.6, (i, s) => { const k = 1 + .04 * Math.exp(-s * 30); p += f * k / SR; q += f * 1.5 * k / SR; r += f * 1.98 * k / SR; const y = (Math.sin(TAU * p) * Math.exp(-s * 3.2 / d) + .5 * Math.sin(TAU * q) * Math.exp(-s * 5 / d) + .3 * Math.sin(TAU * r) * Math.exp(-s * 7 / d) + F.run(D.nz(), 900, .8).lp * .5 * Math.exp(-s * 90)) * Math.min(1, s * 1500) * a; b.add(i, y, pan); rv.add(i, y * .35, -pan) }) }
const roll = (t, d, m, { v0 = .08, v1 = .7, rate = 19 } = {}) => { for (let tt = 0; tt < d; tt += 1 / rate) { const u = tt / d; timp(t + tt + D.rnd() * .006, m, { v: lerp(v0, v1, u ** 1.7) * (.85 + .3 * D.rnd()), d: .32 }) } }
const brush = (t, { v = 1, d = .045, pan = .15, f = 3300 } = {}) => { const F = new SVF(), a = .1 * v * ve(.2); span(t + hu(5), d * 6, (i, s) => { const y = F.run(D.nz(), f, .9).bp * Math.exp(-s / d) * Math.min(1, s * 800) * a; mus.add(i, y, pan); rv.add(i, y * .25, -pan) }) }
const swish = (t, d, v = 1) => D.air(mus, t, d, u => 2400 + 1400 * Math.sin(Math.PI * u), D.hump(.4), { v: .055 * v, q: .8, pan: .15, rev: rv, send: .2 })
const tri = (t, v = 1) => { let p = 0, q = 0; span(t, 1.6, (i, s) => { p += 4390 / SR; q += 6130 / SR; const y = (Math.sin(TAU * p) + .6 * Math.sin(TAU * q)) * Math.exp(-s * 3.4) * Math.min(1, s * 4000) * .022 * v; mus.add(i, y, .35); rv.add(i, y * .6, -.35) }) }
// strings: a few saws, soft; and the same with a shaking bow, for whatever is about to happen
const strings = (t, ms, dur, { v = 1, cut = 1500, a = .35, r = .8 } = {}) => D.pad(mus, t, ms, dur, { v: .034 * v, cut, a, r, rev: rv, send: .5 })
function trem(t, ms, dur, { v0 = .2, v1 = 1, rate = 13, cut = 2200, glide = 0 } = {}) { ms.forEach((m, k) => { const o = [new Osc('saw'), new Osc('saw')], F = new SVF(), f = mtof(m); span(t, dur + .15, (i, s) => { const uu = Math.min(1, s / dur), e = lerp(v0, v1, uu ** 1.5) * .03 * (s > dur ? Math.max(0, 1 - (s - dur) / .12) : 1) * (.55 + .45 * Math.sin(TAU * rate * s + k)), g = f * 2 ** (glide * uu / 12), y = F.run(o[0].next(g * 1.004) + o[1].next(g * .996), cut * (.6 + .8 * uu), .8).lp * e * Math.min(1, s * 30); mus.add(i, y, -.3 + .3 * k); rv.add(i, y * .4, .3 - .3 * k) }) }) }
const wood = (b, t, { hi = 0, v = .16, pan = 0 } = {}) => D.bonk(b, t, { v, f: hi ? 980 : 640, pan, rev: rv })
const whoosh = (b, t, d, { v = .12, up = 1, pan = 0, f0 = 500, f1 = 3800 } = {}) => D.air(b, t, d, u => up ? lerp(f0, f1, u ** 1.5) : lerp(f1, f0, u ** .7), D.hump(up ? .7 : .25), { v, q: 1.4, pan, rev: rv, send: .2 })
function creak(b, t, d, { v = .05, f0 = 300, f1 = 520, pan = 0 } = {}) { const o = new Osc('saw'), F = new SVF(); let g = 0; span(t, d, (i, s, u) => { const rate = lerp(18, 34, u), stick = Math.sin(TAU * rate * s) > -.2 ? 1 : .15; g += (stick - g) * .02; const f = lerp(f0, f1, u) * (1 + .01 * Math.sin(s * 90)), y = F.run(o.next(f), f * 3.2, 3).bp * g * Math.min(1, s * 40, (d - s) * 30) * v; b.add(i, y, pan); rv.add(i, y * .15, pan) }) }
function ratchet(b, t, d, { v = .1, pan = 0, f0 = 500, f1 = 1200 } = {}) { let tt = 0; while (tt < d) { const u = tt / d; D.bonk(b, t + tt, { v: v * (.6 + .4 * u), f: lerp(f0, f1, u), pan }); tt += lerp(.075, .028, u) } }
function rattle(b, t, d, { v = .07, pan = 0, f = 900 } = {}) { for (let tt = 0; tt < d; tt += 1 / 24) D.bonk(b, t + tt, { v: v * (.7 + .6 * D.rnd()), f: f * (.9 + .25 * D.rnd()), pan }) }
function gong(b, t, d, { v = .2, f = 82, pan = 0 } = {}) { let p = 0, q = 0; span(t, d, (i, s) => { const k = Math.exp(-s * 3 / d), w = 1 + .02 * Math.sin(TAU * 7 * s); p += f * w / SR; q += f * 1.5 * w / SR; const y = (Math.sin(TAU * p) + .5 * Math.sin(TAU * q)) * k * (1 + .5 * Math.sin(TAU * 9 * s) * k) * Math.min(1, s * 300) * v; b.add(i, y, pan); rv.add(i, y * .3, -pan) }) }
function dizzy(b, t, d, { v = .03 } = {}) { let p = 0, q = 0; span(t, d, (i, s, u) => { const w = Math.sin(TAU * 3.2 * s); p += (880 + 60 * w) / SR; q += (1320 - 90 * w) / SR; const y = (Math.sin(TAU * p) + .6 * Math.sin(TAU * q)) * Math.sin(Math.PI * u) * v; b.add(i, y, .5 * w); rv.add(i, y * .4, -.5 * w) }) }
// an engine: low, uneven, and something hissing on top of it
function engine(b, t, d, { v = .1, die = 0 } = {}) { const F = new SVF(), G = new SVF(); let w = 0; span(t, d, (i, s, u) => { w += (D.nz() - w) * .0015; const e = Math.min(1, s * 12) * (die ? (1 - u) ** 1.5 : Math.min(1, (d - s) * 14)), n = D.nz(), y = (F.run(n, 150 * (1 + w * 6) * (die ? 1 - .5 * u : 1), .9).lp * 1.6 + G.run(n, 1500, 1.1).bp * .16) * (1 + .3 * Math.sin(TAU * 31 * s)) * e * v; b.add(i, y, -.1); rv.add(i, y * .1, .1) }) }

// ---------------------------------------------------------------------------------------------------- the tune
const CH = { G6: { g: [55, 59, 62, 64], r: 43, f: 38 }, B7: { g: [54, 57, 59, 63], r: 47, f: 42 }, C: { g: [55, 60, 64, 67], r: 48, f: 43 }, Cm: { g: [55, 60, 63, 67], r: 48, f: 43 }, G: { g: [55, 59, 62, 67], r: 43, f: 38 }, E7: { g: [56, 59, 62, 64], r: 40, f: 47 }, A7: { g: [55, 57, 61, 64], r: 45, f: 40 }, D7: { g: [54, 57, 60, 62], r: 38, f: 45 } }
const PROG = [['G6', 'G6'], ['B7', 'B7'], ['C', 'C'], ['Cm', 'Cm'], ['G', 'E7'], ['A7', 'D7'], ['G', 'G'], ['G', 'D7']]
// [where in the bar (in quarters), note, how long]
const THEME = [[[0, 76, 1.5], [1.5, 74, .5], [2, 71, 1], [3, 74, 1]], [[0, 75, 1.5], [1.5, 71, .5], [2, 69, 1], [3, 71, 1]], [[0, 76, 1.5], [1.5, 79, .5], [2, 84, 1.5], [3.5, 83, .5]], [[0, 79, 1], [1, 75, 1], [2, 72, 2]],
  [[0, 74, 1], [1, 71, 1], [2, 68, .5], [2.5, 71, .5], [3, 76, 1]], [[0, 73, 1], [1, 76, .5], [1.5, 79, .5], [2, 78, 1], [3, 72, 1]], [[0, 71, .5], [.5, 74, .5], [1, 79, 2.5]], [[0, 79, .5], [.5, 78, .5], [1, 76, .5], [1.5, 74, .5], [2, 71, 1]]]
// the second voice: the next note of the chord below the tune, at least a third away
const under = (m, name) => { const pc = CH[name].g.map(x => x % 12); for (let x = m - 3; x > m - 12; x--) if (pc.includes(x % 12)) return x; return m - 12 }
const PICK = [67, 71, 74]                                                                              // g, b, d: something is made
const pickup = (t, step, fn, v = 1) => PICK.forEach((m, i) => fn(t + i * step, m, step * .9, v * (.8 + .1 * i)))
// the band at speed: a bar of the tune is a second. Bass on the beats, guitar between them, brushes all the time
function band(t0, bars, { bar0 = 0, v = 1, lead = whistle, double = 1, claps = 0, until = 1e9, kick = 1, second = 0 } = {}) { const U = .25
  for (let i = 0; i < bars; i++) { const bar = (bar0 + i) % 8, t = t0 + i * 4 * U, [a, c] = PROG[bar].map(n => CH[n]); if (t >= until - .01) break
    for (let h = 0; h < 2; h++) { const ch = h ? c : a, tt = t + h * 2 * U; if (tt >= until - .01) break
      ubass(tt, h && c === a ? ch.f : ch.r, .3, v); gtr(tt + U, ch.g.map(m => m + 12), { v: v * .9, up: h, len: .11 })
      if (kick) D.kick(mus, tt, { v: .2 * v, f: 54, d: .16, click: .2 }); brush(tt, { v: .5 * v }); brush(tt + U, { v: v }); brush(tt + U * 1.5, { v: .35 * v, d: .03 })
      if (claps) { D.clap(mus, tt + hu(6), { v: .1 * v * claps, rev: rv }); D.clap(mus, tt + U + hu(6), { v: .07 * v * claps, rev: rv }) } }
    for (const [bt, m, d] of THEME[bar]) { const tn = t + bt * U + hu(4), dn = Math.min(d * U * .94, until - tn - .02); if (dn <= .03) continue
      lead(tn, m, dn, { v: 1.25 * v * (d >= 1 ? 1 : .86) }); if (double && d >= 1) glock(tn, m + 12, { v: .7 * v, d: .5 + d * .3 }); if (second && d >= 1) clar(tn, under(m, PROG[bar][bt < 2 ? 0 : 1]), dn, { v: .5 * v, soft: 1 }) } } }

// ---------------------------------------------------------------------------------------------------- what the film asks for
const H = {
  comet: (t, c) => { const d = c.d / FPS; D.glide(fx, t, d, 2300, c.last ? 520 : 460, { v: .085, type: 'sin', shape: 1.5, pan: -.1, rev: rv, trem: .012, env: u => Math.min(1, u * 10) * (.3 + .7 * u ** 1.4) * Math.min(1, (1 - u) * 60) }); D.air(fx, t, d, u => 700 + 2600 * u, u => u ** 2 * Math.min(1, (1 - u) * 50), { v: .16, q: 1.2, rev: rv, send: .2 }) },
  ask: (t, c) => glock(t, [83, 86, 88][c.n % 3], { v: .55, b: fx, pan: -.2, d: .7 }),
  scrape: (t, c) => { const d = c.d / FPS; D.nib(fx, t, d, { v: .42, pan: -.1, beats: 18 }); D.air(fx, t, d, u => 260 + 240 * u, u => Math.min(1, u * 8) * Math.min(1, (1 - u) * 12), { v: .2, q: .8, mode: 'lp', pan: (u) => -.6 + 1.2 * u }) },
  skip: (t, c) => { D.tom(fx, t, 112 - 16 * c.n, { v: .3, d: .14 }); D.pop(fx, t, { v: .14, f: 380, up: 1.6, d: .05 }) },
  donk: t => { D.bonk(fx, t, { v: .5, f: 430, rev: rv }); D.tom(fx, t, 100, { v: .42, d: .2 }); D.boing(fx, t, 176, { v: .14, d: .6, wob: 12, rev: rv }); dip(t, .5, .08, .4) },
  tense: (t, c) => { const d = c.d / FPS; creak(fx, t, d, { v: .06, f0: 240, f1: 780 }); D.glide(fx, t, d, 170, 560, { v: .035, type: 'saw', shape: 1.7, rev: rv, env: u => u ** 1.4 * Math.min(1, (1 - u) * 40) }) },
  ripple: (t, c) => D.nib(fx, t, c.d / FPS, { v: c.far ? .2 : .26, pan: .15, soft: .4, beats: 8 }),
  // the line grows: every hump that gets to its tip is the next note up, and something small goes bloop
  hump: (t, c) => { const u = c.n / c.of, m = 43 + 12 * Math.floor(c.n / 4) + [0, 4, 7, 9][c.n % 4]; pizz(t, m, { v: .55 + .5 * u, pan: -.3 + .6 * u }); if (c.n >= 4) harp(t, m + 12, { v: .3 + .5 * u }); if (c.n >= 7) glock(t, m + 24, { v: .3 + .4 * u }); D.slide(fx, t - .07, .15, 240 + 34 * c.n, 400 + 60 * c.n, { v: .04, rev: rv }); D.nib(fx, t - .1, .2, { v: .16, pan: -.2 + .5 * u, soft: .4, beats: 3 }) },
  sputter: (t, c) => { for (let i = 0; i < 3; i++) D.pop(fx, t + i * .042, { v: .15, f: 150 + 34 * i, up: .5, d: .04 }) },
  kick: (t, c) => { D.boom(fx, t, { v: .32, f: 50, from: 120, d: .35, rev: rv }); whoosh(fx, t, .3, { v: .14, up: 1, f0: 300, f1: 2400 }); D.tom(fx, t, 70, { v: .3, d: .2 }) },
  tick: (t, c) => D.bonk(fx, t, { v: .13 + .04 * c.n, f: 900 + 240 * c.n, pan: -.3 + .15 * c.n }),
  clatter: (t, c) => { rattle(fx, t, c.d / FPS, { v: .06, f: 420, pan: -.5 }); engine(fx, t, c.d / FPS, { v: .07, die: 1 }) },
  squash: (t, c) => { D.boing(fx, t, 120 + 26 * c.n, { v: .12, d: .35, wob: 14 + 3 * c.n, deep: .3 }); creak(fx, t, .2, { v: .05, f0: 260 + 60 * c.n, f1: 420 + 90 * c.n, pan: -.5 }); D.tom(fx, t, 84 - 6 * c.n, { v: .24, d: .14, pan: -.4 }) },
  whoosh: (t, c) => whoosh(fx, t, c.d / FPS, { v: .2, up: 1, pan: .2 }),
  shiver: (t, c) => rattle(fx, t, c.d / FPS, { v: .03, f: 2100 }),
  tock: (t, c) => wood(fx, t, { hi: c.hi, v: c.other ? .07 : .09, pan: c.other ? .5 : -.3 }),
  sigh: (t, c) => D.sigh(fx, t, c.d / FPS, { v: .07, pan: -.2 }),
  fall: (t, c) => D.glide(fx, t, c.d / FPS, c.up ? 620 : 1900, c.up ? 1500 : c.long ? 900 : 470, { v: c.short ? .05 : .065, type: 'sin', shape: c.up ? .45 : 1.5, pan: .1, rev: rv, trem: .01, env: u => Math.min(1, u * 8) * (c.up ? Math.sin(Math.PI * u) ** .5 : .3 + .7 * u) * Math.min(1, (1 - u) * 30) }),
  gasp: t => D.sigh(fx, t, .16, { v: .1, up: true }),
  bonk: (t, c) => { D.bonk(fx, t, { v: c.big ? .6 : .35, f: 520, rev: rv }); D.tom(fx, t, 120, { v: .5, d: .25 }); D.pop(fx, t, { v: .3, f: 300, up: .5, d: .08 }); timp(t, 43, { v: .9, d: 1.1 }); D.crash(mus, t, { v: .07, d: .35, rev: rv }); dip(t, .35, .1, .5) },
  boing: (t, c) => { D.boing(fx, t, c.up ? 190 : 150, { v: c.big ? .26 : .16, d: c.big ? 1 : .7, rev: rv }); if (c.big) { D.tom(fx, t, 110, { v: .5, d: .2 }); D.pop(fx, t, { v: .34, f: 240, up: 3, d: .08, rev: rv }); D.kick(fx, t, { v: .6, f: 52, d: .18, click: .3 }); dip(t, .4, .06, .3) } },
  thud: (t, c) => { D.kick(fx, t, { v: (c.big ? .8 : .5) * (c.v ?? 1), f: 44, d: .22, click: .3 }); D.air(fx, t, .12, () => 300, u => 1 - u, { v: .08 * (c.v ?? 1), q: .8, mode: 'lp' }); if (c.big) dip(t, .5, .08, .4) },
  clack: (t, c) => D.bonk(fx, t, { v: .22 * (c.v ?? 1), f: 1500, pan: .1 }),
  dizzy: (t, c) => dizzy(fx, t, c.d / FPS),
  rattle: (t, c) => rattle(fx, t, c.d / FPS, { v: .05 }),
  sprout: t => D.pop(fx, t, { v: .2, f: 500, up: 2.2, d: .09, rev: rv }),
  draw: (t, c) => D.nib(fx, t, c.d / FPS, { v: c.soft ? .2 : .32, pan: .1, soft: c.soft ? .5 : 0, beats: 5 }),
  rise: (t, c) => D.slide(fx, t, c.long ? (c.d ? c.d / FPS : 1.0) : .32, c.long ? 360 : 500, c.long ? 2400 : 1300, { v: .07 * (c.v ?? 1), rev: rv, vib: .012 }),
  bloom: (t, c) => { [79, 83, 86, 88].forEach((m, i) => D.bell(mus, t + i * .06, m, { v: .07 * (c.last ? 1.2 : 1) * (i === 3 ? .7 : 1), dur: c.last ? 2.6 : 1.8, ratio: 3.01, idx: 1.2, pan: -.3 + i * .2, rev: rv, send: .6 })); PICK.forEach((m, i) => glock(t + i * .06, m + 12, { v: .5 })) },
  bloomS: t => PICK.forEach((m, i) => glock(t + i * .07, m + 24, { v: .6 })),
  take: t => D.pop(fx, t, { v: .14, f: 700, up: 1.5, d: .05 }),
  pick: t => D.snap(fx, t, { v: .12 }),
  pluck: (t, c) => ks(fx, t, 62, { v: .3 * (c.v ?? 1), dur: .6, damp: .4, send: .3 }),
  creak: (t, c) => creak(fx, t, c.d / FPS, { v: .05 }),
  twang: (t, c) => { if (c.tight) { ks(fx, t, 55, { v: .55, dur: .9, damp: .25, send: .3 }); D.boing(fx, t, 230, { v: .17, d: .7, wob: 23, deep: .2, rev: rv }); D.snap(fx, t, { v: .3 }); dip(t, .5, .06, .3); return } if (c.d) { D.boing(fx, t, 210, { v: .16, d: c.d / FPS * 1.6, wob: 26, deep: .28, rev: rv }); return } ks(fx, t, 43, { v: .5, dur: 1.2, damp: .3, send: .3, sub: .4 }); D.boing(fx, t, 98, { v: .14, d: .9, wob: 9 }); if (c.big) dip(t, .5, .05, .3) },
  strain: (t, c) => creak(fx, t, c.d / FPS, { v: .04, f0: 420, f1: 470 }),
  zip: t => { whoosh(fx, t, .3, { v: .22, up: 1 }); D.slide(fx, t, .26, 300, 1700, { v: .08, rev: rv }) },
  thump: (t, c) => { D.kick(fx, t, { v: .6 * (c.v ?? 1), f: 50, d: .2 }); D.tom(fx, t, 90, { v: .3 * (c.v ?? 1), d: .2 }) },
  wobble: (t, c) => D.boing(fx, t, 330, { v: .07 * (c.v ?? 1), d: .8, wob: 7, deep: .2, rev: rv }),
  turn: t => D.slide(fx, t, .14, 620, 900, { v: .04, rev: rv }),
  nod: t => D.pop(fx, t, { v: .08, f: 640, up: .7, d: .05 }),
  tink: t => { D.bell(fx, t, 88, { v: .06, dur: .9, rev: rv }); tri(t, .8) },
  whip: (t, c) => whoosh(fx, t, .22, { v: .16, up: 1, f0: 700, f1: 4200 }),
  shake: (t, c) => rattle(fx, t, c.d / FPS * .6, { v: .03, f: 1400 }),
  say: (t, c) => { kazoo(t, 62, .2, { v: 1.1, pan: -.2, b: fx }); kazoo(t + .25, 67, .32, { v: 1.1, pan: -.2, b: fx }) },
  crank: (t, c) => ratchet(fx, t, c.d / FPS, { v: .08 }),
  shoot: (t, c) => { D.slide(fx, t, c.long ? 1.0 : .34, 300, c.long ? 2600 : 3000, { v: .09, rev: rv, vib: .01 }); D.pop(fx, t, { v: .3, f: 240, up: 3, d: .07 }); whoosh(fx, t, c.long ? .8 : .3, { v: c.big ? .16 : .1 }) },
  ding: (t, c) => { glock(t, 91, { v: .9 * (c.v ?? 1), b: fx, d: 1.5 }); glock(t + .01, 98, { v: .4 * (c.v ?? 1), b: fx, d: 1.1 }); tri(t, c.v ?? 1) },
  pip: (t, c) => D.pop(fx, t, { v: .12, f: [700, 840, 940, 1120][c.n % 4], up: 1.3, d: .05, rev: rv }),
  look: (t, c) => D.glide(fx, t, c.d / FPS, 520, 700, { v: .022, type: 'sin', shape: 1, rev: rv }),
  situp: (t, c) => D.slide(fx, t, .18, 300, 460, { v: .04 * (c.v ?? 1) }),
  lasso: (t, c) => { const d = c.d / FPS; let tt = 0, k = 0; while (tt < d - .05) { const l = lerp(.34, .13, tt / d); D.air(fx, t + tt, l, u => 500 + 900 * (tt / d) + 700 * Math.sin(Math.PI * u), D.hump(.5), { v: .07 + .08 * tt / d, q: 2, pan: k % 2 ? .5 : -.5, rev: rv, send: .2 }); tt += l * .8; k++ } },
  slap: t => D.clap(fx, t, { v: .2, rev: rv }),
  bulge: (t, c) => { D.pop(fx, t, { v: c.big ? .34 : .22, f: c.big ? 90 : 130, up: 2, d: c.big ? .16 : .1, rev: rv }); D.boing(fx, t, c.big ? 70 : 100, { v: .08, d: .3, wob: 9 }) },
  make: (t, c) => { D.pop(fx, t, { v: c.big ? .3 : .18, f: 260 + 30 * c.n, up: 2.4, d: .07, rev: rv }); D.nib(fx, t, .36, { v: .28, pan: -.2, beats: 9 }); if (!c.big) pizz(t, [79, 83, 86, 88, 91, 95, 98, 100][c.n % 8], { v: .5, pan: .1 }) },
  step: (t, c) => D.tom(fx, t, (c.n ?? 0) % 2 ? 104 : 88, { v: .16 * (c.v ?? 1), d: .12, pan: -.1 }),
  rumble: (t, c) => { D.air(fx, t, c.d / FPS, () => 110, D.hump(.3), { v: .3, q: .7, mode: 'lp' }); D.boom(fx, t, { v: .3, f: 36, from: 70, d: .7 }) },
  heave: (t, c) => { D.tom(fx, t, c.big ? 62 : 74, { v: c.big ? .5 : .36, d: .3 }); D.sigh(fx, t, .2, { v: .05, up: true }) },
  mod: (t, c) => { D.boing(fx, t, 180 + 22 * (c.n % 8), { v: .11, d: .5, wob: 11 }); D.slide(fx, t + .08, .2, 500, 1000 + 80 * (c.n % 8), { v: .04, rev: rv }) },
  fling: (t, c) => { const d = c.d / FPS; if (c.close) { D.air(fx, t, d, u => 900 + 700 * Math.sin(u * 30), u => Math.min(1, u * 14) * Math.min(1, (1 - u) * 30), { v: .32, q: .9, rev: rv, send: .15 }); D.slide(fx, t, d, 900, 1500, { v: .07, rev: rv, vib: .04 }); return } D.slide(fx, t, d * .42, 480, 1750, { v: .085, rev: rv, vib: .02 }); D.slide(fx, t + d * .42, d * .58, 1750, 640, { v: .085, rev: rv, vib: .03 }); whoosh(fx, t, d, { v: .08 }) },
  snap: t => { D.snap(fx, t, { v: .22 }); D.pop(fx, t, { v: .16, f: 900, up: .5, d: .05 }) },
  scribble: (t, c) => D.nib(fx, t, c.d / FPS, { v: .4, pan: .2, beats: 14 }),
  fuse: (t, c) => D.air(fx, t, c.d / FPS, u => 3000 + 3500 * u, u => .3 + .7 * u, { v: .07, q: 2.4, pan: .2 }),
  fire: (t, c) => { D.boom(fx, t, { v: c.big ? .6 : .45, f: 44, from: 130, d: .5, rev: rv }); whoosh(fx, t, .4, { v: .2, up: 1, f0: 300, f1: 2600 }); if (c.big) dip(t, .5, .08, .4) },
  roar: (t, c) => engine(fx, t, c.d / FPS, { v: c.big ? .07 : .055, die: c.dying }),          // lower than it was: there is a tune over it now
  jerk: t => whoosh(fx, t, .12, { v: .05, f0: 900, f1: 3000 }),
  whee: (t, c) => D.slide(fx, t, .3, c.up ? 700 : 600, c.up ? 1500 : 1200, { v: .05, rev: rv, vib: .03 }),
  slam: (t, c) => D.tom(fx, t, 180 - c.n * 14, { v: .26, d: .2, pan: c.n % 2 ? .4 : -.4 }),
  cough: (t, c) => { D.pop(fx, t, { v: .34, f: 210 - 30 * c.n, up: .4, d: .13 }); D.air(fx, t, .12, () => 900, u => (1 - u) ** 2, { v: .2, q: .8 }); engine(fx, t + .13, .1, { v: .08 }) },
  pat: t => D.clap(fx, t, { v: .1 }),
  buck: t => { whoosh(fx, t, .28, { v: .2, up: 0, f0: 400, f1: 3600, pan: -.4 }); D.boing(fx, t, 150, { v: .2, d: .5, wob: 15 }); D.tom(fx, t, 96, { v: .4, d: .2 }); D.pop(fx, t, { v: .3, f: 300, up: 2.6, d: .08 }) },
  doink: t => { D.bonk(fx, t, { v: .7, f: 300, rev: rv }); D.kick(fx, t, { v: .9, f: 46, d: .3 }); D.boing(fx, t, 120, { v: .2, d: 1.1, wob: 8, deep: .3 }); D.crash(fx, t, { v: .08, d: .8, rev: rv }); timp(t, 38, { v: 1, d: 1.2 }); dip(t, .3, .2, .6) },
  ringwall: (t, c) => gong(fx, t, c.d / FPS * 1.4, { v: c.big ? .22 : .16, f: c.big ? 73 : 82 }),
  squeak: (t, c) => { D.squeak(fx, t, c.d / FPS, { v: .07, f: 1700 }); D.glide(fx, t, c.d / FPS, 900, 420, { v: .03, type: 'sin', shape: 1.4 }) },
  skid: (t, c) => D.squeak(fx, t, .14, { v: .04, f: 1300 + 100 * c.n }),
  puff: t => D.air(fx, t, .3, () => 600, u => (1 - u) ** 2, { v: .12, q: .7, mode: 'lp' }),
  stretch: (t, c) => { D.glide(fx, t, c.d / FPS, 70, 330, { v: .06 * (c.v ?? 1), type: 'saw', shape: .6, rev: rv, env: u => Math.min(1, u * 6) * (.4 + .6 * u) * Math.min(1, (1 - u) * 20) }); creak(fx, t, c.d / FPS, { v: .05, f0: 200, f1: 700 }) },
  hop: t => { D.pop(fx, t, { v: .2, f: 300, up: 2.4, d: .07 }); whoosh(fx, t, .18, { v: .08 }) },
  voim: t => { ks(fx, t, 38, { v: .6, dur: 1.4, damp: .25, send: .3, sub: .5 }); D.pop(fx, t, { v: .4, f: 200, up: 4, d: .1, rev: rv }); D.boing(fx, t, 80, { v: .18, d: 1.2, wob: 7 }); D.crash(fx, t, { v: .06, d: .7, rev: rv }); dip(t, .4, .1, .4) },
  rub: (t, c) => D.squeak(fx, t, c.d / FPS, { v: .02, f: 700 }),
  round: (t, c) => { const m = [67, 71, 74, 76, 79, 83, 86, 88, 91][c.n % 9]; kazoo(t, m - 12, .2, { v: .9 }); pizz(t, m, { v: .8, pan: .2 }); D.pop(fx, t, { v: .1, f: 400, up: 1.8, d: .05 }) },
  stomp: (t, c) => { D.kick(fx, t, { v: c.big ? .8 : .5, f: 50, d: .2 }); D.clap(fx, t, { v: .12, rev: rv }) },
  hum: (t, c) => D.pad(mus, t, [31, 43, 50], c.d / FPS, { v: .04, cut: 480, a: .4, r: .5, rev: rv }),
  meet: () => {}, knot: t => { D.pop(fx, t, { v: .16, f: 900, up: 1.6, d: .04 }); glock(t, 93, { v: .4, b: fx, d: .5 }) },
  breath: (t, c) => D.boom(fx, t, { v: .16 + .07 * c.n, f: 40, from: 70, d: .5 }),
  swell: (t, c) => D.glide(fx, t, c.d / FPS, 110, 520, { v: .04, type: 'saw', shape: 1.6, rev: rv, env: u => u ** 1.5 * Math.min(1, (1 - u) * 40) }),
  plop: t => { D.pop(fx, t, { v: .7, f: 140, up: 5, d: .12, rev: rv }); D.boom(fx, t, { v: .6, f: 38, from: 110, d: .9, rev: rv }); D.crash(fx, t, { v: .16, d: 1.6, rev: rv }); D.snap(fx, t, { v: .4 }); dip(t, .45, .1, .5) },
  pop2: t => D.pop(fx, t, { v: .3, f: 420, up: 3, d: .07, rev: rv }),
  scatter: (t, c) => { const N = [91, 88, 86, 83, 79, 76, 74, 71, 67, 64, 62, 59, 55]; for (let i = 0; i < 30; i++) { const u = i / 30, tt = t + c.d / FPS * u ** 1.5 + D.rnd() * .04, m = N[Math.min(N.length - 1, Math.floor(u * N.length + D.rnd() * 2))]; if (i % 3) pizz(tt, m, { v: .8 * (1 - .6 * u), pan: D.nz() * .8 }); else glock(tt, m + 12, { v: .7 * (1 - .6 * u), pan: D.nz() * .8, d: .6 }) } },
  flip: (t, c) => { const d = c.d / FPS; D.slide(fx, t, d * .5, 800, 1500, { v: .05, rev: rv }); D.slide(fx, t + d * .5, d * .5, 1500, 900, { v: .05, rev: rv }) },
  title: () => {}, end: () => {},
}
const C = cues(), missing = new Set(); for (const c of C) { const h = H[c.name]; if (h) h(c.F / FPS, c); else missing.add(c.name) } if (missing.size) console.log('no sound for:', [...missing].join(' '))

// ---------------------------------------------------------------------------------------------------- the music, seventh cut
// The little band is gone: he found it boring, and asked for rhythm and for a synth. So: a drum machine, a bass that ducks under the kick,
// a pluck that plays sixteenths, a lead, pads. 120 beats a minute, which is the count the film has been cut on all along (12 pictures a beat,
// 3 a sixteenth), so every hit in the picture that lies on that count is a hit in the music. E minor; four chords, two beats each: Em, C, G, D.
// One tune over them, a small bar to each chord:   e e d b | e e d g | d d b g | a a b d   (the rhythm is the same in all four: 1, and-a, .. 4).
// It is heard five times: at the house, on the rocket, for the other one (in his voice), when it all goes, and at the end. Whenever it is about
// to come, the three notes g, b, d run up to its first e; they were the film's three notes before, and they are the three words at the end,
// where the chord they have been running at all along turns out to be G major.
// What the film asks for by name (the noises, and the notes that belong to pictures: the line's eleven, the rounds) is as it was.
const syn = new Bus(sec), bsb = new Bus(sec), drm = new Bus(sec), ldb = new Bus(sec), dl = new Bus(sec), sc = new Float32Array(mus.n).fill(1), S = .125, b_ = f => f / FPS          // plucks and pads; bass; drums; lead and chords; what goes into the echo
// the kick pushes the bass and the pads down for a quarter of a second: that is what makes it breathe
const pump = (t, depth = .34, back = .26) => { const i0 = Math.round(t * SR), n = Math.round(back * SR); for (let i = 0; i < n; i++) { const j = i0 + i; if (j < 0 || j >= sc.length) continue; const u = i / n, g = depth + (1 - depth) * u * u; if (g < sc[j]) sc[j] = g } }
const K = (t, v = 1, soft = 0) => { D.kick(drm, t, { v: (soft ? .3 : .5) * v, f: soft ? 46 : 52, d: soft ? .17 : .24, click: soft ? .12 : .5 }); pump(t, soft ? .62 : .32) }
const CL = (t, v = 1) => { D.clap(drm, t + hu(3), { v: .16 * v, rev: rv }); D.snare(drm, t, { v: .09 * v, d: .11, rev: rv }) }
const HH = (t, v = 1, open = 0) => D.hat(drm, t + hu(2), { v: (open ? .1 : .085) * v * ve(.15), d: open ? .08 : .02, pan: open ? .3 : .18 })
const SN = (t, v = 1) => D.snare(drm, t, { v: .13 * v, d: .1, rev: rv })
const BS = (t, m, d = S * .85, v = 1) => D.bass(bsb, t, m, d, { v: .32 * v, drive: 1.7, cut: 640 })
const PL = (t, m, { v = 1, d = .07, bright = 1, pan = 0, echo = .3 } = {}) => D.lead(syn, t, m, d, { v: .2 * v, bright, pan, rel: .1, det: 9, sub: 0, rev: dl, send: echo })
const LD = (t, m, d, { v = 1, pan = -.12, bright = 1.25 } = {}) => D.lead(ldb, t, m, d, { v: .3 * v, bright, pan, rel: .14, det: 12, sub: .25, rev: dl, send: .3 })
// the other one's voice: square, an octave lower and the note itself, to the right
const LD2 = (t, m, d, { v = 1, pan = .3 } = {}) => { D.chip(ldb, t, m - 12, d, { v: .13 * v, w: .3, pan, rev: dl, send: .25 }); D.chip(ldb, t, m, d, { v: .075 * v, w: .5, pan, rev: dl, send: .25 }) }
const PD = (t, ms, d, { v = 1, cut = 900, rise = null, a = .03 } = {}) => D.pad(syn, t, ms, d, { v: .05 * v, cut, rise, a, r: .2, rev: rv, send: .35 })
const ST = (t, ms, v = 1, d = .16) => ms.forEach((m, i) => D.lead(ldb, t, m, d, { v: .12 * v, bright: 1.4, pan: -.45 + .9 * i / Math.max(1, ms.length - 1), rel: .3, det: 14, sub: 0, rev: dl, send: .35 }))
// what comes before something: air that gets brighter, a saw that goes up two octaves, a snare that gets faster
const RISE = (t, d, v = 1) => { D.air(mus, t, d, u => 450 * 18 ** u, u => u ** 2.2 * Math.min(1, (1 - u) * 50), { v: .095 * v, q: 2.2, rev: rv, send: .2 }); D.glide(mus, t, d, 196, 784, { v: .026 * v, type: 'saw', shape: 2.2, rev: rv, env: u => u ** 2 * Math.min(1, (1 - u) * 60) }) }
const ROLL = (t, d, v = 1) => { let x = 0; while (x < d - .02) { const u = x / d; SN(t + x, v * (.25 + .75 * u * u)); x += u < .45 ? S * 2 : u < .8 ? S : S / 2 } }
const HIT = (t, v = 1) => { D.boom(mus, t, { v: .36 * v, f: 38, from: 110, d: .8, rev: rv }); D.crash(mus, t, { v: .06 * v, d: 1.1, rev: rv }); pump(t, .25, .36) }
const RUN = (t0, t1, ms, v = 1) => ms.forEach((m, i) => PL(t0 + (t1 - t0) * i / ms.length, m, { v: v * (.6 + .5 * i / ms.length), bright: 1 + .5 * i / ms.length, pan: -.4 + .8 * i / ms.length, d: .05 }))
const PICKUP = (t, lead = LD, v = 1) => [67, 71, 74].forEach((m, i) => { lead(t + (i - 3) * S, m, S * .8, { v: v * (.8 + .1 * i) }); SN(t + (i - 3) * S, .5 + .15 * i) })
const CHD = { Em: { b: 40, a: [64, 67, 71, 76], p: [52, 59, 64, 67] }, C: { b: 36, a: [60, 64, 67, 72], p: [48, 55, 60, 64] }, G: { b: 43, a: [62, 67, 71, 74], p: [55, 59, 62, 67] }, D: { b: 38, a: [62, 66, 69, 74], p: [50, 57, 62, 66] } }
const LOOP = ['Em', 'C', 'G', 'D'], TUNE = { Em: [76, 76, 74, 71], C: [76, 76, 74, 79], G: [74, 74, 71, 67], D: [69, 69, 71, 74] }, TR = [[0, 2], [2, 1], [3, 3], [6, 2]]          // where in the small bar its four notes are, and how long
// beats of it from t0. s0: which sixteenth of the round it starts on. kick: four (every beat), soft, half, none. hats: eighths or sixteenths.
// clap: on two and four, or (2) on every beat. bass: 1 rolls (three sixteenths after every kick, the middle one an octave up), 2 only answers the kick.
// lead: a (he), b (the other one), hi (he, and an octave above)
function groove(t0, beats, { s0 = 0, chords = LOOP, kick = 'four', hats = 1, clap = 0, bass = 1, arp = 0, lead = null, pad = 0, v = 1, bright = 1, swell = 0 } = {}) {
  const n = Math.round(beats * 4), N = chords.length * 8; for (let s = 0; s < n; s++) { const t = t0 + s * S, ls = (((s + s0) % N) + N) % N, name = chords[ls >> 3], ch = CHD[name], q = s % 4, w = v * (swell ? lerp(1 - swell, 1, s / n) : 1)
    if (q === 0 && kick === 'four') K(t, w); else if (q === 0 && kick === 'soft') K(t, w, 1); else if (kick === 'half' && s % 8 === 0) K(t, w)
    if (clap && (clap > 1 ? q === 0 : s % 8 === 4)) CL(t, w)
    if (hats && (hats > 1 || s % 2 === 0)) HH(t, w * [.5, .3, 1, .35][q], q === 2)
    if (bass === 1) { if (q) BS(t, ch.b + (q === 2 ? 12 : 0), S * .85, w * [0, .65, 1, .7][q]) } else if (bass === 2 && q === 2) BS(t, ch.b + 12, S * 1.5, w * .9)
    if (arp) PL(t, ch.a[[0, 2, 1, 2, 3, 2, 1, 2][s % 8]], { v: arp * w * [1, .5, .7, .5, .9, .5, .7, .5][s % 8], bright, pan: s % 2 ? .35 : -.35 })
    if (pad && (ls % 8 === 0 || s === 0)) PD(t, ch.p, (8 - ls % 8) * S * .97, { v: pad * w })
    if (lead) TR.forEach(([hs, l], i) => { if (hs !== ls % 8) return; const m = TUNE[name][i]; if (lead === 'b') LD2(t, m, l * S * .9, { v: w }); else LD(t, m, l * S * .9, { v: w }); if (lead === 'hi') LD(t, m + 12, l * S * .9, { v: w * .45, pan: .25, bright: 1.4 }) }) } }

// A · it comes down: sixteenths on one chord that open up as it comes, and a rise into the hit. Then nothing: he has been hit on the head
{ const t0 = T('comet', 0), th = T('bonk', 24), n = Math.round((th - t0) / S)
  for (let s = 0; s < n; s++) { const u = s / n; PL(t0 + s * S, CHD.Em.a[[0, 2, 1, 2, 3, 2, 1, 2][s % 8]] + (u > .6 ? 12 : 0), { v: .5 + .7 * u, bright: .35 + 1.1 * u, pan: s % 2 ? .3 : -.3 }) }
  PD(t0, CHD.Em.p, th - t0 - .06, { v: .9, cut: 400, rise: 2600, a: .4 }); RISE(th - 1, 1, .8); for (let s = n - 8; s < n; s += 2) HH(t0 + s * S, .8) }
// C · the line grows. Its eleven notes are the film's (see 'hump'), one on every half beat; under them, from the moment we start to go back,
//     a kick on every beat and a bass on G. Where the violet opens: a chord. He pulls: one low note that gets louder, a rise, a roll.
//     It lets go: a run takes him across the whole sheet, and a chord meets him at the far end
{ K(T('far', 12), .8, 1); groove(T('far', 24), 3.5, { chords: ['G'], kick: 'four', hats: 1, bass: 1, v: .78, swell: .3 })
  PD(T('far', 66), CHD.C.p, b_(10), { v: 1, cut: 700, rise: 2500 }); HIT(T('far', 76), .55); ST(T('far', 76), [67, 71, 74, 79], .8); PD(T('far', 76), CHD.G.p, 1.4, { v: .9, cut: 1400 })
  for (let f = 124; f < 142; f += 3) BS(T('far', f), 38, S * .85, .5 + .6 * (f - 124) / 18); RISE(T('far', 118), b_(24), 1); ROLL(T('far', 124), b_(18), .9)
  RUN(T('far', 143), T('far', 152), [67, 71, 74, 76, 79, 83, 86, 88, 91], 1); for (const f of [144, 147, 150]) K(T('far', f), .7)
  HIT(T('far', 152), 1); ST(T('far', 152), [55, 62, 67, 71, 74], 1.1, .3) }
// D · at the flower: on tiptoe (a soft kick, and the bass answering it). He touches it: nothing. It winds itself down: a climb, a rise. It goes: a run upwards after it
{ groove(T('flower', 24), 3, { chords: ['G'], kick: 'soft', hats: 1, bass: 2, v: .7 }); for (const f of [33, 45, 57]) PL(T('flower', f), 71, { v: .5 })
  ;[67, 69, 71, 74, 76, 79, 81, 83].forEach((m, i) => PL(T('flower', 72 + i * 3), m, { v: .5 + .08 * i, bright: .7 + .1 * i })); RISE(T('flower', 72), b_(24), .7); ROLL(T('flower', 84), b_(12), .6)
  HIT(T('flower', 96), .7); RUN(T('flower', 96.5), T('flower', 107), [79, 83, 86, 88, 91, 95, 98, 100], .9) }
// E, F · how tall: the four chords begin, quietly, and go on while he takes the phone. He says his word into nothing.
//        Then a rise, the three notes, and he goes up on the tune. Up there it is wide: the chords go on without the drum, through the cut nobody sees
{ groove(T('tall', 0), 8, { kick: 'soft', hats: 1, bass: 2, arp: .55, pad: .8, v: .85, bright: .9, swell: .35 })
  RISE(T('up', 64), b_(32), 1); ROLL(T('up', 72), b_(24), 1); for (let f = 72; f < 96; f += 3) BS(T('up', f), 35, S * .85, .45 + .6 * (f - 72) / 24)
  PICKUP(T('up', 96)); HIT(T('up', 96), 1.1); groove(T('up', 96), 3, { kick: 'four', hats: 2, clap: 1, bass: 1, arp: .7, lead: 'a' })
  groove(T('up', 132), 5, { s0: 12, kick: null, hats: 1, bass: 2, arp: .4, pad: .9, v: .75, bright: .8 }) }
// G · the first things he makes. The drum comes back with the line he swings; the three notes run up to the house, and there is the tune.
//     Again for the mountain, its second half. He pulls: everything narrows to one note, a rise, a roll. They let go: air, two chords going up.
//     And it lights: the tune, all of it, once round on the ride (the rocket kicks where the chord changes) and again, with more of everything,
//     for everything at once
{ groove(T('build', 36), 3, { s0: 16, kick: 'four', hats: 1, bass: 1, v: .85 }); for (const f of [72, 75, 78, 81]) HH(T('build', f), 1, 1)
  PICKUP(T('build', 84)); HIT(T('build', 84), 1); groove(T('build', 84), 3, { kick: 'four', hats: 2, clap: 1, bass: 1, arp: .55, lead: 'a' })
  PICKUP(T('build', 132)); HIT(T('build', 132), 1.1); groove(T('build', 132), 3, { s0: 16, kick: 'four', hats: 2, clap: 1, bass: 1, arp: .55, lead: 'a' })
  groove(T('build', 168), 2, { chords: ['Em'], kick: 'four', hats: 1, bass: 1, v: .9 }); for (let f = 192; f < 202; f += 3) BS(T('build', f), 40, S * .85, 1); RISE(T('build', 178), b_(25), 1.1); ROLL(T('build', 180), b_(22), 1)
  PD(T('build', 204), [60, 64, 67, 72], b_(12), { v: 1, cut: 1800, rise: 4200 }); PD(T('build', 216), [62, 66, 69, 74], b_(11), { v: 1, cut: 2200, rise: 5000 }); RUN(T('build', 205), T('build', 217), [72, 76, 79, 84], .8); RUN(T('build', 216.5), T('build', 219), [74, 78], .8)
  PICKUP(T('build', 228)); HIT(T('build', 228), 1.3); groove(T('build', 228), 8, { kick: 'four', hats: 2, clap: 1, bass: 1, arp: .7, lead: 'a' })
  D.crash(mus, T('orgy', 0), { v: .08, d: 1.2, rev: rv }); groove(T('orgy', 0), 5, { kick: 'four', hats: 2, clap: 2, bass: 1, arp: 1, lead: 'hi', v: 1.05, bright: 1.3 }) }
// I · the line runs out: no drum. Sixteenths on the hats, a bass that will not move, one high note pulled upwards, a rise, a roll. Tight: nothing
{ const t0 = T('tight', 0), ta = T('tight', 48); for (let s = 0; s < 16; s++) { HH(t0 + s * S, .5 + .6 * s / 16, s % 4 === 2); if (s % 2 === 0) BS(t0 + s * S, 40, S * 1.5, .5 + .5 * s / 16) }
  PD(t0, CHD.Em.p, ta - t0 - .06, { v: 1, cut: 500, rise: 3500 }); D.glide(mus, t0 + .25, ta - t0 - .28, 987.8, 1318.5, { v: .028, type: 'saw', shape: 2.6, rev: rv, env: u => Math.min(1, u * 12) * (.5 + .5 * u) * Math.min(1, (1 - u) * 50) })
  RISE(T('tight', 20), b_(28), 1); ROLL(T('tight', 30), b_(17), .9) }
// J · through the air: a kick on every half beat, a snare on every sixteenth, and a run that goes up three octaves in a second
{ const t0 = T('fly', 0); for (const f of [0, 6, 12, 18]) K(T('fly', f), .9); for (let s = 0; s < 8; s++) SN(t0 + s * S, .4 + .08 * s); RUN(t0 + .02, T('fly', 23), [76, 79, 83, 86, 88, 91, 95, 98, 100, 103, 107, 110], 1); RISE(t0, b_(23), .7) }
// K · the wall: nothing. What is heard there is the wall
// L · both sides. The other one's foot is the metronome (the film's own). A bass on tiptoe between its ticks; he pushes, and something low
//     pushes with him; the three notes when he has the phone. Then on the count: off the floor, down, three shoves, a beat and a half of waiting, gone
{ for (let f = 18; f < 90; f += 12) { BS(T('sides', f), f % 24 === 18 ? 52 : 47, .1, .8); HH(T('sides', f), .6) }
  D.glide(mus, T('sides', 46), b_(28), 41.2, 46.2, { v: .055, type: 'saw', shape: 1, env: u => Math.min(1, u * 8) * Math.min(1, (1 - u) * 12) }); for (const f of [48, 60, 72]) K(T('sides', f), .7, 1)
  PL(T('sides', 77), 74, { v: .8 }); PL(T('sides', 80), 71, { v: .7 }); for (const [i, f] of [84, 87, 90].entries()) PL(T('sides', f), [67, 71, 74][i], { v: .9, bright: 1.2 })
  RUN(T('sides', 96), T('sides', 107), [74, 79, 83, 86], .8); K(T('sides', 108), 1); CL(T('sides', 108), .8)
  for (const [i, f] of [114, 120, 126].entries()) { K(T('sides', f), .9); BS(T('sides', f), 40 + i, .2, 1.1); SN(T('sides', f), .5) }
  RISE(T('sides', 132), b_(18), 1); ROLL(T('sides', 132), b_(17), .9); for (let f = 132; f < 150; f += 3) BS(T('sides', f), 35, S * .85, .5 + .5 * (f - 132) / 18)
  RUN(T('sides', 150.5), T('sides', 156), [76, 79, 83, 88, 91], 1)
  // M · into the wall: the hit; then one chord that opens, a saw that climbs an octave, and a kick that gets faster until it is through
  const p0 = T('push', 0); HIT(p0, 1.2); ST(p0, [52, 59, 64, 67, 71], 1, .25); PD(p0 + .05, [52, 59, 64, 67], b_(58), { v: 1.2, cut: 450, rise: 5200, a: .1 }); D.glide(mus, p0 + .1, b_(57), 164.8, 329.6, { v: .028, type: 'saw', shape: 1.8, rev: rv, env: u => u * Math.min(1, (1 - u) * 60) })
  for (const f of [12, 24, 36, 42, 48, 51, 54, 57]) K(T('push', f), .6 + .4 * f / 60); ROLL(T('push', 36), b_(23), 1); RISE(T('push', 30), b_(29), 1)
  // N · through
  const v0 = T('voim', 0); HIT(v0, 1.3); ST(v0, [52, 59, 64, 66, 71], 1.1, .3) }
// O · the other one. The hit; nothing; a slow heart under a chord that hardly opens. When he has the phone the beat comes to him too,
//     a little more with every round he draws; a roll, the three notes in his own voice, and it is his tune
{ for (const f of [48, 72, 96]) K(T('other', f), .6, 1); PD(T('other', 48), CHD.Em.p, b_(56), { v: .8, cut: 380, rise: 900, a: .6 })
  groove(T('other', 108), 4, { kick: 'soft', hats: 1, bass: 2, pad: .6, v: .75, swell: .3 }); groove(T('other', 156), 2, { s0: 16, kick: 'four', hats: 2, bass: 1, arp: .5, v: .9 })
  ROLL(T('other', 180), b_(11), .9); RISE(T('other', 168), b_(23), .9); PICKUP(T('other', 192), LD2); HIT(T('other', 192), 1.1)
  groove(T('other', 192), 4, { kick: 'four', hats: 2, clap: 1, bass: 1, arp: .6, lead: 'b' }) }
// P · they see each other. He lands, and it stops. One says the three notes; the other says them back, higher. Then a chord that wants to go somewhere
{ const t0 = T('look', 3); K(t0, 1); D.crash(mus, t0, { v: .05, d: .8, rev: rv })
  ;[67, 71, 74].forEach((m, i) => LD2(T('look', 24 + i * 6), m, .2)); [71, 74, 79].forEach((m, i) => LD(T('look', 42 + i * 6), m, i < 2 ? .2 : .5, { pan: -.4 }))
  PD(T('look', 56), CHD.D.p, b_(16), { v: 1, cut: 600, rise: 2600, a: .3 }) }
// Q · it grows: a kick on every beat, each louder; on every second beat (where it breathes in) a chord, a step higher than the last; a rise; a roll
{ const t0 = T('swell', 0); for (let b = 0; b < 7; b++) { K(t0 + b * B, .55 + .08 * b); for (let q = 1; q < 4; q++) BS(t0 + b * B + q * S, 40 + (b > 3 ? 12 : 0), S * .85, .4 + .1 * b) }
  ;[[55, 59, 62, 67], [57, 60, 64, 69], [59, 62, 66, 71], [62, 66, 69, 74]].forEach((ms, i) => { ST(t0 + i, ms, .8 + .15 * i, .3); PD(t0 + i, ms, .95, { v: .8 + .2 * i, cut: 700 + 400 * i, rise: 2400 + 800 * i }) })
  RISE(T('swell', 36), b_(47), 1.2); ROLL(T('swell', 60), b_(23), 1) }
// R · and out with it: the tune with everything, an octave doubled, for as long as the phone goes up. Where it stops, so does all of it
{ const t0 = T('plop', 0); HIT(t0, 1.3); groove(t0, 3, { kick: 'four', hats: 2, clap: 2, bass: 1, arp: 1, lead: 'hi', v: 1.05, bright: 1.3 }) }
// S · the end. It comes down in silence; it lands. Three words, three notes, and the chord they were running at all along: G major.
//     A beat of that. Then the tune's last two bars, C and D, the three notes once more, and on the violet the last chord. Nothing after it
{ const h = T('end', 24), c = h + 1; [[67, 71, 74], [71, 74, 79]].forEach((ms, i) => ST(h + .5 + i * .25, ms, 1 + .2 * i, .14)); ST(c, [55, 62, 67, 71, 74, 79], 1.4, .45); K(c, 1); HIT(c, 1); BS(c, 43, .4, 1.1); PD(c, CHD.G.p, .45, { v: 1, cut: 1800 })
  groove(T('end', 60), 4, { chords: ['C', 'D'], kick: 'four', hats: 2, clap: 1, bass: 1, arp: .6, lead: 'a' }); K(T('end', 108), 1); for (const f of [108, 114]) HH(T('end', f), 1, 1)
  const z = T('end', 120); PICKUP(z); HIT(z, 1.3); K(z, 1.1); BS(z, 43, .7, 1.2); ST(z, [55, 62, 67, 71, 74, 79, 83], 1.5, .7); PD(z, CHD.G.p, 1.1, { v: 1.1, cut: 2400 }) }

// ---------------------------------------------------------------------------------------------------- the room, and out
const room = D.room(rv, { size: .85, decay: 1.4, damp: .42 }), n = Math.round((TOTAL / FPS + .02) * SR), L = new Float32Array(n), R = new Float32Array(n)
const ech = D.echo(dl, .375, { fb: .34, cut: 2800 })          // the echo: three sixteenths later, and again, from side to side
const ML = new Float32Array(n), MR = new Float32Array(n); for (let i = 0; i < n; i++) { ML[i] = (mus.l[i] + drm.l[i] + ldb.l[i] + (syn.l[i] + bsb.l[i]) * sc[i] + ech.l[i] * .5) * 1.25; MR[i] = (mus.r[i] + drm.r[i] + ldb.r[i] + (syn.r[i] + bsb.r[i]) * sc[i] + ech.r[i] * .5) * 1.25 }
for (let i = 0; i < n; i++) { const g = duck[i]; L[i] = ML[i] * g + fx.l[i] + room.l[i] * .5; R[i] = MR[i] * g + fx.r[i] + room.r[i] * .5 }
// one hand on the fader: what is loud comes down a little, so that what is quiet can come up
{ let env = 0; const thr = .2, ratio = 2.6, a = Math.exp(-1 / (.005 * SR)), r = Math.exp(-1 / (.22 * SR)); for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); env = x > env ? a * env + (1 - a) * x : r * env + (1 - r) * x; const g = env > thr ? Math.pow(env / thr, 1 / ratio - 1) : 1; L[i] *= g; R[i] *= g } }
let pk = 0; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.6) / 1.6; R[i] = Math.tanh(R[i] * 1.6) / 1.6; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])) }
const fo = Math.round(.3 * SR); for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k }
const g = .89 / pk; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g }
const out = process.argv[2] ?? 'out/film.wav'; writeFileSync(out, D.wav(L, R))
// what was made, in numbers: how loud each shot is, so that a silent or a deafening one is seen without being heard
const db = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1); let rep = []; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), b2 = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let s2 = 0, p2 = 0; for (let i = a; i < b2; i++) { s2 += L[i] * L[i] + R[i] * R[i]; p2 = Math.max(p2, Math.abs(L[i]), Math.abs(R[i])) } rep.push(`${q.id} ${db(Math.sqrt(s2 / (2 * (b2 - a))))}/${db(p2)}`) }
console.log(out, (n / SR).toFixed(2) + ' s', 'peak before', pk.toFixed(2), 'cues', C.length); console.log('rms/peak dB by shot:', rep.join('  '))
// and the music alone, for whoever wants to hear what the band plays without the noises
{ const r = (A, B2, a = 0, z = n) => { let q = 0, pk = 0; for (let i = a; i < z; i++) { q += A[i] * A[i] + B2[i] * B2[i]; pk = Math.max(pk, Math.abs(A[i]), Math.abs(B2[i])) } return (10 * Math.log10(q / (2 * (z - a)) + 1e-12)).toFixed(1) + '/' + (20 * Math.log10(pk + 1e-9)).toFixed(1) }
  console.log('before the fader, rms/peak dB: music', r(ML, MR), ' noises', r(fx.l, fx.r))
  // each part of the music where it is loudest (the ride), so that the balance can be read where it cannot be heard
  const a = Math.round(T('ride', 0) * SR), z = Math.round(T('orgy', 0) * SR); console.log('on the ride: drums', r(drm.l, drm.r, a, z), ' bass', r(bsb.l, bsb.r, a, z), ' lead', r(ldb.l, ldb.r, a, z), ' plucks and pads', r(syn.l, syn.r, a, z), ' echo', r(ech.l, ech.r, a, z), ' noises', r(fx.l, fx.r, a, z), ' old instruments', r(mus.l, mus.r, a, z))
  const band = (lo, hi) => { const A = new SVF(), Bq = new SVF(); let q = 0; for (let i = a; i < z; i++) { const x = (L0[i] + R0[i]) * .5, y = Bq.run(A.run(x, lo, .7).hp, hi, .7).lp; q += y * y } return (10 * Math.log10(q / (z - a) + 1e-12)).toFixed(1) }, L0 = ML, R0 = MR
  console.log('music on the ride by band, dB: below 150 Hz', band(20, 150), ' 150-600', band(150, 600), ' 600-2500', band(600, 2500), ' above 2500', band(2500, 16000)) }
if (process.argv[3]) { const M = new Float32Array(n), N2 = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { M[i] = ML[i]; N2[i] = MR[i]; p = Math.max(p, Math.abs(M[i]), Math.abs(N2[i])) } for (let i = 0; i < n; i++) { M[i] *= .8 / p; N2[i] *= .8 / p } writeFileSync(process.argv[3], D.wav(M, N2)) }
