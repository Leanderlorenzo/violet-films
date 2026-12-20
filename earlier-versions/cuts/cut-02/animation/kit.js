// What every shot of the film uses: poses put on floors, lines as far as they are drawn, the violet as far as it has come.
import { POSE, mirror } from './engine/poses.js'
import { lerp, clamp, hash2, spline, polar, cut, len, circle } from './engine/k.js'
import { joints } from './engine/rig.js'
import { expr } from './engine/styles.js'
import { phone, ticks } from './engine/props.js'
import { write } from './engine/script.js'
import { E, kf, prog, act } from './engine/anim.js'
import { sq } from './boards.js'
export const st = expr
export const P = (name, more = {}) => ({ ...POSE[name], ...more })
const LOW = ['toeN', 'toeF', 'anN', 'anF', 'haN', 'haF', 'knN', 'knF', 'elN', 'elF', 'pel', 'chest', 'hc']
// a pose put on a floor: the lowest bone of this body comes to lie on it
export const put = (po, at, more = {}) => { const p = { ...po, ...more, x: at.x ?? 0, y: at.y ?? 0, k: at.k, sd: at.sd ?? 1 }; if (at.floor != null) { const J = joints({ ...p, x: 0, y: 0 }, p.prop ?? st.prop); let m = -1e9; for (const j of LOW) if (J[j]) m = Math.max(m, J[j][1]); p.y = at.floor - m - (st.pad ?? .15) * p.k } return p }
// a pose hung up by its head: the head is where it is told to be, whatever the rest does
export const pin = (po, hc, k, sd = 1, more = {}) => { const p = { ...po, ...more, x: 0, y: 0, k, sd }, J = joints(p, p.prop ?? st.prop); p.x = hc[0] - J.hc[0]; p.y = hc[1] - J.hc[1]; return p }
export const fig = (s, po) => st.figure(s, po)
export const ln = (s, Q, o) => st.ln(s, Q, o)
export const part = (Q, u) => u >= 1 ? Q : u <= .001 ? Q.slice(0, 2) : cut(Q, 0, u)                 // a line as far as it has been drawn
export const mixP = (a, b, t) => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)])
// stretched (above 1) or squashed: the trunk that much longer, and whatever else is named, on its way from what it is to what is given
export const morph = (u, s1, more = {}) => { const t = sq(st, lerp(1, s1, u)), L = { ...t.len }; for (const k in more) L[k] = lerp(st.prop[k] ?? 1, more[k], u); return { len: L, pf: t.pf } }
export const shakeCam = (f, f0, amp = 12, z = 1) => { const a = f >= f0 ? amp * Math.exp(-(f - f0) / 4) : 0; return { x: 960 + a * Math.sin(f * 2.9 + 1), y: 540 + a * Math.cos(f * 3.7), z } }
export const speed = (s, x, y, n, l, o = {}) => { for (let i = 0; i < n; i++) ln(s, [[x + (o.dx ?? 0) * i, y + (o.dy ?? 26) * i], [x + (o.dx ?? 0) * i + l * (o.ux ?? 1) * (.7 + .5 * hash2(i, o.sd ?? 3)), y + (o.dy ?? 26) * i + l * (o.uy ?? 0)]], { sd: 60 + i + (o.sd ?? 0), drift: .3, once: 1 }) }
// ---- the violet
export const vstem = (x, y, h, r, lean = 0, nod = 1) => [[x, y], [x + lean * .12 + 3, y - h * .5], [x + lean * .8, y - h * .94], [x + lean + nod * r * .55, y - h - r * .12], [x + lean + nod * r * 1.05, y - h + r * .3]]
// as far as it has come: u how much of the stem, o how open the head
export const violet = (s, { C, u = 1, o = 1, r = 36, leafAt = [.14], sd = 4, ...more }) => { if (u <= .001) return null; const S2 = part(spline(C, false, 10), u), L = leafAt.filter(a => a < u * .94); if (o <= .02) { st.thread(s, S2, { sd }); return S2[S2.length - 1] } return st.violet(s, { stem: S2, r: r * o, sd, leaves: L.length, leafAt: L.map(a => a / u), ...more }) }
// a word as far as it has been written
export const word = (s, text, x, y, size, u = 1, o = {}) => { const W = write(text, x, y, size, o), T = W.reduce((a, Q) => a + len(Q), 0); let d = u * T; W.forEach((Q, i) => { const l = len(Q); if (d > 0) ln(s, part(Q, d / l), { sd: (o.sd ?? 1) + i, drift: .5 }); d -= l }) }

