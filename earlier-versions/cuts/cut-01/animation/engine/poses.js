// How he lies, sits, points and stands. Angles are degrees on the sheet: 0 right, 90 down, 180 left, 270 (or -90) up.
// Every pose is made for somebody whose face looks right; mirror() turns them round.
export const POSE = {
  // on the back, head to the left, one knee up and the other leg laid across it: nothing to do, and fine with it
  back: { face: 1, sp: [181, 177], nk: 172, hd: 168, aN: [8, -38, -20], aF: [186, 176, 170], lN: [-62, 74, 0], lF: [-50, -8, -78], order: ['aF', 'T', 'neck', 'head', 'lN', 'lF', 'aN'] },
  // on the belly, head to the right, chin in one hand, calves in the air
  belly: { face: 1, sp: [-4, -24], nk: -50, hd: -66, aN: [80, -74, -70], aF: [58, 4, 0], lN: [180, -74, -150], lF: [181, -104, -172], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // the same, and one arm goes out: there
  point: { face: 1, sp: [-5, -28], nk: -46, hd: -58, aN: [-27, -27, -27], aF: [72, 2, 0], lN: [180, -70, -150], lF: [181, -110, -172], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'], hand: { N: 'point' } },
  // on all fours, going there
  crawl: { face: 1, sp: [7, 3], nk: -30, hd: -50, aN: [82, 94, 12], aF: [102, 86, 12], lN: [104, 178, 172], lF: [76, 176, 172], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // flat out, chin on both fists, as near to it as he can get
  nose: { face: 1, sp: [-3, -17], nk: -40, hd: -74, aN: [66, -80, -80], aF: [60, -72, -72], lN: [180, -60, -140], lF: [181, -118, -176], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // blown over backwards: shoulders on the floor, everything else in the air
  bowled: { face: 1, sp: [-134, -140], nk: -152, hd: -176, aN: [-98, -76, -70], aF: [-150, -118, -110], lN: [-42, -54, -140], lF: [-18, -30, -116], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // sitting, leaning back on the hands, head tipped all the way back
  sit: { face: 1, sp: [-102, -98], nk: -112, hd: -158, aN: [118, 98, 170], aF: [128, 104, 170], lN: [-24, 38, -72], lF: [-8, 22, -76], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // standing, looking up
  stand: { face: 1, sp: [-90, -90], nk: -92, hd: -128, aN: [96, 86, 90], aF: [84, 92, 90], lN: [86, 92, 0], lF: [96, 90, 0] },
  // standing with the flower held like a staff
  hold: { face: 1, sp: [-90, -92], nk: -86, hd: -84, aN: [40, -52, -70], aF: [88, 96, 90], lN: [84, 92, 0], lF: [98, 90, 0] },
  // kneeling, holding it out
  give: { face: 1, sp: [-88, -80], nk: -78, hd: -82, aN: [-8, -3, 0], aF: [10, 5, 0], lN: [-6, 90, 0], lF: [98, 178, 174], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
}
export const mirror = p => { const m = a => 180 - a, o = { ...p, face: -(p.face ?? 1), sp: p.sp.map(m), nk: m(p.nk), hd: m(p.hd) }; for (const s of ['aN', 'aF', 'lN', 'lF']) if (p[s]) o[s] = p[s].map(m); return o }
export const pose = (name, at, more = {}) => ({ ...POSE[name], ...at, ...more })
