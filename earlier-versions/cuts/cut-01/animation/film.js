// the film. One picture that changes what it is made of. A beat is twelve pictures, a bar is forty-eight.
// The world is larger than the sheet: his half ends at x = 1920, and beyond it the paper is bare.
import { pen, black, water, oil, shapes, closed } from './engine/styles.js'
import { POSE, mirror } from './engine/poses.js'
import { joints } from './engine/rig.js'
import { beast, penBeast, oilBeast, blackBeast, waterBeast, beastShapes } from './engine/beast.js'
import { TAU, clamp, lerp, mix2, spline, circle, polar, noise1, hash2, rng, ease, cut, dir, add, mul } from './engine/k.js'

export const FPS = 24, B = 12, VIOLET = '#6a2fe0', FLOOR = 900, EDGE = 1920
const SKY = '#0a86bd', FAR = '#1c7a52', NEAR = '#3f9462', SAGE = '#93a97a', DEEP = '#0c5230', RED = '#f23a25', YELLOW = '#d9d24a', SEA = '#1479b0', SEA2 = '#0c5f96', SUN = '#f4c531', HIS = '#f0a43a'

// ---- time
const E = { io: ease.io, out: ease.out, in: ease.in, back: ease.back, lin: t => clamp(t), hold: t => t >= 1 ? 1 : 0 }
const mixV = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => mixV(v, b[i], t))
// kf(f, [[frame, value, ease], …]): the value at f; numbers or lists of numbers
function kf(f, keys) { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, v1, e = 'io'] = keys[i], [t0, v0] = keys[i - 1]; if (f <= t1) return mixV(v0, v1, E[e]((f - t0) / ((t1 - t0) || 1))) } return keys[keys.length - 1][1] }
const twos = f => Math.floor(f / 2) * 2
// ---- poses of the film
const X = {
  look: { ...POSE.belly, nk: -72, hd: -106 },
  reach: { ...POSE.point, aN: [14, 20, 20], nk: -40, hd: -52 },
  hands: { ...POSE.hold, sp: [-90, -86], aN: [28, -44, -54], aF: [46, -30, -42], nk: -74, hd: -52 },
  crouch: { face: 1, sp: [-82, -74], nk: -70, hd: -68, aN: [74, 34, 34], aF: [104, 62, 62], lN: [38, 132, 0], lF: [60, 142, 0] },
  stamp: { face: 1, sp: [-93, -90], nk: -88, hd: -78, aN: [134, 62, 62], aF: [52, 112, 112], lN: [-18, 102, 20], lF: [92, 90, 0] },
  cheer: { face: 1, sp: [-94, -96], nk: -98, hd: -114, aN: [-68, -84, -84], aF: [-114, -98, -98], lN: [80, 92, 0], lF: [100, 90, 0] },
  ride: { face: 1, sp: [-80, -74], nk: -70, hd: -76, aN: [28, 8, 0], aF: [36, 14, 0], lN: [44, 114, 24], order: ['aF', 'T', 'neck', 'head', 'lN', 'aN'] },
  peer: { face: 1, sp: [-66, -56], nk: -42, hd: -58, aN: [20, 4, 0], aF: [30, 10, 0], lN: [44, 114, 24], order: ['aF', 'T', 'neck', 'head', 'lN', 'aN'] },
  walk1: { ...POSE.stand, nk: -88, hd: -86, lN: [68, 98, 0], lF: [114, 102, 0], aN: [108, 96, 96], aF: [72, 80, 80] },
  walk2: { ...POSE.stand, nk: -88, hd: -86, lN: [114, 102, 0], lF: [68, 98, 0], aN: [72, 80, 80], aF: [108, 96, 96] },
  palm: { ...POSE.sit, sp: [-96, -90], nk: -80, hd: -64, aN: [38, -52, -62], aF: [122, 100, 170], lN: [-30, 62, -60], lF: [-12, 30, -70] },
  wind: { ...POSE.stand, sp: [-84, -78], nk: -76, hd: -70, aN: [148, 118, 118], aF: [60, 80, 80], lN: [62, 118, 0], lF: [84, 122, 0] },
  toss: { ...POSE.stand, sp: [-94, -98], nk: -100, hd: -122, aN: [-78, -86, -86], aF: [110, 100, 100] },
}
const PO = n => typeof n === 'string' ? (X[n] ?? POSE[n]) : n
const mixA = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t
function mixPose(a, b, t) { if (t <= 0) return a; if (t >= 1) return b; const o = { ...(t < .5 ? a : b) }; o.sp = a.sp.map((v, i) => mixA(v, b.sp[i], t)); o.nk = mixA(a.nk, b.nk, t); o.hd = mixA(a.hd, b.hd, t); for (const s of ['aN', 'aF', 'lN', 'lF']) if (a[s] && b[s]) o[s] = a[s].map((v, i) => mixA(v, b[s][i] ?? v, t)); return o }
// a pose that changes: [[frame, pose, ease], …]
function act(f, keys) { if (f <= keys[0][0]) return PO(keys[0][1]); for (let i = 1; i < keys.length; i++) { const [t1, p1, e = 'io'] = keys[i], [t0, p0] = keys[i - 1]; if (f <= t1) return mixPose(PO(p0), PO(p1), E[e]((f - t0) / ((t1 - t0) || 1))) } return PO(keys[keys.length - 1][1]) }
const mixProp = (a, b, t) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? lerp(a[k], b[k] ?? a[k], t) : a[k]; return o }
// stands a pose on the floor: the lowest bone of this body comes to lie on it
function stand(hand, po, x, k, { floor = FLOOR, prop = null, sd = 5, flip = 0, ...more } = {}) { let p = { ...po, ...more, x: 0, y: 0, k, sd }; if (prop) p.prop = prop; if (flip) p = mirror(p); const J = joints(p, prop ?? hand.prop); let m = -1e9; for (const j of ['toeN', 'toeF', 'anN', 'anF', 'haN', 'haF', 'knN', 'knF', 'elN', 'elF', 'pel', 'chest']) if (J[j]) m = Math.max(m, J[j][1]); p.x = x; p.y = floor - m - (hand.pad ?? .14) * k; return p }
pen.pad = .13; water.pad = .16; oil.pad = .14
const J_ = (hand, po) => joints(po, po.prop ?? hand.prop)
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
// the same with edges a brush would leave
const rag = (x0, y0, x1, y1, sd = 1, a = 14) => { const P = []; for (let x = x0; x <= x1; x += 40) P.push([x, y0 + a * noise1(x / 90, sd)]); for (let y = y0; y <= y1; y += 40) P.push([x1 + a * noise1(y / 90, sd + 1), y]); for (let x = x1; x >= x0; x -= 40) P.push([x, y1 + a * noise1(x / 90, sd + 2)]); for (let y = y1; y >= y0; y -= 40) P.push([x0 + a * noise1(y / 90, sd + 3), y]); return P }

