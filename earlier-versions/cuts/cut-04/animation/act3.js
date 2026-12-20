// III · the wall. On the rocket through everything he made; the rocket has had enough and stops, he does not: through the air, head first,
// into the wall (we cut to both sides on the thud, and there is somebody lying on the other one too). Up again, he pushes, gives up,
// takes the phone, jumps back, winds himself up, and pushes it through. No long legs any more, and nobody walks.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { phone, wallPath, bump, spike, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, skull, bone, eye, arrow, cross, star, head } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, sunThing } from './engine/things.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, cue, legTo, armTo, tail } from './kit.js'
import { worldAt } from './act2.js'
import { rider, riderPo, turnPose, RIDE } from './rocketeer.js'
import { BASE, WY, lying, leftOf } from './side.js'

const ORD = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], HST = 3.7347, LEG = 3.45      // how high his hips are when he stands, and how long his legs are, in heads
export function addAct3({ shot }) {
  // 10 · all of it at once, and he goes through the middle of it on his rocket, upwards. Everything slams in two pictures apart and none of it stops moving
  const KO = 56, ZO = 1.05 * KO / 40, rkO = f => ({ x: lerp(-470, 1680, f / 60), y: lerp(960, 400, f / 60) + 30 * Math.sin(TAU * f / 20), r: -15 + 7 * Math.cos(TAU * f / 20) })
  const SEATO = f => ({ ...RIDE, sp: [-78, -66], nk: -66, hd: -62 + 22 * Math.sin(f / 4), aF: [-66 + 12 * Math.sin(f / 2), -94, -90], aN: [150, 190, 190], gaze: [.06, -.12 + .2 * Math.sin(f / 5)], mouth: 'O' })
  shot('orgy', 60, (s, st, f) => { const D = drawer(s, st), inn = i => 1 - E.back(clamp((f - i * 2) / 10)), bt = Math.floor(f / 6)
    D.field(spline([[380, 300], [820, 150], [1260, 260], [1400, 600], [1100, 880], [580, 900], [320, 640]], true, 6), 'pink', { dir: 78, w: 90, sd: 3 }); for (const [i, [dx, dy, L]] of [[640, 890, 150], [820, 880, 90], [1040, 860, 200]].entries()) D.drip(dx, dy, L * clamp(f / 30), 'pink', 90 + i)
    { const Q = [[1180, -20], [1940, -20], [1940, 470], [1500, 560], [1220, 420]]; D.wash(Q, 'sky', { sd: 4, a: .7, edge: .4, mottle: .8 }); D.paint(Q, 'sky', { dir: 8, w: 54, sd: 5, cover: .5, dry: .95 }) }
    D.field(spline([[980, 690], [1500, 570], [1960, 610], [1990, 1120], [1040, 1120]], true, 5), 'orange', { dir: -6, w: 66, sd: 7 }); D.wash([[-20, 780], [520, 740], [780, 900], [700, 1100], [-20, 1100]], 'ochre', { sd: 9 })
    mountains(D, { x: -160 - 500 * inn(0), y: 1260 + 30 * Math.sin(f / 9), s: 1.15, r: -7 + 2 * Math.sin(f / 13) }, 23); cow(D, { x: 1900 - f * 3, y: 70 - 700 * inn(1), s: 1.6, r: 180 + 9 * Math.sin(f / 10) }, 29)
    sunflower(D, { x: 150, y: 1520 + 900 * inn(2), s: 3.3, r: 6 + 5 * Math.sin(f / 7), sq: 1 + .05 * Math.sin(f / 3) }, 33, { h: 430, r: 64, bend: 40 })
    giraffe(D, { x: 560 + f * 1.6, y: 1330 - f * 2.2 + 900 * inn(3), s: 1.5, r: 52 + 3 * Math.sin(f / 8) }, 37, { neck: 760, knotAt: .5 }); const hp = Math.abs(Math.sin(TAU * f / 24)); house(D, { x: 1400 + 800 * inn(4) - f * 1.5, y: 1100 - 46 * hp, s: 1.5, lean: .16 + .06 * Math.sin(TAU * f / 24), sq: 1.1 - .08 * hp }, 19, { legs: 1, smoke: 2 })
    dancer(D, { x: 1010, y: 560 - 26 * Math.abs(Math.sin(TAU * f / 24)) + 700 * inn(5), s: 1.9 }, bt, 25); dancer(D, { x: 1500, y: 520 - 26 * Math.abs(Math.cos(TAU * f / 24)) + 700 * inn(6), s: 1.7, f: -1 }, bt + 1, 28)
    for (const [i, [bx, by, r, k]] of [[800, 950, -8, 1.3], [1060, 968, 6, 1.1]].entries()) skull(D, { x: bx, y: by - 16 * Math.abs(Math.sin(f / 4 + i)), s: k, r: r + 10 * Math.sin(f / 5 + i) }, 35 + i); for (const [i, [bx, by, r]] of [[940, 1030, -14], [1250, 1010, 9]].entries()) bone(D, { x: bx, y: by, s: 1.3, r: r + f * 9 * (i ? 1 : -1) }, 41 + i)
    head(D, { x: 60, y: 870 + 300 * inn(7), s: .72, r: -6 }, 17); sunThing(D, { x: 1700, y: 150 - 400 * inn(3), s: 1 + .06 * Math.sin(f / 4) }, 61); eye(D, { x: 1500, y: 330, s: 1.3, r: 10 }, 53)
    for (const [i, [ax, ay, k, r, c]] of [[1040, 330, 1.5, -12, 'blue'], [300, 980, 1.4, 4, 'red']].entries()) arrow(D, { x: ax + 30 * Math.sin(f / 4 + i), y: ay, s: k, r }, 57 + i, c); for (const [i, [cx, cy, c]] of [[980, 150, 'red'], [1180, 470, 'black'], [520, 700, 'red'], [1880, 560, 'red']].entries()) (i % 2 ? star : cross)(D, { x: cx, y: cy, s: 1.6 * (1 + .3 * Math.sin(f / 2 + i)) }, 63 + i, c)
    if (f > 8) { D.splat(1260, 640, 150, 'pink', 71, 22); D.splat(700, 240, 120, 'orange', 73, 16); D.splat(1640, 860, 130, 'black', 75, 18) }
    // him, through the middle of it, and his line round everything
    const q = rkO(f), J = J_(st, riderPo({ ...q, z: ZO, k: KO, pose: SEATO(f) }).po), ph = polar(J.haN, J.hdirN + 180, KO * .9), w = 40 * Math.sin(f / 5), v = 40 * Math.cos(f / 6)
    ln(s, part(spline([ph, [J.hc[0] - 300 + w, J.hc[1] - 150], [J.hc[0] + 40, J.hc[1] - 300 + v], [J.hc[0] + 420 - w, J.hc[1] - 130], [J.hc[0] + 360, J.hc[1] + 230 + v], [J.pel[0] + 60 + w, J.pel[1] + 400], [J.pel[0] - 380, J.pel[1] + 330 - v], [J.pel[0] - 560 + w, J.pel[1] - 20], [J.pel[0] - 300, J.pel[1] - 270 + v], [J.pel[0] + 120, J.pel[1] - 360], [1500, 600 + w], [1960, 520]]), prog(f, 0, 30, 'out')), { sd: 61 })
    rider(s, { ...q, z: ZO, k: KO, f, fire: 430 + 90 * Math.sin(f * 1.7), pose: SEATO(f), sqz: 1 + .05 * Math.sin(TAU * f / 10) }) }, { cam: f => ({ x: 960 + 7 * Math.sin(f * 1.3), y: 540 + 6 * Math.cos(f * 1.7), z: 1.02 }) })
  cue('orgy', 0, 'roar', { d: 60, big: 1 }); for (let i = 0; i < 8; i++) cue('orgy', i * 2, 'slam', { n: i }); cue('orgy', 20, 'whee', { up: 1 })

  // 11 · the rocket has had enough. It coughs, rears like a horse, and stops dead in the air; he does not. We see the wall before he does.
  //      Head first, flat on to it like something thrown at a window: he stays, sticking out of it, and twangs. Then he hangs, slides down it, and comes off it like a tree
  const KW = 40, GW = G - 6, WXW = 4260, RS = 3060, BUCK = 24, IMP = 48, DROOP = 61, SLIDE = 70, STOOD = 78, FALL = 80, THUD = 92, YI = 446
  const camW = f => f <= BUCK ? 2100 + 360 * (1 - (1 - f / BUCK) ** 2) : lerp(2460, 2760, sstep((f - BUCK) / 20))
  const cough = f => { for (const t of [8, 14, 19]) if (f >= t && f < t + 4) return Math.sin(Math.PI * (f - t) / 4); return 0 }
  const rear = f => kf(f, [[0, 0], [18, 0], [BUCK - 1, -30, 'io'], [BUCK + 3, 54, 'outX'], [BUCK + 8, 12, 'io'], [BUCK + 13, 30, 'io'], [BUCK + 20, 22, 'io'], [96, 36, 'io']])
  const rkW = f => { const b = Math.min(f, BUCK); return { x: camW(b) + 600 - 46 * cough(b) + (f >= 20 && f < BUCK ? (f % 2 ? 5 : -5) : 0), y: 390 + 40 * Math.sin(TAU * (b + 9) / 28) * (1 - sstep(b / 20)) + 44 * sstep(b / 22) + 22 * cough(b) + (f > BUCK ? 40 * sstep((f - BUCK) / 6) + 5 * Math.sin(f / 9) : 0), r: rear(f) } }
  const SEATW = f => { const look = prog(f, 8, 11, 'out') * (1 - prog(f, 13, 15, 'io')), down = prog(f, 14, 16, 'out') * (1 - prog(f, 18, 20)), cl = prog(f, 19, 23, 'io'), pat = f >= 15 && f < 18
    return { ...RIDE, sp: [-84 + 22 * cl + 6 * look, -76 + 30 * cl + 8 * look], nk: -72 + 26 * cl - 10 * look, hd: -68 + 30 * cl - 30 * look + 34 * down, gaze: look > .4 ? [-.5, .12] : down > .4 ? [0, .4] : [.08, 0], aF: f < 8 ? [-70, -92, -90] : pat ? [70, 96 + (f % 2 ? 22 : 0), 90] : mixV([14, 24, 10], [48, 96, 100], cl), aN: mixV([152, 192, 190], [124, 164, 170], cl), mouth: f < 8 || cl > .5 ? 'O' : 'o', eyeR: 1 + .3 * cl } }
  // through the air: where his head is. It leaves the seat one picture before the rocket is all the way down
  const rkS = f => { const q = rkW(f); return { x: q.x, y: q.y - 6, r: q.r, k: KW } }, R23 = riderPo({ ...rkS(BUCK - 1), pose: SEATW(BUCK - 1) }), H0 = J_(st, R23.po).hc, HIM0 = (({ x, y, k, sd, ...a }) => a)(R23.po)
  const uW = f => clamp((f - BUCK + 1) / (IMP - BUCK + 1)), headW = f => { const u = uW(f), e = u < .14 ? .08 * (u / .14) ** 2 : .08 + .92 * (u - .14) / .86; return [lerp(H0[0], WXW - .3 * KW, e), lerp(H0[1], YI, u) - 4 * 46 * u * (1 - u)] }
  const tanW = f => { const a = headW(f - .5), b = headW(f + .5); return Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }
  const FLYP = (th, fl) => ({ face: 1, sp: [th, th], nk: th, hd: th - 24, aN: [th + 170 - fl * .7, th + 186 - fl, th + 180], aF: [th + 192 + fl * .7, th + 176 + fl, th + 180], lN: [th + 174 + fl * .6, th + 183 + fl, th + 180], lF: [th + 187 - fl * .6, th + 177 - fl, th + 180] })
  const flyW = f => { const th = tanW(f), bl = E.out(clamp((f - BUCK + 1) / 5)), u = uW(f)
    return pin({ ...mixPose(HIM0, FLYP(th, 7 * Math.sin(f * 1.9)), bl), ...sq(st, 1 + .5 * bl, { th: 1.75 * (1 + .25 * bl), sh: 1.7 * (1 + .25 * bl) }), gaze: u < .36 ? [-.4, .1] : [.1, 0], mouth: 'O', eyeR: u > .78 ? 1.55 : 1.1, order: ORD }, headW(f), KW, 21) }
  // on the wall: his head is where it hit, and everything else hangs on that
  const TH1 = tanW(IMP - .5), YS = GW - 7.185 * KW, HN = [WXW - 3, YI - 1.9 * KW], HF = [WXW - 3, YI + 1.5 * KW], F0 = [WXW - 10, GW], PH0 = J_(st, flyW(IMP - 1)).haN
  const stuckW = f => { const g = f - IMP, k = KW; let po, hc, hn = HN, hf = HF, stick = 1
    if (f < DROOP) { const q = kf(g, [[0, 1.3], [1, .82, 'lin'], [3, .42, 'out'], [6, 1.24, 'outX'], [9, .95, 'io'], [12, 1, 'io']]), hq = kf(g, [[0, .78], [2, .46, 'out'], [6, .66, 'io'], [13, .74, 'io']]), fold = kf(g, [[0, 0], [1, .35, 'lin'], [3, 1, 'out'], [6, -.12, 'outX'], [9, .04, 'io'], [12, 0, 'io']])
      const tw = t => t < 3 ? TH1 * (1 - t / 3) : 15 * Math.exp(-(t - 3) / 4.5) * Math.sin(TAU * (t - 3) / 4.2), th = tw(g), thL = tw(Math.max(0, g - 1.2)) * 1.2, thS = tw(Math.max(0, g - 2.4)) * 1.4, lq = lerp(1, .66, clamp(fold))
      po = { face: 1, sp: [th, th * .6], nk: th * .3, hd: 0, aN: [th + 170, th + 186, th + 180], aF: [th + 192, th + 176, th + 180], lN: [180 + thL - 72 * fold, 180 + thS + 84 * fold, 180 + thS], lF: [180 + thL + 62 * fold, 180 + thS - 74 * fold, 180 + thS], ...sq(st, q, { head: hq, headW: .9 / Math.sqrt(hq), th: 1.75 * lq, sh: 1.7 * lq }) }
      hc = [WXW - (.5 * hq * k + 1), YI + 5 * sstep(g / 12)]; stick = kf(g, [[0, 0], [2, 1, 'outX']]) }
    else if (f < SLIDE) { const d = (f - DROOP) / 8, dr = t => -90 * E.in(clamp(t)), w = E.io(clamp(d)), bo = f >= SLIDE - 1 ? 14 * Math.exp(-(f - SLIDE + 1) / 2) : 0, hq = lerp(.74, 1.32, w), hw = lerp(.9 / Math.sqrt(.74), .48, w), hd = -90 * w
      po = { face: 1, sp: [dr(d + .05), dr(d)], nk: dr(d), hd, aN: [-40, -80, -90], aF: [40, 80, 90], lN: [180 + dr(d - .1) + bo, 180 + dr(d - .22) + bo * 1.6, lerp(180, 40, w)], lF: [184 + dr(d - .14) + bo, 178 + dr(d - .28) + bo * 1.4, lerp(180, 50, w)], ...sq(st, 1 + .07 * Math.sin(Math.PI * clamp(d)), { head: hq, headW: hw }) }
      hc = [WXW - .5 * k * Math.hypot(hq * Math.cos(hd * RAD), hw * Math.sin(hd * RAD)) - 1, YI + 5] }
    else if (f < FALL) { const t = (f - SLIDE) / (STOOD - SLIDE), e = E.in(clamp(t)), l = f - STOOD, dip = l >= 0 ? Math.sin(Math.PI * clamp(l / 3)) : 0
      po = { face: 1, sp: [-90, -90], nk: -90, hd: -90, aN: [-58, -84, -88], aF: [-112, -96, -90], lN: [90, 90, l >= 0 ? 0 : 40], lF: [92, 90, l >= 0 ? 0 : 50], ...sq(st, 1 - .12 * dip, { head: lerp(1.32, 1.62, Math.sin(Math.PI * clamp(t))), headW: .48 }) }
      hc = [WXW - .24 * k - 1, lerp(YI + 5, YS, e) + 12 * dip]; hn = [HN[0], lerp(HN[1], hc[1] - 2.3 * k, sstep((t - .3) / .7))]; hf = [HF[0], lerp(HF[1], hc[1] - 1.5 * k, sstep((t - .15) / .85))] }
    else { const th = f < THUD ? 90 * E.in((f - FALL) / (THUD - FALL)) : 90 - 7 * Math.sin(Math.PI * clamp((f - THUD) / 4)), HW = HST * k, flop = f >= THUD ? E.bo(clamp((f - THUD) / 9)) : 0, un = sstep(th / 30), aN = lerp(-58 - th, -174, flop), aF = lerp(-112 + 30 * sstep((th - 50) / 40) - th, -184, flop)
      return { face: 1, sp: [-90 - th, -90 - th], nk: -90 - th, hd: -90 - th + (f >= THUD ? 10 * wob(f - THUD, 3, 5) : 0), aN: [aN, aN - 26 * (1 - flop), aN - 30 * (1 - flop)], aF: [aF, aF + 16 * (1 - flop), aF + 22 * (1 - flop)], lN: [90 - th, 90 - th, -th - 10], lF: [94 - th, 92 - th, -th - 16], ...sq(st, 1, { head: lerp(1.32, 1, un), headW: lerp(.48, .8, un) }), blink: 1, x: F0[0] - Math.sin(th * RAD) * HW, y: GW - Math.cos(th * RAD) * HW - .55 * k * sstep(th / 90), k, sd: 21, order: ORD } }
    const p = pin({ ...po, order: ORD, eyes: g < 16 ? 'none' : undefined, blink: g >= 16 ? 1 : 0 }, hc, k, 21), a0 = { N: p.aN, F: p.aF }
    armTo(p, 'N', hn, -90, { max: 2.4 }); armTo(p, 'F', hf, f < SLIDE ? 90 : -90, { max: 2.4 }); if (stick < 1) { p.aN = mixV(a0.N, p.aN, stick); p.aF = mixV(a0.F, p.aF, stick); delete p.lenN; delete p.lenF }
    return p }
  shot('wall', 96, (s, st, f) => inset(s, { x: -215, y: lerp(-40, -225, sstep((f - IMP - 8) / (STOOD - IMP - 8))), z: 1.25 }, () => { const cam = camW(f), k = KW, wx = WXW - cam, g = f - IMP, rk = rkS(f), gx = Math.min(rkW(f).x - 100, RS - 100), D = drawer(s, st)
    worldAt(s, { x: -cam, y: -6, sc: 1, t: 500 + f, from: cam - 400, to: cam + 2400, line: [44, gx] })
    // what still comes out of the back of it: less each time, and then only smoke, left where it was made
    for (const t of [8, 14, 19, 26, 37, 55, 76]) { const a = f - t; if (a >= 0 && a < 24) { const p = riderPo(rkS(t)).at(0, 44); D.knot([p[0] - cam - a * 2.4, p[1] - a * 3.4], 12 + a * 2.2, ['graphite', 'grey', 'orange'], { sd: 400 + t, n: 4 }) } }
    let top = null, r = null
    if (f < BUCK) { const R = rider(s, { x: rk.x - cam, y: rk.y, r: rk.r, k, f, fire: Math.max(0, 300 * (1 - f / 21)) * (cough(f) > .2 ? .1 : 1), pose: SEATW(f), sqz: f >= 20 ? .88 : 1 + .05 * Math.sin(TAU * f / 14) }); top = R.top; r = R }
    else rider(s, { x: rk.x - cam, y: rk.y, r: rk.r, k, f, fire: 0, he: 0, sqz: f < BUCK + 4 ? .84 : 1 })
    if (f >= 19 && f < BUCK) for (const d of [-1, 1]) ln(s, [[rk.x - cam + 150 + d * 150, rk.y - 110 + d * 60], [rk.x - cam + 150 + d * 196, rk.y - 110 + d * 84]], { sd: 60 + d, drift: .2, once: 1 })
    // ---- he, from the moment he leaves it
    let hc = r ? r.J.hc : null
    if (f >= BUCK) { const po = f < IMP ? flyW(f) : stuckW(f); po.x -= cam; r = fig(s, po); hc = r.J.hc
      if (f < IMP) { top = held(s, st, r.J, 'N', { size: 1.0, turn: 180 }).top; const th = tanW(f); tail(s, [r.J.toeN[0] - 20, r.J.toeN[1]], th, 150 + 130 * uW(f), { n: 5, gap: 13, sd: 90, spread: .14 }) } }
    // ---- the wall: it gives where his head is, and rings; and once more where the rest of him arrives
    const rg = g >= 0 ? Math.exp(-g / 9) : 0, F = []; if (g >= 0) { F.push(bump(hc[1], g < 2 ? 110 : 64 * Math.exp(-g / 10) + 26 * wob(g - 2, 5, 3) + (f < FALL ? 9 : 9 * (1 - sstep((f - FALL) / 4))), 200), shake(YI + g * 8, 26 * rg, 150, 330)); if (f >= SLIDE - 1) F.push(bump(YI + 190, 30 * Math.exp(-(f - SLIDE + 1) / 3), 280)) }
    wall(s, st, F.length ? wallPath(1080, wx, sum(...F)) : wallPath(1080, wx), { sd: 30 })
    if (g >= 0 && g < 12) ticks(s, st, [wx + 56, YI], 70 + g * 6, 124 + g * 9, 6, { a0: -56, a1: 56, sd: 31 })
    if (g >= 0 && g < 16) for (const [i, [du, dv]] of [[-1.9, -2.2], [-2.7, -1.5]].entries()) { const q = g / 16, o = q < .3 ? E.out(q / .3) : 1 - E.in((q - .3) / .7), e = [hc[0] + du * k * o, hc[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .075); if (q < .4) ln(s, [[e[0] + k * .16, e[1] + k * .24], [e[0] + k * .3, e[1] + k * .48]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= SLIDE && f < FALL) for (const [i, dx] of [9, 24].entries()) ln(s, [[wx - dx, YI - 30 + i * 50], [wx - dx - 2, Math.max(YI + 10, hc[1] - 60 - i * 26)]], { sd: 76 + i, drift: .5, w: st.pen * .6 })
    if (f >= STOOD && f < STOOD + 4) for (const d of [-1, 1]) ln(s, [[wx - 40 + d * 40 - (d < 0 ? 40 : 0), GW - 4], [wx - 40 + d * 66 - (d < 0 ? 40 : 0), GW - 14]], { sd: 80 + d, drift: .2, once: 1 })
    if (f >= THUD && f < THUD + 5) { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[hc[0] + d * (130 + i * 40), GW - 4], [hc[0] + d * (176 + i * 46), GW - 12 - i * 8]], { sd: 84 + d + i * 3, drift: .2, once: 1 }) }
    // ---- the phone: with him until then; it hits the wall a moment after he does, and goes up and away (it comes down in the next picture)
    if (g >= 0) { const t = (g - 3) / 30, px = g < 3 ? lerp(PH0[0], WXW - 34, g / 3) - cam : wx - 34 - 200 * t, py = g < 3 ? lerp(PH0[1], YI - 100, g / 3) : YI - 100 - 1500 * t + 600 * t * t; if (py > -120) phone(s, st, { x: px, y: py, a: g < 3 ? 0 : -148 - 700 * t, h: 64, sd: 3 }); if (g >= 3 && g < 9) ticks(s, st, [wx - 30, YI - 100], 40, 60 + (g - 3) * 5, 4, { a0: 110, a1: 250, sd: 51 }) }
    // ---- the line. On the rocket it runs down behind him; in the air it is his tail; then it has not stopped yet, runs up in folds, and lies down
    const e = [gx - cam, GW - 8]
    if (f < BUCK) ln(s, spline([e, [e[0] + 70, e[1] + 4], [e[0] + 130, e[1] - 60], [top[0] - 50, top[1] + 90], top]), { sd: 11 })
    else if (g < 0) { const Q = [top]; for (let j = 1; j <= 14; j++) { const ff = f - j * 1.5; if (ff < BUCK - 1) break; const h = headW(ff); Q.push([h[0] - cam - 3.6 * k - j * 5, h[1] + 30 + 18 * Math.sin(j * .9 - f * .8)]) } Q.push([RS - cam + 90, rk.y - 210], [RS - cam - 40, lerp(rk.y, GW, .55)], [e[0] + 70, e[1] - 2], e); ln(s, spline(Q, false, 5), { sd: 11 }) }
    else if (g < 26) { const amp = (1 - .6 * prog(g, 2, 14, 'out')) * (1 - sstep((g - 10) / 16)), P1 = [wx - 170, lerp(YI + 60, GW - 10, sstep((g - 3) / 18))], Z = [e]; for (let i = 1; i <= 26; i++) { const q = (i / 26) ** .62, c = mix2(e, P1, q), a = (10 + 30 * q) * amp; Z.push([c[0] + (i % 2 ? -a * .7 : a * .7), c[1] + (i % 2 ? a : -a)]) } ln(s, spline(Z, false, 5), { sd: 11 }) }
    else ln(s, [e, [wx - 320, GW - 8], [wx - 170, GW - 10]], { sd: 11 }) }),
  { cam: f => f >= IMP && f < IMP + 13 ? shakeCam(f, IMP, 24) : f >= THUD ? shakeCam(f, THUD, 12) : f >= SLIDE - 1 && f < SLIDE + 7 ? shakeCam(f, SLIDE - 1, 7) : f >= BUCK && f < BUCK + 8 ? shakeCam(f, BUCK, 6) : null })
  cue('wall', 0, 'roar', { d: 8, dying: 1 }); for (const [i, t] of [8, 14, 19].entries()) cue('wall', t, 'cough', { n: i }); cue('wall', 15, 'pat'); cue('wall', 16, 'pat'); cue('wall', 19, 'creak', { d: 5 }); cue('wall', BUCK, 'buck'); cue('wall', BUCK + 1, 'fling', { d: IMP - BUCK - 1 }); cue('wall', IMP - 5, 'gasp')
  cue('wall', IMP, 'doink', { big: 1 }); cue('wall', IMP + 1, 'ringwall', { d: 22 }); cue('wall', IMP + 3, 'clack', { v: .6 }); cue('wall', IMP + 3, 'twang', { d: 10 }); cue('wall', DROOP, 'creak', { d: 8 }); cue('wall', SLIDE - 1, 'slap'); cue('wall', SLIDE, 'squeak', { d: STOOD - SLIDE }); cue('wall', STOOD, 'step'); cue('wall', FALL, 'creak', { d: 12 }); cue('wall', THUD, 'thud', { big: 1 })

  // 12 · both sides. On his: he, flat on his back, and everything he made. On the other: nothing, and somebody on his back whose foot wags.
  //      He sits up, gets up, puts both hands on it and pushes; his feet slip. He gives it up, fetches the phone with an arm that is long enough, and jumps back from it
  const KS = 36, WS = 1250, HS = HST * KS, FX = WS - 18, LY = [FX - LEG * KS - 5, BASE - .55 * KS], PHS = [LY[0] - LEG * KS - 92, BASE - 12], XJ0 = WS - 184, XJ1 = WS - 500, CR = 96, OFF = 102, LAND = 113, WX0 = 396 - 3000 * .56
  const JA = { face: 1, sp: [-90, -88], nk: -86, hd: -82, aN: [30, -30, -40], aF: [70, 30, 20], lN: [86, 92, 0], lF: [96, 90, 0], gaze: [.08, 0] }, JC = { ...JA, sp: [-60, -38], nk: -32, hd: -38, aN: [118, 150, 150], aF: [140, 170, 170] }
  const JT = { ...JA, sp: [-106, -114], nk: -106, hd: -94, aN: [-30, -52, -60], aF: [-8, -30, -40], lN: [18, 118, 30], lF: [44, 132, 40], mouth: 'O' }, JL = { ...JA, sp: [-64, -46], nk: -44, hd: -50, aN: [40, -10, -20], aF: [150, 120, 110], mouth: 'o' }
  shot('sides', 120, (s, st, f) => { const k = KS, wx = WS, push = prog(f, 44, 50, 'out') * (1 - prog(f, 70, 76, 'io')), rg = 4 * Math.exp(-f / 10)
    const Wp = wallPath(1080, wx, sum(shake(700, rg, 80, 400), bump(BASE - HS - 1.2 * k, (20 + 7 * Math.sin(f * .9)) * push, 170)))
    leftOf(s, Wp, () => worldAt(s, { x: WX0, y: WY(.56), sc: .56, t: 600 + f, sky: 1, line: [44, (wx - WX0) / .56 - 20], dead: 1 })); wall(s, st, Wp, { sd: 30 })
    fig(s, lying(f, { x: 1570, k }))
    // ---- he
    let po, land = -1
    if (f < CR) { const sit = E.back(clamp((f - 12) / 10)), up = prog(f, 28, 40, 'io'), lean = prog(f, 40, 50, 'io'), off = prog(f, 70, 78, 'io'), ta = lerp(lerp(lerp(-180, -96, clamp(sit, 0, 1.08)), -90, up), lerp(-64, -90, off), lean) - 8 * push
      const fold = prog(f, 22, 30, 'io'), px = lerp(lerp(LY[0], LY[0] + 1.9 * k, up), lerp(wx - 4.5 * k, XJ0, off), lean) - .4 * k * push, py = lerp(lerp(LY[1], BASE - HS * (1 + .05 * Math.sin(Math.PI * clamp((f - 36) / 8))), up), lerp(BASE - HS * .88, BASE - HS, off), lean)
      const fN0 = lerp(lerp(FX, LY[0] + 2.85 * k, fold), lerp(wx - 6.1 * k, XJ0 + .54 * k, off), lean), fF0 = lerp(lerp(FX - 8, LY[0] + 1.6 * k, fold), lerp(wx - 7.9 * k, XJ0 - .7 * k, off), lean), slip = ph0 => { if (push < .5) return [0, 0]; const u = (((f + ph0) % 10) + 10) % 10; return u < 8 ? [-1.4 * k * (u / 8) ** 1.3, 0] : [-1.4 * k * (1 - (u - 8) / 2), -.46 * k] }, sN = slip(0), sF = slip(5)
      const pant = f >= 76 && f < 90 ? 3 * Math.sin(TAU * (f - 76) / 7) : 0, shk = f >= 22 && f < 32 ? 12 * Math.exp(-(f - 22) / 5) * Math.sin(TAU * (f - 22) / 4) : 0, look = prog(f, 80, 85, 'io') * (1 - prog(f, 90, 94, 'io')), have = prog(f, 89, 94, 'back')
      po = { face: 1, sp: [ta + pant, ta + 6 * lean * (1 - off) + pant], nk: ta + 10 * lean * (1 - off) + 14 * look, hd: ta + 16 * lean * (1 - off) + shk + 30 * look, aN: mixV([lerp(-176, 96, clamp(sit)), lerp(-178, 86, clamp(sit)), 90], [30, -30, -40], have), aF: [lerp(-184, 84, clamp(sit)), lerp(-180, 92, clamp(sit)), 90], gaze: look > .5 ? [.02, .3] : [.08, 0], mouth: push > .5 ? 'O' : f >= 76 && f < 90 ? 'o' : 0, blink: f >= 14 && f < 20 ? 1 : 0, x: px, y: py, k, sd: 21, order: ORD }
      legTo(po, 'N', [fN0 + sN[0], BASE - .16 * k + sN[1]], 0, { max: 1.15 }); legTo(po, 'F', [fF0 + sF[0], BASE - .16 * k + sF[1]], 0, { max: 1.15 })
      if (lean > .6 && off < .5) { armTo(po, 'N', [wx - 5, py - 2.45 * k], -80, { max: 1.6 }); armTo(po, 'F', [wx - 5, py - 1.0 * k], -80, { max: 1.6 }) }
      const rch = kf(f, [[82, 0], [87, 1, 'outX'], [89, 1], [92, 0, 'io']]); if (rch > 0) armTo(po, 'N', mix2([px + .3 * k, py + .45 * k], [PHS[0] + .5 * k, PHS[1] - 8], rch), null, { max: 8, bend: -1 })
      if (f >= 2 && f < 14) ln(s, Array.from({ length: 22 }, (_, i) => polar([LY[0] - LEG * k - .1 * k, BASE - 2.3 * k], i * 42 + f * 22, (2 + i * .7) * k / 26)), { sd: 60, drift: .2, w: st.pen * .7 }) }
    else { // back from it in one jump: down first, and the landing takes him a little further than he meant
      const cr = prog(f, CR, OFF - 1, 'io'), u = clamp((f - OFF) / (LAND - OFF)); land = f - LAND
      if (f < OFF) { po = { ...mixPose(JA, JC, cr), x: XJ0 + .46 * k * cr, y: BASE - HS * (1 - .46 * cr), k, sd: 21, order: ORD }; legTo(po, 'N', [XJ0 + .54 * k, BASE - .16 * k], 0, { max: 1.1 }); legTo(po, 'F', [XJ0 - .7 * k, BASE - .16 * k], 0, { max: 1.1 }) }
      else if (land < 0) { const a = act(f, [[OFF, JC], [OFF + 3, { ...JT, lN: [70, 96, 30], lF: [100, 100, 40] }, 'outX'], [OFF + 7, JT, 'io'], [LAND - 1, { ...JT, sp: [-84, -78], lN: [52, 96, 0], lF: [84, 110, 0] }, 'io']]); po = { ...a, ...sq(st, 1 + .22 * Math.sin(Math.PI * clamp(u * 1.6))), x: lerp(XJ0 + .46 * k, XJ1, u), y: BASE - HS * lerp(.6, .84, sstep(u * 3)) - 4 * 6.4 * k * u * (1 - u), k, sd: 21, order: ORD } }
      else { const sk = 1.3 * k * (1 - Math.exp(-land / 3)), dn = Math.exp(-land / 2.6), x = XJ1 - sk; po = { ...mixPose(JL, JA, E.out(clamp((land - 1) / 6))), ...sq(st, 1 - .16 * dn), x: x - .23 * k * dn, y: BASE - HS * (1 - .5 * dn), k, sd: 21, order: ORD }; legTo(po, 'N', [x + .85 * k, BASE - .16 * k], 0, { max: 1.15 }); legTo(po, 'F', [x - .54 * k, BASE - .16 * k], 0, { max: 1.15 }) } }
    const r = fig(s, po)
    // ---- the phone: down out of the sky behind his head; later in his hand
    if (f < 89) { const t = clamp((f - 2) / 6), t2 = clamp((f - 8) / 6); if (f >= 2) phone(s, st, { x: PHS[0] + 40 * (1 - t), y: f < 8 ? lerp(-120, PHS[1], t ** 1.6) : PHS[1] - 40 * 4 * t2 * (1 - t2), a: f < 8 ? -100 - 300 * t : -6 + 20 * (1 - t2), h: 1.15 * k, sd: 5, screen: 0 }); if (f >= 8 && f < 12) ticks(s, st, [PHS[0], BASE - 2], 28, 48, 3, { a0: -150, a1: -30, sd: 33 }) }
    else held(s, st, r.J, 'N', { size: 1.15 })
    if (push > .5) { for (let i = 0; i < 3; i++) ln(s, [[po.x - 4.2 * k - i * k, BASE - 6], [po.x - 2.9 * k - i * k, BASE - 9]], { sd: 80 + i, drift: .2, once: 1 }); for (const e of [-1, 1]) ln(s, [[wx + 40, BASE - HS - 1.2 * k + e * 66], [wx + 80, BASE - HS - 1.2 * k + e * 94]], { sd: 60 + e, drift: .2, once: 1 }) }
    if (f >= OFF && f < OFF + 6) { const q = (f - OFF) / 6; for (const [i, [dx, rr]] of [[0, 17], [-46, 23], [36, 14]].entries()) ln(s, circle(XJ0 + dx + 26 * q, BASE - 18 - 40 * q - i * 8, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 12), { sd: 70 + i, drift: .3, once: 1 }) }
    if (land >= 0 && land < 7) { const q = land / 7; for (const [i, [dx, rr]] of [[40, 18], [88, 25], [-96, 15]].entries()) ln(s, circle(XJ1 + dx + (dx > 0 ? 40 : -40) * q, BASE - 16 - 36 * q - i * 7, rr * (1 + 1.3 * q), rr * .7 * (1 + 1.3 * q), 12), { sd: 74 + i, drift: .3, once: 1 }); for (let i = 0; i < 3; i++) ln(s, [[XJ1 + 56 + i * 32, BASE - 6], [XJ1 + 116 + i * 32, BASE - 9]], { sd: 84 + i, drift: .2, once: 1 }) } })
  cue('sides', 8, 'clack'); cue('sides', 2, 'dizzy', { d: 10 }); cue('sides', 14, 'situp'); cue('sides', 22, 'shake', { d: 8 }); cue('sides', 30, 'situp', { v: .7 }); cue('sides', 44, 'pat'); for (let i = 0; i < 4; i++) cue('sides', 50 + i * 5, 'skid', { n: i }); cue('sides', 50, 'strain', { d: 20 }); cue('sides', 72, 'sigh', { d: 12 }); cue('sides', 83, 'stretch', { d: 5, v: .6 }); cue('sides', 89, 'pick')
  cue('sides', CR, 'crank', { d: OFF - CR }); cue('sides', OFF, 'hop'); cue('sides', OFF + 1, 'fall', { d: LAND - OFF - 1, up: 1, short: 1 }); cue('sides', LAND, 'thump'); cue('sides', LAND + 1, 'skid', { n: 0 }); for (let i = 0; i < 10; i++) cue('sides', i * 12, 'tock', { hi: i % 2, other: 1 })

  // 13 · nearer. He takes a run at it. No springs: he turns himself right away from it, one knee up, the phone back behind him, and holds. Then he is gone, and only then are there lines
  const K12 = 52, W12 = 1500, X12 = 800, H12 = HST * K12, GOW = 28, WX1 = 150 - 3060 * .81
  shot('windup', 36, (s, st, f) => { const k = K12; worldAt(s, { x: WX1, y: WY(.81), sc: .81, t: 760 + f, from: 2300, sky: 1, line: [44, (W12 - WX1) / .81 - 14], dead: 1 }); wall(s, st, wallPath(1080, W12), { sd: 30 }); fig(s, lying(f, { x: 1800, k }))
    const w = kf(f, [[0, 0], [5, 0], [8, -.14, 'io'], [18, 1, 'io'], [GOW, 1.07, 'lin']]), go = f < GOW ? 0 : (f - GOW) / 2, line0 = [X12 - 6.4 * k, BASE - 6]
    if (f < GOW + 3) { const ex = go > 0 ? E.in(clamp(go)) : 0, x = X12 - 1.7 * k * w + (go > 0 ? 4.6 * k * ex + 13 * k * Math.max(0, go - 1) : 0), y = BASE - H12 * lerp(1, .72, clamp(w, 0, 1.1)) + (go > 0 ? .8 * k * ex : 0)
      const po = { face: 1, sp: mixV(mixV([-90, -88], [-116, -156], clamp(w, -.2, 1.1)), [-34, -26], clamp(go)), nk: lerp(lerp(-86, -150, w), -20, clamp(go)), hd: lerp(lerp(-80, -96, w), -6, clamp(go)), aN: mixV(mixV([30, -30, -40], [176, 208, 204], clamp(w, -.2, 1.1)), [-24, -12, -4], clamp(go)), aF: mixV(mixV([70, 30, 20], [158, 196, 200], clamp(w, -.2, 1.1)), [10, 4, 0], clamp(go)), gaze: [.1, .02], mouth: go > 0 ? 'O' : 0, ...sq(st, 1 - .1 * clamp(w, 0, 1) + .5 * clamp(go)), x, y, k, sd: 21, order: ORD }
      legTo(po, 'N', [X12 + .3 * k + (go > 1 ? 13 * k * (go - 1) : 0), BASE - .16 * k - (go > 1 ? 1.4 * k : 0)], go > 0 ? 40 * clamp(go) : 0, { max: 1.7 })
      legTo(po, 'F', mix2(mix2([X12 - .6 * k, BASE - .16 * k], [x + 2.0 * k, y + .7 * k], clamp(w, 0, 1.1)), [x + 2.9 * k, y + 2.3 * k], clamp(go)), lerp(0, 50, clamp(w, 0, 1)), { max: 1.5 })
      const r = fig(s, po), p = held(s, st, r.J, 'N', { size: 1.1 }); ln(s, spline([line0, [line0[0] + 80, BASE - 2], [lerp(line0[0], p.top[0], .5), lerp(BASE, p.top[1], .4) + 80], p.top]), { sd: 11 }) }
    else { const q = (f - GOW - 3) / 5; for (const [i, [dx, rr]] of [[0, 26], [-100, 38], [70, 22]].entries()) ln(s, circle(X12 + dx - 50 * q, BASE - 28 - 60 * q - i * 10, rr * (1 + 1.4 * q), rr * .7 * (1 + 1.4 * q), 14), { sd: 70 + i, drift: .3, once: 1 }); speed(s, X12 + 110 + q * 240, BASE - 7.6 * k, 5, 520, { dy: 1.5 * k, sd: 6 }); ln(s, [line0, [X12 + 260, BASE - 3.5 * k], [W12 - 40, BASE - 6.4 * k]], { sd: 11 }) } })
  cue('windup', 6, 'creak', { d: 16 }); cue('windup', 18, 'strain', { d: 10 }); cue('windup', GOW, 'zip'); cue('windup', GOW + 3, 'puff')

  // 14 · he pushes it through. Everything he made goes into the wall with him, the colour first; only the phone will get out
  shot('push', 60, (s, st, f) => { const wx = 760, yc = 520, k = 34, HW = 500, D = drawer(s, st), go = kf(f, [[0, 0], [2, 0], [12, .82, 'outX'], [46, 1, 'out'], [60, 1.04, 'in']]), tr = f >= 46 ? (f % 2 ? 6 : -6) : 0, tipx = wx + 840 * go + tr, Wp = wallPath(1080, wx, spike(yc, tipx - wx, HW, 3.2))
    const half = x => x <= wx ? HW : HW * (1 - clamp((x - wx) / (tipx - wx + 1)) ** (1 / 3.2)), flow = (a, x0, x1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, yc + a * half(x) * .94] })
    fig(s, lying(f, { x: 1560, k: 22 }))
    leftOf(s, Wp, () => { worldAt(s, { x: wx - 3000 * .56 + 60 - 200 * (1 - go), y: WY(.56), sc: .56, t: 800 + f, sky: 1 })
      const KEYS = ['pink', 'orange', 'sky', 'lav', 'yellow', 'ochre', 'red']; for (let i = 0; i < 34; i++) { const a = -.95 + 1.9 * (i + hash2(i, 3) * .8) / 34, far = hash2(i, 11) < .22, x0 = far ? 330 + 200 * hash2(i, 5) : 610 + 300 * hash2(i, 5), x1 = lerp(x0 + 60, lerp(wx + 300, tipx - 26, hash2(i, 7) ** .5), go), Q = flow(a, x0, x1).map((q, j) => [q[0], q[1] + 9 * Math.sin(j * .9 + i + f / 3) * (1 - j / 18)])
        if (i % 5 === 4) D.stroke(Q, { tool: 'crayon', key: KEYS[(i + 3) % KEYS.length], w: 5, sd: 40 + i }); else D.streak(Q, KEYS[(i * 3) % KEYS.length], { w: 10 + 40 * hash2(i, 9) ** 1.5 * (1 - Math.abs(a) * .5), sd: 40 + i }) }
      for (let i = 0; i < 12; i++) { const a = -.9 + 1.8 * hash2(i, 13), x0 = 700 + 500 * hash2(i, 15) * go; ln(s, flow(a, x0, x0 + (120 + 260 * hash2(i, 17)) * go, 6), { sd: 90 + i, w: st.pen * .6, drift: .3 }) }
      const g2 = E.out(clamp((f - 4) / 26)); inset(s, { x: lerp(500, 800, g2), y: yc - 150, z: .3, zx: lerp(1, 1.7, g2) }, () => house(D, { x: 0, y: 0, s: 1, r: 90 }, 19, { smoke: 0, tongue: 0, legs: 0 }))
      inset(s, { x: lerp(480, 830, g2), y: yc + 190, z: .3, zx: lerp(1, 2.5, g2) }, () => cow(D, { x: 0, y: 0, s: 1 }, 29)); inset(s, { x: lerp(560, 940, g2), y: yc + 34, z: .26, zx: lerp(1, 1.9, g2) }, () => giraffe(D, { x: 0, y: 0, s: 1, r: 90 }, 37, { neck: 820, knotAt: .3 }))
      inset(s, { x: lerp(600, 1010, g2), y: yc - 46, z: .24, zx: lerp(1, 1.8, g2) }, () => sunflower(D, { x: 0, y: 0, s: 1, r: 90 }, 33, { h: 620, r: 54, bend: 20 })) })
    const arm = Math.max(1.5, (tipx - 34 - (430 + k * 1.4)) / k / 2), po = { ...P('ram', { gaze: [.05, .02], mouth: f > 40 ? 'O' : 'o' }), len: { ua: arm, fa: arm * .97 }, aN: [-1.4, -.6, 0], aF: [.2, .5, 0], lN: [176 + 5 * Math.sin(f * 1.3), 180 + 8 * Math.sin(f * 1.3 - 1), 180], lF: [185 - 5 * Math.sin(f * 1.3), 179 - 8 * Math.sin(f * 1.3 - 1), 180], pf: { arm: [[0, .21], [.5, lerp(.2, .13, go)], [1, .2]] }, x: lerp(-140, 430, E.outX(clamp(f / 9))) + tr * .3, y: yc + 26, k, sd: 21 }; fig(s, po)
    wall(s, st, Wp, { sd: 30 }); phone(s, st, { x: tipx - 34, y: yc, a: 0, h: 66, sd: 5 }); for (const d of [-1, 1]) ln(s, [[tipx + 26, yc + d * 22], [tipx + 70 + 30 * prog(f, 46, 60), yc + d * 38]], { sd: 60 + d, drift: .2, once: 1 }); if (f >= 2 && f < 30) speed(s, 90, 300, 4, 160 * (1 - f / 30), { dy: 150, sd: 6 }) })
  cue('push', 4, 'stretch', { d: 44 }); cue('push', 9, 'thump', { v: .7 }); cue('push', 46, 'rattle', { d: 14 })

  // 15 · and it is through. The wall snaps back and rings; it throws him over backwards into everything he made. The phone is on the other side, alone
  shot('voim', 36, (s, st, f) => { const wx = 760, yc = 520, D = drawer(s, st), back = 840 * (1 - E.outX(clamp(f / 5))), rg = Math.exp(-f / 12), Wv = wallPath(1080, wx, sum(spike(yc, back, 500, 3.2), shake(yc + f * 14, 74 * rg, 250, 520), bump(yc, -70 * rg * Math.cos(f / 2), 120)))
    leftOf(s, Wv, () => { worldAt(s, { x: wx - 3000 * .56 - 90, y: WY(.56), sc: .56, t: 860 + f, sky: 1 }); for (const [i, [x, y, key]] of [[660, 300, 'pink'], [700, 560, 'orange'], [640, 780, 'sky'], [590, 440, 'yellow']].entries()) if (f > 2) D.splat(x - f * 6, y + f * f * .12, 110 + f * 2, key, 80 + i, 16) }); wall(s, st, Wv, { sd: 30 })
    if (f > 2) for (const d of [-26, 30]) wall(s, st, wallPath(1080, wx + d, sum(shake(yc + d * 3 + f * 9, 40 * rg, 250, 300), bump(yc, -40 * rg, 120)), { y0: yc - 330, y1: yc + 330 }), { sd: 33 + d, once: 1 })
    const u = E.out(clamp(f / 12)), ram = P('ram', { mouth: 'O' }), bw = P('bowled', { mouth: 'O' }), a = act(f, [[0, ram], [8, { ...bw, sp: [-150, -160], lN: [-60, -70, -150], lF: [-30, -44, -120] }, 'outX'], [14, bw, 'in'], [18, { ...bw, sp: [-128, -134] }, 'out'], [24, bw, 'in'], [36, bw]])
    const po = put({ ...a, len: { ua: lerp(8, 1.9, u), fa: lerp(8, 1.8, u) } }, { x: lerp(430, 330, u), floor: BASE, k: 34, sd: 13 }); po.y = lerp(yc + 26, po.y, E.in(clamp(f / 13))) - 150 * Math.sin(Math.PI * clamp(f / 13)) * (f < 13 ? 1 : 0); fig(s, po); if (f < 8) ticks(s, st, [wx + 70, yc], 30 + f * 8, 70 + f * 14, 6, { a0: -70, a1: 70, sd: 31 })
    const t = clamp(f / 36), arc = spline([[wx + 120, yc - 30], [1100, 250], [1380, 300], [1520, 560], [1560, 900]]), pp = pointAt(arc, E.out(t) * .78); for (let i = 0; i < 6; i++) { const q = .04 + i * .1; if (q < E.out(t) * .78 - .04) ln(s, cut(arc, q, q + .05), { sd: 70 + i, once: 1 }) } phone(s, st, { x: pp[0], y: pp[1], a: -34 - 500 * t, h: 60, sd: 5 }); fig(s, lying(f, { x: 1560, k: 22 })) }, { cam: f => shakeCam(f, 0, 20) })
  cue('voim', 0, 'voim'); cue('voim', 1, 'ringwall', { d: 26, big: 1 }); cue('voim', 14, 'thud'); cue('voim', 2, 'fall', { d: 34, up: 1 })
}
