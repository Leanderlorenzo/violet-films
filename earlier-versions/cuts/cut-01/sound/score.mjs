// the film. Two beats to a second, like his foot. Every hand the picture is drawn in has its own instrument,
// and the violet has one sound of its own: a sine that comes down, and the bell it lands on.
// The other one's half is in the same five notes, counted in threes; at the end both are played at once.
//   node sound/score.mjs [out.wav]
import { writeFileSync } from 'node:fs'
import * as D from './dsp.mjs'
import { SHOTS, TOTAL, FPS } from '../animation/film.js'
const { SR, Bus, hump, lerp, clamp, mtof } = D, sec = TOTAL / FPS, A = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), T = (id, f = 0) => (A[id] + f) / FPS, BT = .5
const mus = new Bus(sec), drm = new Bus(sec), fx = new Bus(sec), rv = new Bus(sec), big = new Bus(sec); D.seed(505)
const PENT = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86], DM = [62, 65, 67, 69, 72, 74]
const tap = (t, pan = -.35, v = .11, f = 300) => { D.bonk(fx, t, { v, f, pan, rev: rv }); D.pop(fx, t, { v: v * .35, f: f * .5, up: .7, d: .04, pan }) }

// ---- 1, 2 · his foot is the clock
for (let f = 0; f < 120 + 58; f += 12) tap(T('white', f + 6), -.4, f < 120 ? .12 : .085, f % 24 ? 280 : 320)
D.air(fx, 0, 9.2, () => 5200, u => .6 + .4 * Math.sin(u * 9), { v: .006, q: .6, mode: 'hp' })                      // paper
D.bell(mus, T('bored', 66), 93, { v: .022, dur: 2.6, pan: .5, rev: big, send: .9 })                                  // something up there
// ---- 3 · the violet comes down
D.glide(mus, T('fall', 0), 4.5, 1480, 560, { v: .05, type: 'sin', shape: .8, pan: .25, rev: big, trem: .012, env: u => Math.sin(Math.PI * Math.pow(u, .5)) ** .6 })
D.glide(mus, T('fall', 0), 4.5, 2960, 1120, { v: .012, type: 'sin', shape: .8, pan: .3, rev: big, trem: .012, env: u => Math.sin(Math.PI * Math.pow(u, .5)) })
const land = (t, pan = .15, v = 1) => { D.pop(fx, t, { v: .22 * v, f: 240, up: .5, d: .07, pan, rev: rv }); D.wet(fx, t, .22, { v: .1 * v, pan, f0: 700, f1: 300, rev: rv }); D.bell(mus, t + .02, 74, { v: .13 * v, dur: 2.8, pan, rev: big, send: .8 }); D.bell(mus, t + .02, 81, { v: .05 * v, dur: 2.2, pan, rev: big, send: .8 }) }
land(T('fall', 108)); for (const [k, d] of [[3, -.3], [5, .4], [8, .1]]) D.pop(fx, T('fall', 108 + k), { v: .06, f: 900 + k * 90, up: 1.6, d: .03, pan: d })
// ---- 4 · he brings it to life
D.bonk(fx, T('alive', 58), { v: .16, f: 880, pan: .05, rev: rv }); D.boing(fx, T('alive', 59), 330, { v: .1, d: .5, wob: 15, deep: .3, pan: .15, rev: rv })
D.slide(mus, T('alive', 72), 1.7, 196, 587, { v: .05, pan: .15, rev: big, vib: .012 })
;[62, 66, 69, 74, 78, 81].forEach((m, i) => D.pluck(mus, T('alive', 76 + i * 6), m, { v: .16, dur: 1.4, damp: .35, pan: .2 - i * .04, rev: rv, send: .5 }))
;[74, 78, 81].forEach((m, i) => D.bell(mus, T('alive', 112 + i * 3), m, { v: .06, dur: 2.4, pan: .2, rev: big, send: .8 }))
for (let f = 132; f < 168; f += 12) D.bell(mus, T('alive', f), f % 24 ? 83 : 86, { v: .035, dur: .9, pan: .25, rev: big, send: .7 })
// ---- 5 · it gets into him
D.bonk(fx, T('black', 24), { v: .12, f: 700, pan: .1, rev: rv }); D.glide(mus, T('black', 22), .95, 300, 900, { v: .05, type: 'sin', pan: 0, rev: big })
D.bass(mus, T('black', 42), 38, 1.7, { v: .2, drive: 1.9, cut: 420 }); D.bass(mus, T('black', 42), 26, 1.7, { v: .1, drive: 1.2, cut: 200 })
D.air(fx, T('black', 42), 1.6, u => 240 + 500 * u, hump(.6, 1.2), { v: .1, q: .8, rev: big, send: .5 })
D.nib(fx, T('black', 84), 1.6, { v: .06, pan: .1, soft: .2, beats: 5 })
;[112, 134].forEach((f, i) => D.tom(drm, T('black', f), i ? 82 : 96, { v: .2, d: .25, pan: -.1 }))
// ---- 6 · green
D.boom(drm, T('green', 60), { v: .5, f: 36, from: 110, d: 1.1, rev: big, dirt: .25 }); D.kick(drm, T('green', 60), { v: .55 })
D.air(fx, T('green', 60), 3.4, u => 500 + 1400 * u, hump(.3, 1), { v: .07, q: .7, rev: big, send: .5, pan: u => -.3 + .6 * u })
D.pad(mus, T('green', 60), [50, 57, 66], 4.2, { v: .035, cut: 1300, a: 1.4, r: 1.2, rev: big, send: .6 })
for (let i = 1; i < 7; i++) D.pluck(mus, T('green', 78 + i * 9), PENT[i + 2], { v: .15, dur: 1.2, damp: .3, pan: [-.5, .3, -.2, .6, .1, -.6][i - 1], rev: rv, send: .5 })
D.nib(fx, T('green', 96), 1.9, { v: .055, pan: .35, soft: .1, beats: 6 }); D.slide(mus, T('green', 152), .7, 196, 140, { v: .07, pan: .35, rev: rv, vib: .03 })
// the beat: from the stamp until the edge of the paint
const beat0 = T('green', 60), beat1 = T('edge', 20)
for (let t = beat0, n = 0; t < T('ride', 0); t += BT, n++) { const g = clamp((t - beat0) / 10, .35, 1); D.kick(drm, t, { v: .3 * g, f: 46, d: .26 }); D.hat(drm, t + BT / 2, { v: .05 * g, pan: .3 }); if (n % 4 === 2) D.snap(drm, t, { v: .1 * g, pan: -.2, rev: rv }) }
// ---- 7 · colour: one chord a bar, D G b G D
D.glide(mus, T('colour', 0), 1.9, 220, 660, { v: .035, type: 'sin', rev: big })
const CH = [[50, 57, 66, 69], [55, 62, 71, 74], [47, 54, 62, 66], [55, 62, 71, 74], [50, 57, 66, 74]], c0 = T('colour', 0)
CH.forEach((ms, b) => { const t = c0 + b * 2, g = .5 + .13 * b; if (t >= T('ride', 0)) return; D.pad(mus, t, ms, Math.min(2.1, T('ride', 0) - t), { v: .03 * g, cut: 900 + 500 * b, a: .25, r: .5, rev: big, send: .5 }); D.bass(mus, t, ms[0] - 12, .9, { v: .2 * g }); D.bass(mus, t + 1, ms[0] - 12, .45, { v: .15 * g }); D.bass(mus, t + 1.5, ms[1] - 12, .45, { v: .15 * g })
  for (let k = 0; k < 8; k++) { const tt = t + k * .25; if (tt < T('ride', 0)) D.pluck(mus, tt, ms[[1, 2, 3, 2, 1, 3, 2, 3][k]] + (b > 1 ? 12 : 0), { v: .1 * g, dur: .7, damp: .3, pan: (k % 2 ? .35 : -.35), rev: rv, send: .4 }) } })