// ---- the violet: a drop on its way, a blot where it lies, the head of a flower
function drop(s, x, y, r, { sq = 1, tilt = 0, layer = 'pap', sd = 7 } = {}) { const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, c = Math.cos(a), n = Math.sin(a), up = Math.max(0, -n) ** 2.2, px = c * r * (1 - .55 * up) * (2 - sq), py = n * r * sq * (1 + .75 * up * sq), ca = Math.cos(tilt), sa = Math.sin(tilt); P.push([x + px * ca - py * sa, y + px * sa + py * ca]) }
  if (layer === 'pap') { s.wash(P, { c: VIOLET, a: .86, sd, edge: .5, rough: Math.min(1.4, r * .08), step: 2 }); s.wash(P.map(p => [x + (p[0] - x) * .5 - r * .12, y + (p[1] - y) * .5 + r * .1]), { c: VIOLET, a: .5, sd: sd + 1, edge: 0, rough: .6, step: 2 }) } else s.fill(P, { c: VIOLET, layer, rough: Math.min(1, r * .06), sd }) }
function bloom(s, x, y, h, r, { open = 1, lean = 0, sd = 4, layer = 'm', leaves = 1, hue = VIOLET, nod = 0 } = {}) {
  const top = [x + lean, y - h], S = spline([[x, y], [x + lean * .2 + 2, y - h * .52], top]); if (h > 3) s.pen(S, { sd, layer })
  if (leaves && h > r * 1.6) { const a = mix2([x, y], top, .34), b = mix2([x, y], top, .5), L = Math.max(9, r * .8); s.pen(spline([a, [a[0] - L * .8, a[1] - L * .7], [a[0] - L * 1.1, a[1] - L * .15], a]), { sd: sd + 2, layer }); s.pen(spline([b, [b[0] + L * .8, b[1] - L * .66], [b[0] + L * 1.05, b[1] - L * .1], b]), { sd: sd + 3, layer }) }
  const R = r * open; if (R < 1) return top; for (let i = 0; i < 5; i++) { const a = nod + i * 72 - 90, c = polar(top, a, R * .62), P = circle(c[0], c[1], R * .5, R * .36, 14, 0, a); layer === 'm' ? s.wash(P, { c: hue, a: .8, sd: sd + 10 + i, edge: .4, rough: .8, step: 2 }) : s.fill(P, { c: hue, layer, rough: .8, sd: sd + 10 + i }) }
  s.dot(top[0], top[1], Math.max(1.6 * s.u, R * .16), { sd, layer, c: '#19181a' }); return top }
// ---- grounds
// watercolour: green that has been laid on wet, round whatever stands in it
function green(s, poly, { holes = null, sd = 3, a = .8 } = {}) { s.wash(poly, { c: water.green, a, holes, mottle: 1, rough: 7, edge: .22, sd, step: 9 }); const r = rng(sd + 9), [x0, y0, x1, y1] = [Math.min(...poly.map(p => p[0])), Math.min(...poly.map(p => p[1])), Math.max(...poly.map(p => p[0])), Math.max(...poly.map(p => p[1]))]
  s.clip(poly, () => { for (let i = 0; i < Math.round((x1 - x0) / 170); i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r() * .6); s.wetline([[x, y], [x + r.s() * 14, y + r.r(120, 360)]], { c: r() < .5 ? '#5a4a36' : '#3f6a44', w: r.r(5, 13), a: r.r(.1, .2), sd: sd + i }) } }) }
