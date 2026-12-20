// the film, eighth cut: the sound. The noises are the sixth cut's . The music is new again, and made
// the way the music of "More legs" and "Takes two" was made, which he named as the ones that were timed to their films and part of them:
// no bed that runs under the pictures. One tune, a small band of toys that only plays while something runs, and otherwise single notes
// that belong to single pictures: a note for every thing that gets up, a bell for the phone, a roll into every hit, and nothing where
// nothing happens. Nothing here knows a time of its own: every sound is asked for by the film (cue(shot, picture, name)), and the music is
// laid on shot starts and on pictures inside shots. So picture and sound cannot drift apart.
// Made by ear of nobody: it is written, not heard (see the film's page).
//   node sound/score.mjs [out.wav] [music-alone.wav]
import { writeFileSync } from 'node:fs'
import * as D from './dsp.mjs'
import * as Y from './toys.mjs'
import { SHOTS, TOTAL, FPS, cues } from '../animation/film.js'
const { SR, TAU, Bus, SVF, Osc, mtof, lerp, clamp } = D
const sec = TOTAL / FPS + 2.5, AT = Object.fromEntries(SHOTS.map(q => [q.id, q.at])), T = (id, f = 0) => (AT[id] + f) / FPS, B = .5
const mus = new Bus(sec), fx = new Bus(sec), rv = new Bus(sec), drm = new Bus(sec), big = new Bus(sec), duck = new Float32Array(mus.n).fill(1); D.seed(808)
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
function oldBand(t0, bars, { bar0 = 0, v = 1, lead = whistle, double = 1, claps = 0, until = 1e9, kick = 1, second = 0 } = {}) { const U = .25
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
// ---------------------------------------------------------------------------------------------------- the music, eighth cut
// The tune is the one "More legs" has (and the first film before it): ten notes over two bars. Here it is in G, where everything the film
// asks for by name already was:   e b | a g . e | d . g . | f# d . b   over C and G, and the next time round over E minor and D.
// It is never played all through before the rocket: the phone has its first three notes (bells), the house gets the first bar and the
// mountain the second, and when he goes up the stem he gets the first bar at twice the speed. On the rocket it runs, twice as fast, with a
// band of toys at a gallop under it (a stamp, a snap, a plucked string, a small piano between the beats), and every thing that gets up
// behind him is a note in it. The other one has it in his own voice, a clarinet, one note for every round he draws. When they see each
// other he asks with two notes and the other one says the next three. At the end both play it.
// A beat is 12 pictures (two a second), which is what the film has been cut on all along; the tune's notes are 6 pictures long, or 3 at a gallop.
const fr = n => n / FPS, E8 = fr(6), S16 = fr(3), KEYG = [67, 69, 71, 72, 74, 76, 78, 79, 81, 83, 84]
const RIFF = [[0, 5, 2], [2, 9, 2], [4, 8, 1], [5, 7, 2], [7, 5, 1], [8, 4, 2], [10, 7, 2], [12, 6, 1], [13, 4, 2], [15, 2, 1]], NOTES = RIFF.map(r => KEYG[r[1]])
const CHG = { C: { b: 36, p: [64, 67, 72] }, G: { b: 43, p: [62, 67, 71] }, E: { b: 40, p: [64, 67, 71] }, D: { b: 38, p: [62, 66, 69] } }
// the tune from t0. unit: how long one of its eighths is. fn(t, note, how long, which step of the scale, which eighth)
const riff = (t0, unit, fn, from = 0, to = 16) => { for (const [e, k, d] of RIFF) if (e >= from && e < to) fn(t0 + e * unit, KEYG[k], d * unit, k, e) }
// he: a lead, and a toy piano an octave above it. With him at speed: a kazoo. The other one: a clarinet, and a wood block for every note
const LEAD = (t, m, d, v = 1, o = {}) => { D.lead(mus, t, m - 12, d * .9, { v: .27 * v, bright: 1.15, pan: -.1, rev: rv, send: .25, ...o }); Y.toy(mus, t, m, { v: .07 * v, dur: .5, pan: .3, rev: rv }) }
const KAZ = (t, m, d, v = 1) => Y.kazoo(mus, t, m - 12, d * .86, { v: .12 * v, pan: -.32, rev: rv })
const CLAR = (t, m, d, v = 1) => { Y.clar(mus, t, m - 12, d * .92, { v: .21 * v, pan: .3, rev: rv }); Y.wood(mus, t, m, { v: .12 * v, pan: .35, rev: rv }) }
const bs = (t, m, v = .34, d = .5) => { D.pluck(mus, t, m, { v, dur: d, damp: .42, pan: -.05, send: .06 }); D.bass(mus, t, m, .16, { v: v * .34, cut: 240 }) }
const pk = (t, m, v = .2, o = {}) => D.pluck(mus, t, m, { v, dur: .5, damp: .42, rev: rv, send: .2, ...o })
const run = (t, ms, step, v = .07, o = {}) => ms.forEach((m, i) => Y.toy(mus, t + i * step, m, { v: v * (.8 + .4 * i / ms.length), dur: .3, pan: -.45 + .9 * i / ms.length, rev: rv, ...o }))
const bells = (id, f, v = .06, pan = 0, step = 3, up = 12) => [76, 83, 81].forEach((m, i) => D.bell(mus, T(id, f + i * step), m + up, { v, dur: 1.4, ratio: 2.01, idx: .9, pan: pan + [-.25, .25, 0][i], rev: big, send: .8 }))          // the phone: e, b, a
// what comes before a hit: a roll that gets louder, and toms that get higher and closer together
const rollUp = (t, d, v0 = .012, v1 = .13) => { const N = Math.round(d * 17); for (let i = 0; i < N; i++) D.snare(drm, t + d * i / N, { v: lerp(v0, v1, (i / N) ** 1.5), d: .06 }) }
const toms = (t, d, n, f0 = 60, f1 = 130, v0 = .05, v1 = .2) => { for (let i = 0; i < n; i++) D.tom(drm, t + d * Math.sqrt(i / n), lerp(f0, f1, i / n), { v: lerp(v0, v1, i / n), d: .16, pan: D.nz() * .4 }) }
const hit = (t, v = 1, ms = [43, 55, 62, 67, 71]) => { D.boom(drm, t, { v: .5 * v, from: 130, f: 44, d: .5, rev: rv }); D.crash(drm, t, { v: .14 * v, d: 1.2, rev: rv }); D.snare(drm, t, { v: .34 * v, rev: rv }); ms.forEach((m, i) => Y.toy(mus, t + i * .004, m + 12, { v: .085 * v, dur: .8, pan: -.4 + .2 * i, rev: rv })); bs(t, ms[0], .42 * v, .9) }
// the band ("More legs"): a stamp on one and three, a snap on two and four, a plucked bass on the beats, a small piano between them,
// a brush all the time. At a gallop the chords change twice as often and the stamp gets two more feet
const band = (t0, b0, b1, ring, { k = .5, s = .24, h = .06, oom = .1, bass = .34, gallop = 0, claps = 0 } = {}) => { for (let b = b0; b < b1 - .01; b += .5) { const t = t0 + b * B, on = Math.abs(b % 1) < .01, c = CHG[ring[Math.floor(b / (gallop ? 2 : 4)) % ring.length]], i = Math.floor(b)
  if (on) bs(t, c.b + (i % 2 ? (c.b > 40 ? -5 : 7) : 0), bass, .5); else if (oom) c.p.forEach((m, j) => Y.toy(mus, t + j * .004, m, { v: oom * .62, dur: .22, pan: .28, rev: rv, send: .15 }))
  if (on && i % 2 === 0) { D.kick(drm, t, { v: k, f: 56, d: .2, click: .5 }); Y.step(drm, t, { v: k * .3, f: 84 }) } if (on && i % 2 === 1) { D.snap(drm, t, { v: s, rev: rv }); D.clap(drm, t, { v: s * .42, rev: rv }) } if (on && claps) D.clap(drm, t, { v: .12 * claps, rev: rv }); if (h) Y.brush(drm, t, { v: h * (on ? .7 : 1.2), d: on ? .05 : .08 })
  if (gallop) { if (!on) { D.kick(drm, t, { v: k * .5, f: 60, d: .12, click: .4 }); D.kick(drm, t + B / 4, { v: k * .42, f: 64, d: .1, click: .4 }) } D.hat(drm, t + B / 4, { v: h * .5 }) } } }

// ---- what the film asks for by name, where the music has to answer for it
H.ask = (t, c) => D.bell(fx, t, [88, 95, 93][c.n % 3], { v: .095, dur: 1.7, ratio: 2.01, idx: .9, pan: [-.3, .3, 0][c.n % 3], rev: big, send: .9 })          // the phone speaks in bells: the first three notes of the tune
H.say = t => Y.wah(fx, t, [[62, .13, .8], [69, .36, 1, 2]], { v: .34, rev: rv, send: .25 })                                                                // his word: a trombone with a plunger says it, as in "More legs"
// every round the other one draws is the next note of the tune, in his voice
H.round = (t, c) => { D.pop(fx, t, { v: .1, f: 400, up: 1.8, d: .05 }); if (c.n >= 8) return; const m = NOTES[c.n % 10]; CLAR(t, m, c.n < 3 ? .4 : .22, .95); pk(t, m, .16, { pan: .2 }) }          // the ninth is where his tune begins: that is its own first note
// every thing that gets up behind the rocket is a note, each kind in its own voice; and a beat later, when he changes it, it says it again, higher
{ const make0 = H.make, mod0 = H.mod, at = t => { const b = Math.floor((t - T('build', 228)) / B + 1e-6); return CHG[['C', 'G', 'E', 'D'][Math.floor(b / 2) % 4]] }
  const voice = (t, c, up) => { const ch = at(t), n = c.n - 1, m = ch.p[n % 3] + 12 + (up ? 12 : 0), p = -.5 + (n % 5) * .25, v = up ? .8 : 1
    switch (c.k ?? c.id) { case 'cow': Y.tuba(mus, t, ch.b + (up ? 12 : 0), .2, { v: .2 * v, pan: p, rev: rv }); break; case 'mount': D.tom(drm, t, up ? 90 : 62, { v: .34, d: .3, pan: p }); pk(t, m - 12, .2, { pan: p }); break
      case 'gir': D.slide(fx, t, up ? .34 : .16, up ? 380 : 500, up ? 1900 : 900, { v: .07, pan: p, rev: rv }); pk(t, m, .18, { pan: p }); break; case 'rocket': Y.wood(mus, t, m, { v: .3, pan: p, rev: rv }); if (up) D.slide(fx, t, .4, 300, 2400, { v: .08, pan: p, rev: rv }); break
      case 'head': Y.kazoo(mus, t, m - 12, .14, { v: .13 * v, pan: p, rev: rv }); break; case 'sun': D.bell(mus, t, m + 12, { v: .06, dur: 1.2, ratio: 2, idx: .8, pan: p, rev: big, send: .7 }); break
      case 'cloudf': Y.drop(mus, t, m + 12, { v: .16, pan: p, rev: rv }); if (up) for (let i = 0; i < 5; i++) Y.drop(mus, t + .06 + i * .05, m + 12 - i * 2, { v: .06, pan: p, rev: rv }); break; case 'danc': D.clap(drm, t, { v: .2, rev: rv }); Y.wood(mus, t, m, { v: .26, pan: p, rev: rv }); break
      case 'house': Y.wood(mus, t, m - 12, { v: .34, pan: p, rev: rv }); pk(t, m, .16, { pan: p }); break; default: Y.toy(mus, t, m, { v: .13 * v, dur: .5, pan: p, rev: rv }); pk(t, m - 12, .14, { pan: p }) } }
  H.make = (t, c) => { if (!c.par) return make0(t, c); D.pop(fx, t, { v: .2, f: 260 + 26 * c.n, up: 2.4, d: .07, rev: rv }); D.nib(fx, t, .2, { v: .2, pan: -.2, beats: 5 }); voice(t, c, 0) }
  H.mod = (t, c) => { if (!c.par) return mod0(t, c); D.boing(fx, t, 180 + 20 * (c.n % 8), { v: .08, d: .4, wob: 11 }); D.snap(drm, t, { v: .1, rev: rv }); voice(t, c, 1) } }
const C = cues(), missing = new Set(); for (const c of C) { const h = H[c.name]; if (h) h(c.F / FPS, c); else missing.add(c.name) } if (missing.size) console.log('no sound for:', [...missing].join(' '))

// ---- A · it comes down. Air under the bells, and nothing else. He, bored: one low note that sags. It lands: the toys fall over
{ D.pad(mus, T('comet', 0), [52, 59, 64, 71], fr(34), { v: .016, cut: 700, rise: 1700, a: .5, r: .2, rev: big })
  Y.tuba(mus, T('bonk', 1), 31, fr(12), { v: .11, pan: -.3, rev: rv }); D.glide(mus, T('bonk', 1), fr(13), mtof(55), mtof(53), { v: .018, env: u => Math.sin(Math.PI * u) ** .6, rev: rv })
  Y.wood(fx, T('bonk', 24), 55, { v: .45, rev: rv }); for (let i = 0; i < 7; i++) Y.toy(fx, T('bonk', 26 + i * 1.6), i % 2 ? 95 : 91, { v: .05, dur: .3, pan: Math.sin(i * 1.6) * .7, rev: rv }) }
// ---- B · the line grows. Its eleven notes are the film's own (one on every half beat, going up). Under them, once we go back from him:
//          a bass on tiptoe, a brush between its steps. The violet opens: a chord. He takes the line, pulls: one bowed note that shakes,
//          a roll. It lets go: a run takes him across the sheet, and a block of wood is where he arrives
{ for (const [i, f] of [24, 36, 48, 60].entries()) { bs(T('far', f), i % 2 ? 38 : 43, .24 + .02 * i, .4); Y.brush(drm, T('far', f + 6), { v: .05, d: .06 }) }
  const tb = T('far', 75); bs(tb, 43, .32, 1.2); [67, 71, 74, 79].forEach((m, i) => Y.felt(mus, tb + i * .02, m, { v: .12, dur: 2.2, soft: .7, rev: big, send: .5 })); D.pad(mus, tb, [55, 62, 67, 71], 1.6, { v: .028, cut: 1100, a: .2, r: .8, rev: big })
  pk(T('far', 83), 74, .16); pk(T('far', 88), 67, .2); Y.bow(mus, T('far', 122), 38, fr(20), { v: .07, trem: 1, bright: .5, rev: rv }); rollUp(T('far', 126), fr(16), .012, .12)
  run(T('far', 143), [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91], fr(.8), .06); Y.wood(fx, T('far', 152), 62, { v: .4, rev: rv }) }
// ---- C · at the flower, on tiptoe: a plucked note for every look he takes. His hand on it: one bell, and nothing. It winds itself up:
//          a climb, a roll. It goes: a run up after it; he sits down on the bass
{ for (const [f, m] of [[22, 55], [31, 59], [38, 62], [48, 55]]) pk(T('flower', f), m, .2, { dur: .35 }); D.bell(mus, T('flower', 60), 88, { v: .08, dur: 1.6, ratio: 2, idx: .8, rev: big, send: .8 })
  for (let i = 0; i < 9; i++) pk(T('flower', 70 + i * 3), 55 + i, .12 + .012 * i, { dur: .2, damp: .3 }); rollUp(T('flower', 82), fr(14), .012, .14)
  const t = T('flower', 96); D.crash(drm, t, { v: .1, d: 1, rev: rv }); run(t, [67, 71, 74, 79, 83, 86, 91, 95], fr(1.1), .07); bs(T('flower', 105), 43, .3, .6) }
// ---- D · how tall: a chord that hardly moves, and a plucked note for every leaf
{ D.pad(mus, T('tall', 2), [55, 59, 62, 67], fr(44), { v: .022, cut: 900, rise: 1600, a: .3, r: .5, rev: big }); bs(T('tall', 0), 43, .2, 1); for (const [i, f] of [11, 15, 19, 23].entries()) pk(T('tall', f), [76, 79, 83, 86][i], .13, { pan: .2 }) }
// ---- E · he wants that too. He takes the phone: its three bells. He says his word (the film asks for that). Down into a ball: the bass goes
//          down with him, a bowed note shakes, a roll. He goes: the first bar of the tune, at twice the speed it will have, and it is the
//          first time it is heard. Up there it is wide and quiet
{ bells('up', 14, .055, -.1, 4, 0); for (let i = 0; i < 4; i++) bs(T('up', 62 + i * 3), 43 - i * 2, .2 + .03 * i, .2); Y.bow(mus, T('up', 74), 31, fr(22), { v: .08, trem: 1, bright: .5, rev: rv }); rollUp(T('up', 76), fr(20), .012, .16); toms(T('up', 84), fr(12), 8)
  const t = T('up', 96); D.crash(drm, t, { v: .12, d: 1.2, rev: rv }); D.boom(drm, t, { v: .4, from: 120, f: 46, d: .5, rev: rv }); riff(t, S16, (tt, m, d) => LEAD(tt, m, d, 1), 0, 8); bs(t, 36, .36, .5); bs(T('up', 108), 43, .3, .5)
  D.pad(mus, T('up', 118), [48, 55, 64, 67, 71], fr(38), { v: .024, cut: 1000, a: .4, r: .6, rev: big }) }
// ---- F · the first things he makes. He swings the line: the band comes in on tiptoe, with the swing. The house: the first bar of the tune,
//          and the band under it. The mountain, four beats later: the second bar, and a kazoo with it. He takes hold and pulls: the band is
//          gone; one bowed note that shakes and gets louder, a roll, toms. They let go: a run up over the roof. Three plucks while the
//          rocket is drawn; it lights
{ for (const [i, f] of [36, 48, 60].entries()) { bs(T('build', f), [43, 38, 43][i], .22 + .04 * i, .4); Y.brush(drm, T('build', f + 6), { v: .07 }) } D.snare(drm, T('build', 61), { v: .2, rev: rv })
  for (const f of [69, 76]) D.tom(drm, T('build', f), f === 69 ? 70 : 84, { v: .22, d: .2 }); rollUp(T('build', 76), fr(8), .02, .12)
  const t1 = T('build', 84), t2 = T('build', 132); hit(t1, .8, [36, 48, 55, 64, 67]); band(t1, 0, 8, ['C', 'G'], { k: .5, s: .26, h: .08, oom: .12, bass: .36 }); riff(t1, E8, (t, m, d, k, e) => { LEAD(t, m, d); if (e >= 8) KAZ(t, m, d) })
  D.crash(drm, t2, { v: .12, d: 1.2, rev: rv }); D.boom(drm, t2, { v: .45, from: 120, f: 42, d: .7, rev: rv })
  bs(T('build', 182), 38, .36, .5); Y.bow(mus, T('build', 182), 38, fr(22), { v: .1, trem: 1, bright: .6, rev: rv }); rollUp(T('build', 188), fr(16), .015, .2); toms(T('build', 192), fr(12), 9)
  const tr = T('build', 204); D.crash(drm, tr, { v: .16, d: 1.4, rev: rv }); run(tr + .02, [62, 67, 71, 74, 79, 83, 86, 91, 95, 98], fr(1.1), .07); [[211, 74], [214, 79], [217, 83]].forEach(([f, m]) => pk(T('build', f), m, .17)) }
// ---- G · the rocket. From the beat after it lights the band is off at a gallop and does not stop until the line does: fifteen beats.
//          The tune, twice as fast, four times round: he alone, close, when there is nothing but speed; with the kazoo, when things begin
//          to get up behind him (each of them is a note in it, the film asks for those); an octave doubled; and through all of it at once
//          with a clap on every beat. Then it is cut off
{ const t0 = T('build', 228), N = 15; band(t0, 0, N, ['C', 'G', 'E', 'D'], { k: .62, s: .34, h: .09, oom: .1, bass: .4, gallop: 1 }); D.crash(drm, t0, { v: .14, d: 1, rev: rv })
  for (let n = 0; n < 4; n++) riff(t0 + n * 2, S16, (t, m, d) => { if (t >= T('tight', 0) - .02) return; LEAD(t, m, d, n === 3 ? 1.1 : 1, n >= 2 ? { bright: 1.5, det: 10 } : {}); if (n >= 1) KAZ(t, m, d); if (n >= 2) D.chip(mus, t, m + 12, d * .8, { v: .08, w: .25, pan: .2, rev: rv }) })
  const to = T('orgy', 0); hit(to, .9, [36, 48, 55, 64, 67]); for (let b = 0; b < 4; b++) D.clap(drm, to + b * B, { v: .16, rev: rv }) }
// ---- H · the line runs out. The band is gone. A brush on every half beat, and one bowed note that is pulled upwards as the line is; a roll.
//          Tight: the film's own noise, and nothing. He goes on
{ const t0 = T('tight', 0); for (let i = 0; i < 6; i++) Y.brush(drm, t0 + i * E8, { v: .09, d: .05 }); bs(t0, 38, .3, .8)
  Y.bow(mus, T('tight', 12), 74, fr(24), { v: .1, from: 62, slide: fr(22), trem: .6, bright: .8, rev: rv }); rollUp(T('tight', 22), fr(14), .012, .16) }
// ---- I · through the air: a run that goes up three octaves in a second, a snare on every sixteenth, a stamp on every half beat
{ const t = T('fly', 0); run(t, Array.from({ length: 22 }, (_, i) => 55 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)), fr(1.05), .06); for (let i = 0; i < 8; i++) D.snare(drm, t + i * S16, { v: .06 + .015 * i, d: .05 }); for (let i = 0; i < 4; i++) D.kick(drm, t + i * E8, { v: .4, f: 58, d: .14, click: .4 }) }
// ---- J · the wall: what is heard there is the wall. He slides down it: a trombone slides down with him. He falls over on to the bass
{ Y.wah(fx, T('wall', 28), [[57, .36, .9, -8]], { v: .26, growl: .3, rev: rv }); bs(T('wall', 50), 31, .3, .7) }
// ---- K · both sides. The other one's foot is the count (the film's). Between its ticks the bass, on tiptoe. He pushes: a tuba pushes with
//          him, a step higher with every slip. He fetches the phone: its three bells. Back in one jump: a run up, and he lands on the bass.
//          Then he turns and throws himself into what he made: one bowed note that is pulled upwards for as long as he pushes, a roll that
//          gets louder, toms. Gone: a run
{ for (const [i, f] of [18, 30, 42].entries()) bs(T('sides', f), [43, 47, 50][i], .2, .3); for (const [i, f] of [50, 55, 60, 65].entries()) Y.tuba(mus, T('sides', f), 31 + i, fr(4.4), { v: .17 + .03 * i, pan: -.3, rev: rv })
  bells('sides', 89, .05, -.2, 2); run(T('sides', 96), [67, 71, 74, 79, 83, 86], fr(1), .06); bs(T('sides', 108), 31, .4, .6); D.tom(drm, T('sides', 115), 70, { v: .3, d: .2 })
  Y.bow(mus, T('sides', 126), 50, fr(23), { v: .11, from: 43, slide: fr(21), trem: 1, bright: .7, rev: rv }); rollUp(T('sides', 130), fr(18), .012, .17); toms(T('sides', 136), fr(12), 9, 60, 140)
  const t = T('sides', 150); D.crash(drm, t, { v: .12, d: .9, rev: rv }); run(t, [74, 79, 83, 86, 91, 95], fr(.9), .07) }
