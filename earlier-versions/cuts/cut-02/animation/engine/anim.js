// Time. 24 pictures a second; most of the film is drawn on twos, the fast parts on ones.
// The curves are the film's own set and nothing else is used: two strong ones for arriving and for moving (cubic-bezier, as on the web),
// and the standard expo, back, elastic and bounce for what a body does: anticipation, overshoot, settling.
import { clamp, lerp, TAU } from './k.js'
export const FPS = 24
const bez = (x1, y1, x2, y2) => { const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by; return t => { t = clamp(t); let u = t; for (let i = 0; i < 8; i++) { const x = ((ax * u + bx) * u + cx) * u - t, d = (3 * ax * u + 2 * bx) * u + cx; if (Math.abs(x) < 1e-5 || !d) break; u -= x / d } return ((ay * u + by) * u + cy) * u } }
const c1 = 1.70158, c2 = c1 * 1.525, c3 = c1 + 1
export const E = {
  lin: t => clamp(t), hold: t => t >= 1 ? 1 : 0,
  out: bez(.23, 1, .32, 1),                                                     // arrives fast and takes its time to stop
  io: bez(.77, 0, .175, 1),                                                     // moves across: slow, very fast, slow
  in: bez(.7, 0, .84, 0),                                                       // falls: nothing, nothing, gone
  outX: bez(.16, 1, .3, 1),                                                     // shot out of something
  back: t => { t = clamp(t); return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2 },      // goes too far and comes back
  ant: t => { t = clamp(t); return c3 * t * t * t - c1 * t * t },                     // goes the wrong way first
  iob: t => { t = clamp(t); return t < .5 ? ((2 * t) ** 2 * ((c2 + 1) * 2 * t - c2)) / 2 : ((2 * t - 2) ** 2 * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2 },
  el: t => { t = clamp(t); return t === 0 ? 0 : t === 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1 },
  bo: t => { t = clamp(t); const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375 },
}
export const mixV = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => mixV(v, b[i] ?? v, t))
// kf(f, [[frame, value, ease], …]): the value at f. The ease belongs to the way into its key. Numbers or lists of numbers
export function kf(f, keys) { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, v1, e = 'io'] = keys[i], [t0, v0] = keys[i - 1]; if (f <= t1) return mixV(v0, v1, E[e]((f - t0) / ((t1 - t0) || 1))) } return keys[keys.length - 1][1] }
export const twos = f => Math.floor(f / 2) * 2
// what is left of a knock: it swings, less each time. f in pictures, hz in swings a second
export const wob = (f, hz = 3, damp = 5) => f < 0 ? 0 : Math.exp(-damp * f / FPS) * Math.sin(TAU * hz * f / FPS)
// from 0 to 1, past it and back, less each time
export const spring = (f, hz = 3, damp = 6) => f <= 0 ? 0 : 1 - Math.exp(-damp * f / FPS) * Math.cos(TAU * hz * f / FPS)
export const prog = (f, a, b, e = 'io') => E[e](clamp((f - a) / ((b - a) || 1)))
// poses: every bone has an angle, and between two poses each angle goes the short way round
const mixA = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t
export function mixPose(a, b, t) { if (t <= 0) return a; if (t >= 1) return b; const o = { ...(t < .5 ? a : b) }; o.sp = a.sp.map((v, i) => mixA(v, b.sp[i], t)); o.nk = mixA(a.nk, b.nk, t); o.hd = mixA(a.hd, b.hd, t)
  for (const s of ['aN', 'aF', 'lN', 'lF']) if (a[s] && b[s]) o[s] = a[s].map((v, i) => mixA(v, b[s][i] ?? v, t)); if (a.gaze || b.gaze) o.gaze = mixV(a.gaze ?? [0, 0], b.gaze ?? [0, 0], t)
  if (a.len || b.len) { const L = {}; for (const k of new Set([...Object.keys(a.len ?? {}), ...Object.keys(b.len ?? {})])) { const x = a.len?.[k], y = b.len?.[k]; if (x != null && y != null) L[k] = lerp(x, y, t); else L[k] = x ?? y } o.len = L } return o }
// a pose that changes: [[frame, pose, ease], …]. A key may overshoot its ease: back, el and ant are meant to
export function act(f, keys) { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, p1, e = 'io'] = keys[i], [t0, p0] = keys[i - 1]; if (f <= t1) { const u = E[e]((f - t0) / ((t1 - t0) || 1)); return u <= 0 || u >= 1 ? mixOver(p0, p1, u) : mixPose(p0, p1, u) } } return keys[keys.length - 1][1] }
function mixOver(a, b, t) { if (t === 0) return a; if (t === 1) return b; const o = { ...(t < .5 ? a : b) }; o.sp = a.sp.map((v, i) => mixA(v, b.sp[i], t)); o.nk = mixA(a.nk, b.nk, t); o.hd = mixA(a.hd, b.hd, t); for (const s of ['aN', 'aF', 'lN', 'lF']) if (a[s] && b[s]) o[s] = a[s].map((v, i) => mixA(v, b[s][i] ?? v, t)); return o }