const edgeX = (y, sd = 1, amp = 1) => EDGE + (16 * noise1(y / 46, sd) + 7 * noise1(y / 11, sd + 3)) * amp
// the edge of his paint as a line down the sheet. wild: how far it has stopped being straight
function border(wild = 0, t = 0, y0 = -700, y1 = 1800) { const P = []; for (let y = y0; y <= y1; y += 14) P.push([edgeX(y, 5) + wild * (170 * Math.sin(y / 210 + 3.7 + t * .15) + 90 * Math.sin(y / 83 + t * .3)) * (.4 + .6 * clamp((y - 380) / 300)), y]); return P }
// his world in oil, from x0 to the edge e (a line down the sheet, or a number). up to y = -700 and down to 1800, for when the camera is far away
function hisWorld(s, x0, e, { sd = 11, horizon = 430, flowers = 1, sky = 1, field = 1, under = 1 } = {}) {
  const Eg = typeof e === 'number' ? Array.from({ length: 51 }, (_, i) => [e, -700 + i * 50]) : e
  const band = (ya, yb, wav, sdd) => { const xe = xAt(Eg, ya), top = []; for (let x = x0; x < xe; x += 60) top.push([x, ya + wav * noise1(x / 260, sdd)]); return [[x0, yb], ...top, [xe, ya + wav * noise1(xe / 260, sdd)], ...Eg.filter(p => p[1] > ya && p[1] < yb), [xAt(Eg, yb), yb]] }
  const st = (c, a) => ({ n: 22, a, w: 10, al: .085, c })
  if (under) s.fill([[x0, -700], ...Eg.map(p => [p[0] + 9, p[1]]), [x0, 1800]], { c: '#e9a24c', layer: 'cel', rough: 6, sd: sd + 50 })     // the ground under the paint, showing along its edge
  if (sky) s.fill(band(-700, horizon + 30, 0, sd), { c: SKY, layer: 'cel', rough: 3, sd, streak: st('#ffffff', 2) })
  if (field) { s.fill(band(horizon, 1800, 16, sd + 1), { c: FAR, layer: 'cel', rough: 3, sd: sd + 1, streak: st('#ffffff', 4) }); s.fill(band(horizon + 6, horizon + 70, 10, sd + 2), { c: DEEP, layer: 'cel', rough: 4, sd: sd + 2 })
    s.fill(band(640, 1800, 26, sd + 3), { c: NEAR, layer: 'cel', rough: 4, sd: sd + 3, streak: st('#ffffff', -3) }); s.fill(band(1010, 1800, 30, sd + 4), { c: SAGE, layer: 'cel', rough: 4, sd: sd + 4, streak: st('#ffffff', 3) }) }
  if (flowers) s.clip([[x0, -700], ...Eg, [x0, 1800]], () => { s.fill(circle(250, 600, 190, 36, 20), { c: YELLOW, layer: 'cel', rough: 5, sd: sd + 6 }); const r = rng(sd + 7); for (let i = 0; i < 26; i++) { const x = 80 + r() * 380, y = 575 + r() * 50; s.fill(circle(x, y, r.r(5, 10), r.r(4, 7), 8), { c: i % 4 ? '#f3f0e2' : '#d86a9a', layer: 'cel', rough: 1, sd: i }) } for (let i = 0; i < 9; i++) s.fill(circle(1480 + i * 34 + r.s() * 10, 560 + r.s() * 12, r.r(12, 20), r.r(9, 14), 9), { c: '#f3f0e2', layer: 'cel', rough: 2, sd: 40 + i }) })
}
const xAt = (Eg, y) => { for (let i = 1; i < Eg.length; i++) if (Eg[i][1] >= y) { const a = Eg[i - 1], b = Eg[i]; return lerp(a[0], b[0], clamp((y - a[1]) / ((b[1] - a[1]) || 1))) } return Eg[Eg.length - 1][0] }
const FLW = [[840, 150, 26], [1010, 120, 20], [1150, 170, 24], [390, 130, 22], [1480, 110, 19], [1680, 150, 23], [230, 100, 18]]            // where flowers stand: x, height, head
const flowers = (s, n, f, layer = 'm', at = () => 1) => FLW.slice(0, n).forEach(([x, h, r], i) => { const g = at(i); if (g > 0) bloom(s, x, FLOOR, h * g, r, { open: clamp(g * 1.5 - .5), lean: 5 * Math.sin(f / 9 + i), sd: 4 + i * 5, layer, nod: 8 * Math.sin(f / 7 + i * 2) }) })
// the horse and whoever sits on it, in one hand
function rider(s, hand, Bst, f, { skin, peer = 0, sd = 31 } = {}) { const po = mixPose(X.ride, X.peer, peer), k = K0, p = { ...po, x: Bst.seat[0] - 4, y: Bst.seat[1] + k * .1, k, sd, skin }; if (hand === black) p.dark = 1; return hand.figure(s, p) }
function mount(s, mode, o, f, opt = {}) { const Bst = beast(o); if (mode === 'oil') { oilBeast(s, Bst, oil, opt.c ?? RED); if (opt.rider !== 0) rider(s, oil, Bst, f, opt) } else if (mode === 'black') { blackBeast(s, Bst); if (opt.rider !== 0) rider(s, black, Bst, f, opt) } else if (mode === 'water') { waterBeast(s, Bst, water, '#c8602c'); if (opt.rider !== 0) rider(s, water, Bst, f, opt) } else { penBeast(s, Bst, { spots: 0 }); if (opt.rider !== 0) rider(s, pen, Bst, f, opt) } return Bst }

