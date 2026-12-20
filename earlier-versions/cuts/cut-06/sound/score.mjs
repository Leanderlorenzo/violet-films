// the film, sixth cut: the sound. The band and the tune are the fourth cut's; what changed is where things happen, and a few new noises:
// the line grows on eleven notes, the rocket coughs and kicks every second beat, the line running out has two bars to get tight in.
// (fourth cut:) the sound, written again. Two beats a second, 12 pictures a beat; the film is cut on the same count.
// Nothing here knows a time of its own: every sound is asked for by the film (the film: cue(shot, picture, name)), and the music is laid
// on shot starts and on pictures inside shots. So picture and sound cannot drift apart.
// The music is a small band now, not a ukulele: a plucked bass, a rhythm guitar that only plays the off-beats, pizzicato, a glockenspiel,
// a clarinet, brushes, a kettledrum; he whistles, the other one has a kazoo. One tune, in G, old-fashioned on purpose:
//   G6 | B7 | C | Cm | G E7 | A7 D7 | G | G      and over it a line that goes down by half steps: e, d sharp, e, e flat, d, c sharp, c, b.
// Its three notes of pick-up (g, b, d) are what is heard whenever something is made, and they are the three words at the end.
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
  roar: (t, c) => engine(fx, t, c.d / FPS, { v: c.big ? .11 : .09, die: c.dying }),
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

// ---------------------------------------------------------------------------------------------------- the music, shot by shot
const arp = (t0, t1, m0, n, fn, ease = 1) => { const S = [0, 4, 7, 9]; for (let i = 0; i < n; i++) fn(t0 + (t1 - t0) * (i / n) ** ease, m0 + 12 * Math.floor(i / 4) + S[i % 4], i, n) }
const scale = (t0, t1, m0, n, fn, ease = 1) => { const S = [0, 2, 4, 7, 9]; for (let i = 0; i < n; i++) fn(t0 + (t1 - t0) * (i / n) ** ease, m0 + 12 * Math.floor(i / 5) + S[i % 5], i, n) }
const hit = (t, name, { v = 1, top = null, low = 1 } = {}) => { const ch = CH[name]; if (low) { ubass(t, ch.r, .7, v); timp(t, ch.r, { v: .5 * v, d: .8 }) } gtr(t, ch.g.map(m => m + 12), { v: 1.2 * v, len: .5 }); ch.g.forEach((m, i) => pizz(t + i * .006, m + 12, { v: .7 * v, pan: -.4 + i * .2, len: .5 })); if (top) glock(t, top, { v: 1.1 * v, d: 1.4 }) }
const vamp = (t, name, beats, v = 1) => { const ch = CH[name]; for (let i = 0; i < beats; i++) { const tt = t + i * B; if (i % 2 === 0) { ubass(tt, i % 4 ? ch.f : ch.r, .42, v); brush(tt, { v: .5 * v }) } else { gtr(tt, ch.g.map(m => m + 12), { v, up: (i >> 1) % 2, len: .13 }); brush(tt, { v }) } brush(tt + B * .62, { v: .3 * v, d: .03 }) } }

