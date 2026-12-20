// IV · the other side, and both. One take for the other one: it lands on him, he sits up with it in his lap, looks at it, and the line comes out of it
// and goes round him; he gets up, it goes round again, and then there is no stopping it. Cut on his jump to both sides. They see each other.
// It grows between them, and goes. Everything leaves the picture; we go up with the phone and come down with it; and before it lands: the card.
import { TAU, RAD, lerp, clamp, hash2, rng, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { mirror } from './engine/poses.js'
import { VIO, A, closed } from './engine/styles.js'
import { phone, wallPath, bump, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, bird, fish, skull, bone, eye, crown, arrow, cross, star, teeth, sixHand } from './engine/motifs.js'
import { cow, giraffe, house, sunflower, rocket } from './engine/things.js'
import { write } from './engine/script.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, LONG, RING, RING_K, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, vstem, violet, word, cue } from './kit.js'
import { worldAt } from './act2.js'
import { BASE, WY, lying, flipPut, leftOf, rightOf, rounds } from './side.js'

export function addAct4({ shot }) {
  // 15 · the other one. Bonk: he was on his back, so it lands on his face and everything goes straight up. It comes down on his belly.
  //      He sits up, it slides into his lap, he takes it up in both hands and looks. The line comes out of it and goes round him, once. He stands: again. And again
  const KB = 86, BB = 980, XB = 1150, WB = 210, HIT = 12
  const REST = P('back'), UPB = { ...REST, sp: [181, 178], nk: 176, hd: 180, aN: [-80, -93, -90], aF: [-104, -87, -90], lN: [-66, -84, -70], lF: [-48, -76, -60], order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }, UPB2 = { ...UPB, aN: [-74, -100, -96], aF: [-112, -80, -84], lN: [-58, -92, -76], lF: [-40, -70, -52] }, FLATB = { ...UPB, aN: [6, 2, 0], aF: [-8, -3, 0], lN: [2, -2, 0], lF: [-6, 3, 0] }
  const SITA = P('sit', { nk: -100, hd: -100 }), RUBH = { ...SITA, sp: [-98, -92], aN: [-64, -150, -166], nk: -96, hd: -88, lenN: { ua: 1.2, fa: 1.1 } }, LOOKD = { ...P('sitlook'), sp: [-92, -80], nk: -60, hd: -34, aN: [24, -6, -10], aF: [34, 4, 0], gaze: [.06, .12] }, SITL = P('sitlook', { gaze: [.06, .04] }), SITL2 = { ...SITL, hd: -66, nk: -76 }
  const STL = { ...P('stand'), sp: [-90, -92], nk: -94, hd: -98, aN: [-24, -66, -86], aF: [70, 84, 90], gaze: [.08, -.04] }, MIC = P('mic', { mouth: 'O' })
  const D1 = P('dance', { mouth: 'O' }), D2 = { ...D1, sp: [-96, -80], nk: -100, hd: -118, aN: [-18, -112, -160], aF: [-140, -62, -20], lN: [-8, 44, -30], lF: [88, 96, 0] }, D3 = { ...D1, sp: [-90, -92], aN: [-150, -100, -60], aF: [-30, -80, -120], lN: [70, 110, 0], lF: [110, 70, 0] }, JUMP = { ...P('stand'), sp: [-90, -94], nk: -96, hd: -110, aN: [-62, -80, -90], aF: [-118, -100, -90], lN: [78, 104, 30], lF: [104, 80, 40], mouth: 'O' }
  // how many rounds there are at picture f, and how far the newest has been drawn (null: it is whole)
  const DRAWN = [[100, 122], [136, 148], [148, 156], [156, 162]], NUTS = 192, END = 240
  const roundsAt = f => { for (const [i, [a, b]] of DRAWN.entries()) { if (f < a) return { n: i, dr: null }; if (f < b) return { n: i + 1, dr: E.io(clamp((f - a) / (b - a))) } } if (f < NUTS) return { n: Math.min(9, 4 + Math.max(0, (f - 162) / 6)), dr: null }; return { n: 9 + 27 * E.io(clamp((f - NUTS) / 42)), dr: null } }
  shot('other', END, (s, st, f) => { const k = KB, g = f - HIT, R = roundsAt(f)
    const press = clamp(((R.n ?? 0) - 12) / 20), Wn = wallPath(1080, WB, sum(bump(600, -74 * press, 330), shake(600 + f * 5, 12 * press, 120, 500)))
    leftOf(s, Wn, () => worldAt(s, { x: WB - 3000 * .3 - 50, y: BB - (G - 14) * .3, sc: .3, t: 900 + f, sky: 1 })); fig(s, put({ ...P('lean'), len: LONG }, { x: 120, floor: BB, k: 17, sd: 21 }))
    // ---- he
    let po, a
    if (g < 0) po = lying(f, { x: XB, k, floor: BB, sd: 59 })
    else if (g < 30) { a = act(g, [[0, UPB], [3, UPB], [7, UPB2, 'out'], [18, FLATB, 'bo'], [30, FLATB]]); const u = kf(g, [[0, 1], [3, 1], [9, .3, 'out'], [18, 0, 'io']]); po = flipPut({ ...a, ...morph(u, .8, { head: 1.5, headW: .5, th: 2.4, sh: 2.4, ua: 2.0, fa: 1.9 }), eyes: g < 14 ? 'none' : undefined, blink: g >= 14 && g < 18 ? 1 : 0 }, { x: XB, floor: BB, k, sd: 59 }) }
    else { const rub = f >= 62 && f < 72 ? Math.sin(TAU * (f - 62) / 5) : 0, i = Math.floor((f - NUTS) / 12), u = ((f - NUTS) % 12) / 12, K = [D1, D2, D3, D2]
      a = f < NUTS ? act(f, [[42, FLATB], [48, FLATB], [58, { ...SITA, sp: [-84, -78] }, 'io'], [62, RUBH, 'back'], [72, RUBH], [80, LOOKD, 'io'], [86, LOOKD], [94, SITL, 'back'], [100, SITL], [108, SITL2, 'io'], [122, SITL2], [126, { ...SITL, sp: [-80, -70] }, 'io'], [134, STL, 'outX'], [150, STL], [160, MIC, 'back'], [NUTS - 4, MIC], [NUTS, D1, 'io']]) : f >= END - 8 ? mixPose(K[i % 4], JUMP, E.outX(clamp((f - (END - 8)) / 4))) : mixPose(K[i % 4], K[(i + 1) % 4], E.iob(clamp(u * 1.5)))
      const b = { ...a, blink: (f >= 44 && f < 50) || (f >= 96 && f < 99) ? 1 : 0 }; if (rub) b.aN = [a.aN[0] + 5 * rub, a.aN[1] + 9 * rub, a.aN[2]]
      const beat = f >= 162 && f < NUTS ? Math.abs(Math.sin(Math.PI * (f - 162) / 6)) : 0, hop = f >= NUTS ? Math.abs(Math.sin(Math.PI * (f - NUTS) / 12)) : 0, jump = f >= END - 8 ? Math.sin(Math.PI * clamp((f - (END - 8)) / 12)) : 0, popup = f >= 126 && f < 140 ? Math.sin(Math.PI * clamp((f - 126) / 14)) : 0
      po = flipPut({ ...b, ...(beat || hop ? sq(st, 1 + .05 * beat + .04 * hop) : {}) }, { x: XB + (f >= NUTS ? 30 * Math.sin((f - NUTS) / 26) : 0), floor: BB, k, sd: 59 }); po.y -= 14 * beat + 34 * hop + 60 * popup + 130 * jump }
    // ---- his rounds, and the line that draws them
    const J0 = J_(st, po), hadPhone = f >= 87; let r
    if (R.n > 0) { const ro = rounds(po, R.n, { gap: f < NUTS ? .3 : lerp(.3, .36, clamp((f - NUTS) / 30)), breath: f / 3, ...(R.dr != null ? { draw: R.dr } : {}) }); if (R.dr != null) { ro.echo = R.n; ro.echoPop = 1; ro.echoFrom = polar(J0.haN, J0.hdirN, k * .9) }
      rightOf(s, Wn, () => { r = fig(s, ro) }); if (R.dr != null && ro.echoTip) { const t0 = polar(J0.haN, J0.hdirN, k * .9); ln(s, spline([t0, mix2(t0, ro.echoTip, .5).map((v, i2) => v + (i2 ? -30 : 20)), ro.echoTip]), { sd: 11 }) } }
    else r = fig(s, po)
    wall(s, st, Wn, { sd: 30 })
    // ---- the phone
    const h = r.J.hc
    if (g < 0) { const t = clamp((f - 2) / 10), x = lerp(h[0] - 300, h[0] - 4, t), y = lerp(-140, h[1] - k * 1.5, t ** 1.5); phone(s, st, { x, y, a: -150 - 26 * t, h: k * 1.9, w: k * .44, sd: 5, screen: 0 }); for (let i = 0; i < 4; i++) ln(s, [[x - 70 + i * 36 - 20, y - k * 1.2], [x - 120 + i * 36 - 20, y - k * 3.2]], { sd: 20 + i, drift: .2, once: 1 }) }
    else if (!hadPhone) { const t = clamp(g / 20), t2 = clamp((g - 20) / 7), lap = mix2(r.J.pel, r.J.chest, .4), px = g < 3 ? h[0] - 4 : lerp(h[0] - 4, lap[0], t), py = g < 3 ? h[1] - k * .5 : g < 20 ? h[1] - k * .5 - k * 2.6 * 4 * t * (1 - t) * .7 + (lap[1] - k * .46 - (h[1] - k * .5)) * E.in(t) : lap[1] - k * .46 - 26 * 4 * t2 * (1 - t2)
      phone(s, st, { x: px, y: py, a: g < 3 ? -176 : g < 20 ? -176 - 300 * E.out(t) : -476 + (f >= 48 ? -40 * prog(f, 48, 60) : 0) + (f >= 80 ? 60 * prog(f, 80, 90) : 0), h: k * 1.6 * (g < 20 ? 1 : lerp(1, .62, sstep((g - 20) / 30))), w: k * .52 * (g < 20 ? 1 : lerp(1, .62, sstep((g - 20) / 30))), bend: g < 3 ? -.075 : 0, sd: 5, screen: 0 })
      if (g < 5) ticks(s, st, [h[0] - 8, h[1] - k * .64], k * .66, k * (1.06 + g * .1), 7, { a0: -160, a1: -20, sd: 31 }); if (g >= 20 && g < 24) ticks(s, st, [px, py + 20], 50, 70, 4, { a0: -150, a1: -30, sd: 33 }) }
    else held(s, st, r.J, 'N', { size: .95, turn: 20 })
    if (g >= 0 && g < 14) for (const [i, [du, dv]] of [[1.4, -1.5], [1.9, -1.15]].entries()) { const q = g / 14, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= 32 && f < 46) ln(s, Array.from({ length: 26 }, (_, i) => polar([h[0] + k * .1, h[1] - k * 1.2], i * 42 + f * 22, (3 + i * .9) * 1.4)), { sd: 60, drift: .2, w: st.pen * .8 }) },
  { cam: f => f >= HIT && f < HIT + 12 ? shakeCam(f, HIT, 16) : null })
  cue('other', 0, 'fall', { d: 12, short: 1 }); cue('other', HIT, 'bonk', { big: 1 }); cue('other', HIT + 3, 'boing', { up: 1 }); cue('other', HIT + 18, 'thud'); cue('other', HIT + 20, 'clack', { v: .6 }); cue('other', 32, 'dizzy', { d: 12 }); cue('other', 52, 'situp'); cue('other', 62, 'rub', { d: 10 }); cue('other', 90, 'pick')
  for (const [i, [a, b]] of DRAWN.entries()) { cue('other', a, 'draw', { d: b - a, hi: i }); cue('other', b, 'round', { n: i }) } for (let i = 5; i <= 9; i++) cue('other', 162 + (i - 4) * 6, 'round', { n: i - 1 }); cue('other', 128, 'whee'); cue('other', END - 8, 'whee', { up: 1 })
  for (let i = 0; i < 4; i++) cue('other', NUTS + i * 12, 'stomp', { n: i })

  // 16 · they see each other. He lands, his rounds reach the wall and it hums; the first one has both hands on it. He stops, turns; hold. And in the line between them, a knot
  shot('look', 72, (s, st, f) => { const wx = 960, D = drawer(s, st), hum = 1 + .6 * Math.sin(f / 4), Wl = wallPath(1080, wx); leftOf(s, Wl, () => worldAt(s, { x: wx - 3000 * .56 - 110, y: WY(.56), sc: .56, t: 1200 + f, sky: 1 }))
    const turn = prog(f, 14, 26, 'io'), stn = { ...P('stand'), nk: -88, hd: -84, aN: [70, -40, -60] }, a = act(f, [[0, JUMP], [3, { ...D1, sp: [-80, -92] }, 'out'], [8, D1, 'back'], [14, D1], [26, stn, 'io'], [72, stn]]), kn = prog(f, 48, 56, 'back'), gz = kn > 0 ? [.1, .16] : [.1, 0], land = f < 4 ? 1 - f / 4 : 0
    const po = flipPut({ ...a, gaze: gz, blink: f >= 44 && f < 48 ? 1 : 0, ...(f < 8 ? sq(st, 1 - .12 * Math.sin(Math.PI * clamp((f - 3) / 5))) : {}) }, { x: wx + 170, floor: BASE, k: 34, sd: 59 }); po.y -= 46 * land; let r; rightOf(s, Wl, () => { r = fig(s, rounds(po, 36, { gap: .38, grow: .05, breath: f / 4 })) })
    for (const d of [-9, 0, 10]) wall(s, st, wallPath(1080, wx + d, shake(540 + d * 20 + f * 6, (d ? 7 : 4) * hum, 90, 700)), { sd: 30 + d, once: 1 })
    fig(s, put({ ...P('lean', { hd: -58 - 6 * turn, gaze: kn > 0 ? [.1, .1] : [.1, 0], blink: f >= 40 && f < 44 ? 1 : 0 }), len: LONG }, { x: wx - 84, floor: BASE, k: 24, sd: 21 })); held(s, st, r.J, 'N', { size: .9 })
    if (kn > 0) { const c = [wx + 2, 610]; st.hide(s, circle(c[0], c[1], 30 * kn, 34 * kn, 14)); D.knot(c, 30 * kn * (1 + .1 * Math.sin(f / 2)), ['graphite', 'vio2', 'red', 'cyan'], { sd: 7, n: 7 }); if (f < 64) ticks(s, st, c, 44, 60 + (f - 48) * 2, 7, { sd: 91, jit: .6 }) } })
  cue('look', 3, 'stomp', { big: 1 }); cue('look', 6, 'hum', { d: 64 }); cue('look', 20, 'turn'); cue('look', 30, 'meet'); cue('look', 48, 'knot')

  // 17 · it grows, from the inside. In breaths, each larger than the last, until both worlds are pressed flat against the sides and the two push back with everything they have
  shot('swell', 84, (s, st, f) => { const c = [960, 640], D = drawer(s, st), g = kf(f, [[0, .07], [10, .16, 'out'], [16, .13, 'io'], [30, .4, 'outX'], [38, .35, 'io'], [56, .78, 'outX'], [64, .72, 'io'], [78, 1.02, 'outX'], [84, 1.1, 'in']]), W = 575 * g, sh = f >= 70 ? (f % 2 ? 4 : -4) : 0
    const LX = y => 960 - W * Math.max(0, Math.sin(Math.PI * clamp((y - 20) / 1260))) ** .62 + sh, edge = LX(640), room = Math.max(60, edge - 40), zx = clamp(room / 850, .13, 1), z = 1 + .7 * g
    inset(s, { x: edge - 30 - 1680 * z * zx, y: 0, z, zx, clip: [-10, -10, edge + 20, 1100] }, () => worldAt(s, { x: 0, y: BASE / z - (G - 14) * .56, sc: .56, t: 1300 + f, sky: 1 }))
    const po0 = put(P('mic', { mouth: 'O' }), { x: 700, floor: 570, k: 34, sd: 59 }); inset(s, { x: 1920 - edge + 30, y: 0, z, zx, clip: [1920 - edge - 20, -10, 2000, 1100] }, () => fig(s, { ...rounds(po0, 30, { gap: .5, grow: .05, breath: f / 3 }), echoOnly: 1 }))
    const Lc = [], Rc = []; for (let y = -90; y <= 1170; y += 30) { Lc.push([LX(y), y]); Rc.push([1920 - LX(y), y]) } const belly = [...Lc, ...Rc.slice().reverse()]; st.hide(s, belly); const q = clamp(g, 0, 1.1)
    if (g > .12) { D.field(circle(c[0] - 130 * q, c[1] + 40 * q, 300 * q, 270 * q, 20), 'pink', { dir: 78, w: 88 * q + 8, sd: 3 }); D.field(circle(c[0] + 170 * q, c[1] - 170 * q, 270 * q, 200 * q, 20), 'orange', { dir: -28, w: 62 * q + 8, sd: 5 }); const Q = circle(c[0] + 90 * q, c[1] + 250 * q, 260 * q, 170 * q, 20); D.wash(Q, 'sky', { sd: 6, a: .7, edge: .4, mottle: .8 }); D.paint(Q, 'sky', { dir: 12, w: 50 * q + 6, sd: 7, cover: .5, dry: .95 }); D.paint(circle(c[0] - 210 * q, c[1] - 230 * q, 190 * q, 150 * q, 20), 'lav', { dir: 50, w: 44 * q + 6, sd: 9, cover: .85, dry: .7 }) }
    if (g > .3) { eye(D, { x: c[0] - 420 * q, y: c[1] - 90 * q, s: 2.3 * q, r: -24 + f }, 51); sixHand(D, { x: c[0] + 200 * q, y: c[1] - 520 * q, s: 1.7 * q, r: 24 - f * .6 }, 49); teeth(D, { x: c[0] - 250 * q, y: c[1] + 290 * q, s: 2 * q, r: 14 }, 6, 55); skull(D, { x: c[0] + 300 * q, y: c[1] + 150 * q, s: 1.8 * q, r: -16 + f * .8 }, 35); crown(D, { x: c[0] - 60 * q, y: c[1] - 430 * q, s: 2 * q, r: -10 }, 19) }
    for (let i = 0; i < 6; i++) { const Q = spline(circle(c[0] + 20 * Math.sin(i * 2), c[1] + 14 * Math.cos(i * 3), (250 + i * 44) * q, (230 + i * 50) * q, 16).slice(0, -1).map((p, j) => [p[0] + (hash2(i, j) - .5) * 30 * q, p[1] + (hash2(i + 9, j) - .5) * 30 * q]), true, 5); if (i % 2) s.crayon(closed(Q), { c: RING[i % RING.length], w: 5, sd: 70 + i, a: .9 }); else ln(s, closed(Q), { sd: 70 + i, drift: 2 }) }
    D.knot(c, 26 + 400 * q, ['graphite', 'vio2', 'red', 'cyan', 'black'], { sd: 7, n: Math.round(8 + 18 * clamp(q)), w: 4.4 }); D.knot([c[0] + 30 * q, c[1] + 40 * q], 14 + 240 * q, ['black', 'blue', 'orange'], { sd: 9, n: Math.round(5 + 7 * clamp(q)), w: 3.6 }); if (q > .3) D.mass(circle(c[0], c[1], 90 * q, 100 * q, 14), { key: 'violet', sd: 11, gap: 7 })
    ln(s, Lc, { sd: 30 }); ln(s, Rc, { sd: 32 }); if (g > .3) for (const [i, y] of [200, 330, 470, 640, 800, 930].entries()) for (const d of [-1, 1]) { const x = d < 0 ? LX(y) : 1920 - LX(y); ln(s, [[x + d * 26, y + (i % 2 ? 10 : -8)], [x + d * (62 + 16 * (i % 3)), y + (i % 2 ? 18 : -14)]], { sd: 40 + i * 2 + d, drift: .2, once: 1 }) }
    const PUSH = { ...P('lean'), sp: [-60, -52], nk: -44, hd: -34, aN: [-30, -26, -100], aF: [-16, -10, -100], lN: [122, 126, 0], lF: [136, 140, 0], mouth: 'O', gaze: [.06, 0] }, pu = clamp(g * 1.4), stA = mixPose(P('lean'), PUSH, pu)
    const a = put({ ...stA, len: LONG }, { x: 0, floor: BASE, k: 26, sd: 21 }); a.x += LX(690) - 8 - J_(st, a).haN[0]; fig(s, a); const b = mirror(put(stA, { x: 0, floor: BASE, k: 34, sd: 59 })); b.x = 0; b.x = 1920 - LX(790) + 8 - J_(st, b).haN[0]; fig(s, b)
    if (g > .3) { for (let i = 0; i < 3; i++) { ln(s, [[a.x - 250 - i * 34, BASE - 6], [a.x - 200 - i * 34, BASE - 8]], { sd: 80 + i, drift: .2, once: 1 }); ln(s, [[b.x + 150 + i * 34, BASE - 6], [b.x + 200 + i * 34, BASE - 8]], { sd: 84 + i, drift: .2, once: 1 }) } } phone(s, st, { x: b.x + 210, y: BASE - 20 - 130 * Math.abs(Math.sin(TAU * f / 24)), a: 40 + f * 12, h: 34, sd: 5 }) }, { cam: f => f >= 70 ? shakeCam(f, 70, 5) : null })
  for (const [i, f] of [0, 16, 38, 64].entries()) cue('swell', f, 'breath', { n: i, d: [10, 14, 18, 14][i] }); cue('swell', 70, 'rattle', { d: 14 }); cue('swell', 0, 'swell', { d: 84 })

  // 18 · plop. Through the wall, through both worlds, through the edge of the picture, and it keeps going: everything leaves. We go up with the phone,
  //      stay with it where it hangs, and come down with it, on to somebody who lies there as the other one lay. The card comes before it lands
  const TOP = 46, DROP = 60, CUT = 108
  shot('plop', CUT, (s, st, f) => { const c0 = [960, 620], D = drawer(s, st), r = rng(91)
    // everything is on its way out, faster than the picture can hold it, and falls away as we go up
    const o = E.outX(clamp(f / 14)) * .92 + .08 * clamp(f / 14) + 1.7 * Math.max(0, (f - 6) / 34) ** 1.35, up = 2500 * sstep((f - 8) / 34), fall = f > 10 ? .34 * (f - 10) ** 2 : 0, c = [c0[0], c0[1] + up + fall], gone = f > 52
    const vis = p => p[0] > -260 && p[0] < 2180 && p[1] > -260 && p[1] < 1340, clear = p => (Math.abs(p[0] - 986) > 170 || p[1] > c[1] - 260) && vis(p), KEYS = ['graphite', 'vio2', 'red', 'cyan', 'black', 'blue', 'orange'], at = (a, d) => polar(c, a, d * o), spin = f * 5
    if (!gone) {
      for (let i = 0; i < 13; i++) { const a = i * 27.7 + r.s() * 9, d = r.r(300, 900), p = at(a, d), rx = r.r(110, 230), key = ['pink', 'orange', 'sky', 'lav', 'ochre', 'pink', 'orange'][i % 7], ry = r.r(34, 78), wd = r.r(38, 66), dr = .5 + .4 * r(); const js = Array.from({ length: 6 }, () => [r.s() * 9, r.r(20, 260), r.r(3, 11)]); if (!clear(p)) continue
        D.paint(circle(p[0], p[1], rx * (.4 + .6 * Math.min(o, 1.6)), ry, 14, 0, a), key, { dir: a, w: wd, sd: 3 + i, cover: .9, dry: dr, rag: .6 }); for (const [j, [da, dd, rr]] of js.entries()) { const q = polar(p, a + da, (rx + dd) * o); if (clear(q)) s.dot(q[0], q[1], rr, { c: A[key], layer: 'pap', sd: i * 9 + j }) } }
      for (let i = 0; i < 52; i++) { const a = i * (360 / 52) + r.s() * 5, r0 = r.r(60, 250), r1 = r.r(480, 1300), bend = r.s() * 34, cl = 34 * r(), pr = [.5, .8, 1, 1.3, 2.2][Math.floor(r() * 5)], tail = Math.max(.4, 1 - .5 * Math.max(0, o - 1)), Q = spline([at(a, lerp(r1, r0 * .4 + r0 * .6 * Math.min(o, 1), tail)), at(a + bend * .3, lerp(r0, r1, .35)), at(a + bend, lerp(r0, r1, .7)), at(a + bend * 1.7, r1), polar(at(a + bend * 1.7, r1), a + bend * 1.7 + 130, cl)], false, 8); if (!clear(Q[Q.length - 1]) && !clear(Q[0])) continue
        D.stroke(Q, { tool: i % 3 ? 'crayon' : 'pen', key: KEYS[i % KEYS.length], w: i % 3 ? 4.6 : undefined, sd: 110 + i, press: pr }) }
      for (let i = 0; i < 12; i++) { const a = r() * 360 + spin * .3, R = r.r(300, 980) * o, w = r.r(16, 46), kind = i % 3, Q = []; for (let j = 0; j <= 16; j++) Q.push(polar(c, a + w * j / 16, R + (kind === 1 ? (j % 2 ? 9 : -9) : 0))); const dz = r(); if (!clear(Q[8])) continue
        if (kind === 2) Q.forEach((q, j) => j % 2 || D.dot(q[0], q[1], 3 + 2 * dz, KEYS[i % 5])); else D.stroke(Q, { tool: 'crayon', key: RING_K[i % RING_K.length], sd: 170 + i, w: 5, press: kind ? 1 : 1.9 }) }
      // a second, smaller burst a moment later: what was still in the knot
      if (f >= 5) { const o2 = E.outX(clamp((f - 5) / 12)) + 1.6 * Math.max(0, (f - 10) / 30) ** 1.3, r2 = rng(17); for (let i = 0; i < 46; i++) { const p = polar(c, r2() * 360, r2.r(120, 760) * o2); if (clear(p)) s.dot(p[0], p[1], r2.r(3, 9), { c: A[RING_K[i % 5]], layer: i % 3 ? 'pap' : 'm', sd: i }) } }
      const putAt = (i, d0, d1, k0 = 1.2, k1 = 2) => { let p; const a0 = r.s() * 20, d = r.r(d0, d1), rot = r.s() * 180, sz = r.r(k0, k1); for (let t = 0; t < 6; t++) { p = polar(c, i * 137.5 + a0 + t * 31, d * o); if (clear(p)) break } return { x: p[0], y: p[1], r: rot + spin * (i % 2 ? 1 : -1) * (.6 + .1 * (i % 5)), s: sz * (.5 + .5 * clamp(o, 0, 2.2)), ok: clear(p) } }
      const T = [[skull, 1, 330, 560, 41], [skull, 2, 480, 800, 43], [bone, 3, 300, 540, 45], [bone, 4, 420, 720, 47], [bone, 5, 580, 900, 49], [eye, 6, 360, 620, 51], [eye, 7, 500, 800, 53], [crown, 8, 400, 660, 55]]; for (const [fn, i, d0, d1, sd] of T) { const q = putAt(i, d0, d1); if (q.ok) fn(D, q, sd) }
      { let q = putAt(9, 440, 720); if (q.ok) teeth(D, q, 5, 57); q = putAt(10, 480, 720); if (q.ok) fish(D, { ...q, s: 1.3 }, 59, 0); q = putAt(11, 560, 780); if (q.ok) sixHand(D, { ...q, s: 1.5 }, 61); q = putAt(31, 520, 700); if (q.ok) bird(D, { ...q, s: 1.2 }, 93) }
      for (let i = 0; i < 6; i++) { const q = putAt(12 + i, 300, 900); if (q.ok) arrow(D, q, 63 + i, ['blue', 'red', 'black'][i % 3]) } for (let i = 0; i < 10; i++) { const q = putAt(18 + i, 260, 920); if (q.ok) (i % 2 ? star : cross)(D, q, 70 + i, ['red', 'black', 'blue'][i % 3]) }
      { const q = (x, y) => [c[0] + (x - c0[0]) * o, c[1] + (y - c0[1]) * o], big = (x, y, fn) => { const p = q(x, y); if (vis(p)) fn(p) }, bt = Math.floor(f / 4), grow = .7 + .5 * clamp(o, 0, 2.4)
        big(470, 800, p => dancer(D, { x: p[0], y: p[1], r: 150 + spin, s: 1.8 * grow }, bt, 81)); big(1440, 250, p => dancer(D, { x: p[0], y: p[1], r: -60 - spin, s: 1.6 * grow }, bt + 1, 83)); big(1280, 1010, p => dancer(D, { x: p[0], y: p[1], r: 200 + spin, s: 1.5 * grow }, bt + 2, 97))
        big(640, 300, p => cow(D, { x: p[0], y: p[1], s: .8 * grow, r: -150 + spin * .7 }, 201)); big(1380, 900, p => house(D, { x: p[0], y: p[1], s: .6 * grow, r: 140 - spin * .6 }, 203, { legs: 1, smoke: 0 })); big(1290, 470, p => sunflower(D, { x: p[0], y: p[1], s: .7 * grow, r: 64 + spin }, 205, { h: 260 }))
        big(700, 560, p => rocket(D, { x: p[0], y: p[1], s: .55 * grow, r: -120 + spin * 1.4 }, 207)); big(1130, 760, p => giraffe(D, { x: p[0], y: p[1], s: .34 * grow, r: 100 - spin * .5 }, 209, { neck: 700, knotAt: .3 }))
        // the wall: two loose ends, going
        ln(s, spline([[1150, -90], [1120, 40], [1190, 150], [1300, 160], [1340, 100], [1290, 60], [1250, 96]].map(p => q(p[0], p[1] - 200 * (1 - Math.min(o, 1))))), { sd: 30 }); ln(s, spline([[900, 1170], [880, 1040], [790, 950], [690, 950], [650, 1010], [700, 1050], [740, 1016]].map(p => q(p[0], p[1] + 200 * (1 - Math.min(o, 1))))), { sd: 32 })
        if (f < 24) { st.hide(s, circle(c[0], c[1], 130 * Math.min(o, 1.4), 120 * Math.min(o, 1.4), 20)); ticks(s, st, c, 150 * o, (215 + f * 6) * o, 16, { sd: 36, jit: .6 }) }
        // the two of them, on their way out, long and thin, and turning over
        const p1 = q(330, 430), p2 = q(1590, 800), stv = lerp(2.2, 1.5, clamp(f / 20)), tw = f * 7
        if (vis(p1)) { const b = { ...P('stand'), face: 1, sp: [-34, -26], nk: -18, hd: -10, aN: [-8, 4, 0], aF: [14, 22, 0], lN: [28 + 6 * Math.sin(f / 3), 20, 0], lF: [52 - 6 * Math.sin(f / 3), 40, 0] }; for (const key of ['sp', 'aN', 'aF', 'lN', 'lF']) b[key] = b[key].map(v => v - tw); b.nk -= tw; b.hd -= tw; fig(s, { ...b, ...sq(st, stv, { ...LONG, ua: 2.2, fa: 2.1 }), mouth: 'O', gaze: [.08, 0], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], x: p1[0], y: p1[1], k: 34, sd: 21 }) }
        if (vis(p2)) { const b = { ...P('stand'), face: 1, sp: [-146, -154], nk: -162, hd: -170, aN: [-172, 176, 180], aF: [166, 158, 180], lN: [152 + 6 * Math.sin(f / 3), 160, 180], lF: [128 - 6 * Math.sin(f / 3), 140, 180] }; for (const key of ['sp', 'aN', 'aF', 'lN', 'lF']) b[key] = b[key].map(v => v + tw); b.nk += tw; b.hd += tw; const o2 = mirror({ ...b, ...sq(st, stv, { ua: 2.2, fa: 2.1, th: 2.3, sh: 2.3 }), mouth: 'O', gaze: [.08, 0], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], x: 0, y: 0, k: 40, sd: 59 }); fig(s, { ...rounds({ ...o2, x: p2[0], y: p2[1] }, 3, { gap: .34 }), paint: 0 }) } } }
    // what is still coming down when everything else has gone
    if (f >= 40 && f < 76) for (const [i, [x0, d, fn, sd]] of [[620, 0, bone, 45], [1380, 9, star, 71], [300, 16, skull, 41]].entries()) { const t = f - 40 - d, y = -140 + t * (26 + i * 5) + .5 * t * t; if (t > 0 && y < 1300) fn(D, { x: x0 + 30 * Math.sin(t / 5 + i), y, r: t * (9 + i * 4) * (i % 2 ? -1 : 1), s: 1.3 }, sd, 'red') }
    // ---- the phone: straight up out of the middle of it, we go with it; it hangs; and down, and we go with it
    const py = f < DROP ? kf(f, [[0, 620], [10, 150, 'outX'], [30, 300, 'io'], [TOP, 250, 'out'], [DROP, 300, 'in']]) : kf(f, [[DROP, 300], [76, 470, 'io'], [96, 520, 'io'], [CUT + 2, 880, 'in']]), rot = kf(f, [[0, -82], [30, -82 - 540, 'out'], [TOP + 4, -82 - 700, 'out'], [DROP, -82 - 720, 'io'], [CUT, -82 - 720 - 44, 'lin']])
    const rush = f < TOP ? clamp(1 - (f - 8) / 34) : clamp((f - DROP) / 16)
    if (f < 12) st.hide(s, circle(986, py + 46, 130, 170, 20)); phone(s, st, { x: 986 + (f >= DROP ? 4 * Math.sin(f / 3) : 0), y: py, a: rot, h: 74, sd: 5 })
    if (rush > .08) for (const d of [-1, 0, 1]) { const dy = f < TOP ? 1 : -1; ln(s, [[986 + d * 30, py + dy * 90], [986 + d * 38, py + dy * (196 - Math.abs(d) * 30) + dy * 120 * rush]], { sd: 96 + d, drift: .2, once: 1 }) }
    if (f >= DROP + 8) for (let i = 0; i < 7; i++) { const x = 300 + i * 230 + 60 * hash2(i, 3), y = 1180 - ((f * (58 + 9 * (i % 3)) + i * 331) % 1400); ln(s, [[x, y], [x + 2, y - 150 * rush - 30]], { sd: 60 + i, drift: .2, once: 1 }) }
    // ---- somebody else, as the other one lay: he comes up into the picture as we come down
    if (f >= 84) { const yy = lerp(1560, BASE, E.out(clamp((f - 84) / 20))); fig(s, lying(f, { x: 912, k: 24, floor: yy, sd: 3 })) } },
  { cam: f => f < 16 ? shakeCam(f, 0, 30) : null })
  cue('plop', 0, 'plop'); cue('plop', 5, 'pop2'); cue('plop', 2, 'scatter', { d: 44 }); cue('plop', 0, 'rise', { long: 1, v: .7 }); cue('plop', TOP, 'hang', { d: DROP - TOP }); cue('plop', DROP, 'fall', { d: CUT - DROP + 2 })

  // 19 · the card. It is there on the hit: the words jump with it. Then the line runs on and stands up once more, and the address
  shot('card', 96, (s, st, f) => { const size = 96, y0 = 610, ox = 180, ex = ox + 1565 * size / 118, vx = 1650
    const sy = kf(f, [[0, .5], [3, 1.2, 'outX'], [6, .93, 'io'], [9, 1.04, 'io'], [13, 1, 'io']]), sx = kf(f, [[0, 1.16], [3, .95, 'outX'], [6, 1.03, 'io'], [10, 1, 'io']]), cx = (ox + ex) / 2
    inset(s, { x: cx * (1 - sx), y: (y0 + 20) * (1 - sy), z: sy, zx: sx / sy, far: 1 }, () => word(s, 'Mod the world', ox, y0, size, 1, { sd: 5 }))
    if (f < 7) { ticks(s, st, [cx, y0 - 60], 520 + f * 30, 600 + f * 46, 14, { a0: -170, a1: -10, sd: 31, jit: .5 }); for (const [i, [x, y]] of [[300, 330], [1240, 300], [820, 250]].entries()) star(drawer(s, st), { x: x + (i - 1) * f * 9, y: y - f * 16, s: 1.5, r: f * 14 }, 70 + i, 'black') }
    const tail = spline([[ex - 4, y0 - 4], [ex + 50, y0 + 8], [ex + 110, y0 + 2], [vx - 40, y0 + 4], [vx, y0]], false, 8); if (f >= 18) ln(s, part(tail, prog(f, 18, 28, 'out')), { sd: 9 })
    const sway = 8 * Math.sin(f / 14); violet(s, { C: vstem(vx, y0, 310, 64, 10 + sway), u: prog(f, 27, 36, 'outX'), o: E.back(clamp((f - 34) / 9)) * (1 + .1 * wob(f - 43, 3, 5)), r: 64, sd: 4, leafAt: [.2, .44] })
    const W2 = write('tellviolet.com', ox + 6, y0 + 140, 44, {}), L2 = W2.map(Q => Q.reduce((q, p, j) => j ? q + Math.hypot(p[0] - Q[j - 1][0], p[1] - Q[j - 1][1]) : 0, 0)); let d = prog(f, 44, 66, 'io') * L2.reduce((a, b) => a + b, 0)
    W2.forEach((Q, i) => { if (d > 0) ln(s, part(Q, d / L2[i]), { sd: 31 + i, drift: .4, c: VIO, w: st.pen * .9 }); d -= L2[i] }) },
  { cam: f => f < 14 ? shakeCam(f, 0, 20) : null })
  cue('card', 0, 'bonk', { big: 1, last: 1 }); cue('card', 18, 'draw', { d: 10 }); cue('card', 28, 'rise', { v: .5 }); cue('card', 36, 'bloom', { last: 1 }); cue('card', 44, 'draw', { d: 22, soft: 1 }); cue('card', 66, 'end')
}
