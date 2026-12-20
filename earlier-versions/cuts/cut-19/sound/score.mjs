// The film · 17. The falling question, in F. All starts and lengths are in pictures.
import {writeFileSync} from 'node:fs'
import * as D from './dsp.mjs'
import {SR,Bus,clamp,lerp} from './dsp.mjs'
import {quartet} from './instruments9.mjs'
import {TOTAL,FPS,cues,SHOTS} from '../animation/film.js'
const sec=TOTAL/FPS+2,mus=new Bus(sec),fx=new Bus(sec),rv=new Bus(sec),note=quartet(mus,rv)
D.seed(1221)
const human=a=>(D.rnd()-.5)*a, swing=()=>1+human(.15)
function keys(f,ns,d=12,v=.21,art=0,roll=.20){
  if(!Array.isArray(ns))ns=[ns]
  ns.forEach((n,i)=>note('p',f+roll*i+human(.13),n,d+human(.35),v*swing()/Math.pow(ns.length,.44),-.12+.006*(n-65),art))
}
function pick(f,ns,d=8,v=.155){
  if(!Array.isArray(ns))ns=[ns]
  ns.forEach((n,i)=>note('g',f+i*.26+human(.11),n,d,v*swing()/Math.pow(ns.length,.55),.32))
}
const bass=(f,n,d=9,v=.223)=>note('b',f,n,d,v,-.04)
const kit=(k,f,v=.14,t=0,d=10,pan=0,id=0)=>note(k,f,60+t,d,v*swing(),pan,id)
const kick=(f,v=.19)=>kit('k',f,v,-2,11)
const tap=(f,v=.16,t=0)=>kit('c',f,v,t,6,.13)
const snare=(f,v=.17,t=-2)=>kit('s',f,v,t,11,-.17,[4,9,17,20][Math.floor(D.rnd()*4)])
const hat=(f,v=.053)=>kit('h',f,v,-4,5,.27)
const ride=(f,v=.045)=>kit('r',f,v,-3,39,.22,3)
const tom=(f,v=.21,t=-4)=>kit('t',f,v,t,14,-.12,3)
const roll=(f,l,v=.21)=>{for(let i=0;i<l;i+=1.23)snare(f+i+human(.16),(.015+v*(i/l)**2),-6+6*i/l)}
const tune=(f,list,v=.23,art=0)=>list.forEach(([t,n,d,g])=>keys(f+t,n,d,v*(g??1),art))
const F=[57,62,65,67],Gm=[58,62,65,69],C=[58,62,64,69],A7=[55,61,64,70],Dm=[57,60,64,65],Bb=[57,62,65,72],D7=[54,60,64,69]
const chord=(f,b,notes,d=8,v=.25,art=1)=>{bass(f,b,d+1,v*.9);keys(f,notes,d,v,art)}
function accent(f,b,ns,v=.29,d=10){
  chord(f,b,ns,d,v,1);kick(f,v*.73);snare(f,v*.67);ride(f,.048)
}
// Cold open. Three parts to the question. The last one lands with the case.
pick(1,[65,72],18,.121);keys(20,[57,64,69],21,.15,0,.59)
tune(17,[[3,72,8],[11,77,10],[19,76,11],[27,72,7],[31,69,6]],.198)
pick(53,[58,64,67],6,.13)
accent(60,29,[45,51,57,62,65],.31,6)
tom(63,.17,6);tom(68,.119,1);tom(79,.22,-7);tap(81,.21);tap(86,.114,4)
pick(99,53,18);bass(99,41,12,.16)
for(let [i,n] of [57,60,62,65,69,72,74,72,69,67].entries()){
  const f=102+i*6
  if(i%2)pick(f,n,8,.129);else keys(f,n,9,.172)
}
keys(164,[62,65,69],17,.17,0,1.34)
pick(171,[62,67,72],19,.21);keys(172,79,19,.154)
tap(184,.11,4);pick(197,50,17,.25);bass(197,38,11,.15)
pick(208,57,6,.12);chord(218,36,[52,58,62,67],11,.179,0)
roll(225,12,.108)
accent(248,29,[48,51,57,65],.29,7);tom(249,.20,0)
tune(255,[[0,77,7],[4,74,6],[8,75,5],[12,72,5],[16,69,5]],.134)
pick(283,60,7,.11);pick(290,62,6,.10);tap(312,.16);keys(312,[65,69,76],15,.165)
for(let i=0;i<10;i++)tap(322+i*2.38,.045+.009*i,-11+i)
roll(338,10,.13)
tune(348,[[0,50,8],[2,57,7],[4,60,7],[6,65,8],[8,69,8],[10,72,10],[12,77,12],[18,[81,86],29]],.184)
tom(357,.231,-4);tap(362,.129,5);tap(366,.085,8)
for(let i=0;i<4;i++)pick(371+i*4,[53,60,62,69][i],12,.09)
bass(395,41,13,.155);pick(395,[57,62,67],16,.119)
// A hand picks the phone up. A very long up-beat.
pick(420,57,8);keys(432,[60,65,69],10,.136)
tune(456,[[0,69,5],[4,72,6],[9,74,11]],.182)
for(let i=0;i<8;i++){pick(470+i*3,[53,55,57,58,60,61,62,63][i],5,.09+.009*i)}
roll(490,14,.17)
for(let i=0;i<10;i++)keys(504+i*1.79,[48,50,52,55,58,60,64,67,70,72][i],8,.135+i*.009,1)
chord(524,41,[57,62,69,72,77],26,.229,0)
pick(546,[60,64],8,.13)
keys(556,65,12,.128)
// First drawings. A bass note for his weight and a high answer each time something new appears.
const stride=(f,b,ns,level=1)=>{
  bass(f,b,10,.199*level);kick(f,.10*level);pick(f+7.5,ns.slice(-3),4,.108*level);hat(f+11.94,.054*level)
  bass(f+12,b+7,7,.138*level);keys(f+12.16,ns,6,.143*level,0);tap(f+19,.076*level)
}
stride(576,29,F,.83);stride(600,31,Gm,.94)
pick(625,[52,58,62],5,.135);snare(630,.164,-4)
tom(633,.152,-4);tom(640,.19,2)
accent(648,29,F,.282,9);tune(654,[[0,69,9],[7,72,8],[14,74,6],[18,76,6],[22,77,9]],.17)
bass(668,36,10,.15);roll(687,9,.134)
accent(696,34,Bb,.303,12)
pick(703,[53,58,62],13,.15);keys(710,69,10,.145)
chord(724,35,[56,62,65,71],7,.182);tom(734,.20,-7)
chord(734,36,[55,58,64,69],7,.203);tom(746,.22,-4)
chord(746,36,[54,58,64,70],13,.234);roll(748,15,.16)
// The leap starts before the band. Resolve on ignition, then walk under the two banks.
for(let [i,n] of [53,57,60,62,65,69,72,74].entries())keys(768+1.66*i,n,8,.136+i*.012,1)
accent(786,29,[57,62,67,72],.31,10)
pick(794,[60,65,69],7,.16);snare(799,.142);snare(802,.193)
const walk=[29,33,36,37,38,33,36,30,31,34,36,40,41,39]
for(let [i,n] of walk.entries()){
  const f=804+9*i, vo=[F,F,F,A7,Dm,Dm,D7,D7,Gm,Gm,C,C,F,F][i]
  bass(f,n,8.3,.245);hat(f+human(.25),i%2?.079:.043)
  if(i%2===0)kick(f,.143)
  else {snare(f+.18,.13);hat(f+5.8,.044)}
  if([0,3,5,7,9,11,12].includes(i))pick(f+((i===5||i===9)?5.72:.1),vo.slice(0,3),5,.16)
}
tune(804,[[0,69,7],[6,70,5],[9,72,10],[23,69,5],[27,73,8],[36,[65,74],12],[50,72,6],[54,69,7],[60,66,5],[63,64,7],
  [72,[62,67],7],[78,69,5],[81,70,9],[90,72,6],[96,76,4],[99,79,9],[108,[69,77],9],[114,74,5],[117,72,8]],.245,1)
