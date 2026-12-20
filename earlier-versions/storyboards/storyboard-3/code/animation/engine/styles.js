// The two hands of the second storyboard. Each is one way to hold a tool: its paper, its line, how it draws a body, a flower, a word.
// B · the line: the hand of the first storyboard, a little nearer to the new picture. J · quick ink: from the two new pictures.
import { TAU, RAD, clamp, lerp, hyp, hash2, noise1, fbm1, rng, mix2, add, sub, mul, dist, dir, polar, ang, len, resample, spline, cut, pointAt, normals, offset, circle, bbox } from './k.js'
import { PROP } from './rig.js'
import { parts, ORDER, sides, joints, tube, egg, frame, soften } from './body.js'
import { write } from './script.js'

export const VIOLET = '#6a2fe0'
// the coloured pencils, taken from the two colour references. Whatever the phone makes is drawn with these; he, the phone and the wall stay ink
export const PEN = { pink: '#f2779a', red: '#e8525f', orange: '#f07a2a', yellow: '#ecc233', leaf: '#8fae5e', green: '#4f8a66', blue: '#2f62b0', sky: '#2d8fd0', slate: '#7f8fa6', mauve: '#a9637c', violet: '#7b5fc7', brown: '#8a5a3c', dark: '#3b2f6b' }
const STRIPE = [PEN.pink, PEN.sky, PEN.orange, PEN.green, PEN.violet, PEN.yellow, PEN.red]
export const open = T => [...T.l.slice().reverse(), ...T.endA.slice().reverse(), ...T.r]           // a torso's outline from one side of the neck round the seat to the other
export const closed = P => [...P, P[0]]
const tip = T => { const n = T.mid.length - 1; return { p: T.mid[n], a: ang(T.mid[Math.max(0, n - 4)], T.mid[n]) } }
// a line that runs on a little past both of its ends, as a quick hand does
export const over = (Q, d) => { if (!d || Q.length < 3) return Q; const n = Q.length - 1, a = Q[0], b = Q[2], c = Q[n], e = Q[n - 2], u = dist(a, b) || 1, v = dist(c, e) || 1; return [[a[0] + (a[0] - b[0]) / u * d, a[1] + (a[1] - b[1]) / u * d], ...Q, [c[0] + (c[0] - e[0]) / v * d, c[1] + (c[1] - e[1]) / v * d]] }

// a long line as a hand really makes it: in several goes, each a little off, some said twice, some left out
export function goes(P, { per = 120, lap = .18, skip = 0, twice = 0, jog = 1.4, turn = 1.2, sd = 1 } = {}, fn) {
  const L = len(P); if (L < 2) return; const n = Math.max(1, Math.round(L / per)), r = rng(sd * 13 + 5)
  for (let i = 0; i < n; i++) { const a = Math.max(0, i / n - lap * r() / n), b = Math.min(1, (i + 1) / n + lap * r() / n); if (n > 1 && r() < skip) continue
    const Q = cut(P, a, b); if (Q.length < 2) continue; const c = mix2(Q[0], Q[Q.length - 1], .5), an = r.s() * turn * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an), dx = r.s() * jog, dy = r.s() * jog
    const J = Q.map(p => [c[0] + (p[0] - c[0]) * ca - (p[1] - c[1]) * sa + dx, c[1] + (p[0] - c[0]) * sa + (p[1] - c[1]) * ca + dy]); fn(J, i, 0)
    if (r() < twice) { const m = r.r(.2, .5), z = cut(J, m * r(), Math.min(1, m + r.r(.3, .6))); fn(z.map(p => [p[0] + r.s() * jog * 1.6, p[1] + r.s() * jog * 1.6]), i, 1) } }
}
// hand and foot as shapes in their own frame (u along, w towards palm or sole), in heads
const MITT = [[0, -.13], [.2, -.17], [.48, -.16], [.66, -.08], [.7, .04], [.56, .14], [.3, .17], [0, .13]]
const FIST = [[0, -.13], [.22, -.17], [.4, -.13], [.45, .02], [.36, .14], [.18, .17], [0, .13]]
const FOOT = [[0, -.17], [.34, -.11], [.78, .02], [.95, .13], [.86, .24], [.1, .26], [-.26, .22], [-.3, .05], [-.16, -.17]]
const shape = (K, p, a, k, f = 1) => { const F = frame(p, a, k); return spline(K.map(([u, w]) => F(u, w * f)), false, 5) }
// a build made thicker all round by d heads
const fat = (K, d) => typeof K === 'number' ? K + d : Array.isArray(K[0][0]) ? K.map(q => fat(q, d)) : K.map(([t, v]) => [t, v + d])