// 1 · it comes down; he does not know yet. Bored is two notes, the second lower
clar(T('bonk', 1), 62, .4, { v: .55, soft: 1 }); clar(T('bonk', 9), 59, .55, { v: .5, soft: 1, bend: 1 })
// after the hit, somebody low laughs at him, twice
tuba(T('bonk', 50), 40, .22, { v: .5 }); tuba(T('bonk', 57), 38, .3, { v: .5, bend: -1 })
// the line: g, b, d, e, and again an octave up, and again, all the way to where the violet stands up
// (the notes themselves are asked for by the film, one for each hump: see 'hump')
strings(T('far', 76), [55, 62, 66, 69, 74], 1.5, { v: .9, a: .3, r: 1 })
// he pulls: something shakes under it and gets louder, and lets go with him
trem(T('far', 118), [50, 57, 62], (142 - 118) / FPS, { v0: .15, v1: 1 }); roll(T('far', 125), (142 - 125) / FPS, 38, { v0: .06, v1: .55 }); D.crash(mus, T('far', 142), { v: .05, d: .5, rev: rv })
// across the whole sheet, and there
scale(T('far', 143), T('far', 151.6), 55, 12, (t, m, i, n) => { harp(t, m, { v: .5 + .4 * i / n }); if (i % 2 === 0) glock(t, m + 12, { v: .5 }) }); hit(T('far', 152), 'G6', { v: .85, top: 88 })
// at the flower: on tiptoe. Then nothing, while it winds itself up
for (const [i, f] of [30, 38, 46, 54].entries()) { pizz(T('flower', f), i % 2 ? 50 : 43, { v: .6, pan: -.1 }); if (i % 2) pizz(T('flower', f + 4), 59, { v: .35, pan: .2 }) } clar(T('flower', 21), 59, .16, { v: .5, soft: 1 }); clar(T('flower', 25), 62, .3, { v: .5, soft: 1, bend: -1 })
roll(T('flower', 72), (96 - 72) / FPS, 38, { v0: .05, v1: .55 }); scale(T('flower', 96), T('flower', 107), 55, 12, (t, m) => harp(t, m, { v: .6 }))
// how tall: a scale that does not stop, until he falls over
scale(T('tall', 0), T('tall', 40), 43, 22, (t, m, i, n) => { pizz(t, m, { v: .4 + .5 * i / n, pan: -.4 + .8 * i / n }); if (i > 8) harp(t, m + 12, { v: .5 * i / n }) }, 1.1); trem(T('tall', 4), [62, 67, 74], (42 - 4) / FPS, { v0: .1, v1: .7, cut: 2600 })
// he says it, it winds up, and up: everybody runs up the stairs with him. Up there it is quiet, and wide
trem(T('up', 70), [50, 57, 60, 66], (96 - 70) / FPS, { v0: .15, v1: 1, glide: 2 }); roll(T('up', 76), (96 - 76) / FPS, 38, { v0: .05, v1: .6 })
scale(T('up', 96), T('up', 116), 43, 20, (t, m, i, n) => { harp(t, m, { v: .5 + .5 * i / n }); pizz(t, m, { v: .5, pan: -.3 + .6 * i / n }); if (i % 2) glock(t, m + 12, { v: .4 + .4 * i / n }) }, .8); D.crash(mus, T('up', 116), { v: .045, d: .9, rev: rv })
strings(T('up', 118), [55, 62, 66, 69, 74], (T('build', 22) - T('up', 118)), { v: 1, a: .5, r: 1.2, cut: 1700 }); glock(T('up', 132), 86, { v: .4 }); glock(T('up', 144), 90, { v: .35 })
// 8 · the first thing he makes: the brush goes round with the line, the three notes, and there it stands. The band has a chord for each thing:
//     the house is G, the mountain B7, the pull C, the flight C minor, the rocket D, and the ride is the tune
{ const b0 = T('build', 36); for (let i = 0; i < 5; i++) swish(b0 + [0, .34, .62, .84, 1.0][i], [.34, .28, .22, .16, .14][i], .7 + .12 * i)
  strings(T('build', 0), [55, 62, 66, 69, 74], 1.2, { v: .8, a: .05, r: 1, cut: 1700 })
  const pop1 = T('build', 84); pickup(pop1 - .5, 1 / 6, (t, m, d, v) => { pizz(t, m + 12, { v: .9 * v, pan: 0 }); glock(t, m + 24, { v: .7 * v }) }); hit(pop1, 'G6', { top: 88 }); D.crash(mus, pop1, { v: .06, d: .7, rev: rv }); vamp(pop1 + B, 'G6', 3, .8); whistle(T('build', 102), 76, .5, { v: .6 }); whistle(T('build', 114), 74, .3, { v: .5 })
  const pop2 = T('build', 132); pickup(pop2 - .5, 1 / 6, (t, m, d, v) => { pizz(t, m + 11, { v: .9 * v, pan: 0 }); glock(t, m + 23, { v: .7 * v }) }); hit(pop2, 'B7', { top: 87, v: 1.1 }); D.crash(mus, pop2, { v: .07, d: .9, rev: rv }); tuba(pop2, 35, .8, { v: .7 }); vamp(pop2 + B, 'B7', 2, .85)
  const h1 = T('build', 170), rel = T('build', 204); trem(T('build', 162), [48, 55, 60, 64], rel - T('build', 162), { v0: .2, v1: 1.1, glide: 1 }); timp(h1, 36, { v: .6 }); timp(T('build', 182), 36, { v: .85 }); roll(T('build', 184), rel - T('build', 184), 36, { v0: .1, v1: .75 })
  hit(rel, 'Cm', { v: .9, top: 87 }); D.crash(mus, rel, { v: .06, d: .5, rev: rv })
  arp(T('build', 213), T('build', 221), 79, 8, (t, m) => glock(t, m, { v: .6, d: .5 })); const fire = T('build', 228); timp(fire, 38, { v: .8 }); tuba(fire, 38, .5, { v: .7 }); D.snare(mus, fire, { v: .1, rev: rv })
  const ride = T('ride', 0); for (let tt = fire + .1; tt < ride - .01; tt += 1 / 24) D.snare(mus, tt, { v: .03 + .1 * ((tt - fire) / (ride - fire)) ** 1.5, d: .05 })
  pickup(ride - .5, 1 / 6, (t, m, d, v) => { whistle(t, m, d, { v }); clar(t, m - 12, d, { v: .8 * v }); glock(t, m + 12, { v: .8 * v }) }) }
