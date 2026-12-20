// the film, cut 10: a new soundtrack. New music and new noises, both laid on the picture frame by frame.
// The picture is cut 10 as it is (animation/, delivery/film.mp4); nothing of it is changed. Its own list of what happens in
// which frame (cues() in animation/film.js) is the spotting sheet; every hit in it was checked against the frames.
//
// The music is played by real instruments: the recordings that come with Logic on this Mac (grand piano, upright bass, clarinet, flute,
// french horn, tuba, trombones, trumpets, strings, guitar, a drum kit, sticks, claps, a shaker, a tambourine, a cowbell), read by
// sound/sampler.mjs. The noises are partly recorded (a cork, a string that breaks, a clock being wound, a bat, a tennis serve, a
// kettledrum: iMovie's own effects; and the kit's drums and sticks), partly made here (sound/dsp.mjs, sound/toys.mjs). No music model,
// no voice model. The recordings stay on the machine; only the finished mix is written.
//   node sound/score.mjs mix.wav [music.wav] [effects.wav]
//   SYNC=1 prints where the sound begins against the frame of every hit, CHECK=1 whether the file is sound, SHOW=1 the levels
import { writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import * as D from './dsp.mjs'
import * as Y from './toys.mjs'
import { instrument, play, shot, LIB } from './sampler.mjs'
import { SHOTS, TOTAL, FPS, cues } from '../animation/film.js'
import { E } from '../animation/engine/anim.js'          // the film's own curves: where something in the picture moves on one of them, so does its sound
const { SR, TAU, Bus, SVF, Osc, mtof, lerp, clamp, hump, rnd, nz } = D
const sec = TOTAL / FPS + 2.5, AT = Object.fromEntries(SHOTS.map(q => [q.id, q.at])), T = F => F / FPS, fr = n => n / FPS
const mus = new Bus(sec), fx = new Bus(sec), rv = new Bus(sec), rvM = new Bus(sec), hall = new Bus(sec), hallF = new Bus(sec); D.seed(1010)          // music and noises each have their own rooms, so that each can be written out alone
const span = (t, d, fn) => { const i0 = Math.round(t * SR), n = Math.ceil(d * SR); for (let i = 0; i < n; i++) { const j = i0 + i; if (j >= 0 && j < mus.n) fn(j, i / SR, i / n) } }

// ---------------------------------------------------------------------------------------------------- the players
const O = LIB + 'Sampler Instruments/', K = O + '03 Drums & Percussion/04 Drum Kit Designer/', W = O + '09 Orchestral/'
const ins = { piano: instrument(O + '01 Acoustic Pianos/Steinway Grand Piano 2.exs'), bass: instrument(O + '02 Bass/01 Acoustic Bass/Upright Jazz Bass.exs'), clS: instrument(W + '01 Woodwinds/Clarinet Solo Staccato.exs'), clL: instrument(W + '01 Woodwinds/Clarinet Solo Legato.exs'), flS: instrument(W + '01 Woodwinds/Flute Solo Staccato.exs'), flL: instrument(W + '01 Woodwinds/Flute Solo Legato.exs'),
  tuS: instrument(W + '02 Brass/Tuba Solo Staccato.exs'), tuL: instrument(W + '02 Brass/Tuba Solo Legato.exs'), tbS: instrument(W + '02 Brass/Trombones Staccato.exs'), tbL: instrument(W + '02 Brass/Trombones Legato.exs'), tpS: instrument(W + '02 Brass/Trumpets Staccato.exs'), hnS: instrument(W + '02 Brass/French Horn Solo Staccato.exs'), hnL: instrument(W + '02 Brass/French Horn Solo Legato.exs'),
  str: instrument(W + '09 Strings/String Ensemble.exs'), gtr: instrument(O + '08 Guitars/Acoustic Guitar.exs'), kit: instrument(K + 'Drum Kit Designer/Stereo/SoCal Kit.exs'), sticks: instrument(K + 'Drum Kit Designer Sticks/Stereo/AP v1 Sticks.exs'), claps: instrument(K + 'Drum Kit Designer Claps/Stereo/AP v1 Claps.exs'), shaker: instrument(K + 'Drum Kit Designer Shaker/Stereo/AP v1 Shaker.exs'), tamb: instrument(K + 'Drum Kit Designer Tambourine/Stereo/AP v1 Tambourine.exs'), cowbell: instrument(K + 'Drum Kit Designer Cowbell/Stereo/AP v1 Cowbell.exs'), }
// a player: which recordings, how loud they are made, how much earlier than the picture the note is started so that it is heard on it
// (a clarinet takes a hundredth of a second to speak, a tuba three), where it sits, how much room it gets
const player = (I, { g = 1, lead = 0, pan = 0, room = .2, far = .1, tune = 0, group = null, bus = mus, a = .003, r = .09 } = {}) => (F, m, durF = null, v = .7, o = {}) => { const t = T(F) - (o.lead ?? lead), b = o.bus ?? bus
  play(b, I, t, m + (o.tune ?? tune), durF == null ? null : durF / FPS, { v, g: g * (o.g ?? 1), pan: o.pan ?? pan, a: o.a ?? a, r: o.r ?? r, group, bend: o.bend ?? null, env: o.env ?? null, rev: b === fx ? rv : rvM, send: o.room ?? room, maxLen: o.maxLen ?? 9 }); if ((o.far ?? far) > 0) play(b === fx ? hallF : hall, I, t, m + (o.tune ?? tune), durF == null ? null : durF / FPS, { v, g: g * (o.g ?? 1) * (o.far ?? far), pan: o.pan ?? pan, a: o.a ?? a, r: o.r ?? r, group, bend: o.bend ?? null, env: o.env ?? null, maxLen: o.maxLen ?? 9 }) }
const pno = player(ins.piano, { g: .5, tune: -.13, room: .12, far: .12, r: .16 }), bas = player(ins.bass, { g: .36, tune: 12, group: 'Group', room: .05, far: .03, pan: -.05, r: .12 })          // this bass is laid out an octave above what it sounds: asked for d, it is given the key an octave up
const clar = player(ins.clS, { g: 1.05, lead: .008, pan: -.25, room: .22, far: .14 }), clarL = player(ins.clL, { g: .85, lead: .02, pan: -.25, room: .25, far: .2, a: .01, r: .12 })
const flu = player(ins.flS, { g: .8, lead: .008, pan: .2, room: .25, far: .18 }), fluL = player(ins.flL, { g: .6, lead: .02, pan: .2, room: .28, far: .22, a: .01, r: .12 })
const tuba = player(ins.tuS, { g: 1.15, lead: .022, pan: .1, room: .16, far: .1 }), tubaL = player(ins.tuL, { g: .9, lead: .02, pan: .1, room: .18, far: .12, a: .01, r: .14 })
const tbn = player(ins.tbS, { g: .82, lead: .02, pan: .3, room: .2, far: .14 }), tbnL = player(ins.tbL, { g: 1.1, lead: .02, pan: .3, room: .22, far: .18, a: .01, r: .14 }), tpt = player(ins.tpS, { g: .72, lead: .01, pan: -.3, room: .2, far: .14 })
const horn = player(ins.hnS, { g: .82, lead: .006, pan: .32, room: .25, far: .2 }), hornL = player(ins.hnL, { g: .95, lead: .02, pan: .32, room: .28, far: .24, a: .008, r: .14 })
const strg = player(ins.str, { g: 1.0, lead: .03, tune: .12, room: .2, far: .35, a: .03, r: .25 }), gtr = player(ins.gtr, { g: .6, room: .15, far: .1, pan: -.12 })
// the phone's bells: made here, so that their pitch is exact and they speak at once; a high piano note inside each
const bell = (F, m, durF = 30, v = .6, o = {}) => { const b = o.bus ?? mus; D.bell(b, T(F), m, { v: .12 * v, dur: Math.max(.6, durF / FPS + .5), ratio: 2.01, idx: .9, pan: o.pan ?? 0, rev: b === fx ? hallF : hall, send: .8 }); play(b, ins.piano, T(F), m - .13, 5 / FPS, { v: .5 * v + .2, g: .22, pan: o.pan ?? 0, r: .2, rev: b === fx ? rv : rvM, send: .2 }) }
const drum = (n, g) => player(ins.kit, { g, room: .14, far: .05 }), KIT = { kick: drum(36, 1.2), snare: drum(38, 2.0), rim: drum(37, 3.2), hat: drum(42, 3.4), hatO: drum(46, 2.6), tomL: drum(43, 1.7), tomM: drum(47, 1.6), tomH: drum(48, 1.6), crash: drum(49, 1.7), crash2: drum(57, 1.7), ride: drum(51, 2.2), bellc: drum(53, 2.4), choke: drum(28, 1.8) }, NOTE = { kick: 36, snare: 38, rim: 37, hat: 42, hatO: 46, tomL: 43, tomM: 47, tomH: 48, crash: 49, crash2: 57, ride: 51, bellc: 53, choke: 28 }
const hit = (name, F, v = .7, o = {}) => KIT[name](F, NOTE[name], null, v, o)
const stick = player(ins.sticks, { g: 3.4, room: .2, far: .08 }), clap = player(ins.claps, { g: 3.2, room: .25, far: .1 }), shake = player(ins.shaker, { g: 2.6, room: .15, far: .05 }), tambo = player(ins.tamb, { g: 1.8, room: .2, far: .08 }), cowb = player(ins.cowbell, { g: 2.4, room: .2, far: .06 })
const click = (F, v = .7, o = {}) => stick(F, 75, null, v, o), clp = (F, v = .7, o = {}) => clap(F, 39, null, v, o), shk = (F, v = .7, o = {}) => shake(F, 70, null, v, o), tmb = (F, v = .7, o = {}) => tambo(F, 54, null, v, o)
// a third below, in the key
const th3 = m => m - ({ 1: 4, 2: 3, 4: 3, 6: 4, 7: 3, 9: 3, 11: 4 }[((m % 12) + 12) % 12] ?? 3)

// ---------------------------------------------------------------------------------------------------- recorded noises
// decoded once into a folder of the system's own for temporary files, never into the project
const CACHE = tmpdir() + '/yours-resound-cache', IL = '/Applications/iMovie.app/Contents/Resources/iLife Sound Effects/', IM = '/Applications/iMovie.app/Contents/Resources/iMovie Sound Effects/'
const REC = { cork: IM + 'Bottle Cork.mp3', snap: IL + 'Stingers/Cartoon String Break.caf', windup: IL + 'Foley/Clock Wind Up.caf', timp: IL + 'Stingers/Cartoon Timpani.caf', bat: IM + 'Baseball Bat 1.mp3', thwack: IL + 'Sports/Tennis Serve.caf' }
const rec = name => { const out = `${CACHE}/${name}.wav`; if (!existsSync(out)) { mkdirSync(CACHE, { recursive: true }); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', REC[name], '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]) } return out }
// a recorded noise, so that its beginning (or its loudest moment) falls on the frame
const R = (name, F, o = {}) => shot(o.bus ?? fx, rec(name), T(F), { rev: rv, send: o.room ?? .12, ...o })

