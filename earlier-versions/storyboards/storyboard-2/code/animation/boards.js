// The second storyboard of the film: the whole film, said once; each hand draws it its own way.
// A sheet is 1920 wide. k is the height of a head. Violet is the phone, and any line while it is being moved.
import { pose, mirror, POSE } from './engine/poses.js'
import { TAU, RAD, lerp, clamp, hash2, noise1, rng, spline, polar, mix2, add, sub, mul, dir, dist, ang, circle, cut, pointAt, len, resample } from './engine/k.js'
import { joints } from './engine/rig.js'
import { frame, soften, tube } from './engine/body.js'
import { VIOLET as V, closed, fat } from './engine/styles.js'
import { phone, hose, bigHand, pinchHand, wallPath, bump, spike, shake, sum, coil, rings, ticks, echoes } from './engine/props.js'

// puts a pose on a floor: the lowest bone of this body, in this hand's proportions, comes to lie on it
const on = (st, name, at, more = {}) => { const po = pose(name, at, more); if (at.floor != null) { const J = joints({ ...po, x: 0, y: 0 }, po.prop ?? st.prop); let m = -1e9; for (const j of ['toeN', 'toeF', 'anN', 'anF', 'haN', 'haF', 'knN', 'knF', 'elN', 'elF', 'pel', 'chest', 'hc']) if (J[j]) m = Math.max(m, J[j][1]); po.y = at.floor - m - (st.pad ?? .15) * po.k } return po }
// a pose whose head comes to lie at a given place, whatever the hand's proportions
const headAt = (st, name, at, more = {}) => { const po = pose(name, { x: 0, y: 0, k: at.k }, more), J = joints(po, st.prop); po.x = at.x - J.hc[0]; po.y = at.y - J.hc[1]; return po }
const J_ = (st, po) => joints(po, po.prop ?? st.prop)
// squash and stretch: the trunk s times as long and as much wider as it takes to stay the same body
const sq = (st, s, more = {}) => ({ len: { tl: st.prop.tl * s, tu: st.prop.tu * s, ...more }, pf: { tf: fat(st.pf.tf, (1 / Math.sqrt(s) - 1) * .55), ...(st.pf.tb ? { tb: fat(st.pf.tb, (1 / Math.sqrt(s) - 1) * .5) } : {}) } })
// legs as long as he has wanted them since "me too"
const LONG = { th: 5.2, sh: 5.1 }
const vln = (s, st, P, o = {}) => st.ln(s, P, { c: V, ...o })
// the wall, as each hand makes one
const wall = (s, st, P, o = {}) => st.wall ? st.wall(s, P, o) : st.ln(s, P, o)
// the phone in a hand: at the end of an arm, standing along it
const held = (s, st, J, S = 'N', o = {}) => phone(s, st, { x: J['ha' + S][0], y: J['ha' + S][1], a: J['hdir' + S] + (o.turn ?? 0), h: J.k * (o.size ?? 1.05), sd: 41, ...o })
// seen from straight above, lying on the belly on both forearms, face turned up to us. a: where the head points
function fromAbove(s, st, { x, y, k, a = 0, sd = 1 }) {
  const F = frame([x, y], a, k), T = tube([F(-1.5, 0), F(1.2, 0)], [[0, .5 * k], [.5, .62 * k], [1, .52 * k]], [[0, .5 * k], [.5, .62 * k], [1, .52 * k]], { capA: 1, capB: 1 })
  st.hide(s, T.poly); st.ln(s, closed(T.poly), { sd })
  hose(s, st, [F(-1.3, -.28), F(-2.3, -.5), F(-2.5, -.9)], .28 * k, { from: T.poly, sd: sd + 2, digits: 3 }); hose(s, st, [F(-1.3, .28), F(-2.4, .44), F(-2.2, .95)], .28 * k, { from: T.poly, sd: sd + 4, digits: 3 })
  hose(s, st, [F(.8, -.5), F(.9, -1.5), F(1.9, -1.2)], .22 * k, { from: T.poly, sd: sd + 6, digits: 2 }); hose(s, st, [F(.8, .5), F(1.0, 1.45), F(2.0, 1.05)], .22 * k, { from: T.poly, sd: sd + 8, digits: 2 })
  const h = circle(...F(1.5, 0), .52 * k, .46 * k, 24, 0, a); st.hide(s, h, 1); st.ln(s, closed(h), { sd: sd + 10 }); for (const v of [-.17, .17]) st.dot(s, ...F(1.56, v), Math.max(1.8, .05 * k))
}

// ---- his world: one line that never lifts. Everything in it is tall. Given in its own units (ground 0, up is plus); a third number 1 is a corner
const SKY = [[-60, 0], [100, 0], [140, 0, 1], [143, 5000, 1], [226, 5000, 1], [229, 0, 1], [300, 0],
  [330, 0, 1], [336, 290], [352, 372], [420, 392], [500, 380], [560, 470], [600, 700], [616, 830], [612, 872], [640, 902], [688, 890], [702, 868], [664, 852], [640, 846], [628, 700], [602, 500], [582, 380], [583, 200], [587, 0, 1], [557, 0, 1], [553, 220], [546, 328], [470, 318], [400, 326], [373, 200], [367, 0, 1], [690, 0],
  [760, 0], [800, 0, 1], [800, 150, 1], [850, 150, 1], [850, 0, 1], [922, 0, 1], [919, 600, 1], [896, 636, 1], [896, 716, 1], [868, 716, 1], [868, 684, 1], [842, 728, 1], [763, 600, 1], [760, 0, 1], [1000, 0],
  [1040, 0, 1], [1043, 420], [1000, 470], [958, 560], [990, 664], [1062, 704], [1132, 652], [1152, 560], [1112, 470], [1067, 420], [1065, 0, 1], [1160, 0],
  [1200, 0, 1], [1203, 640], [1152, 716], [1140, 812], [1200, 884], [1272, 836], [1272, 730], [1225, 640], [1223, 0, 1], [1320, 0],
  [1420, 0], [1570, 44], [1650, 200], [1570, 344], [1424, 320], [1384, 180], [1474, 40], [1610, 0], [1700, 0, 1]]