// 9, 10 · the tune, at speed. Six bars of it: the ride, and then everything at once (clapping, and the clarinet a sixth below)
{ const t0 = T('ride', 0), o = T('orgy', 0), w = T('tight', 0); band(t0, 4, { v: .95 }); band(t0 + 4, 2, { bar0: 4, v: 1.1, claps: 1, second: 1 })
  // the cut to everything at once falls in the middle of the fourth bar, on the long c: a cymbal, and from there somebody claps
  D.crash(mus, o, { v: .1, d: 1.2, rev: rv }); for (const dt of [0, .25]) D.clap(mus, o + dt, { v: .1, rev: rv })
  // 11 · the seventh bar, and the line comes off the floor behind him
  // two bars for the line to get tight in. In the first the band still plays; in the second there is a bass, a brush, and less of both.
  // The tune holds its note, and from the second bar on the note is pulled up with the line, over strings that shake
  const G2 = CH.G.g.map(m => m + 12); ubass(w, 43, .3); gtr(w + .25, G2, { len: .11 }); brush(w, { v: .5 }); brush(w + .25); whistle(w, 71, .11, { v: .9 }); whistle(w + .125, 74, .11, { v: .9 }); ubass(w + .5, 38, .3, .8); gtr(w + .75, G2, { len: .11, v: .6 }); brush(w + .5, { v: .4 }); brush(w + .75, { v: .7 })
  ubass(w + 1, 43, .3, .7); brush(w + 1, { v: .4 }); brush(w + 1.25, { v: .3 }); ubass(w + 1.5, 38, .3, .55); brush(w + 1.5, { v: .25 })
  const ta = T('tight', 48); whistle(w + .25, 79, .75 - .02, { v: 1 }); whistle(w + 1, 79, ta - w - 1 - .02, { v: .9, fall: 5 }); trem(w + .8, [62, 66, 69, 72], ta - w - .8, { v0: .2, v1: 1.3, glide: 3 }); roll(w + 1.2, ta - w - 1.2, 38, { v0: .08, v1: .8 })
  // through the air: a run upwards that is over almost before it began
  scale(T('fly', 1), T('fly', 22), 59, 18, (t, m, i, n) => { harp(t, m, { v: .4 + .5 * i / n }); if (i % 3 === 0) glock(t, m + 12, { v: .4 }) }, .85); trem(T('fly', 0), [74, 78, 81], 23 / FPS, { v0: .3, v1: 1.1, glide: 4, cut: 3000 }) }