// ---------------------------------------------------------------------------------------------------- noises made here, and what each is built from
const air = (F, dF, f0, f1, v = .2, pan = 0, shape = hump(.5), q = 1.1) => D.air(fx, T(F), fr(dF), u => lerp(f0, f1, u), shape, { v, q, pan, rev: rv, send: .15 })
// something goes past: quiet, loud where it is nearest (Fp), quiet again; from one side to the other
const pass = (F0, Fp, F1, v = .3, pan0 = -.6, pan1 = .6, f0 = 500, f1 = 2600) => { const p = clamp((Fp - F0) / (F1 - F0), .05, .95); D.air(fx, T(F0), fr(F1 - F0), u => u < p ? lerp(f0, f1, u / p) : lerp(f1, f0 * .7, (u - p) / (1 - p)), u => u < p ? (u / p) ** 2.2 : ((1 - u) / (1 - p)) ** 1.6, { v, q: .9, pan: u => lerp(pan0, pan1, u), rev: rv, send: .18 }) }
const pen = (F, dF, v = .12, pan = 0, strokes = null, soft = 0) => D.nib(fx, T(F), fr(dF), { v, pan, soft, beats: strokes ?? Math.max(2, Math.round(dF * .55)) })
const pop = (F, size = 1, pan = 0, v = 1) => { R('cork', F, { g: .42 * v, rate: 1 / size, pan }); D.pop(fx, T(F), { v: .2 * v, f: 300 / size, up: 2.6, d: .06, pan, rev: rv }) }
const tap = (F, v = .5, pan = 0, pitch = 0) => click(F, v, { pan, tune: pitch, bus: fx })
const thud = (F, w = 1, pan = 0) => { D.boom(fx, T(F), { v: .42 * w, from: 100, f: 38, d: .4 + .3 * w, rev: rv, dirt: .3 }); hit('kick', F, clamp(.55 * w, .2, 1), { pan, g: .9, bus: fx }); hit('tomL', F, clamp(.45 * w, .2, .9), { pan, g: .7, bus: fx }) }
// a spring: a guitar string whose pitch swings and settles, and under it the same thing made here
const boing = (F, m = 45, dF = 16, v = .5, pan = 0, wide = 3) => { gtr(F, m, dF, v, { bus: fx, pan, bend: s => wide * Math.exp(-s * 6) * Math.sin(TAU * (7 + 5 * Math.exp(-s * 3)) * s), far: 0 }); D.boing(fx, T(F), mtof(m), { v: .07 * v, d: fr(dF), wob: 10, deep: .35, pan, rev: rv }) }
const creak = (F, dF, f0 = 60, f1 = 160, v = .08, pan = 0) => Y.creak(fx, T(F), fr(dF), { v, f0, f1, pan, rev: rv })
const rattle = (F, dF, v = .5, pan = 0, grow = 0) => { for (let f = 0, i = 0; f < dF; f += 1.4, i++) { const k = 1 + grow * f / dF; shk(F + f, clamp(v * k * (.55 + .45 * rnd()), 0, 1), { pan: pan + nz() * .2, bus: fx }); if (i % 3 === 1) tmb(F + f + .5, clamp(v * k * .6, 0, 1), { pan, bus: fx }) } }
// stars round a head: a flute that cannot decide between two notes, and small bells
const birds = (F, dF, pan = 0, v = .5) => { for (let f = 0, i = 0; f < dF; f += 2, i++) flu(F + f, i % 2 ? 93 : 91, 2, v * .55 * (1 - .8 * f / dF), { pan: pan + .3 * Math.sin(i * 1.3), bus: fx }); for (let i = 0; i < dF / 5; i++) bell(F + 1 + i * 5, [98, 93, 95, 91][i % 4], 8, .3 * v, { pan: pan + .4 * Math.cos(i * 1.7), bus: fx }) }
const slideTone = (F, dF, m0, m1, v = .08, pan = 0, vib = .015) => D.slide(fx, T(F), fr(dF), mtof(m0), mtof(m1), { v, pan, rev: rv, vib })
const breath = (F, dF, up = true, v = .12, pan = 0) => D.sigh(fx, T(F), fr(dF), { v, up, pan, rev: rv })
// a hand or a sleeve over something: grainy noise that comes and goes
const rub = (F, dF, v = .1, f0 = 900, f1 = 1500, pan = 0) => { const A = new SVF(), B2 = new SVF(); let g = 0, tg = 0, c = 0; span(T(F), fr(dF), (j, s, u) => { if (--c < 0) { c = 80 + rnd() * 300; tg = .3 + rnd() ** 1.5 * 1.4 } g += (tg - g) * .05; const n = nz(), f = lerp(f0, f1, u), y = (A.run(n, f, .9).bp + .4 * B2.run(n, f * 3, 1.2).bp) * g * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .6 * v * 2; fx.add(j, y, pan); rv.add(j, y * .15, pan) }) }
// the rocket: something low and uneven, and something that hisses, for as long as it burns
const engine = (F, dF, v = .06, pan0 = 0, pan1 = 0) => { const o = new Osc('saw'), o2 = new Osc('sq'), Fl = new SVF(), Fn = new SVF(); let ph = 0; span(T(F), fr(dF), (j, s, u) => { ph += TAU * (23 + 3 * Math.sin(s * 9)) / SR; const am = .6 + .4 * Math.sin(ph) + .2 * Math.sin(ph * 2.7), e = Math.min(1, s * 14, (fr(dF) - s) * 10), f = 58 + 6 * Math.sin(s * 3.1), y = (Fl.run(o.next(f) + .6 * o2.next(f * 1.5), 340, .9).lp * am + Fn.run(nz(), 1500 + 500 * Math.sin(s * 5), 1.1).bp * .5 * (.6 + .4 * am)) * v * e, p = lerp(pan0, pan1, u); fx.add(j, y, p); rv.add(j, y * .1, p) }) }
// where the picture is: he is on the left in the shots with the wall in the middle, the other one on the right
const SH = c => c.shot, PAN = c => SH(c) === 'sides' || SH(c) === 'push' || SH(c) === 'voim' ? (c.other ? .5 : -.4) : SH(c) === 'other' ? .12 : SH(c) === 'end' ? .35 : SH(c) === 'look' ? 0 : -.05
const VOX = c => SH(c) === 'other' ? horn : SH(c) === 'end' ? flu : clar          // who it is: he is a clarinet, the other one a horn, the third a flute

