// Real instruments, played from code. Reads the sampler instruments that come with Logic and GarageBand on this Mac (their .exs files say
// which recording belongs to which key and loudness) and the recordings themselves (wav, aiff, caf), and puts single notes into a Bus
// at an exact time. Nothing of the library is copied anywhere: the recordings stay where they are, and only the finished music is written.
import { readFileSync, openSync, readSync, closeSync, existsSync, statSync } from 'node:fs'
import { SR } from './dsp.mjs'
export const LIB = '/Library/Application Support/Logic/', GB = '/Library/Application Support/GarageBand/Instrument Library/Sampler/'
// ---- an .exs file: chunks of 84 bytes of header and then their data. Zones (key, range, loudness range, which recording), groups, recordings
export function parseExs(path) { const b = readFileSync(path), Z = [], G = [], S = []; let i = 0
  const magic = b.toString('latin1', 16, 20), BE = magic === 'SOBT' || magic === 'SOBJ', JB = magic === 'JBOS' || magic === 'SOBJ', u32 = o => BE ? b.readUInt32BE(o) : b.readUInt32LE(o), i32 = o => BE ? b.readInt32BE(o) : b.readInt32LE(o)
  const str = (o, n) => { let e = o; while (e < o + n && b[e]) e++; return b.toString('latin1', o, e) }
  while (i + 84 <= b.length) { const sig = u32(i), size = JB ? u32(i + 4) & 0x7fff : u32(i + 4), t = (BE ? sig : sig >>> 24) & 15, name = str(i + 20, 64), d = i + 84
    if (t === 1) Z.push({ name, opts: b[d], key: b[d + 1], fine: b.readInt8(d + 2), pan: b.readInt8(d + 3), vol: b.readInt8(d + 4), klo: b[d + 6], khi: b[d + 7], vlo: b[d + 9], vhi: b[d + 10], s0: i32(d + 12), s1: i32(d + 16), l0: i32(d + 20), l1: i32(d + 24), loop: b[d + 33] & 1, coarse: size > 80 ? b.readInt8(d + 80) : 0, grp: size >= 96 ? i32(d + 88) : -1, smp: size >= 96 ? i32(d + 92) : -1 })
    else if (t === 2) G.push({ name, vol: b.readInt8(d), pan: b.readInt8(d + 1), vlo: b[d + 5], vhi: b[d + 6] || 127 })
    else if (t === 3) S.push({ name, start: i32(d), len: i32(d + 4), rate: i32(d + 8), bits: i32(d + 12), ch: i32(d + 16), path: str(d + 80, 256), file: size >= 592 ? str(d + 336, 256) || name : name })
    i += 84 + size }
  return { Z, G, S, BE } }
