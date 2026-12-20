// The hands. Each art direction is one hand: its paper, its tool, and how it draws a body, a flower, a word.
import { TAU, clamp, lerp, hyp, hash2, noise1, fbm1, rng, mix2, add, sub, mul, dist, dir, polar, ang, len, resample, spline, cut, pointAt, normals, offset, tf, circle, bbox, inside } from './k.js'
import { PROF } from './tools.js'
import { PROP } from './rig.js'
import { parts, ORDER, sides, joints, tube, hairpin, limb, egg, frame, soften } from './body.js'
import { write } from './script.js'

const open = T => [...T.l.slice().reverse(), ...T.endA.slice().reverse(), ...T.r]           // a torso's outline from one side of the neck round the seat to the other
const closed = P => [...P, P[0]]
const tip = T => { const n = T.mid.length - 1; return { p: T.mid[n], a: ang(T.mid[Math.max(0, n - 4)], T.mid[n]) } }

// a long line as a hand really makes it: in several goes, each a little off, some said twice, some left out
function goes(P, { per = 120, lap = .18, skip = 0, twice = 0, jog = 1.4, turn = 1.2, sd = 1 } = {}, fn) {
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

// ---- a body of tubes whose limbs run on into hands and feet (B, I)
function hoseFigure(st, s, po, who) {
  const J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1
  for (const id of po.order ?? ORDER) {
    const p = B[id]; if (!p) continue
    if (id === 'T') { st.hide(s, p.poly); st.ln(s, open(p), { sd: sd + 1 }); st.onTorso?.(s, B, J, po, who) }
    else if (id === 'head') { st.hide(s, p, 1); st.ln(s, closed(p), { sd: sd + 2 }); st.face(s, J, po, who) }
    else if (id === 'neck') continue
    else {
      const S = id[1], arm = id[0] === 'a'; st.hide(s, p.poly); const [L, R] = sides(p, B.T.poly); st.ln(s, [...L, ...p.endB, ...R.slice().reverse()], { sd: sd + (arm ? 3 : 5) + (S === 'N' ? 0 : 1) })
      const e = tip(p), F = frame(e.p, e.a, k), n = arm ? 2 : 3
      if (st.onLimb?.(s, p, J, po, who, id)) continue
      if (arm && po.hand?.[S] === 'point') { const f = tube([F(.12, -.02), F(.62, -.06)], .075 * k, .075 * k, { capA: 0, capB: 1 }); st.hide(s, f.poly); st.ln(s, [...f.l, ...f.endB, ...f.r.slice().reverse()], { sd: sd + 9, drift: .4 }) }
      else for (let i = 0; i < n; i++) { const v = (i - (n - 1) / 2) * .15; st.ln(s, [F(arm ? .2 : .28, v), F(arm ? -.05 : -.02, v * 1.05)], { sd: sd + 20 + i, drift: .3 }) }
    }
  }
  return { J, B }
}
// ---- a body with shoulders, knees and heels; hands and feet are their own shapes (G, A, H, E)
function anatFigure(st, s, po, who) {
  const J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1, f = J.f
  for (const id of po.order ?? ORDER) {
    const p = B[id]; if (!p || (po.omit ?? st.omit)?.includes(id)) continue
    if (id === 'T') { st.hide(s, p.poly); st.ln(s, open(p), { sd: sd + 1, part: id }); st.onTorso?.(s, B, J, po, who) }
    else if (id === 'neck') { st.hide(s, p.poly); st.ln(s, p.l, { sd: sd + 7, part: id }); st.ln(s, p.r, { sd: sd + 8, part: id }) }
    else if (id === 'head') { st.hide(s, p, 1); st.head(s, p, J, po, who) }
    else {
      const S = id[1], arm = id[0] === 'a', e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S]
      const ext = arm ? (po.hand?.[S] === 'point' ? shape(FIST, e, a, k, f) : shape(MITT, e, a, k, f)) : shape(FOOT, e, a, k, f)
      st.hide(s, p.poly); st.hide(s, ext); const [L, R] = sides(p, B.T.poly); st.ln(s, L, { sd: sd + (arm ? 3 : 5) + (S === 'N' ? 0 : 10), part: id }); st.ln(s, R, { sd: sd + (arm ? 4 : 6) + (S === 'N' ? 0 : 10), part: id })
      st.onLimb?.(s, p, J, po, who, id)
      if (arm) st.handDraw(s, ext, e, a, J, po, S, sd); else st.footDraw(s, ext, e, a, J, po, S, sd)
    }
  }
  return { J, B }
}
const ANAT = { tf: [[0, .36], [.16, .46], [.42, .47], [.7, .6], [.88, .56], [1, .28]], tb: [[0, .46], [.16, .56], [.4, .42], [.72, .54], [.9, .5], [1, .26]], seat: .28, spine: .7, neck: .19,
  arm: [[0, .27], [.4, .22], [.5, .18], [.62, .21], [1, .12]], leg: [[[0, .42], [.38, .33], [.5, .25], [.6, .24], [1, .14]], [[0, .42], [.4, .3], [.5, .24], [.66, .32], [1, .13]]], bend: .32 }
const fingers = (st, s, e, a, k, f, sd, o = {}) => { const F = frame(e, a, k); for (let i = 0; i < 2; i++) st.ln(s, [F(.46, (-.05 + i * .09) * f), F(.67, (-.04 + i * .07) * f)], { sd: sd + 30 + i, drift: .3, ...o }) }
const pointer = (st, s, e, a, k, f, sd) => { const F = frame(e, a, k), t = tube([F(.34, -.08 * f), F(.98, -.1 * f)], .055 * k, .055 * k, { capA: 0, capB: 1 }); st.hide(s, t.poly); return [...t.l, ...t.endB, ...t.r.slice().reverse()] }
// the lower body, for whoever wears something there
const trunks = (B, J) => { const T = B.T, n = T.l.length, m = Math.round(n * .3), o = Math.round(T.r.length * .3); return [...T.l.slice(0, m), ...T.r.slice(0, o).reverse(), ...T.endA] }
const thighTop = (p, share = .2) => { const n = Math.round(p.l.length * share), m = Math.round(p.r.length * share); return [...p.l.slice(0, n), ...p.r.slice(0, m).reverse()] }
const cap = (J, k, { back = .5, low = -.1, top = .56, f = J.f } = {}) => { const F = frame(J.hc, J.hd, k); return spline([F(low, -.44 * f), F(.2, -back * f), F(top, -.2 * f), F(top * .98, .14 * f), F(.34, .4 * f), F(.26, .14 * f), F(.12, -.12 * f)], true, 6) }

