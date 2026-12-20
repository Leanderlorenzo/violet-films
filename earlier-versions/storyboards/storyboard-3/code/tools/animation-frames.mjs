// Takes every still the page of the third storyboard needs.  node tools/animation-frames.mjs [board,board…]
import { mkdirSync, writeFileSync } from 'node:fs'
import { serve } from './serve.mjs'
import { chrome } from './chrome.mjs'
const pick = process.argv[2]?.split(','), srv = await serve(0), c = await chrome(); let n = 0
const save = (f, d) => { writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); n++ }
try { await c.open(`http://127.0.0.1:${srv.address().port}/animation/stand.html`); const inf = await c.ev('info()'), dir = 'storyboard/pictures'; mkdirSync(dir, { recursive: true })
  for (const b of inf.boards) { if (pick && !pick.includes(b.id)) continue; save(`${dir}/${b.id}.jpg`, await c.ev(`still('line', ${JSON.stringify(b.id)}, 1, 'image/jpeg', .9)`)) }
  if (!pick) { save(`${dir}/run-pan.jpg`, await c.ev(`still('line', 'run', 1, 'image/jpeg', .9, { bare: 1 })`)); save(`${dir}/orgy-4k.jpg`, await c.ev(`still('line', 'orgy', 2, 'image/jpeg', .92)`)) }
  console.log(n, 'stills') } catch (e) { console.error(String(e.message ?? e).slice(0, 2000)); process.exitCode = 1 }
if (c.logs.length) console.log(c.logs.join('\n').slice(0, 1500)); c.close(); srv.close(); setTimeout(() => process.exit(), 300)
