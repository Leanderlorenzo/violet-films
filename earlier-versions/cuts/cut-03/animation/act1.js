// I · one thing. Five shots, and no cut that the eye has to look for:
// bored · the phone above him · it lands (same picture as the first) · wide: the line, the violet, he pulls and is pulled · close: he and the violet
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, resample, len } from './engine/k.js'
import { phone, coil, ticks } from './engine/props.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, held } from './boards.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, SQH, cue, armTo, vrod } from './kit.js'

// ---- the first picture: on his belly, chin in his hand, calves in the air. They swing once in four beats, and not together
const BX = 500, BF = 944, BK = 104
const calves = f => { const w = Math.sin(TAU * f / 48), v = Math.sin(TAU * f / 48 + 1.4); return { lN: [180, -74 + 16 * w, -150 + 24 * w], lF: [181, -104 - 16 * v, -172 - 24 * v] } }
const SUNK = { sp: [-4, -21], nk: -44, hd: -56, aN: [80, -70, -66], gaze: [.12, .03] }
const FLAT = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
const dizzy = (s, c, k, f) => ln(s, Array.from({ length: 26 }, (_, i) => polar(c, i * 42 + f * 22, (3 + i * .9) * k / 46)), { sd: 60, drift: .2, w: st.pen * .8 })
const gentle = t => 1 - (1 - clamp(t)) ** 1.8

