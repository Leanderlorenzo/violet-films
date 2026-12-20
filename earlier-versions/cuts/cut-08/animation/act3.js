// III · The line catches. A close shot follows the rider. After hitting the wall he backs up,
// sets himself like a sprinter, and drives the phone through.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { phone, wallPath, bump, spike, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, skull, bone, eye, arrow, cross, star, head } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, sunThing } from './engine/things.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, cue, legTo, armTo, tail } from './kit.js'
import { worldAt, beatOf, scenery } from './act2.js'
import { rider, riderPo, turnPose, RIDE } from './rocketeer.js'
import { BASE, WY, lying, leftOf } from './side.js'

const knotW = (s, p, r) => { const c = Math.cos(r * RAD), sn = Math.sin(r * RAD); for (const d of [-9, 9]) ln(s, circle(p[0] + d * c, p[1] + d * sn, 13, 58, 14, 0, r), { sd: 15 + d, drift: .3 }) }
const ORD = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], HST = 3.7347, LEG = 3.45      // how high his hips are when he stands, and how long his legs are, in heads
export function addAct3({ shot }) {
  // 10 · all of it at once, and he goes through the middle of it on his rocket, upwards. Everything slams in two pictures apart and none of it stops moving
  const KO = 56, ZO = 1.05 * KO / 40, rkO = f => ({x:-520 + 87*f, y:912-21*f, r:-13.57})
  const SEATO = f => ({ ...RIDE, sp: [-78, -66], nk: -66, hd: -62 + 22 * Math.sin(f / 4), aF: [-66 + 12 * Math.sin(f / 2), -94, -90], aN: [150, 190, 190], gaze: [.06, -.12 + .2 * Math.sin(f / 5)], mouth: 'O' })
  shot('orgy', 30, (s, st, f) => { const D = drawer(s, st), inn = i => 1 - E.back(clamp((f - i * 2) / 10)), bt = Math.floor(f / 6), bp = 1 + .06 * beatOf(f)          // bp: all of it jumps on every beat
    D.field(spline([[380, 300], [820, 150], [1260, 260], [1400, 600], [1100, 880], [580, 900], [320, 640]], true, 6), 'pink', { dir: 78, w: 90, sd: 3 }); for (const [i, [dx, dy, L]] of [[640, 890, 150], [820, 880, 90], [1040, 860, 200]].entries()) D.drip(dx, dy, L * clamp(f / 30), 'pink', 90 + i)
    { const Q = [[1180, -20], [1940, -20], [1940, 470], [1500, 560], [1220, 420]]; D.wash(Q, 'sky', { sd: 4, a: .7, edge: .4, mottle: .8 }); D.paint(Q, 'sky', { dir: 8, w: 54, sd: 5, cover: .5, dry: .95 }) }
    D.field(spline([[980, 690], [1500, 570], [1960, 610], [1990, 1120], [1040, 1120]], true, 5), 'orange', { dir: -6, w: 66, sd: 7 }); D.wash([[-20, 780], [520, 740], [780, 900], [700, 1100], [-20, 1100]], 'ochre', { sd: 9 })
    mountains(D, { x: -160 - 500 * inn(0), y: 1260 + 30 * Math.sin(f / 9), s: 1.15 * bp, r: -7 + 2 * Math.sin(f / 13) }, 23); cow(D, { x: 1900 - f * 3, y: 70 - 700 * inn(1), s: 1.6 * bp, r: 180 + 9 * Math.sin(f / 10) }, 29)
    sunflower(D, { x: 150, y: 1520 + 900 * inn(2), s: 3.3 * bp, r: 6 + 5 * Math.sin(f / 7), sq: 1 + .05 * Math.sin(f / 3) }, 33, { h: 430, r: 64, bend: 40 })
    giraffe(D, { x: 560 + f * 1.6, y: 1330 - f * 2.2 + 900 * inn(3), s: 1.5 * bp, r: 52 + 3 * Math.sin(f / 8) }, 37, { neck: 760, knotAt: .5 }); const hp = Math.abs(Math.sin(TAU * f / 24)); house(D, { x: 1400 + 800 * inn(4) - f * 1.5, y: 1100 - 46 * hp, s: 1.5 * bp, lean: .16 + .06 * Math.sin(TAU * f / 24), sq: 1.1 - .08 * hp }, 19, { legs: 1, smoke: 2 })
    dancer(D, { x: 1010, y: 560 - 26 * Math.abs(Math.sin(TAU * f / 24)) + 700 * inn(5), s: 1.9 }, bt, 25); dancer(D, { x: 1500, y: 520 - 26 * Math.abs(Math.cos(TAU * f / 24)) + 700 * inn(6), s: 1.7, f: -1 }, bt + 1, 28)
    for (const [i, [bx, by, r, k]] of [[800, 950, -8, 1.3], [1060, 968, 6, 1.1]].entries()) skull(D, { x: bx, y: by - 16 * Math.abs(Math.sin(f / 4 + i)), s: k, r: r + 10 * Math.sin(f / 5 + i) }, 35 + i); for (const [i, [bx, by, r]] of [[940, 1030, -14], [1250, 1010, 9]].entries()) bone(D, { x: bx, y: by, s: 1.3, r: r + f * 9 * (i ? 1 : -1) }, 41 + i)
    head(D, { x: 60, y: 870 + 300 * inn(7), s: .72, r: -6 }, 17); sunThing(D, { x: 1700, y: 150 - 400 * inn(3), s: (1 + .06 * Math.sin(f / 4)) * bp }, 61); eye(D, { x: 1500, y: 330, s: 1.3, r: 10 }, 53)
    for (const [i, [ax, ay, k, r, c]] of [[1040, 330, 1.5, -12, 'blue'], [300, 980, 1.4, 4, 'red']].entries()) arrow(D, { x: ax + 30 * Math.sin(f / 4 + i), y: ay, s: k, r }, 57 + i, c); for (const [i, [cx, cy, c]] of [[980, 150, 'red'], [1180, 470, 'black'], [520, 700, 'red'], [1880, 560, 'red']].entries()) (i % 2 ? star : cross)(D, { x: cx, y: cy, s: 1.6 * (1 + .3 * Math.sin(f / 2 + i)) }, 63 + i, c)
    if (f > 8) { D.splat(1260, 640, 150, 'pink', 71, 22); D.splat(700, 240, 120, 'orange', 73, 16); D.splat(1640, 860, 130, 'black', 75, 18) }
    // him, through the middle of it, and his line round everything
    const q = rkO(f), J = J_(st, riderPo({ ...q, z: ZO, k: KO, pose: SEATO(f) }).po), ph = polar(J.haN, J.hdirN + 180, KO * .9), w = 40 * Math.sin(f / 5), v = 40 * Math.cos(f / 6)
    ln(s, part(spline([ph, [J.hc[0] - 300 + w, J.hc[1] - 150], [J.hc[0] + 40, J.hc[1] - 300 + v], [J.hc[0] + 420 - w, J.hc[1] - 130], [J.hc[0] + 360, J.hc[1] + 230 + v], [J.pel[0] + 60 + w, J.pel[1] + 400], [J.pel[0] - 380, J.pel[1] + 330 - v], [J.pel[0] - 560 + w, J.pel[1] - 20], [J.pel[0] - 300, J.pel[1] - 270 + v], [J.pel[0] + 120, J.pel[1] - 360], [1500, 600 + w], [1960, 520]]), prog(f, 0, 30, 'out')), { sd: 61 })
    rider(s, { ...q, z: ZO, k: KO, f, fire: 430 + 90 * Math.sin(f * 1.7), pose: SEATO(f) }) })
  cue('orgy', 0, 'roar', { d: 30, big: 1 }); for (let i = 0; i < 8; i++) cue('orgy', i * 2, 'slam', { n: i }); cue('orgy', 20, 'whee', { up: 1 })

  // The spool runs out at a fixed pin. Stay in the wide until the silhouettes have separated.
  const KW=40, GW=G-6, TAUT=64, VW=148, PIN=50, XA=VW*PIN-268, YRW=548, floorY=GW, XT1=VW*TAUT
  const holdT=f=>{
    const turn=sstep((f-19)/9)*(1-sstep((f-41)/8)), brace=sstep((f-48)/14)
    return {...RIDE,sp:[-71-28*turn+19*brace,-63-37*turn+20*brace],hd:-64-62*turn+19*brace,nk:-69-31*turn+18*brace,
      aN:mixV(RIDE.aN,[136,167,167],brace),aF:mixV([-54,-79,-80],[44,90,100],sstep((f-12)/11)),gaze:[.1-.52*turn,.12*turn],eyeR:1+.6*brace,mouth:brace>.1?'O':'o'}
  }
  const seat=riderPo({x:XT1,y:YRW,z:1.12,k:KW,pose:holdT(TAUT)}).po
  const thT=g=>Math.atan2(-56+3.9*g,VW)/RAD
  const FLYP = (th, fl) => ({ face: 1, sp: [th, th], nk: th, hd: th - 24, aN: [th + 175 - fl * .4, th + 183 - fl * .6, th + 180], aF: [th + 186 + fl * .4, th + 178 + fl * .6, th + 180], lN: [th + 175 + fl * .6, th + 183 + fl, th + 180], lF: [th + 186 - fl * .6, th + 177 - fl, th + 180] })
  shot('tight',78,(s,st,f)=>{
    const g=f-TAUT, z=1-.505*sstep((f-4)/46), X=VW*f
    const tracking=1060-178*sstep((f-8)/28)+421*sstep((f-44)/26)+7*Math.max(0,g)
    const cam=X-tracking/z, topY=493-44*sstep((f-8)/40), D=drawer(s,st)
    inset(s,{x:0,y:topY-YRW*z,z},()=>{
      const path=t=>[VW*t,YRW], gx=Math.min(X-268,XA)-cam
      scenery(s,f,X,cam,0,path,-12,42,7,1920/z)
      const base=[gx,floorY]
      if(gx>-30) ln(s,[[-900,floorY],base],{sd:83})
      // Moving slip lines, always parallel to travel.
      for(let j=0;j<27;j++){
        const x=4070-((f*(175+110*hash2(j,5))+j*691)%4900), y=-290+hash2(j,3)*1570
        if(Math.abs(y-YRW)<220)continue
        const L=180+550*hash2(j,9)
        ln(s,[[x,y],[x+L,y+1]],{sd:130+j,w:st.pen*(.41+.45*hash2(j,14)),once:1,drift:.2})
      }
      for(let j=0;j<8;j++){
        const a=4*Math.floor(Math.min(f,TAUT-1)/4)-4*j, age=f-a
        if(age<24)D.knot([VW*a-cam-55,YRW-1.6*age],(11+age*1.8)*clamp((24-age)/6),['graphite','grey','orange'],{sd:600+a,n:3})
      }
      const recoil=sstep(g/12), stop=clamp(g/2)
      const rx=Math.min(X,XT1)-cam+95*Math.sin(stop*Math.PI*.5)-550*recoil,
        ry=YRW+320*recoil, rot= -24*sstep(g/4)+43*sstep((g-4)/8)
      const R=rider(s,{x:rx,y:ry,r:rot,z:1.12,k:KW,f,fire:g<0?522:g<3?516*(1-g/3):0,pose:holdT(f),he:g<=0})
      const tl=R.at(0,34)
      let top=R.top
      if(g>0){
        const u=sstep(g/4), po={...mixPose(seat,FLYP(thT(g),5*Math.sin(g*.8)),u),
          ...sq(st,1+.62*u,{th:1.75*(1+.4*u),sh:1.7*(1+.4*u)}), mouth:'O',eyeR:1.4,order:ORD,
          x:seat.x+VW*g-cam,y:seat.y-56*g+1.95*g*g,k:KW,sd:21}
        const r=fig(s,po)
        top=held(s,st,r.J,'N',{size:1,turn:180}).top
        if(g>=3)tail(s,r.J.toeN,thT(g),Math.min(720,80*g),{n:6,gap:13,sd:90,spread:.12})
      }
      knotW(s,tl,rot)
      const drawLine=(Q,sd,w=1)=>ln(s,Q,{sd,drift:.24,w:st.pen*w})
      if(g<=0)drawLine(spline([top,[top[0]-40,top[1]+60],[tl[0]+8,tl[1]-56],tl]),12)
      else{
        const Q=[top]
        for(let j=1;j<=18;j++){const u=j/18;Q.push([lerp(top[0],tl[0],u),lerp(top[1],tl[1],u)+60*Math.sin(u*Math.PI)*Math.sin(u*10-g*.7)])}
        drawLine(Q,12)
      }
      const tight=clamp((f-PIN)/(TAUT-PIN)), lift=sstep(tight), drop=sstep((g-1)/11)
      if(f>=PIN){
        const sz=1.25*sstep((f-PIN+1)/3)
        D.knot(base,31*sz,['red','graphite','orange'],{sd:782,n:6})
        for(const d of [-1,1])drawLine([[gx-31*sz,floorY-40*d*sz],[gx+31*sz,floorY+40*d*sz]],94+d,1.3)
      }
      const pts=[]
      for(let i=0;i<=65;i++){
        const u=i/65,bend=Math.sin(Math.PI*u)
        const x=lerp(gx,tl[0],u)+bend*(1-lift)*(220*Math.cos(4*u)+105)
        const y=lerp(floorY,tl[1],u**(1+2*(1-lift)))+bend*(84*(1-lift)+375*drop)+
          Math.sin(TAU*u)*Math.sin(Math.PI*clamp(g/5))*47
        pts.push([x,Math.min(floorY,y)])
      }
      drawLine(pts,11,1+.35*lift)
      for(let j=0;j<4;j++){
        const p=pts[13+13*j], age=g+9-j*2
        if(age>=0&&g<=2)for(const d of [-1,1])drawLine([[p[0]+d*6,p[1]+d*19],[p[0]+d*14,p[1]+d*(54+4*age)]],120+2*j+d)
      }
      if(g>=0&&g<6)ticks(s,st,tl,92,168+40*g,12,{a0:48,a1:315,sd:69,jit:.38})
    })
  })
  cue('tight',0,'roar',{d:TAUT,big:1}); cue('tight',23,'look',{d:7})
  cue('tight',PIN,'clack'); cue('tight',PIN,'tense',{d:TAUT-PIN}); cue('tight',50,'gasp')
  for(let i=0;i<4;i++)cue('tight',TAUT-9+i*2,'tick',{n:i})
  cue('tight',TAUT,'twang',{big:1,tight:1});cue('tight',TAUT,'buck')
  cue('tight',TAUT+1,'fling',{d:13,fast:1});cue('tight',TAUT+4,'clatter',{d:9})

  // 11b · and close: he, through the air, as fast as anything in this film goes, and long and thin with it. What goes past goes past as streaks.
  //       He sees the wall before we do
  const KF = 104, YF = 548
  shot('fly', 24, (s, st, f) => { const k = KF, D = drawer(s, st), see = prog(f, 13, 16, 'outX'), th = -1 + f * .19, x0 = 706+8*f, y0 = YF - 1.4*f + .16*f*f, wx = 1920 + 430 * (22.6 - f)
    // what he made, far behind and going fast: smears of it, never the same twice
    const KEYS = ['pink', 'orange', 'sky', 'yellow', 'lav', 'ochre', 'red'], b2 = f >> 1; for (let i = 0; i < 7; i++) { const y = 70 + hash2(i, b2 + 3) * 940, x = -200 + hash2(i, b2 + 5) * 1500, l = 500 + 900 * hash2(i, b2 + 7); if (Math.abs(y - y0) < 150) continue; D.streak([[x, y], [x + l * .5, y + 6 * (hash2(i, b2) - .5)], [x + l, y]], KEYS[(i + b2) % KEYS.length], { w: 10 + 34 * hash2(i, b2 + 9), sd: 40 + i + b2 * 7 }) }
    for (let i = 0; i < 26; i++) { const y = 30 + hash2(i, f * 3 + 1) * 1020, x = -300 + hash2(i, f * 3 + 2) * 2200, l = 240 + 700 * hash2(i, f * 3 + 4); if (Math.abs(y - y0) < 110 && x < x0 + 5 * k) continue; ln(s, [[x, y], [x + l, y]], { sd: 600 + i, drift: .2, once: 1, w: st.pen * (.4 + .7 * hash2(i, 9)) }) }
    // he: three of him, each thinner than the one in front
    const pose = { ...FLYP(th, 5 * Math.sin(f * .74)), ...sq(st, 1.78, { th: 1.75 * 1.5, sh: 1.7 * 1.5, head: 1.2 + .1 * see, headW: .72 }), gaze: [.12, 0], mouth: 'O', eyeR: 1.25 + .6 * see, order: ORD }
    fig(s, { ...pose, ghost: 1, x: x0 - 3.4 * k - 20 * Math.sin(f * 1.3), y: y0 + 8 * Math.cos(f * 1.7), k, sd: 25 })
    const r = fig(s, { ...pose, x: x0, y: y0, k, sd: 21 }), top = held(s, st, r.J, 'N', { size: 1.0, turn: 180 }).top
    tail(s, [r.J.toeN[0] - 40, r.J.toeN[1]], th, 900, { n: 9, gap: 26, sd: 90, spread: .1, w: 1.1 })
    ln(s, spline([top, [top[0] - 260, top[1] + 40 + 30 * Math.sin(f * .9)], [top[0] - 620, top[1] - 20 + 40 * Math.sin(f * .8 + 1)], [top[0] - 1000, top[1] + 30 + 40 * Math.sin(f * .7 + 2)], [-200, top[1] + 60]], false, 8), { sd: 12 })
    if (see > 0 && f < 20) { const h = r.J.hc; for (const [i, a] of [-52, -28, -6].entries()) ln(s, [polar(h, a, k * .82), polar(h, a, k * (1.0 + .26 * see))], { sd: 70 + i, drift: .2, once: 1 }) }
    if (wx < 2000) wall(s, st, wallPath(1080, wx), { sd: 30 }) },
  { cam: f => ({ x: 960 + 5 * Math.sin(f * 2.9), y: 540 + 4 * Math.cos(f * 3.7), z: 1 }) })
  cue('fly', 0, 'fling', { d: 23, fast: 1, close: 1 }); cue('fly', 14, 'gasp')

  // 11c · the wall. He is there in six pictures. Head first, flat on to it like something thrown at a window: he stays, sticking out of it, and twangs.
  //       Then he hangs, slides down it, and comes off it like a tree
  const WXW = 6000, IMP = 6, DROOP = IMP + 13, SLIDE = IMP + 22, STOOD = IMP + 30, FALL = IMP + 32, THUD = IMP + 44, YI = 446, CAMW = WXW - 1500
  const headW = f => { const u = Math.min(1, f / IMP); return [lerp(WXW - 820, WXW - .3 * KW, u), YI - 70 * (1 - u) ** 2] }, tanW = f => { const a = headW(f - .5), b = headW(f + .5); return Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }
  const flyW = f => { const th = tanW(Math.min(f, IMP - .5)); return pin({ ...FLYP(th, 7 * Math.sin(f * 1.9)), ...sq(st, 1.6, { th: 1.75 * 1.35, sh: 1.7 * 1.35 }), gaze: [.1, 0], mouth: 'O', eyeR: 1.6, order: ORD }, headW(f), KW, 21) }
  // on the wall: his head is where it hit, and everything else hangs on that
  const TH1 = tanW(IMP - .5), YS = GW - 7.185 * KW, HN = [WXW - 3, YI - 1.9 * KW], HF = [WXW - 3, YI + 1.5 * KW], F0 = [WXW - 10, GW], PH0 = J_(st, flyW(IMP - 1)).haN
  const stuckW = f => { const g = f - IMP, k = KW; let po, hc, hn = HN, hf = HF, stick = 1
    if (f < DROOP) { const q = kf(g, [[0, 1.3], [1, .82, 'lin'], [3, .42, 'out'], [6, 1.24, 'outX'], [9, .95, 'io'], [12, 1, 'io']]), hq = kf(g, [[0, .78], [2, .46, 'out'], [6, .66, 'io'], [13, .74, 'io']]), fold = kf(g, [[0, 0], [1, .35, 'lin'], [3, 1, 'out'], [6, -.12, 'outX'], [9, .04, 'io'], [12, 0, 'io']])
      const tw = t => t < 3 ? TH1 * (1 - t / 3) : 15 * Math.exp(-(t - 3) / 4.5) * Math.sin(TAU * (t - 3) / 4.2), th = tw(g), thL = tw(Math.max(0, g - 1.2)) * 1.2, thS = tw(Math.max(0, g - 2.4)) * 1.4, lq = lerp(1, .66, clamp(fold))
      po = { face: 1, sp: [th, th * .6], nk: th * .3, hd: 0, aN: [th + 170, th + 186, th + 180], aF: [th + 192, th + 176, th + 180], lN: [180 + thL - 72 * fold, 180 + thS + 84 * fold, 180 + thS], lF: [180 + thL + 62 * fold, 180 + thS - 74 * fold, 180 + thS], ...sq(st, q, { head: hq, headW: .9 / Math.sqrt(hq), th: 1.75 * lq, sh: 1.7 * lq }) }
      hc = [WXW - (.5 * hq * k + 1), YI + 5 * sstep(g / 12)]; stick = kf(g, [[0, 0], [2, 1, 'outX']]) }
    else if (f < SLIDE) { const d = (f - DROOP) / 8, dr = t => -90 * E.in(clamp(t)), w = E.io(clamp(d)), bo = f >= SLIDE - 1 ? 14 * Math.exp(-(f - SLIDE + 1) / 2) : 0, hq = lerp(.74, 1.32, w), hw = lerp(.9 / Math.sqrt(.74), .48, w), hd = -90 * w
      po = { face: 1, sp: [dr(d + .05), dr(d)], nk: dr(d), hd, aN: [-40, -80, -90], aF: [40, 80, 90], lN: [180 + dr(d - .1) + bo, 180 + dr(d - .22) + bo * 1.6, lerp(180, 40, w)], lF: [184 + dr(d - .14) + bo, 178 + dr(d - .28) + bo * 1.4, lerp(180, 50, w)], ...sq(st, 1 + .07 * Math.sin(Math.PI * clamp(d)), { head: hq, headW: hw }) }
      hc = [WXW - .5 * k * Math.hypot(hq * Math.cos(hd * RAD), hw * Math.sin(hd * RAD)) - 1, YI + 5] }
    else if (f < FALL) { const t = (f - SLIDE) / (STOOD - SLIDE), e = E.in(clamp(t)), l = f - STOOD, dip = l >= 0 ? Math.sin(Math.PI * clamp(l / 3)) : 0
      po = { face: 1, sp: [-90, -90], nk: -90, hd: -90, aN: [-58, -84, -88], aF: [-112, -96, -90], lN: [90, 90, l >= 0 ? 0 : 40], lF: [92, 90, l >= 0 ? 0 : 50], ...sq(st, 1 - .12 * dip, { head: lerp(1.32, 1.62, Math.sin(Math.PI * clamp(t))), headW: .48 }) }
      hc = [WXW - .24 * k - 1, lerp(YI + 5, YS, e) + 12 * dip]; hn = [HN[0], lerp(HN[1], hc[1] - 2.3 * k, sstep((t - .3) / .7))]; hf = [HF[0], lerp(HF[1], hc[1] - 1.5 * k, sstep((t - .15) / .85))] }
    else { const th = f < THUD ? 90 * E.in((f - FALL) / (THUD - FALL)) : 90 - 7 * Math.sin(Math.PI * clamp((f - THUD) / 4)), HW = HST * k, flop = f >= THUD ? E.bo(clamp((f - THUD) / 9)) : 0, un = sstep(th / 30), aN = lerp(-58 - th, -174, flop), aF = lerp(-112 + 30 * sstep((th - 50) / 40) - th, -184, flop)
      // his hands were on the wall when he began to go over: they come off it, they do not jump off it; and the dip he stood up with runs out
      const dipF = Math.sin(Math.PI * clamp((f - STOOD) / 3)), q = { face: 1, sp: [-90 - th, -90 - th], nk: -90 - th, hd: -90 - th + (f >= THUD ? 10 * wob(f - THUD, 3, 5) : 0), aN: [aN, aN - 26 * (1 - flop), aN - 30 * (1 - flop)], aF: [aF, aF + 16 * (1 - flop), aF + 22 * (1 - flop)], lN: [90 - th, 90 - th, -th - 10], lF: [94 - th, 92 - th, -th - 16], ...sq(st, 1 - .12 * dipF, { head: lerp(1.32, 1, un), headW: lerp(.48, .8, un) }), blink: 1, x: F0[0] - Math.sin(th * RAD) * HW, y: GW - Math.cos(th * RAD) * HW - .55 * k * sstep(th / 90), k, sd: 21, order: ORD }
      if (f < FALL + 6) { const w = sstep((f - FALL) / 6), free = { N: q.aN, F: q.aF }, hcE = [WXW - .24 * k - 1, YS + 12 * dipF]; armTo(q, 'N', [HN[0], hcE[1] - 2.3 * k], -90, { max: 2.4 }); armTo(q, 'F', [HF[0], hcE[1] - 1.5 * k], -90, { max: 2.4 }); q.aN = mixV(q.aN, free.N, w); q.aF = mixV(q.aF, free.F, w); delete q.lenN; delete q.lenF }
      return q }
    const p = pin({ ...po, order: ORD, eyes: g < 16 ? 'none' : undefined, blink: g >= 16 ? 1 : 0 }, hc, k, 21), a0 = { N: p.aN, F: p.aF }
    armTo(p, 'N', hn, -90, { max: 2.4 }); armTo(p, 'F', hf, f < SLIDE ? 90 : -90, { max: 2.4 }); if (stick < 1) { p.aN = mixV(a0.N, p.aN, stick); p.aF = mixV(a0.F, p.aF, stick); delete p.lenN; delete p.lenF }
    return p }
  shot('wall', 60, (s, st, f) => inset(s, { x: -215, y: lerp(-40, -225, sstep((f - IMP - 8) / (STOOD - IMP - 8))), z: 1.25 }, () => { const cam = CAMW, k = KW, wx = WXW - cam, g = f - IMP
    // ---- he
    const po = f < IMP ? flyW(f) : stuckW(f); po.x -= cam; const r = fig(s, po), hc = r.J.hc; let top = null
    if (f < IMP) { top = held(s, st, r.J, 'N', { size: 1.0, turn: 180 }).top; tail(s, [r.J.toeN[0] - 20, r.J.toeN[1]], tanW(f), 460, { n: 7, gap: 13, sd: 90, spread: .12 }) }
    // ---- the wall: it gives where his head is, and rings; and once more where the rest of him arrives
    const rg = g >= 0 ? Math.exp(-g / 9) : 0, F = []; if (g >= 0) { F.push(bump(hc[1], g < 2 ? 110 : 64 * Math.exp(-g / 10) + 26 * wob(g - 2, 5, 3) + (f < FALL ? 9 : 9 * (1 - sstep((f - FALL) / 4))), 200), shake(YI + g * 8, 26 * rg, 150, 330)); if (f >= SLIDE - 1) F.push(bump(YI + 190, 30 * Math.exp(-(f - SLIDE + 1) / 3), 280)) }
    wall(s, st, F.length ? wallPath(1080, wx, sum(...F)) : wallPath(1080, wx), { sd: 30 })
    if (g >= 0 && g < 12) ticks(s, st, [wx + 56, YI], 70 + g * 6, 124 + g * 9, 6, { a0: -56, a1: 56, sd: 31 })
    if (g >= 0 && g < 16) for (const [i, [du, dv]] of [[-1.9, -2.2], [-2.7, -1.5]].entries()) { const q = g / 16, o = q < .3 ? E.out(q / .3) : 1 - E.in((q - .3) / .7), e = [hc[0] + du * k * o, hc[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .075); if (q < .4) ln(s, [[e[0] + k * .16, e[1] + k * .24], [e[0] + k * .3, e[1] + k * .48]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= SLIDE && f < FALL) for (const [i, dx] of [9, 24].entries()) ln(s, [[wx - dx, YI - 30 + i * 50], [wx - dx - 2, Math.max(YI + 10, hc[1] - 60 - i * 26)]], { sd: 76 + i, drift: .5, w: st.pen * .6 })
    if (f >= STOOD && f < STOOD + 4) for (const d of [-1, 1]) ln(s, [[wx - 40 + d * 40 - (d < 0 ? 40 : 0), GW - 4], [wx - 40 + d * 66 - (d < 0 ? 40 : 0), GW - 14]], { sd: 80 + d, drift: .2, once: 1 })
    if (f >= THUD && f < THUD + 5) { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[hc[0] + d * (130 + i * 40), GW - 4], [hc[0] + d * (176 + i * 46), GW - 12 - i * 8]], { sd: 84 + d + i * 3, drift: .2, once: 1 }) }
    // ---- the phone: with him until then; it hits the wall a moment after he does, and goes up and away (it comes down in the next picture)
    if (g >= 0) { const t = (g - 3) / 30, px = g < 3 ? lerp(PH0[0], WXW - 34, g / 3) - cam : wx - 34 - 200 * t, py = g < 3 ? lerp(PH0[1], YI - 100, g / 3) : YI - 100 - 1500 * t + 600 * t * t; if (py > -120) phone(s, st, { x: px, y: py, a: g < 3 ? 0 : -148 - 700 * t, h: 64, sd: 3 }); if (g >= 3 && g < 9) ticks(s, st, [wx - 30, YI - 100], 40, 60 + (g - 3) * 5, 4, { a0: 110, a1: 250, sd: 51 }) }
    // ---- the line: behind him while he flies; then it runs up behind him in folds, and lies down
    if (g < 0) { const Q = [top]; for (let j = 1; j <= 7; j++) { const h = headW(f - j * .7); Q.push([h[0] - cam - 3.6 * k - j * 30, h[1] + 30 + 18 * Math.sin(j * .9 - f * .8)]) } Q.push([-120, YI + 170]); ln(s, spline(Q, false, 5), { sd: 11 }) }
    else if (g < 26) { const e2 = [60, GW - 8], amp = (1 - .6 * prog(g, 2, 14, 'out')) * (1 - sstep((g - 10) / 16)), P1 = [wx - 170, lerp(YI + 60, GW - 10, sstep((g - 3) / 18))], Z = [e2]; for (let i = 1; i <= 26; i++) { const q = (i / 26) ** .62, c = mix2(e2, P1, q), a = (10 + 30 * q) * amp; Z.push([c[0] + (i % 2 ? -a * .7 : a * .7), c[1] + (i % 2 ? a : -a)]) } ln(s, spline(Z, false, 5), { sd: 11 }) }
    else ln(s, [[60, GW - 8], [wx - 320, GW - 8], [wx - 170, GW - 10]], { sd: 11 }) }),
  { cam: f => f >= IMP && f < IMP + 13 ? shakeCam(f, IMP, 24) : f >= THUD ? shakeCam(f, THUD, 12) : f >= SLIDE - 1 && f < SLIDE + 7 ? shakeCam(f, SLIDE - 1, 7) : null })
  cue('wall', 0, 'fling', { d: IMP, fast: 1 }); cue('wall', IMP, 'doink', { big: 1 }); cue('wall', IMP + 1, 'ringwall', { d: 22 }); cue('wall', IMP + 3, 'clack', { v: .6 }); cue('wall', IMP + 3, 'twang', { d: 10 }); cue('wall', DROOP, 'creak', { d: 8 }); cue('wall', SLIDE - 1, 'slap'); cue('wall', SLIDE, 'squeak', { d: STOOD - SLIDE }); cue('wall', STOOD, 'step'); cue('wall', FALL, 'creak', { d: 12 }); cue('wall', THUD, 'thud', { big: 1 })

  // 12 · both sides, and from here on the wall is in the middle of the picture and stays there. On his: he, flat on his back, and everything he made.
  // The jumper plants his feet. His weight goes back, then his shoulders come over his knee.
  const KS = 34, WS = 960, HS = HST * KS, FX = WS - 17, LY = [FX - LEG * KS - 5, BASE - .55 * KS], PHS = [LY[0] - LEG * KS - 2.6 * KS, BASE - 12], XJ0 = WS - 5.1 * KS, CR = 92, OFF = 96, LAND = 108, HOLD = 132, GOW = 150, YC = 600, WX0 = 334 - 3000 * .56, OX = 1500, WEDGE = 400, XP0 = WS - 34 - 6.6 * KS, YP0 = YC + 26
  const xbW=()=>507, XH=445, YH=BASE-72
  const JA = { face: 1, sp: [-90, -88], nk: -86, hd: -82, aN: [30, -30, -40], aF: [70, 30, 20], lN: [86, 92, 0], lF: [96, 90, 0], gaze: [.08, 0] }, JC = { ...JA, sp: [-60, -38], nk: -32, hd: -38, aN: [118, 150, 150], aF: [140, 170, 170] }
  const JT = { ...JA, sp: [-106, -114], nk: -106, hd: -94, aN: [-30, -52, -60], aF: [-8, -30, -40], lN: [18, 118, 30], lF: [44, 132, 40], mouth: 'O' }, JL = { ...JA, sp: [-64, -46], nk: -44, hd: -50, aN: [40, -10, -20], aF: [150, 120, 110], mouth: 'o' }
  const sideWorld=(s,Wp,x,t)=>leftOf(s,Wp,()=>worldAt(s,{x,y:WY(.56),sc:.56,t,sky:1,line:[44,(WS-x)/.56-20]}))
  // Reach is measured back from the phone. The wrist follows its trailing edge right through contact.
  const reach=(s,tip,y,u,go,phase)=>{
    const k=KS, x=lerp(410,XP0-88,u)+840*go-130*Math.sin(Math.PI*clamp(go))
    const ext=1.33+.18*Math.sin(Math.PI*u)-.33*go, L=1.72+.86*(1-go)+.24*Math.sin(Math.PI*u)
    const po={...P('ram'),...sq(st,ext,{th:L,sh:L*.99}),x,y:y-15+19*go,k,sd:21,order:['aF','lF','T','lN','aN','neck','head'],nk:-41,hd:-36,
      lN:[175+3*Math.sin(phase*.6),179,180],lF:[187-3*Math.sin(phase*.6),183,180],gaze:[.11,0],mouth:'O',eyeR:1.3}
    armTo(po,'N',[tip-59,y+4],0,{max:8})
    armTo(po,'F',[tip-62,y+19],0,{max:8})
    fig(s,po)
    if(go===0) tail(s,J_(st,po).toeN,0,245,{n:6,gap:11,sd:90,spread:.12})
  }
  const throwCam = g=>{
    const u=sstep((g-5)/16)
    return {x:lerp(494+43*Math.min(g,6)+.52*840*(1-(1-clamp((g-6)/15))**2.32),960,u),y:lerp(619,540,u),z:lerp(2.17,1,u)}
  }
  shot('sides', 156, (s, st, f) => { const k = KS, wx = WS, push = prog(f, 44, 50, 'out') * (1 - prog(f, 70, 76, 'io')), rg = 4 * Math.exp(-f / 10)
    const Wp = wallPath(1080, wx, sum(shake(700, rg, 80, 400), bump(BASE - HS - 1.2 * k, (20 + 7 * Math.sin(f * .9)) * push, 170)))
    sideWorld(s,Wp,WX0,600+Math.min(f,LAND)); wall(s, st, Wp, { sd: 30 }); fig(s, lying(f, { x: OX, k }))
    // ---- he
    let po
    if (f < CR) { const sit = E.back(clamp((f - 12) / 10)), up = prog(f, 28, 40, 'io'), lean = prog(f, 40, 50, 'io'), off = prog(f, 70, 78, 'io'), ta = lerp(lerp(lerp(-180, -96, clamp(sit, 0, 1.08)), -90, up), lerp(-64, -90, off), lean) - 8 * push
      const fold = prog(f, 22, 30, 'io'), px = lerp(lerp(LY[0], LY[0] + 1.9 * k, up), lerp(wx - 4.5 * k, XJ0, off), lean) - .4 * k * push, py = lerp(lerp(LY[1], BASE - HS * (1 + .05 * Math.sin(Math.PI * clamp((f - 36) / 8))), up), lerp(BASE - HS * .88, BASE - HS, off), lean)
      const fN0 = lerp(lerp(FX, LY[0] + 2.85 * k, fold), lerp(wx - 6.1 * k, XJ0 + .54 * k, off), lean), fF0 = lerp(lerp(FX - 8, LY[0] + 1.6 * k, fold), lerp(wx - 7.9 * k, XJ0 - .7 * k, off), lean), slip = ph0 => { if (push < .5) return [0, 0]; const u = (((f + ph0) % 10) + 10) % 10; return u < 8 ? [-1.4 * k * (u / 8) ** 1.3, 0] : [-1.4 * k * (1 - (u - 8) / 2), -.46 * k] }, sN = slip(0), sF = slip(5)
      const pant = f >= 76 && f < 90 ? 3 * Math.sin(TAU * (f - 76) / 7) : 0, shk = f >= 22 && f < 32 ? 12 * Math.exp(-(f - 22) / 5) * Math.sin(TAU * (f - 22) / 4) : 0, look = prog(f, 80, 85, 'io') * (1 - prog(f, 87, 91, 'io')), have = prog(f, 86, 91, 'back')
      po = { face: 1, sp: [ta + pant, ta + 6 * lean * (1 - off) + pant], nk: ta + 10 * lean * (1 - off) + 14 * look, hd: ta + 16 * lean * (1 - off) + shk + 30 * look, aN: mixV([lerp(-176, 96, clamp(sit)), lerp(-178, 86, clamp(sit)), 90], [30, -30, -40], have), aF: [lerp(-184, 84, clamp(sit)), lerp(-180, 92, clamp(sit)), 90], gaze: look > .5 ? [.02, .3] : [.08, 0], mouth: push > .5 ? 'O' : f >= 76 && f < 90 ? 'o' : 0, blink: f >= 14 && f < 20 ? 1 : 0, x: px, y: py, k, sd: 21, order: ORD }
      legTo(po, 'N', [fN0 + sN[0], BASE - .16 * k + sN[1]], 0, { max: 1.15 }); legTo(po, 'F', [fF0 + sF[0], BASE - .16 * k + sF[1]], 0, { max: 1.15 })
      if (lean > .6 && off < .5) { armTo(po, 'N', [wx - 5, py - 2.45 * k], -80, { max: 1.6 }); armTo(po, 'F', [wx - 5, py - 1.0 * k], -80, { max: 1.6 }) }
      const rch = kf(f, [[82, 0], [87, 1, 'outX'], [89, 1], [92, 0, 'io']]); if (rch > 0) {
        const j=J_(st,po), v=mix2(j.haN,PHS,rch), ang=lerp(j.hdirN,174,rch)
        armTo(po,'N',v,ang,{max:8,bend:-1})
      }
      if (f >= 2 && f < 14) ln(s, Array.from({ length: 22 }, (_, i) => polar([LY[0] - LEG * k - .1 * k, BASE - 2.3 * k], i * 42 + f * 22, (2 + i * .7) * k / 26)), { sd: 60, drift: .2, w: st.pen * .7 }) }
    else if (f < LAND) { // back from it in one jump, a long one: down first, and he comes down with his back against what he made
      const cr = prog(f, CR, OFF - 1, 'io'), u = clamp((f - OFF) / (LAND - OFF)), JB = { ...JT, sp: [-112, -122], nk: -112, hd: -100, aN: [-10, -60, -80], aF: [150, 176, 180], lN: [40, 100, 0], lF: [66, 112, 0], mouth: 'O' }
      if (f < OFF) { po = { ...mixPose({ ...JA, sp: [-90, -90], nk: -90, hd: -90, aF: [84, 92, 90] }, JC, cr), x: XJ0 + .46 * k * cr, y: BASE - HS * (1 - .46 * cr), k, sd: 21, order: ORD }; legTo(po, 'N', [XJ0 + .54 * k, BASE - .16 * k], 0, { max: 1.1 }); legTo(po, 'F', [XJ0 - .7 * k, BASE - .16 * k], 0, { max: 1.1 }) }
      else { const a = act(f, [[OFF, JC], [OFF + 3, { ...JT, lN: [70, 96, 30], lF: [100, 100, 40] }, 'outX'], [OFF + 8, JT, 'io'], [LAND, JB, 'io']]); po = { ...a, ...sq(st, 1 + .26 * Math.sin(Math.PI * clamp(u * 1.5))), x: lerp(XJ0 + .46 * k, xbW(LAND), u ** .9), y: lerp(BASE - HS * .6, BASE - HS * .8, sstep(u * 2)) - 4 * 7.6 * k * u * (1 - u), k, sd: 21, order: ORD } } }
    else if(f<GOW) {
      const back=sstep((f-112)/12), turn=sstep((f-124)/12), gather=sstep((f-136)/11)
      const recoil=Math.sin(Math.PI*clamp((f-LAND)/7)), x=507-50*back+27*turn-39*gather
      const arrival={...JT,sp:[-112,-122],nk:-112,hd:-100,aN:[-10,-60,-80],aF:[150,176,180],mouth:'O'}
      const wind={...P('ready'),sp:[-113,-129],nk:-112,hd:-72,aN:[153,198,190],aF:[-40,-20,-12],gaze:[.1,0]}
      const start={...P('ready'),sp:[-50,-29],nk:-21,hd:-40,aN:[32,-34,-46],aF:[197,213,217],gaze:[.11,-.03],eyeR:1.3}
      const coiled={...start,sp:[-28,-19],nk:-22,hd:-38,aN:[12,-27,-32],aF:[194,210,206],mouth:'o'}
      po={...mixPose(mixPose(mixPose(arrival,wind,back),start,turn),coiled,gather),
          ...sq(st,1-.18*recoil-.11*gather),x,y:BASE-101+29*recoil-12*back+26*turn+16*gather,k,sd:21,order:ORD}
      legTo(po,'N',[562-20*turn,BASE-6],0,{max:1.4})
      legTo(po,'F',[494-109*sstep((f-116)/10),BASE-15-35*Math.sin(Math.PI*clamp((f-116)/10))],28,{max:1.5,bend:1})
      if(f<LAND+6)ticks(s,st,[498,BASE],46,80+(f-LAND)*6,6,{a0:-174,a1:-30,sd:32})
    } else {
      const g=f-GOW, u=g/6, tip=702+258*u, y=YC+48*(1-u)**2
      reach(s,tip,y,u,0,g)
      phone(s,st,{x:tip-34,y,a:0,h:66,sd:5})
      speed(s,355+116*u,y-93,5,163+194*u,{dy:32,sd:6})
      if(g<4)ticks(s,st,[385,BASE-16],44+g*15,83+g*34,8,{a0:-166,a1:-10,sd:37,jit:.5})
      return
    }
    const r = fig(s, po)
    // ---- the phone: down out of the sky behind his head; later in his hand
    if (f < 89) { const t = clamp((f - 2) / 6), t2 = clamp((f - 8) / 6); if (f >= 2) phone(s, st, { x: PHS[0] + 40 * (1 - t), y: f < 8 ? lerp(-120, PHS[1], t ** 1.6) : PHS[1] - 40 * 4 * t2 * (1 - t2), a: f < 8 ? -100 - 300 * t : -6 + 20 * (1 - t2), h: 1.15 * k, sd: 5, screen: 0 }); if (f >= 8 && f < 12) ticks(s, st, [PHS[0], BASE - 2], 28, 48, 3, { a0: -150, a1: -30, sd: 33 }) }
    else held(s, st, r.J, 'N', { size: 1.15, sd:5 })
    if (push > .5) { for (let i = 0; i < 3; i++) ln(s, [[po.x - 4.2 * k - i * k, BASE - 6], [po.x - 2.9 * k - i * k, BASE - 9]], { sd: 80 + i, drift: .2, once: 1 }); for (const e of [-1, 1]) ln(s, [[wx + 40, BASE - HS - 1.2 * k + e * 66], [wx + 80, BASE - HS - 1.2 * k + e * 94]], { sd: 60 + e, drift: .2, once: 1 }) }
    if (f >= OFF && f < OFF + 6) { const q = (f - OFF) / 6; for (const [i, [dx, rr]] of [[0, 17], [-46, 23], [36, 14]].entries()) ln(s, circle(XJ0 + dx + 26 * q, BASE - 18 - 40 * q - i * 8, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 12), { sd: 70 + i, drift: .3, once: 1 }) }
  }, {cam:f=>f>=116&&f<GOW?{x:512,y:827,z:2.87}:f>=GOW?throwCam(f-GOW):null})
  cue('sides', 8, 'clack'); cue('sides', 2, 'dizzy', { d: 10 }); cue('sides', 14, 'situp'); cue('sides', 22, 'shake', { d: 8 }); cue('sides', 30, 'situp', { v: .7 }); cue('sides', 44, 'pat'); for (let i = 0; i < 4; i++) cue('sides', 50 + i * 5, 'skid', { n: i }); cue('sides', 50, 'strain', { d: 20 }); cue('sides', 72, 'sigh', { d: 10 }); cue('sides', 83, 'stretch', { d: 5, v: .6 }); cue('sides', 89, 'pick')
  cue('sides', CR, 'crank', { d: OFF - CR }); cue('sides', OFF, 'hop'); cue('sides', OFF + 1, 'fall', { d: LAND - OFF - 1, up: 1, short: 1 }); cue('sides', LAND, 'thump'); cue('sides',117,'skid',{n:1}); for (let i = 0; i < 13; i++) cue('sides', i * 12, 'tock', { hi: i % 2, other: 1 })
  cue('sides', 118, 'creak', { d: 11 }); cue('sides', HOLD + 5, 'strain', { d: GOW - HOLD - 5 }); cue('sides', GOW, 'boing', { up: 1, big: 1 }); cue('sides', GOW, 'zip'); cue('sides', GOW + 1, 'puff')

  // 13 · the same picture: the phone is at the wall, and he pushes it through. Everything he made comes after him along the line and goes
  //      into the wall with him, the colour first; only the phone will get out
  const XV0 = XP0-88+840*1.04
  shot('push', 60, (s, st, f) => { const wx = WS, yc = YC, k = KS, HW = 500, D = drawer(s, st), go = f<=15 ? .90*(1-(1-f/15)**2.32) : .9+.14*sstep((f-15)/45), tr = 4*Math.sin(f*1.06)*sstep((f-44)/8), tipx = wx + 840 * go + tr, Wp = wallPath(1080, wx, spike(yc, tipx - wx, HW, 3.2))
    const half = x => x <= wx ? HW : HW * (1 - clamp((x - wx) / (tipx - wx + 1)) ** (1 / 3.2)), flow = (a, x0, x1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, yc + a * half(x) * .94] }), pull = go/1.04
    fig(s, lying(f, { x: OX, k }))
    leftOf(s,Wp,()=>{
      worldAt(s,{x:WX0+400*go/1.04,y:WY(.56),sc:.56,t:708+f*sstep(f/14),sky:1,line:[44,(WS-WX0)/.56-20]})
      const KEYS = ['pink', 'orange', 'sky', 'lav', 'yellow', 'ochre', 'red']; for (let i = 0; i < 34; i++) { const a = -.95 + 1.9 * (i + hash2(i, 3) * .8) / 34, far = hash2(i, 11) < .22, x0 = (far ? 330 + 200 * hash2(i, 5) : 610 + 300 * hash2(i, 5)) + 60 * pull, x1 = lerp(x0 + 60, lerp(wx + 300, tipx - 26, hash2(i, 7) ** .5), go), Q = flow(a, x0, x1).map((q, j) => [q[0], q[1] + 9 * Math.sin(j * .9 + i + f / 3) * (1 - j / 18)])
        if (go > .03) { if (i % 5 === 4) D.stroke(Q, { tool: 'crayon', key: KEYS[(i + 3) % KEYS.length], w: 5, sd: 40 + i }); else D.streak(Q, KEYS[(i * 3) % KEYS.length], { w: 10 + 40 * hash2(i, 9) ** 1.5 * (1 - Math.abs(a) * .5), sd: 40 + i }) } }
      for (let i = 0; i < 12; i++) { const a = -.9 + 1.8 * hash2(i, 13), x0 = 760 + 400 * hash2(i, 15) * go; if (go > .03) ln(s, flow(a, x0, x0 + (120 + 260 * hash2(i, 17)) * go, 6), { sd: 90 + i, w: st.pen * .6, drift: .3 }) }
      const g2 = go/1.04, scaleIn=sstep(f/7); if (f > 0) { inset(s, { x: lerp(560, 1000, g2), y: yc - 150, z: .3*scaleIn, far:1, zx: lerp(1, 1.7, g2) }, () => house(D, { x: 0, y: 0, s: 1, r: 90 }, 19, { smoke: 0, tongue: 0, legs: 0 }))
        inset(s, { x: lerp(540, 1030, g2), y: yc + 190, z: .3*scaleIn, far:1, zx: lerp(1, 2.5, g2) }, () => cow(D, { x: 0, y: 0, s: 1 }, 29)); inset(s, { x: lerp(620, 1140, g2), y: yc + 34, z: .26*scaleIn, far:1, zx: lerp(1, 1.9, g2) }, () => giraffe(D, { x: 0, y: 0, s: 1, r: 90 }, 37, { neck: 820, knotAt: .3 }))
        inset(s, { x: lerp(660, 1210, g2), y: yc - 46, z: .24*scaleIn, far:1, zx: lerp(1, 1.8, g2) }, () => sunflower(D, { x: 0, y: 0, s: 1, r: 90 }, 33, { h: 620, r: 54, bend: 20 })) } })
    reach(s,tipx,yc,1,go,f+6)
    wall(s, st, Wp, { sd: 30 }); phone(s, st, { x: tipx - 34, y: yc, a: 0, h: 66, sd: 5 }); for (const d of [-1, 1]) ln(s, [[tipx + 26, yc + d * 22], [tipx + 70 + 30 * prog(f, 46, 60), yc + d * 38]], { sd: 60 + d, drift: .2, once: 1 }); if (f < 5) ticks(s, st, [wx + 20, yc], 40 + f * 10, 80 + f * 18, 6, { a0: -70, a1: 70, sd: 31 }) },
  { cam: f => throwCam(f+6) })
  cue('push', 0, 'thump', { v: .8 }); cue('push', 1, 'stretch', { d: 44 }); cue('push', 44, 'rattle', { d: 16 })

  // 14 · and it is through: out of the very point of it. The wall snaps back and rings, and throws him out of itself, backwards, into everything he made.
  //      The phone is on the other side: up, and down, and it does not wait in the air
  const OHX = OX + 3.2 * KS, arcV = t => [lerp(WS + 840 * 1.04 - 34, OHX, t ** .8), lerp(YC, BASE - 110, t) - 4 * 440 * t * (1 - t)]
  shot('voim', 36, (s, st, f) => { const wx = WS, yc = YC, k = KS, D = drawer(s, st), back = 840 * 1.04 * (1 - E.outX(clamp(f / 5))), rg = Math.exp(-f / 12), Wv = wallPath(1080, wx, sum(spike(yc, back, 500, 3.2), shake(yc + f * 14, 74 * rg, 250, 520), bump(yc, -70 * rg * Math.cos(f / 2), 120)))
    leftOf(s, Wv, () => { worldAt(s, { x: WX0 + lerp(400, 40, E.outX(clamp(f / 9))), y: WY(.56), sc: .56, t: 768 + f, sky: 1, line: [44, (WS - WX0) / .56 - 20] }); for (const [i, [x, y, key]] of [[860, 380, 'pink'], [900, 640, 'orange'], [840, 860, 'sky'], [790, 520, 'yellow']].entries()) if (f > 2) D.splat(x - f * 6, y + f * f * .12, 110 + f * 2, key, 80 + i, 16) }); wall(s, st, Wv, { sd: 30 })
    if (f > 2) for (const d of [-26, 30]) wall(s, st, wallPath(1080, wx + d, sum(shake(yc + d * 3 + f * 9, 40 * rg, 250, 300), bump(yc, -40 * rg, 120)), { y0: yc - 330, y1: yc + 330 }), { sd: 33 + d, once: 1 })
    const u = E.out(clamp(f / 12)), ram = P('ram', { mouth: 'O' }), bw = P('bowled', { mouth: 'O' }), a = act(f, [[0, ram], [8, { ...bw, sp: [-150, -160], lN: [-60, -70, -150], lF: [-30, -44, -120] }, 'outX'], [14, bw, 'in'], [18, { ...bw, sp: [-128, -134] }, 'out'], [24, bw, 'in'], [36, bw]])
    const po = put({ ...a, ...sq(st, 1 + .3 * (1 - clamp(f / 5))) }, { x: Math.min(lerp(XV0, 500, u), wx + back - 34 - 5 * k), floor: BASE, k, sd: 13 }); po.y = lerp(yc + 14, po.y, E.in(clamp(f / 13))) - 190 * Math.sin(Math.PI * clamp(f / 13)) * (f < 13 ? 1 : 0); fig(s, po); if (f < 8) ticks(s, st, [WS + 840 * 1.04 + 10, yc], 30 + f * 8, 70 + f * 14, 6, { a0: -70, a1: 70, sd: 31 })
    const t = f / 48, pp = arcV(t); for (let i = 1; i <= 6; i++) { const q = t - i * .05; if (q > .02) ln(s, [arcV(q), arcV(q - .022)], { sd: 70 + i, once: 1 }) } phone(s, st, { x: pp[0], y: pp[1], a: -34 - 620 * t, h: 60, sd: 5 }); fig(s, lying(f, { x: OX, k })) }, { cam: f => shakeCam(f, 0, 20) })
  cue('voim', 0, 'voim'); cue('voim', 1, 'ringwall', { d: 26, big: 1 }); cue('voim', 14, 'thud'); cue('voim', 2, 'fall', { d: 34, up: 1 })
}