// =====================================================================================================
// B · THIN LINE. One pen, one width. Bodies are soft tubes that close; faces are two dots.
// =====================================================================================================
export const line = {
  id: 'line', letter: 'B', name: 'Thin line',
  paper: '#f8f6ec', ink: '#1d1c1e', pen: 3.3, drift: 1.3, driftW: 180, tremor: .3, tremorW: 8, even: .07, blob: .1, tooth: .016, cloud: .008,
  prop: { ...PROP, headW: .8, neck: 0, tl: 1.5, tu: 1.45, ua: 1.5, fa: 1.4, ha: .5, th: 1.75, sh: 1.7, ft: .8 },
  pf: { tf: [[0, .5], [.25, .62], [.7, .64], [.9, .56], [1, .4]], seat: .5, arm: [[0, .21], [.8, .2], [1, .23]], leg: [[0, .3], [.7, .27], [.82, .26], [1, .3]], bend: .95, hose: 1 },
  ln(s, P, o = {}) { s.pen(P, o) }, hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  figure(s, po, who = 'he') { return hoseFigure(this, s, po, who) },
  face(s, J, po, who) { const F = frame(J.hc, J.hd, J.k), g = po.gaze ?? [0, 0], r = .046 * J.k; s.dot(...F(.04 + g[0], (.08 + g[1]) * J.f), r, { sd: 3 }); s.dot(...F(-.02 + g[0], (.3 + g[1]) * J.f), r, { sd: 5 }); if (po.say) this.ln(s, circle(...F(-.24, .2 * J.f), .05 * J.k, .04 * J.k, 10), { sd: 8, drift: .2, w: this.pen * .85 })
    if (who === 'she') for (let i = 0; i < 3; i++) this.ln(s, spline([F(.46, (-.12 + i * .1) * J.f), F(.66 + .05 * i, (-.3 + i * .13) * J.f), F(.6 + .14 * i, (-.5 + i * .2) * J.f)]), { sd: 30 + i, drift: .4 }) },
  // a flower: a stem, two leaves, a ring of loops round a dot. h: how tall; lean: how far its head leans; stem: or the stem itself
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 6 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => this.ln(s, P, { sd: sd + 2 + i, drift: .4 }))
    s.erase(circle(top[0], top[1], r * 1.02, r * 1.02, 20)); petalLoops(top, r, petals, head).forEach((p, i) => this.ln(s, p, { sd: sd + 10 + i, drift: .35 })); s.dot(top[0], top[1], r * .17, { sd }); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => this.ln(s, P, { sd: (o.sd ?? 1) + i, drift: .5, w: this.pen * (o.w ?? 1) })) },
  dot(s, x, y, r = 4) { s.dot(x, y, r, { sd: 2 }) },
}
function leafPair(S, r, n = 1) { const out = []; for (let i = 0; i < n; i++) { const a = pointAt(S, .3 + .16 * i / n + (n > 1 ? .08 * i : 0)), b = pointAt(S, .44 + .2 * i / n + (n > 1 ? .1 * i : 0)), L = Math.max(12, r * 1.1); out.push(spline([a, [a[0] - L * .8, a[1] - L * .75], [a[0] - L * 1.1, a[1] - L * .2], a]), spline([b, [b[0] + L * .8, b[1] - L * .7], [b[0] + L * 1.05, b[1] - L * .15], b])) } return out }
function petalLoops(top, r, petals, head) { const P = []; for (let i = 0; i < petals; i++) { const a = head + i / petals * 360, m = polar(top, a, r * 1.02), c = polar(top, a, r * .34), w = r * .36; P.push(spline([c, add(mix2(c, m, .55), mul(dir(a + 90), w)), m, add(mix2(c, m, .55), mul(dir(a - 90), w)), c], false, 6)) } return P }

// =====================================================================================================
// I · OLD CARTOON. Ink on a cel over a grey ground: white bodies, black hair and shoes, limbs like hoses.
// =====================================================================================================
export const toon = {
  id: 'toon', letter: 'I', name: 'Old cartoon',
  paper: '#b6b6b3', ink: '#1c1c1d', white: '#e6e6e1', pen: 4.6, drift: .9, driftW: 200, tremor: .18, even: .05, blob: .04, tooth: .03, cloud: .05, celSoft: .55, soft: .5,
  prop: { ...PROP, head: 1.15, headW: 1.0, neck: 0, tl: 1.0, tu: .95, ua: 1.2, fa: 1.15, ha: .42, th: 1.3, sh: 1.25, ft: .62 },
  pf: { tf: [[0, .46], [.3, .56], [.7, .5], [1, .32]], seat: .42, arm: [[0, .15], [.86, .15], [1, .2]], leg: [[0, .19], [.7, .17], [.84, .2], [1, .27]], bend: 1, hose: 1 },
  ln(s, P, o = {}) { s.pen(P, { layer: 'cel', ...o }) }, hide(s, poly, grow = 0) { s.fill(poly, { c: this.white, layer: 'cel', rough: 0 }) },
  figure(s, po, who = 'he') { return hoseFigure(this, s, po, who) },
  onLimb(s, p, J, po, who, id) { if (id[0] !== 'l') return false; const n = p.l.length, m = p.r.length, a = Math.round(n * .8), b = Math.round(m * .8); s.fill([...p.l.slice(a), ...p.endB, ...p.r.slice(b).reverse()], { layer: 'cel', rough: .5, sd: 4 }); return true },   // shoes
  onTorso(s, B, J, po, who) { const T = B.T, n = T.l.length, a = Math.round(n * .34), b = Math.round(T.r.length * .34); if (who !== 'she') this.ln(s, spline([T.l[a], mix2(T.l[a], T.r[b], .5), T.r[b]]), { sd: 44, drift: .6 }) },   // the top of his trousers
  face(s, J, po, who) { const k = J.k, F = frame(J.hc, J.hd, k), g = po.gaze ?? [0, 0], f = J.f
    const hair = who === 'she' ? spline([F(-.2, -.52 * f), F(.3, -.6 * f), F(.6, -.2 * f), F(.52, .3 * f), F(.3, .1 * f), F(.16, -.2 * f), F(-.3, -.3 * f), F(-.62, -.5 * f), F(-.6, -.66 * f)], true, 6) : spline([F(.1, -.52 * f), F(.44, -.42 * f), F(.6, -.06 * f), F(.5, .3 * f), F(.36, .12 * f), F(.3, -.16 * f)], true, 6)
    s.fill(hair, { layer: 'cel', rough: .6, sd: 6 })
    for (const [u, v] of [[-.02, .1], [-.06, .34]]) s.fill(circle(...F(u + g[0], (v + g[1]) * f), .1 * k, .055 * k, 14, 0, J.hd), { layer: 'cel', rough: 0 })
    if (po.say) s.fill(circle(...F(-.34, .24 * f), .06 * k, .05 * k, 12), { layer: 'cel', rough: 0 }) },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 5, dark = 0 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd, w: this.pen * .9 })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => { s.fill(P, { c: dark ? this.ink : this.white, layer: 'cel', rough: 0 }); this.ln(s, P, { sd: sd + 2 + i, drift: .4 }) })
    const bl = []; for (let i = 0; i <= 40; i++) { const a = head + i / 40 * 360; bl.push(polar(top, a, r * (1 + .16 * Math.cos((a - head) * Math.PI / 180 * petals)))) }
    s.fill(bl, { c: dark ? this.ink : this.white, layer: 'cel', rough: dark ? .8 : 0, sd }); this.ln(s, bl, { sd: sd + 9 }); if (!dark) s.fill(circle(top[0], top[1], r * .22, r * .22, 12), { layer: 'cel', rough: 0 }); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => this.ln(s, P, { sd: (o.sd ?? 1) + i, drift: .5, w: this.pen * (o.w ?? .9) })) },
  dot(s, x, y, r = 4) { s.dot(x, y, r, { sd: 2, layer: 'cel' }) },
  // the ground: grey wash, a little darker low down, and the print's soft edges
  ground(s) { const c = s.pap, W = s.W, H = s.H; c.globalCompositeOperation = 'multiply'; let g = c.createLinearGradient(0, H * .52, 0, H); g.addColorStop(0, 'rgba(120,120,118,0)'); g.addColorStop(1, 'rgba(120,120,118,.30)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
    const r = rng(77); for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (.56 + .44 * r() ** .8), w = r.r(60, 260), h = r.r(8, 26) * (y / H); c.fillStyle = `rgba(110,110,108,${r.r(.03, .09)})`; c.beginPath(); c.ellipse(x, y, w, h, r.s() * .1, 0, TAU); c.fill() } c.globalCompositeOperation = 'source-over' },
  post(sh, o, w, h) { const g = o.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, h * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); o.fillStyle = g; o.fillRect(0, 0, w, h)
    const r = rng(5 + (sh.sd ?? 0) * 3), k = sh.k; o.fillStyle = 'rgba(245,245,240,.5)'; for (let i = 0; i < 26; i++) { o.beginPath(); o.arc(r() * w, r() * h, r.r(.5, 1.7) * k, 0, TAU); o.fill() } o.strokeStyle = 'rgba(20,20,20,.22)'; o.lineWidth = .8 * k; for (let i = 0; i < 3; i++) { const x = r() * w, y = r() * h; o.beginPath(); o.moveTo(x, y); o.lineTo(x + r.s() * 4 * k, y + r.r(20, 70) * k); o.stroke() } },
}