// what "louder" does to a body: its outline said again round all of it, n times. Drawn before the body itself
function echo(st, s, J, pf, po) {
  const k = J.k, sd = po.sd ?? 1, gap = po.echoGap ?? .2
  for (let j = po.echo; j >= 1; j--) { const d = j * gap, E = parts(J, { ...pf, tf: fat(pf.tf, d), tb: pf.tb ? fat(pf.tb, d) : undefined, arm: fat(pf.arm, d), leg: fat(pf.leg, d), seat: (pf.seat ?? .4) + d, neck: 0 })
    const all = [E.T.poly, egg(J.hc, J.hd, (J.pr.head / 2 + d) * k, (J.pr.headW / 2 + d) * k), ...['aN', 'aF', 'lN', 'lF'].filter(i => E[i]).map(i => E[i].poly)]
    if (po.echoPen) { all.forEach((P, i) => s.crayon(closed(P), { c: po.echoPen[(j - 1) % po.echoPen.length], w: 9, sd: sd + 60 + j * 7 + i, a: .85 })); for (const P of all) { s.erase(P); s.erase(P, { layer: 'col' }) } continue }
    all.forEach((P, i) => st.ln(s, closed(P), { sd: sd + 60 + j * 7 + i, w: (st.pen ?? 3) * 2, once: 1, keep: 1, c: po.echoC })); for (const P of all) s.erase(P) }
}
// ---- a body of tubes whose limbs run on into hands and feet (B)
function hoseFigure(st, s, po, who) {
  const pf = po.pf ? { ...st.pf, ...po.pf } : st.pf, J = joints(po, po.prop ?? st.prop), B = parts(J, pf), k = J.k, sd = po.sd ?? 1, c = po.c, c0 = po.c
  if (po.echo) echo(st, s, J, pf, po)
  for (const id of po.order ?? ORDER) {
    const p = B[id]; if (!p) continue
    if (id === 'T') { st.hide(s, p.poly); st.ln(s, open(p), { sd: sd + 1, c }) }
    else if (id === 'head') { st.hide(s, p, 1); st.ln(s, closed(p), { sd: sd + 2, c }); st.face(s, J, po, who) }
    else if (id === 'neck') continue
    else {
      const S = id[1], arm = id[0] === 'a', c = arm ? c0 : po.cl ?? c0; st.hide(s, p.poly); const [L, R] = sides(p, B.T.poly); st.ln(s, [...L, ...p.endB, ...R.slice().reverse()], { sd: sd + (arm ? 3 : 5) + (S === 'N' ? 0 : 1), c })
      if (!arm && po.stripes) { const M = p.mid, n2 = Math.max(3, Math.round(len(M) / (k * .62))), N = normals(M), cols = po.stripes === 1 ? STRIPE : po.stripes; for (let i = 1; i < n2; i++) { const j = Math.round(i / n2 * (M.length - 1)), q = M[j], nn = N[j], hw = k * .33; s.crayon([[q[0] + nn[0] * hw, q[1] + nn[1] * hw], [q[0] - nn[0] * hw, q[1] - nn[1] * hw]], { c: cols[(i + (S === 'N' ? 0 : 3)) % cols.length], w: Math.max(4, k * .2), sd: sd + 200 + i, drift: .4 }) } }
      const e = tip(p), F = frame(e.p, e.a, k), n = arm ? 2 : 3, h = po.hand?.[S]
      if (h === 'none' || po.digits === 0) continue
      if (arm && h === 'point') { const f = tube([F(.12, -.02), F(.62, -.06)], .075 * k, .075 * k, { capA: 0, capB: 1 }); st.hide(s, f.poly); st.ln(s, [...f.l, ...f.endB, ...f.r.slice().reverse()], { sd: sd + 9, drift: .4, c }) }
      else for (let i = 0; i < n; i++) { const v = (i - (n - 1) / 2) * .15; st.ln(s, [F(arm ? .2 : .28, v), F(arm ? -.05 : -.02, v * 1.05)], { sd: sd + 20 + i, drift: .3, c }) }
    }
  }
  return { J, B }
}
const ANAT = { tf: [[0, .3], [.16, .4], [.42, .38], [.7, .5], [.88, .48], [1, .24]], tb: [[0, .4], [.16, .48], [.4, .36], [.72, .46], [.9, .44], [1, .22]], seat: .26, spine: .7, neck: .17,
  arm: [[0, .2], [.4, .16], [.5, .13], [.62, .15], [1, .09]], leg: [[[0, .36], [.38, .26], [.5, .19], [.6, .19], [1, .1]], [[0, .36], [.4, .24], [.5, .18], [.66, .25], [1, .1]]], bend: .26 }
