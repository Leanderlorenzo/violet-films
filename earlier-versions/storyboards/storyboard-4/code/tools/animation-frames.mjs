// Takes every still the pages of the fourth storyboard need, once in each hand.  node tools/animation-frames.mjs [board,board…] [style]
import { mkdirSync, writeFileSync } from 'node:fs'
import { serve } from './serve.mjs'
import { chrome } from './chrome.mjs'
const pick = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, only = process.argv[3], srv = await serve(0), c = await chrome(); let n = 0
const save = (f, d) => { writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); n++ }
try { await c.open(`http://127.0.0.1:${srv.address().port}/animation/stand.html`); const inf = await c.ev('info()')
  for (const st of inf.styles) { if (only && st.id !== only) continue; const dir = `storyboard/pictures/${st.id}`; mkdirSync(dir, { recursive: true })
    for (const b of inf.boards) { if (pick && !pick.includes(b.id)) continue; save(`${dir}/${b.id}.jpg`, await c.ev(`still(${JSON.stringify(st.id)}, ${JSON.stringify(b.id)}, 1, 'image/jpeg', .88)`)) } }
  console.log(n, 'stills') } catch (e) { console.error(String(e.message ?? e).slice(0, 2000)); process.exitCode = 1 }
if (c.logs.length) console.log(c.logs.join('\n').slice(0, 1500)); c.close(); srv.close(); setTimeout(() => process.exit(), 300)