// ---- L · he pushes it through the wall. A hit, in the minor; one note of his that is pulled upwards for as long as he pushes; a roll at the end
{ const t = T('push', 0); hit(t, 1, [40, 52, 59, 64, 67]); D.pad(mus, t + .05, [52, 59, 64, 67], fr(56), { v: .03, cut: 500, rise: 3000, a: .1, r: .1, rev: big }); Y.bow(mus, t + .1, 71, fr(56), { v: .09, from: 64, slide: fr(50), trem: .5, bright: .9, rev: rv }); rollUp(T('push', 40), fr(20), .012, .2); toms(T('push', 48), fr(12), 9) }
// ---- M · it is through. The phone goes over to the other side: its three bells, further to the right with each
{ [76, 83, 81].forEach((m, i) => D.bell(mus, T('voim', 10 + i * 6), m + 12, { v: .05, dur: 1.2, ratio: 2.01, idx: .9, pan: -.1 + i * .3, rev: big, send: .8 })) }
// ---- N · the other one. It lands on him: the toys fall over again. He sits up: a clarinet that has not said anything for a long time.
//          He sees it lying there: the first note of the tune, as a question. He takes it: its three bells. Then the line comes out, and
//          every round is the next note (the film asks for those). The band comes to him as it came to the first one: on tiptoe, then a beat,
//          and when there is no stopping him it is at a gallop and the tune is his: clarinet, kazoo and toy piano, twice as fast
{ Y.wood(fx, T('other', 12), 52, { v: .4, pan: .3, rev: rv }); for (let i = 0; i < 6; i++) Y.toy(fx, T('other', 14 + i * 1.6), i % 2 ? 93 : 89, { v: .045, dur: .3, pan: .3 + Math.sin(i * 1.6) * .4, rev: rv })
  Y.clar(mus, T('other', 54), 43, fr(8), { v: .13, pan: .3, rev: rv }); Y.clar(mus, T('other', 64), 45, fr(5), { v: .1, pan: .3, rev: rv }); CLAR(T('other', 75), 76, fr(6), .8); bells('other', 89, .05, .3, 2)
  for (const [i, f] of [108, 132, 144].entries()) { bs(T('other', f), [43, 38, 43][i], .22 + .03 * i, .4); Y.brush(drm, T('other', f + 6), { v: .06 }) }
  band(T('other', 156), 0, 3, ['E'], { k: .4, s: .2, h: .07, oom: .1, bass: .32 }); rollUp(T('other', 180), fr(12), .012, .14)
  const t0 = T('other', 192); band(t0, 0, 4, ['C', 'G'], { k: .6, s: .32, h: .09, oom: .1, bass: .4, gallop: 1 }); D.crash(drm, t0, { v: .13, d: 1, rev: rv }); riff(t0, S16, (t, m, d) => { CLAR(t, m, d, 1); KAZ(t, m, d, .9); Y.toy(mus, t, m, { v: .07, dur: .5, pan: .1, rev: rv }) }) }
