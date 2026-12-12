import { box, cyl, ball, rod, group, lathe, batch } from '../../model'
import type {Context} from '../../types'
import { compact, bottle, clay, enamel, gasket, graphite, half, knob, milk, anemones, shaker, runner, contact, pull, ring, spout, wood, type Parent } from './detail'

export const origin=[5.13,0,-6.91] as const

function cabinets(p:Parent){
  // The counter returns around an undermount bowl. Leave the rack bay open.
  box(p,.51,.056,.282,4.45,.112,.562,'walnut')
  for(const [x,w] of [[-1.25,1.01],[-.368,.747],[.89,.49],[2.347,.849]]){
    box(p,x,.222,.326,w,.213,.628,'walnut')
    for(let i=0;i<3;i++){
      const y=.231+i*.245
      if(x===.89 && i===2) continue
      shaker(p,x,y,.644,w-.007,.239,.036)
      pull(p,x,y+.074,.661,.195,'brass')
    }
    if(x===.89||x===-.368) continue
    box(p,x,.586,.165,w,.564,.315,'walnut')
  }
  for(const x of [-1.729,-.745,-.005,.645,1.135,1.92,2.739]){
    box(p,x,.489,.331,.016,.748,.635,wood,.002)
  }
  for(const [x,w] of [[-1.234,1.088],[.55,1.116],[2.347,.846]]){
    box(p,x,.885,.342,w,.05,.684,'stone',.007)
  }
  box(p,-.35,.885,.080,.682,.05,.16,'stone',.003)
  box(p,-.35,.885,.642,.682,.05,.084,'stone',.003)
  box(p,-.35,.733,.38,.685,.02,.453,'steel',.01)
  for(const x of [-.695,-.005])box(p,x,.803,.38,.012,.16,.46,'steel',.002)
  for(const z of [.154,.607])box(p,-.35,.803,z,.686,.16,.014,'steel',.002)
  cyl(p,-.36,.746,.385,.046,.044,.004,graphite)
  ring(p,-.36,.75,.385,.047,.004,'steel').rotation.x=half
  spout(p,-.344,.913,.115,.389,.222)
  bottle(p,-.605,.91,.095,'#956139',.172,.029,'brass')
  box(p,-.607,1.086,.11,.014,.008,.055,'brass',.003)
  // Backsplash with a low return under the sill and a full tile course behind the range.
  box(p,.51,.96,.022,4.53,.102,.042,'stone')
  box(p,1.342,1.420,.017,2.858,.837,.029,'tile',.002)
  for(const [x,w] of [[.788,.677],[2.361,.803]]){
    box(p,x,2.033,.189,w,.953,.361,'#d5c9b9')
    for(const sign of [-1,1]){
      shaker(p,x+sign*w*.25,2.035,.375,w*.5-.008,.948,.03)
      pull(p,x+sign*.044,1.716,.391,.169,'brass',true)
    }
    box(p,x,1.556,.272,w-.037,.008,.017,'lamp',.002)
  }
  box(p,.181,2.076,.19,.511,.869,.355,'#dacfc0')
  shaker(p,.181,2.076,.376,.501,.86)
  box(p,.751,2.531,.211,.75,.048,.41,'#ede7dc')
  box(p,.168,2.531,.212,.468,.048,.408,'#ede7dc')
  box(p,2.362,2.531,.211,.811,.048,.41,'#ede7dc')
  box(p,.181,1.75,.376,.458,.008,.014,'walnut',.002)
  box(p,1.54,2.199,.175,.4,.668,.32,'steel',.018)
  box(p,1.54,1.85,.25,.79,.123,.494,'steel',.016)
  box(p,1.54,1.793,.263,.713,.025,.434,graphite,.012)
  for(const x of [1.245,1.833])cyl(p,x,1.78,.4,.034,.034,.007,'lamp')
  for(let i=0;i<4;i++)cyl(p,1.767+i*.024,1.85,.499,.007,.007,.005,gasket,12,0,half)
  const range=group(p,1.523,0,0)
  box(range,0,.493,.334,.793,.832,.65,'steel',.02)
  box(range,0,.899,.34,.802,.018,.677,graphite,.009)
  box(range,0,.912,.339,.783,.009,.643,gasket,.004)
  for(const x of [-.196,.196])for(const z of [.19,.485]){
    ring(range,x,.919,z,x>0?.125:.115,.002,'#6d7370',32).rotation.x=half
    ring(range,x,.919,z,.07,.001,'#565955',32).rotation.x=half
  }
  for(let i=0;i<5;i++)knob(range,-.296+i*.148,.815,.674,.036)
  box(range,0,.456,.676,.757,.549,.039,gasket,.012)
  box(range,0,.419,.697,.616,.357,.007,'#222a2b')
  for(let i=0;i<2;i++)box(range,0,.35+i*.117,.701,.55,.003,.001,'#383d3c',0)
  pull(range,0,.686,.701,.662)
  box(range,0,.14,.668,.753,.073,.032,'steel')
  const pot=group(range,.191,.917,.187)
  lathe(pot,0,0,0,[[0,0],[.096,0],[.117,.013],[.125,.042],[.13,.123],[.13,.13],[0,.13]],'#9e5032')
  for(const s of [-1,1])box(pot,s*.137,.099,0,.06,.014,.06,'#9e5032',.006)
  ball(pot,0,.137,0,.134,.021,.134,'#b65c36')
  cyl(pot,0,.166,0,.024,.018,.024,gasket)
}
function counterObjects(p:Parent) {
  anemones(p,-1.575,.91,.214,.98)
  contact(p,-1.575,.91,.215,.389,.436)
  contact(p,-1.218,.91,.455,.798,.425)
  contact(p,2.485,.91,.307,.633,.759)
  contact(p,-.599,.91,.099,.147,.138)
  for(let i=0;i<4;i++) contact(p,-1.28+i*1.18,.004,.472,2.28,.787)
  runner(p,-.27,1.443,half)
  const vase=group(p,.792,.91,.345)
  lathe(vase,0,0,0,[[0,0],[.087,0],[.161,.048],[.192,.119],[.186,.12],[.147,.058],[.083,.014],[0,.014]],'walnut')
  contact(p,.792,.91,.345,.62,.54)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/3
    const lemon=ball(vase,i<6?.11*Math.sin(a):.041*(i-6),i<6?.121:.152,i<6?.11*Math.cos(a):.01,.047,.05,.058,i%3?'#e2b93d':'#afae36',12)
    lemon.rotation.set(.449,a,.47)
  }
  box(p,-1.223,.923,.48,.508,.026,.319,'walnut',.012,.124)
  box(p,-1.503,.922,.514,.167,.024,.084,'walnut',.011,.124)
  for(let i=0;i<3;i++){
    ball(p,-1.27+.064*i,.971,.472-.037*(i%2),.042,.039,.035,i%2?'#ad3f22':'#d15629')
    cyl(p,-1.27+.064*i,1.009,.472-.037*(i%2),.005,.009,.012,'#56813a',8)
  }
  box(p,-1.248,1.063,.079,.315,.316,.038,wood,.015,.025,.126)
  box(p,-1.132,1.008,.125,.223,.199,.026,'walnut',.011,-.16,.11)
  // Slab on the right holds a little burr grinder and a jar of beans.
  box(p,2.479,1.103,.235,.291,.386,.335,'#333632',.027)
  box(p,2.479,1.017,.36,.289,.202,.188,gasket,.025)
  box(p,2.479,1.215,.385,.291,.141,.171,'steel',.016)
  cyl(p,2.479,1.145,.437,.052,.052,.085,'steel')
  rod(p,[2.479,1.121,.465],[2.38,1.119,.606],.014,gasket)
  box(p,2.479,.939,.44,.287,.047,.218,'steel',.012)
  knob(p,2.479,1.214,.468,.038)
  for(const x of [2.386,2.57])cyl(p,x,1.209,.474,.014,.014,.008,graphite,16,0,half)
  lathe(p,2.48,.962,.473,[[0,0],[.029,0],[.042,.059],[.038,.059],[.026,.013],[0,.013]],milk)
  ring(p,2.52,1.001,.47,.017,.004,milk,20)
  for(let i=0;i<2;i++){
    cyl(p,2.054+.145*i,.985,.191,.062,.059,.15,i?clay:milk)
    cyl(p,2.054+.145*i,1.07,.191,.064,.064,.02,'walnut')
  }
}
function dishwasher(p:Parent,bank:Parent){
  const bay=group(p,.32,0,0)
  box(bay,0,.453,.062,.606,.799,.058,'#484d4b')
  for(const sign of [-1,1])box(bay,sign*.301,.46,.364,.024,.787,.554,'steel')
  box(bay,0,.139,.332,.583,.024,.566,'steel')
  box(bay,0,.844,.332,.583,.021,.592,'steel')
  const axis=group(bank,.32,.112,.648)
  const door=group(axis)
  box(door,0,.37,0,.61,.737,.041,'steel',.011)
  box(door,0,.356,-.021,.531,.65,.017,'#9b9d96',.008)
  box(door,.126,.437,-.035,.195,.09,.018,enamel)
  box(door,0,.728,.022,.596,.017,.004,gasket,.003)
  box(door,0,.668,.023,.347,.071,.005,graphite,.004)
  pull(door,0,.684,.025,.412)
  batch(door)
  const racks=[.195,.52].map(height=>{
    const basket=group(bank,.32,height,.359)
    for(const y of [.008,.137])for(const sign of [-1,1]){
      rod(basket,[-.254,y,sign*.224],[.254,y,sign*.224],.004,'#656965',7)
      rod(basket,[sign*.254,y,-.224],[sign*.254,y,.224],.004,'#656965',7)
    }
    for(let i=0;i<=8;i++){
      const z=-.224+.056*i
      rod(basket,[-.256,0,z],[.256,0,z],.0035,'#82867f',7)
      for(const s of [-1,1])rod(basket,[s*.253,0,z],[s*.253,.137,z],.0034,'#797f7b',7)
    }
    for(let i=0;i<=8;i++){
      const x=-.254+.0635*i
      rod(basket,[x,.006,-.224],[x,.006,.224],.0035,'#82867f',7)
      for(const s of [-1,1])rod(basket,[x,0,.224*s],[x,.137,.224*s],.0034,'#797f7b',7)
    }
    for(const x of [-.094,.094])for(let i=0;i<7;i++){
      rod(basket,[x,0,-.184+i*.056],[x,.118,-.2+i*.056],.0031,graphite,7)
    }
    box(basket,0,.134,.228,.165,.026,.024,graphite)
    batch(basket)
    return basket
  })
  const drawer=group(bank,.89,.612,.35)
  box(drawer,0,.006,0,.455,.012,.57,wood)
  for(const s of [-1,1])box(drawer,s*.22,.091,0,.014,.167,.57,wood)
  box(drawer,0,.09,-.278,.455,.167,.014,wood)
  shaker(drawer,0,.109,.294,.474,.239,.036)
  pull(drawer,0,.183,.312,.195,'brass')
  batch(drawer)
  return {axis,racks,drawer}
}

export function kitchen(ctx:Context){
  const bank=group(ctx.scene,...origin)
  const fixed=group(bank)
  cabinets(fixed)
  counterObjects(fixed)
  const equipment=dishwasher(fixed,bank)
  compact(fixed)
  ctx.block(3.352,-6.91,7.92,-6.215)
  return {bank,...equipment}
}