// =====================================================================================================
const wag = f => ({ lF: [-50, -8 + 24 * Math.sin(twos(f) / 24 * TAU), -78 + 30 * Math.sin(twos(f) / 24 * TAU - .6)] })
const kick = f => ({ lN: [180, -74 + 18 * Math.sin(twos(f) / 24 * TAU), -150], lF: [181, -104 - 18 * Math.sin(twos(f) / 24 * TAU), -172] })
const S = []
const shot = (id, frames, draw, cam) => S.push({ id, frames, draw, cam })
const HIM = 520, K0 = 34, HK = 112

// 1 · nothing, and him
shot('white', 120, (s, f) => { pen.figure(s, stand(pen, { ...POSE.back, ...wag(f) }, HIM, K0, { sd: 3 })) }, () => ({ z: 1, x: 1010, y: 520 }))
// 2 · not sad: nothing to do. then something up there
shot('bored', 96, (s, f) => { const p = act(f, [[0, { ...POSE.belly, ...kick(f) }], [58, { ...POSE.belly, ...kick(f) }], [74, { ...X.look, ...kick(60) }, 'back']]); pen.figure(s, stand(pen, p, HIM, K0, { sd: 5, gaze: f > 66 ? [.06, .02] : [0, 0] })) }, f => ({ z: 2.9, x: 610, y: 815 }))
// 3 · it comes down
const fallAt = f => { const t = clamp(f / 108), y = -60 + 944 * t ** 1.12; return [845 - 30 * t + 120 * Math.sin(TAU * 1.5 * t) * (1 - .75 * t), y, Math.cos(TAU * 1.5 * t) * .5 * (1 - t)] }
shot('fall', 144, (s, f) => { const F2 = twos(f), hd = kf(f, [[0, -106], [40, -120], [108, -52, 'io'], [144, -50]]); pen.figure(s, stand(pen, { ...X.look, hd, nk: lerp(-72, -50, clamp((f - 40) / 68)), ...kick(f * .5) }, HIM, K0, { sd: 5 }))
  if (f < 108) { const [x, y, a] = fallAt(F2); drop(s, x, y, 15, { tilt: a }) } else { const u = f - 108, sq = kf(u, [[0, .35], [5, .5, 'out'], [10, 1.25, 'out'], [16, .9], [22, 1]]); drop(s, 840, 892 - 12 * (sq - .35) * (sq > 1 ? 1.2 : .6), 15, { sq: clamp(sq, .3, 1.3) }); if (u < 14) for (const d of [-1, 1, .4]) { const t = u / 14; drop(s, 840 + d * 60 * t, 888 - 46 * Math.sin(Math.PI * t), 4.5 * (1 - t * .5), { sd: 9 }) } } }, () => ({ z: 1, x: 960, y: 540 }))
// 4 · he brings it to life
shot('alive', 168, (s, f) => { const x = kf(f, [[0, HIM], [34, HIM + 70, 'io']]), p = act(f, [[0, X.look], [20, { ...POSE.belly, hd: -50, nk: -44 }], [40, { ...X.reach, aN: [70, -20, -10] }, 'io'], [48, { ...X.reach, aN: [50, -40, -30] }], [58, X.reach, 'out'], [110, X.reach], [132, POSE.nose, 'io']])
  const up = clamp((f - 72) / 44), h = 150 * ease.back(up), op = clamp((f - 100) / 26)
  if (f < 72) { const sq = f < 58 ? 1 + .05 * Math.sin(f / 5) : kf(f, [[58, 1], [62, .5, 'out'], [72, 1.3, 'out']]); drop(s, 840, 892 - 10 * (sq - 1), 15, { sq: clamp(sq, .3, 1.3) }) } else bloom(s, 840, FLOOR, h, 26, { open: ease.back(op), lean: f > 120 ? kf(f, [[120, 0], [140, -22, 'io']]) : 0, nod: 10 * Math.sin(twos(f) / 12 * TAU / 2) * (f > 126 ? 1 : 0) })
  if (f >= 72 && up < 1) drop(s, 840 + 0, FLOOR - h, 15 * (1 - up * .9), { sq: 1 })
  pen.figure(s, stand(pen, p, x, K0, { sd: 5, hand: f > 34 && f < 120 ? { N: 'point' } : null })) }, f => ({ z: 2.7, x: 720, y: 800 }))
// 5 · it gets into him: black from the hand up, and he gets to his feet
shot('black', 144, (s, f) => { const x = HIM + 70, p = act(f, [[0, POSE.nose], [18, X.reach, 'io'], [70, X.reach], [92, POSE.crawl, 'io'], [112, X.crouch, 'io'], [134, POSE.stand, 'out']]), pr = mixProp(pen.prop, black.prop, clamp((f - 96) / 44)), k = K0
  const po = stand(pen, p, kf(f, [[0, x], [92, x], [134, x + 20]]), k, { sd: 5, hand: f < 70 ? { N: 'point' } : null, prop: pr }), J = J_(pen, po)
  if (f >= 84) black.ln(s, [[300, FLOOR + 3], [lerp(300, 1500, ease.out(clamp((f - 84) / 40))), FLOOR + 5]], { sd: 4 })
  const g = clamp((f - 42) / 36), R = g * K0 * 9.5
  if (g < 1) pen.figure(s, po)
  if (f > 20 && g < 1) { const t = clamp((f - 22) / 22), A = [J.haN, J.wrN, J.elN, J.shN]; s.wetline(cut(spline(A), 0, t), { c: VIOLET, w: 10, a: .8, sd: 2, layer: 'pap' }) }
  if (g > 0) { const C = circle(J.shN[0], J.shN[1], R, R, 40); const paint = () => black.figure(s, { ...po, prop: { ...pr, head: black.prop.head + (pen.prop.head - black.prop.head) * (1 - clamp((f - 96) / 44)) } }); if (g < 1) s.clip(C, () => { s.clear(C); paint() }); else paint() }
  bloom(s, 840, FLOOR, 150, 26, { lean: -22, nod: 6 * Math.sin(f / 6) }) },
  f => { const t = ease.io(clamp((f - 70) / 60)); return { z: lerp(2.7, 1.45, t), x: lerp(720, 760, t), y: lerp(800, 690, t) } })
