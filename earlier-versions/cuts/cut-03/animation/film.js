// the film, the film, third cut. Storyboard 5 in colour, cut and animated again after the notes on the second cut:
// fewer cuts and none that the eye cannot follow, a body that runs, things that are drawn by the line, and sound.
// Every picture is drawn for its own number (on ones); only the wobble of the line changes every second picture.
// The film runs on a beat: 12 pictures, two beats a second. Cuts and hits lie on it; the score is written to the same count.
import { clamp } from './engine/k.js'
import { FPS } from './engine/anim.js'
import { st, CUES } from './kit.js'
import { addTest } from './test.js'
export { FPS }
const S = [], shot = (id, frames, draw, o = {}) => S.push({ id, frames, draw, ...o })
const only = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('test') : null
if (only) addTest({ shot })
else { const { addAct1 } = await import('./act1.js'), { addAct2 } = await import('./act2.js'), { addAct3 } = await import('./act3.js'), { addAct4 } = await import('./act4.js'); addAct1({ shot }); addAct2({ shot }); addAct3({ shot }); addAct4({ shot }) }
export const SHOTS = S; let t = 0; for (const q of S) { q.at = t; t += q.frames }
export const TOTAL = t
export function shotOf(F) { let q = S[0]; for (const x of S) if (F >= x.at) q = x; return q }
export const keyOf = F => String(clamp(Math.round(F), 0, TOTAL - 1))
export function render(s, F, k = 1) { F = clamp(Math.round(F), 0, TOTAL - 1); const q = shotOf(F), f = F - q.at; s.boil = F >> 1; s.begin(st, { k, cam: q.cam ? q.cam(f) : null, sd: 1 }); q.draw(s, st, f); s.end(); return q.id }
// what can be heard, in pictures from the start of the film
export const cues = () => { const at = Object.fromEntries(S.map(q => [q.id, q.at])); return CUES.filter(c => c.shot in at).map(c => ({ ...c, F: at[c.shot] + c.f })).sort((a, b) => a.F - b.F) }