const WET = [[1700, 0, 1], [1790, 330, 1], [1850, 150, 1], [1960, 430, 1], [2040, 120, 1], [2120, 260, 1], [2200, 0, 1], [2260, 0, 1], [2330, 150], [2400, 0, 1], [2460, 110], [2520, 0, 1], [2570, 70], [2620, 0, 1], [2660, 36], [2700, 0, 1], [2760, 0]]
// x: where its left end is on the sheet; base: its ground; sc: its size. wet: the part he has only just laid, in violet. Returns where it ends
function skyline(s, st, { x, base, sc = 1, wet = 1, sd = 1, flower = 1, from = 0, to = 1e9 }) {
  const M = P => P.filter(p => p[0] >= from && p[0] <= to).map(p => [x + p[0] * sc, base - p[1] * sc, p[2]])
  if (flower && from <= 60) { const fx = x + 30 * sc, S = spline([[fx, base], [fx - 6 * sc, base - 700 * sc], [fx + 8 * sc, base - 1800 * sc], [fx, base - 5000 * sc]]); st.ln(s, S, { sd: sd + 5 }); for (const [i, h] of [260, 470, 760].entries()) { const a = [fx - 2 * sc, base - h * sc], L = 46 * sc * (i % 2 ? 1 : -1); st.ln(s, spline([a, [a[0] + L * .8, a[1] - 34 * sc], [a[0] + L * 1.1, a[1] - 8 * sc], a]), { sd: sd + 7 + i, drift: .4 }) } }
  const A = M(SKY); if (A.length > 2) st.ln(s, spline(A, false, 8), { sd, per: 300, keep: 1 })
  if (wet) { const B = M(WET); if (B.length > 2) st.ln(s, spline(B, false, 8), { sd: sd + 3, c: wet === 2 ? undefined : V, per: 300, keep: 1 }) }
  return [x + 2760 * sc, base]
}
// draws something smaller, larger or turned round somewhere else on the sheet; the line keeps its width
function inset(s, { x = 0, y = 0, z = 1, flip = 0, clip = null }, fn) {
  const C = [s.pap, s.m, s.cel], u = s.u; for (const c of C) { c.save(); if (clip) { c.beginPath(); c.rect(...clip); c.clip() } c.translate(x, y); c.scale(flip ? -z : z, z) } s.u = (u ?? 1) / z
  try { fn() } finally { for (const c of C) c.restore(); s.u = u }
}
// flat against the glass, seen from the other side: everything that touches leaves a ring
function splatFront(s, st, { x, y, k, sd = 1 }) {
  const T = tube([[x, y - 1.25 * k], [x + 6, y + 1.3 * k]], .82 * k, .82 * k, { capA: 1, capB: 1 }), sh = d => [x + d * .74 * k, y - 1.0 * k], hip = d => [x + d * .5 * k, y + 1.5 * k]
  for (const d of [-1, 1]) hose(s, st, [hip(d), [x + d * 2.6 * k, y + 2.5 * k], [x + d * 2.15 * k, y + 7 * k]], .3 * k, { sd: sd + 30 + d, capB: 0 })
  st.hide(s, T.poly); st.ln(s, closed(T.poly), { sd }); st.ln(s, circle(x + 4, y + .2 * k, .44 * k, .62 * k, 30), { sd: sd + 3, drift: .5 })
  for (const d of [-1, 1]) { const w = [x + d * 2.25 * k, y - 2.15 * k], H = bigHand(s, st, { x: w[0], y: w[1], a: -90 - d * 8, size: 1.0 * k, f: -d, fan: 1.7, thumb: 70, sd: sd + 40 + d * 3, arm: [[x + d * 2.1 * k, y - .7 * k], sh(d)], armW: [.24 * k, .24 * k] }), c = H.pt(.52, 0); st.ln(s, circle(c[0], c[1], .3 * k, .26 * k, 20), { sd: sd + 50 + d, drift: .4, once: 1 }) }
  st.hide(s, T.poly); st.ln(s, closed(T.poly), { sd }); st.ln(s, circle(x + 4, y + .2 * k, .44 * k, .62 * k, 30), { sd: sd + 3, drift: .5 })
  const h = circle(x, y - 2.0 * k, .86 * k, .64 * k, 36); st.hide(s, h, 1); st.ln(s, closed(h), { sd: sd + 10 })
  for (const d of [-1, 1]) st.dot(s, x + d * .4 * k, y - 2.2 * k, .06 * k); st.ln(s, circle(x, y - 1.92 * k, .17 * k, .12 * k, 16), { sd: sd + 12, drift: .3 }); st.ln(s, circle(x + 2, y - 1.62 * k, .3 * k, .07 * k, 16), { sd: sd + 14, drift: .3 })
}

// the other one's first thing: he does not make loops, he winds it up
const spiralP = (c, r, turns = 3, a0 = 0, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return polar(c, a0 + t * turns * 360, r * (.06 + .94 * t)) })
function spiralFlower(s, st, { x, y, h = 200, r = 60, sd = 1, c, puff = 1, turns = 3, flat = 1 }) {
  const top = [x + 8, y - h], S = spline([[x, y], [x + r * .5, y - h * .28], [x - r * .45, y - h * .56], [x + r * .2, y - h * .82], top]); st.ln(s, S, { sd, c })
  const P = spiralP(top, r * puff, turns, 80).map(p => [p[0], top[1] + (p[1] - top[1]) * flat]); st.hide(s, circle(top[0], top[1], r * puff * .98, r * puff * .98 * flat, 30)); st.ln(s, P, { sd: sd + 3, c, per: 400 }); st.ln(s, closed(circle(top[0], top[1], r * puff, r * puff * flat, 40)), { sd: sd + 5, c }); return top
}
// what he has made out of it by now: rings round everything, each thing lying on the one before like scales
function loud(s, st, { c, r1 = 1400, gap = 26, sd = 1, wobble = .16, r0 = 40, col }) { rings(s, st, c, r0, r1, gap, { sd, wobble, lobes: 3, col }) }
function scale(s, st, c, R, { gap = 20, sd = 1, rays = 0, wobble = .05, col } = {}) { st.hide(s, circle(c[0], c[1], R + gap * .5, R + gap * .5, 40)); rings(s, st, c, gap * .6, R, gap, { sd, wobble, col }); if (rays) ticks(s, st, c, R + gap, R + gap * 2.6, rays, { sd: sd + 50, col, jit: .1 }) }
// the two words as they are said: his goes up, the other's is said again and again
const tallWord = (s, st, x, y, size, tall = 2.4, sd = 5) => st.word(s, 'taller', x, y, size, { sd, tall })
const loudWord = (s, st, x, y, size, n = 2, sd = 7) => { for (let j = n; j >= 0; j--) st.word(s, 'louder', x - j * size * .16, y - j * size * .2, size * (1 + j * .09), { sd: sd + j, w: j ? .7 : 1 }) }
// the other one: the first picture of the film, turned round
const other = (st, at, more = {}) => { const po = mirror(on(st, at.pose ?? 'back', { x: 0, floor: at.floor, k: at.k, sd: at.sd ?? 53 }, more)); po.x = at.x; return po }
const flip = (st, name, at, more = {}) => { const po = mirror(on(st, name, { x: 0, floor: at.floor, k: at.k, sd: at.sd ?? 57 }, more)); po.x = at.x; if (at.y != null) po.y = at.y; return po }
// everything to the right of the wall, and nothing to the left of it
const right = (s, wx, fn, W = 1920, H = 1080) => s.clip([[wx + 3, -100], [W + 100, -100], [W + 100, H + 100], [wx + 3, H + 100]], fn)