// 6 · he stamps, and the ground goes green; the pen draws something that eats flowers
const cowAt = { x: 1330, y: FLOOR, k: HK, dir: -1 }
const pool = (f0, f, sd = 3) => { const R = ease.out(clamp((f - f0) / 80)) * 1700, P = []; if (R < 4) return null; const x0 = Math.max(-40, 620 - R), x1 = Math.min(1960, 620 + R); for (let x = x0; x <= x1; x += 40) { const d = Math.abs(x - 620) / (R || 1); P.push([x, lerp(1080, 470 + 60 * noise1(x / 190, sd), clamp((1 - d) * 3) ** .7)]) } return [[x0, 1100], ...P, [x1, 1100]] }
shot('green', 168, (s, f) => { const p = act(f, [[0, POSE.stand], [20, X.hands, 'io'], [40, X.hands], [52, X.stamp, 'out'], [60, { ...POSE.stand, hd: -70 }, 'in'], [110, { ...POSE.stand, hd: -70 }], [130, { ...POSE.hold, hd: -84 }, 'io']]), po = stand(black, p, 610, K0, { sd: 5 })
  const G = pool(60, f); if (G) green(s, G)
  black.ln(s, [[300, FLOOR + 3], [1500, FLOOR + 5]], { sd: 4 })
  flowers(s, 7, f, 'm', i => i === 0 ? 1 : ease.back(clamp((f - 78 - i * 9) / 16)))
  if (f >= 96) { const Bc = beast({ ...cowAt, m: 0, neck: kf(f, [[96, -24], [146, -24], [164, 44, 'io']]), nod: 36, phase: 0, swing: 0, tail: Math.sin(f / 7) }); penBeast(s, Bc, { sd: 21, upto: Math.floor((f - 96) / 4) + 1, spots: f > 140 }) }
  black.figure(s, po) }, () => ({ z: 1.25, x: 980, y: 652 }))
// 7 · colour: he fills with it from the feet up, the sky comes down, the cow turns red and grows a neck
shot('colour', 216, (s, f) => { const p = act(f, [[0, { ...POSE.hold, hd: -84 }], [30, X.hands, 'io'], [56, X.hands], [70, X.crouch, 'io'], [84, X.cheer, 'out'], [150, X.cheer], [176, { ...POSE.hold, hd: -84 }, 'io']])
  const prA = mixProp(black.prop, water.prop, clamp((f - 10) / 50)), yl = lerp(FLOOR + 12, 560, ease.io(clamp(f / 46))), below = rect(-100, yl, 2000, 1200), above = rect(-100, -200, 2000, yl)
  const oilT = clamp((f - 168) / 34), prB = oilT > 0 ? mixProp(water.prop, oil.prop, ease.io(oilT)) : prA, po = stand(water, p, 610, K0, { sd: 5, prop: prB })
  const G = pool(-200, 300), H = shapes(water, po)
  s.clip(above, () => green(s, G)); s.clip(below, () => green(s, G, { holes: H }))
  black.ln(s, [[300, FLOOR + 3], [1500, FLOOR + 5]], { sd: 4 }); flowers(s, 7, f)
  // the cow: pen, then red from the tail forward, then longer in the leg and neck
  const mt = ease.io(clamp((f - 150) / 40)), Bc = beast({ ...cowAt, m: mt, neck: kf(f, [[0, 44], [118, 44], [150, -6, 'io'], [182, -40, 'back']]), nod: 36, phase: 0, swing: 0, tail: Math.sin(f / 6) * 2 }), rt = clamp((f - 118) / 34)
  if (rt < 1) penBeast(s, Bc, { sd: 21 })
  // sky from above, fields from the left: oil paint covers what the water left
  const skyT = ease.out(clamp((f - 80) / 34)), fldT = ease.io(clamp((f - 100) / 44))
  if (skyT > 0) s.clip(rag(-300, -400, 2300, lerp(-300, 462, skyT), 3, 18), () => hisWorld(s, -300, 2300, { field: 0, flowers: 0, under: 0 }))
  if (fldT > 0) s.clip(rag(-300, 404, lerp(-300, 2300, fldT), 1300, 5, 22), () => { hisWorld(s, -300, 2300, { sky: 0, under: 0 }); flowers(s, 7, f, 'cel') })
  if (rt > 0) { const xr = lerp(cowAt.x + 170, cowAt.x - 300, rt); s.clip(rect(xr, 0, 2200, 1200), () => oilBeast(s, Bc, oil, RED, { sd: 23 })) }
  if (oilT <= 0) { s.clip(above, () => black.figure(s, { ...po, prop: prA })); s.clip(below, () => { s.clear(below); water.figure(s, { ...po, prop: prA }) }) }
  else { const y2 = lerp(520, FLOOR + 20, ease.io(oilT)); s.clip(rect(-100, y2, 2000, 1200), () => water.figure(s, po)); s.clip(rect(-100, -200, 2000, y2), () => oil.figure(s, po)) } }, () => ({ z: 1.25, x: 980, y: 652 }))
