// the film, the film. The colour storyboard (storyboard 5, A) set in motion: every shot is one of its pictures, and the picture is the key.
// A shot draws the whole frame for a picture number f. Most of it is on twos; a shot says where it is on ones.
// Timing: things arrive fast and take their time to stop (E.out), fall with nothing, nothing, gone (E.in), and a body always goes
// the wrong way first (anticipation), too far (overshoot) and swings out (wob, spring).
import { POSE, mirror } from './engine/poses.js'
import { TAU, RAD, lerp, clamp, hash2, noise1, rng, spline, polar, mix2, add, mul, dir, circle, cut, pointAt, len } from './engine/k.js'
import { joints } from './engine/rig.js'
import { expr, VIO, A, closed } from './engine/styles.js'
import { phone, hose, bigHand, wallPath, bump, spike, shake, sum, coil, ticks, windowPath } from './engine/props.js'
import { write } from './engine/script.js'
import { FPS, E, kf, twos, wob, spring, prog, mixPose, act, mixV } from './engine/anim.js'
import { J_, sq, held, fromAbove, inset } from './boards.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, vstem, violet, word, bonk, SQH } from './kit.js'
import { addAct2 } from './film2.js'
import { addAct3 } from './film3.js'
export { FPS }

const S = []
const shot = (id, frames, draw, o = {}) => S.push({ id, frames, draw, ...o })
// =================================================================================================== I · one thing
// 1 · nothing, and him. The foot is the beat: up fast, down slowly, twice a second
shot('white', 72, (s, st, f) => { const u = (f % 12) / 12, w = 16 * (u < .25 ? E.out(u / .25) : 1 - E.io((u - .25) / .75))
  fig(s, put(P('back', { lF: [-50, -8 - w * .35, -78 - w * 1.5] }), { x: 430, floor: 990, k: 24, sd: 3 })) })
// 2 · not sad, just nothing to do: calves in the air, eyes off to where nothing is
shot('bored', 60, (s, st, f) => { const w = Math.sin(TAU * f / 44), v = Math.sin(TAU * f / 44 + 1.4), sink = prog(f, 38, 54)
  fig(s, put(P('belly', { lN: [180, -74 + 16 * w, -150 + 24 * w], lF: [181, -104 - 16 * v, -172 - 24 * v], nk: -50 + 5 * sink, hd: -66 + 9 * sink, gaze: kf(f, [[0, [0, 0]], [16, [0, 0]], [28, [.11, .02], 'out'], [72, [.12, .03]]]), blink: f >= 36 && f < 40 ? 1 : 0 }), { x: 500, floor: 944, k: 104, sd: 5 })) })
// 3 · something is coming. He hears it before he sees it: the head goes down first, then all the way back
shot('whistle', 48, (s, st, f) => { const B0 = P('belly', { gaze: [.1, 0] }), po = act(f, [[0, B0], [8, B0], [12, P('belly', { nk: -44, hd: -56, gaze: [.1, -.1] }), 'io'], [22, P('lookup', { gaze: [.14, 0] }), 'back'], [48, P('lookup', { gaze: [.14, 0], hd: -118 }), 'lin']])
  const r = fig(s, put(po, { x: 560, floor: 1034, k: 50, sd: 7 })), x = 594 + 34, t = prog(f, 2, 47, 'in'), y = lerp(-90, 700, t), v = 16 + 120 * t
  phone(s, st, { x, y, a: -66 + 24 * t, h: 36, sd: 3, screen: 0 }); for (let i = 0; i < 3; i++) ln(s, [[x - 16 + i * 14, y - 44 - (i % 2) * 8], [x - 18 + i * 14, y - 44 - v]], { sd: 20 + i, drift: .2, once: 1 }) })