// =====================================================================================================
// G · PENCIL. A soft pencil that goes round the body once, and fills what is black by going over it.
// =====================================================================================================
export const pencil = {
  id: 'pencil', letter: 'G', name: 'Pencil',
  paper: '#fbfaf6', ink: '#29292b', lead: '#262628', pencil: 5.0, drift: 1.7, driftW: 120, tremor: .5, tremorW: 10, tooth: .022, cloud: .006, grain: { size: 1.5, cut: .6, a: .62 },
  prop: { ...PROP, headW: .78, neck: .3, tl: 1.3, tu: 1.35, ua: 1.5, fa: 1.3, ha: .7, th: 2.0, sh: 1.9, ft: .9 }, pf: ANAT,
  ln(s, P, o = {}) { goes(P, { per: 240, lap: .1, skip: 0, twice: .14, jog: .9, turn: .7, sd: o.sd }, (Q, i, again) => s.pencil(Q, { sd: (o.sd ?? 1) + i * 3, p: again ? .6 : .95 + .3 * hash2(o.sd ?? 1, i + 3), w: o.w })) },
  hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  figure(s, po, who = 'he') { return anatFigure(this, s, po, who) },
  black(s, poly, sd, a = -58) { s.hatch(poly, { a, gap: 6.2, sd, passes: 2, p: 1.15, w: 5.6 }) },
  onTorso(s, B, J, po, who) { this.black(s, trunks(B, J), 61, J.s0 - 148) },
  onLimb(s, p, J, po, who, id) { if (id[0] === 'l') this.black(s, thighTop(p, .17), id[1] === 'N' ? 63 : 67, J.s0 - 148) },
  head(s, p, J, po, who) { const k = J.k, f = J.f; this.ln(s, closed(p), { sd: 12 }); const F = frame(J.hc, J.hd, k)
    const hair = who === 'she' ? spline([F(-.1, -.5 * f), F(.34, -.56 * f), F(.6, -.16 * f), F(.5, .34 * f), F(.3, .2 * f), F(.2, -.12 * f), F(-.4, -.22 * f), F(-.9, -.4 * f), F(-.86, -.64 * f)], true, 6) : cap(J, k)
    this.black(s, hair, 71, J.hd - 20) },
  handDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 40 }); if (po.hand?.[S] === 'point') this.ln(s, pointer(this, s, e, a, J.k, J.f, sd), { sd: sd + 42 }); else fingers(this, s, e, a, J.k, J.f, sd) },
  footDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 50 }) },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 6 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => this.ln(s, P, { sd: sd + 2 + i }))
    s.erase(circle(top[0], top[1], r, r, 20)); petalLoops(top, r, petals, head).forEach((p, i) => s.pencil(p, { sd: sd + 10 + i, p: .95 })); this.black(s, circle(top[0], top[1], r * .3, r * .3, 14), sd + 30); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.pencil(P, { sd: (o.sd ?? 1) + i, p: 1, drift: .6, w: this.pencil * (o.w ?? .9) })) },
  dot(s, x, y, r = 4) { this.black(s, circle(x, y, r * 1.5, r * 1.5, 12), 3) },
}

