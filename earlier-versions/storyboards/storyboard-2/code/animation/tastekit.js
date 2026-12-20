// Draws the pieces of the taste canvases of the second storyboard with its own tools. Bundled into one plain script per canvas.
import { Sheet } from './engine/tools.js'
import { STYLES } from './engine/styles.js'
import { draw, ALL } from './boards.js'
const dpr = () => Math.min(2, window.devicePixelRatio || 1)
function paint(cv, style, id) { const b = ALL.find(b => b.id === id), k = cv.clientWidth * dpr() / (b.W ?? 1920), sh = cv._sheet ?? (cv._sheet = new Sheet(cv)); draw(sh, STYLES[style], id, { k }); return sh }
window.Sketch = { draw(id, cv, style) { const go = () => { if (cv.clientWidth) paint(cv, style, id).free() }; go(); const ro = new ResizeObserver(go); ro.observe(cv); return () => ro.disconnect() } }
