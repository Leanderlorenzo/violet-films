// The boards: what is in each picture, said once; every hand draws it its own way.
// A sheet is 1920 wide. k is the height of a head.
import { pose, mirror, POSE } from './engine/poses.js'
import { spline, polar, mix2 } from './engine/k.js'
import { joints } from './engine/rig.js'
// puts a pose on a floor: the lowest bone of this body, in this hand's proportions, comes to lie on it
const on = (st, name, at, more = {}) => { const po = pose(name, at, more); if (at.floor != null) { const J = joints({ ...po, x: 0, y: 0 }, st.prop); let m = -1e9; for (const j of ['toeN', 'toeF', 'anN', 'anF', 'haN', 'haF', 'knN', 'knF', 'elN', 'elF', 'pel', 'chest']) if (J[j]) m = Math.max(m, J[j][1]); po.y = at.floor - m - (st.pad ?? .15) * po.k } return po }

const floor = (s, st, x0, x1, y, sd) => st.floor?.(s, x0, x1, y, sd)
const start = (s, st) => st.ground?.(s)

// a pose whose head comes to lie at a given place, whatever the hand's proportions
const headAt = (st, name, at, more = {}) => { const po = pose(name, { x: 0, y: 0, k: at.k }, more), J = joints(po, st.prop); po.x = at.x - J.hc[0]; po.y = at.y - J.hc[1]; return po }

