import {box,cyl,ball,group,lathe,batch,label} from '../../model'
import type {Context, M} from '../../types'
import {compact,contact,shaker,bottle,clay,enamel,gasket,graphite,half,milk,pull,sage,warm,wood,type Parent} from './detail'

function carton(p:Parent,x:number,y:number,z:number,m:M){
  box(p,x,y+.094,z,.085,.188,.087,m)
  box(p,x,y+.064,z,.087,.073,.089,milk)
  for(const s of [-1,1]) box(p,x+s*.021,y+.205,z,.054,.007,.087,m,.002,0,0,-s*.7)
  box(p,x,y+.228,z,.009,.02,.087,m)
}
function bowl(p:Parent,x:number,y:number,z:number,m:M){
  lathe(p,x,y,z,[[0,0],[.077,0],[.106,.021],[.119,.049],[.126,.095],[.121,.095],[.109,.061],[.074,.015],[0,.015]],m,24)
  for(let k=0;k<5;k++)ball(p,x+.069*Math.cos(1.256*k),y+.082,z+.069*Math.sin(1.256*k),.047,.041,.045,k%2?'#da8d20':'#a1432e',12)
}
export function fridge(ctx:Context) {
  // Counter-depth refrigerator. The upper compartment and freezer have separate gaskets.
  const chassis=group(ctx.scene,7.91,0,-4.585,-half)
  const fixed=group(chassis)
  box(fixed,0,1.201,.057,.926,2.282,.098,wood)
  for(const s of [-1,1]){
    box(fixed,s*.471,1.253,.337,.038,2.48,.668,wood)
    box(fixed,s*.424,1.298,.384,.047,1.344,.563,enamel)
    box(fixed,s*.428,1.298,.652,.032,1.355,.009,gasket)
  }
  box(fixed,0,1.294,.121,.833,1.347,.041,milk)
  for(const y of [.614,1.974]){
    box(fixed,0,y,.365,.895,.046,.597,enamel)
    box(fixed,0,y,.663,.882,.027,.01,gasket)
  }
  box(fixed,0,2.253,.334,.908,.492,.634,'walnut')
  for(const s of [-1,1]){
    shaker(fixed,s*.226,2.252,.664,.445,.482,.027)
    pull(fixed,s*.049,2.144,.679,.14,'brass',true)
  }
  box(fixed,0,.335,.371,.882,.519,.662,graphite,.013)
  box(fixed,0,.34,.708,.888,.502,.06,'steel',.016)
  pull(fixed,0,.516,.743,.72)
  for(let i=0;i<4;i++){
    const y=.647+.309*i
    box(fixed,0,y,.363,.796,.014,.428,'#c3c9bf')
    box(fixed,0,y,.578,.795,.027,.022,milk)
  }
  for(const s of [-1,1]){
    box(fixed,s*.196,.758,.377,.381,.197,.382,'#b7beb4',.012)
    box(fixed,s*.196,.834,.57,.381,.031,.015,enamel)
    box(fixed,s*.196,.831,.581,.174,.012,.009,graphite)
  }
  for(let i=0;i<3;i++) carton(fixed,-.307+i*.114,1.581,.367,[milk,'#829a8b','#b07948'][i])
  for(let i=0;i<5;i++)bottle(fixed,-.34+i*.121,.963,.386,i%2?'#47533c':'#8c582f',.233+(i%2)*.027,.042)
  for(let i=0;i<2;i++) {
    box(fixed,-.205,1.318+i*.091,.362,.289,.088,.245,'#c3ba95',.013)
    box(fixed,-.205,1.359+i*.091,.362,.292,.015,.25,sage,.007)
  }
  bowl(fixed,.214,1.272,.35,warm)
  bowl(fixed,.223,1.582,.35,milk)
  const hinge=group(chassis,-.44,1.296,.679)
  const slab=group(hinge,.44,0,0)
  box(slab,0,0,.032,.887,1.36,.073,'steel',.018)
  box(slab,0,0,-.006,.822,1.278,.029,enamel,.01)
  for(const y of [-.558,-.175,.194]){
    box(slab,0,y,-.05,.706,.027,.107,milk)
    box(slab,0,y+.044,-.101,.708,.066,.013,'#c3c9bf')
    for(let i=0;i<5;i++)bottle(slab,-.272+i*.129,y+.014,-.057,i%2?clay:'#716d38',.153+.045*(i%3),.03,'steel')
  }
  pull(slab,.353,-.118,.071,.849,'steel',true)
  compact(fixed); batch(slab)
  ctx.block(7.121,-5.076,7.914,-4.094)
  return {chassis,hinge}
}