// 8 · he rides, and every stretch of country is painted by somebody else
const SPEED = 30, NOSE = 1010, CUTS = [[-999, 'oil'], [48, 'black'], [96, 'water'], [144, 'pen'], [182, 'oil']]
function country(s, mode, x0, f, sd) { const sc = -f * SPEED
  if (mode === 'oil') { hisWorld(s, -400, 2400, { flowers: 0, sd: 11 }); for (let i = 0; i < 9; i++) { const x = (((i * 430 + sc * .8) % 3400) + 3400) % 3400 - 500; bloom(s, x, FLOOR + 30, 120 + 40 * hash2(i, 3), 22, { sd: i * 3, layer: 'cel' }) } }
  else if (mode === 'black') { black.ln(s, [[-100, FLOOR + 4], [960, FLOOR + 8], [2100, FLOOR + 3]], { sd: 4 }); for (let i = 0; i < 7; i++) { const x = (((i * 520 + sc) % 3200) + 3200) % 3200 - 400; if (i % 3 === 1) { const y = FLOOR; black.ln(s, [[x, y], [x + 4, y - 170]], { sd: i }); black.ln(s, [[x + 110, y], [x + 106, y - 330]], { sd: i + 1 }); black.ln(s, [[x - 6, y - 172], [x + 112, y - 166]], { sd: i + 2 }); black.ln(s, [[x + 2, y - 80], [x + 108, y - 84]], { sd: i + 3 }) } else black.flower(s, { x, y: FLOOR + 4, h: 130 + 60 * hash2(i, 5), r: 26, sd: i * 3 }) } }
  else if (mode === 'water') { green(s, rect(-200, -100, 2200, 1200), { sd: 3 + Math.floor(f / 4) % 3, holes: s.holes }); for (let i = 0; i < 6; i++) { const x = (((i * 560 + sc) % 3000) + 3000) % 3000 - 400; s.wetline([[x, FLOOR + 20], [x + 8, FLOOR - 120]], { c: '#3f6a44', w: 7, a: .7, sd: i }); s.wash(circle(x + 8, FLOOR - 140, 30, 26, 12), { c: VIOLET, a: .7, sd: i, edge: .4 }) } }
  else { for (let i = 0; i < 6; i++) { const x = (((i * 540 + sc) % 3000) + 3000) % 3000 - 400; bloom(s, x, FLOOR + 8, 120 + 50 * hash2(i, 7), 22, { sd: i * 3 }) } const Bc = beast({ x: ((1700 + sc * .35) % 2600 + 2600) % 2600 - 300, y: 720, k: 60, dir: -1, m: 0, neck: 40, phase: 0, swing: 0 }); penBeast(s, Bc, { sd: 51 }) } }
shot('ride', 192, (s, f) => { const F2 = twos(f), bob = 10 * Math.sin(F2 / 12 * TAU), o = { x: 760, y: FLOOR + 6 - Math.max(0, bob), k: HK, dir: 1, m: 1, neck: -34 + 8 * Math.sin(F2 / 12 * TAU + 1), nod: 40, phase: (F2 % 12) / 12, gait: 'run', swing: 24, tail: 3 + Math.sin(F2 / 3) }
  for (let i = 0; i < CUTS.length; i++) { const xa = i ? NOSE + (CUTS[i][0] - f) * SPEED : -500, xb = i < CUTS.length - 1 ? NOSE + (CUTS[i + 1][0] - f) * SPEED : 3000; if (xb < -300 || xa > 2300) continue; const mode = CUTS[i][1], R = [[xa + 14 * noise1(1, i), -200], [xa + 12 * noise1(2, i), 400], [xa + 16 * noise1(3, i), 1300], [xb + 16 * noise1(3, i + 1), 1300], [xb + 12 * noise1(2, i + 1), 400], [xb + 14 * noise1(1, i + 1), -200]]
    s.clip(R, () => { s.holes = mode === 'water' ? [...beastShapes(beast(o)), ...shapes(water, { ...mixPose(X.ride, X.peer, 0), x: beast(o).seat[0] - 4, y: beast(o).seat[1] + 3, k: K0 })] : null; country(s, mode, xa, f, i); mount(s, mode, o, f) }) } }, () => ({ z: 1.3, x: 940, y: 640 }))