// =====================================================================================================
// A · BOIL. A thin scratchy pen that draws everything again each time, and leaves out what it can.
// =====================================================================================================
export const boil = {
  id: 'boil', letter: 'A', name: 'Boil',
  paper: '#efefec', ink: '#222123', pen: 2.5, omit: ['aF'], drift: 1.6, driftW: 90, tremor: .5, tremorW: 7, even: .22, blob: .3, tooth: .03, cloud: .012,
  prop: { ...PROP, headW: .8, neck: .3, tl: 1.3, tu: 1.35, ua: 1.5, fa: 1.3, ha: .7, th: 2.0, sh: 1.9, ft: .9 }, pf: ANAT,
  ln(s, P, o = {}) { if (o.part === 'T') { this.ln(s, cut(P, 0, .4), { ...o, part: 0 }); this.ln(s, cut(P, .66, 1), { ...o, part: 0, sd: (o.sd ?? 1) + 5 }); return }
    goes(P, { per: 96, lap: .5, skip: o.keep ? 0 : .1, twice: .34, jog: 2.1, turn: 2.6, sd: (o.sd ?? 1) + (s.boil ?? 0) * 91 }, (Q, i, again) => s.pen(Q, { sd: (o.sd ?? 1) + i * 3 + (again ? 50 : 0), w: (o.w ?? this.pen) * (again ? 1.45 : 1) })) },
  hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  figure(s, po, who = 'he') { return anatFigure(this, s, po, who) },
  scrib(s, poly, sd, a = -62, gap = 9) { const Z = s.zig(poly, { a, gap, sd, rag: .5 }); if (Z.length > 2) s.pen(Z, { sd, drift: .8, w: this.pen * .9 }) },
  onTorso(s, B, J, po, who) { const T = B.T, n = T.l.length, a = Math.round(n * .3), b = Math.round(T.r.length * .3); this.ln(s, spline([T.l[a], mix2(T.l[a], T.r[b], .5), T.r[b]]), { sd: 44 }); this.scrib(s, trunks(B, J), 47, J.s0 - 150, 11) },
  head(s, p, J, po, who) { const k = J.k, f = J.f, F = frame(J.hc, J.hd, k); this.ln(s, cut(closed(p), .56, 1.0), { sd: 12 }); this.ln(s, cut(closed(p), 0, .12), { sd: 13 })       // the jaw and the back of the head; the hair does the rest
    const n = who === 'she' ? 9 : 7; for (let i = 0; i < n; i++) { const t = i / (n - 1), v0 = lerp(-.46, .2, t) * f, l = who === 'she' ? lerp(1.25, .7, t) : lerp(.5, .34, t); this.ln(s, spline([F(.46 + .08 * hash2(i, 5), v0 * .5 + .1 * f), F(.5 - .1 * t, v0 * 1.1), F(.42 - l * (.5 + .5 * hash2(i, 3)), v0 * 1.2 - .12 * f + .5 * t * f * (who === 'she' ? 0 : 1))]), { sd: 70 + i, keep: 1, w: this.pen * (i % 3 ? 1 : 1.5) }) }
    for (const [u, v] of [[.04, .12], [-.01, .36]]) this.ln(s, [F(u + .01, (v - .07) * f), F(u - .01, (v + .07) * f)], { sd: 80 + v * 9, keep: 1, w: this.pen * 1.5 }); this.ln(s, [F(-.26, .16 * f), F(-.27, .34 * f)], { sd: 85, keep: 1 }) },
  handDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 40 }); if (po.hand?.[S] === 'point') this.ln(s, pointer(this, s, e, a, J.k, J.f, sd), { sd: sd + 42, keep: 1 }); else fingers(this, s, e, a, J.k, J.f, sd, { keep: 1 }) },
  footDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 50 }) },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 6 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd, keep: 1 })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => this.ln(s, P, { sd: sd + 2 + i }))
    s.erase(circle(top[0], top[1], r, r, 20)); petalLoops(top, r, petals, head).forEach((p, i) => this.ln(s, p, { sd: sd + 10 + i })); this.scrib(s, circle(top[0], top[1], r * .3, r * .3, 12), sd + 30, -50, 4); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.pen(P, { sd: (o.sd ?? 1) + i + (s.boil ?? 0) * 7, drift: .9, w: this.pen * (o.w ?? 1.05) })) },
  dot(s, x, y, r = 4) { this.scrib(s, circle(x, y, r * 1.4, r * 1.4, 10), 3, -50, 3) },
}

// =====================================================================================================
// H · BRUSH. A loaded brush: a body is the white left between a few black shapes and a broken line.
// =====================================================================================================
export const brush = {
  id: 'brush', letter: 'H', name: 'Brush',
  paper: '#fafaf5', ink: '#0f0e11', brush: 8.6, dry: .2, drift: 2.2, driftW: 110, tremor: .25, rough: 1.5, tooth: .018, cloud: .006,
  prop: { ...PROP, headW: .78, neck: .3, tl: 1.3, tu: 1.35, ua: 1.5, fa: 1.3, ha: .7, th: 2.0, sh: 1.9, ft: .9 }, pf: ANAT,
  ln(s, P, o = {}) { goes(P, { per: 210, lap: .06, skip: o.keep ? 0 : .12, twice: 0, jog: 1.5, turn: 1.6, sd: o.sd }, (Q, i) => s.brush(Q, { sd: (o.sd ?? 1) + i * 3, w: (o.w ?? this.brush) * (.45 + 1.0 * hash2(o.sd ?? 1, i + 5)), prof: ['belly', 'tear', 'press'][Math.floor(hash2(o.sd ?? 1, i + 9) * 3)], dry: .22 })) },
  hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  figure(s, po, who = 'he') { const r = anatFigure(this, s, po, who); return r },
  onTorso(s, B, J, po, who) { s.fill(trunks(B, J), { sd: 61, rough: 2.4 }) },
  onLimb(s, p, J, po, who, id) { if (id[0] === 'l') s.fill(thighTop(p, .2), { sd: id[1] === 'N' ? 63 : 67, rough: 2.4 }) },
  head(s, p, J, po, who) { const k = J.k, f = J.f, F = frame(J.hc, J.hd, k); this.ln(s, cut(closed(p), .5, .98), { sd: 12, keep: 1, w: this.brush * .8 })
    const hair = who === 'she' ? spline([F(-.1, -.5 * f), F(.34, -.58 * f), F(.62, -.16 * f), F(.52, .36 * f), F(.3, .2 * f), F(.2, -.12 * f), F(-.4, -.22 * f), F(-.9, -.4 * f), F(-.86, -.66 * f)], true, 6) : cap(J, k, { top: .6, back: .54 })
    s.fill(hair, { sd: 71, rough: 3 }); s.brush([F(.02, .2 * f), F(-.02, .4 * f)], { sd: 73, w: 5, prof: 'tear', dry: 0, drift: .3 }); s.brush([F(-.1, .47 * f), F(-.2, .44 * f)], { sd: 75, w: 3.4, prof: 'tear', dry: 0, drift: .2 }) },
  handDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 40, keep: 1, w: this.brush * .7 }); if (po.hand?.[S] === 'point') this.ln(s, pointer(this, s, e, a, J.k, J.f, sd), { sd: sd + 42, keep: 1, w: this.brush * .6 }) },
  footDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 50, keep: 1, w: this.brush * .8 }) },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 5 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; s.brush(S, { sd, w: Math.max(6.5, r * .24), prof: t => .55 + .45 * Math.sin(Math.PI * t) ** .5, dry: .3 })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => s.fill(P, { sd: sd + 2 + i, rough: 1.2 }))
    for (let i = 0; i < petals; i++) { const a = head + i / petals * 360 + 8 * hash2(sd, i); s.brush([polar(top, a, r * .34), polar(top, a + 6, r * 1.06)], { sd: sd + 10 + i, w: r * .62, prof: 'tear', dry: .35, drift: .5 }) } s.erase(circle(top[0], top[1], r * .2, r * .2, 12)); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.brush(P, { sd: (o.sd ?? 1) + i, w: Math.max(5, size * .17) * (o.w ?? 1), prof: 'flat', dry: .12, drift: .6 })) },
  dot(s, x, y, r = 4) { s.fill(circle(x, y, r * 1.9, r * 1.6, 12), { sd: 3, rough: 1 }) },
  // under whoever stands or lies there: the floor is two pulls of a brush that is running dry
  floor(s, x0, x1, y, sd = 1) { const m = lerp(x0, x1, .12 + .2 * hash2(sd, 2)); s.brush([[m, y + 9], [lerp(m, x1, .5), y + 12], [x1 + 40, y + 7]], { sd: sd + 1, w: 30, prof: 'tear', dry: .9, drift: 1.5 }); s.brush([[x0, y + 30], [lerp(x0, x1, .45), y + 27]], { sd: sd + 2, w: 12, prof: 'tear', dry: .8, drift: 1 }) },
}

