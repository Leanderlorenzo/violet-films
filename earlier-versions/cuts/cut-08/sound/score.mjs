// The film • Cut 8. A question on a plunger, answered with the bow.
// node sound/score.mjs mix.wav [music.wav]
import * as Y from './toys.mjs'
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
const CH = { G6: { g: [55, 59, 62, 64], r: 43, f: 38 }, B7: { g: [54, 57, 59, 63], r: 47, f: 42 }, C: { g: [55, 60, 64, 67], r: 48, f: 43 }, Cm: { g: [55, 60, 63, 67], r: 48, f: 43 }, G: { g: [55, 59, 62, 67], r: 43, f: 38 }, E7: { g: [56, 59, 62, 64], r: 40, f: 47 }, A7: { g: [55, 57, 61, 64], r: 45, f: 40 }, D7: { g: [54, 57, 60, 62], r: 38, f: 45 } }
const PICK = [67, 71, 74]                                                                              // g, b, d: something is made
// Violin, bandoneon, bass and keys from the Takes Two sessions.
const {rnd,nz,hump}=D, BT=B
// ---- her: one bow, one breath. notes: [[beat, beats, midi, loud], …] ---------------------------------------------------------------------------------------------------------------------------------
function violin(b, t0, notes, { v = .20, pan = .22, send = .30, bright = 1, vib = 1, port = .085, beat = BT, air = 1, mute = 0, up = 0, rev = rv, late = 0 } = {}) {
  const N = notes.map(([a, d, m, g]) => ({ a: a * beat, z: (a + d) * beat, f: mtof(m + up), g: g ?? 1 })), T1 = N[N.length - 1].z + .18, o = new Osc('saw', .1), body = [[275, 8, .50], [462, 9, .62], [705, 6, .34], [1180, 5, .40], [2650, 2.6, .44], [3500, 3, .26]].map(([f, q, g]) => ({ F: new SVF(), f, q, g })), L = new SVF(), H = new SVF(), W = new SVF()
  let f0 = N[0].f * .972, e = 0, j = 0, dr = 0, dt = 0, c = 0; span(t0, T1, (i, s) => { while (j < N.length - 1 && s >= N[j + 1].a) j++; const n = N[j], s1 = s - n.a, on = s < n.z && s1 >= 0, gap = j > 0 && n.a - N[j - 1].z > .06; if (--c < 0) { c = 2400 + rnd() * 5200; dt = nz() * .0024 } dr += (dt - dr) * .0004
    const pt = gap ? .006 : port / 3 * (n.z - n.a > .3 ? 1.1 : .5); f0 += (n.f - f0) * (1 - Math.exp(-1 / (SR * pt))) * (s1 < 0 ? 0 : 1); const dep = vib * .0125 * clamp((s1 - .13) / .24), f = f0 * (1 + dep * Math.sin(TAU * (5.5 + .5 * clamp(s1)) * s) + dr)
    const long = n.z - n.a, shape = long > .5 ? .72 + .42 * Math.sin(Math.PI * clamp(s1 / long) ** .75) : .95, tg = on ? n.g * shape * (s1 < .03 && j ? .62 : 1) : 0; e += (tg - e) * (tg > e ? .00075 : .00042)
    const x = o.next(f) + nz() * .05 * air * (1 + 3 * Math.exp(-Math.max(0, s1) * 26)), q = L.run(x, Math.min(9000, (1500 + 4200 * bright * Math.min(1.1, e)) * (1 - mute * .6)), .72).lp; let y = q * .30; for (const r of body) y += r.F.run(q, r.f, r.q).bp * r.g; y = H.run(y, 190, .7).hp + W.run(nz(), 3800, 1).bp * .016 * air * (.4 + 2 * Math.exp(-Math.max(0, s1) * 30)); y *= e * v * .56; b.add(i, y, pan); rev.add(i, y * send, pan) })
}
// him: two reeds an octave apart in a box that has to be squeezed.  ms: one key or several
function bando(b, t, ms, d, { v = .12, pan = -.22, send = .22, soft = 0, swell = 0, click = 1, bend = 0, rev = rv, wheeze = .5 } = {}) {
  ms = [].concat(ms); ms.forEach((m, k) => { const f = mtof(m), o = [new Osc('saw'), new Osc('sq'), new Osc('saw'), new Osc('sq')], F = new SVF(), G = new SVF(), L = new SVF(), P = clamp(pan + (m - 66) * .010, -.8, .8), att = .016 + soft * .05; span(t + k * .004, d + .07, (i, s) => { const sp = s / d, e = (1 - Math.exp(-s / att)) * (s > d ? Math.max(0, 1 - (s - d) / .07) ** 1.4 : 1) * (swell > 0 ? lerp(1 - swell, 1, clamp(sp)) : swell < 0 ? lerp(1, 1 + swell, clamp(sp)) : 1), g = f * (1 - .009 * Math.exp(-s * 45)) * 2 ** (bend * clamp(sp) / 12) * (1 + .0016 * Math.sin(TAU * 4.7 * s)), x = o[0].next(g * 1.0008) * .55 + o[1].next(g, .16) * .30 + (o[2].next(g * 2 * .9990) * .34 + o[3].next(g * 2, .2) * .18) * (1 - soft * .5), cut = (900 + 3600 * (1 - soft * .72) * e), q = L.run(x, cut, .7).lp, y = (q * .42 + F.run(q, 880, 2.4).bp * .42 + G.run(q, 2150, 2.2).bp * .30 * (1 - soft * .4)) * e * v * 1.8 / Math.sqrt(ms.length) + nz() * .004 * wheeze * e; b.add(i, y, P); rev.add(i, y * send, P) }); if (click) Y.wood(b, t, 88 + (m % 5), { v: .018 * click, pan: P }) })
}
const bass = (t, m, v = .34, d = .42) => { D.pluck(mus, t, m, { v: v * .75, dur: d + .14, damp: .76 }); D.glide(mus, t, d, mtof(m) * 1.03, mtof(m), { v: v * .64, shape: .15, env: u => Math.min(1, u * 60) * (1 - u) ** 1.5 }) }
const drag = (t, m, v = .20) => { D.glide(mus, t - .16, .16, mtof(m - 5), mtof(m), { v, shape: 1.6, env: u => u ** 1.5 * Math.min(1, (1 - u) * 18) }); Y.brush(mus, t - .12, { v: v * .35, d: .06, f: 900 }) }     // the pull into the one
const key = (t, ms, v = .16, d = .34, soft = .55) => [].concat(ms).forEach((m, i) => Y.felt(mus, t + i * .006, m, { v, dur: d, soft, rev: rv, send: .22, pan: clamp((m - 60) / 44 - .12, -.55, .45) }))
// ---------------------------------------------------------------------------------------------------- what the film asks for
const H = {
  comet: (t, c) => { const d = c.d / FPS; D.glide(fx, t, d, 2300, c.last ? 520 : 460, { v: .031, type: 'sin', shape: 1.5, pan: -.1, rev: rv, trem: .012, env: u => Math.min(1, u * 10) * (.3 + .7 * u ** 1.4) * Math.min(1, (1 - u) * 60) }); D.air(fx, t, d, u => 700 + 2600 * u, u => u ** 2 * Math.min(1, (1 - u) * 50), { v: .082, q: 1.2, rev: rv, send: .2 }) },
  ask: (t, c) => Y.toy(mus,t,[74,79,83][c.n],{v:.08,dur:.48,pan:-.15,rev:rv}),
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
  roar: (t, c) => engine(fx, t, c.d / FPS, { v: c.big ? .255 : .205, die: c.dying }),          // lower than it was: there is a tune over it now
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
  hum: (t,c) => Y.bow(mus,t,43,c.d/FPS,{v:.055,pan:-.16,rev:rv,bright:.45}),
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

// All numbers in the part below are picture numbers relative to a shot.
// First the question (D G B A), then an answer with a descending third. It comes home only on the last flower.
const at=(id,f)=>T(id,f)
const say=(q,start,notes,v=1,pan=-.23)=>notes.forEach(([f,m,d,o=.84,bend=0,accent=1])=>{
  Y.wah(mus,at(q,start+f),[[m,d/24,o,bend]],{v:.191*v*accent,rev:rv,pan,bright:.88,wob:.075})
})
const bow=(q,start,notes,v=1,opts={})=>violin(mus,at(q,start),notes.map(([f,m,d,a])=>[f,d,m,a]),{beat:1/24,port:.088,v:.178*v,pan:.22,send:.31,vib:.78,bright:.68,...opts})
const reed=(q,f,ms,d,v=1,opts={})=>bando(mus,at(q,f),ms,d/24,{v:.104*v,soft:.34,pan:-.1,...opts})
const keys=(q,f,ms,d=8,v=1)=>key(at(q,f),ms,.16*v,d/24,.52)
const root=(q,f,m,d=9,v=1)=>bass(at(q,f),m,.36*v,d/24)
const tap=(q,f,m=86,v=1)=>Y.wood(mus,at(q,f),m,{v:.105*v,pan:.18,rev:rv})
const call=[[0,62,3,.62],[4,67,6,.94],[12,71,6,1.1,-.18],[20,69,3,.76,-1]]
const answer=[[0,76,6,1.15],[7,74,3,.9],[11,71,5],[18,69,3],[21,67,3]]
const rise=[[0,74,3],[3,79,6],[10,83,8],[19,81,4]]
const BASS={G6:43,G:43,B7:47,E7:40,C:36,Cm:36,A7:45,D7:38}
// A walking bass, the pen on the back beat, a little push on the last short note.
function stride(q,start,names,v=1,fast=false){
  const beat=fast?6:12
  for(const [i,name] of names.entries()){
    const {g}=CH[name], f=start+2*beat*i, r=BASS[name], fifth=r<41?r+7:r-5
    root(q,f,r,beat*.81,.96*v)
    root(q,f+beat,fifth,beat*.65,.8*v)
    for(const j of [0,1]){
      const off=f+j*beat+(fast?3:7)
      gtr(at(q,off),g,{len:fast?.09:.14,v:v*1.5,up:j})
      if(j===0||fast)reed(q,off,g.slice(0,3),fast?2.2:3.4,.62*v,{click:.64,soft:.59})
      Y.brush(mus,at(q,f+j*beat)+hu(4),{v:(j?.093:.045)*v,d:j?.091:.052,f:2400,pan:.16})
      if(j===1)D.nib(mus,at(q,off)-.028,.09,{v:.12*v,pan:.29,beats:2})
    }
    if(i%2===1)tap(q,f+beat,85,v*.77)
  }
}
// The screen finishes the first phrase before he even looks up. No accompanist yet.
say('comet',4,[[0,62,4,.54],[6,67,4,.74],[12,71,10,1,-1.4]],.76)
root('comet',4,43,12,.66); keys('comet',16,[59,62,67],14,.66)
say('bonk',1,[[0,57,6,.61,-1],[8,55,4,.47,-.6]],.6)
tap('bonk',18,92); root('bonk',24,31,6)
keys('bonk',43,[43,50],7,.6)
// Eleven humps already sound their own rising arpeggio. Two low feet, then a little arched answer.
stride('far',6,['G6','G6'],.56)
bow('far',28,[[0,62,5],[8,67,4],[13,71,5],[20,74,6],[28,76,4],[32,79,10]],.68,{mute:.3})
root('far',75,43,16);keys('far',75,[55,59,64,67],27,1.05)
say('far',83,[[0,62,4,.6],[5,67,5,.8,1.6]],.66)
tap('far',101,91); root('far',112,38,7)
reed('far',116,[57,60],5,.7)
reed('far',126,[54,60,62],15,.83,{swell:.92,bend:1.1})
bow('far',142,[[0,71,2],[2,74,2],[4,78,2],[6,81,2],[8,86,2]],.87)
root('far',152,31,8,.88)
// The flower talks back. The tiptoe is a lopsided waltz.
say('flower',8,[[0,55,7,.67,-3]],.66)
for(const [i,f] of [22,31,38].entries()){root('flower',f,[43,47,50][i],5,.71);keys('flower',f+3,[67,71,74],4,.68)}
bow('flower',38,[[0,74,6],[8,71,4],[14,69,6]],.69)
keys('flower',60,[79,86],16,.7)
for(let i=0;i<7;i++){const f=70+5*i-i*(i-1)*.22;tap('flower',f,75+i*3,.58+i*.095);pizz(at('flower',f),[50,54,57,60,62,66,69][i])}
bow('flower',96,[[0,69,2],[2,76,2],[4,81,2],[6,86,4]],.82)
root('tall',0,43,13);keys('tall',6,[59,62,64,67],18)
say('tall',11,[[0,62,3],[4,67,3],[8,71,3],[12,69,6,.72,-1]],.62)
bow('tall',33,[[0,76,6],[7,74,4],[12,71,6]],.68)
root('up',14,43,6);tap('up',14,81)
reed('up',24,[55,59,62],11,.64,{swell:.5})
keys('up',33,[69,74],9,.73)
root('up',50,38,6,.6);root('up',56,43,7,.73)
for(let i=0;i<6;i++){
  const f=62+i*5.5
  root('up',f,[38,42,45,48,50,54][i],4,.6+.07*i)
  reed('up',f+2,[60,62,66],2.4,.48+.07*i)
}
stride('up',96,['G6','C'],.92)
bow('up',96,[[0,62,3],[3,67,3],[6,71,3],[9,74,3],[12,79,4],[16,83,4],[20,86,13],[35,84,4],[40,79,6]],1.02)
say('up',146,[[0,59,3,.53],[5,62,4,.7],[10,67,7,.84]],.66)
// The cast circles, the house barks, the mountain answers in the bass.
keys('build',0,[55,59,62,67],28,.84)
tap('build',16,83,.82)
stride('build',36,['G6','D7'],.84)
bow('build',36,[[0,71,4],[4,74,4],[8,79,4],[12,83,4],[16,79,4],[20,74,4]],.84)
say('build',69,[[0,50,4,.55],[7,57,6,.92,1]],.92)
stride('build',84,['G6','E7','A7'],1)
say('build',84,call,1.1)
bow('build',108,answer,1)
say('build',132,[[0,45,9,1,-2],[12,52,3],[16,55,4],[20,57,4,.8,1]],1.14)
reed('build',132,[45,52,55,61],9,.94)
for (const f of [170,182]){root('build',f,38,9);reed('build',f,[54,60,62],8,1.12,{swell:.48,bend:.9})}
roll(at('build',188),.58,38,{v0:.08,v1:.49,rate:16})
// Catapult into the air. The first stroke of the violin rides the contour of the roof.
bow('build',204,[[0,62,3],[3,67,3],[6,71,2],[8,74,2],[10,79,3],[13,78,2],[15,74,3]],1.15)
drag(at('build',222),43,.18)
stride('build',222,['G6','B7','C','Cm','G','E7','A7','D7','G6'],1.07,true)
say('build',222,call,1.12)
bow('build',246,answer,1.18)
say('build',270,[[0,60,4],[4,64,6],[12,67,7,1,-.6],[20,70,3]],1.13)
bow('build',294,[[0,79,6],[6,78,3],[10,76,5],[15,74,3],[19,72,3],[22,69,2]],1.22)
reed('ride',78,[57,61,67],4,1);reed('ride',84,[54,60,62],4,1)
bow('ride',78,[[0,69,3],[3,73,3],[6,76,3],[9,79,3],[12,81,3],[15,84,3]],1.14)
say('orgy',0,[[0,67,5],[6,67,3],[10,71,5],[16,74,12,1,-2]],1.2)
bow('orgy',0,[[0,79,5],[6,79,3],[10,83,5],[16,86,11]],1.08)
stride('orgy',0,['G6','G6'],1.05,true)
stride('tight',0,['C','Cm','G','D7'],.94,true)
bow('tight',0,[[0,84,6],[8,79,3],[12,75,6],[19,72,3],[24,71,6],[32,67,3],[36,66,9]],.9)
reed('tight',23,[55,59,62],5,.8);reed('tight',36,[54,60,62],11,.85,{swell:.76})
// The last four ticks and the string are alone. The rider has no engine.
root('tight',64,31,5,1.32)
bow('fly',0,[[0,62,3],[3,67,3],[6,71,3],[9,74,3],[12,79,3],[15,83,3],[18,86,8]],.8,{port:.17})
// The wall rings on its own.
say('wall',25,[[0,55,9,.58,-5]],.6)
root('wall',50,31,6,.91)
// The foot is time. The horn struggles in five-frame pushes, even as the foot keeps ticking in twelve.
for(const [i,m] of [43,50,47,45].entries()){root('sides',i*12,m,7,.76);keys('sides',i*12+7,[67,71],4,.63)}
say('sides',14,[[0,55,5],[8,59,4],[16,62,6,.92,1]],.86)
for(let i=0;i<4;i++)reed('sides',50+5*i,[54+i,60+i],3,.78,{bend:-.7})
say('sides',72,[[0,57,8,.52,-3.4]],.68)
tap('sides',89,89);keys('sides',89,[67,74],7)
bow('sides',96,[[0,71,4],[4,76,4],[8,71,4]],.89)
root('sides',108,43,9);reed('sides',108,[55,62],5,.94)
say('sides',116,[[0,62,4,.66],[7,67,5,.88],[14,71,7,1,.6]],.97)
reed('sides',132,[54,60,62],13,.91,{swell:.8})
// Let the pose hang. He and the brass go through together.
root('push',0,43,10,1.24); reed('push',0,[55,59,62,67],8,1.2)
bow('push',0,[[0,67,4],[4,71,4],[8,74,6],[14,76,6],[20,79,9],[29,81,13],[42,83,10]],1.02,{port:.17})
for(let i=0;i<4;i++){root('push',12+i*10,[40,42,43,45][i],6,.86);reed('push',17+i*10,[55+i,62+i],4,.93)}
roll(at('push',44),.57,38,{v0:.08,v1:.62})
keys('voim',0,[48,55,60,64,67,72],20,1.14)
bow('voim',0,[[0,84,3],[3,79,3],[6,76,3],[9,72,4]],.94)
root('voim',14,36,8,.92)
// The phone's two little hops. The second person finds the missing answer.
for(const [f,m] of [[37,74],[45,71]]){tap('other',f,m+12);keys('other',f,m,6,.96)}
root('other',52,48,12,.78);keys('other',62,[64,67],11,.69)
bow('other',71,[[0,67,6],[7,71,5]],.64,{mute:.36})
keys('other',85,[55,62,71],11,.94);tap('other',85,86,.74)
bow('other',86,[[0,71,4],[4,74,4],[8,79,9]],.84)
stride('other',100,['G6','E7','A7','D7'],.81)
bow('other',100,answer,.89)
say('other',124,call,.88)
bow('other',148,[[0,76,5],[6,79,6],[12,81,7],[19,79,4],[24,78,4],[30,76,4],[36,74,6]],1)
stride('other',192,['G6','B7','C','D7'],1.08,true)
say('other',192,call,1.1);bow('other',216,answer,1.1)
// Left to right. The cut holds for the two of them to hear one another.
root('look',3,43,9,.9)
say('look',18,[[0,62,3],[4,67,4],[9,71,5,1,.75]],.83,-.44)
bow('look',36,[[0,76,4],[5,74,3],[9,71,3],[12,67,9]],.85,{pan:.41})
keys('look',48,[55,59,62,64],25,.9)
for(const [i,m] of [43,48,45,38].entries()){
  const f=24*i,v=.66+.18*i
  root('swell',f,m,12,v)
  reed('swell',f,CH[['G6','C','A7','D7'][i]].g,10,v,{swell:.65,soft:.27})
  if(i<3)bow('swell',f,[[0,67+i*2,4],[5,71+i*2,5],[10,74+i*2,8]],v)
}
roll(at('swell',69),.55,38,{v1:.53})
stride('plop',0,['G6','C','D7'],1.06,true);say('plop',0,call,1.15)
bow('plop',0,rise,1.14);bow('plop',24,[[0,78,3],[3,81,3],[6,84,3],[9,86,3]],1.08)
keys('plop',36,86,10,.74)
// Last fall, three words. Answer together and leave the paper quiet.
root('end',24,43,12,1.05);keys('end',24,[55,59,62,67],19)
say('end',24,[[0,55,4],[6,59,4],[12,62,5]],.88)
bow('end',56,answer,.74,{mute:.26});stride('end',72,['C','D7'],.77)
say('end',72,call,.88);bow('end',96,answer,.9)
keys('end',120,[43,55,59,62,64,67],32,1.14);root('end',120,43,21)
reed('end',120,[55,59,62],9,.74,{soft:.8})
// ---------------------------------------------------------------------------------------------------- the room, and out
// Swishes follow the successive clusters passing behind the rider, panning off left.
for(let f=6;f<96;f+=12){
  D.air(fx,at('ride',f)-.024,.33,u=>1600-1120*u,D.hump(.36),{v:.153,q:.83,pan:u=>.16-.94*u})
  Y.wood(fx,at('ride',f),82+f%7,{v:.12,pan:-.3,rev:rv})
}
for(const f of [0,12,24,36])Y.paper(fx,at('tight',f),.25,{v:.105,pan:-.36,rev:rv})
Y.wood(fx,at('other',37),76,{v:.26,pan:-.35,rev:rv})
Y.wood(fx,at('other',45),82,{v:.155,pan:-.39,rev:rv})
Y.paper(fx,at('other',85),.22,{v:.13,pan:-.28,rev:rv})
// One short breath of silence between the drawn-in knee and the cut to the outstretched arm.
dip(at('sides',146),.2,.16,.1)
const room = D.room(rv, { size: .85, decay: 1.4, damp: .42 }), n = Math.round((TOTAL / FPS + .02) * SR), L = new Float32Array(n), R = new Float32Array(n)

const ML = new Float32Array(n), MR = new Float32Array(n)
for(let i=0;i<n;i++){
  ML[i]=mus.l[i]*1.10
  MR[i]=mus.r[i]*1.10
  const g=duck[i]
  L[i]=ML[i]*g+.86*fx.l[i]+room.l[i]*.43
  R[i]=MR[i]*g+.86*fx.r[i]+room.r[i]*.43
}
// one hand on the fader: what is loud comes down a little, so that what is quiet can come up
{ let env = 0; const thr = .2, ratio = 2.6, a = Math.exp(-1 / (.005 * SR)), r = Math.exp(-1 / (.22 * SR)); for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); env = x > env ? a * env + (1 - a) * x : r * env + (1 - r) * x; const g = env > thr ? Math.pow(env / thr, 1 / ratio - 1) : 1; L[i] *= g; R[i] *= g } }
let pk = 0; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.6) / 1.6; R[i] = Math.tanh(R[i] * 1.6) / 1.6; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])) }
const fo = Math.round(.3 * SR); for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k }
const g = .83 / pk; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g }
const out = process.argv[2] ?? 'mix.wav'; writeFileSync(out, D.wav(L, R))
// what was made, in numbers: how loud each shot is, so that a silent or a deafening one is seen without being heard
const db = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1); let rep = []; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), b2 = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let s2 = 0, p2 = 0; for (let i = a; i < b2; i++) { s2 += L[i] * L[i] + R[i] * R[i]; p2 = Math.max(p2, Math.abs(L[i]), Math.abs(R[i])) } rep.push(`${q.id} ${db(Math.sqrt(s2 / (2 * (b2 - a))))}/${db(p2)}`) }
console.log(out, (n / SR).toFixed(2) + ' s', 'peak before', pk.toFixed(2), 'cues', C.length); console.log('rms/peak dB by shot:', rep.join('  '))

if (process.argv[3]) { const M = new Float32Array(n), N2 = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { M[i] = ML[i]; N2[i] = MR[i]; p = Math.max(p, Math.abs(M[i]), Math.abs(N2[i])) } for (let i = 0; i < n; i++) { M[i] *= .8 / p; N2[i] *= .8 / p } writeFileSync(process.argv[3], D.wav(M, N2)) }
