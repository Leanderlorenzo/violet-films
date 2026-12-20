// III · the wall. Through everything he made, into the wall (we cut to both sides on the thud, and there is somebody lying on the other one too),
// up again, he pushes, gives up, takes the phone, backs off, winds himself up, and pushes it through.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { phone, wallPath, bump, spike, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, skull, bone, eye, arrow, cross, star, head } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, rocket, sunThing } from './engine/things.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, LONG, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, cue, legTo, armTo, gait, stepsFrom } from './kit.js'
import { world, worldAt, HIP } from './act2.js'
import { BASE, WY, lying, leftOf } from './side.js'

const LT = LONG.th + LONG.sh
export function addAct3({ shot }) {
  // 9 · all of it at once, and he goes through the middle of it. Everything slams in two pictures apart and none of it stops moving
  const KO = 56, hxO = f => 20 + 32 * f, runO = gait({ hx: hxO, steps: stepsFrom(-20, 9, 12, 'N'), k: KO, ground: 1100, run: 1, rest: { N: -700, F: -400 }, sd: 21, lean: 25, arms: ({ tau, env }) => ({ aN: [-150 + 8 * Math.sin(TAU * tau), -110 + 12 * Math.sin(TAU * (tau - .1)), -100], gaze: [.04, 0], mouth: 'O' }) })
  shot('orgy', 60, (s, st, f) => { const D = drawer(s, st), inn = i => 1 - E.back(clamp((f - i * 2) / 10)), bt = Math.floor(f / 6)
    D.field(spline([[380, 300], [820, 150], [1260, 260], [1400, 600], [1100, 880], [580, 900], [320, 640]], true, 6), 'pink', { dir: 78, w: 90, sd: 3 }); for (const [i, [dx, dy, L]] of [[640, 890, 150], [820, 880, 90], [1040, 860, 200]].entries()) D.drip(dx, dy, L * clamp(f / 30), 'pink', 90 + i)
    { const Q = [[1180, -20], [1940, -20], [1940, 470], [1500, 560], [1220, 420]]; D.wash(Q, 'sky', { sd: 4, a: .7, edge: .4, mottle: .8 }); D.paint(Q, 'sky', { dir: 8, w: 54, sd: 5, cover: .5, dry: .95 }) }
    D.field(spline([[980, 690], [1500, 570], [1960, 610], [1990, 1120], [1040, 1120]], true, 5), 'orange', { dir: -6, w: 66, sd: 7 }); D.wash([[-20, 780], [520, 740], [780, 900], [700, 1100], [-20, 1100]], 'ochre', { sd: 9 })
    mountains(D, { x: -160 - 500 * inn(0), y: 1260 + 30 * Math.sin(f / 9), s: 1.15, r: -7 + 2 * Math.sin(f / 13) }, 23); cow(D, { x: 1900 - f * 3, y: 70 - 700 * inn(1), s: 1.6, r: 180 + 9 * Math.sin(f / 10) }, 29)
    sunflower(D, { x: 150, y: 1520 + 900 * inn(2), s: 3.3, r: 6 + 5 * Math.sin(f / 7), sq: 1 + .05 * Math.sin(f / 3) }, 33, { h: 430, r: 64, bend: 40 })
    giraffe(D, { x: 560 + f * 1.6, y: 1330 - f * 2.2 + 900 * inn(3), s: 1.5, r: 52 + 3 * Math.sin(f / 8) }, 37, { neck: 760, knotAt: .5 }); const hp = Math.abs(Math.sin(TAU * f / 24)); house(D, { x: 1400 + 800 * inn(4) - f * 1.5, y: 1100 - 46 * hp, s: 1.5, lean: .16 + .06 * Math.sin(TAU * f / 24), sq: 1.1 - .08 * hp }, 19, { legs: 1, smoke: 2 }); rocket(D, { x: lerp(300, 1500, clamp(f / 50) ** 1.4), y: lerp(520, 150, clamp(f / 50)), s: 1.3, r: 68 }, 55)
    dancer(D, { x: 1010, y: 560 - 26 * Math.abs(Math.sin(TAU * f / 24)) + 700 * inn(5), s: 1.9 }, bt, 25); dancer(D, { x: 1500, y: 520 - 26 * Math.abs(Math.cos(TAU * f / 24)) + 700 * inn(6), s: 1.7, f: -1 }, bt + 1, 28)
    for (const [i, [bx, by, r, k]] of [[800, 950, -8, 1.3], [1060, 968, 6, 1.1]].entries()) skull(D, { x: bx, y: by - 16 * Math.abs(Math.sin(f / 4 + i)), s: k, r: r + 10 * Math.sin(f / 5 + i) }, 35 + i); for (const [i, [bx, by, r]] of [[940, 1030, -14], [1250, 1010, 9]].entries()) bone(D, { x: bx, y: by, s: 1.3, r: r + f * 9 * (i ? 1 : -1) }, 41 + i)
    head(D, { x: 60, y: 870 + 300 * inn(7), s: .72, r: -6 }, 17); sunThing(D, { x: 1700, y: 150 - 400 * inn(3), s: 1 + .06 * Math.sin(f / 4) }, 61); eye(D, { x: 1500, y: 330, s: 1.3, r: 10 }, 53)
    for (const [i, [ax, ay, k, r, c]] of [[1040, 330, 1.5, -12, 'blue'], [300, 980, 1.4, 4, 'red']].entries()) arrow(D, { x: ax + 30 * Math.sin(f / 4 + i), y: ay, s: k, r }, 57 + i, c); for (const [i, [cx, cy, c]] of [[980, 150, 'red'], [1180, 470, 'black'], [520, 700, 'red'], [1880, 560, 'red']].entries()) (i % 2 ? star : cross)(D, { x: cx, y: cy, s: 1.6 * (1 + .3 * Math.sin(f / 2 + i)) }, 63 + i, c)
    if (f > 8) { D.splat(1260, 640, 150, 'pink', 71, 22); D.splat(700, 240, 120, 'orange', 73, 16); D.splat(1640, 860, 130, 'black', 75, 18) }
    // him, through the middle of it, and his line round everything
    const po = runO(f), J = J_(st, po), ph = polar(J.haN, J.hdirN, 10), w = 40 * Math.sin(f / 5), v = 40 * Math.cos(f / 6)
    ln(s, part(spline([ph, [J.hc[0] - 260 + w, J.hc[1] - 210], [J.hc[0] + 60, J.hc[1] - 290 + v], [J.hc[0] + 400 - w, J.hc[1] - 130], [J.hc[0] + 330, J.hc[1] + 170 + v], [J.pel[0] + 60 + w, J.pel[1] + 360], [J.pel[0] - 330, J.pel[1] + 300 - v], [J.pel[0] - 470 + w, J.pel[1] - 20], [J.pel[0] - 250, J.pel[1] - 230 + v], [J.pel[0] + 120, J.pel[1] - 330], [1500, 600 + w], [1960, 520]]), prog(f, 0, 30, 'out')), { sd: 61 })
    const r = fig(s, po); held(s, st, r.J, 'N', { size: .9 }) }, { cam: f => ({ x: 960 + 7 * Math.sin(f * 1.3), y: 540 + 6 * Math.cos(f * 1.7), z: 1.02 }) })
  for (let i = 0; i < 5; i++) cue('orgy', 4 + i * 12, 'step', { n: i }); for (let i = 0; i < 8; i++) cue('orgy', i * 2, 'slam', { n: i })

  // 10 · we see it, he does not: he comes out of all that still looking back at it. His face gets there first, the legs after it.
  //      He stays on it for a moment, the wall rings; then he comes off it in one piece, like a tree
  const KW = 40, GW = G - 6, WXW = 4260, VW = 29.4, IMP = 48, FALL = 66, THUD = 80, camW = f => lerp(2500, 2760, sstep(f / 30))
  const runW = gait({ hx: f => 2800 + VW * f, steps: stepsFrom(-22, 6, 12, 'N'), k: KW, ground: GW, run: 1, rest: { N: 1600, F: 1900 }, sd: 21,
    arms: ({ f, tau, env }) => { const b = 8 * Math.sin(TAU * (tau - .3)), fw = prog(f, 43, 46, 'out'); return { aN: [150 + b, 196 + b * 1.5, 190], gaze: [0, -.42 * (1 - fw)], mouth: fw > .3 ? 'O' : 'o', eyeR: 1 + .4 * fw } } })
  const HIPW = HIP * KW, F0 = [WXW - 46, GW]
  shot('wall', 84, (s, st, f) => { const cam = camW(f), k = KW, wx = WXW - cam, g = f - IMP
    worldAt(s, { x: -cam, y: -6, sc: 1, t: 500 + f, from: cam - 400, to: cam + 2400, line: [44, Math.min(2800 + VW * Math.min(f, IMP) - 210, WXW - 260)] })
    let po, hand = null
    if (g < 0) { po = runW(f); if (f >= 44) { const u = sstep((f - 44) / 4), a = po.feet; legTo(po, 'N', mix2(a.N.an, [po.x - 170, po.y + 250], u), 40, { max: 1.3 }); legTo(po, 'F', mix2(a.F.an, [po.x - 250, po.y + 190], u), 60, { max: 1.3 }) } }
    else { const slap = E.out(clamp((g - 1) / 3)), th = f < FALL ? 0 : f < THUD ? 90 * E.in((f - FALL) / (THUD - FALL)) : 90 - 7 * Math.sin(Math.PI * clamp((f - THUD) / 4)), up = th < 1, flat = kf(g, [[0, 1], [3, 1], [10, .35, 'out'], [18, .2, 'io']]), slide = up ? 12 * sstep((g - 6) / 12) : 12
      const hipH = lerp(.9 * LT * k + .16 * k, HIPW, slap) - slide, pel = up ? [WXW - 50 - 6 * flat, GW - hipH] : [F0[0] - Math.sin(th * RAD) * HIPW - 4, GW - Math.cos(th * RAD) * HIPW - .55 * k * sstep(th / 90)]
      const flop = f >= THUD ? E.bo(clamp((f - THUD) / 9)) : 0, aN = -58 - th - 28 * flop, aF = -112 - th + 26 * flop * 0 - 64 * flop * (th > 80 ? 1 : 0) * 0
      po = { face: 1, sp: [-90 - th + 7 * (1 - slap) * (up ? 1 : 0), -90 - th], nk: -90 - th, hd: -90 - th + (f >= THUD ? 10 * wob(f - THUD, 3, 5) : 0), aN: [aN, aN - 26, aN - 30], aF: [-112 - th - 62 * flop, -96 - th - 78 * flop, -90 - th - 80 * flop], ...sq(st, 1 + .2 * flat, { head: lerp(1, 1.34, flat), headW: lerp(.8, .46, flat) }), eyes: g < 16 ? 'none' : undefined, blink: g >= 16 && g < 22 ? 1 : 0, x: pel[0], y: pel[1], k, sd: 21, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }; po.len = { ...LONG, ...po.len }
      if (up) { legTo(po, 'N', mix2([pel[0] - 170, pel[1] + 250], [WXW - 30, GW - .16 * k], slap), lerp(40, -70, slap), { bend: 1, max: 1.3 }); legTo(po, 'F', mix2([pel[0] - 250, pel[1] + 190], [WXW - 64, GW - .16 * k], slap), lerp(60, -70, slap), { bend: 1, max: 1.3 }) }
      else { po.lN = [90 - th, 90 - th, -th - 70 + 70 * sstep(th / 90) - 80 * sstep(th / 90)]; po.lF = [94 - th, 92 - th, -th - 76] } }
    const hc0 = J_(st, po).hc; po.x -= cam; const r = fig(s, po), hc = r.J.hc
    // the wall: it gives where his face is, and rings
    const yc = GW - 0.9 * LT * k - 190, rg = g >= 0 ? Math.exp(-g / 9) : 0; wall(s, st, g < 0 ? wallPath(1080, wx) : wallPath(1080, wx, sum(bump(yc, (g < 2 ? 110 : 70 * Math.exp(-g / 10) + 30 * wob(g - 2, 5, 3)), 220), shake(yc + g * 8, 26 * rg, 150, 330))), { sd: 30 })
    if (g >= 0 && g < 12) ticks(s, st, [wx + 56, yc], 70 + g * 6, 124 + g * 9, 5, { a0: -50, a1: 50, sd: 31 })
    if (g >= 0 && g < 16) for (const [i, [du, dv]] of [[-1.5, -1.9], [-2.1, -1.6]].entries()) { const q = g / 16, o = q < .3 ? E.out(q / .3) : 1 - E.in((q - .3) / .7), e = [hc[0] + du * k * o, hc[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .075); if (q < .4) ln(s, [[e[0] + k * .16, e[1] + k * .24], [e[0] + k * .3, e[1] + k * .48]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= THUD && f < THUD + 5) { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[hc[0] + d * (150 + i * 40), GW - 4], [hc[0] + d * (200 + i * 46), GW - 12 - i * 8]], { sd: 84 + d + i * 3, drift: .2, once: 1 }) }
    // the phone: with him until then; then up and away (it comes down in the next picture)
    let pt
    if (g < 0) pt = held(s, st, r.J, 'N', { size: 1.0, turn: 180 }).top
    else { const t = g / 30, px = wx - 150 - 200 * t, py = yc - 60 - 1500 * t + 600 * t * t; if (py > -120) phone(s, st, { x: px, y: py, a: -148 - 700 * t, h: 64, sd: 3 }); if (g < 8) ticks(s, st, [px, py], 54, 78, 3, { a0: -10, a1: 60, sd: 51 }) }
    // the line he was pulling: it has not stopped yet. It runs up behind him in folds, and lies down
    const gx = Math.min(2800 + VW * Math.min(f, IMP) - 210, WXW - 260) - cam
    if (g < 0) ln(s, spline([[gx, GW - 6], [gx + 70, GW - 2], [gx + 120, GW - 46], [pt[0] - 50, pt[1] + 70], pt]), { sd: 11 })
    else if (g < 26) { const amp = (1 - .6 * prog(g, 2, 14, 'out')) * (1 - sstep((g - 10) / 16)), P0 = [gx, GW - 6], P1 = [wx - 160, lerp(yc + 140, GW - 10, sstep((g - 6) / 18))], Z = [P0]; for (let i = 1; i <= 22; i++) { const q = (i / 22) ** .62, c = mix2(P0, P1, q), a = (14 + 30 * q) * amp; Z.push([c[0] + (i % 2 ? -a * .5 : a * .5), c[1] + (i % 2 ? a : -a)]) } ln(s, Z, { sd: 11 }) }
    else ln(s, [[gx, GW - 6], [wx - 300, GW - 8], [wx - 160, GW - 10]], { sd: 11 }) },
  { cam: f => f >= IMP && f < IMP + 14 ? shakeCam(f, IMP, 22) : f >= THUD ? shakeCam(f, THUD, 12) : null })
  for (let i = 0; i < 4; i++) cue('wall', 2 + i * 12, 'step', { n: i }); cue('wall', 44, 'gasp'); cue('wall', IMP, 'doink'); cue('wall', IMP + 1, 'ringwall', { d: 22 }); cue('wall', IMP + 2, 'slap'); cue('wall', FALL - 2, 'creak', { d: 14 }); cue('wall', THUD, 'thud', { big: 1 })

  // 11 · both sides. On his: he, flat on his back, and everything he made. On the other: nothing, and somebody on his back whose foot wags.
  //      He sits up, gets up, puts both hands on it and pushes; his feet slip. He gives it up, fetches the phone, and goes backwards, away from it
  const KS = 22, WS = 980, HS = HIP * KS, FX = WS - 30, LY = [FX - LT * KS + 6, BASE - .55 * KS], PHS = [LY[0] - 156, BASE - 9]
  const backS = gait({ hx: f => lerp(WS - 190, 520, sstep((f - 100) / 36)), steps: [{ t: 106, S: 'F' }, { t: 118, S: 'N' }, { t: 130, S: 'F' }, { t: 138, S: 'N' }], k: KS, ground: BASE, run: 0, rest: { N: WS - 170, F: WS - 214 }, sd: 21, lean: -4,
    arms: ({ env }) => ({ aN: [30, -30, -40], aF: [70, 30, 20], gaze: [.08, 0] }) })
  shot('sides', 132, (s, st, F) => { const f = F < 66 ? F : F + 12, k = KS, wx = WS, push = prog(f, 44, 50, 'out') * (1 - prog(f, 78, 84, 'io')), rg = 4 * Math.exp(-f / 10)
    const Wp = wallPath(1080, wx, sum(shake(700, rg, 80, 400), bump(BASE - HS - 20, (15 + 5 * Math.sin(F * .9)) * push, 130)))
    leftOf(s, Wp, () => worldAt(s, { x: wx - 3000 * .56 - 440, y: WY(.56), sc: .56, t: 600 + F, sky: 1, line: [44, 3000 + 430 / .56] })); wall(s, st, Wp, { sd: 30 })
    fig(s, lying(F, { x: 1500, k: 24 }))
    // ---- he
    let po, ph = null
    if (f < 100) { const sit = E.back(clamp((f - 12) / 10)) * (1 - 0), up = prog(f, 28, 40, 'io'), lean = prog(f, 40, 50, 'io'), off = prog(f, 78, 86, 'io'), ta = lerp(lerp(lerp(-180, -96, clamp(sit, 0, 1.08)), -90, up), lerp(-64, -90, off), lean) - 8 * push
      const fold = prog(f, 22, 30, 'io'), px = lerp(lerp(LY[0], LY[0] + 150, up), lerp(wx - 176, wx - 190, off), lean) - 14 * push, py = lerp(lerp(LY[1], BASE - HS * (1 + .04 * Math.sin(Math.PI * clamp((f - 36) / 8))), up), lerp(BASE - HS * .86, BASE - HS, off), lean)
      const fN0 = lerp(lerp(FX, LY[0] + 176, fold), lerp(wx - 236, wx - 170, off), lean), fF0 = lerp(lerp(FX - 6, LY[0] + 132, fold), lerp(wx - 300, wx - 214, off), lean), slip = (ph0) => { if (push < .5) return [0, 0]; const u = (((F + ph0) % 10) + 10) % 10; return u < 8 ? [-44 * (u / 8) ** 1.3, 0] : [-44 * (1 - (u - 8) / 2), -14] }, sN = slip(0), sF = slip(5)
      const pant = f >= 84 && f < 98 ? 3 * Math.sin(TAU * (f - 84) / 7) : 0, shk = f >= 22 && f < 32 ? 12 * Math.exp(-(f - 22) / 5) * Math.sin(TAU * (f - 22) / 4) : 0, look = prog(f, 88, 94, 'io')
      po = { face: 1, sp: [ta + pant, ta + 6 * lean * (1 - off) + pant], nk: ta + 10 * lean * (1 - off) + 14 * look, hd: ta + 16 * lean * (1 - off) + shk + 30 * look, aN: [lerp(-176, 96, clamp(sit)), lerp(-178, 86, clamp(sit)), 90], aF: [lerp(-184, 84, clamp(sit)), lerp(-180, 92, clamp(sit)), 90], gaze: look > .5 ? [.02, .3] : [.08, 0], mouth: push > .5 ? 'O' : f >= 84 && f < 98 ? 'o' : 0, blink: f >= 14 && f < 20 ? 1 : 0, x: px, y: py, k, sd: 21, len: LONG, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
      legTo(po, 'N', [fN0 + sN[0], BASE - .16 * k + sN[1]], 0, { max: 1.15 }); legTo(po, 'F', [fF0 + sF[0], BASE - .16 * k + sF[1]], 0, { max: 1.15 })
      if (lean > .6 && off < .5) { armTo(po, 'N', [wx - 4, py - 54], -80, { max: 1.6 }); armTo(po, 'F', [wx - 4, py - 22], -80, { max: 1.6 }) }
      if (f >= 90) { const rch = kf(f, [[90, 0], [95, 1, 'outX'], [97, 1], [100, 0, 'io']]); if (rch > 0) armTo(po, 'N', mix2([px + 14, py + 40], [PHS[0] + 14, PHS[1] - 6], rch), null, { max: 8, bend: -1 }) }
      if (f >= 2 && f < 14) ln(s, Array.from({ length: 22 }, (_, i) => polar([LY[0] - 5.4 * k, BASE - 64], i * 42 + f * 22, 2 + i * .7)), { sd: 60, drift: .2, w: st.pen * .7 }) }
    else po = backS(f)
    const r = fig(s, po)
    // ---- the phone: down out of the sky behind his head; later in his hand
    if (f < 97) { const t = clamp((f - 2) / 6), t2 = clamp((f - 8) / 6); if (f >= 2) phone(s, st, { x: PHS[0] + 30 * (1 - t), y: f < 8 ? lerp(-120, PHS[1], t ** 1.6) : PHS[1] - 30 * 4 * t2 * (1 - t2), a: f < 8 ? -100 - 300 * t : -6 + 20 * (1 - t2), h: 27, sd: 5, screen: 0 }); if (f >= 8 && f < 12) ticks(s, st, [PHS[0], BASE - 2], 20, 34, 3, { a0: -150, a1: -30, sd: 33 }) }
    else held(s, st, r.J, 'N', { size: 1.2 })
    if (push > .5) { for (let i = 0; i < 3; i++) ln(s, [[po.x - 250 - i * 30, BASE - 5], [po.x - 210 - i * 30, BASE - 7]], { sd: 80 + i, drift: .2, once: 1 }); for (const e of [-1, 1]) ln(s, [[wx + 30, BASE - HS - 20 + e * 50], [wx + 60, BASE - HS - 20 + e * 70]], { sd: 60 + e, drift: .2, once: 1 }) } })
  cue('sides', 8, 'clack'); cue('sides', 2, 'dizzy', { d: 10 }); cue('sides', 14, 'situp'); cue('sides', 22, 'shake', { d: 8 }); cue('sides', 30, 'situp', { v: .7 }); cue('sides', 44, 'pat'); for (let i = 0; i < 3; i++) cue('sides', 50 + i * 5, 'skid', { n: i }); cue('sides', 50, 'strain', { d: 16 }); cue('sides', 72, 'sigh', { d: 12 }); cue('sides', 83, 'pick')
  for (const f of [94, 106, 118, 126]) cue('sides', f, 'step', { v: .5 }); for (let i = 0; i < 11; i++) cue('sides', i * 12, 'tock', { hi: i % 2, other: 1 })

  // 12 · he takes a run at it. No springs: he turns himself right away from it, one knee up, the phone back behind him, and holds. Then he is gone, and only then are there lines
  const K12 = 30, W12 = 1440, X12 = 800, H12 = HIP * K12, GOW = 28
  shot('windup', 36, (s, st, f) => { const k = K12; worldAt(s, { x: 500 - 3000 * .4, y: WY(.4), sc: .4, t: 760 + f, from: 1500, sky: 1, line: [44, 3000 + 700] }); wall(s, st, wallPath(1080, W12), { sd: 30 }); fig(s, lying(f, { x: 1740, k: 20 }))
    const w = kf(f, [[0, 0], [5, 0], [8, -.14, 'io'], [18, 1, 'io'], [GOW, 1.07, 'lin']]), go = f < GOW ? 0 : (f - GOW) / 2, line0 = [X12 - 210, BASE - 6]
    if (f < GOW + 3) { const ex = go > 0 ? E.in(clamp(go)) : 0, x = X12 - 64 * w + (go > 0 ? 150 * ex + 420 * Math.max(0, go - 1) : 0), y = BASE - H12 * lerp(1, .74, clamp(w, 0, 1.1)) + (go > 0 ? 40 * ex : 0)
      const po = { face: 1, sp: mixV(mixV([-90, -88], [-116, -156], clamp(w, -.2, 1.1)), [-34, -26], clamp(go)), nk: lerp(lerp(-86, -150, w), -20, clamp(go)), hd: lerp(lerp(-80, -96, w), -6, clamp(go)), aN: mixV(mixV([4, -8, -10], [176, 208, 204], clamp(w, -.2, 1.1)), [-24, -12, -4], clamp(go)), aF: mixV(mixV([14, 2, 0], [158, 196, 200], clamp(w, -.2, 1.1)), [10, 4, 0], clamp(go)), gaze: [.1, .02], mouth: go > 0 ? 'O' : 0, ...sq(st, 1 - .1 * clamp(w, 0, 1) + .5 * clamp(go)), x, y, k, sd: 21, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }; po.len = { ...LONG, ...po.len }
      legTo(po, 'N', [X12 + 14 + (go > 1 ? 420 * (go - 1) : 0), BASE - .16 * k - (go > 1 ? 60 : 0)], go > 0 ? 40 * clamp(go) : 0, { max: 1.6 })
      legTo(po, 'F', mix2(mix2([X12 - 24, BASE - .16 * k], [x + 176, y + 56], clamp(w, 0, 1.1)), [x + 260, y + 210], clamp(go)), lerp(0, 50, clamp(w, 0, 1)), { max: 1.5 })
      const r = fig(s, po), p = held(s, st, r.J, 'N', { size: 1.1 }); ln(s, spline([line0, [line0[0] + 60, BASE - 2], [lerp(line0[0], p.top[0], .5), lerp(BASE, p.top[1], .4) + 60], p.top]), { sd: 11 }) }
    else { const q = (f - GOW - 3) / 5; for (const [i, [dx, rr]] of [[0, 18], [-70, 26], [50, 16]].entries()) ln(s, circle(X12 + dx - 40 * q, BASE - 20 - 44 * q - i * 8, rr * (1 + 1.4 * q), rr * .7 * (1 + 1.4 * q), 14), { sd: 70 + i, drift: .3, once: 1 }); speed(s, X12 + 80 + q * 200, BASE - 330, 5, 420, { dy: 44, sd: 6 }); ln(s, [line0, [X12 + 200, BASE - 150], [W12 - 40, BASE - 250]], { sd: 11 }) } })
  cue('windup', 6, 'creak', { d: 16 }); cue('windup', 18, 'strain', { d: 10 }); cue('windup', GOW, 'zip'); cue('windup', GOW + 3, 'puff')

  // 13 · he pushes it through. Everything he made goes into the wall with him, the colour first; only the phone will get out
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
    const arm = Math.max(1.5, (tipx - 34 - (430 + k * 1.4)) / k / 2), po = { ...P('ram', { gaze: [.05, .02], mouth: f > 40 ? 'O' : 'o' }), len: { ...LONG, ua: arm, fa: arm * .97 }, aN: [-1.4, -.6, 0], aF: [.2, .5, 0], pf: { arm: [[0, .21], [.5, lerp(.2, .13, go)], [1, .2]] }, x: lerp(-140, 430, E.outX(clamp(f / 9))) + tr * .3, y: yc + 26, k, sd: 21 }; fig(s, po)
    wall(s, st, Wp, { sd: 30 }); phone(s, st, { x: tipx - 34, y: yc, a: 0, h: 66, sd: 5 }); for (const d of [-1, 1]) ln(s, [[tipx + 26, yc + d * 22], [tipx + 70 + 30 * prog(f, 46, 60), yc + d * 38]], { sd: 60 + d, drift: .2, once: 1 }); if (f >= 2 && f < 30) speed(s, 90, 300, 4, 160 * (1 - f / 30), { dy: 150, sd: 6 }) })
  cue('push', 4, 'stretch', { d: 44 }); cue('push', 9, 'thump', { v: .7 }); cue('push', 46, 'rattle', { d: 14 })

  // 14 · and it is through. The wall snaps back and rings; it throws him over backwards into everything he made. The phone is on the other side, alone
  shot('voim', 36, (s, st, f) => { const wx = 760, yc = 520, D = drawer(s, st), back = 840 * (1 - E.outX(clamp(f / 5))), rg = Math.exp(-f / 12), Wv = wallPath(1080, wx, sum(spike(yc, back, 500, 3.2), shake(yc + f * 14, 74 * rg, 250, 520), bump(yc, -70 * rg * Math.cos(f / 2), 120)))
    leftOf(s, Wv, () => { worldAt(s, { x: wx - 3000 * .56 - 90, y: WY(.56), sc: .56, t: 860 + f, sky: 1 }); for (const [i, [x, y, key]] of [[660, 300, 'pink'], [700, 560, 'orange'], [640, 780, 'sky'], [590, 440, 'yellow']].entries()) if (f > 2) D.splat(x - f * 6, y + f * f * .12, 110 + f * 2, key, 80 + i, 16) }); wall(s, st, Wv, { sd: 30 })
    if (f > 2) for (const d of [-26, 30]) wall(s, st, wallPath(1080, wx + d, sum(shake(yc + d * 3 + f * 9, 40 * rg, 250, 300), bump(yc, -40 * rg, 120)), { y0: yc - 330, y1: yc + 330 }), { sd: 33 + d, once: 1 })
    const u = E.out(clamp(f / 12)), ram = P('ram', { mouth: 'O' }), bw = P('bowled', { mouth: 'O' }), a = act(f, [[0, ram], [8, { ...bw, sp: [-150, -160], lN: [-60, -70, -150], lF: [-30, -44, -120] }, 'outX'], [14, bw, 'in'], [18, { ...bw, sp: [-128, -134] }, 'out'], [24, bw, 'in'], [36, bw]])
    const po = put({ ...a, len: { ...LONG, ua: lerp(8, 1.9, u), fa: lerp(8, 1.8, u) } }, { x: lerp(430, 330, u), floor: BASE, k: 34, sd: 13 }); po.y = lerp(yc + 26, po.y, E.in(clamp(f / 13))) - 150 * Math.sin(Math.PI * clamp(f / 13)) * (f < 13 ? 1 : 0); fig(s, po); if (f < 8) ticks(s, st, [wx + 70, yc], 30 + f * 8, 70 + f * 14, 6, { a0: -70, a1: 70, sd: 31 })
    const t = clamp(f / 36), arc = spline([[wx + 120, yc - 30], [1100, 250], [1380, 300], [1520, 560], [1560, 900]]), pp = pointAt(arc, E.out(t) * .78); for (let i = 0; i < 6; i++) { const q = .04 + i * .1; if (q < E.out(t) * .78 - .04) ln(s, cut(arc, q, q + .05), { sd: 70 + i, once: 1 }) } phone(s, st, { x: pp[0], y: pp[1], a: -34 - 500 * t, h: 60, sd: 5 }); fig(s, lying(f, { x: 1560, k: 22 })) }, { cam: f => shakeCam(f, 0, 20) })
  cue('voim', 0, 'voim'); cue('voim', 1, 'ringwall', { d: 26, big: 1 }); cue('voim', 14, 'thud'); cue('voim', 2, 'fall', { d: 34, up: 1 })
}