// 4 · from above it, long enough to read. Then it is gone, down to him
shot('above', 52, (s, st, f) => { const d = prog(f, 0, 44, 'lin'), g = prog(f, 42, 52, 'in'), x = lerp(640, 690, d) + 600 * g, y = lerp(470, 500, d) + 270 * g, h = lerp(820, 780, d) * (1 - .78 * g), a = lerp(-76, -71, d) + 40 * g
  fromAbove(s, st, { x: 1300, y: 770, k: 34, a: -28 + 2.5 * Math.sin(f / 5), sd: 5 })
  for (let i = 0; i < 4; i++) { const o = (f * 26 + i * 97) % 300; ln(s, [[250 + i * 120 - o * .55, 60 + i * 14 - o], [150 + i * 120 - o * .55, -110 + i * 14 - o]], { sd: 30 + i, drift: .3, once: 1 }) }
  phone(s, st, { x, y, a, h, sd: 9, text: g < .35 ? { lines: ['what do', 'you want', 'to build ?'], top: 150 * h / 820 } : null, screen: 1 }) })
// 5 · bonk. Squash on three pictures, then the rest of him goes up stiff as a board, over, and down flat. Both eyes leave the head and come back
const HC1 = (() => { const p = put({ ...SQH, ...morph(1, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }) }, { x: 720, floor: 968, k: 100, sd: 9 }); return joints(p, st.prop).hc })()
shot('bonk', 36, (s, st, f) => bonk(s, f, { hc: HC1 }), { ones: f => f < 16, cam: f => shakeCam(f, 3, 16) })
// 6 · something is there that was not. The line comes out of the phone, takes its time along the floor, and stands up
shot('far', 70, (s, st, f) => { const y0 = 736, k = 46, rub = Math.sin(TAU * f / 9), look = prog(f, 54, 62, 'back')
  const po = put(P('belly', { aN: [-95 + 5 * rub * (1 - look), -30 + 9 * rub * (1 - look), 20], len: { ua: 1.0, fa: .9 }, nk: -50 - 8 * look, hd: -66 - 10 * look, gaze: [.05 + .08 * look, .04] }), { x: 130, floor: y0, k, sd: 7 }), r = fig(s, po), J = r.J, hc = J.hc
  if (look < .5) ln(s, Array.from({ length: 26 }, (_, i) => polar([hc[0] - k * .1, hc[1] - k * 1.25], i * 42 + f * 30, 3 + i * .9)), { sd: 60, drift: .2, w: st.pen * .8 })
  const p = phone(s, st, { x: J.haF[0] + k * 1.5, y: y0 - k * .3, a: -6, h: k * 1.0, sd: 5 }), t = p.top, vx = 1776, lp = (x, q) => [[x - q * 1.4, y0 - 4], [x + q * .2, y0 - q * .2], [x + q, y0 - q * 1.1], [x + q * .2, y0 - q * 2], [x - q * .6, y0 - q * 1.1], [x + q * .1, y0 - q * .2], [x + q * 1.6, y0 - 4]]
  const T = spline([t, [t[0] + 26, t[1] - 22], [t[0] + 50, t[1] - 6], [t[0] + 30, t[1] + 12], [t[0] + 60, t[1] + 20], [560, y0 - 4], ...lp(760, 44), [980, y0 - 6], ...lp(1220, 30), [1480, y0 - 5], [vx - 60, y0 - 3], [vx, y0]], false, 10)
  st.thread(s, part(T, prog(f, 6, 44, 'io')), { sd: 9 }); violet(s, { C: vstem(vx, y0, 150, 36), u: prog(f, 43, 51, 'outX'), o: E.back(clamp((f - 49) / 8)) * (1 + .12 * wob(f - 57, 3, 5)), r: 36, sd: 4 }) })