// ---- a recording. Only its header is read at first; region(a, b) reads frames a..b as floats (and keeps them), so that a single
// note out of a file that holds a whole piano costs a note's worth of reading. wav (16, 24 bit, float), aiff/aifc, caf (lpcm)
const FILES = new Map()
export function openAudio(file) { if (FILES.has(file)) return FILES.get(file); const fd = openSync(file, 'r'), size = statSync(file).size, h = Buffer.alloc(Math.min(size, 65536)); readSync(fd, h, 0, h.length, 0)
  let ch = 2, rate = 44100, bits = 16, be = false, flt = false, off = 0, bytes = 0; const tag = h.toString('latin1', 0, 4)
  if (tag === 'RIFF') { let p = 12; while (p + 8 <= h.length) { const id = h.toString('latin1', p, p + 4), n = h.readUInt32LE(p + 4); if (id === 'fmt ') { const f = h.readUInt16LE(p + 8); flt = f === 3; ch = h.readUInt16LE(p + 10); rate = h.readUInt32LE(p + 12); bits = h.readUInt16LE(p + 22) } else if (id === 'data') { off = p + 8; bytes = Math.min(n, size - off); break } p += 8 + n + (n & 1) } }
  else if (tag === 'FORM') { be = true; let p = 12; while (p + 8 <= h.length) { const id = h.toString('latin1', p, p + 4), n = h.readUInt32BE(p + 4); if (id === 'COMM') { ch = h.readUInt16BE(p + 8); bits = h.readUInt16BE(p + 14); const e = h.readUInt16BE(p + 16), m = h.readUInt32BE(p + 18); rate = Math.round(m * 2 ** ((e & 0x7fff) - 16383 - 31)); if (n > 18 && h.toString('latin1', p + 26, p + 30) === 'sowt') be = false } else if (id === 'SSND') { const o = h.readUInt32BE(p + 8); off = p + 16 + o; bytes = Math.min(n - 8 - o, size - off); break } p += 8 + n + (n & 1) } }
  else if (tag === 'caff') { let p = 8; while (p + 12 <= h.length) { const id = h.toString('latin1', p, p + 4), n = Number(h.readBigInt64BE(p + 4)); if (id === 'desc') { rate = Math.round(h.readDoubleBE(p + 12)); const fl = h.readUInt32BE(p + 24); flt = !!(fl & 1); be = !(fl & 2); ch = h.readUInt32BE(p + 36); bits = h.readUInt32BE(p + 40); if (h.toString('latin1', p + 20, p + 24) !== 'lpcm') throw new Error('caf is not pcm: ' + file) } else if (id === 'data') { off = p + 16; bytes = n < 0 ? size - off : Math.min(n - 4, size - off); break } p += 12 + n } }
  else { closeSync(fd); throw new Error('unknown audio file: ' + file) }
  if (!off) { closeSync(fd); throw new Error('no audio data found: ' + file) }
  const bps = bits / 8, fb = bps * ch, n = Math.floor(bytes / fb), parts = new Map()
  const region = (a = 0, z = n) => { a = Math.max(0, Math.floor(a)); z = Math.min(n, Math.ceil(z)); const key = a + ':' + z; if (parts.has(key)) return parts.get(key); const len = Math.max(0, z - a), b = Buffer.alloc(len * fb); readSync(fd, b, 0, b.length, off + a * fb); const L = new Float32Array(len), R = ch > 1 ? new Float32Array(len) : L
    const rd = bits === 16 ? (be ? o => b.readInt16BE(o) / 32768 : o => b.readInt16LE(o) / 32768) : bits === 24 ? (be ? o => b.readIntBE(o, 3) / 8388608 : o => b.readIntLE(o, 3) / 8388608) : bits === 32 && flt ? (be ? o => b.readFloatBE(o) : o => b.readFloatLE(o)) : bits === 32 ? (be ? o => b.readInt32BE(o) / 2147483648 : o => b.readInt32LE(o) / 2147483648) : null; if (!rd) throw new Error('bit depth ' + bits + ': ' + file)
    for (let i = 0, o = 0; i < len; i++, o += fb) { L[i] = rd(o); if (ch > 1) R[i] = rd(o + bps) } const r = { L, R, n: len, a }; parts.set(key, r); return r }
  const au = { rate, n, ch, region }; FILES.set(file, au); return au }