// =====================================================================================================
// E · MARKER. A broad pink marker says where the body is; a black brush pen says only what it must.
// =====================================================================================================
export const marker = {
  id: 'marker', letter: 'E', name: 'Marker',
  paper: '#ebe8dc', ink: '#2a2024', tint: '#eba59c', tintA: .5, brush: 9.5, dry: .12, drift: 2.4, driftW: 120, tremor: .2, rough: 1.3, tooth: .02, cloud: .01,
  prop: { ...PROP, head: .95, headW: .72, neck: .34, tl: 1.25, tu: 1.3, ua: 1.5, fa: 1.45, ha: .66, th: 2.5, sh: 2.5, ft: .8 },
  pf: { ...ANAT, tf: [[0, .3], [.16, .4], [.42, .36], [.7, .46], [.88, .46], [1, .24]], tb: [[0, .4], [.16, .48], [.4, .34], [.72, .44], [.9, .42], [1, .22]], arm: [[0, .2], [.5, .15], [1, .1]], leg: [[0, .36], [.45, .22], [.6, .22], [1, .11]], bend: .3 },
  ln(s, P, o = {}) { goes(P, { per: 260, lap: .05, skip: 0, twice: 0, jog: 1.2, turn: 1.2, sd: o.sd }, (Q, i) => s.brush(Q, { sd: (o.sd ?? 1) + i * 3, w: (o.w ?? this.brush) * (.8 + .5 * hash2(o.sd ?? 1, i + 5)), prof: o.prof ?? 'tear', dry: .15 })) },
  hide() {},
  // the marker first: one pass along every bone, a little beside where the line will be
  figure(s, po, who = 'he') { const st = this, J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1, f = J.f, off = [k * .16, -k * .1], mv = P => P.map(p => [p[0] + off[0], p[1] + off[1]])
    for (const id of ['lF', 'aF', 'T', 'lN', 'aN']) { const p = B[id]; if (!p) continue; const w = id === 'T' ? k * 1.05 : id[0] === 'l' ? k * .66 : k * .44; s.marker(mv(p.mid), { w, sd: sd + id.charCodeAt(1) + id.charCodeAt(0) }) }
    s.marker(mv([mix2(J.nb, J.nt, .2), mix2(J.hc, J.crown, .2)]), { w: k * .7, sd: sd + 3 })
    const F = frame(J.hc, J.hd, k)
    // black: hair, what is worn, the eyes, and one side of whatever carries weight
    s.fill(trunks(B, J), { sd: 61, rough: 1.6 }); for (const S of ['N', 'F']) if (B['l' + S]) s.fill(thighTop(B['l' + S], .1), { sd: 63, rough: 1.6 })
    const hair = who === 'she' ? spline([F(-.3, -.52 * f), F(.3, -.6 * f), F(.6, -.1 * f), F(.4, .46 * f), F(-.34, .5 * f)]) : spline([F(.0, -.5 * f), F(.4, -.5 * f), F(.6, -.05 * f), F(.42, .44 * f), F(.22, .46 * f)])
    st.ln(s, hair, { sd: sd + 70, w: st.brush * 1.05 }); for (const [u, v] of [[.0, .12], [-.04, .36]]) s.fill(circle(...F(u, v * f), .075 * k, .05 * k, 10), { sd: 5, rough: .5 })
    for (const S of ['N', 'F']) { const l = B['l' + S], a = B['a' + S]; if (l) { st.ln(s, cut(S === 'N' ? l.r : l.l, .16, .96), { sd: sd + 20 + (S === 'N' ? 0 : 5) }); const e = J['an' + S], d = J['fdir' + S]; s.fill(shape([[-.1, -.1], [.75, .12], [.8, .24], [-.22, .24]], e, d, k, f), { sd: 81, rough: 1 }) } if (a && (S === 'N' || po.hand?.[S])) { st.ln(s, cut(S === 'N' ? a.l : a.r, .2, 1), { sd: sd + 30, w: st.brush * .8 }); if (po.hand?.[S] === 'point') st.ln(s, [J['wr' + S], polar(J['wr' + S], J['hdir' + S], k * .95)], { sd: sd + 33, w: st.brush * .7, prof: 'tear' }) } }
    st.ln(s, cut(open(B.T), .62, .98), { sd: sd + 40, w: st.brush * .9 }); return { J, B } },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 5 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]
    s.marker([[top[0] - r * .7 + 6, top[1] - 5], [top[0] + r * .7 + 6, top[1] - 3]], { w: r * 1.9, sd: sd + 1 }); s.brush(S, { sd, w: Math.max(4.5, r * .16), prof: 'press', dry: .1 })
    if (leaves) leafPair(S, r, leaves).forEach((P, i) => this.ln(s, P, { sd: sd + 2 + i, w: this.brush * .7 }))
    this.ln(s, circle(top[0], top[1], r * .95, r * .9, 22, head), { sd: sd + 9, w: this.brush * .9, prof: 'belly' }); s.fill(circle(top[0], top[1], r * .22, r * .2, 10), { sd, rough: .6 }); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.brush(P, { sd: (o.sd ?? 1) + i, w: Math.max(4, size * .12) * (o.w ?? 1), prof: 'flat', dry: .05, drift: .6 })) },
  dot(s, x, y, r = 4) { s.fill(circle(x, y, r * 1.6, r * 1.4, 12), { sd: 3, rough: .8 }) },
  // the floor is one pull of the marker
  floor(s, x0, x1, y, sd = 1) { s.marker([[x0, y + 12], [lerp(x0, x1, .5), y + 6], [x1, y + 10]], { w: 64, sd: sd + 2, a: .34 }) },
}