// 7 · he pulls at the line: forward first, then back as far as he goes. It comes off the floor and rings
shot('tug', 44, (s, st, f) => { const y0 = 736, k = 46, vx = 1776, sit = P('sitlook', { lN: [-10, 34, -70], lF: [4, 22, -74], gaze: [.02, .1] }), fwd = { ...sit, sp: [-78, -70], nk: -62, hd: -54, aN: [10, 6, 0], aF: [20, 12, 0] }, back = { ...sit, sp: [-128, -122], nk: -112, hd: -100, aN: [-8, 2, 0], aF: [2, 8, 0] }
  const tight = prog(f, 12, 17, 'outX'), ring = wob(f - 17, 7, 4), po = put({ ...act(f, [[0, sit], [5, sit], [12, fwd, 'io'], [18, back, 'back'], [44, back]]), ...morph(tight, 1.14) }, { x: 250, floor: y0, k, sd: 7 }), r = fig(s, po), p = held(s, st, r.J, 'N', { size: 1.0 })
  const bow = tight * (1 + .5 * ring), Sv = [[vx, y0], [vx - 6 * bow, y0 - 60], [vx - 50 * bow, y0 - 126], [vx - 110 * bow, y0 - 150 + 8 * (1 - bow)], [vx - 150 * bow + 30 * (1 - tight), y0 - 122 - 20 * (1 - tight)]], mid = [lerp(p.top[0], vx, .5), lerp(y0 - 3, lerp(p.top[1], y0, .5) + 10, tight) + 26 * ring * tight]
  st.thread(s, spline([p.top, [lerp(p.top[0], vx, .2), lerp(y0 - 3, lerp(p.top[1], y0, .2), tight) + 12 * ring * tight], mid, [vx - 40, y0 - 4], [vx, y0]], false, 8), { sd: 9 }); violet(s, { C: Sv, r: 36, sd: 4, turn: -50 * tight })
  if (tight > .5 && f < 30) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[vx - 150 + d * (62 + i * 16), y0 - 150 - i * 22], [vx - 150 + d * (80 + i * 16), y0 - 164 - i * 26]], { sd: 40 + i + d, drift: .2, once: 1 }) })
// 8 · and is pulled in: the phone takes its line back and him with it. Not one step walked; he stops with his nose
shot('zip', 32, (s, st, f) => { const y0 = 736, k = 46, vx = 1776, go = prog(f, 5, 15, 'io'), stop = prog(f, 14, 18, 'out'), x = lerp(300, 1290, go) + 26 * wob(f - 15, 4, 6), str = f < 5 ? 1 : 1 + .75 * Math.sin(Math.PI * clamp((f - 5) / 11)) ** .7 - .3 * stop * Math.exp(-(f - 15) / 3)
  const sitB = { ...P('sitlook', { lN: [-10, 34, -70], lF: [4, 22, -74], gaze: [.02, .1] }), sp: [-128, -122], nk: -112, hd: -100, aN: [-8, 2, 0], aF: [2, 8, 0] }, ram = P('ram', { nk: -40, hd: -52, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] })
  let r; if (f < 5) r = fig(s, put({ ...act(f, [[0, sitB], [2, { ...sitB, sp: [-142, -138], nk: -128, hd: -120, mouth: 'O' }, 'out'], [5, ram, 'in']]), ...morph(clamp(f / 5), 1.5, { ua: 2.3, fa: 2.2 }) }, { x: lerp(250, 300, E.in(f / 5)), floor: y0, k, sd: 7 }))
  else r = fig(s, { ...ram, mouth: go < 1 ? 'O' : 'o', ...sq(st, Math.max(.7, str), { th: lerp(1.75, 2.9, go * (1 - stop)), sh: lerp(1.7, 2.9, go * (1 - stop)), ua: 1.5 + .7 * go * (1 - stop), fa: 1.4 + .7 * go * (1 - stop) }), x, y: y0 - k * .62, k, sd: 7 })
  const p = held(s, st, r.J, 'N', { size: 1.0 }), lean = -40 * wob(f - 15, 3, 5) + 26; st.thread(s, [p.top, [vx - 30, y0 - 5], [vx, y0]], { sd: 9 }); violet(s, { C: vstem(vx, y0, 150, 36, lean), r: 36, sd: 4 })
  if (f >= 5 && f < 20) { speed(s, x - 560 - 300 * (1 - go), y0 - 30, 5, 300 * Math.sin(Math.PI * clamp((f - 5) / 14)), { dy: -34, sd: 2 }); for (const [dx, q] of [[0, 16], [-100, 22], [-190, 14]]) ln(s, circle(250 + dx + 60 * go, y0 - 14 - 30 * go, q * (1 + go), q * .7 * (1 + go), 14), { sd: 70 + dx, drift: .3, once: 1 }) } }, { ones: f => f < 20 })
