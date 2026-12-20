// I · one thing. Fourth cut: it starts on the phone coming down like a comet, we fall with it. It lands. Then very wide: the line ripples
// out to where the violet stands up. Close and in perspective: he pulls with everything. Very wide again: he flies the whole way.
// Close: he arrives, it shakes, he touches it, and it goes.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, resample, len } from './engine/k.js'
import { phone, coil, ticks } from './engine/props.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, held } from './boards.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, SQH, cue, armTo, vrod, tail, sqPhone } from './kit.js'

const BX = 500, BF = 944, BK = 104
const calves = f => { const w = Math.sin(TAU * f / 48), v = Math.sin(TAU * f / 48 + 1.4); return { lN: [180, -74 + 16 * w, -150 + 24 * w], lF: [181, -104 - 16 * v, -172 - 24 * v] } }
const SUNK = { sp: [-4, -21], nk: -44, hd: -56, aN: [80, -70, -66], gaze: [.12, .03] }
const FLAT = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
const dizzy = (s, c, k, f) => ln(s, Array.from({ length: 26 }, (_, i) => polar(c, i * 42 + f * 22, (3 + i * .9) * k / 46)), { sd: 60, drift: .2, w: st.pen * .8 })
// lines that stream past when the picture itself is falling
const stream = (s, f, a, n, L, sd = 30) => { const d = [Math.cos(a * RAD), Math.sin(a * RAD)]; for (let i = 0; i < n; i++) { const x0 = hash2(i, sd) * 2300 - 190, y0 = hash2(i, sd + 1) * 1500 - 210, sp = 70 + 60 * hash2(i, sd + 2), o = ((f * sp + i * 173) % 1700), x = x0 - d[0] * o, y = y0 - d[1] * o, l = L * (.5 + hash2(i, sd + 3)); if (x > -300 && x < 2200 && y > -300 && y < 1380) ln(s, [[x, y], [x - d[0] * l, y - d[1] * l]], { sd: sd + i, drift: .2, once: 1, w: st.pen * (.5 + .5 * hash2(i, sd + 4)) }) } }