// 9 · the paint stops. so does he
const horseAtEdge = f => ({ x: kf(f, [[0, 1020], [34, 1560, 'out']]), y: FLOOR + 6, k: HK, dir: 1, m: 1, neck: kf(f, [[0, -30], [18, -62, 'out'], [40, -44, 'io'], [70, -52]]), nod: 40, phase: f < 30 ? (twos(f) % 12) / 12 : .25, gait: f < 30 ? 'run' : 'walk', swing: f < 30 ? 24 * (1 - f / 30) : 0, rear: kf(f, [[0, 0], [16, 13, 'out'], [38, -2, 'io'], [50, 0]]), tail: kf(f, [[0, 3], [30, -2], [60, 0]]) })
shot('edge', 120, (s, f) => { hisWorld(s, -300, border()); flowersOil(s, f); mount(s, 'oil', horseAtEdge(f), f, { peer: ease.io(clamp((f - 44) / 30)) }) }, f => ({ z: lerp(1.3, 1.1, ease.io(clamp((f - 84) / 36))), x: 1570, y: 640 }))
const flowersOil = (s, f) => FLW.forEach(([x, h, r], i) => bloom(s, x, FLOOR + 20, h, r, { sd: 4 + i * 5, layer: 'cel', lean: 4 * Math.sin(f / 9 + i) }))
// the other one, on his back in bare paper, with his head to the right
const OTHER = 2620
const other = (s, f, p, x = OTHER, more = {}) => pen.figure(s, stand(pen, p, x, K0, { sd: 61, flip: 1, ...more }))
// 10 · further back: two halves
shot('split', 144, (s, f) => { hisWorld(s, -900, border()); flowersOil(s, f); mount(s, 'oil', horseAtEdge(200), f, { peer: 1 }); other(s, f, { ...POSE.back, ...wag(f) }) }, f => { const t = ease.io(clamp(f / 76)); return { z: lerp(1.1, .62, t), x: lerp(1570, 1960, t), y: lerp(640, 610, t) } })
// 11 · he gets down, kneels at the edge and holds it out. the arm that crosses is drawn the way the other side is drawn
shot('share', 192, (s, f) => { const Eg = border(); hisWorld(s, -200, Eg); flowersOil(s, f)
  oilBeast(s, beast({ x: 1300, y: FLOOR + 6, k: HK, dir: 1, m: 1, neck: kf(f, [[0, -40], [40, 46, 'io']]), nod: 36, phase: 0, swing: 0, tail: Math.sin(f / 8) * 2 }), oil, RED)
  const x = kf(f, [[0, 1560], [40, 1836, 'lin']]), st = Math.floor(f / 10) % 2, p = act(f, [[0, st ? X.walk1 : X.walk2], [40, st ? X.walk1 : X.walk2], [64, POSE.give, 'io'], [150, POSE.give], [176, { ...POSE.give, aN: [60, 20, 20], aF: [70, 30, 30] }, 'io']]), reach = kf(f, [[64, 0], [96, 1, 'io'], [150, 1], [172, 0, 'io']])
  const more = { sd: 5 }; if (f >= 64) more.aN = [lerp(40, -6, reach), lerp(10, -2, reach), 0]
  const po = stand(oil, f < 40 ? mixPose(X.walk1, X.walk2, .5 + .5 * Math.sin(f / 20 * TAU)) : p, x, K0, more)
  const J = J_(oil, po), L = [...Eg, [-900, 1800], [-900, -700]], Rr = [...Eg, [4800, 1800], [4800, -700]]
  s.clip(L, () => oil.figure(s, po)); s.clip(Rr, () => pen.figure(s, { ...po, prop: oil.prop }))
  // the other: hears something, sits up, comes over on his knees, takes it
  const ox = kf(f, [[0, OTHER], [96, OTHER], [140, OTHER - 478, 'io']]), q = act(f, [[0, { ...POSE.back, ...wag(f) }], [58, { ...POSE.back, ...wag(58) }], [84, { ...POSE.sit, hd: -96, nk: -100 }, 'back'], [100, { ...POSE.sit, hd: -96, nk: -100 }], [124, POSE.crawl, 'io'], [142, POSE.give, 'io'], [160, POSE.give], [184, X.palm, 'io']]); const qo = stand(pen, q, ox, K0, { sd: 61, flip: 1 }), Jo = J_(pen, qo)
  pen.figure(s, qo)
  const held = f < 156, at = held ? J.haN : Jo.haN; if (f > 52) drop(s, at[0] + (held ? 6 : -6), at[1] - 9, 13, { layer: held && at[0] < xAt(Eg, at[1]) ? 'cel' : 'pap', sq: 1 + .06 * Math.sin(f / 4) }) }, f => ({ z: lerp(.62, 1.18, ease.io(clamp(f / 60))), x: lerp(1960, 1990, ease.io(clamp(f / 60))), y: lerp(610, 690, ease.io(clamp(f / 60))) }))