export const BOARDS = [
  { id: 'white', at: '0:00', len: 6, see: 'Nothing. And him.', how: 'A sheet with nothing on it but somebody on his back, low and to the left, one foot on the other knee. The foot wags. Six seconds of that.',
    draw(s, st) { start(s, st); floor(s, st, 250, 640, 990, 1); st.figure(s, on(st, 'back', { x: 430, floor: 990, k: 24, sd: 3 })) } },
  { id: 'him', at: '0:06', len: 4, see: 'Not sad. Just nothing to do.', how: 'Close, along the floor. He rolls onto his belly, chin in his hand, calves in the air. Two thirds of the picture are his; the last third is empty, and that is where he looks.',
    draw(s, st) { start(s, st); floor(s, st, 90, 1260, 944, 2); st.figure(s, on(st, 'belly', { x: 500, floor: 944, k: 104, sd: 5 })) } },
  { id: 'say', at: '0:10', len: 3, see: 'He says it.', how: 'One arm goes out, lazily. The word is small. Where the finger points, far across the empty sheet: a dot.',
    draw(s, st) { start(s, st); floor(s, st, 90, 760, 986, 3); const r = st.figure(s, on(st, 'point', { x: 300, floor: 986, k: 54, sd: 7 }, { aN: [-13, -13, -13], say: 1 })), h = r.J.hc; st.word(s, 'a flower', h[0] + 54 * .9, h[1] - 54 * 1.5, 30, { sd: 3 }); st.dot(s, 1612, 980, 4.5) } },
  { id: 'grows', at: '0:13', len: 3, see: 'It draws itself.', how: 'A stem, two leaves, a head. Nobody holds the pen. He is already on his way over, on all fours.',
    draw(s, st) { start(s, st); floor(s, st, 520, 1720, 986, 4); st.figure(s, on(st, 'crawl', { x: 700, floor: 986, k: 54, sd: 9 })); st.flower(s, { x: 1612, y: 986, h: 180, r: 25, sd: 4 }) } },
  { id: 'nose', at: '0:16', len: 4, see: 'It looks back.', how: 'As near as he can get: chin on both fists, eyes level with it. It turns its head to him. Hold. Everything right of the flower stays empty.',
    draw(s, st) { start(s, st); floor(s, st, -40, 1420, 938, 5); const po = on(st, 'nose', { x: 180, floor: 938, k: 150, sd: 11 }), J = joints(po, st.prop); st.figure(s, po); st.flower(s, { x: J.hc[0] + 2.75 * 150, y: 938, h: 938 - J.hc[1] - 10, r: 56, lean: -14, sd: 6, head: 12 }) } },
  { id: 'taller', at: '0:20', len: 3, see: 'taller', how: 'It ducks first, six pictures. Then it goes: straight up and out of the picture, and the tall letters go with it. The draught knocks him over.',
    draw(s, st) { start(s, st); floor(s, st, 360, 1400, 986, 6); st.figure(s, on(st, 'bowled', { x: 600, floor: 986, k: 52, sd: 13 }, { say: 1 })); st.word(s, 'taller', 800, 700, 40, { sd: 5, tall: 3.3 }); st.flower(s, { stem: spline([[1190, 986], [1184, 700], [1196, 380], [1190, -80]]), r: 24, sd: 8, leaves: 2 }) } },
  { id: 'howtall', at: '0:23', len: 3, W: 1920, H: 3240, tall: 1, see: 'How tall?', how: 'The camera goes up the stem: white, white, white, and the head of the flower very small at the top. He sits at its foot with his head tipped all the way back.',
    draw(s, st) { start(s, st); floor(s, st, 640, 1300, 3146, 7); st.figure(s, on(st, 'sit', { x: 800, floor: 3146, k: 36, sd: 15 })); st.flower(s, { stem: spline([[1030, 3146], [1022, 2400], [1040, 1500], [1028, 800], [1036, 420]]), r: 30, sd: 9, leaves: 2 }) } },
  { id: 'metoo', at: '0:26', len: 3, see: 'Me too.', how: 'He looks at his own feet. Then his legs go as well. Three lines leave the picture at the top: a stem and two legs.',
    draw(s, st) { start(s, st); floor(s, st, 520, 1320, 1012, 8); st.flower(s, { stem: spline([[1100, 1012], [1094, 600], [1104, 200], [1100, -80]]), r: 24, sd: 10, leaves: 2 }); const L = (1012 - 70) / 50 / 2; st.figure(s, on(st, 'stand', { x: 760, floor: 1012, k: 50, sd: 17 }, { len: { th: L, sh: L }, lN: [87, 91, 0], lF: [93.5, 90, 0] })) } },
  { id: 'upthere', at: '0:28', len: 4, see: 'And then another.', how: 'Up there the two are nose to nose again, and there is far more room than below. He points into it. A second dot.',
    draw(s, st) { start(s, st); const k = 190, po = headAt(st, 'hold', { x: 640, y: 500, k }, { sd: 19, sp: [-90, -88], nk: -86, hd: -80, aN: [9, 7, 7], aF: [88, 96, 90], hand: { N: 'point' }, order: ['aF', 'T', 'neck', 'head', 'aN'] }); st.flower(s, { stem: spline([[905, 1160], [912, 800], [900, 470]]), r: 66, sd: 11, leaves: 0, head: 20 }); st.figure(s, po); st.dot(s, 1716, 772, 6) } },
]
// the key picture of the last third: his side and her side, and the one thing between them
export const KEY = { id: 'yours', at: '0:58', see: 'yours.', how: 'Left and right. He is down on one knee and holds the tall flower out; its stem goes over the whole empty middle and the head stops in front of her face. She has been lying there the way he did.',
  draw(s, st) { start(s, st); floor(s, st, 120, 640, 940, 9); floor(s, st, 1240, 1850, 940, 10)
    const hp = on(st, 'give', { x: 300, floor: 940, k: 60, sd: 21 }), hj = joints(hp, st.prop), a = hj.haN, sp = mirror(on(st, 'belly', { x: 0, floor: 940, k: 60, sd: 23 })); sp.x = 1610; const sj = joints(sp, st.prop), b = [sj.hc[0] - 118, sj.hc[1] + 6]
    st.flower(s, { stem: spline([[a[0] - 26, a[1] + 4], [a[0] + 130, a[1] - 170], [mix2(a, b, .5)[0] - 20, 290], [b[0] - 110, 470], b]), r: 30, sd: 12, leaves: 1, head: 30 })
    st.figure(s, hp); st.figure(s, sp, 'she'); st.word(s, 'yours.', 700, 700, 34, { sd: 7 }) } }