// 12 · both sides: the other one's foot keeps the time. He pushes: somebody low pushes with him, a half step up and no further. Then a sigh
tuba(T('sides', 46), 31, (70 - 46) / FPS, { v: .7, bend: 1 }); clar(T('sides', 73), 62, .3, { v: .5, soft: 1 }); clar(T('sides', 80), 59, .5, { v: .45, soft: 1, bend: 1 })
for (const [i, f] of [84, 87, 90].entries()) pizz(T('sides', f), 55 + [0, 4, 7][i], { v: .5 }); scale(T('sides', 100), T('sides', 111), 62, 6, (t, m) => pizz(t, m, { v: .5, pan: .1 }))
// he shoves everything he made out of the way: somebody low shoves with him, a half step further each time
for (const [i, f] of [118, 124, 130].entries()) tuba(T('sides', f), 31 + i, .2, { v: .6 })
// 13, 14 · he waits, pressed into it: the bow shakes on the fifth; it lets go, and the bow goes up with everything he made as it goes into the wall
trem(T('sides', 133), [50, 57, 60, 66], (150 - 133) / FPS, { v0: .15, v1: 1.1, glide: 2 }); roll(T('sides', 137), (149 - 137) / FPS, 38, { v0: .05, v1: .6 }); D.crash(mus, T('sides', 150), { v: .05, d: .4, rev: rv }); timp(T('push', 0), 38, { v: .9 }); D.crash(mus, T('push', 0), { v: .07, d: .6, rev: rv })
trem(T('push', 4), [50, 57, 62, 66], (56 - 4) / FPS, { v0: .3, v1: 1.2, glide: 7, cut: 2600 }); scale(T('push', 6), T('push', 56), 43, 30, (t, m, i, n) => harp(t, m, { v: .3 + .6 * i / n }), .9); roll(T('push', 40), (60 - 40) / FPS, 38, { v0: .1, v1: .8 }); D.crash(mus, T('voim', 0), { v: .08, d: .9, rev: rv })
// 15 · the other one. Nothing, until he has it: then every round he draws is the next note of the three (and of the chord), faster and faster,
//      and when there is no stopping it the band plays the tune for him too: on a kazoo
{ const n0 = T('other', 192), lk = T('look', 0); pickup(n0 - .5, 1 / 6, (t, m, d, v) => { clar(t, m, d, { v: .7 * v }); glock(t, m + 12, { v: .7 * v }) }); band(n0, 2, { lead: (t, m, d, o) => kazoo(t, m - 12, d, { v: 1.2 * o.v }), claps: 1.3, v: 1.05 }); D.crash(mus, n0, { v: .08, d: .8, rev: rv })
  // 16 · he lands, and it stops. They see each other: he whistles the three notes; the other one answers them, a beat behind
  hit(lk + 3 / FPS, 'C', { v: .9, top: 88 }); const m0 = T('look', 30); pickup(m0, .25, (t, m, d, v) => whistle(t, m + 12, d, { v: .75 * v, pan: -.45 })); whistle(m0 + .75, 88, .9, { v: .7, pan: -.45 }); pickup(m0 + .5, .25, (t, m, d, v) => kazoo(t, m, d, { v: .8 * v, pan: .45 })); kazoo(m0 + 1.25, 76, .5, { v: .75, pan: .45 }) }
