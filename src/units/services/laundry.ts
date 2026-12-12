import * as T from 'three'
import { box, cyl, ball, rod, group, mat, lathe, path, batch } from '../../model'
import type {Context} from '../../types'
import { compact,shaker,runner,contact,anemones,planter,bottle, enamel, gasket, graphite, half, knob, milk, pull, ring, warm, wood, type Parent } from './detail'

function machine(ctx:Context, bank:Parent, z:number, washer:boolean) {
  const body=group(bank,0,0,0)
  const hingeSide=washer?1:-1
  const q=group(ctx.scene,2.1,0,z,half)
  // The opening and the drum are actual cavities so that the bundle can pass inside.
  const edge=new T.Shape()
  edge.moveTo(-.326,.055)
  edge.lineTo(.326,.055); edge.lineTo(.326,.857); edge.lineTo(-.326,.857)
  edge.closePath()
  const hole=new T.Path()
  hole.absarc(0,.47,.232,0,Math.PI*2,true)
  edge.holes.push(hole)
  const front=new T.Mesh(new T.ExtrudeGeometry(edge,{depth:.014,bevelThickness:.003,bevelSize:.002,bevelSegments:2,curveSegments:24}),mat(enamel))
  front.position.z=.648
  body.add(front)
  for(const s of [-1,1]) box(body,s*.32,.455,.344,.019,.8,.613,enamel)
  box(body,0,.043,.34,.633,.066,.6,graphite)
  box(body,0,.785,.67,.65,.137,.019,milk)
  box(body,0,.79,.682,.63,.101,.005,washer?milk:enamel)
  box(body,-.199,.801,.686,.21,.086,.01,'#b7b9b7',.002)
  box(body,-.199,.803,.691,.207,.082,.012,enamel,.002)
  box(body,-.2,.782,.699,.156,.016,.005,graphite,.002)
  knob(body,-.009,.797,.694,.044)
  for(let i=-6;i<=6;i++){
    const a=i*.32
    box(body,-.009+.057*Math.sin(a),.797+.057*Math.cos(a),.692,.001,.005,.003,graphite,.0003,0,0,-a)
  }
  box(body,.192,.8,.693,.228,.081,.011,gasket,.005)
  for(let i=0;i<5;i++) box(body,.112+i*.04,.78,.7,.024,.003,.002,'#959693',.001)
  box(body,0,.14,.666,.644,.002,.004,warm,.001)
  cyl(body,.234,.099,.67,.029,.029,.008,'#c9ccc9',24,0,half)
  cyl(body,.234,.099,.676,.027,.027,.004,enamel,24,0,half)
  cyl(body,0,.47,.306,.227,.227,.015,graphite,40,0,half)
  lathe(body,0,.47,.49,[[.229,.17],[.228,.155],[.224,.11],[.22,-.155],[.17,-.176],[0,-.177]],'#5b6261',48).rotation.x=half
  for(let i=0;i<6;i++) ring(body,0,.47,.358+i*.05,.218,.004,'#747a78')
  ring(body,0,.47,.666,.236,.024,gasket,64)
  ring(body,0,.47,.66,.26,.008,'steel',64)
  const axis=group(q,.248*hingeSide,.47,.686)
  const door=group(axis,-.248*hingeSide,0,0)
  ring(door,0,0,.004,.224,.036,graphite,64)
  ring(door,0,0,.016,.251,.008,'steel',64)
  ring(door,0,0,.036,.206,.006,'#616768',64)
  ball(door,0,0,.017,.206,.206,.027,'#222c2e',32)
  box(door,-.237*hingeSide,0,.018,.035,.096,.05,gasket,.014)
  box(door,.249*hingeSide,0,.001,.034,.079,.045,'steel')
  batch(door)
  ctx.links[washer?'washer':'dryer'] = t => {axis.rotation.y=hingeSide*t*1.83}
}
export function laundry(ctx:Context){
  const fixed=group(ctx.scene)
  machine(ctx,group(fixed,2.1,0,-1.55,half),-1.55,true)
  machine(ctx,group(fixed,2.1,0,-.88,half),-.88,false)
  const run=group(fixed,2.1,0,-1.215,half)
  box(run,-.39,.885,.35,2.15,.05,.695,'stone',.009)
  box(run,-1.057,.433,.329,.78,.866,.641,wood)
  for(let i=0;i<3;i++){
    shaker(run,-1.058,.211+i*.26,.657,.756,.254,.027)
    pull(run,-1.05,.296+i*.26,.67,.18,'brass')
  }
  box(run,-.39,1.298,.026,2.15,.778,.041,'tile')
  // An open shelf keeps supplies within reach, with linen storage above.
  box(run,-.39,1.616,.178,2.15,.036,.345,wood)
  box(run,-.39,2.176,.179,2.15,.68,.348,'#d3c9b7')
  for(let i=0;i<4;i++) {
    const x=-1.19+i*.535
    shaker(run,x,2.179,.364,.529,.675,.025)
    pull(run,x+(.204*(i%2?1:-1)),1.964,.377,.145,'brass',true)
  }
  for(let i=0;i<6;i++){
    const x=-1.31+.105*i
    bottle(run,x,1.634,.164,['#685743','#535742',milk][i%3],.16+.027*(i%2),.041,'steel')
  }
  for(let i=0;i<4;i++){
    box(run,.35+.009*(i%2),1.667+i*.063,.168,.368,.066,.244,i%2?'fabric:#f2ede1':'fabric:#b0ac9e',.027)
    box(run,.45,1.667+i*.063,.288,.023,.047,.004,'fabric:#848c82',.002)
  }
  const basket=group(run,-1.014,.91,.32)
  box(basket,0,.12,0,.46,.23,.37,'#997954',.036)
  for(let i=0;i<14;i++)box(basket,0,.014+i*.016,0,.465,.012,.376,'#c3a27b',.005)
  box(basket,0,.222,.188,.112,.028,.005,graphite)
  for(let i=0;i<4;i++) box(basket,-.1+i*.06,.251,.01,.18,.074,.31,i%2?'fabric:#ebe7e1':'fabric:#8d8c82',.028).rotation.z=(i%2-.5)*.37
  const bench=group(fixed,3.58,0,.295,Math.PI)
  box(bench,0,.454,.22,1.36,.054,.433,wood,.012)
  box(bench,0,.056,.214,1.36,.044,.419,wood)
  for(let i=0;i<4;i++) box(bench,-.662+i*.441,.25,.216,.031,.36,.418,wood)
  for(let i=0;i<2;i++){
    for(let j=0;j<2;j++){
      const boot=group(bench,-.55+i*.452+j*.18,.08,.185,(i+j-.5)*.12)
      const m=i?'#945e37':'#4b513e'
      ball(boot,0,.069,.027,.071,.066,.139,m)
      ball(boot,0,.024,.027,.073,.025,.147,'#2b2a23')
      cyl(boot,0,.133,-.038,.068,.065,i?.14:.225,m,18)
      cyl(boot,0,i?.201:.246,-.038,.05,.05,.005,gasket,18)
    }
  }
  box(bench,0,1.649,.044,1.34,.101,.035,wood)
  for(let i=0;i<5;i++){
    const x=-.518+.259*i
    path(bench,[[x,1.64,.06],[x,1.645,.134],[x,1.688,.146]],.012,'brass')
  }
  const tote=group(bench,.26,1.047,.146)
  box(tote,0,.12,0,.293,.37,.098,'fabric:#b7a688',.042)
  box(tote,0,.12,.047,.21,.194,.021,'fabric:#bbb096',.01)
  for(const z of [-.035,.035])path(tote,[[-.108,.24,z],[-.089,.41,z],[0,.62,0],[.089,.41,z],[.108,.24,z]],.009,'fabric:#b7a688')
  box(bench,0,2.07,.164,1.36,.045,.32,wood)
  for(const x of [-.51,.51])rod(bench,[x,1.85,.03],[x,2.06,.26],.012,'brass')
  runner(fixed,3.562,-1.439,0)
  contact(run,-.394,.004,.628,3.165,.643)
  contact(run,-1.047,.91,.319,.742,.655)
  box(run,-.390,2.534,.191,2.205,.06,.406,'#ede7dc')
  box(run,-.390,2.573,.207,2.241,.029,.434,'#e3dcce')
  planter(bench,-.429,2.093,.179,.864)
  anemones(bench,.454,2.093,.144,.75)
  for(let i=0;i<3;i++)box(bench,.41,.521+i*.067,.207,.322,.073,.281,i%2?'fabric:#b4a38b':'fabric:#f0ebdf',.025)
  contact(bench,0,.004,.263,2.21,.846)
  const panel=group(fixed,3.215,0,-2.79)
  box(panel,0,1.639,.026,.695,.98,.032,'walnut')
  box(panel,0,1.639,.047,.653,.938,.018,'#ebe5d8')
  box(panel,0,1.639,.057,.471,.748,.006,'#b3a189')
  for(let i=0;i<5;i++){
    const x=-.129+i*.07,y=1.463+.089*i
    rod(panel,[0,1.301,.062],[x,y,.062],.003,'#6b5a42')
    ball(panel,x,y,.062,.063,.111,.005,i%2?'#505946':'#737b56',10).rotation.z=-.72+.44*i
  }
  compact(fixed)
  ctx.block(2.09,-1.89,2.82,.25)
  ctx.block(2.9,-.14,4.26,.31)
}