ride(804);ride(840);ride(876);ride(912)
accent(925,34,[57,62,65,70],.26,9);pick(934,62,9,.17)
tom(940,.161,1);pick(946,[62,67],6,.133)
bass(953,36,24,.217);keys(953,[52,58,62],18,.157)
tap(966,.226,-3);kick(966,.14)
for(let [i,t] of [961,968,976,982,987,991].entries())pick(t,[55,58,61,64,67,70][i],5,.114+i*.022)
roll(978,16,.148)
kick(997,.289);tom(997,.33,-7);snare(997,.35,2)
for(let i=0;i<6;i++)keys(998+1.32*i,[53,57,60,65,69,72][i],8,.21,1)
keys(1008,[65,69,74,79],21,.238,1,.54)
ride(1008,.069)
accent(1032,28,[40,46,53,59,65],.33,6)
tap(1035,.166);tap(1040,.104,-3);tap(1045,.075,-6)
pick(1054,62,8,.15);pick(1061,57,7,.13);pick(1069,53,6,.124)
tom(1076,.23,-6);bass(1076,29,12,.21)
// The other side is still asleep. Start softly and let the drawings push back three times.
tap(1100,.12,6);keys(1106,60,9,.114);pick(1122,65,9,.144)
keys(1136,[55,62],7,.14);for(let i=0;i<4;i++)tap(1142+5*i,.1,-4+i*2)
bass(1164,36,11,.16);pick(1164,[55,58],10,.14)
pick(1181,[57,60],6,.183);tap(1184,.14,-3)
tune(1188,[[0,77,6],[3,74,6],[6,69,5],[9,65,5]],.206)
for(let [i,t] of [1200,1210,1219].entries()){
  tom(t,.188+i*.03,-6+i*4);chord(t,[29,32,35][i],[[53,57,62],[56,60,65],[59,63,68]][i],7,.242)
}
keys(1228,[60,64,70,73],7,.26);bass(1228,36,7,.2);snare(1228,.19)
roll(1230,10,.098)
snare(1242,.261,2)
accent(1244,29,[53,60,65,69],.3,9)
for(let [i,t] of [1253,1259,1265,1272,1278,1284,1289,1294,1298,1301,1304].entries()){
  const n=[57,60,64,62,65,69,68,71,74,77,80][i]
  pick(t,n,9,.151+i*.006);if([2,5,8].includes(i))chord(t,[31,33,36][(i-2)/3],[n-12,n-7,n],8,.192)
}
roll(1295,12,.151)
accent(1308,29,[53,60,65,69,72,77],.344,12)
tune(1315,[[0,74,6],[4,72,6],[7,69,8]],.177)
tom(1325,.245,-7);tap(1328,.146,-2);tap(1332,.118,2)
pick(1333,67,11,.124);pick(1344,64,8,.128)
chord(1356,29,[45,55,60,65],7,.269);tom(1356,.25);tap(1370,.135,-5);tap(1381,.17,1);tap(1389,.094,5)
keys(1396,60,13,.133);keys(1406,[62,69],11,.132)
pick(1429,[57,62,65],11,.145)
// The reply is played on guitar. As the rings multiply the piano takes up the same notes a third away.
for(let [i,t] of [1444,1452,1456,1468,1480,1488,1492,1500,1507,1512,1516,1524,1530].entries()){
  const n=[60,65,69,67,62,67,70,69,72,70,69,67,64][i]
  pick(t,n,12,.19);if(i>=6)keys(t+.24,n+([3,4,4,4,3,3,3][i-6]),8,.145)
}
bass(1444,29,16,.154);bass(1468,33,9,.17);bass(1480,31,14,.172);bass(1500,36,9,.188)
for(let [i,t] of [1536,1548,1560,1572].entries()){
  const b=[29,33,34,36][i]
  chord(t,b,[F,Dm,Bb,C][i],7,.229);kick(t,.216);snare(t+7.9,.125)
  pick(t+7,[60,65,69,76][i],5,.118)
}
accent(1587,41,[57,62,67,72],.273,16)
pick(1604,65,19,.120);keys(1614,[69,74],19,.132,0,1.18)
// Wind the knot. Cross the two parts, extend the drum roll. Leave the phone hanging in space.
tap(1632,.174,-3);pick(1632,[55,61,65],18,.181)
for(let i=0;i<4;i++){
  const f=1656+24*i,b=[31,33,34,35][i], ns=[Gm,A7,Bb,[59,62,65,68]][i]
  chord(f,b,ns,13,.24+i*.016);tom(f,.237,-5+i*2);kick(f,.215)
  for(let j=1;j<(i===3?4:6+i);j++){
    const a=f+j*24/(6+i),k=j%4
    keys(a,ns[k]+(j>3?12:0),5,.163+i*.015,1)
    if(i<3)pick(a+.33,ns[3-k],4,.104)
  }
}
roll(1717,19,.184)
accent(1740,36,[52,58,62,69,72],.31,16)
for(let [i,n] of [60,64,67,70,72,76,79,82].entries()) keys(1742+2*i,n,9,.203-i*.009,1)
ride(1742,.093)
keys(1772,84,22,.15)
tune(1791,[[0,76,8],[6,72,7],[11,69,7],[15,67,6],[18,64,5],[21,60,4]],.143)
// Cadence under the lettering. Pass the opening question back, this time a whole tone higher.
accent(1824,29,[53,57,62,65,72],.313,20)
tune(1830,[[0,69,8],[7,72,7],[10,77,13],[22,76,8],[29,72,6],[33,69,8]],.181)
bass(1848,33,12,.168);pick(1848,[57,60,65],6,.121)
chord(1872,31,Gm,10,.184,0)
pick(1892,[58,62,64],14,.15);bass(1892,36,10,.177)
tune(1904,[[0,67,10],[8,74,10],[14,79,8]],.153)
chord(1920,29,[53,57,62,67,72],33,.208,0)
pick(1921,[65,69,72,77],33,.158)
keys(1922,81,31,.137);pick(1931,65,16,.082);pick(1943,72,10,.063)
// Foley is a separate bus. Keep the dry point, paper, wind, footfalls, elastic noises and small hard impacts.
const foleyCues=cues()
const wind=(f,d,v,lo,hi,pan=0)=>D.air(fx,f/24,d/24,u=>lerp(lo,hi,u),D.hump(.51),{v:v*.64,q:.88,pan})
for(const c of foleyCues){
  const t=c.F/24
  switch(c.name){
    case 'bonk':case 'donk':case 'doink':D.bonk(fx,t,{f:c.name==='doink'?274:412,v:.29});D.pop(fx,t,{f:240,v:.176,d:.114,up:.39});break
    case 'boing': if(c.F!==1242)D.boing(fx,t,138,{v:.063,d:.35,wob:9});break
    case 'clack':case 'pick':case 'pat':D.snap(fx,t,{v:c.name==='clack'?.096:.081,pan:.11});break
    case 'draw':case 'scribble':case 'scrape':{
      if(c.F<1824){D.nib(fx,t,c.d/24,{v:.087,soft:1,beats:4,pan:.17});break}
      // Preserve the two brush recordings and the random sequence of the rest of the score.
      const src=new Bus(2),frames=c.d>20?46:36
      D.nib(src,0,frames/24,{v:.051,soft:1,beats:4,pan:.17})
      const start=Math.round(t*SR), count=c.d*SR/24
      for(let i=0;i<count;i++){
        const j=Math.floor(i*Math.min(1,frames/c.d)), fade=clamp((count-i)/550)
        fx.l[start+i]+=src.l[j]*fade;fx.r[start+i]+=src.r[j]*fade
      }
      break
    }
    case 'twang':D.pluck(fx,t,c.F===997?41:50,{v:.133,dur:.47,damp:.35});break
    case 'snap':D.snap(fx,t,{v:c.F===997?.385:.148});break
    case 'hump':case 'pip':case 'bulge':case 'bloom':D.pop(fx,t,{v:.057,f:332+(c.n??1)*22,up:1.6,d:.064});break
    case 'slap':D.clap(fx,t,{v:.142});break
    case 'whip':case 'hop':case 'zip':wind(c.F-2,6,.153,620,3960);break
    case 'thud':case 'thump':D.kick(fx,t,{f:71,d:.178,v:c.F===1931?.071:.176});break
    case 'plop':D.pop(fx,t,{f:127,v:.37,d:.13,up:4.7});break
    case 'voim':D.boing(fx,t,95,{v:.131,d:.62,wob:11});break
    case 'round':D.nib(fx,t,.23,{v:.056,soft:1,beats:2});break
    case 'roar':wind(c.F,c.d,.148,284,490);break
  }
}
for(const args of [[0,20,.125,560,3460,u=>u*.64-.53],[20,35,.065,1760,450],[47,13,.154,1800,350],[235,13,.147,510,2300,u=>u*.5-.58],[347,19,.14,490,2300],[500,23,.129,417,2677],[598,21,.072,730,2010],[765,20,.171,470,2700],[784,29,.206,196,825],[940,53,.12,350,3320,u=>u*.87-.52],[997,8,.161,406,2130],[1001,31,.197,630,2115],[1189,11,.115,2425,454,u=>.11-.56*u],[1240,5,.246,650,3112],[1244,19,.16,390,1080],[1307,9,.259,2070,290,u=>.51-u*.96],[1341,15,.121,1540,320,u=>.6-.22*u],[1656,80,.095,310,1180],[1739,24,.209,343,2601],[1784,40,.125,2407,414,.37]])wind(...args)
// Paper, wire, wood. Spatial cues follow the action within the frame.
D.nib(fx,0,20/24,{v:.123,pan:u=>-.53+.64*u,soft:1,beats:18})
D.clink(fx,20/24,{v:.033,pan:.02,n:3,f:1556,d:.11})
D.sigh(fx,54/24,.179,{up:1,v:.08})
D.clink(fx,312/24,{v:.041,n:2,f:1670,d:.118})
for(const [i,f] of [328,335,340,344].entries())D.squeak(fx,f/24,.086,{v:.021+i*.007,f:630+i*103})
D.pluck(fx,348.9/24,55,{v:.193,dur:.3,damp:.36})
D.pop(fx,349/24,{v:.174,f:175,up:4.1,d:.127})
D.sigh(fx,350/24,.145,{v:.071,up:1,pan:-.15})
D.nib(fx,357/24,.14,{v:.167,soft:1})
for(let i=0;i<6;i++){
  const t=669+i*10.7
  wind(t,6,.091,910,269,.26-i*.06)
  D.pop(fx,t/24,{v:.063,pan:.26-i*.06,f:133+12*(i%2),up:1.48,d:.12})
}
for(const f of [679,697,715,733]){
  D.bonk(fx,f/24,{v:.081,f:210,pan:.17})
  D.snap(fx,(f+.52)/24,{v:.073,pan:.17})
}
// The rider and the piano trade short phrases. No spoken copy.
D.sigh(fx,882/24,.181,{v:.055,up:1})
for(const [f,s,pitch] of [
 [888,[['b',24],['ah',61],['d',30],['ih',68],['w',31],['ow',85]],[228,342,278,326,252]],
 [897,[['m',23],['ey',98],['k',31],['ax',55],['l',20],['ih',55]],[274,322,362,309,365]],
 [906,[['b',24],['ih',54],['d',19],['ae',59],['b',19],['ah',49],['w',30],['ow',92]],[358,265,316,280,233,212]]
]) D.speak(fx,f/24,{s,slow:.98,pitch},{v:f===897?0:.255,close:.54,pan:-.04,breath:.68,rev:rv,send:.079})
D.sigh(fx,915/24,.156,{v:.06})
for(const f of [925,930,935])D.nib(fx,f/24,.14,{v:.16,pan:.25-(f-925)*.046})
for(const [i,f] of [974,979,983,987,990,993].entries())D.squeak(fx,f/24,.085,{v:.036+i*.007,f:505+97*i,pan:-.19+i*.093})
D.clap(fx,997/24,{v:.177});D.kick(fx,997/24,{f:62,v:.28,d:.13})
wind(997,5,.199,2280,280,u=>.31-.69*u)
D.sigh(fx,1024/24,.245,{v:.061,up:1})
for(const [i,f] of [1200,1210,1219,1235].entries()){
  D.nib(fx,(f-1)/24,.25,{v:.14,pan:-.49,soft:1})
  D.bonk(fx,f/24,{f:145+47*i,v:.112,pan:-.49})
}
D.squeak(fx,1237/24,.162,{v:.06,f:620,pan:-.29})
for(const [i,f] of [1253,1259,1266,1272,1278,1284,1290,1296].entries()){
  wind(f-1,3.7,i%2?.084:.115,340,1660,.24)
  if(i%2===0)D.wet(fx,f/24,.126,{v:.052,pan:.19,f0:521,f1:910})
}
D.nib(fx,1298/24,.342,{soft:1,v:.12,pan:.34,beats:17})
for(const [frame,v] of [[1370,.128],[1377,.076],[1838,.085],[1845,.05]])D.bonk(fx,frame/24,{v,f:285,pan:frame>1800?.35:-.16})
D.nib(fx,1429/24,.146,{v:.11,pan:-.37,soft:1,beats:2})
D.snap(fx,1308/24,{v:.29,pan:.55});D.clap(fx,1312/24,{v:.139})
wind(1314,9,.154,1210,362,-.39)
D.nib(fx,1324.85/24,.311,{v:.163,pan:-.45,soft:1})
D.bonk(fx,1328/24,{v:.16,f:157,pan:-.4});D.bonk(fx,1332/24,{v:.107,f:329,pan:-.31})
for(const [i,f] of [1719,1722,1725,1727,1729,1731,1732.6,1734,1735.3,1736.45].entries()){
  D.nib(fx,f/24,.061,{v:.098+i*.024,soft:1,pan:i%2?-.21:.21,beats:16})
  D.snap(fx,f/24,{v:.023+.006*i,pan:i%2?.21:-.21})
}
D.boom(fx,1740/24,{f:45,from:155,d:.48,dirt:.105,v:.233})
for(const d of [-1,1])wind(1740,9,.204,455,3590,u=>d*u*.75)
for(let i=0;i<11;i++)D.nib(fx,(1741+10*D.rnd())/24,.078,{v:.15,pan:D.rnd()*1.5-.75})
// Syllables during the two passes across the drawings. Leave air before the close-up.
for(const [f,s,pitch] of [
 [817,[['b',31],['ae',78],['d',24],['ow',112]],[244,335,306,271]],
 [825,[['m',36],['ih',72],['l',29],['ey',91]],[315,385,323,297]],
 [851,[['d',25],['ah',96],['w',26],['ih',73]],[295,351,291,313]],
 [859,[['b',30],['ow',86],['d',23],['ae',109]],[364,302,255,205]]
])D.speak(fx,f/24,{s,slow:1.08,pitch},{v:f>=851?0:.237,pan:.19,close:.53,breath:.68})
D.pluck(fx,983/24,49,{v:.096,dur:.26,damp:.32})
D.pluck(fx,990/24,61,{v:.103,dur:.15,damp:.42})
// Atmospheric entry. Soft buffeting under a pair of pencil trails.
D.air(fx,18/24,36/24,u=>185+430*u*u,u=>D.hump(.72)(u)*(.78+.14*Math.sin(27*u)+.08*Math.sin(61*u)),{v:.29,q:.72})
for(const side of [-1,1]){
  D.air(fx,20/24,32/24,u=>1260+1640*u+290*Math.sin(19*u+side),
    u=>D.hump(.68)(u)*(.75+.17*Math.sin(41*u+side)+.08*Math.sin(81*u)),{v:.077,q:.78,pan:.32*side})
  for(const f of [23,29,34,38,42,45,48]){
    const t=f+.77*side+D.rnd()*.49
    D.nib(fx,t/24,.058+.091*D.rnd(),{v:.053+.04*D.rnd(),soft:1,beats:3,pan:side*.31})
    D.air(fx,t/24,.026,()=>3250,D.hump(.17),{v:.028,q:.78,pan:.33*side})
  }
}
const room=D.room(rv,{size:.8,decay:1.24,damp:.46}),n=TOTAL*SR/FPS,L=new Float32Array(n),R=new Float32Array(n)
const ML = new Float32Array(n), MR = new Float32Array(n)
for(let i=0;i<n;i++){
  const fade=clamp((n-i)/(.32*SR))
  ML[i]=(mus.l[i]+room.l[i]*.64)*fade;MR[i]=(mus.r[i]+room.r[i]*.64)*fade
  L[i]=ML[i]+fx.l[i]*.82
  R[i]=MR[i]+fx.r[i]*.82
}
// one hand on the fader: what is loud comes down a little, so that what is quiet can come up
{ let env = 0; const thr = .2, ratio = 2.6, a = Math.exp(-1 / (.005 * SR)), r = Math.exp(-1 / (.22 * SR)); for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); env = x > env ? a * env + (1 - a) * x : r * env + (1 - r) * x; const g = env > thr ? Math.pow(env / thr, 1 / ratio - 1) : 1; L[i] *= g; R[i] *= g } }
let pk = 0; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.6) / 1.6; R[i] = Math.tanh(R[i] * 1.6) / 1.6; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])) }
const fo = Math.round(.3 * SR); for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k }
const g = .83 / pk; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g }
const out = process.argv[2] ?? 'mix.wav'; writeFileSync(out, D.wav(L, R))
// what was made, in numbers: how loud each shot is, so that a silent or a deafening one is seen without being heard
const db = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1); let rep = []; for (const q of SHOTS) { const a = Math.round(q.at / FPS * SR), b2 = Math.min(n, Math.round((q.at + q.frames) / FPS * SR)); let s2 = 0, p2 = 0; for (let i = a; i < b2; i++) { s2 += L[i] * L[i] + R[i] * R[i]; p2 = Math.max(p2, Math.abs(L[i]), Math.abs(R[i])) } rep.push(`${q.id} ${db(Math.sqrt(s2 / (2 * (b2 - a))))}/${db(p2)}`) }
console.log(out, (n / SR).toFixed(2) + ' s', 'peak before', pk.toFixed(2), 'cues', foleyCues.length); console.log('rms/peak dB by shot:', rep.join('  '))

if (process.argv[3]) { const M = new Float32Array(n), N2 = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { M[i] = ML[i]; N2[i] = MR[i]; p = Math.max(p, Math.abs(M[i]), Math.abs(N2[i])) } for (let i = 0; i < n; i++) { M[i] *= .8 / p; N2[i] *= .8 / p } writeFileSync(process.argv[3], D.wav(M, N2)) }
// Optional isolated effects for a recut. These are taken before the stereo mix compressor.
if(process.argv[4]){
  const a=fx.l.slice(0,n),b=fx.r.slice(0,n)
  for(let i=0;i<n;i++){a[i]*=.82;b[i]*=.82}
  writeFileSync(process.argv[4],D.wav(a,b))
}