D.crash(drm, T('colour', 84), { v: .1, d: 1.6, rev: big }); D.air(fx, T('colour', 80), 1.5, u => 900 + 3000 * (1 - u), hump(.3, 1), { v: .06, q: .6, rev: big, pan: 0 })             // the sky comes down
D.wet(fx, T('colour', 100), 1.8, { v: .1, pan: -.2, f0: 400, f1: 1500, rev: rv })                                                                                                   // the fields, from the left
D.slide(mus, T('colour', 118), 1.3, 147, 330, { v: .05, pan: .35, rev: rv }); D.slide(mus, T('colour', 182), .55, 820, 520, { v: .06, pan: .35, rev: rv, vib: .09 }); D.slide(mus, T('colour', 195), .5, 760, 420, { v: .05, pan: .35, rev: rv, vib: .1 })   // it turns red; it has a voice now
// ---- 8 · the ride: three hoofs and a rest, and every stretch of country in its own instrument
const r0 = T('ride', 0), CUT = [0, 48, 96, 144, 182, 192].map(f => r0 + f / FPS), KIND = ['oil', 'black', 'water', 'pen', 'oil']
for (let t = r0; t < beat1; t += BT) { D.tom(drm, t, 150, { v: .2, d: .16, pan: -.2 }); D.tom(drm, t + .125, 118, { v: .24, d: .18, pan: .1 }); D.kick(drm, t + .25, { v: .42, f: 50, d: .22 }) }
KIND.forEach((kind, i) => { const a = CUT[i], z = CUT[i + 1]; if (i) D.pop(fx, a, { v: .16, f: 500, up: 2.2, d: .07, rev: rv })
  for (let t = a, k = 0; t < z - .01; t += .125, k++) {
    if (kind === 'oil') { if (k % 16 === 0) D.pad(mus, t, [50, 57, 66, 74], Math.min(2, z - t), { v: .04, cut: 2200, a: .05, r: .3, rev: big, send: .5 }); D.pluck(mus, t, PENT[(k * 2 + (k >> 3)) % 9 + 1], { v: .1, dur: .5, damp: .22, pan: k % 2 ? .4 : -.4, rev: rv, send: .4 }); if (k % 4 === 0) D.bass(mus, t, 38, .2, { v: .2 }) }
    else if (kind === 'black') { if (k % 2 === 0) D.bass(mus, t, [38, 38, 41, 38, 43, 38, 41, 36][(k >> 1) % 8], .16, { v: .26, drive: 2.4, cut: 380 }); if (k % 4 === 2) D.snap(drm, t, { v: .16, pan: .2 }); if (k % 8 === 5) D.pluck(mus, t, DM[(k >> 3) % 6] - 12, { v: .14, dur: .4, damp: .75, pan: -.3 }) }
    else if (kind === 'water') { if (k === 0) { D.pad(mus, t, [55, 62, 71], z - t, { v: .035, cut: 1000, a: .3, r: .5, rev: big, send: .8 }); D.wet(fx, t, z - t, { v: .05, f0: 600, f1: 1800, rev: big }) } if (k % 2 === 0) D.bell(mus, t, PENT[[4, 6, 8, 6, 5, 7, 9, 7][(k >> 1) % 8]], { v: .05, dur: 1.4, pan: k % 4 ? .45 : -.45, rev: big, send: .9 }) }
    else { if (k === 0) D.nib(fx, t, z - t, { v: .05, soft: 0, beats: 8, pan: .2 }); if (k % 2 === 0) D.chip(mus, t, PENT[[5, 7, 6, 8, 7, 9, 8, 10][(k >> 1) % 8]], .09, { v: .035, w: .2, pan: k % 4 ? .3 : -.3, rev: rv, send: .2 }) } } })