export const BOARDS = [
  // ------------------------------------------------------------------------------------------ I · one thing
  { id: 'white', act: 1, len: 4, see: 'Nothing. And him.', how: 'A sheet with nothing on it but somebody on his back, low and to the left, one foot on the other knee. The foot wags. Five seconds of that; the foot is the beat.',
    draw(s, st) { st.figure(s, on(st, 'back', { x: 430, floor: 990, k: 24, sd: 3 })) } },
  { id: 'bored', act: 1, len: 3, see: 'Not sad. Just nothing to do.', how: 'Close, along the floor. He rolls onto his belly, chin in his hand, calves in the air. Two thirds of the picture are his; the last third is empty, and that is where he looks.',
    draw(s, st) { st.figure(s, on(st, 'belly', { x: 500, floor: 944, k: 104, sd: 5 })) } },
  { id: 'whistle', act: 1, len: 2, see: 'Something is coming.', how: 'Anticipation. He is at the very bottom, it is at the very top, straight above his head, and nothing is between them. He hears it before he sees it and tips his head back.',
    draw(s, st) { const r = st.figure(s, on(st, 'lookup', { x: 560, floor: 1034, k: 50, sd: 7 }, { gaze: [.14, 0] })), x = r.J.hc[0] + 34; phone(s, st, { x, y: 64, a: -66, h: 34, sd: 3 }); for (let i = 0; i < 3; i++) st.ln(s, [[x - 16 + i * 14, 22 - (i % 2) * 8], [x - 18 + i * 14, -26]], { sd: 20 + i, drift: .2, once: 1 }) } },
  { id: 'above', act: 1, len: 1, see: 'From where it is.', how: 'One second, from above the phone. It fills a third of the picture and he is a speck under it with two dots that look straight up at us. The only colour in the film is this thing.',
    draw(s, st) { fromAbove(s, st, { x: 1230, y: 770, k: 34, a: -28, sd: 5 }); for (let i = 0; i < 4; i++) st.ln(s, [[250 + i * 120, 20 + i * 14], [150 + i * 120, -150 + i * 14]], { sd: 30 + i, drift: .3, once: 1 }); phone(s, st, { x: 600, y: 400, a: -68, h: 620, sd: 9 }) } },
  { id: 'bonk', act: 1, len: 1, see: 'Bonk.', how: 'Squash and stretch on two pictures. The head is a pancake between the phone and the floor; the rest of him goes stiff as a board and stands in the air behind it, twice as long as he was. Both eyes leave the head. The phone bends too.',
    draw(s, st) { const k = 100, po = on(st, 'squash', { x: 720, floor: 968, k, sd: 9 }, { sp: [38, 33], nk: 14, hd: 0, aN: [9, 3, 0], aF: [17, 5, 0], lN: [-151, -147, -150], lF: [-137, -143, -138], order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'], ...sq(st, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: 'none' }), r = st.figure(s, po), h = r.J.hc
      phone(s, st, { x: h[0] + 4, y: h[1] - k * .47, a: -4, h: k * 1.6, w: k * .52, bend: .075, sd: 5 }); ticks(s, st, [h[0] + 8, h[1] - k * .6], k * .62, k * 1.02, 7, { a0: -160, a1: -20, sd: 31 })
      for (const [i, [u, v]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const e = [h[0] + u * k, h[1] + v * k]; st.dot(s, e[0], e[1], k * .06); st.ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) } } },
  { id: 'palm', act: 1, len: 2, see: 'What is it?', how: 'He is small and far back, his arm comes forward through the whole picture and ends in a hand ten times the size of his head. On it: the thing. He has never looked at anything this hard.',
    draw(s, st) { const k = 40, po = on(st, 'sitlook', { x: 300, floor: 700, k, sd: 11 }, { aN: null, gaze: [-.06, .06] }), r = st.figure(s, po), sh = r.J.shN, size = 330
      const H = bigHand(s, st, { x: 1090, y: 900, a: -52, size, sd: 21, fan: 1.15, thumb: 64, arm: [[760, 1010], [470, 880], [sh[0] + 6, sh[1] + 6]], armW: [size * .3, k * .2] }); const c = H.pt(.56, -.03); phone(s, st, { x: c[0], y: c[1], a: -64, h: 390, sd: 5 }) } },
  { id: 'thread', act: 1, len: 2, see: 'A line comes out of it.', how: 'Seen through his own eyes: both hands come up from the bottom of the picture. One carries it, the other pinches its top edge and pulls. A violet line comes out, and it keeps coming.',
    draw(s, st) { const L = bigHand(s, st, { x: 590, y: 880, a: -70, size: 300, sd: 3, fan: 1.1, thumb: 62, arm: [[470, 1300]], armW: [96, 120] }), c = L.pt(.56, 0), p = phone(s, st, { x: c[0], y: c[1], a: -76, h: 380, sd: 5 }), to = [1170, 250]
      vln(s, st, spline([p.top, mix2(p.top, to, .4).map((v, i) => v + (i ? -34 : 20)), to, [to[0] + 60, to[1] - 54], [to[0] + 130, to[1] - 40]]), { sd: 9 }); pinchHand(s, st, { x: 1500, y: 640, a: -148, f: -1, size: 280, to, sd: 13, arm: [[1760, 1300]], armW: [90, 116] }) } },
  { id: 'bend', act: 1, len: 3, see: 'He bends it into the first thing.', how: 'Like wire. The end goes into the floor and stands; he makes the loops one at a time, tongue out. Everything he is still working on is violet, and it is all one line: phone, hands, loop, stem.',
    draw(s, st) { const k = 112, po = on(st, 'sitlook', { x: 400, floor: 960, k, sd: 13 }, { mouth: 'tongue', gaze: [.02, .05], aN: [-12, -40, -30], aF: [10, -22, -14] }), J = J_(st, po), top = [J.haN[0] + k * 1.45, J.haN[1] + k * .2], base = [top[0] + 10, 960], ph = { x: J.anN[0] + k * 2.6, y: 960 - k * .3, a: -6, h: k * .95, sd: 5 }, R = k * 1.05
      vln(s, st, spline([base, [base[0] - 12, lerp(base[1], top[1], .5)], top]), { sd: 3 })
      for (let i = 0; i < 4; i++) { const a = -128 + i * 52, m = polar(top, a, R * (.9 + .12 * (i % 2))), w = R * .24; vln(s, st, spline([top, add(mix2(top, m, .55), mul(dir(a + 90), w)), m, add(mix2(top, m, .55), mul(dir(a - 90), w)), top], false, 6), { sd: 20 + i }) }
      const p = phone(s, st, ph)
      vln(s, st, spline([top, [top[0] - k * .5, top[1] - k * .62], [J.haN[0] + k * .3, J.haN[1] - k * .3], J.haN, [mix2(J.haN, J.haF, .5)[0] + k * .5, mix2(J.haN, J.haF, .5)[1]], J.haF, [J.haF[0] + k * .5, J.haF[1] + k * 1.2], [lerp(J.haF[0], ph.x, .6), 960 - k * .5], [ph.x - k * .2, 960 - k * 1.3], p.top]), { sd: 31 })
      st.figure(s, po) } },
  { id: 'flower', act: 1, len: 3, see: 'It looks back.', how: 'He snaps the line and it dries black. As near as he can get: chin on both fists, eyes level with it. It turns its head to him. Hold. Everything to the right of the flower stays empty.',
    draw(s, st) { const k = 150, po = on(st, 'nose', { x: 180, floor: 938, k, sd: 11 }), J = J_(st, po); phone(s, st, { x: J.elF[0] + k * .95, y: 938 - k * .2, a: -4, h: k * .9, sd: 5 }); st.figure(s, po); st.flower(s, { x: J.hc[0] + 2.75 * k, y: 938, h: 938 - J.hc[1] - 10, r: 56, lean: -14, sd: 6, head: 12 }) } },
  { id: 'duck', act: 1, len: 1, see: 'taller', how: 'He says it into the phone. Anticipation, six pictures: the flower ducks. The stem goes down into a spring, the head is pressed flat on top of it, and it shakes. He leans right over it to see.',
    draw(s, st) { const k = 124, po = on(st, 'talk', { x: 150, floor: 950, k, sd: 13 }, { say: 1, nk: -30, hd: -52 }), r = st.figure(s, po), J = r.J, x = J.hc[0] + k * 1.7, top = [x + 6, 950 - k * 1.0]
      held(s, st, J, 'N', { size: .95 }); st.word(s, 'taller', J.hc[0] - k * .2, J.hc[1] - k * 1.55, 34, { sd: 5 })
      st.flower(s, { stem: coil([x, 950], top, 5, k * .2), r: k * .56, sd: 8, leaves: 0, flat: .42, head: 12, c: V }); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) st.ln(s, [[top[0] + d * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + d * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + d, drift: .2, once: 1 }) } },
  { id: 'taller', act: 1, len: 2, see: 'And then it goes.', how: 'Straight up and out of the picture, and the tall letters of the word go with it. It takes him under the chin: shoulders on the floor, everything else in the air, the phone out of his hand.',
    draw(s, st) { st.figure(s, on(st, 'bowled', { x: 560, floor: 986, k: 54, sd: 13 }, { mouth: 'O', len: { ua: 1.9, fa: 1.8, th: 2.1, sh: 2.1 } })); st.word(s, 'taller', 800, 700, 40, { sd: 5, tall: 3.3 }); phone(s, st, { x: 470, y: 330, a: -128, h: 62, sd: 3 }); ticks(s, st, [470, 330], 50, 74, 3, { a0: 60, a1: 120, sd: 51 })
      st.flower(s, { stem: spline([[1190, 986], [1184, 700], [1196, 380], [1190, -80]]), r: 24, sd: 8, leaves: 2, c: V }); for (let i = 0; i < 5; i++) { const x = 1190 + (i % 2 ? 1 : -1) * (40 + 18 * (i % 3)), y = 120 + i * 150; st.ln(s, [[x, y], [x + 2, y + 70 + 20 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) } } },
  { id: 'howtall', act: 1, len: 2, W: 1920, H: 3240, tall: 1, see: 'How tall?', how: 'The camera goes up the stem: white, white, white, and the head of the flower very small at the top. He sits at its foot with his head tipped all the way back, the phone in his lap.',
    draw(s, st) { const po = on(st, 'sit', { x: 800, floor: 3146, k: 36, sd: 15 }), r = st.figure(s, po); phone(s, st, { x: r.J.knN[0] - 8, y: r.J.knN[1] - 22, a: -30, h: 40, sd: 3 }); st.flower(s, { stem: spline([[1030, 3146], [1022, 2400], [1040, 1500], [1028, 800], [1036, 420]]), r: 30, sd: 9, leaves: 2 }) } },
  // ------------------------------------------------------------------------------------------ II · all of it
  { id: 'metoo', act: 2, len: 1, see: 'me too', how: 'He looks up the stem, then at his own feet. Anticipation: he goes down into a ball, knees to his chin, and says it into the phone.',
    draw(s, st) { st.flower(s, { stem: spline([[1100, 1012], [1094, 600], [1104, 200], [1100, -80]]), r: 24, sd: 10, leaves: 2 }); const k = 70, po = on(st, 'crouch', { x: 700, floor: 1012, k, sd: 17 }, { ...sq(st, .74, { ua: 1.1, fa: 1.0 }), sp: [-70, -34], nk: -58, hd: -104, aN: [-14, -96, -84], say: 1, gaze: [.12, 0] }), r = st.figure(s, po); held(s, st, r.J, 'N', { size: .9 }); st.word(s, 'me too', r.J.hc[0] + k * 1.0, r.J.hc[1] - k * 1.5, 30, { sd: 7 }) } },
  { id: 'legs', act: 2, len: 2, see: 'And his legs go.', how: 'From the floor. Five lines leave the picture at the top: a stem and two legs. His feet stay where they were; the rest of him is somewhere above us now.',
    draw(s, st) { st.flower(s, { stem: spline([[1100, 1012], [1094, 600], [1104, 200], [1100, -80]]), r: 24, sd: 10, leaves: 2 }); const L = (1012 - 70) / 50 / 2; st.figure(s, on(st, 'stand', { x: 740, floor: 1012, k: 50, sd: 17 }, { len: { th: L, sh: L }, lN: [87, 91, 0], lF: [93.5, 90, 0], cl: V }))
      for (let i = 0; i < 4; i++) { const x = 740 + (i % 2 ? 1 : -1) * (74 + 22 * (i % 3)), y = 150 + i * 170; st.ln(s, [[x, y], [x + 2, y + 80 + 20 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) } } },
  { id: 'upthere', act: 2, len: 2, see: 'Up there is far more room.', how: 'High up, beside the head of the flower. He looks out over all that white, flicks the phone like a fishing rod, and the line flies out across the whole sheet.',
    draw(s, st) { const k = 190, po = headAt(st, 'hold', { x: 560, y: 520, k }, { sd: 19, sp: [-90, -88], nk: -86, hd: -80, aN: [-34, -46, -50], aF: [88, 96, 90], hand: { N: 'none' }, order: ['aF', 'T', 'neck', 'head', 'aN'] }); st.flower(s, { stem: spline([[985, 1160], [992, 900], [980, 690]]), r: 66, sd: 11, leaves: 0, head: 20 })
      const r = st.figure(s, po), p = held(s, st, r.J, 'N', { size: .8 }); vln(s, st, spline([p.top, [p.top[0] + 110, p.top[1] - 170], [1330, 70], [1640, 250], [1790, 610], [1960, 760]]), { sd: 9 }) } },
  { id: 'run', act: 2, len: 6, W: 3840, H: 1080, wide: 1, see: 'All of it, in one line.', how: 'A pan as long as two pictures. He runs on his new legs and the line pours out of the phone behind him and stays where he has been: where he hopped there are bumps, where he went head over heels there is a loop. Then he calls taller over his shoulder, and from the far end it all goes up: a tower, an animal with a neck, a house, trees. One line; the pen never lifts.',
    draw(s, st) { const base = 930, e = skyline(s, st, { x: 40, base, sd: 3 }), k = 40, po = on(st, 'run', { x: 3090, floor: base - 26, k, sd: 21 }, { len: LONG, gaze: [0, -.42], mouth: 'o' }), r = st.figure(s, po), p = held(s, st, r.J, 'N', { size: 1.0, turn: 180 })
      vln(s, st, spline([e, [e[0] + 70, base - 4], [e[0] + 150, base - 60], [p.top[0] - 60, p.top[1] + 90], p.top]), { sd: 11 }); st.word(s, 'taller', r.J.hc[0] - 420, r.J.hc[1] - 150, 30, { sd: 5, tall: 2.4 })
      for (const [x, y] of [[1790, 330], [1960, 430], [2120, 260], [2330, 150]]) for (const d of [-1, 1]) st.ln(s, [[40 + x + d * 16, base - y - 34], [40 + x + d * 20, base - y - 76]], { sd: 40 + x + d, drift: .2, once: 1 }) } },
  { id: 'wall1', act: 2, len: 1, see: 'We see it. He does not.', how: 'Anticipation. He is still looking back at what he made, one leg already out for the next stride. On the right, from the top of the picture to the bottom: a line.',
    draw(s, st) { const base = 930; skyline(s, st, { x: -2060, base, sd: 3, flower: 0 }); const k = 40, po = on(st, 'run', { x: 1090, floor: base - 22, k, sd: 21 }, { len: LONG, gaze: [0, -.42], mouth: 'o' }), r = st.figure(s, po), p = held(s, st, r.J, 'N', { size: 1.0, turn: 180 })
      vln(s, st, spline([[700, base], [770, base - 4], [840, base - 60], [p.top[0] - 60, p.top[1] + 90], p.top]), { sd: 11 }); wall(s, st, wallPath(1080, 1600), { sd: 30 }) } },
  { id: 'splat', act: 2, len: 1, see: 'Splat.', how: 'One picture. His front has stopped and the rest of him has not caught up: the head is a sliver against the wall, and he sticks out of it stiff as a board, as he did when the phone hit him. The wall gives like rubber and rings up and down. The line he was trailing runs into the back of him and bunches up. The phone is out of his hand.',
    draw(s, st) { const base = 930, wx = 1330, yc = 470, k = 46, W = wallPath(1080, wx, sum(bump(yc, 90, 210), shake(yc, 22, 150, 330))); st.ln(s, W, { sd: 30 })
      const A = [150, base], B = [690, yc + 40], Z = [[-20, base], A]; for (let i = 1; i <= 26; i++) { const t = (i / 26) ** .62, p = mix2(A, B, t), a = 16 + 34 * t; Z.push([p[0] + (i % 2 ? -a * .5 : a * .5), p[1] + (i % 2 ? a : -a), 1]) } Z.push([B[0] + 30, B[1] - 10]); vln(s, st, Z, { sd: 11 })
      const po = pose('stand', { x: wx - k * 2.55, y: yc + 6, k, sd: 21 }, { sp: [1, -1], nk: 0, hd: 0, aN: [-78, -90, -90], aF: [80, 90, 90], lN: [178, 181, 186], lF: [184, 180, 174], ...sq(st, .62, { ...LONG, head: .5, headW: 1.5, ua: 1.2, fa: 1.2 }), eyes: 'none', order: ['aF', 'lF', 'T', 'lN', 'neck', 'head', 'aN'] }), r = st.figure(s, po), h = r.J.hc, f = r.J.toeN
      for (const [i, [u, v]] of [[-1.5, -1.9], [-2.1, -1.6]].entries()) { const e = [h[0] + u * k, h[1] + v * k]; st.dot(s, e[0], e[1], k * .075); st.ln(s, [[e[0] + k * .16, e[1] + k * .24], [e[0] + k * .3, e[1] + k * .48]], { sd: 70 + i, drift: .2, once: 1 }) }
      for (const d of [-1, 1]) for (let i = 0; i < 2; i++) st.ln(s, spline([[f[0] - 30 - i * 26, f[1] + d * (44 + i * 22) - 20], [f[0] + 6 - i * 26, f[1] + d * (62 + i * 24)], [f[0] + 50 - i * 26, f[1] + d * (50 + i * 22) + 10]]), { sd: 80 + i + d, drift: .2, once: 1 })
      ticks(s, st, [wx + 56, yc], 70, 124, 5, { a0: -50, a1: 50, sd: 31 }); phone(s, st, { x: 960, y: 170, a: -148, h: 60, sd: 3 }); ticks(s, st, [960, 170], 48, 72, 3, { a0: -10, a1: 60, sd: 51 }) } },
  { id: 'pane', act: 2, len: 2, see: 'From the other side.', how: 'The same moment, seen through the wall as if it were glass. Hold it. Everything that touches leaves a ring: both palms, the nose, the belly. Then he slides down slowly, and we hear it.',
    draw(s, st) { splatFront(s, st, { x: 900, y: 560, k: 118, sd: 5 }) } },
  { id: 'poke', act: 2, len: 2, see: 'It is soft.', how: 'Through his eyes again. One finger. The line gives where he presses, goes round the fingertip, and shivers all the way up and down. It does not end in either direction.',
    draw(s, st) { const wx = 1240, H = { x: 420, y: 560, a: 6, f: -1, size: 330, sd: 5, point: 1, thumb: null, arm: [[-200, 640]], armW: [104, 130] }, F = frame([H.x, H.y], H.a, H.size), b = F(.86, -.36), tip = polar(b, H.a - 14, 1.3 * H.size)
      wall(s, st, wallPath(1080, wx, sum(bump(tip[1] + 4, tip[0] - wx + 52, 74), shake(tip[1], 10, 100, 300))), { sd: 30 }); bigHand(s, st, H); for (const d of [-1, 1]) st.ln(s, [[tip[0] + 96, tip[1] + d * 70], [tip[0] + 130, tip[1] + d * 96]], { sd: 60 + d, drift: .2, once: 1 }) } },
  // ------------------------------------------------------------------------------------------ III · the other side
  { id: 'reveal', act: 3, len: 4, see: 'On the other side.', how: 'We pull back until the wall is a line down the middle. On the left, everything he made. On the right, nothing, and somebody exactly like him on his back with one foot on the other knee. The foot wags. Hold it long enough to take in.',
    draw(s, st) { const base = 990, wx = 980; skyline(s, st, { x: wx - 2760 * .4 - 30, base, sc: .4, wet: 2, sd: 3 }); wall(s, st, wallPath(1080, wx), { sd: 30 })
      const po = on(st, 'lean', { x: wx - 76, floor: base, k: 22, sd: 21 }, { len: LONG }); st.figure(s, po); phone(s, st, { x: wx - 210, y: base - 8, a: -6, h: 25, sd: 5 }); st.figure(s, other(st, { x: 1500, floor: base, k: 24 })) } },
  { id: 'mine', act: 3, len: 3, see: 'He looks at him. Then at what he is holding.', how: 'Close on him, the wall between us and the other one. He waves; nothing. He knocks; nothing. Then he looks down at the phone and holds it to his chest with both arms. This is the one moment he hesitates.',
    draw(s, st) { const wx = 1090, k = 120; skyline(s, st, { x: -700, base: 1560, sc: 1.2, wet: 0, sd: 3, flower: 0, from: 300, to: 1010 }); wall(s, st, wallPath(1080, wx), { sd: 30 })
      const po = pose('hug', { x: 690, y: 900, k, sd: 21 }, { len: { ...LONG, fa: .9 }, nk: -84, hd: -72, aN: [80, -68, -150], aF: [90, -60, -140], gaze: [-.1, .1], order: ['lF', 'T', 'neck', 'head', 'lN'] }), r = st.figure(s, po), J = r.J
      phone(s, st, { x: J.shN[0] + k * .42, y: J.shN[1] + k * .62, a: -80, h: k * 1.0, sd: 5 }); st.figure(s, { ...po, order: ['aF', 'aN'], eyes: 'none' }); st.figure(s, other(st, { x: 1650, floor: 950, k: 22 })) } },
  { id: 'windup', act: 3, len: 1, see: 'He takes a run at it.', how: 'Anticipation. Far back, and those long legs are good for something: he winds them up like two springs and sits on them, the phone held out in front with both hands like a ram. The whole width of the picture is the run-up.',
    draw(s, st) { const base = 990, wx = 1520, k = 40; wall(s, st, wallPath(1080, wx), { sd: 30 }); const po = pose('ready', { x: 300, y: base - k * 5.2, k, sd: 21 }, { lN: null, lF: null, sp: [-34, -22], nk: -40, hd: -30, aN: [22, 8, 0], aF: [32, 14, 0], gaze: [0, .06], ...sq(st, .8) }), J = J_(st, po)
      for (const [i, d] of [[0, 26], [1, -30]]) { const a = [J.pel[0] + d * .5 - 8, J.pel[1] + k * .2], b = [J.pel[0] + d - 20, base - k * .32], Z = [a]; for (let j = 1; j <= 6; j++) Z.push([lerp(a[0], b[0], j / 7) + (j % 2 ? 1 : -1) * k * 1.5, lerp(a[1], b[1], j / 7)]); Z.push(b, [b[0] + k * 1.1, b[1] + k * .06]); hose(s, st, Z, k * .25, { sd: 80 + i * 7, bend: .75, digits: 3 }) }
      const r = st.figure(s, po); held(s, st, r.J, 'N', { size: 1.1 }); for (let i = 0; i < 3; i++) st.ln(s, [[40 + i * 12, base - 260 - i * 60], [150 - i * 20, base - 260 - i * 60]], { sd: 60 + i, drift: .3, once: 1 }); st.figure(s, other(st, { x: 1740, floor: base, k: 22 })) } },
  { id: 'push', act: 3, len: 2, see: 'He pushes it through.', how: 'Stretch. The wall goes with him like a rubber sheet, all the way across the other side, thinner and thinner; his arms are as long as the tent they are in. Under its point lies the other one and has no idea.',
    draw(s, st) { const base = 990, wx = 760, yc = 520, k = 34, tipx = 1600; st.figure(s, other(st, { x: 1560, floor: base, k: 22 }))
      const po = pose('ram', { x: 430, y: yc + 26, k, sd: 21 }, { len: { ...LONG, ua: 15.5, fa: 15 }, aN: [-1.4, -.6, 0], aF: [.2, .5, 0], pf: { arm: [[0, .21], [.5, .13], [1, .2]] }, gaze: [.05, .02], mouth: 'o' }), r = st.figure(s, po)
      wall(s, st, wallPath(1080, wx, spike(yc, tipx - wx, 500, 3.2)), { sd: 30 }); phone(s, st, { x: tipx - 30, y: yc, a: 0, h: 62, sd: 5 }); for (const d of [-1, 1]) st.ln(s, [[tipx + 20, yc + d * 18], [tipx + 64, yc + d * 34]], { sd: 60 + d, drift: .2, once: 1 }) } },
  { id: 'voim', act: 3, len: 1, see: 'And it is through.', how: 'The wall snaps back and rings like a string. It throws him over backwards. The phone is on the other side, in the air, turning, on its way down.',
    draw(s, st) { const base = 990, wx = 760, yc = 520; wall(s, st, wallPath(1080, wx, sum(shake(yc, 74, 250, 520), bump(yc, -70, 120))), { sd: 30 }); for (const d of [-26, 30]) wall(s, st, wallPath(1080, wx + d, sum(shake(yc + d * 3, 40, 250, 300), bump(yc, -40, 120)), { y0: yc - 330, y1: yc + 330 }), { sd: 33 + d, once: 1 })
      st.figure(s, on(st, 'bowled', { x: 330, floor: base, k: 34, sd: 13 }, { len: { ...LONG, ua: 1.9, fa: 1.8 }, mouth: 'O' })); ticks(s, st, [wx + 70, yc], 30, 70, 6, { a0: -70, a1: 70, sd: 31 })
      const arc = spline([[wx + 120, yc - 30], [1100, 250], [1380, 300], [1500, 520]]); for (let i = 0; i < 6; i++) st.ln(s, cut(arc, .04 + i * .1, .09 + i * .1), { sd: 70 + i, once: 1 }); phone(s, st, { x: 1420, y: 330, a: -34, h: 56, sd: 5 }); st.figure(s, other(st, { x: 1560, floor: base, k: 22 })) } },
  { id: 'bonk2', act: 3, len: 1, see: 'Bonk.', how: 'The same two pictures as before, for somebody else. He was on his back, so it lands on his face, and both arms and both legs go straight up. At the wall, small, the first one watches with his nose flat on it.',
    draw(s, st) { const base = 968, k = 100, po = flip(st, 'squash', { x: 1180, floor: base, k, sd: 59 }, { sp: [181, 178], nk: 176, hd: 180, aN: [-80, -93, -90], aF: [-104, -87, -90], lN: [-66, -84, -70], lF: [-48, -76, -60], ...sq(st, .8, { head: 1.5, headW: .5, th: 2.4, sh: 2.4, ua: 2.0, fa: 1.9 }), eyes: 'none', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] })
      wall(s, st, wallPath(1080, 210), { sd: 30 }); st.figure(s, on(st, 'lean', { x: 120, floor: base, k: 17, sd: 21 }, { len: LONG }))
      const r = st.figure(s, po), h = r.J.hc; phone(s, st, { x: h[0] - 4, y: h[1] - k * .5, a: -176, h: k * 1.6, w: k * .52, bend: -.075, sd: 5 }); ticks(s, st, [h[0] - 8, h[1] - k * .64], k * .62, k * 1.02, 7, { a0: -160, a1: -20, sd: 31 })
      for (const [i, [u, v]] of [[1.4, -1.5], [1.9, -1.15]].entries()) { const e = [h[0] + u * k, h[1] + v * k]; st.dot(s, e[0], e[1], k * .06); st.ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) } } },
  { id: 'same', act: 3, len: 3, see: 'He goes through the same thing.', how: 'Three cuts, a second each, the same pictures the other way round: what is it, a line comes out of it, the first thing. Only his first thing is not loops. He winds the line up.',
    draw(s, st) { const z = .31, w = 1920 * z, h = 1080 * z, y = (1080 - h) / 2, g = (1920 - 3 * w) / 4, B = id => BOARDS.find(b => b.id === id), X = i => g + i * (w + g)
      for (const [i, id] of ['palm', 'thread'].entries()) inset(s, { x: X(i) + w, y, z, flip: 1, clip: [X(i), y, w, h] }, () => B(id).draw(s, st))
      inset(s, { x: X(2), y, z, clip: [X(2), y, w, h] }, () => { const k = 150, po = flip(st, 'nose', { x: 1500, floor: 938, k, sd: 61 }), J = J_(st, po); phone(s, st, { x: J.elF[0] - k * .95, y: 938 - k * .2, a: -176, h: k * .9, sd: 5 }); st.figure(s, po); spiralFlower(s, st, { x: J.hc[0] - 2.6 * k, y: 938, h: 938 - J.hc[1] - 40, r: 96, sd: 6 }) })
      for (let i = 0; i < 3; i++) st.ln(s, closed([[X(i), y], [X(i) + w, y], [X(i) + w, y + h], [X(i), y + h]].map((p, j) => [p[0] + (j % 2 ? 3 : -2), p[1] + (j > 1 ? 2 : -3), 1])), { sd: 90 + i * 5 }) } },
  { id: 'louder', act: 3, len: 1, see: 'louder', how: 'He does not say taller. He leans back and lets it out. Anticipation: his flower breathes in, round as a balloon, and the word is already saying itself again.',
    draw(s, st) { const base = 990, k = 86, po = on(st, 'mic', { x: 520, floor: base, k, sd: 59 }, { mouth: 'O' }), r = st.figure(s, po); held(s, st, r.J, 'N', { size: .95, turn: 20 }); loudWord(s, st, r.J.hc[0] + k * 1.5, r.J.hc[1] - k * 1.2, 56, 2)
      const top = spiralFlower(s, st, { x: 1180, y: base, h: 210, r: 78, sd: 6, puff: 1.9, c: V }); ticks(s, st, top, 78 * 1.9 + 16, 78 * 1.9 + 42, 9, { sd: 31, jit: .2 }) } },
  { id: 'boom', act: 3, len: 2, see: 'And it is.', how: 'Line by line. Rings go out from the flower like from a stone thrown into water, one after the other, through him and past him and out of the picture, and they stay. He is said again too, three times round.',
    draw(s, st) { const base = 990, k = 86, c = [1188, base - 210]; loud(s, st, { c, r0: 70, r1: 1700, gap: 30, sd: 71, wobble: .13 }); spiralFlower(s, st, { x: 1180, y: base, h: 210, r: 60, sd: 6 })
      const po = on(st, 'mic', { x: 520, floor: base, k, sd: 59 }, { mouth: 'O', echo: 3, echoGap: .22 }), r = st.figure(s, po); held(s, st, r.J, 'N', { size: .95, turn: 20 }) } },
  { id: 'nuts', act: 3, len: 5, see: 'His world, his way.', how: 'Where the first one made everything taller, this one makes everything louder: a sun, an eye, a fish, hills, each lying on the one before like scales, and himself in the middle of it with more arms than he has. On the left the wall bends away from it.',
    draw(s, st) { const base = 990, wx = 150; right(s, wx, () => { loud(s, st, { c: [1100, 600], r0: 60, r1: 1500, gap: 28, sd: 71, wobble: .2 })
        scale(s, st, [1590, 230], 170, { sd: 81, rays: 16, gap: 19 }); scale(s, st, [1740, 830], 210, { sd: 101, gap: 22, wobble: .16 }); scale(s, st, [400, 880], 190, { sd: 111, gap: 21, wobble: .2 })
        const eye = spline([[400, 290], [560, 200], [720, 290], [560, 380]], true, 8); echoes(s, st, eye, 4, 20, { sd: 121 }); st.hide(s, eye); st.ln(s, eye, { sd: 123 }); st.ln(s, closed(circle(560, 290, 52, 52, 20)), { sd: 125 }); st.dot(s, 560, 290, 16)
        const fish = spline([[1250, 930], [1360, 876], [1490, 910], [1570, 870], [1560, 990], [1490, 954], [1360, 986]], true, 8); echoes(s, st, fish, 3, 18, { sd: 131 }); st.hide(s, fish); st.ln(s, fish, { sd: 133 }); st.dot(s, 1296, 924, 7); for (let i = 0; i < 3; i++) st.ln(s, spline([[1350 + i * 46, 900], [1370 + i * 46, 930], [1350 + i * 46, 964]]), { sd: 135 + i, once: 1 }) })
      wall(s, st, wallPath(1080, wx, sum(bump(600, -74, 330), shake(600, 12, 120, 500))), { sd: 30 })
      const k = 78, po = on(st, 'dance', { x: 1020, floor: base - 70, k, sd: 59 }, { echo: 4, echoGap: .2, mouth: 'O' }), J = J_(st, po); for (const [i, a] of [[-160, -120], [-112, -70], [-44, -96], [4, 44]].entries()) hose(s, st, [J.shN, polar(J.shN, a[0], k * 1.5), polar(polar(J.shN, a[0], k * 1.5), a[1], k * 1.4)], k * .2, { sd: 140 + i * 3, digits: 2 })
      const r = st.figure(s, po); held(s, st, r.J, 'N', { size: .9 }) } },
  // ------------------------------------------------------------------------------------------ IV · both
  { id: 'look', act: 4, len: 3, see: 'They see each other.', how: 'The rings reach the wall and it hums. He has both hands on it and feels it. The other one stops, turns round, and for the first time the two look at each other. Same body, same face. One made it tall, one made it loud. Hold.',
    draw(s, st) { const base = 990, wx = 960; skyline(s, st, { x: wx - 2760 * .4 - 30, base, sc: .4, wet: 2, sd: 3 }); right(s, wx, () => { loud(s, st, { c: [1560, 560], r0: 50, r1: 1200, gap: 26, sd: 71, wobble: .18 }); scale(s, st, [1690, 220], 120, { sd: 81, rays: 14, gap: 17 }) })
      for (const d of [-9, 0, 10]) wall(s, st, wallPath(1080, wx + d, shake(540 + d * 20, d ? 7 : 4, 90, 700)), { sd: 30 + d, once: 1 })
      st.figure(s, on(st, 'lean', { x: wx - 84, floor: base, k: 24, sd: 21 }, { len: LONG })); const po = flip(st, 'stand', { x: wx + 170, floor: base, k: 34, sd: 59 }, { nk: -88, hd: -84, echo: 2, echoGap: .22, aN: [70, -40, -60] }), r = st.figure(s, po); held(s, st, r.J, 'N', { size: .9 }) } },
  { id: 'hands', act: 4, len: 2, see: 'Hand to hand.', how: 'Close. Two hands flat on the same line from both sides. His has the long fingers he gave himself; the other one has his said three times over. The wall between them is as thin as the line it always was.',
    draw(s, st) { const wx = 960; wall(s, st, wallPath(1080, wx, shake(540, 3, 140, 900)), { sd: 30 })
      const A = bigHand(s, st, { x: 600, y: 900, a: -86, size: 250, f: 1, fan: 1.2, sd: 5, lens: [1.3, 1.5, 1.42, 1.1], thumb: 60, arm: [[500, 1300]], armW: [80, 96] }), ca = A.pt(.52, 0); st.ln(s, closed(circle(ca[0], ca[1], 70, 62, 22)), { sd: 9, drift: .4 })
      const Bh = bigHand(s, st, { x: 1320, y: 860, a: -94, size: 250, f: -1, fan: 1.2, sd: 15, echo: 3, echoGap: .1, thumb: 60, arm: [[1420, 1300]], armW: [80, 96] }), cb = Bh.pt(.52, 0); st.ln(s, closed(circle(cb[0], cb[1], 70, 62, 22)), { sd: 19, drift: .4 }) } },
  { id: 'both', act: 4, len: 2, see: 'Both words at once.', how: 'Nose to nose, a line between them. The other one holds the phone flat against the wall and they both tell it: taller, louder. Two hands of writing, one from each side.',
    draw(s, st) { const wx = 960, k = 190, y = 650; wall(s, st, wallPath(1080, wx), { sd: 30 })
      const pa = headAt(st, 'shout', { x: 690, y, k }, { sd: 21, mouth: 'O', sp: [-88, -80], nk: -66, hd: -58, aN: [94, 88, 90], aF: [100, 92, 90], order: ['aF', 'T', 'neck', 'head', 'aN'] }); st.figure(s, pa); tallWord(s, st, 560, 400, 46, 2.9, 5)
      const pb = mirror(headAt(st, 'shout', { x: 0, y, k }, { sd: 59, mouth: 'O', sp: [-88, -80], nk: -66, hd: -58, aN: null, aF: [100, 92, 90], echo: 2, echoGap: .13, order: ['aF', 'T', 'neck', 'head'] })), j0 = joints({ ...pb, x: 0 }, st.prop); pb.x = 1230 - j0.hc[0]; const jb = joints(pb, st.prop)
      st.figure(s, pb); const ph = { x: wx + 56, y: y - 10, a: -90, h: 210, sd: 5 }; hose(s, st, [[jb.shN[0] + 30, jb.shN[1] + 60], [jb.shN[0] - 120, jb.shN[1] + 190], [ph.x + 30, ph.y + 150], [ph.x + 10, ph.y + 60]], k * .2, { sd: 91, digits: 0 }); phone(s, st, ph)
      loudWord(s, st, 1130, 330, 46, 2, 7) } },
  { id: 'duck2', act: 4, len: 1, see: 'The wall ducks.', how: 'Anticipation, the same six pictures the flower had. The whole wall goes down into a spring between them and shakes, and it is violet. For a moment there is nothing between the two sides at all. They both lean away from it.',
    draw(s, st) { const base = 990, wx = 960; skyline(s, st, { x: wx - 2760 * .4 - 170, base, sc: .4, wet: 2, sd: 3 }); s.clip([[wx + 130, -100], [2100, -100], [2100, 1200], [wx + 130, 1200]], () => { loud(s, st, { c: [1620, 560], r0: 50, r1: 1200, gap: 26, sd: 71, wobble: .18 }); scale(s, st, [1720, 220], 120, { sd: 81, rays: 14, gap: 17 }) })
      vln(s, st, coil([wx, 1120], [wx + 4, 560], 9, 62), { sd: 30 }); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) st.ln(s, [[wx + d * (96 + i * 18), 560 + i * 30], [wx + d * (122 + i * 18), 548 + i * 36]], { sd: 40 + i + d, drift: .2, once: 1 })
      st.figure(s, flip(st, 'mic', { x: wx - 330, floor: base, k: 26, sd: 21 }, { len: LONG, mouth: 'O' })); st.figure(s, on(st, 'mic', { x: wx + 300, floor: base, k: 34, sd: 59 }, { echo: 2, echoGap: .22, mouth: 'O' })) } },
  { id: 'violet', act: 4, len: 4, W: 1920, H: 3240, tall: 1, see: 'And goes.', how: 'The camera goes up with it, as it did the first time, only now it is the wall that grows. It was a stem all along. At the top it opens, taller than anything on his side and louder than anything on the other, and it is the first thing in the film that is violet and stays violet.',
    draw(s, st) { const base = 3130, wx = 960, top = [968, 760]; skyline(s, st, { x: wx - 2760 * .33 - 60, base, sc: .33, wet: 2, sd: 3 }); s.clip([[wx + 40, -100], [2100, -100], [2100, 3400], [wx + 40, 3400]], () => { loud(s, st, { c: [1560, 2760], r0: 50, r1: 1000, gap: 26, sd: 71, wobble: .18 }); scale(s, st, [1700, 2400], 120, { sd: 81, rays: 14, gap: 17 }) })
      st.flower(s, { stem: spline([[wx, base], [wx - 16, 2500], [wx + 18, 1800], [wx - 8, 1200], top]), r: 470, sd: 33, leaves: 0, long: 1, petals: 9, head: -90, c: V, echo: 2 })
      for (const [i, h] of [2700, 2150, 1650].entries()) { const a = [wx + (i % 2 ? 4 : -4), h], L = 150 * (i % 2 ? 1 : -1); vln(s, st, spline([a, [a[0] + L * .8, a[1] - 110], [a[0] + L * 1.1, a[1] - 20], a]), { sd: 37 + i, drift: .4 }) }
      const a = on(st, 'sit', { x: wx - 250, floor: base, k: 30, sd: 21 }, { len: LONG, lN: [-66, 104, 10], lF: [-56, 108, 10] }); st.figure(s, a); const b = flip(st, 'sit', { x: wx + 230, floor: base, k: 34, sd: 59 }, { echo: 2, echoGap: .22 }); st.figure(s, b); phone(s, st, { x: wx + 70, y: base - 9, a: -8, h: 34, sd: 5 }) } },
  { id: 'seeds', act: 4, len: 4, see: 'It lets go.', how: 'Wide. Two worlds that are nothing like each other, and the one flower where the wall was. The two sit at its foot. The flower shakes itself and lets go of its seeds, and every seed is a small violet thing that sails off over the edge of the picture.',
    draw(s, st) { const base = 1000, wx = 960, top = [964, 300]; skyline(s, st, { x: wx - 2760 * .3 - 30, base, sc: .3, wet: 2, sd: 3 }); s.clip([[wx + 30, -100], [2100, -100], [2100, 1200], [wx + 30, 1200]], () => { loud(s, st, { c: [1500, 800], r0: 40, r1: 560, gap: 22, sd: 71, wobble: .18 }); scale(s, st, [1700, 470], 100, { sd: 81, rays: 14, gap: 15 }) })
      st.flower(s, { stem: spline([[wx, base], [wx - 8, 760], [wx + 8, 520], top]), r: 170, sd: 33, leaves: 0, long: 1, petals: 9, head: -90, c: V, echo: 2 }); for (const [i, hh] of [820, 640].entries()) { const a = [wx + (i % 2 ? 3 : -3), hh], L = 70 * (i % 2 ? 1 : -1); vln(s, st, spline([a, [a[0] + L * .8, a[1] - 52], [a[0] + L * 1.1, a[1] - 10], a]), { sd: 37 + i, drift: .4 }) }
      const r = rng(77); for (let i = 0; i < 17; i++) { const a = -200 + i * 13.5 + r.s() * 5, d = 300 + r() * 760, p = polar(top, a, d), h = 12 + d * .022; if (p[1] > 900) continue; phone(s, st, { x: p[0], y: p[1], a: a + 60 + r.s() * 50, h, sd: 100 + i, slit: false }); st.ln(s, [polar(p, a + 180, h * .9), polar(p, a + 180, h * .9 + 16 + h * .5)], { sd: 130 + i, drift: .2, once: 1 }) }
      st.figure(s, on(st, 'sit', { x: wx - 150, floor: base, k: 17, sd: 21 }, { len: LONG, lN: [-66, 104, 10], lF: [-56, 108, 10] })); st.figure(s, flip(st, 'sit', { x: wx + 130, floor: base, k: 20, sd: 59 }, { echo: 2, echoGap: .24 })) } },
  { id: 'again', act: 4, len: 3, see: 'Somewhere else.', how: 'White. Somebody on his back, one foot on the other knee. The foot wags. High above him, a violet speck. We cut before it lands; the film can start again from here.',
    draw(s, st) { const po = other(st, { x: 1480, floor: 990, k: 24, sd: 3 }), r = st.figure(s, po), x = r.J.hc[0] - 20; phone(s, st, { x, y: 96, a: -118, h: 26, sd: 3 }); for (let i = 0; i < 3; i++) st.ln(s, [[x - 14 + i * 14, 54 - (i % 2) * 8], [x - 16 + i * 14, 8]], { sd: 20 + i, drift: .2, once: 1 }) } },
]
// what the art direction pages show beside the storyboard: the tool, the people, the phone in a hand, the flowers, the words
export const EXTRA = [
  { id: 'marks', W: 1920, H: 1080, draw(s, st) { st.sample(s) } },
  { id: 'body', W: 1920, H: 900, draw(s, st) { const f = 830; st.figure(s, on(st, 'stand', { x: 170, floor: f, k: 84, sd: 33 })); st.figure(s, on(st, 'sit', { x: 500, floor: f, k: 84, sd: 35 })); st.figure(s, flip(st, 'belly', { x: 1080, floor: f, k: 60, sd: 37 }))
      st.figure(s, on(st, 'stand', { x: 1420, floor: f, k: 44, sd: 39 }, { len: LONG, hd: -100 })); st.figure(s, on(st, 'stand', { x: 1700, floor: f, k: 58, sd: 41 }, { echo: 3, echoGap: .22, hd: -100 })) } },
  { id: 'hand', W: 1920, H: 1080, draw(s, st) { const A = bigHand(s, st, { x: 520, y: 880, a: -82, size: 300, sd: 3, fan: 1.15, thumb: 62, arm: [[430, 1300]], armW: [96, 118] }), c = A.pt(.56, 0), p = phone(s, st, { x: c[0], y: c[1], a: -86, h: 380, sd: 5 }), to = [1180, 250]
      vln(s, st, spline([p.top, [p.top[0] + 150, p.top[1] - 150], to, [to[0] + 60, to[1] - 50], [to[0] + 130, to[1] - 36]]), { sd: 9 }); pinchHand(s, st, { x: 1480, y: 640, a: -148, f: -1, size: 270, to, sd: 13, arm: [[1760, 1300]], armW: [88, 112] })
      for (const [i, h] of [120, 64, 34, 18].entries()) phone(s, st, { x: 1000 + i * 30, y: 980 - h / 2, a: -90 + i * 14, h, sd: 20 + i }) } },
  { id: 'flowers', W: 1920, H: 1080, draw(s, st) { const f = 980; st.flower(s, { x: 220, y: f, h: 300, r: 56, sd: 2, head: 12 }); st.flower(s, { stem: coil([520, f], [526, f - 130], 5, 26), r: 70, sd: 5, leaves: 0, flat: .42, head: 12, c: V })
      st.flower(s, { stem: spline([[800, f], [792, 500], [806, -60]]), r: 30, sd: 8, leaves: 2 }); spiralFlower(s, st, { x: 1080, y: f, h: 330, r: 84, sd: 6 }); st.flower(s, { stem: spline([[1540, f], [1530, 700], [1548, 420]]), r: 190, sd: 33, leaves: 0, long: 1, petals: 9, head: -90, c: V, echo: 2 }) } },
  { id: 'aa', W: 1920, H: 1260, draw(s, st) { st.word(s, 'Aa', 150, 520, 190, { sd: 3 }); st.word(s, 'abcdefghijklm', 720, 330, 62, { sd: 5 }); st.word(s, 'nopqrstuvwxyz', 720, 560, 62, { sd: 6 }); st.word(s, 'said once and not corrected', 150, 900, 58, { sd: 8 }); st.word(s, 'taller. me too. louder.', 150, 1120, 58, { sd: 9 }) } },
  { id: 'scale', W: 1920, H: 1260, draw(s, st) { st.word(s, 'taller', 150, 500, 150, { sd: 7, tall: 1.5 }); loudWord(s, st, 150, 880, 92, 2, 11); st.word(s, 'me too', 150, 1140, 40, { sd: 12 }) } },
  { id: 'title', W: 1920, H: 1080, draw(s, st) { st.word(s, 'yours.', 300, 760, 170, { sd: 14 }); st.flower(s, { stem: spline([[1500, 1140], [1490, 800], [1506, 470]]), r: 180, sd: 33, leaves: 0, long: 1, petals: 9, head: -90, c: V, echo: 1 }); phone(s, st, { x: 1180, y: 700, a: -72, h: 150, sd: 5 }) } },
]
export const TESTS = {
  poses(s, st) { const k = 40; let i = 0; for (const n of Object.keys(POSE)) { const x = 150 + (i % 8) * 230, y = 250 + Math.floor(i / 8) * 340; st.figure(s, pose(n, { x, y, k, sd: i + 1 })); st.word(s, n.slice(0, 7).replace(/[^a-z]/g, ''), x - 60, y + 150, 13, { sd: i }); i++ } },
  kit(s, st) { phone(s, st, { x: 160, y: 300, h: 300, sd: 3 }); phone(s, st, { x: 360, y: 200, h: 90, a: -70, sd: 5 }); phone(s, st, { x: 360, y: 330, h: 40, a: -20, sd: 7 }); phone(s, st, { x: 360, y: 400, h: 20, a: 30, sd: 9 }); phone(s, st, { x: 300, y: 520, h: 200, a: 0, bend: .12, sd: 11 })
    bigHand(s, st, { x: 700, y: 520, a: -90, size: 220, sd: 3, arm: [[720, 900]] }); pinchHand(s, st, { x: 1100, y: 520, a: -90, size: 220, to: [1010, 180], sd: 5, arm: [[1120, 900]] }); bigHand(s, st, { x: 1500, y: 520, a: -90, size: 200, f: -1, fan: 1.6, sd: 7, arm: [[1480, 900]] })
    st.ln(s, coil([1750, 800], [1760, 500], 5, 40), { sd: 3 }); st.flower(s, { x: 300, y: 1040, h: 300, r: 90, long: 1, petals: 8, sd: 4 }); st.flower(s, { x: 600, y: 1040, h: 200, r: 40, sd: 6 }); st.flower(s, { stem: coil([850, 1040], [856, 940], 5, 24), r: 60, flat: .45, leaves: 0, sd: 8 })
    rings(s, st, [1250, 880], 20, 170, 20, { sd: 5, wobble: .2 }); wall(s, st, wallPath(1080, 1560, sum(spike(700, 200, 330), shake(300, 14, 120, 300))), { sd: 9 }) },
}
export const ALL = [...BOARDS, ...EXTRA]
// when each picture begins, counted from how long the ones before it last
export const TIMES = (() => { let t = 0; return Object.fromEntries(BOARDS.map(b => { const at = t; t += b.len; return [b.id, at] }).concat([['total', BOARDS.reduce((a, b) => a + b.len, 0)]])) })()
export function draw(s, st, id, { k = 1, f = 0 } = {}) {
  const b = ALL.find(b => b.id === id), t = TESTS[id]; if (!b && !t) throw new Error('no board ' + id)
  s.begin(st, { k, W: b?.W ?? 1920, H: b?.H ?? 1080, sd: id.length * 7 + id.charCodeAt(0) }); (b ? b.draw : t)(s, st, f); s.end()
}