// ---------------------------------------------------------------------------------------------------- what happens in the picture, by name
const H = {
  comet: c => { slideTone(c.F, c.d, 98, 74, .05, -.1, .01); D.air(fx, T(c.F), fr(c.d), u => 900 + 2400 * u, u => u ** 2.2 * Math.min(1, (1 - u) * 40), { v: .2, q: 1.1, rev: rv, send: .2 }) },
  ask: c => bell(c.F, [81, 86, 90][c.n % 3], 30, .6, { pan: [-.25, .25, 0][c.n % 3], bus: fx }),
  gasp: c => { breath(c.F, 4, true, .1, PAN(c)); VOX(c)(c.F + 1, SH(c) === 'other' ? 57 : 69, 2, .5, { bus: fx, pan: PAN(c) }); VOX(c)(c.F + 3, SH(c) === 'other' ? 62 : 74, 3, .62, { bus: fx, pan: PAN(c) }) },
  bonk: c => { const p = PAN(c), up = SH(c) === 'other' ? -3 : SH(c) === 'end' ? 4 : 0; R('bat', c.F, { g: .5, pan: p, rate: 2 ** (up / 12) }); tap(c.F, .95, p, up); D.bonk(fx, T(c.F), { v: .34, f: 430 * 2 ** (up / 12), pan: p, rev: rv }); pno(c.F, 26, 5, .85, { bus: fx, pan: p, g: .8 }); hit('choke', c.F, .5, { bus: fx, pan: p, g: .6 }) },
  boing: c => boing(c.F, SH(c) === 'other' ? 43 : SH(c) === 'end' ? 52 : 47, 18, .55, PAN(c), 3.5),
  thud: c => thud(c.F, c.big ? 1.3 : SH(c) === 'end' || SH(c) === 'tall' ? .45 : .8, PAN(c)),
  clack: c => { const p = PAN(c) + .2; tap(c.F, .55 * (c.v ?? 1), p, 5); D.clink(fx, T(c.F), { v: .03 * (c.v ?? 1), n: 3, f: 2200, d: .05, pan: p, rev: rv }) },
  dizzy: c => birds(c.F, c.d, PAN(c) + .1, SH(c) === 'end' ? .3 : .5),
  rattle: c => rattle(c.F, SH(c) === 'bonk' ? c.d - 1.6 : c.d, SH(c) === 'swell' || SH(c) === 'push' || SH(c) === 'plop' ? .65 : SH(c) === 'bonk' ? .38 : .5, PAN(c), SH(c) === 'bonk' ? 0 : .6),          // the phone shakes before the line comes out of it: it stops for that
  sprout: c => { pop(c.F, .8, PAN(c), .95); pen(c.F, 5, .1, PAN(c), 3); slideTone(c.F, 4, 74, 86, .05, PAN(c), 0) },
  hump: c => pen(c.F - 1, 5, .07 + .004 * c.n, -.4 + .08 * c.n, 2, .3),
  rise: c => slideTone(c.F, c.long ? (c.d ?? 24) : 8, c.long ? 72 : 76, c.long ? 100 : 91, .045 * (c.v ?? 1), PAN(c)),
  bloom: () => {}, bloomS: c => [86, 90, 93].forEach((m, i) => bell(c.F + i * 1.6, m, 16, .3, { bus: fx, pan: .2 })),
  take: c => pop(c.F, .6, PAN(c), .4), pick: c => { tap(c.F, .4, PAN(c), 7); clp(c.F, .25, { bus: fx, pan: PAN(c), g: .5 }) },
  pluck: c => gtr(c.F, 50, 18, .7, { bus: fx, pan: -.3, bend: s => .5 * Math.exp(-s * 4) * Math.sin(TAU * 8 * s) }), ripple: c => pen(c.F, c.d, .07, .1, 8, .5),
  nod: c => tap(c.F, .28, PAN(c), -5), turn: c => air(c.F - 1, 5, 700, 1800, .06, PAN(c)), look: c => air(c.F, Math.min(6, c.d ?? 6), 900, 1500, .035, PAN(c)),
  creak: c => creak(c.F, c.d ?? 8, 70, 170, .085, PAN(c)),
  twang: c => { if (c.tight) { R('snap', c.F, { g: .7, pan: .2 }); bas(c.F, 33, 10, .95, { bus: fx, bend: s => -5 * (1 - Math.exp(-s * 14)) }); hit('rim', c.F, .95, { bus: fx }); return } gtr(c.F, 38, c.d ?? 22, .85, { bus: fx, pan: PAN(c), bend: s => 2.2 * Math.exp(-s * 5) * Math.sin(TAU * 11 * s) }); if (c.big) thud(c.F, .7) },
  strain: c => { creak(c.F, c.d, 90, 260, .1, PAN(c)); D.glide(fx, T(c.F), fr(c.d), 150, 420, { v: .03, type: 'saw', shape: 1.7, pan: PAN(c), rev: rv, env: u => u ** 1.5 * Math.min(1, (1 - u) * 40) }) },
  zip: c => air(c.F - 1, 5, 1200, 5200, .22, PAN(c), u => u ** 1.5 * Math.min(1, (1 - u) * 8)),
  scrape: c => { D.air(fx, T(c.F), fr(c.d), u => 260 + 300 * u, u => Math.min(1, u * 8) * Math.min(1, (1 - u) * 12), { v: .24, q: .8, mode: 'lp', pan: u => -.6 + 1.2 * u }); pen(c.F, c.d, .3, 0, 16) },
  donk: c => { tap(c.F, .9, .3, -4); R('bat', c.F, { g: .3, pan: .3, rate: 1.3 }); boing(c.F, 57, 12, .4, .35, 2) },
  wobble: c => boing(c.F, SH(c) === 'plop' ? 62 : 55, 20, .32, PAN(c) + .2, 2.2), shiver: c => { for (let f = 0; f < c.d; f += 1) tmb(c.F + f, .35, { bus: fx, pan: .2 }) },
  pat: c => { clp(c.F, .4, { bus: fx, pan: PAN(c), g: .6 }); tap(c.F, .3, PAN(c), -7) }, tink: c => bell(c.F, 90, 20, .45, { bus: fx, pan: .2 }),
  crank: c => { R('windup', c.F, { g: .34, from: 1.186, len: fr(c.d), at: 'start', pan: PAN(c), a: .002, r: .03 }); creak(c.F, c.d, 120, 60, .05, PAN(c)) },
  shoot: c => { slideTone(c.F, c.long ? 22 : 9, 60, c.long ? 103 : 98, .07, PAN(c), .008); air(c.F, c.long ? 20 : 8, 500, 4200, c.big ? .3 : .2, PAN(c), u => Math.min(1, u * 12) * (1 - u) ** .8); pop(c.F, 1.4, PAN(c), .8) },
  ding: c => { bell(c.F, 98, 30, .5 * (c.v ?? 1), { bus: fx, pan: .1 }); hit('bellc', c.F, .4, { bus: fx, g: .5 }) },
  pip: c => { pop(c.F, .55, .1 + .1 * c.n, .45); if (!c.small) bell(c.F, [78, 81, 86, 90][c.n % 4] + 12, 10, .28, { bus: fx, pan: .2 }) },
  stretch: c => { creak(c.F, c.d, 110, 300, .06 * (c.v ?? 1), PAN(c)); slideTone(c.F, c.d, 62, 74, .03, PAN(c)) },
  say: () => {}, title: () => {}, end: () => {}, meet: () => {},
  lasso: c => { let t = 0, k = 0; while (t < c.d - 1) { const l = lerp(8, 3.4, t / c.d); pass(c.F + t, c.F + t + l * .5, c.F + t + l, .1 + .1 * t / c.d, k % 2 ? .6 : -.6, k % 2 ? -.6 : .6, 500 + 900 * t / c.d, 1900 + 900 * t / c.d); t += l * .82; k++ } },
  whip: c => { R('thwack', c.F, { g: .4, pan: PAN(c), rate: 1.5 }); air(c.F - 2, 4, 900, 5000, .2, PAN(c), u => u ** 2) },
  slap: c => { clp(c.F, .7, { bus: fx, pan: PAN(c) + .2 }); tap(c.F, .5, PAN(c) + .2, -9) },
  bulge: c => { D.boom(fx, T(c.F), { v: c.big ? .3 : .2, from: 70, f: 44, d: .3, rev: rv }); creak(c.F, 5, 60, 120, .05, .1) },
  // a thing gets up. On the rocket one does on every beat: there it is only a cork and the pen, the note it gets is the band's
  make: c => { const ride = SH(c) === 'ride' || (SH(c) === 'build' && c.f > 225); pop(c.F, c.big ? 1.5 : 1, ride ? -.3 : .1, c.big ? 1 : ride ? .55 : .8); pen(c.F, ride ? 4 : 6, c.big ? .22 : .12, ride ? -.3 : .1, ride ? 3 : 5); if (!ride) boing(c.F + 2, c.big ? 40 : 50 + (c.n % 4) * 3, c.big ? 20 : 12, c.big ? .45 : .28, .15, c.big ? 3 : 2) },
  rumble: c => { D.air(fx, T(c.F), fr(c.d), () => 90, u => Math.min(1, u * 6) * (1 - u) ** 1.2, { v: .3, q: .7, mode: 'lp', rev: rv }); for (let f = 0; f < c.d; f += 1.5) hit('tomL', c.F + f, .25 * (1 - f / c.d) + .1, { bus: fx, g: .5 }) },
  step: c => { tap(c.F, .35, PAN(c), -12); hit('kick', c.F, .25, { bus: fx, g: .5 }) },
  heave: c => { creak(c.F, 6, 80, 240, c.big ? .12 : .09, PAN(c)); hit('tomL', c.F, c.big ? .6 : .45, { bus: fx, g: .7 }); clar(c.F, c.big ? 52 : 50, 4, .7, { bus: fx }) },
  mod: c => { boing(c.F, 52 + (c.n % 5) * 2, 12, .3, .2, 2.5); slideTone(c.F + 1, 5, 72, 84, .03, .2) },
  fling: c => c.close ? pass(c.F - 2, c.F + c.d * .45, c.F + c.d + 4, .42, -.5, .6, 700, 3000) : pass(c.F - 1, c.F + 3, c.F + c.d + 2, c.fast ? .36 : .26, PAN(c), PAN(c) + .7, 600, 3400),
  snap: c => R('thwack', c.F, { g: .3, pan: .1, rate: 1.9 }), scribble: c => pen(c.F, c.d, .26, .2, Math.round(c.d * 1.6)),
  sputter: c => { for (let i = 0; i < 3; i++) { hit('kick', c.F + i, .3 + .1 * i, { bus: fx, g: .5 }); D.air(fx, T(c.F + i), .03, () => 400, hump(.3), { v: .2, q: .8 }) } },
  fire: c => { D.boom(fx, T(c.F), { v: c.big ? .6 : .45, f: 44, from: 140, d: .6, rev: rv, dirt: .5 }); air(c.F, 10, 300, 3000, .34, 0, u => (1 - u) ** 1.3); R('thwack', c.F, { g: .35, rate: .7 }) },
  roar: c => engine(c.F, c.d, SH(c) === 'tight' ? .032 : c.big ? .1 : .09, SH(c) === 'tight' ? -.5 : -.1, SH(c) === 'tight' ? .5 : .1),
  whee: c => { const v = VOX(c), m = SH(c) === 'other' ? 62 : 74; v(c.F, m, 3, .55, { bus: fx }); v(c.F + 3, m + 5, 5, .7, { bus: fx, bend: s => 2 * Math.min(1, s * 9) }) },
  slam: c => { hit(['tomH', 'tomM', 'tomL'][c.n % 3], c.F, .55 + .05 * c.n, { bus: fx, pan: c.n % 2 ? .4 : -.4, g: .8 }); pop(c.F, 1.1 + .1 * c.n, c.n % 2 ? .4 : -.4, .6) },
  tense: c => { creak(c.F, c.d, 120, 420, .07, .1); D.glide(fx, T(c.F), fr(c.d), 190, 620, { v: .028, type: 'saw', shape: 1.8, pan: .1, rev: rv, env: u => u ** 1.6 * Math.min(1, (1 - u) * 50) }) },
  tick: c => { tap(c.F, .45 + .12 * c.n, -.2 + .15 * c.n, 4 + 3 * c.n); pno(c.F, 90 + 2 * c.n, 2, .5 + .1 * c.n, { bus: fx, pan: -.2 + .15 * c.n }) },
  buck: c => { D.boom(fx, T(c.F), { v: .3, from: 120, f: 50, d: .3, rev: rv }); cowb(c.F, 56, null, .7, { bus: fx, pan: .3 }) },
  clatter: c => { for (let f = 0, i = 0; f < c.d; f += 1.3, i++) { (i % 3 === 0 ? (F2, v) => cowb(F2, 56, null, v, { bus: fx, pan: .3, tune: -i }) : (F2, v) => tap(F2, v, .3, -2 * i))(c.F + f, .5 * (1 - .6 * f / c.d)) } },
  doink: c => { thud(c.F, 1.5, .4); R('timp', c.F, { g: .6, pan: .3, rate: .8 }); R('bat', c.F, { g: .55, pan: .4, rate: .8 }); pno(c.F, 24, 8, 1, { bus: fx, pan: .3, g: .9 }); pno(c.F, 25, 8, 1, { bus: fx, pan: .3, g: .9 }); hit('crash', c.F, .9, { bus: fx, g: .7, pan: .3, env: s => Math.exp(-s * 5) }) },
  ringwall: c => { D.boing(fx, T(c.F), 62, { v: c.big ? .16 : .12, d: fr(c.d), wob: 5.5, deep: .5, pan: SH(c) === 'voim' ? 0 : .4, rev: rv }); gtr(c.F, 33, c.d, .6, { bus: fx, pan: SH(c) === 'voim' ? 0 : .4, bend: s => 1.5 * Math.exp(-s * 2.2) * Math.sin(TAU * 5.5 * s) }) },
  squeak: c => { D.squeak(fx, T(c.F), fr(c.d), { v: .05, f: 1500, pan: .4 }); tbnL(c.F, 53, c.d, .7, { bus: fx, bend: s => -7 * clamp(s / fr(c.d)) ** 1.4, lead: .02 }) },
  tock: c => tap(c.F, c.hi ? .3 : .36, .55, c.hi ? 2 : -3),
  situp: c => { creak(c.F, 5, 90, 150, .045 * (c.v ?? 1), PAN(c)); breath(c.F, 4, false, .05, PAN(c)) }, shake: c => rattle(c.F, c.d, .3, PAN(c)),
  skid: c => { D.squeak(fx, T(c.F), .08, { v: .05, f: 1900 + 160 * c.n, pan: PAN(c) }); air(c.F, 3, 2200, 900, .08, PAN(c), u => (1 - u) ** 1.5) },
  sigh: c => { breath(c.F, c.d, false, .1, PAN(c)); VOX(c)(c.F, SH(c) === 'other' ? 57 : 66, c.d * .8, .45, { bus: fx, bend: s => -3 * clamp(s / fr(c.d)) }) },
  hop: c => { boing(c.F, 57, 9, .3, PAN(c), 2); air(c.F, 6, 600, 2400, .12, PAN(c), u => (1 - u) ** .8) },
  fall: c => slideTone(c.F, c.d, c.up ? 76 : 96, c.up ? 93 : (c.long ? 62 : 72), c.short ? .035 : .05, SH(c) === 'voim' ? 0 : PAN(c), .01),
  thump: c => thud(c.F, 1.25 * (c.v ?? 1), PAN(c)), puff: c => air(c.F, 8, 500, 200, .12, PAN(c), u => (1 - u) ** 1.6, .7),
  voim: c => { pop(c.F, 1.8, .1, 1.2); D.boom(fx, T(c.F), { v: .6, from: 150, f: 40, d: .7, rev: rv }); R('snap', c.F, { g: .4, rate: .7 }); hit('crash2', c.F, .8, { bus: fx, g: .7 }); boing(c.F, 33, 26, .6, 0, 4) },
  rub: c => rub(c.F, c.d, .1, 900, 1400, PAN(c)), draw: c => pen(c.F, c.d, SH(c) === 'end' ? .2 : .16, SH(c) === 'end' ? -.3 : PAN(c), Math.round(c.d * .9)),
  round: c => pop(c.F, .9 + .03 * c.n, PAN(c), .5), stomp: c => { hit(SH(c) === 'other' ? 'tomL' : 'kick', c.F, .6, { bus: fx, g: .8, pan: PAN(c) }); tap(c.F, .5, PAN(c), -10) },
  hum: () => {}, knot: c => { pop(c.F, .7, 0, .5); bell(c.F, 93, 14, .35, { bus: fx }) },
  breath: c => { D.boom(fx, T(c.F), { v: .16 + .07 * c.n, f: 40, from: 70, d: .5, rev: rv }); air(c.F, c.d, 200, 900 + 300 * c.n, .1 + .04 * c.n, 0, hump(.6)) },
  swell: () => {},
  plop: c => { pop(c.F, 2, 0, 1.4); D.boom(fx, T(c.F), { v: .6, f: 38, from: 110, d: .9, rev: rv }); hit('tomL', c.F, .9, { bus: fx }) }, pop2: c => pop(c.F, 1.1, .2, .7),
  scatter: c => { for (let i = 0; i < 26; i++) { const u = i / 26, F2 = c.F + c.d * u ** 1.5 + rnd(); i % 3 ? pop(F2, .5 + .5 * rnd(), nz() * .8, .35 * (1 - .5 * u)) : tap(F2, .3 * (1 - .5 * u), nz() * .8, 6 - 12 * u) } },
}
const C = cues(), missing = new Set(); for (const c of C) { const h = H[c.name]; if (h) h(c); else missing.add(c.name) } if (missing.size) console.log('no sound for:', [...missing].join(' '))