export const readAudio = file => { const au = openAudio(file), r = au.region(0, au.n); return { L: r.L, R: r.R, rate: au.rate, n: au.n, ch: au.ch } }
// ---- an instrument: every zone with its recording found. find(note, loudness 0..1) gives the zone to play
export function instrument(exs, { root = null } = {}) { const { Z, G, S } = parseExs(exs), zones = []
  for (const z of Z) { const s = S[z.smp]; if (!s) continue; let f = s.path + '/' + s.file; if (!existsSync(f)) { f = s.path + '/' + s.name; if (!existsSync(f)) continue }
    const g = G[z.grp] ?? { vol: 0, vlo: 0, vhi: 127, name: '' }, vr = (z.opts & 8) ? [z.vlo, z.vhi] : [g.vlo ?? 0, g.vhi ?? 127]
    zones.push({ file: f, key: z.key, cents: z.fine + 100 * z.coarse, klo: z.klo, khi: z.khi, vlo: vr[0], vhi: vr[1], s0: z.s0, s1: z.loop && z.l0 > z.s1 && z.l1 > z.l0 ? z.l1 : z.s1 > z.s0 ? z.s1 : s.len, l0: z.l0, l1: z.l1, loop: z.loop && !(z.l0 > z.s1) ? 1 : 0, gain: 10 ** ((z.vol + g.vol) / 20), group: g.name, oneshot: z.opts & 1, nopitch: z.opts & 2 }) }
  let rr = 0
  for (const z of zones) z.lead = null
  const find = (m, v = .8, group = null) => { const vel = Math.max(1, Math.min(127, Math.round(v * 127))); let c = zones.filter(z => m >= z.klo && m <= z.khi && (!group || z.group.includes(group))); if (!c.length) { let best = 1e9; for (const z of zones) { if (group && !z.group.includes(group)) continue; const d = m < z.klo ? z.klo - m : m > z.khi ? m - z.khi : 0; if (d < best) { best = d; c = [z] } else if (d === best) c.push(z) } }
    const cv = c.filter(z => vel >= z.vlo && vel <= z.vhi); const pool = cv.length ? cv : c; return pool[(rr++) % pool.length] }
  return { zones, find, groups: [...new Set(zones.map(z => z.group))], lo: Math.min(...zones.map(z => z.klo)), hi: Math.max(...zones.map(z => z.khi)) } }
// ---- one note into a bus. t: seconds; m: midi note (fractions allowed); d: how long it is held (null: let the recording ring out).
// v: how hard it is played (chooses the recording, and how loud); bend: (seconds into the note) => semitones, for slides
// how many frames into its recording a zone begins to sound: the first moment louder than 4% of the loudest in its first half second
export function leadOf(z) { if (z.lead != null) return z.lead; const au = openAudio(z.file), n = Math.min(Math.round(au.rate * .5), Math.min(z.s1, au.n) - z.s0), R = au.region(z.s0, z.s0 + n); let pk = 0; for (let i = 0; i < R.n; i++) pk = Math.max(pk, Math.abs(R.L[i]), Math.abs(R.R[i])); let at = 0; for (let i = 0; i < R.n; i++) if (Math.abs(R.L[i]) > pk * .04 || Math.abs(R.R[i]) > pk * .04) { at = i; break } return z.lead = at }
// ---- one note into a bus. t: seconds; m: midi note (fractions allowed); d: how long it is held (null: let the recording ring out).
// v: how hard it is played (chooses the recording, and how loud); bend: (seconds into the note) => semitones, for slides.
// tight (the default): the silence in front of the recording is skipped, so the note speaks at t and not some milliseconds after it
export function play(bus, ins, t, m, d = null, { v = .8, g = 1, pan = 0, a = .003, r = .09, group = null, bend = null, rev = null, send = 0, tune = 0, from = 0, width = 1, maxLen = 9, tight = true, env = null } = {}) {
  const z = ins.find(Math.round(m), v, group); if (!z) return 0; const au = openAudio(z.file), zEnd = Math.min(z.s1, au.n, z.s0 + Math.ceil((maxLen + 1) * au.rate * 4)), R = au.region(z.s0, zEnd), ratio0 = au.rate / SR * (z.nopitch ? 2 ** (tune / 12) : 2 ** ((m - z.key + tune) / 12 - z.cents / 1200)), end = R.n - 2
  const i0 = Math.round(t * SR), amp = g * z.gain * (.35 + .65 * v), pl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, pr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2, aN = Math.max(1, a * SR), rN = Math.max(1, r * SR), dN = d == null ? Infinity : d * SR, lim = Math.min(maxLen * SR, bus.n - i0), l0 = z.l0 - z.s0, l1 = Math.min(z.l1 - z.s0, end)
  let pos = from * au.rate + (tight ? Math.max(0, leadOf(z) - 64) : 0), n = 0
  for (let i = 0; i < lim; i++) { if (z.loop && l1 > l0 + 64 && pos >= l1) pos = l0 + (pos - l1); if (pos >= end) break
    const k = Math.floor(pos), f = pos - k; let e = i < aN ? i / aN : 1; if (i > dN) { const q = 1 - (i - dN) / rN; if (q <= 0) break; e *= q * q } if (env) e *= env(i / SR)
    const l = (R.L[k] + (R.L[k + 1] - R.L[k]) * f) * amp * e, rr2 = (R.R[k] + (R.R[k + 1] - R.R[k]) * f) * amp * e, mid = (l + rr2) * .5, sl = mid + (l - mid) * width, sr = mid + (rr2 - mid) * width, j = i0 + i
    if (j >= 0) { bus.l[j] += sl * pl; bus.r[j] += sr * pr; if (rev && send) { rev.l[j] += sl * pl * send; rev.r[j] += sr * pr * send } }
    pos += bend ? ratio0 * 2 ** (bend(i / SR) / 12) : ratio0; n = i }
  return n / SR }