function tin(p:Parent,x:number,y:number,z:number,h:number,r:number,col:M) {
  cyl(p,x,y+h*.495,z,r,r,h*.99,col,16)
  cyl(p,x,y+h*.957,z,r+.003,r+.003,.024,'walnut',16)
  cyl(p,x,y+h*.98,z,r-.003,r-.003,.021,wood,16)
  box(p,x,y+h*.53,z+r,.092,.038,.005,milk,.002)
  for(let i=0;i<2;i++) box(p,x,y+h*.52+i*.008,z+r+.003,.057-i*.026,.003,.001,graphite,.0002)
}
export function pantry(ctx:Context) {
  const bank=group(ctx.scene,7.91,0,-1.247,-half)
  const fixed=group(bank)
  box(fixed,0,1.246,.02,3.01,2.43,.036,'walnut')
  for(const x of [-1.494,-.581,.581,1.494])box(fixed,x,1.245,.217,.035,2.43,.423,wood)
  for(const y of [.177,.649,1.031,1.438,1.855,2.421])box(fixed,0,y,.216,3.012,.04,.428,wood)
  box(fixed,0,.095,.165,2.997,.19,.316,'walnut')
  for(let i=0;i<6;i++){
    const x=(i<3?-1.340:.75)+(i%3)*.287
    for(let k=0;k<2;k++){
      tin(fixed,x-.045,.669+.382*k,.176,.203+(i%3)*.038,.078,[sage,clay,warm][(i+k)%3])
      bottle(fixed,x+.052,.669+.382*k,.311,i%2?'#624834':'#485131',.216+.049*(i%2))
    }
    for(let j=0;j<3;j++)box(fixed,x-.089+j*.077,1.587,.21,.071,.249,.178,[milk,sage,'#c5925a'][j],.005)
    box(fixed,x,2.047,.23,.241,.325,.312,'fabric:#c4ad8a',.009)
    box(fixed,x,2.081,.39,.095,.025,.012,graphite)
  }
  for(const x of [-1.043,-.266,.266,1.043]){
    const w=Math.abs(x)>.5?.72:.469
    box(fixed,x,.345,.213,w,.293,.332,'#a27f53',.015)
    for(let i=0;i<10;i++)box(fixed,x,.215+i*.029,.379,w,.021,.01,'#cda578',.005)
    box(fixed,x,.41,.388,.131,.039,.006,'#684831',.003)
  }
  for(let i=0;i<5;i++){
    tin(fixed,-.446+i*.217,1.458,.221,.235,.084,enamel)
    tin(fixed,-.446+i*.217,.669,.211,.225,.083,clay)
  }
  for(const s of [-1,1])box(fixed,s*.269,2.061,.201,.493,.364,.308,'fabric:#b8a685',.014)
  const stations=[-.375,0,.375].map((x,i)=>{
    box(fixed,x,1.059,.232,.331,.016,.327,graphite,.009)
    box(fixed,x,1.073,.232,.323,.013,.319,'steel',.005)
    contact(fixed,x,1.079,.235,.395,.393)
    const jar=group(bank,x,1.081,.237)
    cyl(jar,0,.134,0,.108,.104,.264,[milk,'#e2d0a9','#865233'][i],28)
    cyl(jar,0,.27,0,.11,.11,.028,wood,28)
    cyl(jar,0,.293,0,.025,.022,.02,'walnut')
    batch(jar)
    if(typeof document!=='undefined') label(jar,0,.153,.11,.145,.055,['Rice','Flour','Coffee'][i],'#302d27','#efeadd')
    return jar
  })
  for(const y of [.669,1.458,1.875]){
    for(const x of [-1,0,1])contact(fixed,x,y,.141,1.863,.619)
  }
  compact(fixed)
  ctx.block(7.48,-2.772,7.915,.286)
  return {bank,stations}
}