// 17 · it grows, in breaths: each one a step higher and louder than the last, and the last one is the chord that wants to go home
{ const BR = [[0, 10, [55, 59, 62, 67]], [16, 14, [57, 61, 64, 69]], [38, 18, [59, 63, 66, 71]], [64, 20, [54, 57, 60, 62, 66]]]; BR.forEach(([f, d, ms], i) => { const t = T('swell', f); strings(t, ms, d / FPS + .25, { v: .9 + .35 * i, a: .12, r: .3, cut: 1300 + 500 * i }); D.choir(mus, t, ms.slice(1).map(m => m + 12), d / FPS + .2, { v: .016 + .007 * i, rev: rv, a: .12, r: .3 }); timp(t, [43, 45, 47, 38][i], { v: .4 + .15 * i }) })
  roll(T('swell', 64), 20 / FPS, 38, { v0: .15, v1: 1 }); trem(T('swell', 64), [62, 66, 69, 72], 20 / FPS, { v0: .3, v1: 1.3, glide: 1 }) }
// 18 · and home: everybody, once, and then it rains notes. The phone is on its own up there
{ const t = T('plop', 0); hit(t, 'G', { v: 1.3, top: 91 }); tuba(t, 31, 1.2, { v: .9 }); strings(t, [55, 59, 62, 67, 71], 1.6, { v: 1.2, a: .02, r: 1.2, cut: 2400 }); glock(t, 98, { v: 1 }) }
// 20 · the end. It comes down as at the start. On the hit: the three notes, one for each word, and the chord they belong to; then the line again, and the violet
{ const h = T('end', 24), w = [h + .5, h + .75, h + 1.0]; PICK.forEach((m, i) => { const d = i < 2 ? .22 : 1.3; whistle(w[i], m + 12, d, { v: .95 }); clar(w[i], m, d, { v: .8, soft: i === 2 }); glock(w[i], m + 24, { v: .9, d: i < 2 ? .6 : 1.6 }); pizz(w[i], m, { v: .9, pan: 0 }) })
  // the third word is the long one, and the chord comes with it; a beat later the sixth on top, as in the tune
  const c = h + 1.0; ubass(c, 43, 1.2, 1.1); timp(c, 43, { v: .5, d: 1.4 }); gtr(c, [55, 59, 62, 64, 67, 71], { v: 1.1, len: 1.6 }); strings(c, [55, 59, 62, 64, 71], 2.6, { v: 1.1, a: .05, r: 1.6, cut: 2000 }); glock(c + .5, 88, { v: .9, d: 1.6 }); glock(c + .5, 100, { v: .4, d: 1.2 })
  const l0 = T('end', 24 + 80), l1 = T('end', 24 + 98); arp(l0, l1, 55, 9, (t, m, i, n) => { pizz(t, m, { v: .5 + .4 * i / n, pan: -.2 + .5 * i / n }); if (i > 3) harp(t, m + 12, { v: .4 }) }, .95)
  ubass(l1, 43, 1.6, 1); strings(l1, [43, 55, 62, 66, 69, 74], 1.3, { v: .9, a: .05, r: 1.3, cut: 1800 }); gtr(l1 + .02, [55, 59, 62, 64, 69, 74], { v: .8, len: 1.4 }) }

// ---------------------------------------------------------------------------------------------------- the room, and out
const room = D.room(rv, { size: .85, decay: 1.4, damp: .42 }), n = Math.round((TOTAL / FPS + .02) * SR), L = new Float32Array(n), R = new Float32Array(n)
for (let i = 0; i < n; i++) { const g = duck[i]; L[i] = mus.l[i] * 1.25 * g + fx.l[i] + room.l[i] * .5; R[i] = mus.r[i] * 1.25 * g + fx.r[i] + room.r[i] * .5 }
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
if (process.argv[3]) { const M = new Float32Array(n), N2 = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { M[i] = mus.l[i]; N2[i] = mus.r[i]; p = Math.max(p, Math.abs(M[i]), Math.abs(N2[i])) } for (let i = 0; i < n; i++) { M[i] *= .8 / p; N2[i] *= .8 / p } writeFileSync(process.argv[3], D.wav(M, N2)) }