// ---- a body in quick ink, close: thin lines said twice for every limb, the back said once more with the brush, a head that is a knot of ink (J)
function inkFigure(st, s, po, who) {
  if (po.k < (st.small ?? 80)) return inkGesture(st, s, po)
  const pf = po.pf ? { ...st.pf, ...po.pf } : st.pf, J = joints(po, po.prop ?? st.prop), B = parts(J, pf), k = J.k, sd = po.sd ?? 1, f = J.f, c = po.c, c0 = po.c
  if (po.echo) echo(st, s, J, pf, po)
  for (const id of po.order ?? ORDER) {
    const p = B[id]; if (!p) continue
    if (id === 'T') { st.hide(s, p.poly); const O = open(p); st.ln(s, cut(O, .02, .44), { sd: sd + 1, c }); st.ln(s, cut(O, .58, .98), { sd: sd + 2, c })
      st.accent(s, cut(f > 0 ? p.r : p.l, .1, .86), { sd: sd + 3, w: Math.max(3.6, k * .16), prof: 'belly', dry: .3, c }) }
    else if (id === 'neck') { st.hide(s, p.poly); st.ln(s, p.l, { sd: sd + 7, once: 1, c }); st.ln(s, p.r, { sd: sd + 8, once: 1, c }) }
    else if (id === 'head') { st.hide(s, p, 1); st.head(s, p, J, po, who) }
    else { const S = id[1], arm = id[0] === 'a', e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S]
      const c = arm ? c0 : po.cl ?? c0; st.hide(s, p.poly); const [L, R] = sides(p, B.T.poly); st.ln(s, L, { sd: sd + (arm ? 3 : 5) + (S === 'N' ? 0 : 10), c }); st.ln(s, R, { sd: sd + (arm ? 4 : 6) + (S === 'N' ? 0 : 10), once: S === 'F', c })
      if (S === 'N') st.accent(s, cut(f > 0 ? R : L, .12, .7), { sd: sd + 60 + (arm ? 0 : 5), w: Math.max(3, k * (arm ? .07 : .1)), prof: 'hair', dry: .25, c })      // the under side of whatever is nearest, pressed
      if (po.hand?.[S] === 'none' || po.digits === 0) continue
      if (arm) st.handDraw(s, e, a, J, po, S, sd); else st.footDraw(s, e, a, J, po, S, sd) }
  }
  return { J, B }
}
// ---- the same body far away: nobody draws an outline round somebody that small. One pull of the brush for the trunk, one for each limb
function inkGesture(st, s, po) {
  const pf = po.pf ? { ...st.pf, ...po.pf } : st.pf, J = joints(po, po.prop ?? st.prop), B = parts(J, pf), k = J.k, sd = po.sd ?? 1, f = J.f, c0 = po.c, wide = (pf.tf?.[2]?.[1] ?? .4) / .4
  if (po.echo) echo(st, s, J, pf, po)
  for (const id of po.order ?? ORDER) {
    const p = B[id]; if (!p) continue
    if (id === 'T') s.brush(p.mid, { sd: sd + 1, w: k * .86 * clamp(wide, .5, 2.2), prof: t => .6 + .4 * Math.sin(Math.PI * clamp(.12 + t * .72)) - .34 * clamp((t - .78) / .22), dry: .12, c: c0, drift: .6 })
    else if (id === 'neck') s.brush(p.mid, { sd: sd + 7, w: k * .24, prof: 'flat', dry: 0, c: c0, drift: .3 })
    else if (id === 'head') st.smallHead(s, p, J, po)
    else { const S = id[1], arm = id[0] === 'a', c = arm ? c0 : po.cl ?? c0, e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S]
      if (S === 'N') s.erase(p.poly, { grow: k * .045 })                                            // black on black is kept apart by a hair of paper
      s.brush(arm ? [...p.mid, polar(e, a, k * .34)] : p.mid, { sd: sd + (arm ? 3 : 5) + (S === 'N' ? 0 : 10), w: k * (arm ? .25 : .36), prof: t => 1 - .64 * t, dry: .22, c, drift: .5 })
      if (po.hand?.[S] === 'none' || po.digits === 0) continue
      if (!arm) st.footDraw(s, e, a, J, po, S, sd); else if (po.hand?.[S] === 'point') s.brush([e, polar(e, a, k * 1.0)], { sd: sd + 42, w: Math.max(1.6, k * .09), prof: 'tear', dry: 0, c: c0, drift: .2 }) }
  }
  return { J, B }
}