// ---- O · they see each other, and it stops. He asks, with the first two notes. The other one says the next three. That is a bar, and they
//          have made it together; a chord under its last note that wants to go somewhere
{ LEAD(T('look', 18), 76, fr(9), .75); LEAD(T('look', 30), 83, fr(10), .75); CLAR(T('look', 42), 81, fr(5), .95); CLAR(T('look', 48), 79, fr(10), .95); CLAR(T('look', 60), 76, fr(11), .95)
  D.pad(mus, T('look', 58), [48, 55, 64, 67], fr(14), { v: .03, cut: 800, rise: 1800, a: .3, r: .15, rev: big }); bs(T('look', 60), 36, .26, .8) }
// ---- P · it grows between them: on every breath a chord, each a step higher than the last, and both of them in it; a heart under it that
//          gets louder; a roll and toms into the last beat
{ [[48, 55, 64, 67], [50, 57, 66, 69], [52, 59, 67, 71], [50, 62, 66, 74]].forEach((ms, i) => { const t = T('swell', i * 24), d = fr(i < 3 ? 23 : 11); D.pad(mus, t, ms, d, { v: .03 + .008 * i, cut: 900 + 300 * i, rise: 2000 + 600 * i, a: .15, r: .2, rev: big }); bs(t, ms[0] - 12, .3 + .04 * i, .9); LEAD(t, ms[3] + 12, d, .5 + .1 * i); CLAR(t, ms[2] + 12, d, .6 + .1 * i) })
  for (let b = 0; b < 7; b++) D.kick(drm, T('swell', b * 12), { v: .2 + .05 * b, f: 50, d: .2, click: .3 }); rollUp(T('swell', 66), fr(18), .012, .2); toms(T('swell', 72), fr(12), 9) }
