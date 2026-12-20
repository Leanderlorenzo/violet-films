// II · all of it. The tall view (no frame round it), the ride up with him, one long take in which he makes a house and a mountain,
// pulls on both and is thrown over them on to a rocket he draws in the air; and the ride: everything behind him is drawn by the line,
// fills with paint, and is changed two beats later.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, pointAt, resample, len } from './engine/k.js'
import { phone, ticks } from './engine/props.js'
import { drawer, linesOf, place, head, dancer, bird, fish, skull, bone, eye, arrow, cross, star, crown } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, rocket, sprout, sunThing, cloud, stand } from './engine/things.js'
import { FPS, E, kf, wob, ring, spring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, LONG, held, inset, G } from './boards.js'
import { rider, riderPo, turnPose, RIDE, flames } from './rocketeer.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, cue, legTo, armTo, gait, stepsFrom, vrod, tail, HIPN } from './kit.js'

// ---- the life of a thing. It is drawn by the line (ten pictures), comes up with a small bounce, fills with paint, and never quite stands still.
const POP = [[0, -.16], [5, .07, 'out'], [9, -.03, 'io'], [13, 0, 'io']], MOD = [[0, 0], [4, -.2, 'io'], [10, 1.16, 'outX'], [14, .94, 'io'], [18, 1, 'io']]
export const beatOf = t => { const x = ((t % 12) + 12) % 12; return x < 2 ? sstep(x / 2) : Math.exp(-(x - 2) / 2.6) }          // a small jump on every beat: up in two pictures, down in ten
const lifeOf = (a, ph, t, beat = 0) => a < 0 ? null : { a, w: a < 10 ? E.out(a / 10) : null, sq: (1 + (a < 13 ? kf(a, POP) : 0)) * (1 + .017 * Math.sin(t / 7 + ph) + beat * beatOf(t)), b: a > 30 ? 1 : prog(a, 4, 24, 'out'), lean: 0, hop: 0 }
// how a thing comes, when it is to be seen coming: out of the floor far too tall and thin, off the floor for a moment, down flat and wide,
// and then it rings like jelly, to and fro as well. k: how much of all that; slow: a heavy thing takes longer over it
const jelly = a => a < 4 ? lerp(-.55, .56, E.outX(a / 4)) : .56 * Math.exp(-(a - 4) / 6.5) * Math.cos(Math.PI * (a - 4) / 4.2)
export const popOf = (a0, k = 1, slow = 1) => { const a = a0 / slow; return a < 0 || a >= 30 ? null : { sq: 1 + k * jelly(a), lean: .1 * k * Math.exp(-a / 7) * Math.sin(a * .95), hop: 52 * k * Math.sin(Math.PI * clamp((a - 2) / 6)) } }
// something small that jumps into being: past its size and back, twice
const boing = a => a <= 0 ? 0 : spring(a, 2.5, 6.5)
const modOf = a => a > 40 ? 1 : a < 0 ? 0 : kf(a, MOD), pre = m => 1 + .5 * Math.min(0, m)
// ---- his world. t: the clock. born(id), mod(id): when a thing comes and when it is changed (a thing that was always there: -1e6).
// age(x): how long ago he passed x, for what comes up along the line by itself. vio: how tall the violet stands in this picture
export function world(s, { t = 0, born = () => -1e6, mod = () => -1e6, age = () => 1e6, from = -1e9, to = 1e9, line = [44, 3000], sky = 0, pulses = [], vio = 2700, tilt = {}, rocketToo = 0, big = null, dead = 0, cloudY = 96, beat = 0, thingsTo = 1e9 }) {
  const D1 = drawer(s, st), has = (a, b = a) => b >= from && a <= Math.min(to, thingsTo), Db = b => b >= 1 ? D1 : drawer(s, st, b), lf = (id, ph = 0) => { const L = lifeOf(t - born(id), ph, t, beat), b = L && big ? big(id, L.a) : null; if (typeof b === 'number') L.sq *= b; else if (b) { L.sq *= b.sq; L.lean = b.lean; L.hop = b.hop } return L }, md = id => modOf(t - mod(id))
  const thing = (L, key, fn) => { if (L.w == null) return fn(Db(L.b)); const N = linesOf(key, s, st, fn); return fn(drawer(s, st, L.b, L.w * N)) }
  // paint that lies under everything, where he has been
  if (has(1240, 2380) && age(1500) > 0) { const g = clamp(age(1500) / 30), Pg = [[1240, 962], [1240 + 460 * g, 936], [1240 + 1140 * g, 958], [1240 + 1160 * g, 1064], [1260, 1072]]; D1.wash(Pg, 'ochre', { sd: 7, mottle: 1.2 }); D1.paint(Pg, 'ochre', { dir: 4, w: 40, sd: 8, cover: .5, dry: 1, a: .5 }) }
  if (has(2040, 2560)) { const a = t - born('sunf') - 10; if (a > 0) D1.paint([[2060, 110], [2520, 60], [2560, 500], [2100, 540]], 'pink', { dir: 70, w: 64, sd: 4, cover: .7 * clamp(a / 20), dry: .95 }) }
  if (sky) { if (has(500, 1300)) D1.wash([[520, -700], [1250, -760], [1320, -180], [900, 60], [540, -120]], 'sky', { sd: 2, a: .6, edge: .4, mottle: .8 }); if (has(1700, 2300)) D1.paint([[1700, -640], [2300, -700], [2340, -360], [1740, -320]], 'pink', { dir: 74, w: 70, sd: 3, cover: .75, dry: .9 })
    if (has(2400, 3000)) D1.wash(spline([[2400, -1250], [2700, -1400], [3020, -1260], [3060, -900], [2760, -760], [2440, -860]], true, 6), 'lav', { sd: 5, a: .5, edge: .4, mottle: .8, rough: 16 }); if (has(700, 1500)) D1.paint([[740, -1300], [1420, -1340], [1460, -960], [780, -920]], 'orange', { dir: -8, w: 66, sd: 6, cover: .7, dry: .9 }) }
  // where it began
  if (vio > 0 && has(0, 120)) { const sw = 10 * Math.sin(t / 26), h = vio; st.violet(s, { stem: spline([[44, G], [36 + sw * .3, G - h * .16], [54 + sw, G - h * .4], [40 + sw * 1.6, G - h * .7], [48 + sw * 1.8, G - h], [48 + sw * 1.8 + 30, G - h - 4], [48 + sw * 1.8 + 56, G - h + 16]]), r: h < 1000 ? 30 : 26, sd: 12, leaves: 4, leafAt: [.03, .08, .14, .2] }) }
  // his line. A jerk of his hand runs along it as a bump
  { const x0 = Math.max(line[0], from - 1), x1 = Math.min(line[1], to + 1), Q = []; const yL = x => { let y = G + 4 * Math.sin(x / 260); for (const p of pulses) y -= (p.a ?? 38) * p.h * Math.exp(-(((x - p.x) / (p.w ?? 46)) ** 2)); return y }; for (let x = x0; x <= x1; x += 22) Q.push([x, yL(x)]); if (Q.length && Q[Q.length - 1][0] < x1 - .5) Q.push([x1, yL(x1)]); if (Q.length > 1) ln(s, Q, { sd: 10 }) }          // the line ends where it ends, not at the last mark before that
  // the house: when he pulls the line it gets up. And a sun, the second try, that goes up on a string from its chimney
  if (has(120, 700)) { const L = lf('house', 1.5); if (L) { const m = md('house'), top = thing(L, 'house', D => house(D, { x: 150, y: G - L.hop, s: 1.38, sq: L.sq * pre(m), lean: .04 * Math.max(0, m) + .012 * Math.sin(t / 11) + (tilt.house ?? 0) + L.lean }, 13, { legs: clamp(m, 0, 1.06), tongue: clamp((L.a - 22) / 10), smoke: L.a > 20 ? Math.min(3, 1 + Math.floor((L.a - 20) / 6)) : 0 }))
      const a2 = t - mod('house') - 6; if (a2 > 0) { const up = E.back(clamp(a2 / 12)), sy = lerp(top[1], 120, up); sunThing(Db(clamp((a2 - 4) / 22)), { x: 560, y: sy + 6 * Math.sin(t / 9), s: 1.15 * (.3 + .7 * up) }, 15); ln(s, spline([top, [top[0] + 60, top[1] - 150 * up], [470, sy + 170 * up], [520, sy + 70 * up]]), { sd: 16, w: st.pen * .55 }) } } }
  if (has(500, 760)) { const L = lf('house2', 2.5); if (L) { const m = md('house2'), hop = Math.max(0, Math.sin(Math.PI * clamp(m))) * (m < 1 ? 1 : 0); thing(L, 'house2', D => house(D, { x: 548, y: G - 150 * hop, s: .8, sq: L.sq * pre(m) * (1 + .25 * hop), lean: .09 + .03 * Math.sin(t / 6) }, 19, { legs: 1, smoke: L.a > 20 ? 2 : 0, tongue: clamp((L.a - 18) / 10) })) } }
  if (has(720, 1440)) { const L = lf('mount', 3.5); if (L) { const m = md('mount'); thing(L, 'mount', D => mountains(D, { x: 730, y: G - L.hop, s: 1.3, sq: L.sq * pre(m) * (1 + .16 * Math.max(0, m)), lean: .05 * Math.max(0, m) + (tilt.mount ?? 0) + L.lean }, 23)) } }
  // somebody small at the bottom, with something in his mouth
  if (has(1240, 1480)) { const a = t - born('head'); if (a > 0) { const up = boing(a); head(Db(clamp(a / 20)), { x: 1352, y: G - 262 * .46 * up, s: .46 * (.4 + .6 * up) }, 25); if (a > 8) skull(D1, { x: 1284, y: G - 58, s: .74 * boing(a - 8), r: -8 + 4 * Math.sin(t / 5) }, 26); if (a > 12) bone(D1, { x: 1246, y: G - 12, s: .8 * boing(a - 12), r: 10 }, 27) } }
  // the cow: longer legs, and one leg more
  if (has(1450, 2110)) { const L = lf('cow', 4.5); if (L) { const m = md('cow'); thing(L, 'cow', D => cow(D, { x: 1500, y: G - L.hop, s: 1.2, sq: L.sq * pre(m), lean: L.lean }, 29, { tall: 1 + .45 * Math.max(0, m), legs: m > .5 ? 5 : 4 })) } }
  // a cloud he tied to the flower; it rains when he says so
  if (has(2040, 2420)) { const a = t - born('cloud'); if (a > 0) { const inx = E.out(clamp(a / 14)), cx = lerp(2700, 2230, inx), m = md('cloud'); cloud(Db(clamp(a / 18)), { x: cx + 8 * Math.sin(t / 12), y: cloudY, s: 1.25 * (.6 + .4 * boing(a)) }, 31, { rain: 1.5 * clamp(m) }); ln(s, spline([[2150, 520], [2100, 400], [lerp(2400, 2130, inx), cloudY + 154], [cx - 40, cloudY + 64]]), { sd: 32, w: st.pen * .55 }) } }
  if (has(2000, 2420)) { const L = lf('sunf', 5.5); if (L) { const m = md('sunf'); thing(L, 'sunf', D => sunflower(D, { x: 2170, y: G - L.hop, s: 1.25, sq: L.sq * pre(m), lean: .02 * Math.sin(t / 10) + L.lean }, 33, { h: 540, r: 62 * (1 + .36 * Math.max(0, m)), face: m > .5 ? 'teeth' : 'none' })) }
    const L2 = lf('sunf2', 6.5); if (L2) { const m = md('sunf2'); thing(L2, 'sunf2', D => sunflower(D, { x: 2330, y: G - L2.hop, s: .86, sq: L2.sq * pre(m), lean: L2.lean }, 35, { h: 330, face: 'eye', bend: lerp(40, -44, clamp(m)) })) } }
  // the giraffe: its neck goes, and ties itself
  if (has(2400, 2800)) { const L = lf('gir', 7.5); if (L) { const m = md('gir'); thing(L, 'gir', D => giraffe(D, { x: 2440, y: G - L.hop, s: 1.25, sq: L.sq * pre(m), lean: L.lean }, 37, { neck: lerp(260, 900, clamp(m, 0, 1.08)), knot: clamp((m - .5) * 2), knotAt: lerp(.5, .15, clamp(m)) })); if (t - mod('gir') > 26) bird(D1, { x: 2400, y: 388 + 6 * Math.abs(Math.sin(t / 5)), s: .44, r: -6 }, 39) } }
  // three who dance, and a rocket that leaves
  if (has(2700, 3060)) { for (const [i, [dx, fl]] of [[2772, 1], [2930, -1], [2900, 1]].entries()) { const a = t - born('danc') - i * 4; if (a > 0) { const up = boing(a), v = (i + Math.floor(t / 6)) % 3, hopD = 12 * Math.abs(Math.sin(TAU * t / 24 + i)); dancer(Db(clamp(a / 16)), { x: dx, y: G - 258 * .7 * up + i * 4 - hopD, s: .7 * (.5 + .5 * up), f: fl }, v, 41 + i * 3) } }
    const L = rocketToo ? lf('rocket', 5) : null; if (L) { const m = modOf(t - mod('rocket')), go = E.out(clamp(m)), rx = lerp(2830, 2930, go), ry = lerp(G - 130 * 1.05, 380, go) + 8 * Math.sin(t / 4) * go; if (go > .1) { const tr = spline([[2800, G], [2760, lerp(G, 860, go)], [lerp(2800, 2850, go), lerp(G, 780, go)], [2790, lerp(G, 690, go)], [lerp(2800, 2880, go), lerp(G, 640, go)], [2850, lerp(G, 560, go)], [rx - 25, ry + 120]]); ln(s, tr, { sd: 51, w: st.pen * .7 }); for (const [i, q] of [.2, .45, .7].entries()) D1.knot(pointAt(tr, q), (22 + i * 6) * go, ['graphite', 'grey', 'orange'], { sd: 52 + i, n: 5 }) }
      thing(L, 'rocket', D => rocket(D, { x: rx, y: ry, s: 1.05, r: 18 * go, sq: L.sq * pre(m) }, 55)); if (go > .6) for (const [i, [cx, cy]] of [[2760, 300], [3010, 170], [2820, 120], [3040, 520]].entries()) (i % 2 ? star : cross)(D1, { x: cx, y: cy, s: 1.3 }, 57 + i, i % 2 ? 'black' : 'red') } }
  // the rocket, where the line left it: on its side on the floor, and now and then something still comes out of it
  if (dead && has(2800, 3500)) { rocket(D1, { x: 2990, y: G - 66, s: 1.05, r: 97 + 1.5 * Math.sin(t / 13) }, 55, { fire: 0 }); const a = ((t % 36) + 36) % 36; if (a < 22) D1.knot([2960 - a * 2, G - 130 - a * 5], 9 + a * 1.6, ['graphite', 'grey'], { sd: 400 + Math.floor(t / 36) % 7, n: 4 }) }
  // what comes up along the line by itself
  for (let i = 0, px = 96; px < 3000; i++, px += 58 + 90 * hash2(1, i)) { const busy = (px > 140 && px < 470) || (px > 520 && px < 660) || (px > 1330 && px < 1480) || (px > 1500 && px < 1940) || (px > 2440 && px < 2720); if (busy || !has(px)) continue; const a = age(px) - 4; if (a > 0) sprout(D1, px, G + 2, Math.floor(hash2(4, i) * 5), 71 + i, (.8 + .6 * hash2(6, i)) * E.back(clamp(a / 8))) }
  if (!sky) return
  // far up: what you only see from far off
  if (has(1300, 1800)) cloud(D1, { x: 1540 + 10 * Math.sin(t / 14), y: -260, s: 1.7 }, 91); if (has(500, 800)) cloud(D1, { x: 640, y: -540, s: 1.4 }, 93, { rain: 1 }); if (has(800, 1100)) cloud(D1, { x: 960 - 8 * Math.sin(t / 17), y: -1120, s: 1.5 }, 95)
  if (has(1700, 2200)) { const w = 14 * Math.sin(t / 9), tr = spline([[2064, G], [2010, 700], [2096 + w, 360], [1990 - w, 60], [2110 + w, -200], [1940, -500], [2040 + w, -780], [1950, -990]]); ln(s, tr, { sd: 97, w: st.pen * .6 }); for (const [i, q] of [.3, .5, .7, .86].entries()) D1.knot(pointAt(tr, q), 26 + i * 7, ['graphite', 'grey', 'orange'], { sd: 98 + i, n: 5 }); rocket(D1, { x: 1930, y: -1130 + 10 * Math.sin(t / 5), s: .9, r: -14 }, 103) }
  if (has(1500, 1800)) { const kt = [1690 + 16 * Math.sin(t / 13), -520 + 10 * Math.sin(t / 8)]; fish(D1, { x: kt[0] - 90, y: kt[1] - 50, s: 1.0, r: -12 + 5 * Math.sin(t / 8) }, 105); ln(s, spline([[1704, G - 400 * 1.45 + 180], [1730, 420], [1790, 120], [1650, -220], [kt[0], kt[1] + 70]]), { sd: 107, w: st.pen * .55 }) }
  for (const [i, [cx, cy, c]] of [[1160, -620, 'red'], [2360, -560, 'black'], [1480, -900, 'black'], [2640, -1060, 'red'], [300, -360, 'blue'], [2240, -1240, 'black'], [520, -960, 'red'], [1250, -1380, 'blue']].entries()) if (has(cx)) (i % 2 ? star : cross)(D1, { x: cx, y: cy, s: 1.7 }, 110 + i, c)
  if (has(2400, 2800)) { const m = [2620, -1180]; D1.paint(circle(m[0] + 10, m[1] - 8, 96, 84, 12), 'yellow', { dir: 30, w: 46, sd: 119, cover: .8, dry: .8 }); ln(s, spline(circle(m[0], m[1], 84, 80, 10).slice(0, 10).map((p, i) => [p[0] + (hash2(i, 3) - .5) * 10, p[1] + (hash2(i, 5) - .5) * 10]), false, 4), { sd: 120 }); ln(s, spline([[m[0] + 20, m[1] - 78], [m[0] - 30, m[1] - 20], [m[0] - 26, m[1] + 40], [m[0] + 24, m[1] + 80]]), { sd: 121 }); eye(D1, { x: m[0] - 4, y: m[1] - 30, s: 1.1 }, 122) }
}
// ---- the flight, in numbers (eighth cut). t counts pictures from the moment the house and the mountain let go of him. He never brakes:
//      thrown at 176 a picture, the air takes that down to about 110 within a second, and from the picture the rocket lights (TI) it adds
//      to it again, every picture, for as long as he rides. xF: how far along he is; passT: when he is at x.
//      LAG: how far behind him his line touches the floor. That is where things get up
export const TI = 16, LAG = 700, XL0 = -440.5, RYC = 590
export const xF = t => t <= 0 ? XL0 : XL0 + 104 * t + 864 * (1 - Math.exp(-t / 12)) + .1 * Math.max(0, t - TI) ** 2
export const passT = x => { let a = 0, b = 900; for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (xF(m) < x) a = m; else b = m } return a }
// what the line leaves behind him: nothing for the first second on the rocket, then something gets up every half beat (TB0 + 6 i),
// and each is changed a beat after it came. The last five are what stands next to the wall afterwards. On the quarter beats: the small things
export const TB0 = 54, HB = 6
export const PAR = [
  { k: 'sunf', sd: 133, s: 1.9, h: 760, r: 56, bend: 34, f0: 'none', f1: 'teeth', sky: 'pink' },
  { k: 'house', sd: 119, s: 1.7, lean: .05, tongue: 1, wash: 'ochre' },
  { k: 'cow', sd: 229, s: 1.8, legs: [4, 6], tall: .7, sky: 'sky' },
  { k: 'gir', sd: 237, s: 1.3, neck: [220, 900], knot: 0, wash: 'ochre' },
  { k: 'mount', sd: 223, s: 1.5, sky: 'lav' },
  { k: 'rocket', sd: 255, s: 1.5 },
  { k: 'head', sd: 125, s: 1.0, wash: 'ochre', sky: 'yellow' },
  { k: 'sun', sd: 215, s: 1.7, y1: -420 },
  { k: 'house', sd: 319, s: 1.4, lean: -.04, tongue: 0, sky: 'pink' },
  { k: 'cow', sd: 29, s: 1.9, legs: [4, 5], tall: .45, wash: 'ochre' },
  { k: 'sunf', sd: 33, s: 1.8, h: 540, r: 62, bend: 60, f0: 'none', f1: 'teeth', sky: 'pink' },
  { k: 'cloudf', sd: 31, s: 1.3, sky: 'sky' },
  { k: 'gir', sd: 37, s: 1.5, neck: [260, 780], knot: 1, wash: 'ochre' },
  { k: 'danc', sd: 41, s: 2.0, sky: 'lav', wash: 'ochre' },
].map((p, i) => ({ ...p, i, born: TB0 + HB * i, mod: TB0 + HB * i + 12, X: Math.round(xF(TB0 + HB * i) - LAG) }))
const SMALL = ['sprout', 'star', 'cloud', 'bird', 'sprout', 'cross', 'eye', 'kite', 'arrow', 'sprout', 'star', 'crown', 'cloud', 'cross'].map((k, i) => ({ k, i, born: TB0 + HB * i + 3, X: Math.round(xF(TB0 + HB * i + 3) - LAG), hy: 60 + 560 * hash2(i, 77) }))
export const PAREND = PAR[PAR.length - 1].X + 260          // where what he made ends
const HALF = { house: 210, cow: 270, gir: 190, mount: 290, head: 110 }          // how far left of its middle a thing begins, at size 1
const lifeP = (a, ph, t, beat) => ({ a, w: a < 7 ? E.out(a / 7) : null, sq: 1 + .017 * Math.sin(t / 7 + ph) + beat * beatOf(t), b: a > 22 ? 1 : prog(a, 3, 18, 'out'), lean: 0, hop: 0 })
// a jerk of his hand runs back along the line to what he changes, as a bump in the floor
export const paradePulses = t => { const P = []; let jk = 0; for (const p of PAR) { const v = (t - p.mod + 5) / 5; if (v >= 0 && v <= 1) P.push({ x: lerp(xF(p.mod - 5) - LAG, p.X, v), h: Math.sin(Math.PI * clamp(v * .9 + .1)) ** .5, a: 50 }); const q = t - p.mod; if (q >= -5 && q < 6) jk += kf(q, [[-5, 0], [-1, -.5, 'io'], [1, 1, 'outX'], [6, 0, 'io']]) } return { P, jk: clamp(jk, -.6, 1.15) } }
export function parade(s, { t = 1e5, from = -1e9, to = 1e9, beat = 0 } = {}) {
  const D1 = drawer(s, st), Db = b => b >= 1 ? D1 : drawer(s, st, b)
  // paint first: what lies on the floor and what hangs in the air behind them
  for (const p of PAR) { const a = t - p.born; if (a <= 0 || p.X < from - 900 || p.X > to + 900) continue; const g = clamp(a / 22)
    if (p.wash) { const Pg = [[p.X - 460, G - 48], [p.X - 460 + 400 * g, G - 80], [p.X - 460 + 1080 * g, G - 52], [p.X - 460 + 1100 * g, G + 56], [p.X - 440, G + 64]]; D1.wash(Pg, p.wash, { sd: p.sd + 60, mottle: 1.2 }); D1.paint(Pg, p.wash, { dir: 4, w: 40, sd: p.sd + 61, cover: .5, dry: 1, a: .5 }) }
    if (p.sky === 'pink') D1.paint([[p.X - 240, G - 1240 + 60 * (p.i % 3)], [p.X + 430, G - 1300], [p.X + 480, G - 700], [p.X - 190, G - 650]], 'pink', { dir: 70, w: 70, sd: p.sd + 62, cover: .7 * g, dry: .95 })
    else if (p.sky) D1.wash(spline([[p.X - 380, G - 1380], [p.X + 40, G - 1560], [p.X + 470, G - 1420], [p.X + 520, G - 980], [p.X + 120, G - 820], [p.X - 310, G - 940]], true, 6), p.sky, { sd: p.sd + 63, a: .6 * g, edge: .4, mottle: .8, rough: 16 }) }
  for (const p of PAR) { const a = t - p.born; if (a <= 0 || p.X < from - 900 || p.X > to + 900) continue
    const L = lifeP(a, p.i * 1.3, t, beat), pp = popOf(a, p.k === 'mount' ? .55 : p.k === 'gir' ? .7 : .95, p.k === 'mount' ? 1.3 : 1); if (pp) { L.sq *= pp.sq; L.lean = pp.lean; L.hop = pp.hop }
    const m = modOf(t - p.mod), x = p.X - (HALF[p.k] ?? 0) * p.s, y = G - L.hop, T = (more = {}) => ({ x, y, s: p.s, sq: L.sq * pre(m), lean: L.lean, ...more })
    const thing = fn => { if (L.w == null) return fn(Db(L.b)); const N = linesOf('par' + p.i, s, st, fn); return fn(drawer(s, st, L.b, L.w * N)) }
    switch (p.k) {
      case 'sunf': thing(D => sunflower(D, T({ lean: .02 * Math.sin(t / 10 + p.i) + L.lean }), p.sd, { h: p.h, r: p.r * (1 + .36 * Math.max(0, m)), face: m > .5 ? p.f1 : p.f0, bend: p.bend })); break
      case 'house': thing(D => house(D, T({ lean: p.lean + .04 * Math.max(0, m) + .012 * Math.sin(t / 11 + p.i) + L.lean }), p.sd, { legs: clamp(m, 0, 1.06), tongue: p.tongue * clamp((a - 16) / 8), smoke: a > 14 ? Math.min(3, 1 + Math.floor((a - 14) / 5)) : 0 })); break
      case 'cow': thing(D => cow(D, T(), p.sd, { tall: 1 + p.tall * Math.max(0, m), legs: m > .5 ? p.legs[1] : p.legs[0] })); break
      case 'gir': thing(D => giraffe(D, T(), p.sd, { neck: lerp(p.neck[0], p.neck[1], clamp(m, 0, 1.08)), knot: p.knot ? clamp((m - .5) * 2) : 0, knotAt: lerp(.5, .15, clamp(m)) })); if (p.knot && t - p.mod > 20) bird(D1, { x: x - 50 * p.s, y: G - 622 * p.s + 6 * Math.abs(Math.sin(t / 5)), s: .44, r: -6 }, p.sd + 2); break
      case 'mount': thing(D => mountains(D, T({ sq: L.sq * pre(m) * (1 + .22 * Math.max(0, m)), lean: .05 * Math.max(0, m) + L.lean }), p.sd)); break
      case 'rocket': { const go = E.out(clamp(m)), rx = lerp(p.X, p.X + 110, go), ry = lerp(G - 136, -60, go)
        if (go > .1) { const tr = spline([[p.X - 30, G], [p.X - 70, lerp(G, 760, go)], [p.X + lerp(-30, 20, go), lerp(G, 560, go)], [p.X - 40, lerp(G, 380, go)], [p.X + lerp(-30, 50, go), lerp(G, 200, go)], [rx - 25, ry + 120]]); ln(s, tr, { sd: p.sd + 1, w: st.pen * .7 }); for (const [j, q] of [.2, .45, .7].entries()) D1.knot(pointAt(tr, q), (22 + j * 6) * go, ['graphite', 'grey', 'orange'], { sd: p.sd + 2 + j, n: 5 }) }
        thing(D => rocket(D, { x: rx, y: ry - L.hop, s: p.s * 1.05, r: 18 * go, sq: L.sq * pre(m) }, p.sd)); if (go > .6) for (const [j, [dx, dy]] of [[-130, 300], [150, 170], [-60, 60], [190, 460]].entries()) (j % 2 ? star : cross)(D1, { x: p.X + dx, y: dy, s: 1.3 }, p.sd + 7 + j, j % 2 ? 'black' : 'red'); break }
      case 'head': { const up = boing(a), z = p.s * (1 + .5 * Math.max(0, m)); head(Db(clamp(a / 16)), { x: x, y: G - 262 * z * up, s: z * (.4 + .6 * up) }, p.sd); if (a > 6) skull(D1, { x: x - 110, y: G - 58, s: .74 * boing(a - 6), r: -8 + 4 * Math.sin(t / 5) }, p.sd + 1); if (a > 9) bone(D1, { x: x - 160, y: G - 12, s: .8 * boing(a - 9), r: 10 }, p.sd + 2); break }
      case 'sun': { const b0 = boing(a), up = E.back(clamp((t - p.mod) / 12)), sy = lerp(G - 120, p.y1, up); if (up > .04) ln(s, spline([[p.X - 60, G], [p.X + 30, lerp(G, sy + 420, up)], [p.X - 70, sy + 230], [p.X - 30, sy + 76]]), { sd: p.sd + 1, w: st.pen * .55 }); sunThing(Db(clamp(a / 14)), { x: p.X, y: sy, s: p.s * (.36 + .64 * up) * b0 }, p.sd); break }
      case 'cloudf': { const L2 = { ...L }; thing(D => sunflower(D, { x: p.X + 80, y, s: p.s, sq: L2.sq * pre(m), lean: L2.lean }, p.sd + 4, { h: 330, face: 'eye', bend: lerp(40, -44, clamp(m)) }))
        const inx = E.out(clamp(a / 14)), cx = lerp(p.X + 370, p.X - 100, inx); cloud(Db(clamp(a / 18)), { x: cx, y: 240, s: 1.25 * (.6 + .4 * boing(a)) }, p.sd, { rain: 1.5 * clamp(m) }); ln(s, spline([[p.X - 180, 520], [p.X - 230, 400], [lerp(p.X + 70, p.X - 200, inx), 394], [cx - 40, 304]]), { sd: p.sd + 1, w: st.pen * .55 }); break }
      case 'danc': for (const [j, [dx, fl]] of [[-250, 1], [10, -1], [-100, 1]].entries()) { const a2 = a - j * 4; if (a2 > 0) { const up = boing(a2), v = (j + Math.floor(t / 6)) % 3, hopD = 30 * Math.abs(Math.sin(TAU * t / 24 + j)); dancer(Db(clamp(a2 / 16)), { x: p.X + dx * p.s, y: G - 258 * p.s * up + j * 8 - hopD, s: p.s * (.5 + .5 * up), f: fl }, v, p.sd + j * 3) } } break
    } }
  for (const q of SMALL) { const a = t - q.born; if (a <= 0 || q.X < from - 500 || q.X > to + 500) continue; const up = boing(a), i = q.i
    if (q.k === 'sprout') { for (let j = 0; j < 4; j++) { const a2 = a - j * 2; if (a2 > 0) sprout(D1, q.X - 150 + j * 96 + 40 * hash2(i, j), G + 2, (i + j) % 5, 71 + i * 3 + j, (1.7 + 1.3 * hash2(i + 9, j)) * E.back(clamp(a2 / 8))) } }
    else if (q.k === 'star' || q.k === 'cross') (q.k === 'star' ? star : cross)(D1, { x: q.X, y: q.hy, s: 3.2 * up }, 310 + i, i % 4 === 1 ? 'black' : 'red')
    else if (q.k === 'bird') bird(Db(clamp(a / 12)), { x: q.X - 150, y: q.hy, s: .95 * up, r: -6 }, 320 + i)
    else if (q.k === 'eye') eye(D1, { x: q.X - 50, y: q.hy, s: 2.5 * up, r: 8 }, 330 + i)
    else if (q.k === 'arrow') arrow(D1, { x: q.X - 80, y: q.hy, s: 2.6 * up, r: -10 }, 340 + i, 'blue')
    else if (q.k === 'crown') crown(D1, { x: q.X - 80, y: q.hy, s: 2.6 * up }, 350 + i)
    else if (q.k === 'cloud') cloud(Db(clamp(a / 14)), { x: q.X, y: -120 - 260 * hash2(i, 79), s: 2.3 * (.5 + .5 * up) }, 360 + i, { rain: i > 6 ? 1.2 * clamp((a - 12) / 8) : 0 })
    else if (q.k === 'kite') { const kt = [q.X + 60, -40]; ln(s, part(spline([[q.X - 90, G - 10], [q.X - 50, 700], [q.X + 60, 380], [kt[0], kt[1] + 90]]), clamp(a / 8)), { sd: 371, w: st.pen * .55 }); fish(Db(clamp(a / 12)), { x: kt[0] - 150, y: kt[1] - 80, s: 1.7 * up, r: -12 }, 370) } }
}
export function paradeAt(s, o) { const { x, y } = o, Ls = [s.pap, s.col, s.m, s.cel]; for (const c of Ls) { c.save(); c.translate(x, y) } try { parade(s, o) } finally { for (const c of Ls) c.restore() } }
// the world at a size and a place on the screen. x, y: where its top left corner is
export function worldAt(s, o) { const { x, y, sc = 1 } = o, Ls = [s.pap, s.col, s.m, s.cel], u0 = s.u; for (const c of Ls) { c.save(); c.translate(x, y); c.scale(sc, sc) } s.u = (u0 ?? 1) / sc * clamp(sc * 1.3, .55, 1); try { world(s, o) } finally { for (const c of Ls) c.restore(); s.u = u0 } }
// the stance he keeps on those legs: both feet where they are, the hips over them
export const HIP = (LONG.th + LONG.sh) * .975 + .16

