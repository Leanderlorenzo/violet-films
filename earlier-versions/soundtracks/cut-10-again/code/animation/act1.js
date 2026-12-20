// I · one thing. Sixth cut: it starts on the phone coming down, upright so that it can be read, and we fall with it towards him. It lands.
// No cut after that: the line comes out of the phone and we go back with it, further and further, until he is a small thing at the left
// and it grows across the whole sheet, along the floor, in humps (a floor has no underneath). The violet stands up, he pulls, and is fetched
// along the floor into its foot, fast. Close: it shakes, he touches it with his hand, and it goes. He is left sitting.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, resample, len, pointAt } from './engine/k.js'
import { phone, coil, ticks } from './engine/props.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, held, inset } from './boards.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, SQH, cue, armTo, vrod, tail, sqPhone } from './kit.js'

const BX = 500, BF = 944, BK = 104
const calves = f => { const w = Math.sin(TAU * f / 48), v = Math.sin(TAU * f / 48 + 1.4); return { lN: [180, -74 + 16 * w, -150 + 24 * w], lF: [181, -104 - 16 * v, -172 - 24 * v] } }
const SUNK = { sp: [-4, -21], nk: -44, hd: -56, aN: [80, -70, -66], gaze: [.12, .03] }
const FLAT = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
const dizzy = (s, c, k, f) => ln(s, Array.from({ length: 26 }, (_, i) => polar(c, i * 42 + f * 22, (3 + i * .9) * k / 46)), { sd: 60, drift: .2, w: st.pen * .8 })
// lines that stream past when the picture itself is falling
const stream = (s, f, a, n, L, sd = 30) => { const d = [Math.cos(a * RAD), Math.sin(a * RAD)]; for (let i = 0; i < n; i++) { const x0 = hash2(i, sd) * 2300 - 190, y0 = hash2(i, sd + 1) * 1500 - 210, sp = 70 + 60 * hash2(i, sd + 2), o = ((f * sp + i * 173) % 1700), x = x0 - d[0] * o, y = y0 - d[1] * o, l = L * (.5 + hash2(i, sd + 3)); if (x > -300 && x < 2200 && y > -300 && y < 1380) ln(s, [[x, y], [x - d[0] * l, y - d[1] * l]], { sd: sd + i, drift: .2, once: 1, w: st.pen * (.5 + .5 * hash2(i, sd + 4)) }) } }