// ---- bonk: the same two pictures twice in the film, once for each of them
export const SQH = { sp: [38, 33], nk: 14, hd: 0, aN: [9, 3, 0], aF: [17, 5, 0], lN: [-151, -147, -150], lF: [-137, -143, -138], face: 1, order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }
export function bonk(s, f, { hc, k = 100, flip = 0, sd = 9, lead = 3 }) { const M = p => flip ? mirror(p) : p, fx = flip ? -1 : 1
  if (f < lead) { const po = pin(M(P('lookup', { gaze: [.14, -.05], hd: -120, eyeR: 1.35, mouth: 'o' })), [hc[0] - fx * k * .5, hc[1] - k * .85], k, sd), r = fig(s, po), h = r.J.hc, y = lerp(h[1] - k * 5, h[1] - k * 1.7, f / lead)
    phone(s, st, { x: h[0] + fx * 6, y, a: -90 + fx * 4, h: k * 2.0, w: k * .44, sd: 5, screen: 0 }); for (let i = 0; i < 4; i++) ln(s, [[h[0] - 60 + i * 40, y - k * 1.3], [h[0] - 62 + i * 40, y - k * 3.4]], { sd: 20 + i, drift: .2, once: 1 }); return }
  const g = f - lead, up = { ...SQH, sp: [70, 62], nk: 30, lN: [-118, -112, -114], lF: [-104, -108, -104], aN: [2, -2, 0], aF: [10, 2, 0] }, over = { ...SQH, sp: [22, 14], nk: 6, lN: [-164, -158, -160], lF: [-152, -156, -150] }, flat = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
  const a = act(g, [[0, SQH], [3, SQH], [8, up, 'outX'], [11, up], [19, flat, 'in'], [22, over, 'out'], [26, flat, 'in'], [40, flat]]), u = kf(g, [[0, 1], [3, 1], [8, .3, 'out'], [22, 0, 'io']])
  const po = pin(M({ ...a, ...morph(u, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: g < 15 ? 'none' : undefined, blink: g >= 15 && g < 19 ? 1 : 0 }), hc, k, sd), r = fig(s, po), h = r.J.hc
  // the phone: bent over his head, then off it, round once, and down beside him
  const t = prog(g, 3, 21, 'lin'), px = h[0] + fx * (4 + 330 * t), py = g < 3 ? h[1] - k * .47 : Math.min(hc[1] + k * .22, h[1] - k * .47 - k * 3.2 * t * (1 - t) * 1.6 + (hc[1] + k * .22 - (h[1] - k * .47)) * E.in(t))
  phone(s, st, { x: px, y: py, a: fx * (-4 - 364 * E.out(t)) + (flip ? 180 : 0), h: k * 1.6, w: k * .52, bend: g < 3 ? .075 * fx : 0, sd: 5, screen: 0 })
  if (g < 5) ticks(s, st, [h[0] + fx * 8, h[1] - k * .6], k * .62, k * (1.02 + g * .1), 7, { a0: -160, a1: -20, sd: 31 })
  // the eyes: out on their own, and back in
  if (g < 15) for (const [i, [du, dv]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const q = g / 15, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + fx * du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - fx * k * .2, e[1] + k * .16], [e[0] - fx * k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) } }