// 9 · as near as he can get. It turns its head to him, and nods
shot('flower', 52, (s, st, f) => { const k = 150, po = put(P('nose', { blink: f >= 34 && f < 38 ? 1 : 0 }), { x: 180, floor: 938, k, sd: 11 }), J = J_(st, po); phone(s, st, { x: J.elF[0] + k * .95, y: 938 - k * .2, a: -4, h: k * .9, sd: 5 }); fig(s, po)
  const vx = J.hc[0] + 2.9 * k, turn = kf(f, [[0, 1], [10, 1], [14, 1.25, 'io'], [24, -1, 'back'], [52, -1]]), nod = 18 * wob(f - 30, 2.2, 4)
  violet(s, { C: vstem(vx, 938, 938 - J.hc[1] - 30 - nod, 62, 6, turn), r: 62, sd: 6, turn: 26 * (turn + 1) }) })
// 10 · he touches it, once: one finger, carefully. It leans away, wobbles, comes back
const stemOf = (vx, y0, tip, b) => mixP([[vx, y0], [vx + 2, lerp(y0, tip[1], .55)], [vx + 4, tip[1] + 4], [vx + 2, tip[1] - 110], [vx + 14, tip[1] - 200], [vx + 46, tip[1] - 196]], [[vx, y0], [vx + 2, lerp(y0, tip[1], .55)], [tip[0] + 10, tip[1] + 4], [tip[0] + 70, tip[1] - 90], [tip[0] + 150, tip[1] - 120], [tip[0] + 200, tip[1] - 80]], b)
shot('flick1', 34, (s, st, f) => { const k = 124, y0 = 950, reach = prog(f, 0, 9, 'io'), po = put(P('point', { aN: mixV([-40, -52, -60], [-22, -16, -12], reach) }), { x: 130, floor: y0, k, sd: 13 }), r = fig(s, po), J = r.J, T1 = (() => { const q = put(P('point', { aN: [-22, -16, -12] }), { x: 130, floor: y0, k, sd: 13 }), Jq = J_(st, q); return polar(Jq.haN, Jq.hdirN, k * .66) })(), vx = T1[0] - 4
  const b = f < 9 ? 0 : E.out(clamp((f - 9) / 4)) * (.55 + .45 * Math.cos(TAU * 2.4 * (f - 9) / FPS)) * Math.exp(-(f - 13) / 14 * (f > 13 ? 1 : 0)) + 0
  violet(s, { C: stemOf(vx, y0, T1, clamp(b, -.3, 1.1)), r: 54, sd: 6, turn: 24 * b }); if (b > .5) for (let i = 0; i < 3; i++) ln(s, spline([[T1[0] + 290 + i * 26, T1[1] - 160], [T1[0] + 308 + i * 26, T1[1] - 90], [T1[0] + 290 + i * 26, T1[1] - 20]]), { sd: 40 + i, drift: .3, once: 1 }) })
