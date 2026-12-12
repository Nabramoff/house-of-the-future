import {box,cyl,group,rod,path,lathe} from '../../model'
import type {Context, V} from '../../types'
import {compact,contact,bottle,clay,enamel,gasket,graphite,half,milk,pull,ring,sage,spout,wood,type Parent} from './detail'
import {wagon,chargeFlap} from './wagon'

function bike(p:Parent,paint:string) {
  for(const x of [-.552,.552]){
    ring(p,x,.344,0,.316,.026,gasket,48)
    ring(p,x,.344,0,.286,.009,'steel',48)
    for(let i=0;i<16;i++)rod(p,[x,.344,0],[x+.288*Math.sin(i*Math.PI/8),.344+.288*Math.cos(i*Math.PI/8),0],.002,'steel',6)
    cyl(p,x,.344,0,.032,.032,.107,graphite,16,0,half)
  }
  const bottom:V=[-.084,.293,0],seat:V=[-.202,.798,0],fork:V=[.415,.865,0]
  for(const [a,b] of [[[.552,.344,0],fork],[seat,bottom],[fork,bottom],[fork,seat],[seat,[-.552,.344,0]],[bottom,[-.552,.344,0]]] as [V,V][])rod(p,a,b,.02,paint)
  rod(p,seat,[-.236,.936,0],.017,graphite)
  box(p,-.218,.934,0,.222,.056,.094,gasket,.022)
  rod(p,fork,[.452,1.027,0],.019,graphite)
  path(p,[[.39,1.033,-.212],[.456,1.017,0],[.39,1.033,.212]],.015,graphite)
  ring(p,-.084,.293,.037,.089,.011,graphite,26)
  rod(p,[-.1,.15,.057],[-.068,.446,.057],.014,graphite)
}
function dockWall(p:Parent){
  // Low rubber aprons lead to two charge contacts and a clean / return coupling.
  for(let i=0;i<3;i++){
    const x=.49-i*.49
    box(p,x,.222,.054,.427,.433,.102,enamel,.027)
    box(p,x,.016,.22,.428,.032,.421,graphite,.014)
    box(p,x,.174,.107,.278,.18,.033,graphite,.011)
    for(const s of [-1,1]) {
      box(p,x+.091*s,.156,.129,.018,.103,.012,'brass')
      cyl(p,x+s*.032,.196,.127,.025,.025,.024,'steel',16,0,half)
      cyl(p,x+s*.032,.196,.14,.016,.016,.004,gasket,16,0,half)
    }
  }
  box(p,0,1.068,.036,1.46,.944,.061,'#575e5a')
  for(let i=0;i<10;i++)box(p,0,.649+i*.094,.067,1.455,.008,.006,'#323935',.001)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.225
    box(p,x,1.259,.109,.097,.027,.095,'steel')
    cyl(p,x,1.247,.146,.035,.035,.087,enamel)
    cyl(p,x,1.196,.146,.03,.03,.022,graphite)
    cyl(p,x,1.165,.146,.021,.021,.06,'steel')
    if(i<2) {
      cyl(p,x,1.098,.146,.039,.039,.103,milk,14)
      for(let j=0;j<6;j++)ring(p,x,1.057+.018*j,.146,.041,.006,sage,16).rotation.x=half
    } else if(i<4) {
      box(p,x,1.123,.146,.12,.032,.035,enamel)
      for(const s of [-1,1]) box(p,x+s*.052,1.062,.146,.017,.098,.031,'steel')
    } else {
      box(p,x,1.096,.146,.144,.127,.036,milk)
      box(p,x,1.043,.146,.167,.029,.045,graphite)
    }
  }
  box(p,0,1.624,.172,1.602,.047,.327,wood)
  for(let i=0;i<3;i++){
    const x=(i-1)*.493
    box(p,x,1.82,.183,.455,.344,.291,i===0?sage:'#b2bab2',.013)
    box(p,x,1.863,.33,.156,.046,.009,graphite)
  }
}
function workshop(p:Parent){
  box(p,0,.865,.328,1.774,.08,.625,wood)
  for(const s of [-1,1])for(const z of [.087,.541])box(p,s*.762,.419,z,.079,.839,.079,graphite)
  box(p,.414,.491,.322,.72,.629,.514,graphite)
  for(const x of [.117,.719])for(const z of [.137,.516]){
    box(p,x,.144,z,.049,.087,.049,'steel')
    cyl(p,x,.062,z,.064,.064,.042,gasket,18,0,half)
    cyl(p,x,.062,z+.023,.024,.024,.017,'steel',16,0,half)
  }
  for(let i=0;i<4;i++){
    box(p,.414,.263+.15*i,.597,.698,.138,.036,'#7b4840')
    pull(p,.414,.305+.15*i,.616,.33,'steel')
  }
  box(p,0,1.884,.23,1.732,.049,.426,wood)
  box(p,0,1.332,.072,1.665,.716,.041,'walnut')
  for(let i=0;i<12;i++){
    const x=-.737+i*.134
    box(p,x,1.473,.107,.041,.046,.043,'steel')
    rod(p,[x,1.53,.133],[x,1.126+i*.009,.133],.009,'steel')
    cyl(p,x,1.151+i*.009,.133,.022,.02,.129,i%2?graphite:clay,10)
  }
  for(let i=0;i<5;i++)bottle(p,-.689+i*.129,1.911,.201,i%2?milk:graphite,.258,.049)
  for(let i=0;i<2;i++)box(p,.311,2.018+.219*i,.204,.654,.208,.347,i?graphite:sage,.012)
  box(p,-.485,1.046,.285,.571,.27,.352,graphite,.023)
  box(p,-.485,1.111,.285,.575,.034,.361,clay)
  pull(p,-.485,1.188,.268,.18,'steel').rotation.x=-half
  for(let i=0;i<3;i++)cyl(p,.421+.125*i,1.016,.23,.056,.056,.218,i%2?'steel':sage,16)
}

export function garage(ctx:Context){
  const fixed=group(ctx.scene)
  wagon(fixed)
  const flap=chargeFlap(ctx.scene)
  workshop(group(fixed,3.21,0,.509))
  dockWall(group(fixed,2.098,0,1.98,half))
  const tub=group(fixed,2.098,0,3.308,half)
  box(tub,0,.367,.318,.752,.703,.532,'#9b9f98')
  box(tub,0,.723,.331,.777,.342,.612,enamel,.033)
  lathe(tub,0,.897,.344,[[0,.001],[.247,.001],[.247,.014],[.23,.015],[.23,.001]],'#737774',28)
  spout(tub,0,.893,.084,.425,.214)
  for(let i=0;i<2;i++)bike(group(fixed,2.335+.316*i,0,5.41-.37*i,half),i?'#b55f38':'#465856')
  contact(fixed,6.315,.004,4.082,3.382,6.612)
  for(const x of [5.495,7.124])for(const z of [2.728,5.467])contact(fixed,x,.004,z,.634,.912)
  contact(fixed,3.172,.004,.887,2.719,1.483)
  contact(fixed,2.376,.004,5.356,1.177,3.215)
  contact(fixed,2.29,.004,3.302,1.421,1.77)
  compact(fixed)
  ctx.block(2.14,.475,4.119,1.155)
  ctx.block(2.093,1.23,2.508,2.715)
  ctx.block(2.093,2.875,2.747,3.731)
  ctx.block(2.118,4.125,2.853,6.318)
  ctx.block(5.347,1.827,7.266,6.317)
  return {flap}
}