// =====================================================================================================
// B · THE LINE. One pen, one width. Bodies are soft tubes that close; a face is two dots. The only colour is what the phone is and does.
// =====================================================================================================
export const line = {
  id: 'line', letter: 'B', name: 'The line',
  paper: '#f8f6ec', ink: '#1d1c1e', pen: 3.6, drift: 1.45, driftW: 170, tremor: .3, tremorW: 8, even: .07, blob: .1, tooth: .016, cloud: .008,
  prop: { ...PROP, headW: .8, neck: 0, tl: 1.5, tu: 1.45, ua: 1.5, fa: 1.4, ha: .5, th: 1.75, sh: 1.7, ft: .8 },
  pf: { tf: [[0, .5], [.25, .62], [.7, .64], [.9, .56], [1, .4]], seat: .5, arm: [[0, .21], [.8, .2], [1, .23]], leg: [[0, .3], [.7, .27], [.82, .26], [1, .3]], bend: .95, hose: 1 },
  pad: .29,
  ln(s, P, o = {}) { s.pen(P, o) }, hide(s, poly, grow = 0) { s.erase(poly, { grow }); s.erase(poly, { layer: 'col' }) }, accent() {}, table: '#e2ded0', crayon: 5,
  violet(s, o) { return drawViolet(s, o) },
  // colour: laid flat with a felt tip, never quite inside its outline
  tint(s, poly, o = {}) { const d = o.off ?? 2.2; s.fill(poly.map(p => [p[0] + d, p[1] + d * .6]), { c: o.c ?? VIOLET, rough: o.rough ?? 1, sd: o.sd ?? 1, a: o.a ?? .95 }) },
  figure(s, po, who = 'he') { return hoseFigure(this, s, po, who) },
  face(s, J, po) { const k = J.k, F = frame(J.hc, J.hd, k), g = po.gaze ?? [0, 0], f = J.f, r = Math.max(1.8, .046 * k), front = po.eyes === 'front', c = po.c
    const E = front ? [[.06, -.17], [.06, .17]] : [[.04, .08], [-.02, .3]]
    if (po.eyes !== 'none') for (const [i, [u, v]] of E.entries()) { const q = F(u + g[0], (v + g[1]) * (front ? 1 : f)); if (po.blink) this.ln(s, [F(u + g[0] + .07, (v + g[1]) * (front ? 1 : f)), F(u + g[0] - .07, (v + g[1] + .03) * (front ? 1 : f))], { sd: 3 + i * 2, drift: .2, c }); else s.dot(q[0], q[1], r * (po.eyeR ?? 1), { sd: 3 + i * 2, c }) }
    const m = po.mouth ?? (po.say ? 'o' : 0), at = front ? [-.26, 0] : [-.24, .2 * f]
    if (m === 'o') this.ln(s, circle(...F(...at), .05 * k, .04 * k, 10), { sd: 8, drift: .2, w: this.pen * .85, c })
    if (m === 'O') this.ln(s, circle(...F(at[0] - .04, at[1]), .13 * k, .1 * k, 16, 0, J.hd), { sd: 8, drift: .3, c })
    if (m === 'tongue') this.ln(s, spline([F(-.2, .38 * f), F(-.26, .56 * f), F(-.36, .5 * f), F(-.3, .36 * f)]), { sd: 8, drift: .2, c }) },
  // a flower: a stem, leaves, a ring of loops round a dot. long: petals like the new picture's, pointed and of different lengths. flat: how far the head is pressed down
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 6, long = 0, flat = 1, c, w, echo = 0 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd, c, w })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => this.ln(s, P, { sd: sd + 2 + i, drift: .4, c, w }))
    const sq = P => P.map(p => [p[0], top[1] + (p[1] - top[1]) * flat])
    if (long) { for (let j = echo; j >= 0; j--) { const R = r * (1 + j * .17); if (!j) s.erase(sq(circle(top[0], top[1], r * .3, r * .3, 14))); petalBlades(top, R, petals, head, sd, 1 + j * .5).forEach((p, i) => { s.erase(sq(p)); this.ln(s, sq(p), { sd: sd + 10 + i + j * 40, drift: .5, c, w }) }) } this.ln(s, sq(circle(top[0], top[1], r * .13, r * .1, 12)), { sd: sd + 40, drift: .2, c, w }) }
    else { s.erase(sq(circle(top[0], top[1], r * 1.02, r * 1.02, 20))); petalLoops(top, r, petals, head).forEach((p, i) => this.ln(s, sq(p), { sd: sd + 10 + i, drift: .35, c, w })); s.dot(top[0], top[1], r * .17, { sd, c }) }
    return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => this.ln(s, P, { sd: (o.sd ?? 1) + i, drift: .5, w: this.pen * (o.w ?? 1), c: o.c })) },
  dot(s, x, y, r = 4, o = {}) { s.dot(x, y, r, { sd: 2, ...o }) },
}
// ---- the violet: all coloured pencil, no ink. Five petals (two up, two out, one lip), scribbled twice over, a yellow middle, a stem that nods
function drawViolet(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, stem = null, leaves = 1, flat = 1, turn = 0, nod = 1, leafAt = null }) {
  const C = PEN, S = stem ?? spline([[x, y], [x + lean * .12 + 3, y - h * .5], [x + lean * .8, y - h * .94], [x + lean + nod * r * .55, y - h - r * .12], [x + lean + nod * r * 1.05, y - h + r * .3]]), top = S[S.length - 1], w = clamp(r * .14, 3.2, 7)
  s.crayon(S, { c: C.green, w, sd, a: .9 })
  for (let i = 0; i < leaves; i++) { const b = pointAt(S, leafAt?.[i] ?? (.1 + .12 * i)), d = i % 2 ? 1 : -1, L = Math.max(12, r * .9), H = spline([b, [b[0] + d * L * .5, b[1] - L * .62], [b[0] + d * L * 1.05, b[1] - L * .5], [b[0] + d * L * .9, b[1] - L * .08], b], false, 6); s.scribble(H, { c: C.leaf, gap: Math.max(4, r * .16), ang: d * 35, sd: sd + 3 + i, w: w * .8, over: .04 }); s.crayon(H, { c: C.green, w: w * .7, sd: sd + 6 + i }) }
  const sq = P => P.map(p => [p[0], top[1] + (p[1] - top[1]) * flat]), rot = a => a + turn
  const petal = (a, L, Wd) => { const c0 = polar(top, rot(a), r * .1), m = polar(top, rot(a), L), e = dir(rot(a) + 90); return sq(spline([c0, add(mix2(c0, m, .45), mul(e, Wd * .5)), add(mix2(c0, m, .9), mul(e, Wd * .42)), polar(top, rot(a), L * 1.04), add(mix2(c0, m, .9), mul(e, -Wd * .42)), add(mix2(c0, m, .45), mul(e, -Wd * .5)), c0], false, 6)) }
  const P5 = [[-122, 1.0, .7, C.violet, C.blue], [-58, 1.0, .7, C.violet, C.blue], [172, .92, .62, C.violet, C.pink], [8, .92, .62, C.violet, C.pink], [90, 1.06, .84, C.pink, C.violet]]
  P5.forEach(([a, L, Wd, c1, c2], i) => { const Q = petal(a, L * r, Wd * r), g = Math.max(3.2, r * .15); s.scribble(Q, { c: c1, gap: g, ang: a + 70, sd: sd + 10 + i, w: Math.max(3, r * .12), over: .08, a: .75 }); s.scribble(Q, { c: c2, gap: g * 2.3, ang: a + 44, sd: sd + 20 + i, w: Math.max(2.6, r * .1), over: .1, a: .45 }); s.crayon(Q, { c: C.violet, w: Math.max(2.4, r * .09), sd: sd + 30 + i, a: .85 }) })
  const mid = sq(circle(top[0], top[1] + r * .06, r * .2, r * .17, 12)); s.scribble(mid, { c: C.yellow, gap: Math.max(2.5, r * .07), ang: 20, sd: sd + 40, w: Math.max(2.6, r * .1), over: 0, a: .95 })
  if (r > 26) for (const d of [-22, 0, 22]) s.crayon(sq([polar(top, rot(90 + d), r * .28), polar(top, rot(90 + d * 1.5), r * .6)]), { c: C.dark, w: Math.max(2, r * .06), sd: sd + 50 + d, a: .8 })
  return top
}
function leafPair(S, r, n = 1) { const out = []; for (let i = 0; i < n; i++) { const a = pointAt(S, .3 + .16 * i / n + (n > 1 ? .08 * i : 0)), b = pointAt(S, .44 + .2 * i / n + (n > 1 ? .1 * i : 0)), L = Math.max(12, r * 1.1); out.push(spline([a, [a[0] - L * .8, a[1] - L * .75], [a[0] - L * 1.1, a[1] - L * .2], a]), spline([b, [b[0] + L * .8, b[1] - L * .7], [b[0] + L * 1.05, b[1] - L * .15], b])) } return out }
function petalLoops(top, r, petals, head) { const P = []; for (let i = 0; i < petals; i++) { const a = head + i / petals * 360, m = polar(top, a, r * 1.02), c = polar(top, a, r * .34), w = r * .36; P.push(spline([c, add(mix2(c, m, .55), mul(dir(a + 90), w)), m, add(mix2(c, m, .55), mul(dir(a - 90), w)), c], false, 6)) } return P }
// long petals: blades that start at the middle, widen, and come to a point; no two the same length
function petalBlades(top, r, petals, head, sd = 1, fat = 1) { const P = []; for (let i = 0; i < petals; i++) { const a = head + i / petals * 360 + 14 * (hash2(sd, i + 3) - .5), L = r * (.78 + .5 * hash2(sd, i + 7)), c = polar(top, a, r * .15 / fat), m = polar(top, a + 5 * (hash2(sd, i) - .5), L), w = r * (.13 + .05 * hash2(sd, i + 11)) * fat
    P.push(spline([c, add(mix2(c, m, .3), mul(dir(a + 90), w * .8)), add(mix2(c, m, .62), mul(dir(a + 90), w)), [m[0], m[1], 1], add(mix2(c, m, .6), mul(dir(a - 90), w)), add(mix2(c, m, .28), mul(dir(a - 90), w * .8)), c], false, 6)) } return P }