export function addAct2({ shot }) {
  // 6 · how tall? The whole sheet, and nothing round it: he is the speck at the bottom. The violet is still going up when we get here.
  //     He sits where it left him, and his head goes up after it, further and further back. He does not fall over
  shot('tall', 48, (s, st, f) => inset(s, { z: .5, far: 1 }, () => { const F = 2080, VXT = 2040, k = 34
    const top = kf(f, [[0, F - 1050], [6, 130, 'outX'], [10, 212, 'io'], [15, 180, 'io']]), sway = 44 * wob(f - 6, 1.05, 1.5) + 12 * Math.sin(f / 21)
    const S = spline([[VXT, F], [VXT - 12 + sway * .25, lerp(F, top, .3)], [VXT + 16 + sway * .6, lerp(F, top, .62)], [VXT - 6 + sway, lerp(F, top, .9)], [VXT + sway * 1.2, top], [VXT + sway * 1.2 + 26, top + 6]], false, 12), lf = [.08, .22, .4, .6].filter((a, i) => f > 10 + i * 4)
    st.violet(s, { stem: S, r: 22 * (f < 5 ? 0 : E.back(clamp((f - 5) / 7))) + .01, sd: 9, leaves: lf.length, leafAt: lf })
    if (f < 10) for (let i = 0; i < 5; i++) { const x = VXT + (i % 2 ? 1 : -1) * (70 + 30 * (i % 3)), y = top + 260 + i * 240; ln(s, [[x, y], [x + 2, y + 150 + 40 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) }
    const SIT = P('sit', { hd: -150 }), BACKER = { ...P('sit'), sp: [-110, -114], nk: -134, hd: -186 }, a = act(f, [[0, { ...SIT, sp: [-96, -90], hd: -124 }], [8, SIT, 'back'], [18, SIT], [40, BACKER, 'io'], [48, BACKER]]); fig(s, put(a, { x: VXT - 400, floor: F, k, sd: 15 }))
    phone(s, st, { x: VXT + 60, y: F - 14, a: -4, h: 44, sd: 3, screen: 0 }) }))
  cue('tall', 0, 'rise', { long: 1 }); cue('tall', 6, 'ding'); for (const [i, f] of [11, 15, 19, 23].entries()) cue('tall', f, 'pip', { n: i }); cue('tall', 22, 'look', { d: 18 })

  // 7 · he wants that too. Still sitting, he leans over for the phone, looks up the stem, and tells it. Down into a ball, and he stays down there
  //     a long moment, shaking. Then he goes: much faster than the violet did and further, past its head, and comes back down to it
  const KU = 64, FU = 1012, XU = 700, SXU = 1140, HU = 3700, GO = 96
  const SIT0U = P('sit'), LEANU = { ...P('sit'), sp: [-60, -44], nk: -34, hd: -22, aN: [30, 40, 40], gaze: [.1, .14] }, SITU = P('sit', { aN: [20, -40, -60] }), LOOKPH = { ...P('sit'), sp: [-92, -86], nk: -70, hd: -48, aN: [10, -50, -80], aF: [84, 44, 30], gaze: [.08, .1] }, SAY = { ...P('sit'), sp: [-94, -90], nk: -86, hd: -80, aN: [30, -72, -112], aF: [100, 70, 60] }
  const BALL = { sp: [-70, -34], nk: -58, hd: -104, aN: [-14, -96, -84], aF: [70, 18, 0], lN: [-36, 98, 0], lF: [-22, 94, 0], face: 1, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
  const BALLP = put({ ...BALL, ...morph(1, .7, { ua: 1.1, fa: 1.0 }) }, { x: XU, floor: FU, k: KU, sd: 17 }), JB = J_(st, BALLP), YC = BALLP.y, YE = FU - HU + 3.3 * KU, FEET = { N: JB.anN, F: JB.anF }, PEAK = GO + 20
  const PHU = [SXU + 1.7 * KU, FU - KU * .2], WU = (() => { const J = J_(st, put(SAY, { x: XU, floor: FU, k: KU, sd: 17 })); return [J.hc[0] + KU * .5, J.hc[1] - KU * 1.5] })()
  const riseU = f => f <= GO ? 0 : f <= PEAK ? 1.07 * (1 - (1 - (f - GO) / 20) ** 2.6) : kf(f, [[PEAK, 1.07], [PEAK + 10, .982, 'io'], [PEAK + 20, 1, 'io']]), yU = f => lerp(YC, YE, riseU(f)), scrU = f => kf(f, [[GO, YC], [GO + 6, 430, 'out'], [PEAK, 300, 'io'], [PEAK + 10, 540, 'io'], [PEAK + 24, 590, 'io']])
  const camU = f => f < GO ? 540 : yU(f) - scrU(f) + 540
  shot('up', 156, (s, st, f) => { const k = KU, g = f - GO, cy = camU(f), still = 1 - sstep((f - 124) / 22)          // nothing sways in its last pictures: the next shot begins on the very same one
    const sw = 8 * Math.sin(f / 19) * still, nod = kf(f, [[0, 1], [GO + 34, 1], [GO + 38, 1.25, 'io'], [GO + 46, -1, 'back']])
    for (const [i, [x, y, z]] of [[400, FU - 1500, 1.5], [1560, FU - 2650, 1.3]].entries()) if (Math.abs(y - cy) < 900) cloud(drawer(s, st), { x: x + 10 * Math.sin(f / 14 + i), y, s: z }, 91 + i * 2)
    violet(s, { C: vrod(SXU, FU, HU, 60, sw * .12 + (f >= PEAK ? 3 * wob(f - PEAK, 2, 3) * still : 0), nod, { p: 2.2 }), r: 60, sd: 10, leafAt: [.02, .07, .14, .22, .31, .4, .5, .6, .7, .8, .89, .95], leaf: 44, turn: 20 * (1 - nod) })
    if (f >= 50) word(s, 'taller', WU[0], WU[1], 30, prog(f, 50, 61, 'lin'), { sd: 5, tall: f < GO ? 1 : kf(f, [[GO, 1], [GO + 5, 3.4, 'outX']]) })
    let r, p
    if (g < 0) { const a = act(f, [[0, SIT0U], [5, SIT0U], [12, LEANU, 'io'], [15, LEANU], [23, SITU, 'back'], [36, SITU], [43, LOOKPH, 'io'], [47, LOOKPH], [52, SAY, 'back'], [62, SAY], [74, BALL, 'io'], [GO, BALL]]), talk = f >= 50 && f < 62, d = prog(f, 62, 74, 'io'), deep = d + .5 * prog(f, 74, 94, 'lin') + (f >= 92 ? .5 * (f - 92) / 4 : 0), tr = f >= 76 ? (f % 2 ? 1 : -1) * (1 + (f - 76) / 7) : 0
      const b = { ...a, ...(d > 0 ? morph(Math.min(1.9, deep), .7, { ua: 1.1, fa: 1.0 }) : {}), mouth: talk ? ((f >> 1) % 2 ? 'O' : 'o') : 0, say: talk ? 1 : 0, blink: f >= 38 && f < 42 ? 1 : 0 }
      const pp = put(b, { x: XU + tr, floor: FU, k, sd: 17 }), rc = kf(f, [[7, 0], [12, 1, 'outX'], [14, 1], [20, 0, 'io']]); if (rc > 0) { const J = J_(st, pp); armTo(pp, 'N', mix2(J.haN, PHU, rc), null, { max: 4 }) }
      r = fig(s, pp); if (f < 12) p = phone(s, st, { x: PHU[0], y: PHU[1], a: -4, h: k * .9, sd: 41 }); else p = held(s, st, r.J, 'N', { size: .9, turn: (-4 - r.J.hdirN) * (1 - sstep((f - 12) / 5)) }) }
    else { const e = riseU(f), v = clamp(e - riseU(f - 1), 0, 1) * 11, top = f >= PEAK, wb = 60 * wob(f - PEAK + 2, 1.25, 2) * (f >= PEAK - 2 ? 1 : 0) * still, un = E.out(clamp(g / 3)), x = lerp(XU, XU + 84, sstep(g / 6)) + 44 * Math.sin(Math.PI * clamp(g / 20) * 1.5) * (1 - clamp(g / 22)) + wb
      const armUp = kf(g, [[0, 0], [4, -1, 'out'], [18, -1], [26, 1.3, 'outX'], [34, .9, 'io'], [42, 1, 'io']]), look = prog(g, 40, 48, 'io'), far = prog(g, 48, 56, 'back')
      const po = { face: 1, sp: mixV([-70, -34], [-90 - wb * .06, -90 - wb * .1], un), nk: lerp(-58, -90 + 10 * Math.min(1, v) - wb * .1, un), hd: lerp(-104, -84, clamp(g / 8)) + 14 * Math.min(1, v) - 8 * look + 6 * far, aN: armUp <= 0 ? mixV([-14, -96, -84], [90 + 14 * armUp, 90 + 8 * armUp, 90], un) : mixV([90, 90, 90], [34, -46, -70], Math.min(1.25, armUp)), aF: far > 0 ? mixV([84, 92, 90], [-64, -150, -170], Math.min(1.1, far)) : armUp < 0 ? [86 + 30 * armUp, 92 + 16 * armUp, 90] : [84, 92, 90], gaze: far > 0 ? [.14, .03] : [.08, look > 0 ? -.04 : .02], blink: g >= 44 && g < 48 ? 1 : 0, mouth: g < 24 ? 'O' : 0, ...sq(st, 1 + .42 * Math.min(1, v) - (g < 3 ? .3 * (1 - g / 3) : 0) - (top ? .1 * Math.max(0, wob(f - PEAK, 2.4, 4)) : 0)), x, y: yU(f), k, sd: 17, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
      const yl = top ? lerp(yU(PEAK), po.y, sstep((f - PEAK - 8) / 24)) : po.y, Lh = Math.max(1.75, (FU - yl) / k / 2 * lerp(1.004, .996, top ? sstep((f - PEAK - 8) / 24) : 0)); po.len = { ...po.len, th: Lh, sh: Lh }; const wS = top ? sstep((f - PEAK - 8) / 24) : 0; if (wS > 0) { const J0 = J_(st, { ...po, lN: null, lF: null }); for (const S of ['N', 'F']) { const d = Math.hypot(FEET[S][0] - J0['hip' + S][0], FEET[S][1] - J0['hip' + S][1]) / k / 2 * .9995, L = lerp(Lh, d, wS); po['len' + S] = { th: L, sh: L } } }
      legTo(po, 'N', FEET.N, 0, { max: 1.01 }); legTo(po, 'F', FEET.F, 0, { max: 1.01 }); r = fig(s, po); p = held(s, st, r.J, 'N', { size: .9 })
      if (g < 22 && v > .1) for (let i = 0; i < 11; i++) { const lx = x + (i % 2 ? 1 : -1) * (130 + 70 * (i % 4)), ly = po.y - 420 + ((g * 213 + i * 197) % 1200); ln(s, [[lx, ly], [lx + 2, ly + 300 * Math.min(1, v) + 30]], { sd: 60 + i, drift: .2, once: 1 }) } }
    if (g >= 0) { const gp = [XU + 96, FU], t = p.top, w = 16 * Math.sin(f / 5) * clamp(g / 12) * still; ln(s, spline([gp, [gp[0] - 10 - w, lerp(gp[1], t[1], .3)], [gp[0] + 8 + w, lerp(gp[1], t[1], .62)], [t[0] - 12, lerp(gp[1], t[1], .9)], t], false, 10), { sd: 11 }) } },
  { cam: f => ({ x: 960, y: camU(f), z: 1 }) })
  cue('up', 8, 'stretch', { d: 5, v: .5 }); cue('up', 14, 'pick'); cue('up', 24, 'look', { d: 10 }); cue('up', 50, 'say', { d: 11, hi: 1 }); cue('up', 62, 'crank', { d: 12 }); cue('up', 76, 'rattle', { d: 20 }); cue('up', GO, 'shoot', { long: 1, big: 1 }); cue('up', PEAK, 'ding', { v: .8 }); cue('up', PEAK + 4, 'wobble'); cue('up', GO + 42, 'turn'); cue('up', GO + 52, 'look', { d: 6 })

  // 8 · up there is far more room, and no cut that can be seen: we are still close on him, and pull back until his feet are in the picture.
  //     He is as tall as the violet. One take, and everything in it is larger than it need be:
  //     he swings the line round his head and throws it; it lands, the floor bulges once, twice, and a house stands up, far too tall, and sits down again.
  //     He throws it again, over the roof, and a mountain comes. Then he takes hold of the line, which lies over the roof and the peak, and pulls:
  //     the house gets up, both of them bend over to him like a bow, and he hangs in it and shakes. They let go. Fast: he is gone over them,
  //     his legs snap back to what they were, and while he is still going his line draws a rocket round him. It burns, and that is what he rides
  const K8 = 40, X8 = -178, GY = G - 6, SH8 = 12, POP1 = 72, POP2 = 120, H1 = 158, H2 = 170, RELO = 192, REL = RELO + SH8, ENDB = 240
  const LONG8 = { th: 7.6, sh: 7.5 }, HIP8 = (LONG8.th + LONG8.sh) * 1.004 + .26, VH8 = (HIP8 + 3.3) * K8, FN = [X8 + 8, GY - .16 * K8], FF = [X8 - 32, GY - .16 * K8], FN0 = X8 + .84, FF0 = X8 - 1.12, DIP8 = 2.8, DX8 = 1.05          // FN0, FF0: where his feet were in the last picture of the shot before, seen from here
  const S0 = { face: 1, sp: [-90, -90], nk: -90, hd: -86, aN: [40, -52, -70], aF: [84, 92, 90], gaze: [.08, 0] }, UPEND = { ...S0, aN: [34, -46, -70], aF: [-64, -150, -170], gaze: [.14, .03] }, LOOKP = { ...S0, nk: -82, hd: -64, aN: [30, -66, -90], gaze: [.1, .08] }
  const CAST = { ...S0, sp: [-64, -54], nk: -52, hd: -50, aN: [10, 24, 30], aF: [150, 160, 160], mouth: 'o' }, WATCH = { ...S0, sp: [-76, -70], nk: -64, hd: -60, aN: [20, 6, 0], aF: [100, 96, 90], gaze: [.12, .06] }, EDGE = { ...WATCH, sp: [-96, -100], nk: -98, hd: -92, aN: [10, -30, -40], aF: [70, 40, 30], mouth: 'o', eyeR: 1.2 }
  const TAKE = { ...S0, sp: [-118, -128], nk: -124, hd: -116, aN: [-70, -110, -110], aF: [-130, -80, -90], mouth: 'O', eyeR: 1.45, gaze: [.1, .04] }, JOY = { ...S0, sp: [-92, -96], nk: -98, hd: -112, aN: [-70, -80, -90], aF: [-110, -100, -90], mouth: 'O' }, WIND2 = { ...S0, sp: [-104, -110], nk: -104, hd: -92, aN: [-150, -196, -200], aF: [30, 20, 10] }
  const LOOKUP = { ...S0, sp: [-96, -102], nk: -110, hd: -132, aN: [60, 20, 10], aF: [96, 90, 90], mouth: 'O', gaze: [.1, -.06] }, GRIP = { ...S0, sp: [-74, -66], nk: -62, hd: -56, aN: [-34, -22, -16], aF: [-22, -12, -6], gaze: [.1, .02] }, HAUL = { ...S0, sp: [-124, -118], nk: -110, hd: -100, aN: [-28, -40, -34], aF: [-16, -28, -22], mouth: 'O' }, HAUL2 = { ...S0, sp: [-146, -140], nk: -128, hd: -112, aN: [-30, -38, -32], aF: [-18, -26, -20], mouth: 'O', eyeR: 1.2 }
  const HAUL3 = { ...HAUL2, sp: [-150, -144] }, ARROW8 = { face: 1, sp: [-8, -4], nk: -4, hd: -22, aN: [172, 186, 180], aF: [192, 176, 180], lN: [174, 183, 180], lF: [187, 177, 180], gaze: [.1, 0] }, ORD8 = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN']
  // what he makes in this take comes the way things come (popOf): the house all of it, the mountain slower and less, because it is a mountain
  const BIG = (id, a) => id === 'house' ? popOf(a, .95) : id === 'mount' ? popOf(a, .55, 1.3) : popOf(a, id === 'gir' ? .7 : 1), bigOn = (L, id) => { const b = L ? BIG(id, L.a) : null; if (b) { L.sq *= b.sq; L.lean = b.lean; L.hop = b.hop } return L }
  // ---- the flight (eighth cut). t counts pictures from the moment they let go. One curve through the air: up over the roof and the peak,
  //      down the far side, and out of that into level flight; and he never brakes (xF, above). His line draws the rocket round him while
  //      he is still going over the top, it lights on the way down (TI), and from there it flies dead straight: no kicks, no coughing,
  //      nothing shakes. One way through the air and one camera for all of it, whichever shot it is in: close on him for the first
  //      second on the rocket, when there is nothing but speed; then back, and further back, for what gets up behind him
  const BEAT8 = .022, ZR = 1.25, ZD = .45, XSC = 1240, YSC = 515, XSD = 1660, YSD = 730, RZ = 1.12, TPB = 38, TPD = 34, RIDEN = 120, TEND = ENDB - REL + RIDEN
  const HO = r => { const q = riderPo({ x: 0, y: 0, r, k: K8, z: RZ }).po; return [q.x, q.y] }
  const S0H = [X8 - 250 * DX8, GY - (HIP8 - 3.9 * DIP8) * K8]          // S0H[0] is XL0
  const PATH8 = spline([S0H, [-150, 420], [250, 40], [819, -330], [1400, -210], [2000, 150], [2500, 440], [2900, 560], [3300, RYC], [3700, RYC]], false, 24)
  const yF = x => { if (x >= 3700) return RYC; let i = 1; while (i < PATH8.length - 1 && PATH8[i][0] < x) i++; const a = PATH8[i - 1], b = PATH8[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))) }
  const hipF = t => { const x = xF(Math.max(0, t)); return [x, yF(x)] }
  const dirF = t => { const a = hipF(Math.max(0, t - .75)), b = hipF(t + .75); return Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }
  // the one jolt there is: when it lights
  const ignE = q => q >= 0 ? Math.exp(-q / 3.5) * (1 - Math.exp(-q / .7)) : 0, sqzF = t => 1 + (t >= TI ? .24 * Math.exp(-(t - TI) / 2.5) : 0)
  const fireF = (t, f) => t < TI ? 0 : 300 + 50 * Math.sin(f * 1.7) + 330 * Math.exp(-(t - TI) / 4) + 1.4 * (t - TI)
  // what the camera goes by: him, a little late on the way up and down
  const smF = t => [xF(t), yF(xF(Math.max(0, t - Math.min(2, t / 4))))], smoF = u => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10) }, wideF = t => smoF((t - TPB) / TPD), outF = t => t > TEND - 20 ? ((t - TEND + 20) / 20) ** 2 : 0
  const camF = t => { if (t <= 0) return { cx: -520, cy: 0, z: 1, px: XSC, py: 300 }; const m = smF(t), w = wideF(t), px = lerp(XSC, XSD, w) + 560 * outF(t), py = lerp(lerp(300, YSC, sstep((t - 12) / 12)), YSD, w)
    return { cx: lerp(-520, m[0] - px, sstep(t / 12)), cy: lerp(0, m[1] - 6 - py, sstep(t / 5)), z: lerp(1, ZR, sstep((t - 14) / 14)) * (ZD / ZR) ** w, px, py } }
  // how he sits on it: thrown back once, when it lights; after that he looks at what he has made, and is glad
  const seatF = (t, f, jk = 0) => { const j = ignE(t - TI), r = dirF(t), up = sstep((t - TI) / 8), look = sstep((t - 60) / 8) * (1 - sstep((t - 84) / 8)) + sstep((t - 110) / 8) * (1 - sstep((t - 130) / 8)), whee = sstep((t - 25) / 5) * (1 - sstep((t - 44) / 6)) + sstep((t - 92) / 5) * (1 - sstep((t - 106) / 6))
    return { ...RIDE, sp: [-84 - r * .5 * up - 22 * j, -76 - r * .7 * up - 28 * j], nk: -72 - r * .5 * up - 18 * j, hd: -68 - r * .4 * up + 12 * j - 40 * look, gaze: look > .5 ? [0, -.4] : [.08, 0], aF: mixV(mixV([14, 24, 10], [-94, -100, -90], sstep(j / .5)), [-70, -90, -90], whee), aN: [152 - 40 * jk, 192 - 70 * jk, 190 - 70 * jk], mouth: 'O' } }
  // his line while he is in the air: behind him like the tail of a kite, and it sinks. Once it has lit the line comes down:
  // from the phone to the tail of the rocket, where it is made fast, and from there back and down to the floor, a long way behind him
  const kiteF = (t, f, top, cx, cy) => { const Q = [top]; for (let j = 1; j <= 16; j++) { const p = hipF(Math.max(0, Math.min(t, TI + 6) - j * 1.3)); Q.push([p[0] - cx - 50 + 22 * Math.sin(j * .9 - f * .7), Math.min(G - 12 - cy, p[1] - 6 - cy - 40 + 22 * Math.cos(j * .8 - f * .6) + (t > 8 ? j * (t - 8) * 2.4 : 0))]) } return Q }
  const landF = t => E.io(clamp((t - TI - 4) / 14)), lineEndF = t => lerp(1440, xF(t) - LAG, landF(t))
  const knot8 = (s, p, r, u = 1) => { if (u <= .02) return; const c = Math.cos(r * RAD), sn = Math.sin(r * RAD); for (const d of [-9, 9]) ln(s, part(circle(p[0] + d * c, p[1] + d * sn, 13, 58, 14, 0, r), u), { sd: 15 + d, drift: .3 }) }
  const lineF = (s, t, f, R, r, cx, cy, jk = 0) => { const b = landF(t), K = spline(kiteF(t, f, R.top, cx, cy), false, 5); if (b <= 0) return ln(s, K, { sd: 11 })
    const gpx = lineEndF(t), e = [gpx - cx, G - 6 - cy + 4 * Math.sin(gpx / 260)], tl = R.at(0, 34), d = [e[0] - tl[0], e[1] - tl[1]], wv = u => 12 * Math.sin(u * 9 - f * .5) * Math.sin(Math.PI * u)
    const Lr = spline([R.top, [R.top[0] - 30, R.top[1] + 60], [tl[0] + 10, tl[1] - 46], tl, [tl[0] + d[0] * .3, tl[1] + d[1] * .46 + 30 + wv(.3)], [tl[0] + d[0] * .64, tl[1] + d[1] * .86 + wv(.64) - 34 * jk], [e[0] + 150, e[1] - 30 + .4 * wv(.9)], [e[0] + 50, e[1] - 5], e])
    if (b >= 1) ln(s, Lr, { sd: 11 }); else { const N = 60, at = Q => Array.from({ length: N }, (_, i) => pointAt(Q, i / (N - 1))); ln(s, mixP(at(K), at(Lr), b), { sd: 11 }) } knot8(s, tl, r, clamp((t - TI - 6) / 12)) }
  // what the air has in it once it has lit: lines going past round him, and its smoke, left where it was made: a puff every four pictures,
  // and each goes on getting larger where it is. From far off that is a row of them right across the sky
  const airF = (s, t, cx, cy, z = 1) => { if (t <= TI) return; const hp = hipF(t), hx = hp[0] - cx, hy = hp[1] - cy, near = clamp((z - .5) / .5), on = sstep((t - TI) / 6), n = Math.round(lerp(5, 16, near) * on), n2 = Math.round(11 * near * on), D = drawer(s, st)
    // round him: long ones, as fast as he is and faster. And further off, all over the picture while we are close: shorter and finer
    for (let i = 0; i < n; i++) { const sp = 120 + 90 * hash2(i, 41), x = hx + 700 - ((((t * sp + i * 311) % 1900) + 1900) % 1900), y = hy - 395 + hash2(i, 43) * 600, l = 160 + 320 * hash2(i, 45); if (Math.abs(y - hy) < 190 && x < hx + 480 && x + l > hx - 620) continue; ln(s, [[x, y], [x + l, y + 2]], { sd: 500 + i, drift: .2, once: 1, w: st.pen * (.45 + .4 * hash2(i, 47)) }) }
    for (let i = 0; i < n2; i++) { const sp = 100 + 70 * hash2(i, 51), x = hx + 760 - ((((t * sp + i * 197) % 2100) + 2100) % 2100), y = hy - 600 + hash2(i, 53) * 1000, l = 90 + 200 * hash2(i, 55); if (Math.abs(y - hy) < 250 && x < hx + 520 && x + l > hx - 700) continue; ln(s, [[x, y], [x + l, y + 1]], { sd: 540 + i, drift: .2, once: 1, w: st.pen * (.3 + .22 * hash2(i, 57)) }) }
    for (let i = 0; i < 13; i++) { const tb = 4 * Math.floor(t / 4) - 4 * i, age = t - tb; if (tb < TI + 1) break; const p = hipF(tb), o = HO(dirF(tb)); D.knot([p[0] - o[0] - 70 - cx - age * 1.5, p[1] - o[1] - 6 - cy - age * 1.4], 13 + age * 1.6, ['graphite', 'grey', 'orange'], { sd: 400 + (((tb / 4) % 11) + 11) % 11, n: 4 }) } }
  // all of the flight, picture t of it
  const fly8 = (s, st, t, f) => { const k = K8, CM = camF(t), cx = CM.cx, cy = CM.cy, W2S = p => [p[0] - cx, p[1] - 6 - cy], fo = REL - SH8 + t, from = cx - CM.px * (1 - CM.z) / CM.z - 300, to = cx + (1920 - CM.px * (1 - CM.z)) / CM.z + 300
    const bow = ring(t, 3.2, 3.6), tilt = { house: -.2 * bow, mount: -.14 * bow }, { P: pulses, jk } = paradePulses(t)
    worldAt(s, { x: -cx, y: -6 - cy, sc: 1, t: fo, born: bornW, mod: modW, age: () => -1, from, to, thingsTo: 1500, line: [X8 + 8, lineEndF(t)], pulses, vio: 0, tilt, big: BIG, cloudY: 240, beat: BEAT8 })
    if (from < 200) violet(s, { C: vrod(44.5 - cx, GY - cy, VH8, 60 / Z8, 3 * Math.sin((f + 156) / 19) * .12, -1, { p: 2.2 }), r: 60 / Z8, sd: 10, leafAt: [.13, .404, .671], leaf: 44 / Z8, turn: 40 })
    paradeAt(s, { x: -cx, y: -6 - cy, t, from, to, beat: BEAT8 })
    airF(s, t, cx, cy, CM.z)
    // ---- he: long and thin along the way he goes; over the top he folds up, and his line draws something round him. It lights while he is falling
    const hp = hipF(t), r8 = dirF(t), w = sstep((t - 4) / 5), q = E.back(clamp(t / 5)), lv = mixPose(mixPose(ARROW8, { ...RIDE, mouth: 'O' }, w), seatF(t, f, jk), sstep((t - TI + 3) / 4)); let R = null, top
    const more = { ...sq(st, 1 + .7 * (1 - sstep(t / 8)), { th: lerp(LONG8.th * 1.15, 1.75, q), sh: lerp(LONG8.sh * 1.15, 1.7, q) }), mouth: 'O', eyeR: 1.2 + .3 * sstep((t - TI + 5) / 3) * (1 - sstep((t - TI - 6) / 4)) }
    if (t < 7) { const b = t < 3 ? mixPose(HAUL3, turnPose(lv, r8), E.outX(clamp((t + 1) / 3))) : turnPose(lv, r8), po = { ...b, ...more, x: hp[0] - cx, y: hp[1] - 6 - cy, k, sd: 21, order: ORD8 }, r = fig(s, po); top = held(s, st, r.J, 'N', { size: lerp(.9, 1, t / 7), turn: 180 }).top; tail(s, r.J.toeN, r8, 240 + 30 * t, { n: 6, gap: 13, sd: 90, spread: .16 }) }
    else { const ho = HO(r8), a = t - 7; R = rider(s, { x: hp[0] - ho[0] - cx, y: hp[1] - ho[1] - 6 - cy, r: r8, z: RZ, k, f, born: a < 9 ? E.out(a / 9) : null, bloom: prog(a, 3, 16, 'out'), fire: fireF(t, f), pose: lv, more, sqz: sqzF(t) }); top = R.top
      if (t < TI - 1) tail(s, R.at(0, 50), r8, 200 * (1 - a / 9), { n: 5, gap: 16, sd: 90, spread: .2 })
      if (t >= TI && t < TI + 6) ticks(s, st, R.at(0, 10), 60 + (t - TI) * 22, 110 + (t - TI) * 40, 9, { a0: r8 + 110, a1: r8 + 250, sd: 39, jit: .5 }) }
    // ---- the line
    if (R) lineF(s, t, f, R, r8, cx, cy, jk); else ln(s, spline(kiteF(t, f, top, cx, cy), false, 5), { sd: 11 })
    if (R && t < 17) { const t0 = R.at(0, 40), u = 1 - sstep((t - 13) / 4); ln(s, spline([top, [top[0] + 60 * Math.sin(f * 2.1) * u, top[1] + 70], [t0[0] + (170 + 150 * Math.cos(f * 2.3)) * u, t0[1] - 30 + 60 * Math.sin(f * 2.9) * u], [t0[0] + (60 + 120 * Math.sin(f * 1.7)) * u, t0[1] + 40 * Math.cos(f * 2.2) * u]]), { sd: 14, drift: .4 }) }
    // ---- what is left where he was
    if (t < 10) { const u = t / 10; for (const [i, [dx, rr]] of [[0, 34], [-100, 50], [80, 30]].entries()) ln(s, circle(X8 - 200 + dx - cx - 30 * u, GY - 30 - cy - 60 * u - i * 12, rr * (1 + 1.2 * u), rr * .7 * (1 + 1.2 * u), 14), { sd: 90 + i, drift: .3, once: 1 }); if (t < 5) ticks(s, st, W2S([X8 - 240, GY - 150]), 150, 230 + t * 30, 8, { a0: -150, a1: 30, sd: 37, jit: .5 }) } }
  // the pen stays what it is while we are close, and gets finer as we go back (as it does wherever his world is seen from far off)
  const flyShot = (s, st, t, f) => { const CM = camF(t); if (CM.z === 1) return fly8(s, st, t, f); inset(s, { x: CM.px * (1 - CM.z), y: CM.py * (1 - CM.z), z: CM.z }, () => { const u0 = s.u; s.u = u0 * clamp(CM.z * 1.3, .65, 1); try { fly8(s, st, t, f) } finally { s.u = u0 } }) }
  const bornW = id => ({ house: POP1, mount: POP2 })[id] ?? 1e9, modW = id => id === 'house' ? H1 : id === 'mount' ? H1 + 4 : 1e9
  // close on him at first, exactly as the picture before left him; then back, until the floor is in it
  const Z8 = 64 / K8, O8 = [784 - Z8 * (X8 + 520), 590 - Z8 * (GY - HIP8 * K8)], P8 = [(784 - Z8 * (X8 + 520)) / (1 - Z8), (590 - Z8 * (GY - HIP8 * K8)) / (1 - Z8)], smo8 = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10) }, zo8 = f => smo8((f - 3) / 30), go8 = f => sstep((f - 18) / 36), SW8 = 17          // go8: what sways only begins to once we are well on our way back; SW8: until then the violet is the one the shot before drew, to the pixel
  const draw8 = (s, st, f) => { const k = K8, fo = Math.max(0, f - SH8), tF = f - REL, CM = camF(tF), cx = CM.cx, cy = CM.cy, W2S = p => [p[0] - cx, p[1] - 6 - cy]
    // ---- how hard he pulls, and what that does to what he made
    const p1 = prog(fo, H1, H1 + 6, 'out'), p2 = prog(fo, H2, H2 + 8, 'out'), bow = f < REL ? .45 * p1 + .55 * p2 + (fo > H2 + 8 ? .02 * (f % 2 ? 1 : -1) : 0) : ring(f - REL, 3.2, 3.6), tilt = { house: -.2 * bow, mount: -.14 * bow }
    const pulses = []; if (fo >= 56 && fo < 62) pulses.push({ x: 300, h: .5 * Math.sin(Math.PI * (fo - 56) / 6), w: 110, a: 60 }); if (fo >= 63 && fo < 72) pulses.push({ x: 300, h: Math.sin(Math.PI * (fo - 63) / 9) ** .7, w: 170, a: 84 }); if (fo >= 114 && fo < 120) pulses.push({ x: 1080, h: Math.sin(Math.PI * (fo - 114) / 6), w: 260, a: 70 })
    const cast1 = E.out(clamp((fo - 48) / 6)), cast2 = E.out(clamp((fo - 110) / 8)), lineTo = fo < 48 ? X8 + 150 : fo < 110 ? lerp(X8 + 150, 520, cast1) : lerp(520, 1440, cast2)
    const beat = BEAT8 * sstep((fo - POP1 - 20) / 12)          // from the house on, what he has made moves with the count
    worldAt(s, { x: -cx, y: -6 - cy, sc: 1, t: fo, born: bornW, mod: modW, age: () => -1, from: cx - 700, to: cx + 2500, thingsTo: 1500, line: [X8 + 8, lineTo], pulses, vio: 0, tilt, big: BIG, cloudY: 240, beat })
    if (f < SW8) inset(s, { x: -O8[0] / Z8, y: -O8[1] / Z8, z: 1 / Z8 }, () => violet(s, { C: vrod(SXU, HU - 3.3 * KU + 590, HU, 60, 0, -1, { p: 2.2 }), r: 60, sd: 10, leafAt: [.02, .07, .14, .22, .31, .4, .5, .6, .7, .8, .89, .95], leaf: 44, turn: 40 }))
    else violet(s, { C: vrod(44.5 - cx, GY - cy, VH8, 60 / Z8, 3 * Math.sin((f + 156) / 19) * .12 * go8(f), -1, { p: 2.2 }), r: 60 / Z8, sd: 10, leafAt: [.13, .404, .671], leaf: 44 / Z8, turn: 40 })
    const Lh = bigOn(lifeOf(fo - POP1, 1.5, fo, beat), 'house')
    const mh = modOf(fo - H1), roof = Lh ? W2S(stand({ x: 150, y: G - Lh.hop, s: 1.38, sq: Lh.sq * pre(mh), lean: .04 * Math.max(0, mh) + .012 * Math.sin(fo / 11) + tilt.house + Lh.lean })(72, -500 - 150 * clamp(mh, 0, 1.06))) : null
    const Lm = bigOn(lifeOf(fo - POP2, 3.5, fo, beat), 'mount')
    const mm = modOf(fo - H1 - 4), peak = Lm ? W2S(stand({ x: 730, y: G - Lm.hop, s: 1.3, sq: Lm.sq * pre(mm) * (1 + .16 * Math.max(0, mm)), lean: .05 * Math.max(0, mm) + tilt.mount + Lm.lean })(258, -806)) : null
    // ---- he
    let po, r, top
    { const a = act(fo, [[0, UPEND], [10, UPEND], [16, LOOKP, 'io'], [24, LOOKP], [48, S0], [51, CAST, 'outX'], [56, WATCH, 'io'], [59, { ...EDGE, sp: [-88, -90] }, 'out'], [63, WATCH, 'io'], [68, EDGE, 'out'], [71, EDGE], [75, TAKE, 'outX'], [88, TAKE], [94, JOY, 'outX'], [104, JOY], [109, WIND2, 'io'], [112, CAST, 'outX'], [118, WATCH, 'io'], [122, LOOKUP, 'outX'], [138, LOOKUP], [148, GRIP, 'io'], [154, GRIP], [H1 + 4, HAUL, 'outX'], [H2 - 4, { ...HAUL, sp: [-112, -106] }, 'io'], [H2 + 6, HAUL2, 'outX'], [RELO, HAUL3, 'lin']])
      const dip = kf(fo, [[0, 0], [24, 0], [48, .4, 'io'], [51, -1.6, 'outX'], [58, -.4, 'io'], [71, -.8, 'io'], [75, .6, 'outX'], [88, .5], [94, .5, 'outX'], [97, -.8, 'in'], [100, .4, 'out'], [103, -.6, 'in'], [106, .2, 'out'], [109, .3, 'io'], [112, -1.2, 'outX'], [122, 0, 'io'], [148, -.5, 'io'], [H1 + 4, -1.7, 'outX'], [H2 - 4, -1.2, 'io'], [H2 + 6, -3.6, 'outX'], [RELO, -3.9, 'lin']])
      const dx = DX8 * kf(fo, [[0, 0], [24, 0], [48, -30, 'io'], [51, 60, 'outX'], [58, 40, 'io'], [71, 10, 'io'], [75, -70, 'outX'], [88, -64], [94, 0, 'outX'], [109, -30, 'io'], [112, 60, 'outX'], [122, 20, 'io'], [148, 50, 'io'], [H1 + 4, -120, 'outX'], [H2 - 4, -80, 'io'], [H2 + 6, -236, 'outX'], [RELO, -250, 'lin']])
      // on legs that long nobody stands still: he sways over his feet, until he pulls
      const w0 = 22 * wob(fo, 1.3, 2.4) * (fo > 0 ? 1 : 0) + 11 * Math.sin(fo / 10.5) * sstep((fo - 20) / 30) * (1 - p1), tr = fo >= H2 + 6 ? (f % 2 ? 2 : -2) * (1 + (fo - H2 - 6) / 12) : 0, sw = fo >= 24 && fo < 48 ? (fo - 24) / 24 : 0, ph = -90 + 720 * sw ** 1.5
      po = { ...a, x: X8 + dx + w0 + tr - (sw ? 26 * Math.cos(ph * RAD) * Math.sin(Math.PI * sw) : 0), y: GY - (HIP8 + dip * DIP8) * k, k, sd: 17, len: LONG8, order: ORD8 }
      if (sw) { po.sp = [-90 + 7 * Math.cos(ph * RAD), -90 + 10 * Math.cos(ph * RAD)]; const J = J_(st, po); armTo(po, 'N', [J.nb[0] + 30 + 130 * Math.cos(ph * RAD), J.nb[1] - 170 + 50 * Math.sin(ph * RAD)], null, { max: 1.3 }) }
      { const wf = sstep(zo8(f) / .7); legTo(po, 'N', [lerp(FN0, FN[0], wf), FN[1]], 0, { max: 2.2 }); legTo(po, 'F', [lerp(FF0, FF[0], wf), FF[1]], 0, { max: 2.2 }) } po.x -= cx; po.y -= cy; r = fig(s, po); top = held(s, st, r.J, 'N', { size: .9, screen: 1 }).top }
    // ---- the line
    const gp = W2S([X8 + 8, G - 6]), ws = 10 * Math.sin((f + 156) / 5) * go8(f), zb = zo8(f)
    if (fo < 24 || (fo >= 54 && fo < POP1)) { const Qw = spline([gp, [gp[0] - 6 - ws, lerp(gp[1], top[1], .3)], [gp[0] + 5 + ws, lerp(gp[1], top[1], .62)], [top[0] - 8, lerp(gp[1], top[1], .9)], top], false, 10)
      if (zb >= 1) ln(s, Qw, { sd: 11 }); else { const N = 200, at = Q => Array.from({ length: N }, (_, i) => pointAt(Q, i / (N - 1))), gB = [(XU + 96 - O8[0]) / Z8, (HU - 3.3 * KU + 590 - O8[1]) / Z8], Qo = spline([gB, [gB[0] - 10 / Z8, lerp(gB[1], top[1], .3)], [gB[0] + 8 / Z8, lerp(gB[1], top[1], .62)], [top[0] - 12 / Z8, lerp(gB[1], top[1], .9)], top], false, 10); ln(s, zb <= 0 ? Qo : mixP(at(Qo), at(Qw), zb), { sd: 11 }) } }          // Qo: the line through the very points the shot before drew it through
    else if (fo < 48) { const sw = (fo - 24) / 24, ph = -90 + 720 * sw ** 1.5, C = [top[0] - 130 * Math.cos(ph * RAD), top[1] - 50 * Math.sin(ph * RAD)], Q = []; for (let j = 0; j <= 46; j++) { const a = (ph - j * 15 * Math.min(1, sw * 3 + .2)) * RAD, rr = 1 + j * .03; Q.push([C[0] + 130 * rr * Math.cos(a), C[1] + 50 * rr * Math.sin(a) + j * 1.6]) } ln(s, spline(Q, false, 4), { sd: 11 }) }
    else if (fo < 54) { const tip = [lerp(top[0] + 60, 520 - cx, cast1), lerp(top[1] - 160, GY - 6, cast1 ** 2)], Q = []; for (let j = 0; j <= 20; j++) { const t = j / 20, p = mix2(top, tip, t); Q.push([p[0], p[1] - 240 * Math.sin(Math.PI * t) * (1 - cast1) - 26 * Math.sin(t * 14 - f * 1.4) * Math.sin(Math.PI * t)]) } ln(s, Q, { sd: 11 }) }
    else if (f < REL && roof) { const taut = Math.max(kf(fo, [[POP1, 0], [H1, 0], [H1 + 5, .9, 'outX'], [H2 - 4, .6, 'io'], [H2 + 6, 1, 'outX']]), 0), sag = (1 - taut) * (150 + 30 * Math.sin(fo / 9)) + (fo >= H1 + 5 ? 16 * ring(fo - H1 - 5, 6, 5) : 0), m1 = mix2(top, roof, .5); ln(s, spline([top, [m1[0], m1[1] + sag], roof], false, 10), { sd: 11, drift: .4 })
      if (fo >= 110 && fo < 122) { const tip = [lerp(roof[0] + 40, 1440 - cx, cast2), lerp(roof[1] - 60, GY - 6, cast2 ** 2)], Q = []; for (let j = 0; j <= 20; j++) { const t = j / 20, p = mix2(roof, tip, t); Q.push([p[0], p[1] - 200 * Math.sin(Math.PI * t) * (1 - cast2) - 20 * Math.sin(t * 14 - f * 1.4) * Math.sin(Math.PI * t)]) } ln(s, Q, { sd: 12 }) }
      if (peak) { const m2 = mix2(roof, peak, .5); ln(s, spline([roof, [m2[0], m2[1] + sag * .5 + 40 * (1 - taut)], peak], false, 10), { sd: 12, drift: .4 }); ln(s, spline([peak, [peak[0] + 150, peak[1] + 300], W2S([1436, G - 6])], false, 8), { sd: 13, drift: .5 }) }
      if (taut > .7) for (const [A, Bq] of [[top, roof], ...(peak ? [[roof, peak]] : [])]) for (const [i, q] of [.35, .65].entries()) { const c = mix2(A, Bq, q), nx = -(Bq[1] - A[1]), ny = Bq[0] - A[0], l = Math.hypot(nx, ny); for (const d of [-1, 1]) ln(s, [[c[0] + d * nx / l * 16, c[1] + d * ny / l * 16], [c[0] + d * nx / l * 34, c[1] + d * ny / l * 34]], { sd: 60 + i * 2 + d + Math.round(A[0]), drift: .2, once: 1 }) } }
    // ---- what goes with it
    if (fo >= 54 && fo < 58) for (let i = 0; i < 3; i++) ln(s, circle(430 - cx + i * 40, GY - 14 - i * 6, 14 + i * 6, 9 + i * 4, 12), { sd: 80 + i, drift: .3, once: 1 })
    if (fo >= POP1 && fo < POP1 + 8) ticks(s, st, W2S([296, G - 300]), 330 + (fo - POP1) * 16, 400 + (fo - POP1) * 26, 11, { a0: -170, a1: -10, sd: 31, jit: .5 })
    if (fo >= POP2 && fo < POP2 + 8) ticks(s, st, W2S([1080, G - 500]), 520 + (fo - POP2) * 16, 600 + (fo - POP2) * 26, 11, { a0: -170, a1: -10, sd: 33, jit: .5 })
  }
  shot('build', ENDB, (s, st, f) => { if (f >= REL) return flyShot(s, st, f - REL, f); const e = zo8(f); if (e >= 1) return draw8(s, st, f); const z = Z8 ** (1 - e); inset(s, { x: P8[0] * (1 - z), y: P8[1] * (1 - z), z }, () => draw8(s, st, f)) },          // back about one place that does not move, a little at first, a little at the end
  { cam: f => { let sh = 0; for (const [b, a, d] of [[POP1 + SH8, 14, 3], [POP2 + SH8, 20, 5], [H2 + 6 + SH8, 5, 9], [REL, 18, 3]]) if (f >= b && f < b + d * 4) sh += a * Math.exp(-(f - b) / d) * Math.sin(f * 2.9); return { x: 960 + sh, y: 540 + sh * .6, z: 1 } } })
  { const c = (f, n, o) => cue('build', f + SH8, n, o); c(4, 'look', { d: 8 }); c(24, 'lasso', { d: 24 }); c(49, 'whip'); c(54, 'slap'); c(57, 'bulge'); c(64, 'bulge', { big: 1 }); c(POP1, 'make', { n: 0, big: 1 }); c(POP1 + 2, 'gasp'); c(POP1 + 6, 'bloomS'); for (const [i, f] of [92, 96, 100].entries()) c(f, 'pip', { n: i }); c(97, 'step'); c(103, 'step')
    c(110, 'whip'); c(116, 'bulge', { big: 1 }); c(POP2, 'make', { n: 3, big: 1 }); c(POP2, 'rumble', { d: 18 }); c(126, 'look', { d: 10 }); c(148, 'creak', { d: 8 }); c(H1, 'heave'); c(H1 + 2, 'mod', { n: 0 }); c(H2 - 6, 'creak', { d: 6 }); c(H2, 'heave', { big: 1 }); c(H2 + 6, 'strain', { d: RELO - H2 - 6 }) }
  cue('build', REL, 'twang', { big: 1 }); cue('build', REL, 'fling', { d: 14, fast: 1 }); cue('build', REL + 3, 'snap'); cue('build', REL + 7, 'scribble', { d: 8 }); cue('build', REL + TI - 2, 'make', { n: 5 }); cue('build', REL + TI, 'fire', { big: 1 }); cue('build', REL + TI + 1, 'roar', { d: ENDB - REL - TI - 1 }); cue('build', REL + 26, 'whee', { up: 1 })

  // 9 · and off: the same flight, and no cut that can be seen. A second of nothing but speed, close on him. Then we go back from him, a long
  //     way: his line touches the floor far behind the rocket, and every half beat something gets up there: the floor swells, the thing
  //     bursts out of it far too tall, sits down too flat and rings; it fills with paint; and a beat later he changes it. Fourteen of them
  //     and the small things in between, right across the picture. At the end we let him go, and he is out of it
  const T0R = ENDB - REL
  shot('ride', RIDEN, (s, st, f) => flyShot(s, st, T0R + f, ENDB + f))
  cue('ride', 0, 'roar', { d: RIDEN }); for (const p of PAR) { cue('ride', p.born - T0R, 'make', { n: p.i + 1, k: p.k, par: 1 }); if (p.mod - T0R < RIDEN - 2) { cue('ride', p.mod - 5 - T0R, 'jerk'); cue('ride', p.mod - T0R, 'mod', { n: p.i + 1, id: p.k, par: 1 }) } } cue('ride', 58, 'whee', { up: 1 }); cue('ride', RIDEN - 14, 'zip')
}