// what the art direction pages show beside the storyboard: the tool, the people, the flower, the hand it writes
export const EXTRA = [
  { id: 'marks', W: 1920, H: 1080, draw(s, st) { start(s, st); st.sample(s) } },
  { id: 'body', W: 1920, H: 860, draw(s, st) { start(s, st); floor(s, st, 120, 1800, 760, 31); st.figure(s, on(st, 'stand', { x: 300, floor: 760, k: 74, sd: 33 })); st.figure(s, on(st, 'sit', { x: 760, floor: 760, k: 74, sd: 35 })); st.figure(s, mirror(on(st, 'belly', { x: 1480, floor: 760, k: 74, sd: 37 })), 'she') } },
  { id: 'flowers', W: 1920, H: 1080, draw(s, st) { start(s, st); floor(s, st, 160, 1760, 960, 41); st.flower(s, { x: 360, y: 960, h: 150, r: 24, sd: 2 }); st.flower(s, { x: 900, y: 960, h: 520, r: 96, sd: 5, lean: 26, head: 14 }); st.flower(s, { stem: spline([[1500, 960], [1492, 500], [1506, -60]]), r: 30, sd: 8, leaves: 2 }) } },
  { id: 'aa', W: 1920, H: 1260, draw(s, st) { start(s, st); st.word(s, 'Aa', 150, 520, 190, { sd: 3 }); st.word(s, 'abcdefghijklm', 720, 330, 62, { sd: 5 }); st.word(s, 'nopqrstuvwxyz', 720, 560, 62, { sd: 6 }); st.word(s, 'said once and not corrected', 150, 900, 58, { sd: 8 }); st.word(s, 'a flower. taller. yours.', 150, 1120, 58, { sd: 9 }) } },
  { id: 'scale', W: 1920, H: 1260, draw(s, st) { start(s, st); st.word(s, 'taller', 150, 520, 150, { sd: 7, tall: 1.5 }); st.word(s, 'a flower', 150, 860, 74, { sd: 11 }); st.word(s, 'yours.', 150, 1120, 40, { sd: 12 }) } },
  { id: 'title', W: 1920, H: 1080, draw(s, st) { start(s, st); floor(s, st, 240, 1700, 820, 51); st.word(s, 'yours.', 330, 800, 170, { sd: 14 }); st.flower(s, { x: 1500, y: 820, h: 470, r: 70, sd: 15, lean: -30, head: 10 }) } },
  // two loops for the hands that have their motion from a film
  { id: 'boilloop', W: 1920, H: 1080, draw(s, st, f = 0) { s.boil = f; start(s, st); floor(s, st, 90, 1260, 944, 2); st.figure(s, on(st, 'belly', { x: 500, floor: 944, k: 104, sd: 5 })); st.flower(s, { x: 1500, y: 944, h: 300, r: 44, sd: 6 }); s.boil = 0 } },
  { id: 'growloop', W: 1920, H: 1080, draw(s, st, f = 0) { start(s, st); const t = Math.min(1, f / 10), e = 1 - (1 - t) ** 3, h = 150 + 1300 * e, lean = -260 * e * e; floor(s, st, 360, 1500, 986, 6); st.figure(s, on(st, 'nose', { x: 380, floor: 986, k: 70, sd: 11 })); st.flower(s, { stem: spline([[1190, 986], [1190 + lean * .1, 986 - h * .5], [1190 + lean, 986 - h * (1 - .25 * e * e)]]), r: 26 + 50 * e, sd: 8, leaves: 1, dark: f > 12 ? 1 : 0 }) } },
]
export const TESTS = {
  poses(s, st) { start(s, st); const k = 46; let i = 0; for (const n of Object.keys(POSE)) { const x = 330 + (i % 5) * 360, y = 400 + Math.floor(i / 5) * 480; st.figure(s, pose(n, { x, y, k, sd: i + 1 })); i++ } },
  flower(s, st) { start(s, st); st.flower(s, { x: 400, y: 900, h: 300, r: 60, sd: 2 }); st.flower(s, { x: 900, y: 900, h: 120, r: 22, sd: 5 }); st.flower(s, { x: 1400, y: 1000, h: 860, r: 40, lean: 60, sd: 8 }); st.word(s, 'a flower', 180, 300, 60, { sd: 3 }); st.word(s, 'taller', 1000, 420, 90, { sd: 4, tall: 1.6 }) },
}
export const ALL = [...BOARDS, KEY, ...EXTRA]
export function draw(s, st, id, { k = 1, f = 0 } = {}) {
  const b = ALL.find(b => b.id === id), t = TESTS[id]; if (!b && !t) throw new Error('no board ' + id)
  s.begin(st, { k, W: b?.W ?? 1920, H: b?.H ?? 1080, sd: id.length * 7 + id.charCodeAt(0) }); (b ? b.draw : t)(s, st, f); s.end()
}