// ---------------------------------------------------------------------------------------------------- the music
// One tune, new, in D: a pick-up of two notes and two bars. The first bar asks (it climbs to the fifth and stays there), the second
// answers (it comes down and home):      a d | f#. e d f# a… | b a f#. e c# d.
// It is never played in a tempo of its own. Every time it comes it is stretched over the pictures it belongs to, so that its notes fall
// on what happens: the house is its first note and the mountain the first note of its answer, the pick-up is the two bulges in the floor
// before the house; when he shoots up the stem its top note is the top of the stem; at the end the first bar is the title being written
// and the second the address. Who plays it: he is a clarinet, the other one a horn, the third a flute; the phone is three bells
// (the pick-up and the first note: a, d, f#), every time somebody gets it.
// A band (piano, upright bass, a drum kit) plays only while something runs. Before every hit: a roll. After every hit: nothing.
const TH = [[-2, 69, 1], [-1, 74, 1], [0, 78, 2], [2, 76, 1], [3, 74, 1], [4, 78, 1], [5, 81, 3], [8, 83, 1], [9, 81, 1], [10, 78, 2], [12, 76, 1], [13, 73, 1], [14, 74, 2]]
// the tune from frame F0 (where its first bar begins), u frames to an eighth. fn(frame, note, frames long, which eighth)
const tune = (F0, u, fn, from = -2, to = 16) => { for (const [e, m, d] of TH) if (e >= from && e < to) fn(F0 + e * u, m, d * u, e) }
// its chords: D, D over A (the question), G, A7 and home. bass note, and the chord for the piano's right hand
const CH = e => { e = ((e % 16) + 16) % 16; return e < 4 ? { b: 38, c: [62, 66, 69] } : e < 8 ? { b: 33, c: [62, 66, 69] } : e < 12 ? { b: 31, c: [62, 67, 71] } : e < 14 ? { b: 33, c: [61, 64, 67] } : { b: 38, c: [62, 66, 69] } }
// the band for eighths e0..e1 of the tune from F0: bass on the quarters, the piano between them, a kick on one and three, the rim on two and
// four, the hat on everything. loud: 0..1
const band = (F0, u, e0, e1, loud = .7, { hats = 1, drums = 1, piano = 1 } = {}) => { for (let e = e0; e < e1; e++) { const F = F0 + e * u, ch = CH(e)
  if (e % 2 === 0) { bas(F, ch.b + (e % 4 === 2 ? (ch.b > 34 ? -5 : 7) : 0), u * 1.8, .55 + .35 * loud); if (drums) { if (e % 4 === 0) hit('kick', F, .5 + .4 * loud); else hit('rim', F, .45 + .4 * loud) } }
  else if (piano) ch.c.forEach((m, i) => pno(F, m, u * .8, .4 + .35 * loud, { g: .62, pan: .15 + .05 * i }))
  if (drums && hats) hit('hat', F, (e % 2 ? .5 : .32) + .2 * loud) } }
const roll = (F0, F1, v0 = .12, v1 = .7, step = 1) => { for (let F = F0; F < F1; F += step) hit('snare', F, lerp(v0, v1, ((F - F0) / (F1 - F0)) ** 1.6), { g: .8 }) }
const toms = (F0, F1, n = 8, v0 = .3, v1 = .8) => { for (let i = 0; i < n; i++) hit(['tomL', 'tomM', 'tomH'][Math.min(2, Math.floor(3 * i / n))], F0 + (F1 - F0) * Math.sqrt(i / n), lerp(v0, v1, i / n), { pan: -.3 + .6 * i / n }) }
const run = (pl, F0, F1, ms, v0 = .45, v1 = .75, o = {}) => ms.forEach((m, i) => pl(F0 + (F1 - F0) * i / ms.length, m, Math.max(1.2, (F1 - F0) / ms.length), lerp(v0, v1, i / ms.length), o))
const chord = (pl, F, ms, dF, v = .6, o = {}, spread = 0) => ms.forEach((m, i) => pl(F + i * spread, m, dF, v, o))
const motif = (F0, gap, v = .6, pan = 0, pan1 = null) => [81, 86, 90].forEach((m, i) => bell(F0 + i * gap, m, 30, v, { pan: pan1 == null ? pan : lerp(pan, pan1, i / 2) }))          // the phone
const SC = Array.from({ length: 29 }, (_, i) => 62 + [0, 2, 4, 5, 7, 9, 11][i % 7] + 12 * Math.floor(i / 7))          // D major, from d' upwards