// 11 · twice: a real flick. It goes over as far as a stem can go, and comes back all the way into his face
shot('flick2', 50, (s, st, f) => { const k = 124, y0 = 950, base = P('point', { aN: [-22, -16, -12] }), curl = P('point', { aN: [-66, -96, -110], hd: -52 }), out = P('point', { aN: [-16, -8, -4] }), hit = P('point', { aN: [-40, -52, -60], nk: -64, hd: -100, hand: { N: 'none' } })
  const po = put({ ...act(f, [[0, base], [7, curl, 'io'], [9, out, 'outX'], [14, out], [17, hit, 'outX'], [30, hit], [44, P('point', { aN: [-40, -52, -60] }), 'io']]), blink: f >= 16 && f < 36 ? 1 : 0 }, { x: 130, floor: y0, k, sd: 13 }), r = fig(s, po), J = r.J
  const q = put(hit, { x: 130, floor: y0, k, sd: 13 }), Jq = J_(st, q), face = polar(Jq.hc, Jq.hd + 90, k * .46), vx = Jq.hc[0] + k * 2.5, R = [[vx, y0], [vx + 8, y0 - k * 1.1], [vx + 6, y0 - k * 2.0], [vx + 16, y0 - k * 2.6], [vx + 44, y0 - k * 2.5]], B = [[vx, y0], [vx + 30, y0 - k * 1.0], [vx + k * 1.1, y0 - k * 1.7], [vx + k * 2.3, y0 - k * 1.5], [vx + k * 2.9, y0 - k * .9]], Fc = [[vx, y0], [vx + 8, y0 - k * 1.1], [vx - k * .5, y0 - k * 2.1], [face[0] + k * .9, face[1] - k * .5], [face[0] + k * .36, face[1]]]
  const C = f < 9 ? R : f < 13 ? mixP(R, B, E.outX((f - 9) / 4)) : f < 17 ? mixP(B, Fc, E.in((f - 13) / 4)) : f < 30 ? Fc : mixP(Fc, R, clamp(E.out((f - 30) / 8) * (1 + .35 * wob(f - 34, 2.6, 4)), -.2, 1.3))
  violet(s, { C, r: 54, sd: 6, turn: f < 13 ? 0 : f < 30 ? 80 : 80 * (1 - E.out(clamp((f - 30) / 8))), leafAt: [.12] })
  if (f >= 17 && f < 24) ticks(s, st, [face[0] + 20, face[1]], k * .66, k * (.96 + (f - 17) * .06), 6, { a0: -80, a1: 80, sd: 31 }); if (f >= 9 && f < 16) for (let i = 0; i < 2; i++) ln(s, spline([[vx + k * (1.5 - i * .3), y0 - k * (1.0 + i * .5)], [vx + k * (.9 - i * .2), y0 - k * (2.3 + i * .3)], [vx - k * (.3 + i * .1), y0 - k * (2.8 + i * .3)]]), { sd: 44 + i, drift: .4, once: 1 }) }, { ones: f => f >= 6 && f < 20 })
// 12 · taller. The one word. Anticipation: the violet ducks, its stem a spring, its head flat on top, and shakes
shot('duck', 30, (s, st, f) => { const k = 124, po = put(P('talk', { say: f >= 4 && f < 18 ? 1 : 0, mouth: f >= 4 && f < 18 ? (f % 4 < 2 ? 'O' : 'o') : 0, nk: -30, hd: -52 }), { x: 150, floor: 950, k, sd: 13 }), r = fig(s, po), J = r.J, x = J.hc[0] + k * 1.7
  held(s, st, J, 'N', { size: .95 }); word(s, 'taller', J.hc[0] - k * .2, J.hc[1] - k * 1.55, 34, prog(f, 4, 16, 'lin'), { sd: 5 })
  const d = prog(f, 12, 22, 'io'), sh = f >= 22 ? (f % 2 ? 5 : -5) : 0, top = [x + 6 + sh, 950 - k * lerp(2.3, 1.0, d)]; st.violet(s, { stem: coil([x, 950], top, 5, k * .2 * d + .5), r: k * .5, sd: 8, leaves: 0, flat: lerp(1, .45, d) })
  if (d > .9) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[top[0] + e * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + e * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + e, drift: .2, once: 1 }) }, { ones: f => f >= 22 })