export function addAct1({ shot }) {
  // 1 · not sad, just nothing to do. He breathes in once and lets it out, and sinks a little further into his hand
  shot('bored', 84, (s, st, f) => { const br = kf(f, [[0, 0], [22, 0], [36, -1, 'io'], [56, 1, 'io']]), up = Math.max(0, -br), dn = Math.max(0, br)
    fig(s, put(P('belly', { ...calves(f), sp: [-4, -24 - 4 * up + 3 * dn], nk: -50 - 5 * up + 6 * dn, hd: -66 - 4 * up + 10 * dn, aN: [80, -74 + 4 * dn, -70 + 4 * dn], gaze: kf(f, [[0, [0, 0]], [10, [0, 0]], [22, [.11, .02], 'out'], [84, [.12, .03]]]), blink: (f >= 56 && f < 61) || (f >= 76 && f < 79) ? 1 : 0 }), { x: BX, floor: BF, k: BK, sd: 5 })) })
  for (const f of [0, 24, 48, 72]) cue('bored', f, 'tock', { hi: (f / 24) % 2 })
  cue('bored', 36, 'sigh', { d: 22 })

  // 2 · above him, long enough to read. He lies exactly as we left him. Then it goes down to him
  shot('above', 60, (s, st, f) => { const po = put(P('belly', { ...calves(84 + f), ...SUNK }), { x: 1150, floor: 850, k: 30, sd: 5 }), hc = J_(st, po).hc
    const d = prog(f, 0, 48, 'lin'), g = prog(f, 45, 60, 'in'), x = lerp(lerp(640, 690, d), hc[0] + 14, g), y = lerp(lerp(470, 500, d), hc[1] - 110, g), h = lerp(820, 780, d) * (1 - .88 * g), a = lerp(-76, -71, d) + 58 * g
    fig(s, po)
    for (let i = 0; i < 4; i++) { const o = (f * 26 + i * 97) % 300; ln(s, [[250 + i * 120 - o * .55, 60 + i * 14 - o], [150 + i * 120 - o * .55, -110 + i * 14 - o]], { sd: 30 + i, drift: .3, once: 1 }) }
    phone(s, st, { x, y, a, h, sd: 9, text: g < .3 ? { lines: ['what do', 'you want', 'to build ?'], top: 150 * h / 820 } : null, screen: 1 }) })
  cue('above', 0, 'fall', { d: 72 })                                     // a whistle that comes down, into the next shot

  // 3 · the same picture as the first. He hears it, looks up, and it lands. Squash on three pictures; the rest of him goes up stiff as a board,
  //     over, and down flat. Both eyes leave the head and come back. The phone comes off him, round once, and down beside him. Then something comes out of it
  const SQM = morph(1, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), HL = J_(st, put(P('lookup'), { x: BX, floor: BF, k: BK, sd: 5 })).hc, HCb = [HL[0] + .5 * BK, J_(st, put({ ...SQH, ...SQM }, { x: 0, floor: BF, k: BK, sd: 9 })).hc[1]], FLR = BF - BK * .27
  shot('bonk', 96, (s, st, f) => { const L = 12, g = f - L, k = BK
    if (g < 0) { const B0 = P('belly', { ...calves(144 + f), ...SUNK }), LK = P('lookup', { gaze: [.14, -.05], hd: -120, eyeR: 1.35, mouth: 'o' }), po = put(act(f, [[0, B0], [3, B0], [8, LK, 'back'], [12, LK]]), { x: BX, floor: BF, k, sd: 5 }); fig(s, po)
      if (f >= 8) { const y = lerp(-300, HL[1] - k * 1.8, ((f - 8) / 4) ** .9); phone(s, st, { x: HL[0] + 6, y, a: -86, h: k * 2.3, w: k * .42, sd: 5, screen: 0 }); for (let i = 0; i < 4; i++) ln(s, [[HL[0] - 60 + i * 40, y - k * 1.4], [HL[0] - 62 + i * 40, y - k * 3.6]], { sd: 20 + i, drift: .2, once: 1 }) } return }
    const up = { ...SQH, sp: [70, 62], nk: 30, lN: [-118, -112, -114], lF: [-104, -108, -104], aN: [2, -2, 0], aF: [10, 2, 0] }, over = { ...SQH, sp: [22, 14], nk: 6, lN: [-164, -158, -160], lF: [-152, -156, -150] }
    const a = act(g, [[0, SQH], [3, SQH], [8, up, 'outX'], [11, up], [19, FLAT, 'in'], [22, over, 'out'], [26, FLAT, 'in'], [90, FLAT]]), u = kf(g, [[0, 1], [3, 1], [8, .3, 'out'], [22, 0, 'io']])
    const po = pin({ ...a, ...morph(u, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: g < 15 ? 'none' : undefined, blink: (g >= 15 && g < 19) || (g >= 36 && g < 42) ? 1 : 0 }, HCb, k, 9), r = fig(s, po), h = r.J.hc
    // the phone: bent over his head, off it, round once, down beside him, one small hop, and still
    const t = prog(g, 3, 21, 'lin'), t2 = clamp((g - 21) / 8), sh = g >= 44 && g < 50 ? Math.sin(g * 2.6) : 0
    const px = h[0] + 4 + 440 * t + 40 * sstep(t2) + 2 * sh, py = g < 3 ? h[1] - k * .47 : g < 21 ? Math.min(FLR, h[1] - k * .47 - k * 3.2 * t * (1 - t) * 1.6 + (FLR - (h[1] - k * .47)) * E.in(t)) : FLR - 46 * 4 * t2 * (1 - t2)
    const ph = phone(s, st, { x: px, y: py, a: (g < 21 ? -4 - 364 * E.out(t) : -368 + 8 * sstep(t2)) + 3 * sh, h: k * 1.6, w: k * .52, bend: g < 3 ? .075 : 0, sd: 5, screen: 0 })
    if (g < 5) ticks(s, st, [h[0] + 8, h[1] - k * .6], k * .62, k * (1.02 + g * .1), 7, { a0: -160, a1: -20, sd: 31 })
    if (g >= 21 && g < 25) ticks(s, st, [px, FLR + 20], 60, 84, 4, { a0: -150, a1: -30, sd: 33 })
    if (g < 15) for (const [i, [du, dv]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const q = g / 15, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (g >= 27 && g < 84) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, g)
    // the line: a curl out of the top of the phone, then off along the floor, faster and faster, and out of the picture
    if (g >= 50) { const p0 = ph.top, y = BF - 4, T = spline([p0, [p0[0] + 34, p0[1] - 30], [p0[0] + 66, p0[1] - 8], [p0[0] + 40, p0[1] + 16], [p0[0] + 96, y], [p0[0] + 260, y - 2], [1480, y + 2], [1560, y - 44], [1600, y - 100], [1556, y - 138], [1512, y - 86], [1580, y - 8], [1760, y + 2], [1980, y]], false, 10); st.thread(s, part(T, clamp((g - 50) / 33) ** 1.7), { sd: 9 }) } },
  { cam: f => shakeCam(f, 12, 16) })
  cue('bonk', 3, 'gasp'); cue('bonk', 12, 'bonk', { big: 1 }); cue('bonk', 15, 'boing', { up: 1 }); cue('bonk', 31, 'thud'); cue('bonk', 33, 'clack'); cue('bonk', 38, 'clack', { v: .5 }); cue('bonk', 39, 'dizzy', { d: 22 })
  cue('bonk', 56, 'rattle', { d: 6 }); cue('bonk', 62, 'sprout'); cue('bonk', 62, 'draw', { d: 34 })

  // 4 · wide. The line takes its time along the floor and stands up. He comes round, sees it, gets to his knees, picks the phone up and pulls:
  //     carefully, then forward and back with all he has. The violet bends, holds, and lets go. He is pulled in without one step, arms first
  const y0 = 736, K4 = 46, VX = 1716, X0 = 230, STEM = 150, R4 = 36
  const lp = (x, q) => [[x - q * 1.4, y0 - 4], [x + q * .2, y0 - q * .2], [x + q, y0 - q * 1.1], [x + q * .2, y0 - q * 2], [x - q * .6, y0 - q * 1.1], [x + q * .1, y0 - q * .2], [x + q * 1.6, y0 - 4]]
  const RUB = P('belly', { aN: [-95, -30, 20], lenN: { ua: 1.0, fa: .9 }, lN: [180, -40, -120], lF: [181, -70, -150] }), SEE = P('belly', { nk: -60, hd: -82, gaze: [.13, .03], eyeR: 1.3, aN: [78, 2, 0], lN: [180, -30, -110], lF: [181, -56, -140] })
  const CRAWL = P('crawl', { gaze: [.1, 0] }), KNEEL = { ...P('give'), sp: [-80, -72], nk: -64, hd: -60, aN: [56, 42, 40], aF: [70, 52, 50], gaze: [.06, .1] }, HOLD = { ...P('give'), sp: [-90, -86], nk: -84, hd: -80, aN: [20, -24, -30], aF: [30, -14, -20], gaze: [.1, .04] }
  const TEST = { ...HOLD, sp: [-98, -96], nk: -92, hd: -88, aN: [54, -70, -60], aF: [62, -56, -50] }, FWD = { ...HOLD, sp: [-66, -56], nk: -50, hd: -46, aN: [-6, 0, 0], aF: [4, 8, 0] }
  const SITB = { ...P('sitlook', { lN: [-10, 34, -70], lF: [4, 22, -74], gaze: [.02, .1] }), sp: [-128, -122], nk: -112, hd: -100, aN: [-8, 2, 0], aF: [2, 8, 0] }, SITB2 = { ...SITB, sp: [-136, -130], nk: -118, hd: -104 }
  const RAM = P('ram', { nk: -30, hd: -44, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }), NOSE = P('nose')
  const YSIT = put(SITB2, { x: 0, floor: y0, k: K4, sd: 7 }).y, XE = VX - 301, HEND = [VX - 120, y0 - 64]                      // where he comes to lie, and where his hands stop
  shot('far', 156, (s, st, f) => { const k = K4
    // ---- he
    const rub = f >= 28 && f < 46 ? Math.sin(TAU * (f - 28) / 9) : 0, a = act(f, [[0, FLAT], [18, FLAT], [28, RUB, 'back'], [46, RUB], [54, SEE, 'back'], [58, SEE], [68, CRAWL, 'io'], [78, KNEEL, 'io'], [88, HOLD, 'back'], [92, HOLD], [98, TEST, 'out'], [106, HOLD, 'io'], [115, FWD, 'io'], [120, SITB, 'outX'], [132, SITB2, 'lin']])
    const pre = { ...a }; if (rub) pre.aN = [a.aN[0] + 6 * rub, a.aN[1] + 10 * rub, a.aN[2]]
    const xb = kf(f, [[0, X0], [58, X0], [78, X0 + 46, 'io'], [115, X0 + 56, 'io'], [120, X0 + 6, 'outX']]), tight = kf(f, [[0, 0], [92, 0], [98, .4, 'out'], [106, .12, 'io'], [115, 0, 'io'], [117, 0], [120, 1, 'in']])
    let r, p, hand
    if (f < 22) { const hq = J_(st, put(FLAT, { x: X0, floor: y0, k, sd: 7 })).hc; dizzy(s, [hq[0] - k * .1, hq[1] - k * 1.25], k * .8, 84 + f) }
    if (f < 132) r = fig(s, put({ ...pre, ...(f >= 116 ? morph(prog(f, 116, 120, 'out'), 1.14) : {}) }, { x: xb, floor: y0, k, sd: 7 }))
    else { // the pull: his hands go first and his arms get as long as it takes; then the rest of him is fetched, and stops with a squash
      const g = f - 132, e1 = E.outX(clamp(g / 8)), e2 = E.io(clamp((g - 2) / 10)), H0 = [X0 + 96, y0 - 96], hd = mix2(H0, HEND, e1), land = prog(g, 11, 15, 'out'), sw = g >= 12 ? Math.exp(-(g - 12) / 4) * Math.cos((g - 12) * .9) : 0
      const body = g < 3 ? mixPose(SITB2, RAM, E.out(g / 3)) : g < 12 ? RAM : mixPose(RAM, NOSE, land), kick = g >= 10 ? Math.exp(-Math.max(0, g - 12) / 3.6) * Math.abs(Math.cos(Math.max(0, g - 12) * .8)) * clamp((g - 10) / 2) : 0, legs = g >= 10 ? { lN: [body.lN[0] + 74 * kick, body.lN[1] + 40 * kick, body.lN[2]], lF: [body.lF[0] + 58 * kick, body.lF[1] + 52 * kick, body.lF[2]] } : {}
      const v = Math.sin(Math.PI * clamp((g - 2) / 10)), po = { ...body, ...legs, ...sq(st, 1 + .34 * v - .3 * (g >= 11 ? Math.exp(-(g - 11) / 2.4) : 0), { th: 1.75 * (1 + .5 * v), sh: 1.7 * (1 + .5 * v) }), x: lerp(X0 + 6, XE, e2), y: 0, k, sd: 7 }
      po.y = lerp(YSIT, y0 - k * .62, sstep(g / 3)) - 54 * v; if (g >= 11) { const q = put({ ...NOSE }, { x: XE, floor: y0, k, sd: 7 }); po.y = lerp(po.y, q.y, land) }
      if (g < 12) { armTo(po, 'N', hd, 0, { max: 30 }); armTo(po, 'F', [hd[0] - 6, hd[1] + 8], 0, { max: 30 }) }
      r = fig(s, po); hand = hd }
    // ---- the phone
    const PHX = X0 + 300, picked = f >= 80
    if (!picked) p = phone(s, st, { x: PHX, y: y0 - k * .3, a: -6 + (f >= 76 ? -30 * prog(f, 76, 80) : 0), h: k * 1.0, sd: 5 })
    else if (f < 144) p = held(s, st, r.J, 'N', { size: 1.0 })
    else p = phone(s, st, { x: XE + 4.4 * k, y: y0 - k * .2, a: -4, h: k * .9, sd: 5 })
    // ---- the violet, on its rod
    const th = f < 92 ? 0 : f < 117 ? -11 * tight / .4 : f < 132 ? -56 * prog(f, 117, 120, 'in') * (f >= 120 ? 1 + .05 * ring(f - 120, 5, 5) : 1) : f < 143 ? kf(f, [[132, -56], [135, 16, 'outX'], [139, -4, 'io'], [143, 0, 'io']]) : 40 * (f < 146 ? (f - 143) / 3 : ring(f - 146, 2.2, 3.4))
    const up = prog(f, 40, 48, 'outX'), open = E.back(clamp((f - 46) / 8)) * (1 + .12 * wob(f - 54, 3, 5))
    // ---- the line
    const t = p.top, done = kf(f, [[0, .2], [40, 1, 'lin']]), base = [VX, y0]
    if (f < 132) { const T = spline([t, [t[0] + 26, Math.min(y0 - 4, t[1] - 22)], [t[0] + 50, Math.min(y0 - 4, t[1] - 6)], [t[0] + 30, Math.min(y0 - 3, t[1] + 12)], [t[0] + 60, Math.min(y0 - 3, t[1] + 20)], [620, y0 - 4], ...lp(820, 44), [1010, y0 - 6], ...lp(1250, 30), [1480, y0 - 5], [VX - 60, y0 - 3], base], false, 10), n = 70, A = resample(part(T, gentle(done)), len(T) / n)
      if (tight > 0 && A.length > 2) { const m = A.length - 1, vib = f >= 120 ? 22 * ring(f - 120, 6, 4.5) : 0, B = A.map((_, i) => { const q = mix2(t, base, i / m); return [q[0], q[1] + 60 * (1 - tight) * Math.sin(Math.PI * i / m) + vib * Math.sin(Math.PI * i / m)] }); st.thread(s, mixP(A, B, tight < 1 ? sstep(tight) : 1), { sd: 9 }) } else st.thread(s, A, { sd: 9 }) }
    else if (f < 146) st.thread(s, [t, mix2(t, base, .5), base], { sd: 9 })
    else st.thread(s, [t, [t[0] + 40, y0 - 5], [VX - 30, y0 - 4], base], { sd: 9 })
    violet(s, { C: vrod(VX, y0, STEM, R4, th, 1), u: up, o: open, r: R4, sd: 4 })
    if (f >= 120 && f < 126) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[VX - 150 + d * (62 + i * 16), y0 - 150 - i * 22], [VX - 150 + d * (80 + i * 16), y0 - 164 - i * 26]], { sd: 40 + i + d, drift: .2, once: 1 })
    // what he leaves behind: a puff where he sat, and lines where he went, once he has gone
    if (f >= 134 && f < 146) { const q = (f - 134) / 12; for (const [i, [dx, rr]] of [[0, 16], [-60, 22], [44, 14]].entries()) ln(s, circle(X0 + 40 + dx - 30 * q, y0 - 16 - 34 * q - i * 6, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 14), { sd: 70 + i, drift: .3, once: 1 }) }
    if (f >= 137 && f < 145) speed(s, 420 + (f - 137) * 60, y0 - 110, 5, 520 * (1 - (f - 137) / 8), { dy: 26, sd: 2 }) },
  { cam: f => f >= 143 ? shakeCam(f, 143, 7) : null })
  cue('far', 0, 'draw', { d: 40 }); cue('far', 20, 'loop'); cue('far', 32, 'loop', { hi: 1 }); cue('far', 42, 'rise'); cue('far', 48, 'bloom'); cue('far', 54, 'take'); cue('far', 80, 'pick'); cue('far', 96, 'pluck', { v: .5 }); cue('far', 116, 'creak', { d: 4 }); cue('far', 120, 'twang')
  cue('far', 124, 'strain', { d: 8 }); cue('far', 132, 'zip'); cue('far', 143, 'thump'); cue('far', 146, 'wobble')

  // 5 · close: he and the violet. It looks back at him. He touches it, once, with one finger; then a real flick, and it comes back all the way into his face.
  //     He tells the phone: taller. It ducks, shakes, and goes
  const K5 = 124, F5 = 950, X5 = 150, H5 = 2.6 * K5, R5 = 54
  const at5 = (po, more = {}) => put({ ...po, ...more }, { x: X5, floor: F5, k: K5, sd: 13 })
  const READY = P('point', { aN: [-12, -44, -30] }), TOUCH = P('point', { aN: [-22, -16, -12] }), BACKOFF = P('point', { aN: [6, -96, -70], hd: -66, nk: -52 }), CURL = P('point', { aN: [-66, -100, -116], hd: -50, nk: -42 }), OUT = P('point', { aN: [-16, -8, -4] }), PEER = P('point', { aN: [10, -4, 0], nk: -40, hd: -46, sp: [-5, -32], hand: { N: 'none' } })
  const HIT = P('point', { aN: [-40, -52, -60], nk: -66, hd: -104, hand: { N: 'none' } }), LIE = P('nose', { nk: -44, hd: -66 }), TALK = P('talk', { nk: -30, hd: -52 })
  const WP = (() => { const J = J_(st, at5(TALK)); return [J.hc[0] - K5 * .2, J.hc[1] - K5 * 1.55] })()
  const T1 = (() => { const J = J_(st, at5(TOUCH)); return polar(J.haN, J.hdirN, K5 * .66) })(), VX5 = T1[0] + 8, FROM = (F5 - T1[1]) / H5
  const PH5 = J_(st, at5(P('nose'))).elF[0] + K5 * 1.25
  const FACE = (() => { const J = J_(st, at5(PEER)), fp = polar(J.hc, J.hd + 90, K5 * .5); for (let q = 1; q <= 2.2; q += .02) { let best = 0, bd = 1e9; for (let a = 0; a >= -160; a -= .5) { const C = vrod(VX5, F5, H5 * q, R5, a, -1, { p: 1 }), e = C[C.length - 1], d = Math.hypot(e[0] - fp[0], e[1] - fp[1]); if (d < bd) { bd = d; best = a } } if (bd < 12) return { th: best, p: fp, q } } return { th: -60, p: fp, q: 2.2 } })()
  const REACH = f => f < 134 ? 0 : f < 143 ? sstep((f - 134) / 8) : f < 152 ? 1 - sstep((f - 146) / 6) : 0, LEN = f => H5 * (1 + (FACE.q - 1) * REACH(f))
  const TH = f => f < 12 ? 30 * ring(f, 2.2, 4)
    : f < 72 ? -7 * (Math.sin(Math.PI * clamp((f - 28) / 6)) + Math.sin(Math.PI * clamp((f - 35) / 6)))
    : f < 75 ? 9 * (f - 72) / 3 : f < 120 ? 9 * ring(f - 75, 2.3, 3.2)
    : f < 150 ? kf(f, [[120, 0], [126, 104, 'outX'], [134, 97, 'io'], [143, FACE.th, 'in'], [146, FACE.th - 2], [152, 26, 'out']])
    : f < 196 ? 26 * ring(f - 152, 2.3, 4) : 0
  shot('flower', 228, (s, st, f) => { const k = K5
    // ---- he
    const a = act(f, [[0, P('nose')], [44, P('nose')], [58, READY, 'io'], [63, READY], [72, TOUCH, 'io'], [75, TOUCH], [79, BACKOFF, 'outX'], [92, READY, 'io'], [98, READY], [114, CURL, 'io'], [118, CURL], [120, OUT, 'outX'], [127, OUT], [137, PEER, 'io'], [144, PEER], [146, HIT, 'outX'], [152, HIT], [166, LIE, 'io'], [178, TALK, 'back'], [216, TALK]])
    const shake = f >= 150 && f < 166 ? 13 * Math.exp(-(f - 150) / 7) * Math.sin(TAU * (f - 150) / 5) : 0, w0 = f < 14 ? 7 * wob(f, 3, 5) : 0, talk = f >= 181 && f < 197
    let r
    if (f < 217) r = fig(s, at5({ ...a, hd: a.hd + shake + w0, blink: (f >= 30 && f < 34) || (f >= 104 && f < 118) || (f >= 144 && f < 156) ? 1 : 0, mouth: talk ? ((f >> 1) % 2 ? 'O' : 'o') : (f >= 79 && f < 90) || (f >= 137 && f < 144) ? 'o' : 0, say: talk ? 1 : 0, eyeR: f >= 75 && f < 90 ? 1.3 : 1 }))
    else { // it goes, and he goes over backwards with the fright of it
      const g = f - 217, bw = P('bowled', { mouth: 'O' }), fly = { ...bw, sp: [-112, -124], lN: [-70, -80, -150], lF: [-48, -58, -130] }, po = put({ ...act(g, [[0, TALK], [4, fly, 'outX'], [11, bw, 'io']]), ...morph(Math.sin(Math.PI * clamp(g / 8)), 1.2, { ua: 1.9, fa: 1.8, th: 2.1, sh: 2.1 }) }, { x: X5 - 150 * E.out(clamp(g / 10)), floor: F5, k, sd: 13 }); po.y -= 120 * Math.sin(Math.PI * clamp(g / 10)); r = fig(s, po) }
    // ---- the phone: on the floor in front of him until he wants it
    if (f < 170) phone(s, st, { x: PH5, y: F5 - k * .2, a: -4, h: k * .9, sd: 5 })
    else if (f < 217) held(s, st, r.J, 'N', { size: .95 })
    else { const g = f - 217, t = clamp(g / 16); phone(s, st, { x: X5 + 330 - 260 * t, y: F5 - 300 - 700 * 4 * t * (1 - t) * .5 + 260 * t, a: -128 - 420 * t, h: k * .9, sd: 5 }) }
    if (f >= 181) word(s, 'taller', WP[0], WP[1], 34, prog(f, 181, 196, 'lin'), { sd: 5, tall: f < 217 ? 1 : kf(f, [[217, 1], [223, 3.6, 'outX'], [228, 3.3, 'io']]) })
    // ---- the violet
    const th = TH(f), dth = th - TH(f - 1), nod = kf(f, [[0, 1], [14, 1], [18, 1.25, 'io'], [26, -1, 'back'], [182, -1], [195, 0, 'io'], [228, 0]])
    if (f < 196) { violet(s, { C: vrod(VX5, F5, LEN(f), R5, th, nod, { whip: clamp(-dth * .85, -42, 42), p: lerp(1.5, 1, REACH(f)) }), r: R5, sd: 6, turn: 24 * (1 - nod) * .5 + th * .5, leafAt: [.12] })
      if (f >= 72 && f < 76) ticks(s, st, [T1[0] + 14, T1[1]], 16, 34, 3, { a0: -50, a1: 50, sd: 35 })
      if (f >= 121 && f < 127) for (let i = 0; i < 2; i++) ln(s, spline([[VX5 + k * (1.5 - i * .3), F5 - k * (1.0 + i * .5)], [VX5 + k * (.9 - i * .2), F5 - k * (2.3 + i * .3)], [VX5 - k * (.3 + i * .1), F5 - k * (2.8 + i * .3)]]), { sd: 44 + i, drift: .4, once: 1 })
      if (f >= 144 && f < 151) ticks(s, st, [FACE.p[0] + 20, FACE.p[1]], k * .66, k * (.96 + (f - 144) * .06), 6, { a0: -80, a1: 80, sd: 31 }) }
    else if (f < 216) { const d = prog(f, 196, 210, 'io'), sh = f >= 206 ? (f % 2 ? 1 : -1) * (2 + (f - 206) * .7) : 0, top = [VX5 + 6 + sh, F5 - lerp(H5, k * 1.0, d)]; st.violet(s, { stem: [...coil([VX5, F5], top, 5, k * .2 * d + .5), [top[0], top[1] - R5 * .12 * (1 - d)], [top[0], top[1] + R5 * .3 * (1 - d)]], r: R5, sd: 6, leaves: 1, leafAt: [.05], flat: lerp(1, .45, d), turn: 12 * (1 - d) })
      if (d > .9) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[top[0] + e * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + e * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + e, drift: .2, once: 1 }) }
    else { const g = f - 216, tip = lerp(F5 - k * 1.0, -500, clamp(g / 3.4) ** .8), sx = 9 * wob(g - 4, 2, 3); st.thread(s, spline([[VX5, F5], [VX5 - 6 + sx, lerp(F5, tip, .34)], [VX5 + 8 - sx, lerp(F5, tip, .7)], [VX5, tip]], false, 10), { sd: 8 }); if (tip > -120) st.violet(s, { stem: [[VX5, tip + 60], [VX5, tip]], r: R5 * .8, sd: 8, leaves: 0 })
      if (g < 12) for (let i = 0; i < 5; i++) { const x = VX5 + (i % 2 ? 1 : -1) * (46 + 18 * (i % 3)), y = 160 + i * 150 - g * 46 * (i % 2 ? 1 : .6); ln(s, [[x, y], [x + 2, y + 70 + 20 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) } } },
  { cam: f => f >= 144 && f < 156 ? shakeCam(f, 144, 9) : f >= 216 ? shakeCam(f, 216, 14) : null })
  cue('flower', 0, 'wobble'); cue('flower', 22, 'turn'); cue('flower', 29, 'nod'); cue('flower', 36, 'nod'); cue('flower', 72, 'tink'); cue('flower', 75, 'wobble', { v: .6 }); cue('flower', 100, 'creak', { d: 14 }); cue('flower', 120, 'flick'); cue('flower', 121, 'whip')
  cue('flower', 136, 'whip', { back: 1 }); cue('flower', 144, 'bop'); cue('flower', 152, 'wobble'); cue('flower', 150, 'shake', { d: 14 }); cue('flower', 170, 'pick'); cue('flower', 181, 'say', { d: 15 }); cue('flower', 196, 'crank', { d: 14 }); cue('flower', 206, 'rattle', { d: 10 }); cue('flower', 216, 'shoot')
}