// ---- 0 · it comes down. Its three bells are the film's ('ask'). A string note above it that sinks. He, bored: a tuba that sinks further
strg(0, 81, 46, .3, { g: .6, bend: s => -1 * clamp(s / 2), far: .5 })
tubaL(38, 38, 17, .8, { g: 1.6, bend: s => -1.2 * clamp(s / .7) ** 1.5 }); clarL(41, 57, 12, .6, { g: 1.5, bend: s => -1 * clamp(s / .5) })
bas(79, 26, 9, .75)                                                                                                                                  // he lies flat
// ---- 96 · the line grows: a guitar, a note to each hump, going up; under it the bass on tiptoe with a rim click between its steps
{ const N = [50, 54, 57, 59, 62, 66, 69, 71, 74, 78, 81]; N.forEach((m, i) => { const F = 102 + 6 * i; gtr(F, m, 9, .55 + .03 * i, { g: 1.7, pan: -.4 + .08 * i }); if (i > 5) pno(F, m + 12, 5, .4 + .04 * (i - 5), { g: 1.3, pan: -.4 + .08 * i }) })
  ;[108, 120, 132, 144, 156].forEach((F, i) => { bas(F, i % 2 ? 33 : 38, 9, .7, { g: 1.4 }); hit('rim', F + 6, .4) })
  run(flu, 164, 171, [86, 88, 90], .5, .7)                                                                                                             // the stem stands up
  // the violet opens: the flute's top note, the chord, the phone's bell
  fluL(171, 93, 16, .62, { a: .004 })
  chord(pno, 171, [50, 57, 62, 66, 69, 74], 30, .55, { g: .8 }, .4); bas(171, 38, 20, .7); chord(strg, 171, [62, 69, 78], 34, .4, { g: .7 }); bell(171, 90, 30, .8, { pan: .3 })
  clar(179, 57, 3, .55); clar(184, 62, 4, .6); bas(208, 33, 8, .5)                                                                                     // he takes the line: hm, hm
  // he pulls: a roll, a climb, a tuba under it. Then he is fetched: a run up the piano, and a rim where he arrives
  roll(222, 238, .1, .6); for (let i = 0; i < 8; i++) clar(222 + 2 * i, 62 + i, 2, .45 + .04 * i); tubaL(222, 38, 15, .55, { env: s => .4 + .6 * clamp(s / .6) })
  run(pno, 239, 248, SC.slice(0, 14), .45, .8, { pan: 0 }); pno(248, 86, 6, .8); hit('rim', 248, .8) }
// ---- 252 · at the flower. A look: two notes. Two nods: two steps of the bass. He puts his hand on it (the film's bell). It winds itself
//      down: one tuba note that sinks with it, on the curve the picture is drawn on; a roll; and it goes: a run up after it, a crash,
//      and he yelps
{ clar(274, 62, 2, .5); clar(276.5, 66, 3, .55); bas(283, 38, 7, .5); hit('rim', 283, .3); bas(290, 33, 7, .5); hit('rim', 290, .3)
  tubaL(322, 50, 15, .7, { g: 1.2, bend: s => -5 * E.io((s - .02) / fr(14)) }); roll(334, 348, .1, .65); toms(340, 348, 6, .3, .7)
  hit('crash', 348, .8); hit('kick', 348, .9); run(flu, 349, 355, [74, 78, 81, 86, 90, 93], .55, .8); clar(350, 81, 3, .85)
  // ---- 355 · very wide: how tall. Strings, high and still; he lands, far off, on one note of the bass
  chord(strg, 355, [74, 81, 86], 46, .38, { g: .6, far: .6 }); bas(357, 38, 14, .6); fluL(360, 93, 22, .4, { env: s => clamp(s / .5) * .9 }) }
// ---- 408 · he wants that too. He takes the phone: its three bells. A thought. "taller": the clarinet says it, two notes, the second up.
//      Down into a ball: the tuba sinks with him, on his curve, and goes on sinking; a roll and a rumble in the piano. Then up the stem: the first bar of the tune,
//      for the first time, pulled out so that its top note is the top of the stem
{ motif(422, 4, .5, -.1); clar(432, 57, 4, .4); clar(458, 62, 3, .7); clarL(462, 69, 8, .8, { bend: s => .6 * clamp(s / .12), a: .004 })
  tubaL(470, 45, 33, .7, { g: 1.2, bend: s => -4 * E.io((s - .02) / fr(12)) - 2 * clamp((s - .02 - fr(12)) / fr(20)), env: s => .65 + .35 * clamp(s / 1.3) }); roll(484, 504, .08, .7); for (let F = 484; F < 496; F++) pno(F, F % 2 ? 26 : 38, 2, .3 + .03 * (F - 484))
  tune(504, 4, (F, m, d, e) => { (e === 5 ? clarL : clar)(F, m, e === 5 ? 30 : d, .8, e === 5 ? { bend: s => s > .2 ? .45 * Math.sin(TAU * 5 * s) * Math.exp(-(s - .2) * 2.2) : 0, a: .004 } : {}); pno(F, m + 12, d, .6); if (e >= 4) flu(F, m + 12, d, .6) }, -2, 8)
  hit('crash', 504, .8); hit('kick', 504, .9); bas(504, 38, 7, .9); hit('rim', 512, .7); bas(512, 33, 7, .8); hit('kick', 520, .8); bas(520, 38, 4, .85); hit('crash2', 524, .7); hit('kick', 524, .9); bas(524, 45, 14, .9); chord(pno, 524, [62, 66, 69], 12, .6)
  bas(546, 38, 12, .5); chord(pno, 556, [50, 62, 66, 69, 74], 30, .4, {}, .5) }
// ---- 564 · the first things he makes. He swings the line: a flute goes round with it, higher every time. Two bulges in the floor: the
//      pick-up, low. The house: the first bar, and the band. The mountain: the answer. Its last note is where he takes hold and pulls.
//      Then no band: one tuba note that grows, a roll, a trill. They let go
{ { let t = 0, k = 0; while (t < 23) { const l = lerp(8, 3.4, t / 24), LS = [74, 76, 78, 81, 83, 86, 88, 90]; flu(600 + t, LS[Math.min(6, k)], l * .5, .42 + .04 * k, { pan: k % 2 ? .45 : -.45 }); flu(600 + t + l * .5, LS[Math.min(7, k + 1)], l * .4, .42 + .04 * k, { pan: k % 2 ? -.45 : .45 }); t += l * .82; k++ } } hit('rim', 625, .8)
  tuba(633, 33, 5, .75); clar(633, 69, 5, .65); tuba(640, 38, 6, .85); clar(640, 74, 6, .7)
  // the first bar, bent so that three of its notes are the three things that pop out of the house
  const B1 = [[648, 78, 12], [660, 76, 8], [668, 74, 4], [672, 78, 4], [676, 81, 16]]; for (const [F, m, d] of B1) { (d > 12 ? clarL : clar)(F, m, d, .8, d > 12 ? { a: .004 } : {}); pno(F, m + 12, d, .6); if (F >= 672) flu(F, m + 12, d, .6) }
  hit('crash', 648, .85); chord(tpt, 648, [62, 66, 69], 4, .8); chord(tbn, 648, [50, 57], 4, .8); band(648, 6, 0, 8, .75); tuba(692, 33, 4, .8)
  const B2 = [[696, 83, 6], [702, 81, 6], [708, 78, 12], [720, 76, 6], [726, 73, 8], [734, 74, 10]]; for (const [F, m, d] of B2) { clar(F, m, d, .8); pno(F, m + 12, d, .6); horn(F, m - 12, d, .6) }
  hit('crash2', 696, .85); chord(tpt, 696, [62, 67, 71], 4, .8); chord(tbn, 696, [43, 50, 55], 4, .8); band(648, 6, 8, 14, .8); bas(734, 38, 10, .9); hit('kick', 734, .9); chord(pno, 734, [50, 62, 66, 69], 8, .7)
  tubaL(746, 33, 22, .7, { env: s => .35 + .65 * clamp(s / .9) ** 1.5, bend: s => 2 * clamp(s / .9) ** 2 }); roll(752, 768, .1, .8); toms(760, 768, 7, .3, .8); for (let i = 0; i < 10; i++) flu(752 + 1.6 * i, i % 2 ? 83 + Math.floor(i / 4) : 81 + Math.floor(i / 4), 2, .4 + .04 * i)
  // gone: a crash, a run right up the piano; the rocket is drawn in sixteenths; the pick-up is its last two strokes
  hit('crash', 768, .95); hit('kick', 768, 1); run(pno, 769, 780, SC.slice(0, 22), .45, .8); for (let i = 0; i < 4; i++) pno(777 + 1.5 * i, i % 2 ? 95 : 93, 2, .5) }