// =====================================================================================================
// J · QUICK INK. A hair-thin pen that says every contour twice and runs past its corners, and a loaded brush that makes one knot a figure.
// =====================================================================================================
export const ink = {
  id: 'ink', letter: 'J', name: 'Quick ink',
  paper: '#e9e6da', ink: '#26231c', pen: 2.2, brush: 9, dry: .3, drift: 1.5, driftW: 120, tremor: .38, tremorW: 8, even: .22, blob: .4, tooth: .03, cloud: .02, rough: 1.5,
  prop: { ...PROP, head: .84, headW: .68, neck: .32, tl: 1.2, tu: 1.3, ua: 1.5, fa: 1.45, ha: .6, th: 2.3, sh: 2.3, ft: .85 }, pf: ANAT, pad: .1,
  ln(s, P, o = {}) { if (o.heavy) return this.accent(s, P, o); const base = o.w ?? this.pen
    goes(P, { per: o.per ?? 170, lap: .3, skip: o.keep ? 0 : .04, twice: o.once ? 0 : .34, jog: o.jog ?? 1.7, turn: 1.7, sd: o.sd }, (Q, i, again) => { const sd = (o.sd ?? 1) + i * 3 + (again ? 50 : 0), Z = over(Q, again || o.once ? 0 : 6)
      // one go in three is pressed: it swells in the middle, as a pen with a soft nib does
      if (!again && !o.once && !o.c && hash2(o.sd ?? 1, i + 31) < .36 && len(Q) > 60) s.brush(Z, { sd, w: base * 2.5, prof: hash2(sd, 5) < .5 ? 'hair' : 'tear', dry: .12, drift: o.drift }); else s.pen(Z, { sd, w: base * (again ? .85 : 1), c: o.c, drift: o.drift }) }) },
  // the wall: one pull of the brush from top to bottom, running dry, and the pen beside it
  wall(s, P, o = {}) { s.brush(P, { sd: o.sd, w: 9, prof: t => .5 + .5 * Math.sin(Math.PI * clamp(t * .9 + .05)) ** .4, dry: .5, c: o.c }); if (!o.once) s.pen(P.map(p => [p[0] + 9, p[1]]), { sd: (o.sd ?? 1) + 7, w: this.pen, c: o.c }) },
  // the brush: one loaded stroke
  accent(s, P, o = {}) { s.brush(P, { sd: o.sd, w: o.w ?? this.brush, prof: o.prof ?? 'belly', dry: o.dry ?? .35, c: o.c }) },
  hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  tint(s, poly, o = {}) { s.fill(poly, { c: o.c ?? VIOLET, rough: o.rough ?? 2.4, sd: o.sd ?? 1, a: o.a ?? .9 }) },
  figure(s, po, who = 'he') { return inkFigure(this, s, po, who) },
  head(s, p, J, po) { const k = J.k, f = J.f, F = frame(J.hc, J.hd, k), w = Math.max(3.4, k * .19), c = po.c, g = po.gaze ?? [0, 0], front = po.eyes === 'front', m = po.mouth ?? (po.say ? 'o' : 0), B = (P, o) => s.brush(P, { dry: .2, drift: .3, c, ...o })
    if (front) { this.ln(s, closed(p), { sd: 12, c }); for (const v of [-.17, .17]) B([F(.1 + g[0], v - .05), F(.08 + g[0], v + .05)], { sd: 73 + v * 9, w: w * .5, prof: 'tear', dry: 0 }) }
    else { this.ln(s, [F(.36, .3 * f), F(.12, .37 * f), F(.02, .5 * f), F(-.07, .38 * f), F(-.17, .4 * f), F(-.23, .36 * f), F(-.3, .4 * f), F(-.44, .22 * f), F(-.42, -.08 * f)], { sd: 12, c })          // brow, nose, lips, chin, jaw
      if (po.eyes !== 'none') { B([F(.25 + g[0], .14 * f), F(.21 + g[0], .36 * f)], { sd: 72, w: w * .4, prof: 'tear' }); B([F(.12 + g[0], (.2 + g[1]) * f), F(.1 + g[0], (.32 + g[1]) * f)], { sd: 73, w: w * .5, prof: 'tear', dry: 0 }) }
      B([F(-.02, .44 * f), F(-.06, .36 * f)], { sd: 74, w: w * .26, prof: 'tear', dry: 0 }); if (!m) B([F(-.2, .28 * f), F(-.21, .39 * f)], { sd: 76, w: w * .3, prof: 'tear', dry: 0 })
      this.ln(s, spline([F(.02, -.06 * f), F(-.1, -.14 * f), F(-.2, -.04 * f)]), { sd: 14, once: 1, c }) }                                                                                              // the ear
    // the hair: one loaded stroke from the nape over the crown to the brow, three more on top of it, and what the brush did on its way off the paper
    B(spline([F(-.36, -.4 * f), F(.1, -.5 * f), F(.5, -.24 * f), F(.44, .2 * f)]), { sd: 71, w, prof: 'belly', dry: .22 })
    B(spline([F(-.1, -.36 * f), F(.34, -.34 * f), F(.4, .02 * f)]), { sd: 75, w: w * .9, prof: 'tear', dry: .4 }); B(spline([F(.56, -.3 * f), F(.3, -.52 * f), F(-.16, -.48 * f)]), { sd: 77, w: w * .6, prof: 'tear', dry: .5 })
    B(spline([F(.2, -.5 * f), F(-.14, -.56 * f), F(-.42, -.46 * f), F(-.56, -.3 * f)]), { sd: 79, w: w * .7, prof: 'tear', dry: .55 }); B([F(-.3, -.44 * f), F(-.5, -.36 * f), F(-.36, -.3 * f), F(-.56, -.2 * f)], { sd: 81, w: w * .34, prof: 'flat', dry: .3 })
    if (m) this.ln(s, circle(...F(front ? -.26 : -.2, front ? 0 : .34 * f), (m === 'O' ? .12 : .05) * k, (m === 'O' ? .09 : .04) * k, 10), { sd: 8, once: m !== 'O', c }) },
  // far away a head is its hair: one fat comma, and a thin line that holds the face
  smallHead(s, p, J, po) { const k = J.k, f = J.f, F = frame(J.hc, J.hd, k), c = po.c; s.erase(p)
    if (po.eyes === 'front') { s.pen(closed(p), { sd: 12, w: this.pen * .9, c }); return }
    s.pen(spline([F(.3, .3 * f), F(.04, .46 * f), F(-.3, .34 * f), F(-.42, .08 * f), F(-.36, -.2 * f)]), { sd: 12, w: Math.max(1.3, this.pen * .8), c, drift: .3 })
    s.brush(spline([F(-.34, -.34 * f), F(.12, -.5 * f), F(.5, -.2 * f), F(.4, .18 * f)]), { sd: 71, w: Math.max(2.6, k * .36), prof: 'belly', dry: .15, c, drift: .3 }) },
  handDraw(s, e, a, J, po, S, sd) { const k = J.k, f = J.f, F = frame(e, a, k), c = po.c; if (po.hand?.[S] === 'point') { this.ln(s, [F(0, -.06 * f), F(1.0, -.1 * f)], { sd: sd + 42, c }); this.ln(s, [F(.0, .08 * f), F(.4, .1 * f), F(.34, -.02 * f)], { sd: sd + 43, once: 1, c }); return }
    const M = shape(MITT, e, a, k, f); this.hide(s, M); this.ln(s, M, { sd: sd + 40, once: 1, keep: 1, c }); for (let i = 0; i < 2; i++) this.ln(s, [F(.4, (-.07 + i * .09) * f), F(.68, (-.05 + i * .07) * f)], { sd: sd + 44 + i, once: 1, c }) },
  footDraw(s, e, a, J, po, S, sd) { const k = J.k, f = J.f, F = frame(e, a, k); s.brush([F(-.18, .08 * f), F(.3, .1 * f), F(.86, .2 * f)], { sd: sd + 50, w: Math.max(3, k * .16), prof: 'tear', dry: .3, c: po.c }) },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 6, long = 0, flat = 1, c, echo = 0 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd, c, per: 260 }); if (echo) for (let j = 1; j <= echo; j++) this.ln(s, closed(circle(top[0], top[1], r * (1.32 + j * .16), r * (1.32 + j * .16) * flat, 50)), { sd: sd + 80 + j, c, once: 1, per: 500 })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => s.brush([P[0], P[Math.floor(P.length * .45)]], { sd: sd + 2 + i, w: Math.max(3, r * .3), prof: 'tear', dry: .3, c }))
    const n = long ? petals : Math.max(5, petals - 1)
    for (let i = 0; i < n; i++) { const a = head + i / n * 360 + 16 * (hash2(sd, i + 3) - .5), L = r * (long ? .8 + .5 * hash2(sd, i + 7) : 1.05), p0 = polar(top, a, r * (long ? .16 : .3)), p1 = polar(top, a + 8 * (hash2(sd, i) - .5), L); const q = P => [P[0], top[1] + (P[1] - top[1]) * flat]
      s.brush([q(p0), q(mix2(p0, p1, .5)), q(p1)], { sd: sd + 10 + i, w: Math.max(3, r * (long ? .26 : .5)), prof: 'tear', dry: .4, drift: .5, c }) }
    return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.pen(P, { sd: (o.sd ?? 1) + i, drift: .7, w: this.pen * 1.3 * (o.w ?? 1), c: o.c })) },
  dot(s, x, y, r = 4, o = {}) { s.fill(circle(x, y, r * 1.3, r * 1.1, 10), { sd: 3, rough: .8, ...o }) },
}

