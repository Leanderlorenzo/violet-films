// II · all of it. The tall view (no frame round it), the ride up with him, and one long take in which he makes the first thing,
// changes it, and runs: everything behind him is drawn by the line, fills with paint, and is changed two beats later.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, pointAt, resample, len } from './engine/k.js'
import { phone, ticks } from './engine/props.js'
import { drawer, linesOf, head, dancer, bird, fish, skull, bone, eye, arrow, cross, star } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, rocket, sprout, sunThing, cloud, stand } from './engine/things.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, LONG, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, violet, cue, legTo, armTo, gait, stepsFrom, vrod } from './kit.js'

// ---- the life of a thing. It is drawn by the line (ten pictures), comes up with a small bounce, fills with paint, and never quite stands still.
const POP = [[0, -.16], [5, .07, 'out'], [9, -.03, 'io'], [13, 0, 'io']], MOD = [[0, 0], [4, -.2, 'io'], [10, 1.16, 'outX'], [14, .94, 'io'], [18, 1, 'io']]
const lifeOf = (a, ph, t) => a < 0 ? null : { a, w: a < 10 ? E.out(a / 10) : null, sq: (1 + (a < 13 ? kf(a, POP) : 0)) * (1 + .017 * Math.sin(t / 7 + ph)), b: a > 30 ? 1 : prog(a, 4, 24, 'out') }
const modOf = a => a > 40 ? 1 : a < 0 ? 0 : kf(a, MOD), pre = m => 1 + .5 * Math.min(0, m)
// ---- his world. t: the clock. born(id), mod(id): when a thing comes and when it is changed (a thing that was always there: -1e6).
// age(x): how long ago he passed x, for what comes up along the line by itself. vio: how tall the violet stands in this picture
export function world(s, { t = 0, born = () => -1e6, mod = () => -1e6, age = () => 1e6, from = -1e9, to = 1e9, line = [44, 3000], sky = 0, pulses = [], vio = 2700 }) {
  const D1 = drawer(s, st), has = (a, b = a) => b >= from && a <= to, Db = b => b >= 1 ? D1 : drawer(s, st, b), lf = (id, ph = 0) => lifeOf(t - born(id), ph, t), md = id => modOf(t - mod(id))
  const thing = (L, key, fn) => { if (L.w == null) return fn(Db(L.b)); const N = linesOf(key, s, st, fn); return fn(drawer(s, st, L.b, L.w * N)) }
  // paint that lies under everything, where he has been
  if (has(1240, 2380) && age(1500) > 0) { const g = clamp(age(1500) / 30), Pg = [[1240, 962], [1240 + 460 * g, 936], [1240 + 1140 * g, 958], [1240 + 1160 * g, 1064], [1260, 1072]]; D1.wash(Pg, 'ochre', { sd: 7, mottle: 1.2 }); D1.paint(Pg, 'ochre', { dir: 4, w: 40, sd: 8, cover: .5, dry: 1, a: .5 }) }
  if (has(2040, 2560)) { const a = t - born('sunf') - 10; if (a > 0) D1.paint([[2060, 110], [2520, 60], [2560, 500], [2100, 540]], 'pink', { dir: 70, w: 64, sd: 4, cover: .7 * clamp(a / 20), dry: .95 }) }
  if (sky) { if (has(500, 1300)) D1.wash([[520, -700], [1250, -760], [1320, -180], [900, 60], [540, -120]], 'sky', { sd: 2, a: .6, edge: .4, mottle: .8 }); if (has(1700, 2300)) D1.paint([[1700, -640], [2300, -700], [2340, -360], [1740, -320]], 'pink', { dir: 74, w: 70, sd: 3, cover: .75, dry: .9 })
    if (has(2400, 3000)) D1.wash(spline([[2400, -1250], [2700, -1400], [3020, -1260], [3060, -900], [2760, -760], [2440, -860]], true, 6), 'lav', { sd: 5, a: .5, edge: .4, mottle: .8, rough: 16 }); if (has(700, 1500)) D1.paint([[740, -1300], [1420, -1340], [1460, -960], [780, -920]], 'orange', { dir: -8, w: 66, sd: 6, cover: .7, dry: .9 }) }
  // where it began
  if (has(0, 120)) { const sw = 10 * Math.sin(t / 26), h = vio; st.violet(s, { stem: spline([[44, G], [36 + sw * .3, G - h * .16], [54 + sw, G - h * .4], [40 + sw * 1.6, G - h * .7], [48 + sw * 1.8, G - h], [48 + sw * 1.8 + 30, G - h - 4], [48 + sw * 1.8 + 56, G - h + 16]]), r: h < 1000 ? 30 : 26, sd: 12, leaves: 4, leafAt: [.03, .08, .14, .2] }) }
  // his line. A jerk of his hand runs along it as a bump
  { const x0 = Math.max(line[0], from - 1), x1 = Math.min(line[1], to + 1), Q = []; for (let x = x0; x <= x1; x += 22) { let y = G + 4 * Math.sin(x / 260); for (const p of pulses) y -= (p.a ?? 38) * p.h * Math.exp(-(((x - p.x) / (p.w ?? 46)) ** 2)); Q.push([x, y]) } if (Q.length > 1) ln(s, Q, { sd: 10 }) }
  // the house: when he pulls the line it gets up. And a sun, the second try, that goes up on a string from its chimney
  if (has(120, 700)) { const L = lf('house', 1.5); if (L) { const m = md('house'), top = thing(L, 'house', D => house(D, { x: 150, y: G, s: 1.38, sq: L.sq * pre(m), lean: .04 * Math.max(0, m) + .012 * Math.sin(t / 11) }, 13, { legs: clamp(m, 0, 1.06), tongue: clamp((L.a - 22) / 10), smoke: L.a > 20 ? Math.min(3, 1 + Math.floor((L.a - 20) / 6)) : 0 }))
      const a2 = t - mod('house') - 6; if (a2 > 0) { const up = E.back(clamp(a2 / 12)), sy = lerp(top[1], 120, up); sunThing(Db(clamp((a2 - 4) / 22)), { x: 560, y: sy + 6 * Math.sin(t / 9), s: 1.15 * (.3 + .7 * up) }, 15); ln(s, spline([top, [top[0] + 60, top[1] - 150 * up], [470, sy + 170 * up], [520, sy + 70 * up]]), { sd: 16, w: st.pen * .55 }) } } }
  if (has(500, 760)) { const L = lf('house2', 2.5); if (L) { const m = md('house2'), hop = Math.max(0, Math.sin(Math.PI * clamp(m))) * (m < 1 ? 1 : 0); thing(L, 'house2', D => house(D, { x: 548, y: G - 150 * hop, s: .8, sq: L.sq * pre(m) * (1 + .25 * hop), lean: .09 + .03 * Math.sin(t / 6) }, 19, { legs: 1, smoke: L.a > 20 ? 2 : 0, tongue: clamp((L.a - 18) / 10) })) } }
  if (has(720, 1440)) { const L = lf('mount', 3.5); if (L) { const m = md('mount'); thing(L, 'mount', D => mountains(D, { x: 730, y: G, s: 1.3, sq: L.sq * pre(m) * (1 + .16 * Math.max(0, m)), lean: .05 * Math.max(0, m) }, 23)) } }
  // somebody small at the bottom, with something in his mouth
  if (has(1240, 1480)) { const a = t - born('head'); if (a > 0) { const up = E.back(clamp(a / 10)); head(Db(clamp(a / 20)), { x: 1352, y: G - 262 * .46 * up, s: .46 * (.4 + .6 * up) }, 25); if (a > 8) skull(D1, { x: 1284, y: G - 58, s: .74 * E.back(clamp((a - 8) / 6)), r: -8 + 4 * Math.sin(t / 5) }, 26); if (a > 12) bone(D1, { x: 1246, y: G - 12, s: .8 * E.back(clamp((a - 12) / 6)), r: 10 }, 27) } }
  // the cow: longer legs, and one leg more
  if (has(1450, 2110)) { const L = lf('cow', 4.5); if (L) { const m = md('cow'); thing(L, 'cow', D => cow(D, { x: 1500, y: G, s: 1.2, sq: L.sq * pre(m) }, 29, { tall: 1 + .45 * Math.max(0, m), legs: m > .5 ? 5 : 4 })) } }
  // a cloud he tied to the flower; it rains when he says so
  if (has(2040, 2420)) { const a = t - born('cloud'); if (a > 0) { const inx = E.out(clamp(a / 14)), cx = lerp(2700, 2230, inx), m = md('cloud'); cloud(Db(clamp(a / 18)), { x: cx + 8 * Math.sin(t / 12), y: 96, s: 1.25 }, 31, { rain: 1.5 * clamp(m) }); ln(s, spline([[2150, 520], [2100, 400], [lerp(2400, 2130, inx), 250], [cx - 40, 160]]), { sd: 32, w: st.pen * .55 }) } }
  if (has(2000, 2420)) { const L = lf('sunf', 5.5); if (L) { const m = md('sunf'); thing(L, 'sunf', D => sunflower(D, { x: 2170, y: G, s: 1.25, sq: L.sq * pre(m), lean: .02 * Math.sin(t / 10) }, 33, { h: 540, r: 62 * (1 + .36 * Math.max(0, m)), face: m > .5 ? 'teeth' : 'none' })) }
    const L2 = lf('sunf2', 6.5); if (L2) { const m = md('sunf2'); thing(L2, 'sunf2', D => sunflower(D, { x: 2330, y: G, s: .86, sq: L2.sq * pre(m) }, 35, { h: 330, face: 'eye', bend: lerp(40, -44, clamp(m)) })) } }
  // the giraffe: its neck goes, and ties itself
  if (has(2400, 2800)) { const L = lf('gir', 7.5); if (L) { const m = md('gir'); thing(L, 'gir', D => giraffe(D, { x: 2440, y: G, s: 1.25, sq: L.sq * pre(m) }, 37, { neck: lerp(260, 900, clamp(m, 0, 1.08)), knot: clamp((m - .5) * 2), knotAt: lerp(.5, .15, clamp(m)) })); if (t - mod('gir') > 26) bird(D1, { x: 2400, y: 388 + 6 * Math.abs(Math.sin(t / 5)), s: .44, r: -6 }, 39) } }
  // three who dance, and a rocket that leaves
  if (has(2700, 3060)) { for (const [i, [dx, fl]] of [[2772, 1], [2930, -1], [2900, 1]].entries()) { const a = t - born('danc') - i * 4; if (a > 0) { const up = E.back(clamp(a / 8)), v = (i + Math.floor(t / 6)) % 3, hopD = 12 * Math.abs(Math.sin(TAU * t / 24 + i)); dancer(Db(clamp(a / 16)), { x: dx, y: G - 258 * .7 * up + i * 4 - hopD, s: .7 * (.5 + .5 * up), f: fl }, v, 41 + i * 3) } }
    const L = lf('rocket', 5); if (L) { const m = modOf(t - mod('rocket')), go = E.out(clamp(m)), rx = lerp(2830, 2930, go), ry = lerp(G - 130 * 1.05, 380, go) + 8 * Math.sin(t / 4) * go; if (go > .1) { const tr = spline([[2800, G], [2760, lerp(G, 860, go)], [lerp(2800, 2850, go), lerp(G, 780, go)], [2790, lerp(G, 690, go)], [lerp(2800, 2880, go), lerp(G, 640, go)], [2850, lerp(G, 560, go)], [rx - 25, ry + 120]]); ln(s, tr, { sd: 51, w: st.pen * .7 }); for (const [i, q] of [.2, .45, .7].entries()) D1.knot(pointAt(tr, q), (22 + i * 6) * go, ['graphite', 'grey', 'orange'], { sd: 52 + i, n: 5 }) }
      thing(L, 'rocket', D => rocket(D, { x: rx, y: ry, s: 1.05, r: 18 * go, sq: L.sq * pre(m) }, 55)); if (go > .6) for (const [i, [cx, cy]] of [[2760, 300], [3010, 170], [2820, 120], [3040, 520]].entries()) (i % 2 ? star : cross)(D1, { x: cx, y: cy, s: 1.3 }, 57 + i, i % 2 ? 'black' : 'red') } }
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
// the world at a size and a place on the screen. x, y: where its top left corner is
export function worldAt(s, o) { const { x, y, sc = 1 } = o, Ls = [s.pap, s.col, s.m, s.cel], u0 = s.u; for (const c of Ls) { c.save(); c.translate(x, y); c.scale(sc, sc) } s.u = (u0 ?? 1) / sc * clamp(sc * 1.3, .55, 1); try { world(s, o) } finally { for (const c of Ls) c.restore(); s.u = u0 } }
// the stance he keeps on those legs: both feet where they are, the hips over them
export const HIP = (LONG.th + LONG.sh) * .975 + .16

export function addAct2({ shot }) {
  // 6 · how tall? The whole sheet, and nothing round it: he is the speck at the bottom. The violet is still going up when we get here.
  //     He comes down sitting, looks up after it, further and further back, and falls over
  shot('tall', 60, (s, st, f) => inset(s, { z: .5, far: 1 }, () => { const F = 2080, VXT = 2040, k = 34
    const top = kf(f, [[0, F - 1050], [6, 130, 'outX'], [10, 212, 'io'], [15, 180, 'io']]), sway = 44 * wob(f - 6, 1.05, 1.5) + 12 * Math.sin(f / 21)
    const S = spline([[VXT, F], [VXT - 12 + sway * .25, lerp(F, top, .3)], [VXT + 16 + sway * .6, lerp(F, top, .62)], [VXT - 6 + sway, lerp(F, top, .9)], [VXT + sway * 1.2, top], [VXT + sway * 1.2 + 26, top + 6]], false, 12), lf = [.08, .22, .4, .6].filter((a, i) => f > 10 + i * 4)
    st.violet(s, { stem: S, r: 22 * (f < 5 ? 0 : E.back(clamp((f - 5) / 7))) + .01, sd: 9, leaves: lf.length, leafAt: lf })
    if (f < 10) for (let i = 0; i < 5; i++) { const x = VXT + (i % 2 ? 1 : -1) * (70 + 30 * (i % 3)), y = top + 260 + i * 240; ln(s, [[x, y], [x + 2, y + 150 + 40 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) }
    // he: over backwards, down on his seat, and up goes his head after it, until he lies on his back
    const bw = P('bowled', { mouth: 'O' }), SIT = P('sit', { hd: -150 }), BACKER = { ...P('sit'), sp: [-116, -122], nk: -140, hd: -196 }, FLOP = P('back', { lN: [-30, 30, -80], lF: [-10, 6, -76], aN: [160, 176, 180], aF: [200, 186, 180] }), FLOP2 = { ...FLOP, lN: [-5, 5, -80], lF: [5, -3, -76] }
    const a = act(f, [[0, bw], [9, { ...SIT, sp: [-86, -80] }, 'io'], [13, SIT, 'back'], [22, SIT], [38, BACKER, 'io'], [44, FLOP, 'in'], [51, FLOP2, 'bo'], [60, FLOP2]]), po = put(a, { x: VXT - 560 + 60 * E.out(clamp(f / 10)), floor: F, k, sd: 15 }); if (f < 10) po.y -= 70 * Math.sin(Math.PI * clamp(f / 10)); fig(s, po)
    const t = clamp(f / 18), px = VXT - 330 + 90 * t, py = F - 14 - 420 * 4 * t * (1 - t) * (f < 18 ? 1 : 0); phone(s, st, { x: px, y: Math.min(py, F - 14), a: -128 - 520 * t, h: 44, sd: 3, screen: 0 })
    if (f >= 44 && f < 50) for (const d of [-1, 1]) ln(s, [[po.x - 60 + d * 150, F - 4], [po.x - 60 + d * 200, F - 10]], { sd: 70 + d, drift: .2, once: 1 }) }))
  cue('tall', 0, 'rise', { long: 1 }); cue('tall', 6, 'ding'); for (const [i, f] of [11, 15, 19, 23].entries()) cue('tall', f, 'pip', { n: i }); cue('tall', 13, 'thud', { v: .5 }); cue('tall', 18, 'clack', { v: .4 }); cue('tall', 24, 'look', { d: 16 }); cue('tall', 45, 'thud', { v: .6 })

  // 7 · he wants that too. He sits up, looks up the stem and down at his own feet, says it to the phone, and goes down into a ball.
  //     Then his legs go, and we go up with him: the stem and its leaves run past, his feet stay where they were
  const KU = 64, FU = 1012, XU = 700, SXU = 1140, HU = 2700, GO = 96
  const FLOPU = P('back', { lN: [-5, 5, -80], lF: [5, -3, -76], aN: [160, 176, 180], aF: [200, 186, 180] }), SITU = P('sit', { aN: [20, -40, -60] }), DOWN = { ...P('sit'), sp: [-84, -66], nk: -44, hd: -10, aN: [40, 10, 0], aF: [84, 44, 30], gaze: [.1, .1] }, SAY = { ...P('sit'), sp: [-94, -90], nk: -86, hd: -80, aN: [30, -72, -112], aF: [100, 70, 60] }
  const BALL = { sp: [-70, -34], nk: -58, hd: -104, aN: [-14, -96, -84], aF: [70, 18, 0], lN: [-36, 98, 0], lF: [-22, 94, 0], face: 1, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
  const BALLP = put({ ...BALL, ...morph(1, .74, { ua: 1.1, fa: 1.0 }) }, { x: XU, floor: FU, k: KU, sd: 17 }), JB = J_(st, BALLP), YC = BALLP.y, YE = FU - HU + 3.3 * KU, FEET = { N: JB.anN, F: JB.anF }, PEAK = GO + 28
  const riseU = f => f <= GO ? 0 : f <= PEAK ? 1.03 * (1 - (1 - (f - GO) / 28) ** 2.3) : kf(f, [[PEAK, 1.03], [PEAK + 8, .99, 'io'], [PEAK + 16, 1, 'io']]), yU = f => lerp(YC, YE, riseU(f)), scrU = f => kf(f, [[GO, YC], [GO + 7, 400, 'out'], [PEAK, 470, 'io'], [PEAK + 12, 590, 'io']])
  const camU = f => f < GO ? 540 : yU(f) - scrU(f) + 540
  shot('up', 156, (s, st, f) => { const k = KU, g = f - GO
    // the violet: all of it, from the floor to its head
    const sw = 8 * Math.sin(f / 19), nod = kf(f, [[0, 1], [GO + 36, 1], [GO + 40, 1.25, 'io'], [GO + 48, -1, 'back']])
    violet(s, { C: vrod(SXU, FU, HU, 60, sw * .12 + (g >= 48 ? 2.4 * wob(g - 48, 2, 4) : 0), nod, { p: 2.2 }), r: 60, sd: 10, leafAt: [.03, .1, .2, .32, .45, .58, .7, .82, .93], leaf: 44, turn: 20 * (1 - nod) })
    let r, p
    if (g < 0) { const a = act(f, [[0, FLOPU], [10, FLOPU], [20, { ...SITU, sp: [-80, -74] }, 'io'], [25, SITU, 'back'], [40, SITU], [50, DOWN, 'io'], [62, DOWN], [70, SAY, 'back'], [84, SAY], [92, BALL, 'io'], [GO, BALL]]), toes = f >= 50 && f < 64 ? 16 * Math.sin(TAU * (f - 50) / 7) : 0, talk = f >= 71 && f < 84, d = prog(f, 84, 92, 'io'), tr = f >= 93 ? (f % 2 ? 2.5 : -2.5) : 0
      const b = { ...a, ...(d > 0 ? morph(d, .74, { ua: 1.1, fa: 1.0 }) : {}), mouth: talk ? ((f >> 1) % 2 ? 'O' : 'o') : 0, say: talk ? 1 : 0, blink: f >= 44 && f < 48 ? 1 : 0 }; if (toes && b.lN) { b.lN = [b.lN[0], b.lN[1], (b.lN[2] ?? -72) + toes]; b.lF = [b.lF[0], b.lF[1], (b.lF[2] ?? -76) - toes] }
      r = fig(s, put(b, { x: XU + tr, floor: FU, k, sd: 17 })); p = held(s, st, r.J, 'N', { size: .9 }) }
    else { // up: the body leads, the arms hang back and come over when he stops; on the way he swings a little from side to side, as anything that long would
      const e = riseU(f), v = clamp(e - riseU(f - 1), 0, 1) * 14, peak = PEAK, top = f >= peak, wb = 46 * wob(f - peak + 2, 1.25, 2.2) * (f >= peak - 2 ? 1 : 0), un = E.out(clamp(g / 4)), x = lerp(XU, XU + 84, sstep(g / 8)) + 36 * Math.sin(Math.PI * clamp(g / 28) * 1.5) * (1 - clamp(g / 30)) + wb
      const armUp = kf(g, [[0, 0], [5, -1, 'out'], [26, -1], [34, 1.25, 'outX'], [42, .9, 'io'], [50, 1, 'io']]), look = prog(g, 40, 48, 'io'), far = prog(g, 48, 56, 'back')
      const po = { face: 1, sp: mixV([-70, -34], [-90 - wb * .06, -90 - wb * .1], un), nk: lerp(-58, -90 + 10 * Math.min(1, v) - wb * .1, un), hd: lerp(-104, -84, clamp(g / 10)) + 14 * Math.min(1, v) - 8 * look + 6 * far, aN: armUp <= 0 ? mixV([-14, -96, -84], [90 + 14 * armUp, 90 + 8 * armUp, 90], un) : mixV([90, 90, 90], [34, -46, -70], Math.min(1.2, armUp)), aF: far > 0 ? mixV([84, 92, 90], [-64, -150, -170], Math.min(1.1, far)) : armUp < 0 ? [86 + 30 * armUp, 92 + 16 * armUp, 90] : [84, 92, 90], gaze: far > 0 ? [.14, .03] : [.08, look > 0 ? -.04 : .02], blink: g >= 44 && g < 48 ? 1 : 0, mouth: g < 20 ? 'O' : 0, ...sq(st, 1 + .22 * Math.min(1, v) - (g < 3 ? .2 * (1 - g / 3) : 0)), x, y: yU(f), k, sd: 17, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
      const yl = top ? yU(peak) : po.y, Lh = Math.max(1.75, (FU - yl) / k / 2 * 1.004); po.len = { ...po.len, th: Lh, sh: Lh }; legTo(po, 'N', FEET.N, 0, { max: 1.01 }); legTo(po, 'F', FEET.F, 0, { max: 1.01 }); r = fig(s, po); p = held(s, st, r.J, 'N', { size: .9 })
      if (g < 28 && v > .1) for (let i = 0; i < 9; i++) { const lx = x + (i % 2 ? 1 : -1) * (130 + 70 * (i % 4)), ly = po.y - 380 + ((g * 173 + i * 197) % 1100); ln(s, [[lx, ly], [lx + 2, ly + 210 * Math.min(1, v) + 30]], { sd: 60 + i, drift: .2, once: 1 }) } }
    // the trace of the phone: wherever it has been since he said it, there is a line
    if (g >= 0) { const gp = [XU + 96, FU], t = p.top, w = 16 * Math.sin(f / 5) * clamp(g / 12); ln(s, spline([gp, [gp[0] - 10 - w, lerp(gp[1], t[1], .3)], [gp[0] + 8 + w, lerp(gp[1], t[1], .62)], [t[0] - 12, lerp(gp[1], t[1], .9)], t], false, 10), { sd: 11 }) } },
  { cam: f => ({ x: 960, y: camU(f), z: 1 }) })
  cue('up', 20, 'situp'); cue('up', 26, 'look', { d: 12 }); for (const f of [50, 54, 57, 61]) cue('up', f, 'toe'); cue('up', 71, 'say', { d: 13, hi: 1 }); cue('up', 84, 'crank', { d: 10 }); cue('up', 93, 'rattle', { d: 3 }); cue('up', GO, 'shoot', { long: 1 }); cue('up', GO + 28, 'ding', { v: .7 }); cue('up', GO + 30, 'wobble'); cue('up', GO + 42, 'turn'); cue('up', GO + 52, 'look', { d: 6 })

  // 8 · up there is far more room. One take. He casts the line, and where it lands it stands up: a house nobody would build. He pulls, and it gets up.
  //     Then he runs. The camera goes with him. Every step puts something behind him, and two beats later a jerk of his hand changes it
  const K8 = 40, X8 = -150, RUN0 = 144, VR = 30, hx8 = f => { const g = f - RUN0; return g <= 0 ? X8 : X8 + VR * (g - 5 + 5 * Math.exp(-g / 5)) }
  const passAt = x => { let a = RUN0, b = RUN0 + 400; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (hx8(m) < x) a = m; else b = m } return a }
  const BORN = { house: 48, house2: 194, mount: 218, head: 222, cow: 230, sunf: 242, sunf2: 248, cloud: 252, gir: 254, danc: 266, rocket: 268 }, MODS = { house: 100, house2: 216, mount: 240, cow: 254, sunf: 266, sunf2: 272, cloud: 276, gir: 278, rocket: 290 }
  const TX = { house2: 620, mount: 1080, cow: 1730, sunf: 2170, sunf2: 2330, cloud: 2230, gir: 2580, rocket: 2830 }, JERK = Object.entries(MODS).filter(([id]) => id !== 'house').map(([id, f]) => ({ id, x: TX[id], hit: f, t: f - Math.max(5, Math.round((hx8(f - 6) - 210 - TX[id]) / 90)) }))
  const runner = gait({ hx: hx8, steps: stepsFrom(156, 14, 12, 'N'), k: K8, ground: G - 6, run: 1, rest: { N: X8 + 22, F: X8 - 14 }, sd: 21,
    arms: ({ f, tau, env }) => { let jk = 0; for (const j of JERK) jk += f >= j.t - 5 && f < j.t + 6 ? kf(f - j.t, [[-5, 0], [-1, -.5, 'io'], [1, 1, 'outX'], [6, 0, 'io']]) : 0; const bob = 8 * Math.sin(TAU * (tau - .3)) * env; return { aN: [lerp(150, 150, env) - 40 * jk + bob, 196 - 70 * jk + bob * 1.5, 190 - 70 * jk], gaze: [0, -.42 * env], mouth: 'o', jk } } })
  const cam8 = f => { const sx = lerp(370, 1450, sstep((f - RUN0) / 62)); return clamp(hx8(f) - sx, -520, 2050) }
  const STAND = { face: 1, sp: [-90, -90], nk: -90, hd: -86, aN: [40, -52, -70], aF: [84, 92, 90], gaze: [.08, 0] }, LOOKP = { ...STAND, nk: -82, hd: -66, aN: [30, -66, -90], gaze: [.1, .08] }, WIND = { ...STAND, sp: [-104, -110], nk: -104, hd: -92, aN: [-150, -196, -200], aF: [30, 20, 10] }, CAST = { ...STAND, sp: [-70, -62], nk: -60, hd: -58, aN: [8, 20, 30], aF: [140, 150, 150] }, WATCH = { ...STAND, sp: [-78, -72], nk: -66, hd: -62, aN: [20, 6, 0], aF: [100, 96, 90], gaze: [.12, .06] }
  const RECOIL = { ...STAND, sp: [-110, -116], nk: -112, hd: -108, aN: [-60, -100, -100], aF: [-120, -70, -80], mouth: 'O', eyeR: 1.3, gaze: [.1, .04] }, LEANIN = { ...STAND, sp: [-64, -56], nk: -50, hd: -44, aN: [30, 10, 0], aF: [110, 100, 90], mouth: 'o', gaze: [.12, .05] }
  const GRIP = { ...STAND, sp: [-74, -66], nk: -62, hd: -56, aN: [-24, -14, -10], aF: [-12, -4, 0], gaze: [.1, .02] }, HAUL = { ...STAND, sp: [-122, -116], nk: -108, hd: -98, aN: [-20, -34, -30], aF: [-8, -22, -20], mouth: 'O' }, JOY = { ...STAND, sp: [-92, -96], nk: -98, hd: -112, aN: [-70, -80, -90], aF: [-110, -100, -90], mouth: 'O' }
  const READY = { ...STAND, sp: [-100, -104], nk: -98, hd: -90, aN: [150, 196, 190], aF: [40, 20, 10], gaze: [.1, 0] }, REST = { ...STAND, hd: -90, aN: [150, 196, 190], aF: [90, 90, 90], gaze: [0, 0] }
  shot('build', 312, (s, st, f) => { const cam = cam8(f), k = K8, run = f >= RUN0 - 6
    const age = x => f - passAt(x + 200), pulses = []
    // the cast: the line lies down along the floor, as far as it was thrown
    const out = kf(f, [[0, X8 + 150], [30, X8 + 150], [42, 520, 'outX'], [48, 500, 'io']]), gpx = Math.max(X8 + 110, hx8(f) - 210), lineTo = run ? Math.max(500, gpx) : out
    if (f >= 30 && f < 48) pulses.push({ x: lerp(X8 + 200, 300, prog(f, 30, 44, 'out')), h: Math.sin(Math.PI * clamp((f - 30) / 16)) * .8, w: 90 })
    if (f >= 44 && f < 50) pulses.push({ x: 300, h: clamp((f - 44) / 4), w: 150, a: 60 })                           // it gathers where the house will stand
    let jk = 0; for (const j of JERK) { const u = (f - j.t) / (j.hit - j.t); if (u >= 0 && u <= 1) pulses.push({ x: lerp(hx8(j.t) - 230, j.x, u), h: Math.sin(Math.PI * clamp(u * .9 + .1)) ** .5, a: 50 }) }
    worldAt(s, { x: -cam, y: -6, sc: 1, t: f, born: id => BORN[id] ?? 1e9, mod: id => MODS[id] ?? 1e9, age, from: cam - 500, to: cam + 2500, line: [X8 + 110, lineTo], pulses, vio: 640 })
    // ---- he
    let po, gp
    if (!run) { const a = act(f, [[0, STAND], [8, STAND], [16, LOOKP, 'io'], [20, LOOKP], [29, WIND, 'io'], [32, CAST, 'outX'], [40, WATCH, 'io'], [50, WATCH], [55, RECOIL, 'outX'], [68, RECOIL], [78, LEANIN, 'io'], [84, LEANIN], [90, GRIP, 'io'], [94, HAUL, 'back'], [104, HAUL], [110, JOY, 'outX'], [122, JOY], [130, READY, 'io'], [RUN0 - 6, REST, 'io']])
      const dip = kf(f, [[0, 0], [22, 0], [29, .2, 'io'], [32, -.9, 'outX'], [40, 0, 'io'], [50, 0], [55, .35, 'outX'], [68, .3], [78, -.5, 'io'], [86, -.4], [94, -1.2, 'back'], [104, -1.1], [110, .4, 'outX'], [113, -.7, 'in'], [116, .3, 'out'], [119, -.6, 'in'], [122, .2, 'out'], [130, -.3, 'io'], [RUN0 - 6, 0, 'io']]), dx = kf(f, [[0, 0], [29, -26, 'io'], [32, 44, 'outX'], [50, 30, 'io'], [55, -30, 'outX'], [78, 46, 'io'], [90, 40], [94, -70, 'back'], [104, -76], [110, 0, 'outX'], [130, -20, 'io'], [RUN0 - 6, 0, 'io']])
      const w0 = 22 * wob(f, 1.3, 2.4)
      po = { ...a, x: X8 + dx + w0, y: G - 6 - (HIP + dip * 1.9) * k, k, sd: 21, len: LONG, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }; legTo(po, 'N', [X8 + 22, G - 6 - .16 * k], 0); legTo(po, 'F', [X8 - 14, G - 6 - .16 * k], 0) }
    else po = runner(f)
    po.x -= cam                                                         // the feet were found in the world; the angles stay as they are
    const r = fig(s, po), p = held(s, st, r.J, 'N', { size: 1.0, turn: run || f >= 124 ? 180 * prog(f, 124, 132) : 0 })
    // ---- the line from the phone down to the floor
    const t = p.top
    if (!run) { gp = [X8 + 110 - cam, G - 12]; const fl = f >= 29 && f < 44 ? Math.sin(Math.PI * clamp((f - 29) / 15)) : 0
      if (f < 51) ln(s, spline([gp, [gp[0] + 20 + 60 * fl, lerp(gp[1], t[1], .3) + 40 * fl], [lerp(gp[0], t[0], .5) + 50 * fl - 30 * (1 - fl), lerp(gp[1], t[1], .62)], [t[0] - 24 + 20 * fl, lerp(gp[1], t[1], .9)], t], false, 10), { sd: 11 })
      else { // the house stood up out of the line, so the line is fast to its roof: that is what he pulls on. When he turns to go it lets the roof go
        const L = lifeOf(f - BORN.house, 1.5, f), m = modOf(f - MODS.house), tip0 = stand({ x: 150, y: G, s: 1.38, sq: L.sq * pre(m), lean: .04 * Math.max(0, m) + .012 * Math.sin(f / 11) })(72, -500 - 150 * clamp(m, 0, 1.06)), tipS = [tip0[0] - cam, tip0[1] - 6]
        const taut = kf(f, [[51, 0], [88, 0], [94, 1, 'outX'], [104, 1], [110, 0, 'out']]), go = prog(f, 124, 136, 'in'), end = go > 0 ? [lerp(tipS[0], gp[0], go), lerp(tipS[1], gp[1], go * go)] : tipS, sag = (1 - taut) * (150 + 30 * Math.sin(f / 9)) + (f >= 94 && f < 110 ? 22 * ring(f - 94, 6, 4.5) : 0) + 120 * Math.sin(Math.PI * go)
        const mid = mix2(t, end, .5); ln(s, spline([t, [mid[0], mid[1] + sag], end], false, 10), { sd: 11, drift: .4 })
        if (taut > .7) for (const [i, q] of [.3, .5, .7].entries()) { const c = mix2(t, end, q), nx = -(end[1] - t[1]), ny = end[0] - t[0], l = Math.hypot(nx, ny); for (const d of [-1, 1]) ln(s, [[c[0] + d * nx / l * 16, c[1] + d * ny / l * 16], [c[0] + d * nx / l * 34, c[1] + d * ny / l * 34]], { sd: 60 + i * 2 + d, drift: .2, once: 1 }) } } }
    else { const jkN = po.jk ?? 0, e = [gpx - cam, G - 12 + 4 * Math.sin(gpx / 260)]; ln(s, spline([e, [e[0] + 70, e[1] + 4], [e[0] + 120, e[1] - 40 - 40 * jkN], [t[0] - 50, t[1] + 70], t]), { sd: 11 })
      const tau = po.tau ?? 0; if (po.env > .5 && tau < .34) for (let i = 0; i < 2; i++) ln(s, circle(po.x - 150 - i * 50 - tau * 90, G - 14 - i * 8 - tau * 30, (12 + i * 6) * (1 + tau), (8 + i * 4) * (1 + tau), 12), { sd: 80 + i, drift: .3, once: 1 }) } },
  { cam: f => { let sh = 0; for (const b of [48, 100]) if (f >= b && f < b + 10) sh += 5 * Math.exp(-(f - b) / 3) * Math.sin(f * 2.9); return { x: 960 + sh, y: 540 + sh * .6, z: 1 } } })
  cue('build', 16, 'look', { d: 6 }); cue('build', 22, 'creak', { d: 8 }); cue('build', 31, 'whip'); cue('build', 34, 'draw', { d: 12 }); cue('build', 48, 'make', { n: 0 }); cue('build', 52, 'bloomS'); cue('build', 55, 'gasp'); cue('build', 70, 'pip', { n: 1 }); cue('build', 76, 'pip', { n: 2 }); cue('build', 82, 'pip', { n: 3 })
  cue('build', 90, 'creak', { d: 4 }); cue('build', 94, 'pluck'); cue('build', 100, 'mod', { n: 0 }); cue('build', 106, 'rise', { v: .6 }); cue('build', 110, 'whee'); cue('build', 113, 'step'); cue('build', 119, 'step'); cue('build', 130, 'creak', { d: 10 })
  for (let i = 0; i < 12; i++) cue('build', 156 + i * 12, 'step', { n: i })
  for (const [i, id] of ['house2', 'mount', 'head', 'cow', 'sunf', 'sunf2', 'cloud', 'gir', 'danc', 'rocket'].entries()) cue('build', BORN[id], 'make', { n: i + 1 })
  for (const [i, j] of JERK.entries()) { cue('build', j.t, 'jerk'); cue('build', j.hit, 'mod', { n: i + 1, id: j.id }) }
}
