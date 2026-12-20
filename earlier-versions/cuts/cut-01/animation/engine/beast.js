// A four-legged animal from the side: the cow a child draws, and the horse it grows into.
// k is how long a cow's leg is. Local space: u forward, v down; the feet stand on v = 0.
import { TAU, RAD, clamp, lerp, mix2, spline, circle, rng, hash2, noise1, polar, cut } from './k.js'
import { tube } from './rig.js'

// m: 0 a cow, 1 a horse. neck: degrees from forward (minus is up, plus is down). phase: where in its step, 0…1
// gait: 'walk' or 'run'. rear: how far it sits back on its haunches (degrees), for stopping
export function beast({ x, y, k, dir = 1, m = 0, neck = -28, nod = 34, phase = 0, gait = 'walk', swing = 20, rear = 0, tail = 0 }) {
  const L = lerp, leg = L(1, 1.3, m), R = L(.37, .3, m), back = -leg - R * .92, hipY = back + R * .55
  const piv = [-.66, 0], ca = Math.cos(-rear * RAD), sa = Math.sin(-rear * RAD)
  const W = (u, v) => { const a = u - piv[0], b = v - piv[1], uu = piv[0] + a * ca - b * sa, vv = piv[1] + a * sa + b * ca; return [x + dir * uu * k, y + vv * k] }
  const ray = (p, a, d) => [p[0] + Math.cos(a * RAD) * d, p[1] + Math.sin(a * RAD) * d]
  const tb = (P, r0, r1, o) => tube(spline(P.map(p => W(p[0], p[1])), false, 8), [[0, r0 * k], [1, r1 * k]], [[0, r0 * k], [1, r1 * k]], o)
  const P = {}
  // trunk
  const trunkMid = [[-.84, back + .03], [0, back + L(.02, .05, m)], [.8, back - L(0, .1, m)]]
  P.trunk = tube(spline(trunkMid.map(p => W(p[0], p[1])), false, 8), [[0, R * .9 * k], [.5, R * k], [1, R * .92 * k]], [[0, R * .9 * k], [.5, R * 1.04 * k], [1, R * .9 * k]], { capA: 1, capB: 1 }).poly
  // neck and head
  const S0 = [.8, back - L(.04, .14, m)], nl = L(.52, .98, m), Hb = ray(S0, neck, nl), hl = L(.5, .64, m), mz = ray(Hb, neck + nod, hl)
  P.neck = tb([[S0[0] - .1, S0[1] + .1], S0, Hb], L(.3, .26, m), L(.2, .15, m), { capA: 0, capB: 1 }).poly
  P.head = tb([ray(Hb, neck + nod, -.08), Hb, mz], L(.19, .17, m), L(.13, .1, m), { capA: 1, capB: 1 }).poly
  const earAt = ray(Hb, neck + nod - 100, .12); P.ear = [earAt, ray(earAt, neck + nod - 150, .2), ray(earAt, neck + nod - 100, .26), ray(earAt, neck + nod - 60, .12)].map(p => W(p[0], p[1]))
  // legs: [near hind, near front, far hind, far front]
  const off = gait === 'run' ? [0, .5, .09, .59] : [0, .5, .5, 0], hip = [[-.66, hipY], [.6, hipY], [-.56, hipY], [.7, hipY]], ids = ['nh', 'nf', 'fh', 'ff'], feet = {}
  for (let i = 0; i < 4; i++) { const ph = TAU * (phase + off[i]), a1 = 90 - swing * Math.sin(ph) * (gait === 'run' ? 1.7 : 1), lift = swing ? Math.max(0, Math.cos(ph)) : 0, a2 = a1 + (gait === 'run' ? 78 : 50) * lift * (i % 2 ? .8 : 1), u1 = .52 * leg, u2 = .5 * leg
    const kn = ray(hip[i], a1, u1), ft = ray(kn, a2, u2); feet[ids[i]] = W(ft[0], ft[1])
    P[ids[i]] = tube([W(hip[i][0], hip[i][1] - .12), W(hip[i][0], hip[i][1]), W(kn[0], kn[1]), W(ft[0], ft[1])], [[0, L(.14, .12, m) * k], [.5, .085 * k], [1, L(.085, .07, m) * k]], [[0, L(.14, .12, m) * k], [.5, .085 * k], [1, L(.085, .07, m) * k]], { capA: 0, capB: .6 }).poly
    P[ids[i] + 'hoof'] = [W(...ray(ft, a2, -.14)), W(...ray(ray(ft, a2, -.14), a2 + 90, .09)), W(...ray(ray(ft, a2, -.14), a2 - 90, .09))] }
  // tail: a cord with a tuft, or a fall of hair
  const t0 = [-.92, back - R * .35], sway = tail * .2
  P.tail = m < .5 ? tb([t0, [-1.16 - sway, back + .1], [-1.2 - sway * 2, back + .56]], .035, .03, { capA: 0, capB: 1 }).poly : tb([t0, [-1.12 - sway, back + .02], [-1.2 - sway * 2, back + .42], [-1.14 - sway * 2.4, back + .78]], .045, .1, { capA: 0, capB: 1 }).poly
  P.tuft = m < .5 ? circle(...W(-1.2 - sway * 2, back + .66), .09 * k, .13 * k, 12) : null
  const eye = W(...ray(Hb, neck + nod + 14, hl * .32)), seat = W(-.06, back - R * .98), wither = W(S0[0] - .12, S0[1] - L(.2, .2, m))
  return { P, eye, seat, wither, muzzle: W(mz[0], mz[1]), feet, k, m, dir, x, y, back: back * k, R: R * k, W }
}
export const ORDER = ['fh', 'ff', 'tail', 'tuft', 'trunk', 'neck', 'head', 'ear', 'nh', 'nf']
const closed = P => [...P, P[0]]
// pen: the outline of every part, the nearer part hiding the farther; black spots; a line where each hoof begins
export function penBeast(s, B, { sd = 1, upto = 99, spots = 1 } = {}) {
  let n = 0; for (const id of ORDER) { const p = B.P[id]; if (!p) continue; if (n++ >= upto) break; s.erase(p); s.pen(closed(p), { sd: sd + n })
    if (id === 'trunk' && spots && B.m < .6) s.clip(p, () => { const r = rng(sd + 5); for (let i = 0; i < 5; i++) { const c = B.W(lerp(-.7, .7, (i + .5) / 5 + r.s() * .06), B.back / B.k + r.s() * .22), q = []; for (let j = 0; j < 18; j++) q.push(polar(c, j * 20, B.k * (.1 + .07 * hash2(i, j + sd)) * (1 - B.m))); s.fill(spline(q, true, 3), { sd: sd + i, rough: .6 }) } })
    if (/^[nf][hf]$/.test(id)) { const h = B.P[id + 'hoof']; s.pen([h[1], h[2]], { sd: sd + n + 30, drift: .3 }) } }
  if (n > 6) { s.dot(B.eye[0], B.eye[1], Math.max(1.8 * s.u, B.k * .035), { sd: 3 }) }
}
// one colour over an orange ground, and a thin dark line that does not go all the way round
export function oilBeast(s, B, oil, c, { sd = 1, line = 1 } = {}) { let n = 0; for (const id of ORDER) { const p = B.P[id]; if (!p) continue; n++; oil.paint(s, p, c, sd + n * 3, { under: id === 'ear' || id === 'tuft' ? 0 : oil.under }); if (line && (id === 'trunk' || id === 'neck' || id === 'head' || id === 'nh' || id === 'nf')) oil.line(s, closed(p), sd + n * 7 + 1, 2.2) } s.dot(B.eye[0], B.eye[1], Math.max(2 * s.u, B.k * .035), { c: oil.ink, layer: 'cel', sd: 3 }) }
export function blackBeast(s, B, { sd = 1 } = {}) { let n = 0; for (const id of ORDER) { const p = B.P[id]; if (!p) continue; n++; if (id === 'nh' || id === 'nf' || id === 'neck') s.erase(p, { grow: B.k * .025 }); s.fill(p, { sd: sd + n, rough: 1.2 }) } s.erase(circle(B.eye[0], B.eye[1], B.k * .04, B.k * .03, 10)) }
export function waterBeast(s, B, water, c, { sd = 1 } = {}) { let n = 0; for (const id of ORDER) { const p = B.P[id]; if (!p) continue; n++; s.wash(p, { c, a: .62, sd: sd + n, edge: .3 }) } for (const id of ['trunk', 'neck', 'head', 'nh', 'nf', 'tail']) if (B.P[id]) s.wetline(cut(closed(B.P[id]), .04, .96), { c: water.ink, w: 5, a: .8, sd: sd + id.length * 3 + id.charCodeAt(0) }); s.dot(B.eye[0], B.eye[1], B.k * .04, { c: '#3a2a22', sd: 3 }) }
export const beastShapes = B => ORDER.map(id => B.P[id]).filter(Boolean)
