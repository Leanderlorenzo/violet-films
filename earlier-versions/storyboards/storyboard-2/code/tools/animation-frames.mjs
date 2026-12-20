// Takes every still the pages of the second storyboard need, in both hands.  node tools/animation-frames.mjs [style,style…] [board,board…]
import { mkdirSync, writeFileSync } from 'node:fs'
import { serve } from './serve.mjs'
import { chrome } from './chrome.mjs'
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, pick = process.argv[3]?.split(','), srv = await serve(0), c = await chrome(); let n = 0
try { await c.open(`http://127.0.0.1:${srv.address().port}/animation/stand.html`); const inf = await c.ev('info()')
  for (const st of inf.styles) { if (only && !only.includes(st.id)) continue; const dir = `storyboard/pictures/${st.id}`; mkdirSync(dir, { recursive: true })
    for (const b of inf.boards) { if (pick && !pick.includes(b.id)) continue; const d = await c.ev(`still(${JSON.stringify(st.id)}, ${JSON.stringify(b.id)}, 1, 'image/jpeg', .9)`); writeFileSync(`${dir}/${b.id}.jpg`, Buffer.from(d.split(',')[1], 'base64')); n++ }
    if (!pick) { const d = await c.ev(`still(${JSON.stringify(st.id)}, 'push', 2, 'image/jpeg', .92)`); writeFileSync(`${dir}/push-4k.jpg`, Buffer.from(d.split(',')[1], 'base64')); n++ } }
  console.log(n, 'stills') } catch (e) { console.error(String(e.message ?? e).slice(0, 2000)); process.exitCode = 1 }
if (c.logs.length) console.log(c.logs.join('\n').slice(0, 1500)); c.close(); srv.close(); setTimeout(() => process.exit(), 300)