// ---- what each tool does when nothing is asked of it: its marks, side by side
const wave = (x0, y, w, a = 30, n = 3) => spline(Array.from({ length: n * 2 + 1 }, (_, i) => [x0 + w * i / (n * 2), y + (i === 0 || i === n * 2 ? 0 : i % 2 ? -a : a)]))
line.sample = function (s) { const C = PEN; this.ln(s, wave(150, 200, 760), { sd: 3 }); this.ln(s, closed(circle(330, 520, 150, 130, 40)), { sd: 5 }); this.ln(s, spline([[600, 680], [670, 400], [820, 390], [890, 680]]), { sd: 7 }); s.dot(290, 510, 9, { sd: 2 }); s.dot(380, 516, 9, { sd: 4 })
  s.crayon(wave(1040, 200, 760), { c: C.sky, sd: 3 }); s.crayon(wave(1040, 250, 760, 24, 4), { c: C.pink, sd: 5 }); s.scribble(circle(1180, 520, 130, 120, 30), { c: C.orange, sd: 7, gap: 11 }); s.scribble(circle(1500, 520, 130, 120, 30), { c: C.sky, sd: 9, gap: 10, ang: -50 }); s.scribble(circle(1560, 540, 120, 110, 30), { c: C.pink, sd: 11, gap: 12, ang: 30 })
  drawViolet(s, { x: 400, y: 1010, h: 190, r: 62, sd: 4 }); for (const [i, c] of [C.pink, C.red, C.orange, C.yellow, C.leaf, C.green, C.sky, C.blue, C.violet, C.mauve, C.slate, C.brown].entries()) s.scribble([[700 + i * 92, 840], [770 + i * 92, 840], [770 + i * 92, 990], [700 + i * 92, 990]], { c, gap: 8, ang: -70, sd: 20 + i, over: .03 }) }
ink.sample = function (s) { this.ln(s, wave(150, 230, 1620), { sd: 3 }); this.ln(s, closed(circle(400, 640, 180, 160, 40)), { sd: 5 }); for (const [i, pr] of ['tear', 'belly', 'press'].entries()) s.brush([[700 + i * 150, 470], [740 + i * 150, 850]], { sd: 7 + i, w: 22 - i * 6, prof: pr, dry: .3 + i * .25 })
  this.ln(s, [[1180, 500], [1420, 470], [1440, 860]], { sd: 11 }); this.ln(s, [[1190, 520], [1200, 850], [1450, 840]], { sd: 13 }); const Z = s.zig(circle(1310, 660, 60, 70, 20), { a: -60, gap: 8, sd: 3 }); s.brush(Z, { sd: 15, w: 7, prof: 'flat', dry: .2 })
  const b = circle(1650, 660, 70, 130, 30); this.tint(s, b, { sd: 3 }); this.ln(s, b, { sd: 14 }); this.ln(s, spline([[1560, 900], [1640, 860], [1700, 900], [1780, 870]]), { sd: 16, c: VIOLET }) }
export const STYLES = { line }
export const LIST = [line]
export { shape, MITT, FOOT, ANAT, leafPair, fat, drawViolet }
