// Draws the pieces of the taste canvases of the film with the film's own tools. Bundled into one plain script per canvas.
import { Sheet } from './engine/tools.js'
import { STYLES } from './engine/styles.js'
import { draw, ALL } from './boards.js'
import * as film from './film.js'
const dpr = () => Math.min(2, window.devicePixelRatio || 1)
function paint(cv, style, id, f = 0) { const b = ALL.find(b => b.id === id), k = cv.clientWidth * dpr() / (b.W ?? 1920), sh = cv._sheet ?? (cv._sheet = new Sheet(cv)); draw(sh, STYLES[style], id, { k, f }); return sh }
const shoot = (cv, F) => { const sh = cv._sheet ?? (cv._sheet = new Sheet(cv)); film.render(sh, F, cv.clientWidth * dpr() / 1920); return sh }
window.Sketch = {
  // one picture of the film
  frame(F, cv) { const go = () => { if (cv.clientWidth) shoot(cv, F).free() }; go(); const ro = new ResizeObserver(go); ro.observe(cv); return () => ro.disconnect() },
  // a stretch of the film, on twos, with a rest before it starts again
  run(a, b, cv, { button, still = a, rest = 18 } = {}) { const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let f = a, on = !calm, t = 0, w = 0; const show = () => { if (cv.clientWidth) shoot(cv, calm ? still : Math.min(f, b)) }, tick = () => { if (w > 0) { w--; return } f += 2; if (f > b) { f = a; w = rest } show() }, go = () => { clearInterval(t); if (on) t = setInterval(tick, 1000 / 12) }; show(); go()
    if (button) { const lab = () => { button.textContent = on ? 'Pause' : 'Play'; button.setAttribute('aria-pressed', String(!on)) }; lab(); button.onclick = () => { on = !on; lab(); go() } } const ro = new ResizeObserver(show); ro.observe(cv); return () => { clearInterval(t); ro.disconnect() } },
  draw(id, cv, style) { const go = () => { if (cv.clientWidth) paint(cv, style, id).free() }; go(); const ro = new ResizeObserver(go); ro.observe(cv); return () => ro.disconnect() },
  // a loop: frames pictures at fps, then a rest of the same length. still: which picture to show to somebody who wants no motion
  play(id, cv, style, { fps = 12, frames = 12, rest = 12, still = 0, button } = {}) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let f = 0, on = !calm, t = 0
    const show = () => { if (cv.clientWidth) paint(cv, style, id, Math.min(f, frames - 1)) }, tick = () => { f = (f + 1) % (frames + rest); if (f < frames || f === 0) show() }
    if (calm) f = still; show(); const run = () => { clearInterval(t); if (on) t = setInterval(tick, 1000 / fps) }; run()
    if (button) { const lab = () => { button.textContent = on ? 'Pause' : 'Play'; button.setAttribute('aria-pressed', String(!on)) }; lab(); button.onclick = () => { on = !on; lab(); run() } }
    const ro = new ResizeObserver(show); ro.observe(cv); return () => { clearInterval(t); ro.disconnect() }
  },
}