export function addAct1({ shot }) {
  // One plumb line. Foreshortening in the case, the wake and the figure all aim at the same point.
  shot('comet', 36, (s, st, f) => {
    const u=f/36, v=.2*u+.8*u*u, k=18+3*v, h=556-48*v, y=334+209*v
    const p=put(P('belly',{...calves(f+12), ...SUNK}),{x:0,floor:970,k,sd:5})
    p.x=960-J_(st,p).hc[0]
    fig(s,p)
    for(const d of [-1,1]) for(let i=0;i<4;i++){
      const b=i+(d===1?4:0), x=960+d*(132+i*36+10*hash2(b,1))
      const e=y-h*(i===0?.28:.2)+((f*(9+b*.37)+f*f*.22+hash2(b,77)*269)%296)-182
      ln(s,[[x+27*d,e-277+hash2(b,3)*109],[x,e]],{sd:75+b,once:1,drift:.3,w:2.8-i*.4})
    }
    phone(s,st,{x:960,y,a:-90,h,persp:.16,sd:9,text:{lines:['what do','you want','to build ?'],top:.154*h,size:h*.043,w:.84},screen:1})
  })
  cue('comet', 0, 'comet', { d: 60 }); for (const [i, f] of [4, 10, 16].entries()) cue('comet', f, 'ask', { n: i })

  // 2 · he, bored: on his belly, chin in his hand, calves in the air. A second of that. He hears it, looks up, and it lands.
  //     Squash on three pictures; the rest of him goes up stiff as a board, over, and down flat. Then something comes out of the phone
  const SQM = morph(1, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), HL = J_(st, put(P('lookup'), { x: BX, floor: BF, k: BK, sd: 5 })).hc, HCb = [HL[0] + .5 * BK, J_(st, put({ ...SQH, ...SQM }, { x: 0, floor: BF, k: BK, sd: 9 })).hc[1]], FLR = BF - BK * .27, L2 = 24
  shot('bonk', 60, (s, st, f) => { const g = f - L2, k = BK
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
    if (g >= 27) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, g) },
  { cam: f => shakeCam(f, L2, 16) })
  cue('bonk', 15, 'gasp'); cue('bonk', L2, 'bonk', { big: 1 }); cue('bonk', L2 + 3, 'boing', { up: 1 }); cue('bonk', L2 + 19, 'thud'); cue('bonk', L2 + 21, 'clack'); cue('bonk', L2 + 26, 'clack', { v: .5 }); cue('bonk', L2 + 27, 'dizzy', { d: 20 })
  cue('bonk', L2 + 34, 'rattle', { d: 6 })

  // 3 · no cut. We are still close: the phone rattles, the line comes out of the top of it in a curl and lies down on the floor.
  //     Then we go back with it, a long way, until he is a small thing at the left and it grows across the whole sheet. It grows the way
  //     something grows that lies on a floor: every bit of new length first stands up behind its tip as a hump, and is pushed out flat;
  //     nothing of it ever goes below the floor. At the far end it stands up and opens. He sees it, gets on his knees, tugs:
  //     the tug runs all the way over as a hump. Then he pulls with everything: the line comes off the floor and the violet bends over to him
  //     like a rod with a fish on it. It lets go, and he is fetched: along the floor, flat out, in ten pictures, into its foot. Donk
  const Z3 = .42, K3 = 26, YL = 1774, XL = 400, VXL = 4174, STEM3 = 8.6 * K3, R3 = 1.5 * K3, ZC = BK / K3, LS = 3, TL1 = 69, TUG = 100, HEAVE = 122, GO3 = 142, DONK = 152, XK = XL + 1.3 * K3
  // where he lies in this picture's own measure, and the one place on the screen that does not move while we go back: the view turns round it
  const HCf = J_(st, put(FLAT, { x: XL, floor: YL, k: K3, sd: 9 })).hc, O0 = [HCb[0] - ZC * HCf[0], HCb[1] - ZC * HCf[1]], CF = [-O0[0] / (ZC - Z3), -O0[1] / (ZC - Z3)], CS = [Z3 * CF[0], Z3 * CF[1]]
  const smo = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10) }, outF = f => smo((f - 14) / 28), viewF = f => { const z = ZC * (Z3 / ZC) ** outF(f); return { z, x: CS[0] - z * CF[0], y: CS[1] - z * CF[1] } }
  const PHF = [HCf[0] + 484 / ZC, HCf[1] + (FLR - HCb[1]) / ZC], YLN = HCf[1] + (BF - 4 - HCb[1]) / ZC
  const SEE3 = P('belly', { nk: -60, hd: -84, gaze: [.13, .03], eyeR: 1.3, aN: [78, 2, 0], lN: [180, -30, -110], lF: [181, -56, -140] }), RAM3 = P('ram', { nk: -24, hd: -40, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] })
  const KN = (sp0, sp1, more = {}) => ({ face: 1, sp: [sp0, sp1], nk: sp1 + 6, hd: sp1 + 10, lN: [84, 176, 172], lF: [98, 178, 174], gaze: [.1, .02], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], ...more })
  const K0 = KN(-84, -80, { aN: [-8, -20, -10], aF: [2, -10, 0] }), KT = KN(-102, -106, { aN: [18, -50, -30], aF: [28, -40, -20] }), KF = KN(-56, -42, { aN: [-10, -4, 0], aF: [0, 4, 0], mouth: 'o' }), KB = KN(-134, -148, { aN: [-22, -12, -6], aF: [-12, -4, 0], mouth: 'O', nk: -130, hd: -114, lN: [70, 176, 172], lF: [84, 178, 174] }), KB2 = KN(-146, -162, { aN: [-24, -14, -8], aF: [-14, -6, 0], mouth: 'O', nk: -138, hd: -118, lN: [62, 176, 172], lF: [76, 178, 174] })
  // how far the line has grown (0 to 1). Eleven pushes, one every six pictures; between two of them its tip all but stops
  const NC = (TL1 - LS) / 6, grown = f => { const t = clamp((f - LS) / 6, 0, NC), i = Math.floor(t), u = t - i; return ((i + u - .85 * Math.sin(TAU * u) / TAU) / NC) ** 2 }
  // the humps: they run along it to the tip and are tallest just behind it. Close by they are short and low, from far off long and tall
  const humps = f => { const w = sstep((f - 10) / 26), lam = lerp(90, 360, w), amp = K3 * lerp(1.1, 7.4, w) * (f < TL1 ? 1 : Math.exp(-(f - TL1) / 7)), tau = (f - LS) / 6
    return (x, x0, x1) => { const d = x1 - x; return d <= 0 || x <= x0 ? 0 : amp * Math.sin(Math.PI * (d / lam + tau)) ** 4 * sstep(d / (.4 * lam)) * Math.exp(-d / (2.4 * lam)) * sstep((x - x0) / (.6 * lam)) } }
  const slide3 = f => 2.2 * K3 * prog(f, HEAVE + 4, GO3, 'lin'), X0D = XK + 2.2 * K3, X1D = VXL - 3.75 * K3, eD = g => g < 2 ? .05 * (g / 2) ** 2 : .05 + .95 * Math.min(1, (g - 2) / 8), xD = g => lerp(X0D, X1D, eD(g))
  shot('far', 156, (s, st, f) => { const V = viewF(f), e = outF(f); inset(s, { x: V.x, y: V.y, z: V.z }, () => { const u0 = s.u; s.u = (u0 ?? 1) * lerp(1, .66, e); try { const k = K3, g = f - GO3, yl = lerp(YLN, YL - 2, e)
    const taut = f < HEAVE ? 0 : prog(f, HEAVE, HEAVE + 3, 'outX')
    // ---- he
    let po, r, top
    if (g < 0) { const UPL = { ...SEE3, nk: -70, hd: -98 }, a = act(f, [[0, FLAT], [44, FLAT], [52, SEE3, 'back'], [80, SEE3], [83, UPL, 'outX'], [86, UPL], [94, K0, 'back'], [TUG - 2, K0], [TUG + 3, KT, 'out'], [TUG + 9, K0, 'io'], [HEAVE - 6, K0], [HEAVE - 1, KF, 'io'], [HEAVE + 3, KB, 'outX'], [HEAVE + 8, KB], [GO3, KB2, 'lin']]), tr = f >= HEAVE + 5 ? (f % 2 ? 1.6 : -1.6) * (1 + (f - HEAVE - 5) / 9) : 0
      po = put({ ...a, ...morph(prog(f, HEAVE, HEAVE + 3, 'out'), 1.16, { ua: 2.05, fa: 1.9 }), blink: f < 6 ? 1 : 0 }, { x: lerp(XL, XK, prog(f, 86, 94, 'io')) + slide3(f) + tr, floor: YL, k, sd: 9 }); po.y += tr * .5
      const rc = kf(f, [[82, 0], [87, 1, 'outX'], [88, 1], [93, 0, 'io']]); if (rc > 0 && f < 88) { const J = J_(st, po); armTo(po, 'N', mix2(J.haN, [PHF[0] - .6 * k, PHF[1] - .3 * k], rc), null, { max: 3 }) }
      r = fig(s, po); if (f < 46) { const hq = r.J.hc; dizzy(s, [hq[0] - k * .1, hq[1] - k * lerp(1.25, 1.3, e)], k * lerp(.8, 1.3, e) * (1 - sstep((f - 40) / 6)), 36 + f) } }
    else if (f < DONK) { const b = mixPose(KB2, RAM3, E.outX(clamp(g / 2))), stz = 1 + .55 * clamp(g / 2); po = put({ ...b, ...sq(st, stz, { th: 1.75 * 1.45, sh: 1.7 * 1.45, ua: 2.5, fa: 2.3 }) }, { x: xD(g), floor: YL, k, sd: 9 }); r = fig(s, po) }
    else { const q = f - DONK, b = mixPose(RAM3, P('squash'), .55); po = put({ ...b, ...sq(st, kf(q, [[0, .62], [2, .52, 'out'], [4, .7, 'io']])), eyes: 'none' }, { x: X1D + 1.3 * k, floor: YL, k, sd: 9 }); r = fig(s, po) }
    // ---- the phone: where it came down; it rattles before anything comes out of it. Later in his hand
    const psz = k * lerp(1.6, 1.05, sstep((f - 80) / 8)), sh = f < 4 ? Math.sin((36 + f) * 2.6) : 0
    if (f < 88) top = phone(s, st, { x: PHF[0] + 2 * sh / ZC, y: PHF[1], a: 3 * sh, ...sqPhone(psz, 1), sd: 5, screen: 0 }).top
    else if (f < DONK) top = held(s, st, r.J, 'N', { size: psz / k }).top
    else { const q = f - DONK; top = [r.J.hc[0] + k * (1 + .9 * q), YL - k * (2.4 + 1.6 * q - .22 * q * q)]; phone(s, st, { x: top[0], y: top[1], a: -40 - 70 * q, h: k * 1.05, sd: 5 }) }
    // ---- the violet: it stands up, it nods when the tug gets there, it comes over when he pulls, it whips back, and it takes the hit
    const th = f < HEAVE ? (f >= TL1 + 6 ? 10 * ring(f - TL1 - 6, 2.4, 4) : 0) - (f >= TUG + 11 ? 16 * wob(f - TUG - 11, 3, 5) : 0) : g < 0 ? -72 * taut - 14 * prog(f, HEAVE + 4, GO3, 'lin') + (f > HEAVE + 5 ? (f % 2 ? 1.5 : -1.5) : 0) : f < DONK ? kf(g, [[0, -86], [3, 26, 'outX'], [6, -20, 'io'], [10, -30, 'io']]) : kf(f - DONK, [[0, 30], [2, 64, 'outX'], [4, 50, 'io']])
    const C = vrod(VXL, YL, STEM3, R3, th, 1, { p: f >= DONK ? 1 : 1.25 }), tipS = C[14]
    // ---- the line
    if (f >= LS && f < DONK) { const H = humps(f), step = clamp(9 / V.z, 3, 16), x1 = f < TL1 ? lerp(top[0], VXL, grown(f)) : VXL, c = (f - TUG) / 12, xc = lerp(top[0], VXL, c), tug = x => c >= 0 && c <= 1.1 ? 5.4 * k * (1 - .45 * c) * Math.exp(-(((x - xc) / (5 * k)) ** 2)) : 0
      const curl = [top, [top[0] + 8.5, top[1] - 7.5], [top[0] + 16.5, top[1] - 2], [top[0] + 10, top[1] + 4], [top[0] + 24, yl]], x0 = f < 88 ? top[0] + 24 : top[0] + 2.2 * k
      let base
      if (f < 88 && x1 < top[0] + 28) base = part(spline(curl, false, 8), clamp((x1 - top[0]) / 28))
      else { base = f < 88 ? spline(curl, false, 8) : [top, [top[0] + .7 * k, top[1] + 1.5 * k]]; for (let x = x0 + step; x < x1 - 1; x += step) base.push([x, yl - H(x, x0, x1) - tug(x)]); base.push([x1, f < TL1 ? yl : YL]) }
      if (taut <= 0) st.thread(s, base, { sd: 9 }); else { const N = 60, vib = (g < 0 ? 76 * ring(f - HEAVE - 2, 6, 3.4) + (f > HEAVE + 8 ? 7 * Math.sin(f * 2.6) : 0) : 9 * Math.sin(f * 2.1)) * taut, Q = []; for (let i = 0; i <= N; i++) { const t = i / N, a = pointAt(base, t), b = mix2(top, tipS, t); Q.push([lerp(a[0], b[0], taut), lerp(a[1], b[1], taut) + vib * Math.sin(Math.PI * t)]) } st.thread(s, Q, { sd: 9 }) } }
    violet(s, { C, u: prog(f, TL1 - 1, TL1 + 8, 'outX'), o: E.back(clamp((f - TL1 - 6) / 8)) * (1 + .14 * wob(f - TL1 - 14, 3, 5)), r: R3, sd: 4, leafAt: [.2] })
    // ---- what the floor says about it: skid marks while he is held, dust where he leaves, scratches and lines where he is dragged
    if (f >= HEAVE + 5 && g < 0) for (let i = 0; i < 3; i++) ln(s, [[po.x + (2.4 + i * 1.3) * k, YL - 6], [po.x + (4.2 + i * 1.3) * k, YL - 9]], { sd: 80 + i, drift: .2, once: 1 })
    if (f >= HEAVE && f < HEAVE + 6) ticks(s, st, [top[0] + k, top[1]], 1.4 * k, (2.4 + (f - HEAVE) * .3) * k, 5, { a0: -60, a1: 60, sd: 31 })
    if (g >= 0) { for (const [i, g0] of [0, 1.5].entries()) { const q = (g - g0) / 9; if (q >= 0 && q < 1) for (const [j, [dx, rr]] of [[0, 1.3], [-2.6, 1.9], [2.2, 1.1]].entries()) ln(s, circle(X0D + dx * k - 2 * k * q + i * 5 * k, YL - k * (.6 + 1.8 * q) - j * 6, rr * k * (1 + 1.5 * q), rr * k * .7 * (1 + 1.5 * q), 12), { sd: 70 + i * 3 + j, drift: .3, once: 1 }) }
      if (f < DONK) { if (g >= 1) { for (let j = 1; j <= 6; j++) { const xj = po.x - (5 + j * 5.5) * k * clamp(g / 3); ln(s, [[xj, YL - 4], [xj - 3.6 * k, YL - 7]], { sd: 60 + j, drift: .2, once: 1 }) } speed(s, po.x - 13 * k - 34 * k * clamp(g / 3), po.y - 2.1 * k, 5, 30 * k * clamp(g / 3), { dy: .85 * k, sd: 2 }) } }
      else { const q = f - DONK, c0 = [VXL - .4 * k, YL - 1.2 * k]; ticks(s, st, c0, 1.6 * k, (2.6 + q * .5) * k, 7, { a0: -170, a1: -20, sd: 33, jit: .5 }) } } } finally { s.u = u0 } }) },
  { cam: f => f >= DONK ? shakeCam(f, DONK, 16) : f >= GO3 && f < GO3 + 8 ? shakeCam(f, GO3, 7) : f >= HEAVE && f < HEAVE + 8 ? shakeCam(f, HEAVE, 5) : null })
  cue('far', LS, 'sprout'); for (let i = 0; i < NC; i++) cue('far', LS + 3 + i * 6, 'hump', { n: i, of: NC }); cue('far', TL1 - 1, 'rise'); cue('far', TL1 + 6, 'bloom'); cue('far', 83, 'take'); cue('far', 88, 'pick'); cue('far', TUG + 1, 'pluck', { v: .6 }); cue('far', TUG + 1, 'ripple', { d: 12, far: 1 }); cue('far', TUG + 12, 'nod'); cue('far', HEAVE - 6, 'creak', { d: 6 }); cue('far', HEAVE, 'twang'); cue('far', HEAVE + 4, 'strain', { d: GO3 - HEAVE - 4 })
  cue('far', GO3, 'zip'); cue('far', GO3 + 1, 'scrape', { d: DONK - GO3 - 1 }); cue('far', DONK, 'donk')

  // 4 · close, on the hit: his head is at its foot and it is bent right over. It whips back and shakes; he comes off it and lies there.
  //     It looks at him. He puts his hand on it, the whole hand: it shivers, winds itself down into a spring, and goes.
  //     It leaves him sitting, looking up after it; the phone lies where it came down
  const K5 = 124, F5 = 950, X5 = 150, H5 = 2.6 * K5, R5 = 54
  const at5 = (po, more = {}) => put({ ...po, ...more }, { x: X5, floor: F5, k: K5, sd: 13 })
  const OPEN = more => ({ ...P('point', more), hand: {} }), READY = OPEN({ aN: [-12, -44, -30] }), TOUCH = OPEN({ aN: [-22, -16, -12] }), BACKOFF = OPEN({ aN: [6, -96, -70], hd: -66, nk: -52 }), NOSE = P('nose'), SIT5 = P('sit'), SQP = { ...mixPose(P('ram'), P('squash'), .55), order: FLAT.order }
  const T1 = (() => { const J = J_(st, at5(TOUCH)); return polar(J.haN, J.hdirN, K5 * .1) })(), VX5 = T1[0] + 10, PH5 = VX5 + 1.7 * K5, GO5 = 96, HIT5 = [VX5 - .62 * K5, F5 - .62 * K5], NH5 = J_(st, at5(FLAT)).hc
  shot('flower', 103, (s, st, f) => { const k = K5
    // ---- he
    let r
    if (f < 12) { const u = E.out(clamp((f - 3) / 8)), a = f < 3 ? SQP : mixPose(SQP, FLAT, clamp((f - 3) / 6)), po = pin({ ...a, ...sq(st, kf(f, [[0, .56], [3, .6], [7, 1.14, 'outX'], [12, 1, 'io']])), eyes: 'none' }, mix2(HIT5, NH5, f < 3 ? 0 : u), k, 13); r = fig(s, po) }
    else if (f < GO5 + 1) { const a = act(f, [[12, FLAT], [22, FLAT], [30, NOSE, 'back'], [42, NOSE], [52, READY, 'io'], [54, READY], [60, TOUCH, 'io'], [62, TOUCH], [66, BACKOFF, 'outX'], [81,BACKOFF],[92,{...BACKOFF,sp:[-3,-13],aN:[15,-114,-93],hd:-46,nk:-37},'lin'],[95,{...BACKOFF,sp:[0,-8],hd:-46},'lin'],[96,BACKOFF,'lin']]), w0 = f >= 30 ? 7 * wob(f - 30, 3, 5) : 0; r = fig(s, at5({ ...a, hd: a.hd + w0, eyes: f < 16 ? 'none' : undefined, blink: (f >= 16 && f < 21) || (f >= 34 && f < 38) ? 1 : 0, mouth: f >= 62 ? 'o' : 0, eyeR: f >= 62 ? 1.3 : 1 })) }
    else {
      // One take off the floor. Keep his eyes clear of the near hand as the elbows fly up.
      const g=f-GO5, start=at5(BACKOFF), arc=[0,118,166,186,176,154,125]
      const T={...SIT5,sp:[-43,-52],nk:-67,hd:-76,aN:[-27,-36,-29],aF:[11,-23,-14],lN:[164,-121,-141],lF:[167,-152,-161]}
      const B={...T,sp:[-70,-94],nk:-96,hd:-92,aN:[-11,-47,-43],aF:[-7,-43,-27],lN:[80,167,170],lF:[48,158,130]}
      const C={...B,sp:[-92,-111],hd:-122,aN:[2,-48,-30],aF:[-18,-27,-36],lN:[-19,64,17],lF:[-36,54,8]}
      const pose=act(g,[[0,BACKOFF],[2,T,'lin'],[4,B,'lin'],[5,{...mixPose(B,C,.5),lN:[5,140,105],lF:[-17,119,83]},'lin'],[6,C,'lin']])
      r=fig(s,{...pose,...sq(st,1+.095*Math.sin(Math.PI*g/6)),x:lerp(start.x,VX5-535,g/7),
         y:start.y-arc[g],sd:13,k,eyeR:1.6,mouth:'O',gaze:[.09,-.27]})
      if(g<5)ticks(s,st,r.J.hc,81+g*6,109+g*19,4,{a0:-161,a1:-100,sd:31})
    }
    const h = r.J.hc
    if (f < 5) ticks(s, st, [VX5 - 10, F5 - k * .7], k * .5, k * (.9 + f * .14), 7, { a0: -200, a1: -30, sd: 31 })
    if (f < 16) for (const [i, [du, dv]] of [[-1.2, -1.7], [-1.9, -1.2]].entries()) { const q = f / 16, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06) }
    if (f >= 8 && f < 28) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, f)
    // ---- the phone: out of his hands when he hit, and down beside him
    { const t = clamp(f / 9), t2 = clamp((f - 9) / 7), y0 = F5 - k * .2; phone(s, st, { x: PH5 + 70 * (1 - t), y: f < 9 ? lerp(-260, y0, t ** 1.7) : y0 - 40 * 4 * t2 * (1 - t2), a: f < 9 ? -4 - 400 * (1 - t) : -4 + 14 * (1 - t2), ...sqPhone(k * .9, f >= 9 && f < 12 ? .7 : 1), sd: 5 }); if (f >= 9 && f < 13) ticks(s, st, [PH5, F5 - 2], 60, 84, 4, { a0: -150, a1: -30, sd: 33 }) }
    // ---- the violet
    const th = f < 60 ? 64 * ring(f, 2.3, 3) - (f >= 28 && f < 42 ? 7 * (Math.sin(Math.PI * clamp((f - 28) / 6)) + Math.sin(Math.PI * clamp((f - 35) / 6))) : 0) : f < 66 ? 8 * sstep((f - 60) / 2) + 5 * Math.sin((f - 60) * 2.4) : 4 * ring(f - 66, 3, 14)
    const nod = kf(f, [[0, 1], [16, 1], [20, 1.25, 'io'], [28, -1, 'back'], [60, -1], [70, 0, 'io'], [108, 0]])
    if (f < 70) { violet(s, { C: vrod(VX5, F5, H5, R5, th, nod, { p: f < 12 ? 1.1 : 1.5 }), r: R5, sd: 6, turn: 24 * (1 - nod) * .5 + th * .5, leafAt: [.12] }); if (f >= 60 && f < 64) ticks(s, st, [T1[0] + 14, T1[1]], 16, 34, 3, { a0: -50, a1: 50, sd: 35 }) }
    else if (f < GO5) { const d = prog(f, 70, 84, 'io'), sh = f >= 82 ? (f % 2 ? 1 : -1) * (2 + (f - 82) * .6) : 0, top = [VX5 + sh*.48, F5 - lerp(H5, k * 1.0, d)]; st.violet(s, { stem: [...coil([VX5, F5], top, 5, k * .2 * d + .5), [top[0], top[1] - R5 * .12 * (1 - d)], [top[0], top[1] + R5 * .3 * (1 - d)]], r: R5, sd: 6, leaves: 1, leafAt: [.05], flat: lerp(1, .45, d), turn: 12 * (1 - d) })
      if (d > .9) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[top[0] + e * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + e * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + e, drift: .2, once: 1 }) }
    else {
      const g=f-GO5,t=g/7, tip=F5-124-2220*(1-(1-t)**1.38)
      st.thread(s,spline([[VX5,F5],[VX5-4,lerp(F5,tip,.34)],[VX5+5,lerp(F5,tip,.7)],[VX5,tip]],false,10),{sd:8})
      st.violet(s,{stem:[[VX5,tip+53],[VX5,tip]],r:R5,sd:6,leaves:0})
      for(let i=0;i<5;i++){const x=VX5+(i%2?1:-1)*(88+40*i),y=tip+190+i*241
        if(y<F5-200) ln(s,[[x,y],[x+2,y+150]],{sd:60+i,once:1})}
    } },
    {cam:f=>({x:VX5,y:540+(f<9?12*wob(f,4,10):0),z:1})})
  cue('flower', 0, 'wobble', { v: 1.6 }); cue('flower', 3, 'boing'); cue('flower', 8, 'dizzy', { d: 18 }); cue('flower', 9, 'clack', { v: .6 }); cue('flower', 22, 'turn'); cue('flower', 31, 'nod'); cue('flower', 38, 'nod'); cue('flower', 60, 'pat'); cue('flower', 60, 'tink'); cue('flower', 61, 'shiver', { d: 6 }); cue('flower', 70, 'crank', { d: 14 }); cue('flower', 82, 'rattle', { d: 12 }); cue('flower', GO5, 'shoot'); cue('tall',2,'thud',{v:.72})
}