// =====================================================================================================
// D · BLACK FIGURE. Ink that is a body: a wedge for a coat, limbs that thin out to nothing, a head the size of a coin.
// =====================================================================================================
export const black = {
  id: 'black', letter: 'D', name: 'Black figure',
  paper: '#ece9de', ink: '#151411', brush: 3.6, dry: 0, drift: 1.8, driftW: 70, tremor: .5, tremorW: 6, rough: 1.5, tooth: .03, cloud: .014,
  prop: { ...PROP, head: .8, headW: .62, neck: .2, tl: 1.35, tu: 1.4, ua: 1.75, fa: 1.65, ha: .4, th: 2.45, sh: 2.4, ft: .7 },
  pf: { tf: [[0, .22], [.3, .3], [.8, .5], [.94, .46], [1, .16]], tb: [[0, .28], [.3, .34], [.8, .56], [.94, .5], [1, .16]], seat: .22, spine: .25, seatCap: 1, arm: [[0, .17], [.5, .11], [1, .055]], leg: [[0, .25], [.5, .15], [1, .075]], bend: .1 },
  // a thin line of the same ink: it shakes, and it pools at both ends
  ln(s, P, o = {}) { s.brush(P, { sd: o.sd, w: o.w ?? this.brush, prof: t => .82 + .5 * Math.exp(-t * t * 90) + .4 * Math.exp(-(1 - t) * (1 - t) * 120), dry: 0 }) },
  figure(s, po, who = 'he') { const st = this, J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1, f = J.f, front = ['lN', 'aN']
    for (const id of po.order ?? ORDER) { const p = B[id]; if (!p) continue
      if (id === 'T') { s.fill(p.poly, { sd: sd + 1 }); s.fill(tube([J.nb, J.hc], k * .075, k * .075, { capA: 0, capB: 0 }).poly, { sd: sd + 4, rough: .5 }) }
      else if (id === 'neck') continue
      else if (id === 'head') { s.erase(p, { grow: k * .035 }); s.fill(p, { sd: sd + 2, rough: .9 }); if (!po.dark) { const F = frame(J.hc, J.hd, k); s.erase(egg(F(-.05, .09 * f), J.hd, k * .27, k * .2)); s.dot(...F(.0, .14 * f), Math.max(1.6, k * .03), { sd: 4 }) } if (who === 'she') { const F = frame(J.hc, J.hd, k); s.fill(spline([F(.3, -.3 * f), F(.1, -.5 * f), F(-.5, -.52 * f), F(-1.0, -.4 * f), F(-.5, -.2 * f)], true, 5), { sd: 9, rough: 1.2 }) } }
      else { const S = id[1], arm = id[0] === 'a', e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S]; if (front.includes(id)) { s.erase(p.poly, { grow: k * .03 }); s.fill(circle(p.mid[0][0], p.mid[0][1], k * (arm ? .2 : .28), k * (arm ? .2 : .28), 14), { sd: 9, rough: 0 }) }
        s.fill(p.poly, { sd: sd + 3 + id.charCodeAt(1) })
        const ext = arm ? shape(po.hand?.[S] === 'point' ? [[0, -.05], [.5, -.05], [.92, -.03], [.5, .04], [.2, .1], [0, .06]] : [[0, -.05], [.3, -.09], [.5, -.02], [.36, .1], [0, .06]], e, a, k, f) : shape([[0, -.07], [.5, .0], [.86, .12], [.8, .17], [-.12, .15], [-.1, -.04]], e, a, k, f); s.fill(ext, { sd: sd + 7, rough: .8 }) } }
    return { J, B } },
  flower(s, { x, y, h = 120, r = 20, lean = 0, sd = 1, head = 0, stem = null, leaves = 1, petals = 5 }) {
    const S = stem ?? spline([[x, y], [x + lean * .15 + 2, y - h * .5], [x + lean, y - h]]), top = S[S.length - 1]; this.ln(s, S, { sd })
    if (leaves) leafPair(S, r * .8, leaves).forEach((P, i) => s.fill(P, { sd: sd + 2 + i, rough: .9 }))
    const bl = []; for (let i = 0; i <= 44; i++) { const a = head + i / 44 * 360; bl.push(polar(top, a, r * (.78 + .26 * Math.cos((a - head) * Math.PI / 180 * petals)))) } s.fill(bl, { sd, rough: 1.3 }); s.erase(circle(top[0], top[1], r * .16, r * .16, 10)); return top },
  word(s, text, x, y, size, o = {}) { return write(text, x, y, size, o).map((P, i) => s.brush(P, { sd: (o.sd ?? 1) + i, w: this.brush * (o.w ?? .85), prof: 'flat', dry: 0, drift: .9, tremor: .5 })) },
  dot(s, x, y, r = 4) { s.fill(circle(x, y, r * 1.5, r * 1.3, 12), { sd: 3, rough: 1 }) },
  // what he lies on: one thin line that does not reach the edges
  floor(s, x0, x1, y, sd = 1) { this.ln(s, [[x0, y], [lerp(x0, x1, .5), y + 3], [x1, y - 2]], { sd: sd + 3 }) },
}

