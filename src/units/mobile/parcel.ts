import {batch,box,cyl,group} from '../../model'
import type {Context,Unit,V} from '../../types'
import {createArm,statusLight} from '../hardware'
import {interval,phase,shift,track,view} from './motion'

/** Rear hatch at the street, sliding security panel, and a separate receiving
 * drawer. The two apertures never overlap. Local +Z points into the foyer. */
export function parcel(ctx:Context):Unit {
  const base=group(ctx.scene,1.27,0,6.63,Math.PI)
  const frame=group(base)
  ctx.block(.694,6.34,1.846,6.92)
  const oak='oak',felt='fabric:#818471',black='#3b3731'
  box(frame,0,.031,0,1.094,.062,.516,black)
  box(frame,0,.072,0,1.149,.034,.568,oak)
  box(frame,0,.461,0,1.156,.044,.575,oak,.012)
  box(frame,0,.518,.004,1.128,.079,.541,felt,.039)
  box(frame,0,.497,.003,1.133,.009,.549,'fabric:#666b59')
  for(const s of [-1,1]) {
    box(frame,.554*s,.266,0,.037,.361,.568,oak)
    box(frame,.12+.319*s,.266,-.27,s===1?.207:.673,.354,.02,black)
    box(frame,.056+.353*s,.103,.018,.014,.027,.479,'steel')
    for (let i=0;i<4;i++) box(frame,.563*s,.477,-.16+.1*i,.014,.007,.011,'brass')
  }
  box(frame,.462,.265,.267,.143,.352,.036,oak)
  box(frame,-.448,.265,.267,.18,.352,.036,oak)
  box(frame,.104,.255,-.257,.421,.293,.011,'#98846d')
  box(frame,.104,.246,-.075,.424,.015,.022,'#bc9670')
  box(frame,.104,.13,-.14,.432,.05,.21,'#a58d70')
  // The shoulder is bolted to a pedestal behind the left jamb.
  box(frame,-.259,.171,-.082,.076,.168,.079,'#c1bcb1',.015)
  cyl(frame,-.259,.246,-.082,.034,.042,.022,'steel')
  box(frame,-.259,.097,-.082,.107,.019,.112,black)
  for (const s of [-1,1]) {
    box(frame,.099+s*.196,.103,.098,.022,.023,.341,'steel')
    box(frame,.099+s*.196,.097,.196,.028,.011,.164,black)
  }
  batch(frame)
  const light=statusLight(base,[-.449,.385,.285],.084)
  const door=group(base,.017,.437,.271)
  box(door,0,-.174,0,.74,.348,.029,oak)
  box(door,0,-.308,.019,.195,.019,.016,'brass')
  batch(door)
  const tray=group(base,.099,.102,.135)
  box(tray,0,.034,0,.482,.033,.236,'walnut')
  box(tray,0,.048,0,.466,.015,.216,'fabric:#7c7565')
  for (const s of [-1,1]) box(tray,s*.24,.061,0,.012,.063,.24,'walnut')
  box(tray,0,.042,.112,.49,.053,.011,'walnut')
  for (const s of [-1,1]) {
    box(tray,s*.196,.014,-.117,.016,.012,.412,'steel')
    box(tray,s*.196,.006,-.207,.022,.011,.129,black)
  }
  batch(tray)
  const pkg=group(base)
  box(pkg,0,.049,0,.288,.098,.181,'#b48d5d',.004)
  box(pkg,0,.049,0,.045,.10,.182,'#9f7648',.002)
  box(pkg,.076,.099,-.007,.098,.002,.121,'#eee9da',.0005)
  for(let i=0;i<17;i++) {
    box(pkg,.046+i*.0037,.1005,.025,i%3?.0013:.003,.0007,.028,'#41372b',0)
  }
  for(let i=0;i<4;i++) box(pkg,.07,.1005,-.047+i*.009,.046+i*.004,.0007,.002,'#595547',0)
  batch(pkg)
  const arm=createArm(base,[-.259,.266,-.082],{tool:'bare',reach:.551,width:.037})
  cyl(arm.tip,0,.003,0,.021,.011,.006,'black')
  const eye:V=[.615,1.24,5.106],target:V=[1.26,.325,6.554]
  const duration=10.9
  function update(f:number) {
    const t=f*duration
    light.set(t>0 && t<duration)
    door.rotation.x=-interval(t,.38,1.63,9.28,10.58)*1.535
    tray.position.z=.135+.349*interval(t,5.08,6.47,7.86,9.22)
    const from:V=[.104,.156,-.144], to:V=[.104,.158,tray.position.z]
    const boxPos=track(t,[2.72,from],[3.31,shift(from,0,.063)],
      [4.06,shift(to,0,.063)],[4.76,to])
    pkg.position.set(...boxPos)
    const tuck:V=[-.237,.234,.077]
    const pickup=shift(boxPos,0,.105)
    const tip=track(t,[1.42,tuck],[2.15,shift(pickup,0,.046)],
      [2.54,pickup],[4.76,pickup],[5.07,shift(pickup,0,.042)],
      [5.81,[-.146,.317,.073]],[8.95,tuck])
    arm.root.visible=tray.visible=pkg.visible=t>.29&&t<duration-.29
    arm.pose(tip,interval(t,1.28,1.86,8.91,9.43),[0,-1,0],0,[-.41,-.09,1])
  }
  update(0)
  return {
    id:'parcel',name:'Parcel locker',room:'entry',object:base,
    marker:[1.226,.401,6.324],eye,target,duration,schedule:[731],update,
    text:'A delivery goes through the street side of the bench. That hatch latches before an arm moves the box onto an inside tray. Oversize parcels still need a hand at the door.',
    phase:f=>phase(f*duration,[1.85,'Securing the outside hatch'],[4.83,'Transferring the parcel'],[7.86,'Presenting the delivery'],[9.45,'Sliding the tray home']),
    camera:f=>f>.12 && f<.89?view([1.19,.405,5.534],[1.26,.26,6.548]):view(eye,target)
  }
}