// ---- Q · and out with it: the tune with everybody, at a gallop, for as long as the phone goes up. Where it stops, so does all of it
{ const t0 = T('plop', 0); band(t0, 0, 3, ['C', 'G'], { k: .7, s: .4, h: .1, oom: .14, bass: .44, gallop: 1, claps: 1 }); riff(t0, S16, (t, m, d) => { LEAD(t, m, d, 1.1, { bright: 1.5, det: 10 }); CLAR(t, m, d, 1); KAZ(t, m, d); D.chip(mus, t, m + 12, d * .8, { v: .08, w: .25, pan: .2, rev: rv }) }, 0, 12) }
// ---- R · the end. It comes down in silence, and lands: the words, and the chord everything was going to, G major, with all of them.
//          The address is written: the second bar of the tune on the toy piano, a note to each stroke. Somebody finds the phone: its three
//          bells. A violet opens (the film's bells), and under it the tune's last note comes home
{ const t = T('end', 24); hit(t, 1.1, [43, 55, 62, 67, 71]); LEAD(t, 79, 1.2, .9); CLAR(t, 83, 1.2, .8); D.pad(mus, t, [55, 59, 62, 67], 1.6, { v: .034, cut: 1300, a: .05, r: .9, rev: big })
  riff(T('end', 40) - 8 * S16, S16, (tt, m, d) => { Y.toy(mus, tt, m, { v: .11, dur: .7, pan: -.1, rev: big, send: .5 }); pk(tt, m - 12, .13) }, 8, 16)
  bells('end', 92, .055, .1, 3); const e = T('end', 120); bs(e, 43, .36, 1.6); [55, 62, 67, 71, 74].forEach((m, i) => Y.felt(mus, e + i * .016, m, { v: .13, dur: 3, soft: .7, rev: big, send: .5 })); LEAD(e, 79, 1.6, .7, { rel: .9 }); D.pad(mus, e, [55, 59, 62, 67, 74], 1.4, { v: .03, cut: 1000, a: .2, r: 1.0, rev: big }) }