// ---- 786 · the rocket. From the picture it lights the band is off at a gallop and does not stop until the picture cuts away: twelve
//      beats, and on every one of them something gets up behind him (the film's 'make', at 798, 810 … 894). The tune three times,
//      twice as fast: he alone; with a trumpet; with everybody, through everything at once. It ends on the cut
{ const F0 = 786, u = 3; clar(780, 69, 3, .75); tpt(780, 69, 3, .7); clar(783, 74, 3, .8); tpt(783, 74, 3, .75)
  band(F0, u, 0, 48, .85); for (const F of [786, 834, 882]) { hit('crash', F, .85); chord(tpt, F, [62, 66, 69], 3, .85); chord(tbn, F, [50, 57, 62], 3, .85); tuba(F, 26, 4, .9) }
  for (let n = 0; n < 3; n++) tune(F0 + 48 * n, u, (F, m, d, e) => { clar(F, m, d, .85); pno(F, m + 12, d, .6 + .08 * n); if (n >= 1) tpt(F, m, d, .7); if (n >= 2) { flu(F, m + 12, d, .75); horn(F, m - 12, d, .7); tbn(F, th3(m) - 12, d, .6) } }, n ? -2 : 0)
  // what gets up on the beat: a tuba and a cowbell say so, a third higher each time round the chord
  for (let k = 1; k <= 9; k++) { const F = F0 + 12 * k, ch = CH(k * 4); tuba(F, ch.b + 12, 3, .8); cowb(F, 56, null, .5, { pan: -.3, tune: [0, 3, 5, 7][k % 4] }); pno(F, ch.c[k % 3] + 24, 3, .6, { pan: -.3 }) }
  for (let b = 0; b < 3; b++) clp(900 + 12 * b, .6) }
// ---- 930 · the line runs out: no band. Where the last violet takes hold of the line, one note of the bass and a string note that is
//      pulled upwards for as long as the line is; a roll under it at the end. Four ticks (the film's). It snaps: nothing
{ bas(950, 38, 12, .7); chord(strg, 950, [69, 81], 47, .7, { g: 2.2, bend: s => 2 * clamp(s / 1.95) ** 1.6, env: s => .25 + .75 * clamp(s / 1.9) ** 1.4, r: .02, lead: 0 }); roll(978, 997, .06, .5)
  // ---- 1003 · through the air: a run up three octaves, a roll, a kick on every quarter second
  run(pno, 1003, 1031, SC.slice(0, 26), .45, .85); for (let i = 0; i < 13; i++) flu(1004 + 2 * i, SC[Math.min(21, i + 9)], 2, .45 + .03 * i); roll(1003, 1031, .1, .75, 1.5); for (const F of [1003, 1009, 1015, 1021, 1027]) hit('kick', F, .7)
  // ---- 1032 · the wall. One ugly chord, and what is heard after it is the wall. The phone goes up: bells. He comes off it like a tree: a tuba
  tuba(1032, 26, 5, 1, { lead: .04 }); chord(tbn, 1032, [38, 44], 5, .95, { lead: .035 }); chord(tpt, 1032, [62, 68], 4, .9, { lead: .02 }); [86, 90, 93, 98].forEach((m, i) => bell(1036 + 3 * i, m, 12, .3, { pan: .3 }))
  tubaL(1064, 45, 12, .6, { bend: s => -7 * clamp(s / .5) ** 1.3 }); bas(1076, 26, 12, .8) }
// ---- 1092 · both sides. The other one's foot is the count (the film's). He sits up: two grunts. He pushes: a tuba that grows, and the
//      bass a step higher with every slip. He gives up (the film's sigh), fetches the phone: its three bells. Back in one jump: a flute.
//      He lands in what he made; then strings that are pulled upwards, a roll, a trill, and he is gone
{ clar(1106, 62, 3, .45); clar(1109, 64, 3, .45); clar(1122, 62, 4, .5); bas(1116, 38, 8, .45); bas(1128, 33, 8, .45)
  tubaL(1142, 38, 20, .65, { env: s => .3 + .7 * clamp(s / .8), bend: s => 2 * clamp(s / .8) ** 2 }); [38, 39, 40, 41].forEach((m, i) => bas(1142 + 5 * i, m, 4, .6 + .05 * i)); bas(1164, 33, 10, .5)
  motif(1181, 2, .45, -.4); run(flu, 1188, 1194, [74, 78, 81, 86], .5, .7, { pan: -.3 }); bas(1200, 26, 10, .85)
  chord(strg, 1210, [38, 45], 32, .55, { g: 1.2, bend: s => 3 * clamp(s / 1.33) ** 1.5, env: s => .3 + .7 * clamp(s / 1.3), r: .02, lead: 0 }); roll(1222, 1242, .08, .8); toms(1232, 1242, 8, .3, .85); for (let i = 0; i < 8; i++) clar(1229 + 1.5 * i, i % 2 ? 76 + Math.floor(i / 2) : 74 + Math.floor(i / 2), 2, .5 + .04 * i)
  // ---- 1244 · into the wall with the phone in front of him: a chord in the minor, and a line in the trombones that pushes upwards, a step
  //      every half second, for as long as he pushes; a roll at the end. Through: the same chord in the major
  tuba(1244, 26, 6, 1); chord(tbn, 1244, [38, 41, 45], 6, .95); chord(tpt, 1244, [62, 65, 69], 5, .95); chord(pno, 1244, [26, 38], 14, .95); hit('crash', 1244, .9)
  chord(strg, 1246, [50, 57, 62, 65], 60, .6, { g: .9, bend: s => { const k = Math.min(4, Math.floor(s / .5)); return k + (k < 4 ? clamp((s - .5 * k - .43) / .07) : 0) }, env: s => .5 + .5 * clamp(s / 2.4), r: .03, lead: 0 }); [50, 51, 52, 53, 54].forEach((m, i) => { tbnL(1246 + 12 * i, m, 12, .6 + .08 * i); hornL(1246 + 12 * i, m + 12, 12, .55 + .08 * i, { pan: -.2 }) })
  roll(1284, 1308, .1, .9); toms(1296, 1308, 9, .35, .9)
  tuba(1308, 26, 6, 1); chord(tbn, 1308, [38, 45, 50], 6, .9); chord(tpt, 1308, [62, 66, 69], 5, .9); chord(pno, 1308, [38, 50, 62, 66, 69, 74], 20, .85, {}, .15)
  // the phone goes up and over: bells, upwards for as long as it is seen going up, and down again in the next picture, on to the other one
  ;[81, 86, 90, 93, 98].forEach((m, i) => bell(1312 + 6.5 * i, m, 12, .42 - .03 * i, { pan: -.3 + .1 * i })); [98, 93, 90, 86].forEach((m, i) => bell(1344 + 3 * i, m, 8, .3 + .04 * i, { pan: .12 })) }
// ---- 1344 · the other one. It lands on him (the film's). He sits up: a horn, low, who has not said anything for a long time. He takes
//      the phone: its three bells. The line comes out and goes round him: every round is the next note of the tune, in his voice
//      (1466, 1492, and from 1500 one every quarter second), the bass under it on tiptoe. Then there is no stopping him: his band,
//      at a gallop, and the tune is his
{ hornL(1398, 50, 8, .5, { bend: s => .5 * clamp(s / .15) }); hornL(1410, 49, 6, .4); motif(1429, 4, .5, .2)
  bas(1444, 38, 9, .5); bas(1456, 33, 9, .5)
  const RN = [[1466, 66, 14], [1492, 64, 7], [1500, 62, 5], [1506, 66, 5], [1512, 69, 5], [1518, 71, 5], [1524, 69, 5], [1530, 66, 5]]; for (const [F, m, d] of RN) { (d > 8 ? hornL : horn)(F, m, d, .75); pno(F, m + 12, d, .5, { pan: .2 }) }
  ;[[1500, 38, 9], [1512, 33, 5], [1518, 31, 14]].forEach(([F, m, d]) => bas(F, m, d, .6)); for (const F of [1506, 1524, 1530]) hit('rim', F, .4)
  const F0 = 1536; band(F0, 3, 0, 16, .85); hit('crash', F0, .8); chord(tbn, F0, [50, 57, 62], 3, .8); tuba(F0, 26, 4, .9)
  tune(F0, 3, (F, m, d) => { horn(F, m - 12, d, .9); tbn(F, m - 24, d, .7); pno(F, m, d, .65, { pan: .2 }); flu(F, m + 12, d, .55) }, 0) }
// ---- 1584 · they see each other, and it stops. He asks: the first bar, quietly, and its top note is the moment they see each other.
//      The other one answers with the second; its long note is where the line between them ties itself (1632). A chord under his last note
{ strg(1590, 38, 60, .3, { g: .6 }); clar(1593, 69, 3, .5); clar(1596, 74, 3, .55)
  ;[[1599, 78, 6], [1605, 76, 3], [1608, 74, 3], [1611, 78, 3]].forEach(([F, m, d]) => clar(F, m, d, .6)); clarL(1614, 81, 13, .65, { a: .004 }); bas(1614, 38, 12, .5); pno(1614, 69, 14, .45)
  ;[[1626, 71, 3], [1629, 69, 3], [1632, 66, 6], [1638, 64, 3], [1641, 61, 3]].forEach(([F, m, d]) => horn(F, m, d, .65)); hornL(1644, 62, 10, .65, { a: .004 })
  chord(pno, 1644, [38, 50, 57, 62, 66], 14, .5, {}, .2); bas(1644, 38, 10, .6) }
// ---- 1656 · it grows between them: on every breath a chord, a step higher each time, both of them in it; a heart under it that gets
//      louder; a roll. And the pick-up, by everybody
{ const ST = [[1656, 31, [55, 62, 67, 71], 71, 67, 24], [1680, 33, [57, 64, 69, 73], 73, 69, 24], [1704, 35, [59, 66, 71, 74], 74, 71, 24], [1728, 33, [57, 61, 64, 67, 73], 76, 73, 12]]
  ST.forEach(([F, b, ms, c, h, d], i) => { chord(strg, F, ms, d, .45 + .1 * i, { g: .8, env: s => .5 + .5 * clamp(s / .8), r: .05 }); bas(F, b, d * .8, .7 + .07 * i); clarL(F, c, d, .6 + .08 * i, { a: .004 }); hornL(F, h, d, .6 + .08 * i, { a: .004 }); if (i) chord(tbnL, F, [ms[0] - 12, ms[1] - 12], d, .4 + .1 * i) })
  for (let b = 0; b < 7; b++) hit('kick', 1656 + 12 * b, .35 + .08 * b); roll(1716, 1740, .08, .9); toms(1728, 1740, 9, .35, .9)
  for (const pl of [clar, tpt, horn]) { pl(1734, pl === horn ? 57 : 69, 3, .85); pl(1737, pl === horn ? 62 : 74, 3, .9) } }