export function addAct1({ shot }) {
  // 1 · the phone, coming down. We fall with it: it fills the picture, the near end large, the far end pointing at him, everything streaming past.
  //     Long enough to read it. Then it leaves us behind and is a comet with a tail, down to him
  shot('comet', 48, (s, st, f) => { const u = f / 48, go = prog(f, 22, 47, 'in'), k = lerp(15, 22, u), po = put(P('belly', { ...calves(f), ...SUNK }), { x: lerp(1160, 1110, u), floor: lerp(905, 940, u), k, sd: 5 }), hc = J_(st, po).hc
    fig(s, po); stream(s, f, 58, 22, 330 * (1 - .5 * go))
    const sh = [8 * Math.sin(f * 2.3) * (1 - go), 7 * Math.cos(f * 1.9) * (1 - go)], near = [640 + sh[0] - 40 * u, 420 + sh[1] + 30 * u], x = lerp(near[0], hc[0] + 6, go), y = lerp(near[1], hc[1] - 60, go), h = lerp(lerp(1010, 930, clamp(f / 22)), 30, go ** .62), a = lerp(-116, -112, u)
    const ph = phone(s, st, { x, y, a, h, persp: lerp(.6, .12, go), sd: 9, text: go < .22 ? { lines: ['what do', 'you want', 'to build ?'], top: 150 * h / 820 } : null, screen: h > 60 })
    // its tail: towards us, longer the further it has got away
    if (go > .02) tail(s, ph.top, a + 180, 160 + 900 * go, { n: 9, gap: Math.max(5, h * .06), spread: .9, sd: 60 }) })
  cue('comet', 0, 'comet', { d: 72 }); for (const [i, f] of [4, 10, 16].entries()) cue('comet', f, 'ask', { n: i })

  // 2 · he, bored: on his belly, chin in his hand, calves in the air. A second of that. He hears it, looks up, and it lands.
  //     Squash on three pictures; the rest of him goes up stiff as a board, over, and down flat. Then something comes out of the phone
  const SQM = morph(1, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), HL = J_(st, put(P('lookup'), { x: BX, floor: BF, k: BK, sd: 5 })).hc, HCb = [HL[0] + .5 * BK, J_(st, put({ ...SQH, ...SQM }, { x: 0, floor: BF, k: BK, sd: 9 })).hc[1]], FLR = BF - BK * .27, L2 = 24
  shot('bonk', 96, (s, st, f) => { const g = f - L2, k = BK
    if (g < 0) { const B0 = P('belly', { ...calves(48 + f), ...SUNK }), LK = P('lookup', { gaze: [.14, -.05], hd: -120, eyeR: 1.35, mouth: 'o' }), po = put(act(f, [[0, B0], [13, B0], [19, LK, 'back'], [24, LK]]), { x: BX, floor: BF, k, sd: 5 }); fig(s, po)
      if (f >= 19) { const y = lerp(-380, HL[1] - k * 1.8, ((f - 19) / 5) ** .9), q = sqPhone(k * 1.9, 1.5); phone(s, st, { x: HL[0] + 6, y, a: -86, ...q, sd: 5, screen: 0 }); tail(s, [HL[0] + 6, y - q.h / 2], 90, 520, { n: 6, gap: 14, sd: 20 }) } return }
    const up = { ...SQH, sp: [70, 62], nk: 30, lN: [-118, -112, -114], lF: [-104, -108, -104], aN: [2, -2, 0], aF: [10, 2, 0] }, over = { ...SQH, sp: [22, 14], nk: 6, lN: [-164, -158, -160], lF: [-152, -156, -150] }
    const a = act(g, [[0, SQH], [3, SQH], [8, up, 'outX'], [11, up], [19, FLAT, 'in'], [22, over, 'out'], [26, FLAT, 'in'], [90, FLAT]]), u = kf(g, [[0, 1], [3, 1], [8, .3, 'out'], [22, 0, 'io']])
    const po = pin({ ...a, ...morph(u, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: g < 15 ? 'none' : undefined, blink: (g >= 15 && g < 19) || (g >= 36 && g < 42) ? 1 : 0 }, HCb, k, 9), r = fig(s, po), h = r.J.hc
    const t = prog(g, 3, 21, 'lin'), t2 = clamp((g - 21) / 8), sh = g >= 34 && g < 40 ? Math.sin(g * 2.6) : 0, sqz = g < 3 ? .62 : g < 21 ? 1 + .25 * Math.sin(Math.PI * t) : 1 - .2 * Math.sin(Math.PI * clamp((g - 21) / 4))
    const px = h[0] + 4 + 440 * t + 40 * sstep(t2) + 2 * sh, py = g < 3 ? h[1] - k * .47 : g < 21 ? Math.min(FLR, h[1] - k * .47 - k * 3.2 * t * (1 - t) * 1.6 + (FLR - (h[1] - k * .47)) * E.in(t)) : FLR - 46 * 4 * t2 * (1 - t2)
    const ph = phone(s, st, { x: px, y: py, a: (g < 21 ? -4 - 364 * E.out(t) : -368 + 8 * sstep(t2)) + 3 * sh, ...sqPhone(k * 1.6, sqz), bend: g < 3 ? .075 : 0, sd: 5, screen: 0 })
    if (g < 5) ticks(s, st, [h[0] + 8, h[1] - k * .6], k * .62, k * (1.02 + g * .1), 7, { a0: -160, a1: -20, sd: 31 })
    if (g >= 21 && g < 25) ticks(s, st, [px, FLR + 20], 60, 84, 4, { a0: -150, a1: -30, sd: 33 })
    if (g < 15) for (const [i, [du, dv]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const q = g / 15, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (g >= 27 && g < 72) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, g)
    // the line: a curl out of the top of the phone, then off along the floor in a ripple, and out of the picture
    if (g >= 40) { const p0 = ph.top, y = BF - 4, T = [p0, [p0[0] + 34, p0[1] - 30], [p0[0] + 66, p0[1] - 8], [p0[0] + 40, p0[1] + 16], [p0[0] + 96, y]]; for (let x = p0[0] + 150; x < 2000; x += 40) T.push([x, y - 20 * Math.sin((x - p0[0]) / 70 - g * .5) * clamp((x - p0[0] - 100) / 200)]); st.thread(s, part(spline(T, false, 8), clamp((g - 40) / 30) ** 1.6), { sd: 9 }) } },
  { cam: f => shakeCam(f, L2, 16) })
  cue('bonk', 15, 'gasp'); cue('bonk', L2, 'bonk', { big: 1 }); cue('bonk', L2 + 3, 'boing', { up: 1 }); cue('bonk', L2 + 19, 'thud'); cue('bonk', L2 + 21, 'clack'); cue('bonk', L2 + 26, 'clack', { v: .5 }); cue('bonk', L2 + 27, 'dizzy', { d: 20 })
  cue('bonk', L2 + 34, 'rattle', { d: 6 }); cue('bonk', L2 + 40, 'sprout'); cue('bonk', L2 + 40, 'ripple', { d: 32 })

  // 3 · very wide. He is a small thing at the left; the line goes out across the whole sheet in a ripple, as a rope does when one end is flicked,
  //     and at the far end it stands up and opens. He lifts his head, sees it, and gets up on his knees with the phone in his hands
  const Y3 = 800, K3 = 20, VX3 = 1770, X3 = 150, PH3 = X3 + 7.9 * K3, STEM3 = 74, R3 = 15
  const SEE3 = P('belly', { nk: -60, hd: -84, gaze: [.13, .03], eyeR: 1.3, aN: [78, 2, 0], lN: [180, -30, -110], lF: [181, -56, -140] }), KNEEL = { face: 1, sp: [-86, -84], nk: -82, hd: -80, aN: [-12, -2, 0], aF: [0, 8, 0], lN: [84, 176, 172], lF: [96, 178, 174], gaze: [.1, .02], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
  const line3 = (f, x0, x1, amp = 26) => { const Q = []; for (let x = x0; x <= x1 + .1; x += 12) Q.push([x, Y3 - 4 - amp * Math.exp(-(x1 - x) / 460) * Math.sin((x - x0) / 30 - f * .5) * clamp((x - x0) / 90) * clamp((x1 - x) / 40 + .25)]); return Q }
  shot('far', 72, (s, st, f) => { const k = K3, tip = lerp(PH3 + 110, VX3, sm([[0, 0], [10, .16], [34, .86], [44, 1]], f)), calm = f < 44 ? 1 : Math.exp(-(f - 44) / 7)
    const a = act(f, [[0, FLAT], [22, FLAT], [30, SEE3, 'back'], [56, SEE3], [59, { ...SEE3, nk: -70, hd: -98 }, 'outX'], [62, { ...SEE3, nk: -70, hd: -98 }], [70, KNEEL, 'back']]), po = put(a, { x: X3 + (f >= 62 ? 26 * prog(f, 62, 70, 'io') : 0), floor: Y3, k, sd: 7 }), r = fig(s, po)
    if (f < 24) { const hq = r.J.hc; dizzy(s, [hq[0] - k * .1, hq[1] - k * 1.3], k * 1.3, 72 + f) }
    let top; if (f < 64) top = phone(s, st, { x: PH3, y: Y3 - k * .3, a: -6, h: k * 1.05, sd: 5 }).top; else top = held(s, st, r.J, 'N', { size: 1.05 }).top
    const Q = line3(f, PH3 + 14, tip, 42 * calm); st.thread(s, [top, [top[0] + 8, Math.min(Y3 - 4, top[1] + 4)], ...Q, ...(f >= 44 ? [[VX3, Y3]] : [])], { sd: 9 })
    violet(s, { C: vrod(VX3, Y3, STEM3, R3, f >= 52 ? 10 * ring(f - 52, 2.4, 4) : 0, 1), u: prog(f, 43, 51, 'outX'), o: E.back(clamp((f - 49) / 8)) * (1 + .14 * wob(f - 57, 3, 5)), r: R3, sd: 4, leafAt: [.2] }) })
  cue('far', 0, 'ripple', { d: 44, far: 1 }); cue('far', 44, 'rise'); cue('far', 50, 'bloom'); cue('far', 59, 'take'); cue('far', 64, 'pick')

  // 4 · close, and with depth: he is large and near, the violet small and far, and the line between them gets thin on its way there.
  //     A careful tug, and the ripple of it runs away from us. Then forward, and back with everything he has: he lies in the line like a bow.
  //     The violet holds, bends, and lets go: his arms go first, and he shrinks away along the line
  const K4 = 118, F4 = 990, X4 = 560, FAR = [1760, 452], PS = d => 1 / (1 + 3.4 * d), along = (h, d) => mix2(h, FAR, (1 - PS(d)) / (1 - PS(1)))
  const KN = (sp0, sp1, more = {}) => ({ face: 1, sp: [sp0, sp1], nk: sp1 + 6, hd: sp1 + 10, lN: [84, 176, 172], lF: [98, 178, 174], gaze: [.1, .02], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], ...more })
  const K0 = KN(-84, -80, { aN: [-8, -20, -10], aF: [2, -10, 0] }), KT = KN(-98, -100, { aN: [20, -50, -30], aF: [30, -40, -20] }), KF = KN(-58, -44, { aN: [-10, -4, 0], aF: [0, 4, 0], mouth: 'o' }), KB = KN(-132, -146, { aN: [-22, -12, -6], aF: [-12, -4, 0], mouth: 'O', nk: -128, hd: -112, lN: [70, 176, 172], lF: [84, 178, 174] }), KB2 = KN(-142, -158, { aN: [-24, -14, -8], aF: [-14, -6, 0], mouth: 'O', nk: -136, hd: -116, lN: [64, 176, 172], lF: [78, 178, 174] })
  shot('pull', 72, (s, st, f) => { const k = K4, GO = 60, g = f - GO
    const tight = kf(f, [[0, .25], [12, .25], [16, .7, 'out'], [22, .3, 'io'], [32, .1, 'io'], [34, .1], [37, 1, 'in'], [72, 1]]), slide = f >= 37 && f < GO ? 44 * prog(f, 38, GO, 'lin') : f >= GO ? 44 : 0, tr = f >= 40 && f < GO ? (f % 2 ? 2.2 : -2.2) * (1 + (f - 40) / 20) : 0
    let hand, r, kk = k
    if (g < 0) { const a = act(f, [[0, K0], [10, K0], [16, KT, 'out'], [22, K0, 'io'], [26, K0], [34, KF, 'io'], [38, KB, 'outX'], [44, KB], [GO, KB2, 'lin']]), stz = f >= 36 ? 1 + .16 * prog(f, 36, 39, 'out') : 1
      const po = put({ ...a, ...morph(f >= 36 ? prog(f, 36, 39, 'out') : 0, 1.16, { ua: 2.05, fa: 1.9 }) }, { x: X4 + slide + tr, floor: F4, k, sd: 7 }); po.y += tr * .6; r = fig(s, po); hand = held(s, st, r.J, 'N', { size: 1.0 }).top }
    else { // the violet has had enough. Hands first; then all of him, smaller and smaller
      const dh = E.outX(clamp(g / 6)) * .93, db = E.in(clamp((g - 1) / 7)) * .9, pb = along([X4 + 300, F4 - 330], db), ph = along([X4 + 300, F4 - 330], Math.max(dh, db + .04)); kk = k * PS(db)
      if (db < .9) { const po = { ...P('ram', { nk: -24, hd: -40, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }), ...sq(st, 1.2, { th: 2.4, sh: 2.3 }), x: pb[0] - kk * 4.2, y: pb[1] + kk * .2, k: kk, sd: 7 }; armTo(po, 'N', ph, null, { max: 40 }); armTo(po, 'F', [ph[0] - 4, ph[1] + kk * .1], null, { max: 40 }); r = fig(s, po); phone(s, st, { x: ph[0], y: ph[1], a: -4, h: kk * .9, sd: 41 }) }
      hand = ph
      for (const [i, [dx, rr]] of [[0, 40], [-110, 56], [90, 34]].entries()) { const q = clamp(g / 12); ln(s, circle(X4 + 30 + dx - 30 * q, F4 - 30 - 70 * q - i * 14, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 14), { sd: 70 + i, drift: .3, once: 1 }) }
      if (g >= 3) speed(s, 520 + g * 60, F4 - 420, 5, 700 * (1 - g / 14), { dy: 60, sd: 2 }) }
    // the line: from his hands away to the violet, thinner as it goes. A pull is a wave that runs along it
    const wave = d => { let y = 0; for (const [t0, A, v] of [[14, 46, .11], [36, 120, .15]]) { const c = (f - t0) * v; if (c >= 0 && c < 1.3) y += A * Math.exp(-(((d - c) / .09) ** 2)) * (1 - .5 * c) } return y }, vib = f >= 37 && f < GO ? 9 * ring(f - 37, 7, 3) : 0
    const N = 44, Lp = [], H0 = [X4 + 300, F4 - 330], G0 = [(g >= 0 ? H0 : hand)[0] + 90, F4 - 10], slack = sstep(1 - tight)
    for (let i = 0; i <= N; i++) { const d0 = g >= 0 ? lerp(Math.min(.93, E.outX(clamp(g / 6)) * .93), 1, i / N) : i / N, d = i / N, sc = PS(d0), pt = along(g >= 0 ? H0 : hand, d0), pg = along(G0, d0), drop = sstep(d / .2), ps = [lerp((g >= 0 ? H0 : hand)[0], pg[0], drop ** 1.4), lerp((g >= 0 ? H0 : hand)[1], pg[1], Math.sin(Math.PI / 2 * clamp(d / .2)) ** .8)], p = mix2(pt, ps, slack)
      Lp.push([p[0], p[1] + (-wave(d) + vib * Math.sin(Math.PI * d)) * sc]) }
    if (g < 0) Lp[0] = hand
    for (let i = 0; i < 8; i++) { const a0 = Math.floor(i * N / 8), a1 = Math.min(N, Math.floor((i + 1) * N / 8) + 1); st.thread(s, Lp.slice(a0, a1 + 1), { sd: 9 + i, w: st.pen * lerp(1.5, .5, (i + .5) / 8), drift: .5 }) }
    // the violet, far off: it comes over to him as he pulls, and stands up again when it has had enough
    const th = g < 0 ? -58 * sstep(tight) - (f >= 37 ? 10 * ring(f - 44, 5, 5) * (f >= 44 ? 1 : 0) : 0) : kf(g, [[0, -66], [3, 14, 'outX'], [7, -4, 'io'], [12, 0, 'io']])
    violet(s, { C: vrod(FAR[0], FAR[1], 56, 12, th, 1), r: 12, sd: 4, leafAt: [.2] })
    if (f >= 37 && f < 43) ticks(s, st, [hand[0] + 30, hand[1]], 40, 70 + (f - 37) * 8, 5, { a0: -60, a1: 60, sd: 31 })
    if (f >= 40 && f < GO) for (let i = 0; i < 3; i++) ln(s, [[X4 + slide - 250 - i * 44, F4 - 8], [X4 + slide - 180 - i * 44, F4 - 12]], { sd: 80 + i, drift: .2, once: 1 }) },
  { cam: f => f >= 37 && f < 46 ? shakeCam(f, 37, 10) : f >= 60 ? shakeCam(f, 60, 9) : null })
  cue('pull', 14, 'pluck', { v: .6 }); cue('pull', 14, 'ripple', { d: 10, far: 1 }); cue('pull', 26, 'creak', { d: 9 }); cue('pull', 36, 'twang'); cue('pull', 37, 'ripple', { d: 9 }); cue('pull', 40, 'strain', { d: 18 }); cue('pull', 60, 'zip'); cue('pull', 63, 'puff')

  // 5 · very wide again, and he crosses all of it: low, long and thin, the line shorter and shorter in front of him. We cut as he gets there
  shot('fly', 24, (s, st, f) => { const k = K3, u = sm([[0, 0], [17, .9], [22, 1]], f), x = lerp(360, VX3 - 150, u), y = Y3 - 34 - 230 * Math.sin(Math.PI * clamp(u * 1.04)) ** .8, v = f < 18 ? 1 : 1 - (f - 18) / 6
    const po = { ...P('ram', { nk: -26, hd: -40, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }), ...sq(st, 1 + .5 * v, { th: 1.75 * (1 + .6 * v), sh: 1.7 * (1 + .6 * v), ua: 1.5 + .7 * v, fa: 1.4 + .7 * v }), x, y, k, sd: 7 }, r = fig(s, po), p = held(s, st, r.J, 'N', { size: 1.05 })
    st.thread(s, [p.top, mix2(p.top, [VX3, Y3], .6), [VX3, Y3]], { sd: 9 }); violet(s, { C: vrod(VX3, Y3, STEM3, R3, lerp(-34, 46, sstep((f - 16) / 6)), 1), r: R3, sd: 4, leafAt: [.2] })
    speed(s, x - 420 - 200 * v, y - 24, 5, 330 * v + 40, { dy: 13, sd: 2 }); for (const [i, [dx, rr]] of [[0, 9], [-26, 13], [22, 8]].entries()) { const q = clamp((f + 8) / 20); ln(s, circle(X3 + 60 + dx - 10 * q, Y3 - 8 - 20 * q - i * 4, rr * (1 + q), rr * .7 * (1 + q), 12), { sd: 70 + i, drift: .3, once: 1 }) } })
  cue('fly', 0, 'whoosh', { d: 20 })

  // 6 · close: he comes in along the floor and stops with his nose at it. It shakes. It looks at him. He touches it, once, one finger:
  //     it shivers, winds itself down into a spring, and goes. The phone lies where it stopped; he does not need it for this
  const K5 = 124, F5 = 950, X5 = 150, H5 = 2.6 * K5, R5 = 54
  const at5 = (po, more = {}) => put({ ...po, ...more }, { x: X5, floor: F5, k: K5, sd: 13 })
  const READY = P('point', { aN: [-12, -44, -30] }), TOUCH = P('point', { aN: [-22, -16, -12] }), BACKOFF = P('point', { aN: [6, -96, -70], hd: -66, nk: -52 }), NOSE = P('nose')
  const T1 = (() => { const J = J_(st, at5(TOUCH)); return polar(J.haN, J.hdirN, K5 * .66) })(), VX5 = T1[0] + 8, PH5 = J_(st, at5(NOSE)).elF[0] + K5 * 1.25, GO5 = 96
  shot('flower', 108, (s, st, f) => { const k = K5
    // ---- he
    let r
    if (f < 12) { const u = E.out(clamp(f / 9)), sw = Math.exp(-Math.max(0, f - 6) / 3) * Math.abs(Math.cos(Math.max(0, f - 6) * .8)) * clamp(f / 4), b = mixPose(P('ram', { nk: -30, hd: -44, mouth: 'O' }), NOSE, sstep((f - 3) / 7)), po = put({ ...b, lN: [b.lN[0] + 70 * sw, b.lN[1] + 40 * sw, b.lN[2]], lF: [b.lF[0] + 56 * sw, b.lF[1] + 50 * sw, b.lF[2]], ...sq(st, 1 + .3 * (1 - u) - .22 * Math.sin(Math.PI * clamp((f - 5) / 6))) }, { x: lerp(X5 - 760, X5, u), floor: F5, k, sd: 13 }); r = fig(s, po); speed(s, lerp(-900, -200, u), F5 - 170, 4, 520 * (1 - u), { dy: 38, sd: 2 }) }
    else if (f < GO5 + 1) { const a = act(f, [[12, NOSE], [42, NOSE], [52, READY, 'io'], [54, READY], [60, TOUCH, 'io'], [62, TOUCH], [66, BACKOFF, 'outX'], [GO5, BACKOFF]]), w0 = 7 * wob(f - 12, 3, 5); r = fig(s, at5({ ...a, hd: a.hd + w0, blink: f >= 30 && f < 34 ? 1 : 0, mouth: f >= 62 ? 'o' : 0, eyeR: f >= 62 ? 1.3 : 1 })) }
    else { const g = f - GO5 - 1, bw = P('bowled', { mouth: 'O' }), fly = { ...bw, sp: [-112, -124], lN: [-70, -80, -150], lF: [-48, -58, -130] }, po = put({ ...act(g, [[0, BACKOFF], [4, fly, 'outX'], [11, bw, 'io']]), ...morph(Math.sin(Math.PI * clamp(g / 8)), 1.2, { ua: 1.9, fa: 1.8, th: 2.1, sh: 2.1 }) }, { x: X5 - 150 * E.out(clamp(g / 10)), floor: F5, k, sd: 13 }); po.y -= 120 * Math.sin(Math.PI * clamp(g / 10)); r = fig(s, po) }
    // ---- the phone: it came in with him and slides on a little
    phone(s, st, { x: lerp(PH5 - 520, PH5, E.out(clamp(f / 14))), y: F5 - k * .2, a: -4 + 30 * (1 - E.out(clamp(f / 14))), h: k * .9, sd: 5 })
    // ---- the violet
    const th = f < 4 ? 0 : f < 60 ? 46 * ring(f - 4, 2.5, 3.2) - (f >= 28 && f < 42 ? 7 * (Math.sin(Math.PI * clamp((f - 28) / 6)) + Math.sin(Math.PI * clamp((f - 35) / 6))) : 0) : f < 66 ? 8 * sstep((f - 60) / 2) + 5 * Math.sin((f - 60) * 2.4) : 8 * ring(f - 66, 3, 6)
    const nod = kf(f, [[0, 1], [16, 1], [20, 1.25, 'io'], [28, -1, 'back'], [60, -1], [70, 0, 'io'], [108, 0]])
    if (f < 70) { violet(s, { C: vrod(VX5, F5, H5, R5, th, nod, { p: 1.5 }), r: R5, sd: 6, turn: 24 * (1 - nod) * .5 + th * .5, leafAt: [.12] }); if (f >= 60 && f < 64) ticks(s, st, [T1[0] + 14, T1[1]], 16, 34, 3, { a0: -50, a1: 50, sd: 35 }) }
    else if (f < GO5) { const d = prog(f, 70, 84, 'io'), sh = f >= 82 ? (f % 2 ? 1 : -1) * (2 + (f - 82) * .6) : 0, top = [VX5 + 6 + sh, F5 - lerp(H5, k * 1.0, d)]; st.violet(s, { stem: [...coil([VX5, F5], top, 5, k * .2 * d + .5), [top[0], top[1] - R5 * .12 * (1 - d)], [top[0], top[1] + R5 * .3 * (1 - d)]], r: R5, sd: 6, leaves: 1, leafAt: [.05], flat: lerp(1, .45, d), turn: 12 * (1 - d) })
      if (d > .9) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[top[0] + e * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + e * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + e, drift: .2, once: 1 }) }
    else { const g = f - GO5, tip = lerp(F5 - k * 1.0, -500, clamp(g / 3.4) ** .8), sx = 9 * wob(g - 4, 2, 3); st.thread(s, spline([[VX5, F5], [VX5 - 6 + sx, lerp(F5, tip, .34)], [VX5 + 8 - sx, lerp(F5, tip, .7)], [VX5, tip]], false, 10), { sd: 8 }); if (tip > -120) st.violet(s, { stem: [[VX5, tip + 60], [VX5, tip]], r: R5 * .8, sd: 8, leaves: 0 })
      if (g < 12) for (let i = 0; i < 5; i++) { const x = VX5 + (i % 2 ? 1 : -1) * (46 + 18 * (i % 3)), y = 160 + i * 150 - g * 46 * (i % 2 ? 1 : .6); ln(s, [[x, y], [x + 2, y + 70 + 20 * (i % 2)]], { sd: 60 + i, drift: .2, once: 1 }) } } },
  { cam: f => f < 12 ? shakeCam(f, 4, 10) : f >= GO5 ? shakeCam(f, GO5, 14) : null })
  cue('flower', 3, 'thump'); cue('flower', 4, 'wobble', { v: 1.4 }); cue('flower', 24, 'turn'); cue('flower', 31, 'nod'); cue('flower', 38, 'nod'); cue('flower', 60, 'tink'); cue('flower', 61, 'shiver', { d: 6 }); cue('flower', 70, 'crank', { d: 14 }); cue('flower', 82, 'rattle', { d: 12 }); cue('flower', GO5, 'shoot')
}