// an instrument made of loose recordings: [[file, the note it sounds], …]
export function loose(list) { const zones = list.map(([file, key]) => { const au = openAudio(file); return { file, key, cents: 0, klo: key, khi: key, vlo: 0, vhi: 127, s0: 0, s1: au.n, l0: 0, l1: 0, loop: 0, gain: 1, group: '', nopitch: 0, lead: null } }).sort((a, b) => a.key - b.key)
  return { zones, find: m => zones.reduce((b, z) => Math.abs(z.key - m) < Math.abs(b.key - m) ? z : b, zones[0]), groups: [''], lo: 0, hi: 127 } }
// a recording that is not an instrument (an effect): its loudest point, where it begins, how long it is
export function oneShot(file) { const au = readAudio(file); let pk = 0, at = 0; for (let i = 0; i < au.n; i++) { const x = Math.abs(au.L[i]) + Math.abs(au.R[i]); if (x > pk) { pk = x; at = i } } let on = 0; for (let i = 0; i < au.n; i++) if (Math.abs(au.L[i]) + Math.abs(au.R[i]) > pk * .1) { on = i; break } return { au, peak: pk / 2, peakAt: at / au.rate, onset: on / au.rate, dur: au.n / au.rate } }
// play such a recording so that its onset (or, with at: 'peak', its loudest point) falls on t. rate: 1 is as recorded
export function shot(bus, file, t, { g = 1, pan = 0, rate = 1, at = 'onset', from = null, len = null, a = .002, r = .05, rev = null, send = 0, norm = .5 } = {}) { const o = oneShot(file), au = o.au, ref = at === 'peak' ? o.peakAt : at === 'start' ? 0 : o.onset, start = from ?? Math.max(0, ref - .004), i0 = Math.round((t - (ref - start) / rate) * SR), step = au.rate / SR * rate, amp = g * norm / Math.max(1e-4, o.peak), pl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, pr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2
  const N = Math.min(bus.n - i0, Math.floor(((len ?? (o.dur - start)) * au.rate) / step)), aN = Math.max(1, a * SR), rN = Math.max(1, r * SR); let pos = start * au.rate
  for (let i = 0; i < N; i++) { const k = Math.floor(pos); if (k >= au.n - 1) break; const f = pos - k, e = Math.min(1, i / aN, (N - i) / rN), l = (au.L[k] + (au.L[k + 1] - au.L[k]) * f) * amp * e, rr2 = (au.R[k] + (au.R[k + 1] - au.R[k]) * f) * amp * e, j = i0 + i; if (j >= 0) { bus.l[j] += l * pl; bus.r[j] += rr2 * pr; if (rev && send) { rev.l[j] += l * pl * send; rev.r[j] += rr2 * pr * send } } pos += step } }