// ---- 1740 · and out with it: the first bar with everybody, pulled out as it was when he went up the stem, so that its top note is the
//      frame the phone stops in the air (1772). There, so does all of it
{ const F0 = 1740, TOP = 1772, u = (TOP - F0) / 5; tune(F0, u, (F, m, d, e) => { const dd = e === 5 ? 4 : d, v = e === 5 ? 1 : .9; clar(F, m, dd, v); tpt(F, m, dd, v - .1); horn(F, m - 12, dd, v - .1); flu(F, m + 12, dd, v - .15); pno(F, m + 12, dd, v - .2); tbn(F, th3(m) - 12, dd, v - .2) }, 0, 8)
  band(F0, u, 0, 5, 1); hit('crash', F0, .95); chord(tbn, F0, [50, 57, 62], 4, .9); tuba(F0, 26, 5, 1); tuba(F0 + 4 * u, 33, 4, .9); for (let b = 0; b < 3; b++) clp(F0 + 2 * u * b, .6)
  // the top: everybody, short. And then nobody
  hit('kick', TOP, 1); hit('snare', TOP, .9); hit('crash2', TOP, .9, { env: s => Math.exp(-s * 7) }); tuba(TOP, 38, 4, 1); bas(TOP, 38, 5, .95); chord(pno, TOP, [50, 62, 66, 69], 5, .85) }
// ---- 1800 · the end. It comes down in silence and lands on somebody (the film's). The pen writes the title: the first bar, on the piano
//      alone; three of its notes are that somebody falling flat (1842), the phone landing (1848) and the stars (1854). It writes the
//      address: the answer, and the clarinet and the horn are in it; its notes are her sitting up (1872), taking the phone (1892) and
//      the shoot coming out of it (1907). The phone's three bells on the shoot, on its rising, and the last of them is the violet
//      opening, with the chord it has been asking for. And a full stop
{ const B1 = [[1824, 78, 12], [1836, 76, 6], [1842, 74, 6], [1848, 78, 6], [1854, 81, 18]]; for (const [F, m, d] of B1) pno(F, m, d + 6, .65, { g: 1.6 }); chord(pno, 1824, [50, 57], 22, .45, { g: 1.3 }); chord(pno, 1848, [45, 57, 62], 22, .45, { g: 1.3 }); bas(1824, 38, 20, .55); bas(1848, 33, 20, .55)
  const B2 = [[1872, 83, 6], [1878, 81, 6], [1884, 78, 8], [1892, 76, 8], [1900, 73, 7], [1907, 74, 13]]; for (const [F, m, d] of B2) { pno(F, m, d + 6, .66, { g: 1.6 }); clar(F, m - 12, d, .5); horn(F, th3(m) - 12, d, .45); if (F >= 1892) flu(F, m + 12, d, .5) }
  chord(pno, 1872, [43, 55, 62], 19, .42); chord(pno, 1892, [45, 57, 61, 64], 14, .42); chord(pno, 1907, [38, 50, 57], 12, .45); bas(1872, 31, 18, .55); bas(1892, 33, 13, .55); bas(1907, 38, 12, .6)
  bell(1907, 81, 30, .5, { pan: .3 }); bell(1915, 86, 30, .55, { pan: .3 }); bell(1920, 90, 40, .65, { pan: .3 })
  chord(pno, 1920, [38, 50, 57, 62, 66, 69, 74], 36, .6, { g: 1.1 }, .35); chord(strg, 1920, [62, 66, 69, 74, 78], 34, .4, { g: .7, env: s => clamp(s / .5), far: .6 }); bas(1920, 38, 24, .7); clarL(1920, 69, 26, .45, { a: .01 }); hornL(1920, 66, 26, .45, { a: .01 })
  bas(1931, 38, 6, .8); hit('rim', 1931, .6); pno(1931, 98, 5, .5) }

// ---------------------------------------------------------------------------------------------------- the room, and out
const n = Math.round((TOTAL / FPS + .02) * SR), mix2 = (parts, g) => { const L = new Float32Array(n), R2 = new Float32Array(n); parts.forEach((p, k) => { for (let i = 0; i < n; i++) { L[i] += p.l[i] * g[k]; R2[i] += p.r[i] * g[k] } }); return { l: L, r: R2 } }
const roomM = D.room(rvM, { size: .8, decay: 1.2, damp: .42 }), farM = D.room(hall, { size: 1.5, decay: 2.6, damp: .36, pre: .03 }), roomF = D.room(rv, { size: .7, decay: .9, damp: .48 }), farF = D.room(hallF, { size: 1.4, decay: 2.2, damp: .4, pre: .03 })
const GM = +(process.env.GM ?? .85), GF = +(process.env.GF ?? 1.3), M = mix2([mus, roomM, farM], [GM, .55 * GM, .5 * GM]), Fx = mix2([fx, roomF, farF], [GF, .5 * GF, .45 * GF])
// where the noises are loud the music steps back a little, quickly, and comes back
{ let e = 0; const up = Math.exp(-1 / (.004 * SR)), dn = Math.exp(-1 / (.16 * SR)); for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(Fx.l[i]), Math.abs(Fx.r[i])); e = x > e ? up * e + (1 - up) * x : dn * e + (1 - dn) * x; const g = 1 / (1 + .9 * Math.min(1, e * 2.5)); M.l[i] *= g; M.r[i] *= g } }
const L = new Float32Array(n), Rr = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = M.l[i] + Fx.l[i]; Rr[i] = M.r[i] + Fx.r[i] }
// every shot as loud as it is meant to be (dB), measured and set. That is where the film's quiet and loud come from: the two soundtracks the
// owner holds up are quiet for a third of their length and ten units apart between quiet and loud. Cuts in the sound are as hard as in the picture
const WANT = { comet: -27, bonk: -21, far: -23.5, flower: -22.5, tall: -25, up: -19.5, build: -17.5, ride: -14.5, orgy: -14, tight: -21.5, fly: -16.5, wall: -19, sides: -22.5, push: -16, voim: -19.5, other: -20, look: -25, swell: -17, plop: -15, end: -22.5 }
{ const gains = SHOTS.map(q => { const a = Math.round(q.at / FPS * SR), z = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let e = 0; for (let i = a; i < z; i++) e += (L[i] * L[i] + Rr[i] * Rr[i]) / 2; return clamp(10 ** (((WANT[q.id] ?? -20) - 10 * Math.log10(e / (z - a) + 1e-12)) / 20), .2, 4) }), xf = Math.round(.012 * SR)
  if (process.env.SHOW) console.log('gain by shot:', SHOTS.map((q, k) => q.id + ' x' + gains[k].toFixed(2)).join('  '))
  let k = 0; for (let i = 0; i < n; i++) { while (k < SHOTS.length - 1 && i >= Math.round(SHOTS[k + 1].at / FPS * SR)) k++; const cut = Math.round(SHOTS[k].at / FPS * SR), g = k > 0 && i - cut < xf ? lerp(gains[k - 1], gains[k], (i - cut) / xf) : gains[k]; L[i] *= g; Rr[i] *= g; M.l[i] *= g; M.r[i] *= g; Fx.l[i] *= g; Fx.r[i] *= g } }
// how wide. The instruments and the rooms are recorded wide; brought in by a quarter, towards how wide the other films are
{ const k = +(process.env.WIDE ?? .75), a = (1 + k) / 2, b2 = (1 - k) / 2; for (const [X, Y] of [[L, Rr], [M.l, M.r], [Fx.l, Fx.r]]) for (let i = 0; i < n; i++) { const l = X[i], r = Y[i]; X[i] = a * l + b2 * r; Y[i] = a * r + b2 * l } }
// how loud, and a ceiling. One gain for the whole film. Below half of full scale nothing is touched; what a hit sends above that is rounded
// off towards the ceiling (the tip of a drum stroke, a thousandth of a second long), at once and without the level around it being pulled
// down, so nothing pumps. It is done as a gain, the same on both sides and on the music and the noises, so that the two written out
// alone add up to the mix
{ const LOUD = +(process.env.LOUD ?? 1.12), CEIL = +(process.env.OUT ?? .84), KNEE = +(process.env.KNEE ?? .5), fo = Math.round(.25 * SR); let over = 0, most = 1
  for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(Rr[i])) * LOUD; let g = LOUD; if (a > KNEE) { const y = KNEE + (CEIL - KNEE) * Math.tanh((a - KNEE) / (CEIL - KNEE)); g *= y / a; if (y / a < .97) over++; most = Math.min(most, y / a) } if (i > n - fo) g *= (n - i) / fo; L[i] *= g; Rr[i] *= g; M.l[i] *= g; M.r[i] *= g; Fx.l[i] *= g; Fx.r[i] *= g }
  if (process.env.SHOW || process.env.CHECK) console.log(`ceiling: ${(100 * over / (TOTAL / FPS * SR)).toFixed(2)} % of the samples rounded off by more than a quarter of a dB, at most ${(-20 * Math.log10(most)).toFixed(1)} dB`) }
const out = process.argv[2] ?? 'mix10-resound.wav'; writeFileSync(out, D.wav(L, Rr)); if (process.argv[3]) writeFileSync(process.argv[3], D.wav(M.l, M.r)); if (process.argv[4]) writeFileSync(process.argv[4], D.wav(Fx.l, Fx.r))