// =====================================================================================================
// THE FILM. Three more hands: the pen of the beginning, a watercolour, an oil. The body stays; what it is made of changes.
// =====================================================================================================
export const pen = {
  id: 'pen', letter: 'B', name: 'Pen', paper: '#fbfaf5', ink: '#19181a', pen: 2.8, drift: 1.4, driftW: 150, tremor: .32, tremorW: 8, even: .1, blob: .14, tooth: .016, cloud: .008,
  prop: { ...PROP, headW: .76, neck: .32, tl: 1.25, tu: 1.3, ua: 1.5, fa: 1.4, ha: .7, th: 2.2, sh: 2.15, ft: .9 },
  pf: { ...ANAT, arm: [[0, .23], [.4, .19], [.5, .16], [.62, .18], [1, .11]], leg: [[[0, .38], [.38, .29], [.5, .22], [.6, .21], [1, .12]], [[0, .38], [.4, .27], [.5, .21], [.66, .27], [1, .12]]] },
  ln(s, P, o = {}) { s.pen(P, { sd: o.sd, w: o.w }) }, hide(s, poly, grow = 0) { s.erase(poly, { grow }) },
  figure(s, po, who) { return anatFigure(this, s, po, who) },
  head(s, p, J, po) { this.ln(s, closed(p), { sd: 12 }); const F = frame(J.hc, J.hd, J.k), g = po.gaze ?? [0, 0]; s.dot(...F(.05 + g[0], (.3 + g[1]) * J.f), Math.max(1.7 * s.u, .034 * J.k), { sd: 3 }) },
  handDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 40 }); if (po.hand?.[S] === 'point') this.ln(s, pointer(this, s, e, a, J.k, J.f, sd), { sd: sd + 42 }); else fingers(this, s, e, a, J.k, J.f, sd) },
  footDraw(s, ext, e, a, J, po, S, sd) { this.ln(s, ext, { sd: sd + 50 }) },
}
// every shape a body covers, for a wash that has to go round it
export const shapes = (st, po) => { const J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), out = [B.T.poly, B.head]; for (const id of ['aN', 'aF', 'lN', 'lF']) if (B[id]) { const S = id[1], arm = id[0] === 'a'; out.push(B[id].poly, shape(arm ? MITT : FOOT, arm ? J['wr' + S] : J['an' + S], arm ? J['hdir' + S] : J['fdir' + S], J.k, J.f)) } if (B.neck) out.push(B.neck.poly); return out }
export const water = {
  id: 'water', letter: 'F', name: 'Watercolour', ink: '#a8492a', flesh: '#f0a676', leg: '#93506c', shade: '#5c5a3c', green: '#66895a',
  prop: { ...PROP, head: .8, headW: .62, neck: .46, tl: 1.2, tu: 1.4, ua: 1.5, fa: 1.35, ha: .78, th: 1.95, sh: 1.85, ft: .9 },
  pf: { ...ANAT, tf: [[0, .4], [.16, .5], [.42, .52], [.7, .8], [.88, .76], [1, .34]], tb: [[0, .48], [.16, .58], [.4, .5], [.72, .78], [.9, .7], [1, .32]], neck: .27, arm: [[0, .38], [.4, .31], [.5, .25], [.62, .29], [1, .16]], leg: [[[0, .48], [.38, .38], [.5, .28], [.6, .27], [1, .16]], [[0, .48], [.4, .34], [.5, .27], [.66, .36], [1, .15]]] },
  figure(s, po, who) { const st = this, J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1, f = J.f, T = B.T, m = Math.round(T.l.length * .3), o = Math.round(T.r.length * .3), upper = [...T.l.slice(m), ...T.r.slice(o).reverse()]
    for (const id of po.order ?? ORDER) { const p = B[id]; if (!p) continue
      if (id === 'T') s.wash(upper, { c: st.flesh, a: .7, sd: sd + 1, edge: .3 })
      else if (id === 'neck') s.wash(p.poly, { c: st.flesh, a: .45, sd: sd + 2, edge: 0 })
      else if (id === 'head') s.wash(p, { c: st.flesh, a: .62, sd: sd + 3, edge: .3 })
      else { const S = id[1], arm = id[0] === 'a', e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S], ext = arm ? shape(po.hand?.[S] === 'point' ? FIST : MITT, e, a, k, f) : shape(FOOT, e, a, k, f); s.wash(p.poly, { c: arm ? st.flesh : st.leg, a: arm ? .6 : .56, sd: sd + 5 + id.charCodeAt(1), edge: .25 }); s.wash(ext, { c: arm ? st.flesh : st.leg, a: .55, sd: sd + 9, edge: .2 }) } }
    const L = (P, n) => s.wetline(P, { c: st.ink, w: 5.5, a: .82, sd: sd + n }), O = open(T)
    L(cut(O, 0, .36), 11); L(cut(O, .6, 1), 12); s.wetline(cut(O, .0, .3).map(p => [p[0] - f * k * .07, p[1] - k * .03]), { c: st.shade, w: 8, a: .4, sd: sd + 13 })
    for (const id of ['aF', 'lF', 'lN', 'aN']) { const p = B[id]; if (!p) continue; const [l, r] = sides(p, T.poly); L(l, 20 + id.charCodeAt(1)); L(r, 22 + id.charCodeAt(0)) }
    L(cut(closed(B.head), .45, 1.0), 31); const F = frame(J.hc, J.hd, k); for (const [u, v] of [[.06, .16], [.02, .38]]) s.dot(...F(u, v * f), k * .04, { c: '#3a2a22', sd: 5 }); s.wetline([F(-.12, .3 * f), F(-.17, .37 * f)], { c: st.ink, w: 4, a: .8, sd: sd + 33 })
    return { J, B } },
}
export const oil = {
  id: 'oil', letter: 'F', name: 'Oil', ink: '#1d1b18', under: '#f2a13a', skin: '#d896bd', headc: '#b8a0cd',
  prop: { ...PROP, headW: .76, neck: .3, tl: 1.3, tu: 1.35, ua: 1.5, fa: 1.3, ha: .7, th: 2.0, sh: 1.9, ft: .9 }, pf: ANAT,
  // paint over an orange ground: the ground shows in a fringe wherever the colour did not quite reach
  paint(s, poly, c, sd, { under = this.under, rough = 2.2, fringe = 4.4, grain = 1 } = {}) { if (under) s.fill(poly, { c: under, layer: 'cel', rough: fringe, sd: sd + 100 }); s.fill(poly, { c, layer: 'cel', rough, sd, streak: grain ? { n: 6, a: 20 + (sd * 37) % 140, w: 5, al: .1, c: '#ffffff' } : 0 }) },
  line(s, P, sd, w = 2.4) { goes(P, { per: 170, lap: .08, skip: .16, twice: 0, jog: 1, turn: 1, sd }, (Q, i) => s.pen(Q, { layer: 'cel', sd: sd + i, w, c: this.ink })) },
  figure(s, po, who) { const st = this, J = joints(po, po.prop ?? st.prop), B = parts(J, st.pf), k = J.k, sd = po.sd ?? 1, f = J.f, c = po.skin ?? st.skin
    for (const id of po.order ?? ORDER) { const p = B[id]; if (!p) continue
      if (id === 'T') { st.paint(s, p.poly, c, sd + 1); st.line(s, open(p), sd + 2) }
      else if (id === 'neck') st.paint(s, p.poly, c, sd + 3, { under: 0 })
      else if (id === 'head') { st.paint(s, p, po.headc ?? (po.skin ? c : st.headc), sd + 4); st.line(s, closed(p), sd + 5); const F = frame(J.hc, J.hd, k); s.dot(...F(.05, .3 * f), Math.max(2 * s.u, k * .035), { c: st.ink, layer: 'cel', sd: 3 }) }
      else { const S = id[1], arm = id[0] === 'a', e = arm ? J['wr' + S] : J['an' + S], a = arm ? J['hdir' + S] : J['fdir' + S], ext = arm ? shape(po.hand?.[S] === 'point' ? FIST : MITT, e, a, k, f) : shape(FOOT, e, a, k, f)
        st.paint(s, p.poly, c, sd + 6 + id.charCodeAt(1)); st.paint(s, ext, c, sd + 8, { under: 0 }); const [l, r] = sides(p, B.T.poly); st.line(s, l, sd + 10 + id.charCodeAt(1)); st.line(s, r, sd + 12 + id.charCodeAt(0)); st.line(s, ext, sd + 14) } }
    return { J, B } },
}
// ---- what each tool does when nothing is asked of it: its marks, side by side
const wave = (x0, y, w, a = 30, n = 3) => spline(Array.from({ length: n * 2 + 1 }, (_, i) => [x0 + w * i / (n * 2), y + (i === 0 || i === n * 2 ? 0 : i % 2 ? -a : a)]))
const blobP = (x, y, r, sd = 1) => { const P = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 360; P.push(polar([x, y], a, r * (1 + .22 * noise1(i * .7, sd)))) } return spline(P, true, 4) }
line.sample = function (s) { this.ln(s, wave(150, 250, 1620), { sd: 3 }); this.ln(s, closed(circle(430, 660, 190, 170, 40)), { sd: 5 }); this.ln(s, spline([[820, 840], [900, 480], [1100, 470], [1180, 840]]), { sd: 7 }); for (let i = 0; i < 3; i++) this.ln(s, [[1380 + i * 44, 520], [1372 + i * 44, 600]], { sd: 9 + i, drift: .3 }); s.dot(1420, 740, 9, { sd: 2 }); s.dot(1520, 746, 9, { sd: 4 }); this.ln(s, closed(circle(1470, 745, 130, 150, 30)), { sd: 12 }) }
toon.sample = function (s) { this.ln(s, wave(150, 250, 1620), { sd: 3 }); const b = blobP(430, 660, 180, 3); s.fill(b, { c: this.white, layer: 'cel', rough: 0 }); this.ln(s, closed(b), { sd: 5 }); const d = blobP(960, 660, 170, 7); s.fill(d, { layer: 'cel', rough: .8, sd: 3 }); const t = tube(spline([[1300, 840], [1380, 520], [1620, 560], [1700, 830]]), 44, 44, { capA: 1, capB: 1 }); s.fill(t.poly, { c: this.white, layer: 'cel', rough: 0 }); this.ln(s, closed(t.poly), { sd: 9 }) }
pencil.sample = function (s) { this.ln(s, wave(150, 250, 1620), { sd: 3 }); this.ln(s, closed(circle(430, 660, 190, 170, 40)), { sd: 5 }); this.black(s, blobP(960, 660, 170, 7), 9); s.pencil(spline([[1300, 840], [1380, 500], [1620, 540], [1700, 830]]), { sd: 11, p: .45 }); s.pencil(spline([[1330, 860], [1420, 600], [1600, 620], [1670, 850]]), { sd: 13, p: 1.25 }) }
boil.sample = function (s) { this.ln(s, wave(150, 250, 1620), { sd: 3 }); this.ln(s, closed(circle(430, 660, 190, 170, 40)), { sd: 5 }); this.scrib(s, blobP(960, 660, 170, 7), 9, -60, 10); this.ln(s, spline([[1300, 840], [1380, 500], [1620, 540], [1700, 830]]), { sd: 11 }); this.ln(s, spline([[1310, 846], [1392, 508], [1612, 548], [1690, 838]]), { sd: 13 }) }
brush.sample = function (s) { s.brush(wave(150, 230, 1620, 26), { sd: 3, w: 12, prof: 'belly', dry: .3 }); s.fill(blobP(430, 660, 180, 3), { sd: 5, rough: 2.4 }); for (const [i, pr] of ['tear', 'press', 'belly'].entries()) s.brush([[760 + i * 170, 480], [800 + i * 170, 850]], { sd: 7 + i, w: 34 - i * 9, prof: pr, dry: .5 + i * .2 }); s.brush([[1280, 700], [1780, 688]], { sd: 13, w: 40, prof: 'tear', dry: .95 }); this.ln(s, spline([[1300, 560], [1480, 440], [1700, 520]]), { sd: 15 }) }
marker.sample = function (s) { s.marker([[170, 260], [1100, 240]], { w: 96, sd: 3 }); s.marker([[420, 150], [520, 420]], { w: 96, sd: 5 }); s.marker([[1250, 180], [1700, 330]], { w: 60, sd: 7 }); this.ln(s, wave(150, 600, 760, 34, 2), { sd: 9 }); s.fill(blobP(1120, 700, 120, 3), { sd: 5, rough: 1.6 }); s.marker([[1380, 620], [1740, 640]], { w: 150, sd: 11 }); this.ln(s, closed(circle(1560, 640, 120, 130, 30)), { sd: 13 }); for (const x of [1520, 1600]) s.fill(circle(x, 610, 16, 11, 10), { sd: 2, rough: .6 }) }
black.sample = function (s) { this.ln(s, [[160, 250], [900, 262], [1760, 244]], { sd: 3 }); this.ln(s, [[300, 250], [286, 560]], { sd: 5 }); this.ln(s, [[1500, 248], [1512, 500]], { sd: 7 }); s.fill([[380, 560], [640, 520], [600, 900], [450, 900]], { sd: 5 }); const t = tube([[900, 520], [1010, 700], [960, 900]], [[0, 40], [1, 9]], [[0, 40], [1, 9]], { capA: 0, capB: 0 }); s.fill(t.poly, { sd: 7 }); s.fill(blobP(1420, 700, 130, 5), { sd: 9 }); s.erase(circle(1400, 700, 46, 34, 16)); s.dot(1404, 696, 6, { sd: 3 }) }
// how far a body's bones are from its skin, in heads: so that every hand can stand on the same floor
line.pad = .29; toon.pad = .24; pencil.pad = boil.pad = brush.pad = .15; marker.pad = .12; black.pad = .08
export const STYLES = { line, black, boil, marker, pencil, brush, toon }
export { goes, shape, MITT, FOOT, open, closed, ANAT }
export const LIST = [line, black, boil, marker, pencil, brush, toon]
