import { batch, box, cyl, group } from '../../model'
import type {Context, Unit, V} from '../../types'
import {cameraShutter,createArm,statusLight} from '../hardware'
import {ease,enamel,gasket,graphite,half,hold} from './detail'
import type {fridge,pantry} from './storage'
import type {garage} from './garage'

export function doorSensor({chassis,hinge}:ReturnType<typeof fridge>):Unit {
  const bar=group(chassis,0,1.909,.613)
  box(bar,0,0,0,.699,.082,.052,graphite,.012)
  const camera=cameraShutter(bar,[0,0,.027],.11)
  camera.root.rotation.x=.29
  const led=statusLight(chassis,[0,2.034,.694],.194)
  return {
    id:'fridge',name:'Fridge sensor bar',room:'kitchen',
    text:'A strip clips under the top lip of the fridge. The door switch exposes the lens only while the door is open. This is the kitchen’s only fixed camera. A local log records what goes in and out.',
    report:['Added to the list · Milk, oranges','Running low · Yogurt, eggs'],
    marker:[7.107,1.67,-4.585],eye:[5.548,1.617,-4.109],target:[7.31,1.413,-4.54],
    object:chassis,duration:16,schedule:[467,745,1080],
    phase:t=>t<.25?'Opening the fridge':t<.77?'Checking the door shelf':'Closing the shutter',
    update(t) {
      led.set(t>0 && t<.985)
      const open=hold(t,.029,.249,.756,.971)
      hinge.rotation.y=open*(-1.92)
      camera.set(ease(open,.18,.69))
    }
  }
}

export function shelfScales({bank,stations}:ReturnType<typeof pantry>):Unit {
  const led=statusLight(bank,[0,1.032,.431],.183)
  const shelves=stations.map((_,i)=>statusLight(bank,[(i-1)*.375,1.062,.399],.076))
  return {
    id:'pantry-scales',room:'pantry',name:'Shelf scales',
    text:'The liners weigh each jar after it settles. A tare value for the empty jar lets the panel estimate what’s left. There are no cameras in the pantry.',
    report:['Rice · 940 g','Flour · 760 g','Running low · Coffee, 85 g'],
    marker:[7.446,1.24,-1.245],eye:[6.629,1.477,-1.462],target:[7.611,1.245,-1.247],
    object:bank,duration:8,schedule:[495,1115],
    phase:t=>t>.865?'Updating the list':'Weighing '+['rice','flour','coffee'][Math.floor(Math.max(0,t-.055)/.27)],
    update(t) {
      led.set(t>0 && t<.991)
      stations.forEach((jar,i)=>{
        const settle=hold(t-i*.27,.055,.107,.278,.312)
        jar.position.y=1.081-.004*settle
        shelves[i].set(settle>.05)
      })
    }
  }
}

export function charger(ctx:Context,{flap}:ReturnType<typeof garage>):Unit {
  const wall=group(ctx.scene,7.907,0,3.049,-half)
  ctx.block(7.707,2.789,7.914,3.309)
  const casing=group(wall)
  box(casing,0,1.298,.049,.546,.816,.088,graphite,.032)
  for(const s of [-1,1]){
    box(casing,s*.251,1.299,.106,.042,.807,.161,enamel,.018)
    box(casing,0,1.299+s*.377,.101,.49,.058,.155,enamel,.016)
  }
  batch(casing)
  const panel=group(wall,0,.951,.182)
  box(panel,0,.348,0,.462,.696,.026,enamel,.011)
  const led=statusLight(wall,[0,1.679,.186],.157)
  const arm=createArm(wall,[.117,1.064,.139],{reach:.868,width:.061,tool:'bare'})
  // Barrel and keyed plug follow the wrist, including during insertion and withdrawal.
  cyl(arm.tip,0,.046,0,.049,.036,.101,graphite,24)
  cyl(arm.tip,0,.105,0,.029,.029,.028,gasket,24)
  cyl(arm.tip,0,.121,0,.027,.027,.008,'steel',24)
  batch(arm.tip)
  return {
    id:'charger',name:'Charging arm',room:'garage',
    text:'A short arm bolts beside the parking bay and carries a standard plug. It waits for the car to park and release the port door. If the socket is out of reach it asks for a second try.',
    marker:[7.686,1.435,3.055],eye:[7.383,1.441,1.326],target:[7.51,1.101,3.015],object:wall,
    duration:18,schedule:[1054],phase:t=>t<.27?'Locating the socket':t<.417?'Inserting the plug':t<.65?'Charging at the bay':t<.78?'Unplugging':'Folding into the wall',
    camera:t=>t>.27&&t<.76?{eye:[7.475,1.134,2.321],target:[7.476,.849,3.052]}:undefined,
    update(t){
      led.set(t>0&&t<.988)
      panel.scale.y=1-.998*hold(t,.022,.149,.854,.969)
      flap.rotation.x=-2.1*hold(t,.093,.242,.757,.845)
      const reach=hold(t,.151,.324,.713,.848)
      const insert=hold(t,.35,.426,.648,.714)
      const target:V=[-.046*(1-reach),1.055-.333*reach,.133+.279*reach+.132*insert]
      arm.root.visible=t>.061 && t<.937
      arm.pose(target,hold(t,.111,.172,.824,.879),[0,-1+reach,reach],1,[0,1,.156*reach])
    }
  }
}