// ---------------------------------------------------------------------------------------------------- what was made, in numbers
const db = x => (10 * Math.log10(x + 1e-12)).toFixed(1), rms = (A, B2, a, z) => { let q = 0; for (let i = a; i < z; i++) q += A[i] * A[i] + B2[i] * B2[i]; return q / (2 * Math.max(1, z - a)) }
console.log(out, (n / SR).toFixed(2) + ' s', 'cues', C.length, 'handled')
console.log('by shot, dB (mix | music | noises):\n' + SHOTS.map(q => { const a = Math.round(q.at / FPS * SR), z = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); return `${q.id.padEnd(7)} ${db(rms(L, Rr, a, z)).padStart(6)} | ${db(rms(M.l, M.r, a, z)).padStart(6)} | ${db(rms(Fx.l, Fx.r, a, z)).padStart(6)}` }).join('\n'))
// does every hit lie on its picture? For each frame where something hits: where, within 60 ms either side of the frame's own time, the
// sound begins. A beginning is a moment at which the level over the next few ms is at least three times what it was just before (above
// 1500 Hz: the next 4 ms against the 16 before; for what is low, a thud or a bass note, the whole sound: the next 10 ms against the 40
// before). Of the beginnings found the one nearest to the frame is given (ms, + is after the frame), with how many times louder it is
// there. Looked for in the music alone and in the noises alone, so that one cannot hide the other
if (process.env.SYNC) { const band = (A, B2, hi) => { const F1 = new SVF(), F2 = new SVF(), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = hi ? F1.run(A[i], 1500, .7).hp ** 2 + F2.run(B2[i], 1500, .7).hp ** 2 : A[i] ** 2 + B2[i] ** 2; return o }, S3 = { music: [band(M.l, M.r, 1), band(M.l, M.r, 0)], noises: [band(Fx.l, Fx.r, 1), band(Fx.l, Fx.r, 0)] }
  const E2 = (X, i0, w) => { let s = 0; for (let i = Math.max(0, i0); i < Math.min(n, i0 + w); i++) s += X[i]; return s / w }
  const begin = (X, t0, wn, wp) => { const ks = [], rs = []; for (let k = -2880; k <= 2880; k += 12) { ks.push(k); rs.push(E2(X, t0 + k, wn) / (E2(X, t0 + k - wp, wp) + 1e-9)) } let best = null; for (let i = 1; i < rs.length - 1; i++) if (rs[i] >= 3 && rs[i] >= rs[i - 1] && rs[i] >= rs[i + 1] && (best == null || Math.abs(ks[i]) < Math.abs(best[0]))) best = [ks[i], rs[i]]; return best ? [best[0] / 48, best[1]] : null }
  const both = ([hi, all], t0) => { const a = begin(hi, t0, 192, 768), b2 = begin(all, t0, 480, 1920); return !a ? (b2 ? [...b2, 'low'] : null) : !b2 || Math.abs(a[0]) <= Math.abs(b2[0]) + 2 ? [...a, ''] : [...b2, 'low'] }
  const HITS = [[4, 'the phone: first bell'], [60, 'the phone on his head'], [63, 'his legs go up'], [79, 'he comes down flat'], [81, 'the phone lands'], [99, 'the line comes out'], [171, 'the violet opens'], [184, 'he picks the line up'], [197, 'he plucks it'], [218, 'it twangs'], [248, 'he arrives at the flower'], [312, 'his hand on the flower'], [348, 'the flower goes'], [357, 'he lands, far off'], [422, 'he takes the phone'], [458, '"taller"'], [504, 'he goes up (first note)'], [524, 'the top (top note)'], [625, 'the line whips'], [630, 'it slaps down'], [633, 'first bulge (pick-up)'], [640, 'second bulge (pick-up)'], [648, 'the house (first note)'], [668, 'out of the house: one'], [672, 'two'], [676, 'three'], [696, 'the mountain (answer)'], [734, 'he takes hold'], [768, 'they let go'], [786, 'the rocket lights'], [798, 'a thing on the beat'], [810, 'the next'], [834, 'the tune again'], [882, 'and again'], [900, 'everything at once'], [950, 'the line is held'], [988, 'first tick'], [997, 'the line snaps'], [1032, 'the wall'], [1076, 'he falls over'], [1100, 'the phone lands'], [1142, 'his hands slip: one'], [1147, 'two'], [1181, 'he takes the phone'], [1200, 'he lands in what he made'], [1244, 'into the wall'], [1308, 'through'], [1322, 'he lands'], [1356, 'the phone on the other one'], [1381, 'the phone on the floor'], [1429, 'he takes it'], [1466, 'the first round'], [1500, 'a round'], [1536, 'his band'], [1587, 'he lands'], [1614, 'they see each other'], [1632, 'the knot'], [1656, 'first breath'], [1740, 'it bursts'], [1772, 'the phone stops (top note)'], [1824, 'the last hit'], [1842, 'she falls flat'], [1848, 'the phone lands'], [1872, 'she sits up (answer)'], [1892, 'she takes the phone'], [1907, 'the shoot'], [1915, 'it rises'], [1920, 'the violet opens'], [1931, 'the full stop']]
  console.log('where the sound begins, against the frame it belongs to (ms; + is after the frame; one frame is 41.7 ms):'); let worst = 0, nClear = 0, n5 = 0; const rows = []
  for (const [F, name] of HITS) { const t0 = Math.round(F / FPS * SR), r = Object.entries(S3).map(([k, X]) => [k, both(X, t0)]), clear = r.filter(x => x[1]).sort((a, b2) => Math.abs(a[1][0]) - Math.abs(b2[1][0]))[0]; if (clear) { worst = Math.max(worst, Math.abs(clear[1][0])); nClear++; if (Math.abs(clear[1][0]) <= 5) n5++ } rows.push({ frame: F, what: name, ms: clear ? +clear[1][0].toFixed(1) : null, in: clear ? clear[0] : null, times: clear ? +clear[1][1].toFixed(1) : null })
    console.log(`${String(F).padStart(5)}  ${name.padEnd(30)} ${r.map(([k, x]) => `${k} ${x ? (x[0] >= 0 ? '+' : '') + x[0].toFixed(1) + ' (x' + (x[1] < 100 ? x[1].toFixed(0) : '99+') + (x[2] ? ', low' : '') + ')' : 'no clear beginning'}`.padEnd(30)).join(' ')}`) }
  console.log(`${nClear} of ${HITS.length} hits have a clear beginning within 60 ms of their frame; ${n5} of them within 5 ms; the furthest: ${worst.toFixed(1)} ms`)
  if (process.env.SYNCJSON) writeFileSync(process.env.SYNCJSON, JSON.stringify(rows, null, 1)) }
if (process.env.PEAKS) { const top = (A, B2, name) => { const w = Math.round(SR / FPS), rows = []; for (let F = 0; F < TOTAL; F++) { let p = 0; for (let i = F * w; i < Math.min(n, (F + 1) * w); i++) p = Math.max(p, Math.abs(A[i]), Math.abs(B2[i])); rows.push([p, F]) } rows.sort((a, b2) => b2[0] - a[0]); const seen = []; const out = []; for (const [p, F] of rows) { if (seen.some(x => Math.abs(x - F) < 6)) continue; seen.push(F); out.push(`${F}:${p.toFixed(2)}`); if (out.length >= 14) break } console.log(name, 'loudest frames:', out.join('  ')) }; top(M.l, M.r, 'music '); top(Fx.l, Fx.r, 'noises') }
// is the file sound? Nothing at full scale, no step between two samples that a note could not make, the two sides in balance, no hum at 0 Hz
if (process.env.CHECK) { let clip = 0, dcL = 0, dcR = 0, eL = 0, eR = 0, eM = 0, eS = 0, pkOut = 0; const steps = []; for (let i = 0; i < n; i++) { pkOut = Math.max(pkOut, Math.abs(L[i]), Math.abs(Rr[i])); if (Math.abs(L[i]) > .985 || Math.abs(Rr[i]) > .985) clip++; dcL += L[i]; dcR += Rr[i]; eL += L[i] ** 2; eR += Rr[i] ** 2; eM += (L[i] + Rr[i]) ** 2 / 4; eS += (L[i] - Rr[i]) ** 2 / 4; if (i) { const d = Math.max(Math.abs(L[i] - L[i - 1]), Math.abs(Rr[i] - Rr[i - 1])); if (d > .3) steps.push([d, i]) } }
  steps.sort((a, b2) => b2[0] - a[0]); const seen = [], top = []; for (const [d, i] of steps) { const F = i / SR * FPS; if (seen.some(x => Math.abs(x - F) < 1)) continue; seen.push(F); top.push(`${F.toFixed(1)}:${d.toFixed(2)}`); if (top.length >= 12) break }
  // the longest stretch in which there is next to nothing to hear (below -60 dB), and where
  let run = 0, longest = 0, at = 0; const w = 480; for (let i = 0; i + w < TOTAL / FPS * SR; i += w) { let e = 0; for (let j = i; j < i + w; j++) e += L[j] ** 2 + Rr[j] ** 2; if (10 * Math.log10(e / w / 2 + 1e-12) < -60) { run++; if (run > longest) { longest = run; at = i - (run - 1) * w } } else run = 0 }
  console.log(`peak ${(20 * Math.log10(pkOut)).toFixed(2)} dBFS · samples at full scale: ${clip} · steps between two samples above 0.3: ${steps.length}, the largest by frame: ${top.join(' ') || 'none'} · left ${(10 * Math.log10(eL / n)).toFixed(1)} dB, right ${(10 * Math.log10(eR / n)).toFixed(1)} dB · side against middle ${(10 * Math.log10(eS / eM)).toFixed(1)} dB · offset ${(dcL / n).toExponential(1)} / ${(dcR / n).toExponential(1)} · longest silence ${(longest * w / SR).toFixed(2)} s from frame ${(at / SR * FPS).toFixed(0)}`) }