// 13 · and then it goes: straight up and out, and the tall letters with it. It takes him under the chin
shot('taller', 50, (s, st, f) => { const lie = P('talk', { nk: -30, hd: -52 }), bw = P('bowled', { mouth: 'O' }), fly = { ...bw, sp: [-112, -124], lN: [-70, -80, -150], lF: [-48, -58, -130] }, w = 14 * wob(f - 12, 2.4, 3)
  const a = act(f, [[0, lie], [2, lie], [7, fly, 'outX'], [14, { ...bw, lN: [bw.lN[0] + w, bw.lN[1] + w, bw.lN[2]], lF: [bw.lF[0] - w, bw.lF[1] - w, bw.lF[2]] }, 'back'], [50, bw]]), L = kf(f, [[0, 0], [2, 0], [7, 1.25, 'outX'], [14, 1, 'io']])
  fig(s, put({ ...(f >= 14 ? { ...bw, lN: [bw.lN[0] + w, bw.lN[1] + w * 1.5, bw.lN[2]], lF: [bw.lF[0] - w, bw.lF[1] - w * 1.5, bw.lF[2]] } : a), len: { ua: lerp(1.5, 1.9, L), fa: lerp(1.4, 1.8, L), th: lerp(1.75, 2.1, L), sh: lerp(1.7, 2.1, L) } }, { x: 560, floor: 986, k: 54, sd: 13 }))
  word(s, 'taller', 800, 700, 40, 1, { sd: 5, tall: kf(f, [[0, 1], [2, 1], [9, 3.6, 'outX'], [16, 3.3, 'io']]) + .12 * wob(f - 16, 3, 4) })
  // the phone: out of his hand, up, round, and down again beside him
  const t = prog(f, 2, 44, 'lin'), py = 900 - 600 * 4 * t * (1 - t) + 60 * t, px = lerp(640, 420, t); if (f >= 2) { phone(s, st, { x: px, y: Math.min(py, 950), a: -128 - 500 * t, h: 66, sd: 3 }); if (f < 12) ticks(s, st, [px, py], 52, 76, 3, { a0: 60, a1: 120, sd: 51 }) }
  const u = kf(f, [[0, .22], [2, .24], [9, 1, 'outX']]), Sx = 4 * wob(f - 9, 2, 3) * 10; violet(s, { C: [[1190, 986], [1184 + Sx, 700], [1196 - Sx, 380], [1190, -200]], u, o: 0, r: 24, sd: 8 }); const lf = [.18, .36, .56].filter((a, i) => f > 12 + i * 4)
  if (f > 9) st.violet(s, { stem: spline([[1190, 986], [1184 + Sx, 700], [1196 - Sx, 380], [1190, -200]], false, 10), r: 24, sd: 8, leaves: lf.length, leafAt: lf })
  if (f >= 2 && f < 16) for (let i = 0; i < 5; i++) { const x = 1190 + (i % 2 ? 1 : -1) * (46 + 18 * (i % 3)), y = 120 + i * 150 - (f - 2) * 40 * (i % 2 ? 1 : .6); ln(s, [[x, y], [x + 2, y + 70 + 20 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) } }, { ones: f => f < 16 })
// 14 · how tall? The window comes in from the full picture, holds, and lets go again
shot('howtall', 64, (s, st, f) => { const u = f < 36 ? prog(f, 2, 16, 'io') : 1 - prog(f, 52, 64, 'io'), W = mixV([-60, -60, 2040, 1200], [830, 14, 260, 1052], u), sway = 14 * Math.sin(TAU * f / 60)
  inset(s, { clip: W }, () => inset(s, { x: 830, y: 14, z: .5, far: 1 }, () => { const F = 2080, po = put(P('sit', { hd: -158 - 14 * prog(f, 18, 34), nk: -112 - 8 * prog(f, 18, 34) }), { x: 170, floor: F, k: 18, sd: 15 }), r = fig(s, po); phone(s, st, { x: r.J.knN[0] - 5, y: r.J.knN[1] - 11, a: -30, h: 22, sd: 3, screen: 0 })
    st.violet(s, { stem: spline([[330, F], [318 + sway * .3, 1560], [338 + sway * .7, 1040], [322 + sway, 520], [334 + sway * 1.3, 190], [330 + sway * 1.4, 150], [352 + sway * 1.4, 164]]), r: 20, sd: 9, leaves: 4, leafAt: [.08, .22, .4, .6] }) }))
  if (u > .02) ln(s, closed(windowPath(W).map(p => [p[0], p[1], 1])), { sd: 5, drift: 2.2 }) })

addAct2({ shot, S }); addAct3({ shot, S })
// =================================================================================================== the film
export const SHOTS = S; let t = 0; for (const q of S) { q.at = t; t += q.frames }
export const TOTAL = t
export function shotOf(F) { let q = S[0]; for (const x of S) if (F >= x.at) q = x; return q }
const frameOf = (q, F) => { const f = F - q.at; return q.ones && q.ones(f) ? f : twos(f) }
export const keyOf = F => { F = clamp(Math.round(F), 0, TOTAL - 1); const q = shotOf(F); return q.id + ':' + frameOf(q, F) }
export function render(s, F, k = 1) { F = clamp(Math.round(F), 0, TOTAL - 1); const q = shotOf(F), f = frameOf(q, F); s.boil = (q.at + f) >> 1; s.begin(st, { k, cam: q.cam ? q.cam(f) : null, sd: 1 }); q.draw(s, st, f); s.end(); return q.id }