// 12 · his own way: it goes up and is a sun; his half is water; and the line between the halves gives
shot('his', 264, (s, f) => { const wild = ease.io(clamp((f - 150) / 66)), Eg = border(wild, f / 30), L = [...Eg, [-900, 1800], [-900, -700]], Rr = [...Eg, [4800, 1800], [4800, -700]]
  // his half: a sea that comes in from the right, under a sun
  const seaT = ease.out(clamp((f - 84) / 60)), sx = lerp(4000, EDGE - 400, seaT), sun = ease.back(clamp((f - 60) / 30)), sy = 150
  if (seaT > 0) s.clip(Rr, () => s.clip(rect(sx, -700, 4900, 1800), () => { const st = (c, a) => ({ n: 26, a, w: 10, al: .085, c }); s.fill(rect(sx - 20, 560, 4900, 1800), { c: SEA, layer: 'cel', rough: 5, sd: 71, streak: st('#ffffff', 2) }); s.fill(rect(sx - 20, 560, 4900, 640), { c: SEA2, layer: 'cel', rough: 5, sd: 72 }); s.fill(rect(sx - 20, 930, 4900, 1800), { c: '#2f9ac4', layer: 'cel', rough: 6, sd: 73, streak: st('#ffffff', -3) })
    for (let i = 0; i < 16; i++) { const y = 690 + (i % 4) * 78 + 12 * hash2(i, 1), x = 2000 + (i * 331 + twos(f) * 5) % 1800, P = []; for (let j = 0; j <= 6; j++) P.push([x + j * 22, y + (j % 2 ? -9 : 7)]); s.pen(spline(P), { layer: 'cel', sd: i, w: 3.4, c: '#f3f0e2' }) } }))
  hisWorld(s, -900, Eg); flowersOil(s, f)
  if (sun > 0) { const c = [2760, sy]; for (let i = 0; i < 12; i++) { const a = i * 30 + twos(f) * 1.5; s.fill([polar(c, a - 5, 190 * sun), polar(c, a, 330 * sun), polar(c, a + 5, 190 * sun)], { c: HIS, layer: 'cel', rough: 2, sd: i }) } oil.paint(s, circle(c[0], c[1], 160 * sun, 150 * sun, 30), SUN, 81); s.fill(circle(c[0], c[1], 62 * sun, 58 * sun, 20), { c: VIOLET, layer: 'cel', rough: 2, sd: 83 }) }
  // the horse comes down to the water; the first one sits where the edge was
  const hx = kf(f, [[0, 1300], [150, 1300], [214, 1640, 'io']]); oilBeast(s, beast({ x: hx, y: FLOOR + 6, k: HK, dir: 1, m: 1, neck: kf(f, [[0, 46], [140, 46], [160, -34, 'io'], [214, -30], [236, -18, 'io']]), nod: 36, phase: f > 150 && f < 214 ? ((twos(f) % 24) / 24) : 0, gait: 'walk', swing: f > 150 && f < 214 ? 18 : 0, tail: Math.sin(f / 8) * 2 }), oil, RED)
  oil.figure(s, stand(oil, act(f, [[0, { ...POSE.give, aN: [60, 20, 20], aF: [70, 30, 30] }], [40, { ...POSE.sit, hd: -100, nk: -104, sp: [-96, -92] }, 'io'], [264, { ...POSE.sit, hd: -124, nk: -108, sp: [-100, -96] }]]), 1836, K0, { sd: 5 }))
  // the other: looks at it, winds up, throws; and takes colour from his own sun
  const q = act(f, [[0, X.palm], [14, POSE.stand, 'io'], [26, X.wind, 'io'], [38, X.toss, 'out'], [96, X.toss], [120, { ...POSE.stand, hd: -110 }, 'io'], [176, { ...POSE.stand, hd: -110 }], [200, X.cheer, 'back']]), yT = clamp((f - 96) / 34), qo = stand(pen, q, OTHER - 478, K0, { sd: 61, flip: 1 })
  if (yT <= 0) pen.figure(s, qo); else if (yT >= 1) oil.figure(s, { ...qo, skin: HIS, headc: '#e9742c' }); else { const y2 = lerp(560, FLOOR + 30, yT); s.clip(rect(1900, y2, 4800, 1800), () => pen.figure(s, qo)); s.clip(rect(1900, -700, 4800, y2), () => oil.figure(s, { ...qo, skin: HIS, headc: '#e9742c', prop: pen.prop })) }
  if (f < 30) { const Jo = J_(pen, qo); drop(s, Jo.haN[0] - 6, Jo.haN[1] - 9, 13) } else if (f < 62) { const t = (f - 30) / 32, Jo = J_(pen, stand(pen, X.toss, OTHER - 478, K0, { flip: 1 })); drop(s, lerp(Jo.haN[0], 2760, t), lerp(Jo.haN[1] - 20, sy, ease.out(t)), 13 + 10 * t) }
  // a fish, because it is his sea
  if (f > 132 && f < 196) { const t = (f - 132) / 64, x = lerp(3050, 2480, t), y = 700 - 330 * Math.sin(Math.PI * t), a = Math.atan2(-330 * Math.PI * Math.cos(Math.PI * t), -570), c = Math.cos(a), n = Math.sin(a), body = [[-70, 0], [-30, -30], [40, -24], [78, 0], [40, 24], [-30, 30]], tailP = [[-62, 0], [-112, -32], [-100, 0], [-112, 32]], T2 = P => spline(P.map(([u, v]) => [x - (u * c - v * n), y - (u * n + v * c)]), true, 5); oil.paint(s, T2(tailP), '#e9742c', 91); oil.paint(s, T2(body), HIS, 93); oil.line(s, closed(T2(body)), 95) }
}, f => ({ z: lerp(1.18, .7, ease.io(clamp(f / 70))), x: lerp(1990, 2020, ease.io(clamp(f / 70))), y: lerp(690, 600, ease.io(clamp(f / 70))) }))

export const SHOTS = S; let t = 0; for (const q of S) { q.at = t; t += q.frames }
export const TOTAL = t
export function render(s, F, k = 1) { F = Math.max(0, Math.min(TOTAL - 1, Math.round(F))); let q = S[0]; for (const x of S) if (F >= x.at) q = x; const f = F - q.at; s.boil = Math.floor(F / 3); s.begin(pen, { k, cam: q.cam(f), sd: 1 }); q.draw(s, f); s.end(); return q.id }