// ---- 9 · the paint stops. so does everything
D.slide(fx, T('edge', 10), .6, 620, 170, { v: .09, pan: .1, rev: rv, vib: .05 }); D.air(fx, T('edge', 10), .7, u => 2400 - 1600 * u, hump(.2, 1), { v: .09, q: .8, rev: rv })
D.kick(drm, T('edge', 34), { v: .35, f: 44, d: .3 }); D.tom(drm, T('edge', 40), 96, { v: .16, d: .2, pan: .2 })
D.air(fx, T('edge', 34), 9.6, () => 420, u => .5 + .5 * Math.sin(u * 14), { v: .012, q: .5, rev: big, mode: 'lp' })                                                              // only air
D.sigh(fx, T('edge', 62), .55, { v: .07, pan: .15, rev: rv })
// ---- 10 · two halves: the other one's foot, on the other side
D.bell(mus, T('split', 6), 81, { v: .04, dur: 5, pan: 0, rev: big, send: 1 }); D.bell(mus, T('split', 6), 86, { v: .02, dur: 5, pan: 0, rev: big, send: 1 })
for (let f = 42; f < 144 + 58; f += 12) tap(T('split', f + 6), .5, clamp((f - 30) / 60, .3, 1) * .12, f % 24 ? 300 : 340)
// ---- 11 · he holds it out
;[4, 14, 24, 34].forEach(f => D.tom(drm, T('share', f), 84, { v: .1, d: .14, pan: -.3 })); D.bonk(fx, T('share', 64), { v: .1, f: 240, pan: -.2, rev: rv })
D.glide(mus, T('share', 64), 1.4, 560, 880, { v: .045, type: 'sin', pan: -.1, rev: big, env: hump(.5, 1) })
D.boing(fx, T('share', 78), 260, { v: .06, d: .4, wob: 11, deep: .25, pan: .5, rev: rv }); for (const f of [104, 112, 120, 128, 136]) D.tom(drm, T('share', f), 110, { v: .07, d: .1, pan: .45 })
land(T('share', 156), .15, .95); D.bell(mus, T('share', 180), 83, { v: .04, dur: 2, pan: .3, rev: big, send: .9 })
// ---- 12 · his own way: the same five notes, counted in threes
const h0 = T('his', 0)
D.slide(fx, h0 + 14 / FPS, .5, 520, 300, { v: .05, pan: .3, rev: rv }); D.glide(mus, h0 + 30 / FPS, 1.3, 440, 1760, { v: .05, type: 'sin', shape: .6, pan: .3, rev: big })
D.crash(drm, h0 + 62 / FPS, { v: .13, d: 2, rev: big }); D.boom(drm, h0 + 62 / FPS, { v: .35, f: 40, from: 90, d: 1, rev: big })
D.pad(mus, h0 + 62 / FPS, [47, 54, 62, 69], 4.2, { v: .035, cut: 1800, a: .1, r: 1, rev: big, send: .6 })
for (let k = 0, t = h0 + 66 / FPS; t < sec - 1.2; t += 1 / 3, k++) D.bell(mus, t, [71, 74, 78, 81, 78, 74, 76, 81, 83, 81, 78, 74][k % 12], { v: .05 + .02 * clamp((t - h0 - 6) / 3), dur: 1.1, pan: .42, rev: big, send: .7 })
for (let u = 0; u < 3; u++) D.air(fx, h0 + 84 / FPS + u * 2.3, 3, w => 300 + 900 * Math.sin(Math.PI * w), hump(.45, 1.4), { v: .06, q: .6, pan: .4, rev: big, send: .5, mode: 'lp' })   // his sea
D.boing(fx, h0 + 132 / FPS, 420, { v: .07, d: .6, wob: 9, deep: .3, pan: .5, rev: rv }); D.wet(fx, h0 + 194 / FPS, .4, { v: .12, pan: .35, f0: 900, f1: 300, rev: rv }); D.pop(fx, h0 + 194 / FPS, { v: .1, f: 300, up: .6, d: .06, pan: .35 })
// from where the line between them gives: his tune and the first one's, together
const j0 = h0 + 150 / FPS
for (let t = j0, k = 0; t < sec - 1.1; t += .25, k++) { D.pluck(mus, t, [62, 66, 69, 74, 69, 66, 71, 74][k % 8], { v: .11, dur: .8, damp: .3, pan: -.42, rev: rv, send: .4 }); if (k % 2 === 0) D.kick(drm, t, { v: .22, f: 46, d: .24 }); if (k % 4 === 0) D.bass(mus, t, k % 16 < 8 ? 38 : 35, .9, { v: .2 }) }
D.pad(mus, j0, [50, 57, 66, 76], sec - j0 - 1.1, { v: .035, cut: 1700, a: 1.2, r: .4, rev: big, send: .6 })
for (const f of [162, 174, 186, 198, 210]) D.tom(drm, h0 + f / FPS, 90, { v: .07, d: .12, pan: -.15 })                                                                           // the horse goes down to the water
const end = sec - 1.05; D.pad(mus, end, [50, 57, 66, 69, 76], .95, { v: .05, cut: 2600, a: .02, r: .1, rev: big, send: .8 }); D.bell(mus, end, 86, { v: .09, dur: 1, rev: big, send: .9 }); D.bass(mus, end, 38, .8, { v: .26 })
tap(sec - .56, -.5, .1, 300); tap(sec - .3, .5, .1, 340)
// ---- mix
const sum = (parts, g) => { const o = new Bus(sec); parts.forEach((p, k) => { for (let i = 0; i < o.n; i++) { o.l[i] += p.l[i] * g[k]; o.r[i] += p.r[i] * g[k] } }); return o }
const RM = D.room(rv, { size: .85, decay: 1.4, damp: .42 }), H = D.room(big, { size: 1.6, decay: 3.2, damp: .36, pre: .03 }), out = sum([mus, drm, fx, RM, H], [1.2, 1.0, 1.0, .6, .5])
{ const N = out.n, g = +(process.env.GAIN ?? 1.6); for (let i = 0; i < N; i++) { out.l[i] = Math.tanh(out.l[i] * g * .9) / .9; out.r[i] = Math.tanh(out.r[i] * g * .9) / .9 } const ceil = .86; for (let i = 0; i < N; i++) { const f = Math.min(1, i / (SR * .02), (N - i) / (SR * .3)), p = Math.max(Math.abs(out.l[i]), Math.abs(out.r[i])), q = p > ceil ? ceil / p : 1; out.l[i] *= q * f; out.r[i] *= q * f } }
const file = process.argv[2] ?? 'out/film.wav'; writeFileSync(file, D.wav(out.l, out.r)); console.log(file, sec.toFixed(2) + ' s')