// ---------------------------------------------------------------------------------------------------- the room, and out
// warm, as if the whole band sat in a cardboard box (as in "More legs")
const warm = (b, fc, g) => { const k = 1 - Math.exp(-2 * Math.PI * fc / SR); for (const c of [b.l, b.r]) { let z = 0; for (let i = 0; i < c.length; i++) { z += (c[i] - z) * k; c[i] = z + g * (c[i] - z) } } }
warm(mus, 2400, .55); warm(drm, 5200, .7)
const room = D.room(rv, { size: .8, decay: 1.2, damp: .44 }), hall = D.room(big, { size: 1.5, decay: 3.0, damp: .34, pre: .03 }), n = Math.round((TOTAL / FPS + .02) * SR), L = new Float32Array(n), R = new Float32Array(n)
const GM = +(process.env.GM ?? 1.35), GD = +(process.env.GD ?? 1.0), ML = new Float32Array(n), MR = new Float32Array(n); for (let i = 0; i < n; i++) { ML[i] = mus.l[i] * GM + drm.l[i] * GD + hall.l[i] * .5; MR[i] = mus.r[i] * GM + drm.r[i] * GD + hall.r[i] * .5 }
for (let i = 0; i < n; i++) { const g = duck[i]; L[i] = ML[i] * g + fx.l[i] + room.l[i] * .5; R[i] = MR[i] * g + fx.r[i] + room.r[i] * .5 }
// one hand on the fader: what is loud comes down a little, so that what is quiet can come up
{ let env = 0; const thr = .2, ratio = 2.6, a = Math.exp(-1 / (.005 * SR)), r = Math.exp(-1 / (.22 * SR)); for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); env = x > env ? a * env + (1 - a) * x : r * env + (1 - r) * x; const g = env > thr ? Math.pow(env / thr, 1 / ratio - 1) : 1; L[i] *= g; R[i] *= g } }
let pkv = 0; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.6) / 1.6; R[i] = Math.tanh(R[i] * 1.6) / 1.6; pkv = Math.max(pkv, Math.abs(L[i]), Math.abs(R[i])) }
const fo = Math.round(.3 * SR); for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k }
const g = .89 / pkv; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g }
const out = process.argv[2] ?? 'out/film.wav'; writeFileSync(out, D.wav(L, R))
// what was made, in numbers: how loud each shot is, so that a silent or a deafening one is seen without being heard
const db = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1); let rep = []; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), b2 = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let s2 = 0, p2 = 0; for (let i = a; i < b2; i++) { s2 += L[i] * L[i] + R[i] * R[i]; p2 = Math.max(p2, Math.abs(L[i]), Math.abs(R[i])) } rep.push(`${q.id} ${db(Math.sqrt(s2 / (2 * (b2 - a))))}/${db(p2)}`) }
console.log(out, (n / SR).toFixed(2) + ' s', 'peak before', pkv.toFixed(2), 'cues', C.length); console.log('rms/peak dB by shot:', rep.join('  '))
// and the parts, where they are loudest, so that the balance can be read where it cannot be heard
{ const r = (A, B2, a = 0, z = n) => { let q = 0, p = 0; for (let i = a; i < z; i++) { q += A[i] * A[i] + B2[i] * B2[i]; p = Math.max(p, Math.abs(A[i]), Math.abs(B2[i])) } return (10 * Math.log10(q / (2 * (z - a)) + 1e-12)).toFixed(1) + '/' + (20 * Math.log10(p + 1e-9)).toFixed(1) }
  console.log('before the fader, rms/peak dB: music', r(ML, MR), ' noises', r(fx.l, fx.r)); for (const [id, id2] of [['ride', 'orgy'], ['build', 'ride'], ['other', 'look'], ['far', 'flower'], ['look', 'swell']]) { const a = Math.round(T(id, 0) * SR), z = Math.round(T(id2, 0) * SR); console.log(`in ${id}: tune and band`, r(mus.l, mus.r, a, z), ' drums', r(drm.l, drm.r, a, z), ' noises', r(fx.l, fx.r, a, z)) } }
if (process.argv[3]) { const M = new Float32Array(n), N2 = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { M[i] = ML[i]; N2[i] = MR[i]; p = Math.max(p, Math.abs(M[i]), Math.abs(N2[i])) } for (let i = 0; i < n; i++) { M[i] *= .8 / p; N2[i] *= .8 / p } writeFileSync(process.argv[3], D.wav(M, N2)) }
if (process.env.PEAKS) { const pk2 = (b, a, z) => { let p = 0, at = a; for (let i = a; i < z; i++) { const x = Math.max(Math.abs(b.l[i]), Math.abs(b.r[i])); if (x > p) { p = x; at = i } } return [p, at] }; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), z = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)), [pm, am] = pk2(mus, a, z), [pd, ad] = pk2(drm, a, z), [pf, af] = pk2(fx, a, z); console.log(q.id.padEnd(7), 'mus', pm.toFixed(2), '@' + ((am / SR * FPS) - q.at).toFixed(1), ' drm', pd.toFixed(2), '@' + ((ad / SR * FPS) - q.at).toFixed(1), ' fx', pf.toFixed(2), '@' + ((af / SR * FPS) - q.at).toFixed(1)) } }
