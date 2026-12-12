import * as T from 'three'
import {batch, box, cyl, group, lathe} from '../../model'
import type {Unit, V} from '../../types'
import {createArm,statusLight} from '../hardware'
import {ease,graphite,half,hold,milk,ring,wood,type Parent} from './detail'
import type {kitchen} from './kitchen'

type Key = [seconds:number,x:number,y:number,z:number,tilt?:number]
type Pose = [x:number,y:number,z:number,tilt:number]
function sample(t:number,keys:Key[]):Pose {
  const index=keys.findIndex(k=>k[0]>=t)
  const b=keys[index<0?keys.length-1:index]
  const a=index>0?keys[index-1]:b
  const u=a===b?1:ease(t,a[0],b[0])
  return [a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]),a[3]+u*(b[3]-a[3]),(a[4]||0)+u*((b[4]||0)-(a[4]||0))]
}
function garage(p:Parent){
  const casework=group(p)
  box(casework,.185,1.271,.07,.475,.722,.069,graphite)
  for(const s of [-1,1])box(casework,.185+.227*s,1.271,.318,.026,.722,.519,wood)
  box(casework,.185,1.585,.315,.444,.091,.525,wood)
  box(casework,.185,.937,.319,.444,.052,.508,wood)
  const led=statusLight(p,[.185,1.587,.58],.144)
  batch(casework)
  const slats=Array.from({length:21},(_,i)=>{
    const o=group(p,.185,.973+i*.027,.552)
    box(o,0,0,0,.424,.0265,.025,wood,.002)
    if(!i)box(o,0,.014,.02,.169,.012,.02,'brass',.005)
    return o
  })
  const runner=group(p)
  box(runner,.176,.967,.288,.108,.038,.541,'steel',.011)
  box(casework,.176,.963,.319,.147,.032,.525,graphite,.009)
  box(runner,.176,.986,.492,.12,.035,.128,graphite,.016)
  batch(runner)
  // A translating shoulder can reach the far edge of the open dishwasher
  // and still tuck the full-length links behind the roll-front slats.
  const arm=createArm(p,[.176,1.042,.494],{reach:1.108,width:.06,tool:'gripper'})
  return {arm,led,runner,slats}
}
function dishes(p:Parent){
  const plate=group(p)
  lathe(plate,0,0,0,[[0,-.007],[.072,-.007],[.108,.007],[.116,.014],[.116,.018],[.106,.018],[.074,.002],[0,.001]],milk,44)
  ring(plate,0,.017,0,.109,.002,'#59726e').rotation.x=half
  const cup=group(p)
  const crystal=new T.MeshStandardMaterial({color:'#92b5b4',roughness:.15,transparent:true,opacity:.56,side:T.DoubleSide})
  lathe(cup,0,0,0,[[0,-.064],[.032,-.064],[.036,-.056],[.043,.064],[.04,.064],[.033,-.051],[0,-.052]],crystal,28)
  for(const s of [-1,1])ring(cup,0,.063*s,0,s<0?.032:.041,.0022,'#7f9e9e',26).rotation.x=half
  const stream=group(p,-.344,1.177,.337)
  const water=new T.MeshStandardMaterial({color:'#b6d9d1',roughness:.05,transparent:true,opacity:.62})
  cyl(stream,0,-.135,0,.006,.009,.27,water,10)
  // The fixed silicone lip sits inside the sink. The gripper draws the plate
  // over it before the rinse rather than switching to a second utensil.
  box(p,-.534,.899,.315,.109,.061,.033,'#788779',.014)
  box(p,-.587,.889,.307,.201,.023,.024,'steel')
  plate.name='Dinner plate'; cup.name='Tumbler'
  return {plate,cup,stream}
}
const plateCentre:V=[-.432,.862,.429]
const glassCentre:V=[-.172,.811,.313]
const low=.359, draw=.62, travel=.632
const plateTrack:Key[]=[
  [10.15,...plateCentre,half],[11.05,-.478,1.013,.34,1.28],
  [11.89,-.49,.986,.342,1.67],[12.48,-.411,.985,.345,1.27],
  [13.13,-.476,1.011,.348,1.6],[13.85,-.426,.977,.381,1.18],
  [14.65,-.412,.948,.345,1.97],[15.35,-.399,.95,.327,1.24],
  [16.29,-.216,1.105,.782,half],[17.25,.324,1.055,1.06,half],
  [18.56,.324,.329,1.046,half],
]
const glassTrack:Key[]=[
  [25.25,...glassCentre],[25.98,-.211,.972,.403],
  [26.69,-.33,1.007,.353],[27.28,-.331,.986,.359,.28],
  [28.04,-.329,.98,.355,-.21],[28.79,-.21,1.055,1.037,half],
  [29.61,.43,.982,1.043,Math.PI],[30.53,.43,.598,1.046,Math.PI]
]
const glassOut:Key[]=[
  [11.35,.43,.598,1.046,Math.PI],[12.14,.43,.949,1.039,Math.PI],
  [13.14,.841,1.065,.989,half],[14.27,.908,.693,1.12]
]
const plateOut:Key[]=[
  [20.72,.324,.329,1.046,half],[22.01,.32,1.011,1.095,half],
  [23.2,.83,1.003,.868,.39],[24.18,.89,.637,.866,0]
]
const stow:V=[.258,1.022,.38]
const pre:V=[.211,1.21,.87]
const rackStart:V=[.32,.329,.587]
const rackEnd:V=[.32,.329,1.219]
const doorStart:V=[.32,.821,.708]
const doorEnd:V=[.32,.119,1.386]
const reachPlate:V=[-.432,.971,.415]
const reachGlass:V=[-.172,.858,.313]
const takePlate:V=[.324,.438,1.032]
const takeGlass:V=[.43,.645,1.046]
const dryGrip:V=[.89,.651,.757]
const dryGlass:V=[.908,.74,1.12]
const loadHand:Key[]=[
  [1.65,...stow],[2.39,.258,1.022,.726],[2.87,...pre],[3.42,...doorStart],[5.5,...doorEnd],
  [6.04,.32,.398,.918],[6.67,...rackStart],[8.04,...rackEnd],[8.59,.32,.872,1.044],
  [9.23,-.349,1.124,.715],[9.9,...reachPlate],[10.16,...reachPlate],[18.58,...takePlate],
  [18.86,...takePlate],[19.37,...rackEnd],[20.84,...rackStart],[21.47,.32,.658,.722],
  [22.03,.32,.654,.587],[23.05,.32,.654,1.219],[23.77,.061,1.03,1.116],
  [24.4,-.179,1.077,.55],[24.97,...reachGlass],[25.27,...reachGlass],
  [30.54,...takeGlass],[30.85,...takeGlass],[31.59,.32,.654,1.219],[33.03,.32,.654,.587],
  [33.86,.24,.643,1.06],[34.77,...doorEnd],[36.93,...doorStart],[37.96,...pre],[39.04,.258,1.022,.726],[40.01,...stow]
]
const unloadHand:Key[]=[
  [1.65,...stow],[2.39,.258,1.022,.726],[2.87,...pre],[3.42,...doorStart],[5.5,...doorEnd],[6.23,.36,.85,.896],
  [6.96,.89,.795,.70],[8.23,.89,.795,1.32],[8.76,.53,.82,.904],
  [9.18,.32,.654,.587],[10.38,.32,.654,1.219],[10.84,.43,.809,1.056],
  [11.14,...takeGlass],[11.35,...takeGlass],[14.28,...dryGlass],[14.51,...dryGlass],
  [15.13,.874,.925,1.129],[15.84,.32,.654,1.219],[17.1,.32,.654,.587],
  [17.64,.32,.474,.77],[18.17,...rackStart],[19.52,...rackEnd],[20.1,.32,.601,1.08],
  [20.52,...takePlate],[20.74,...takePlate],[24.18,...dryGrip],[24.53,...dryGrip],
  [25.27,.789,.955,1.123],[26.25,...rackEnd],[27.78,...rackStart],
  [28.74,.545,.805,1.076],[29.64,.89,.795,1.32],[31.37,.89,.795,.70],
  [32.52,.46,.87,.826],[33.86,.24,.643,1.06],[34.77,...doorEnd],[36.93,...doorStart],
  [37.96,...pre],[39.04,.258,1.022,.726],[40.01,...stow]
]
const messages={
  load:['Opening the dishwasher','Extending the lower rack','Scraping the plate','Rinsing at the tap','Loading the lower rack','Extending the upper rack','Rinsing the glass','Loading the upper rack','Returning the racks'],
  unload:['Opening the dishwasher','Opening the dish drawer','Extending the upper rack','Moving the glass','Returning the upper rack','Extending the lower rack','Moving the plate','Returning the lower rack','Closing the dish drawer']
}
export function sink({bank,axis,drawer,racks}:ReturnType<typeof kitchen>):Unit {
  const {arm,runner,slats,led}=garage(bank)
  const {plate,cup,stream}=dishes(bank)
  let rest='sink'
  return {
    id:'sink-arm',name:'Sink-side arm',room:'kitchen',schedule:[1160],duration:42,
    marker:[5.31,1.315,-6.289],eye:[4.458,1.659,-4.643],target:[5.27,.877,-6.016],object:bank,
    text:'A roll-front cabinet holds the arm next to a standard dishwasher. It scrapes against a silicone edge, rinses under the tap and separates plates from glasses. The clean load goes into a nearby drawer. Anything fragile waits for a person.',
    options:['Load','Unload'],
    phase(progress,option){
      const t=progress*42
      if(t<3.42)return 'Opening the cabinet'
      if(t>36.94)return 'Folding behind the slats'
      if(t>=34)return 'Closing the dishwasher'
      const stops=option?[6,8.6,11.15,15.48,17.5,20.5,25.02,28.4,34]:[6,10,13.3,15.89,20.98,25.14,28.46,31.34,34]
      return (option?messages.unload:messages.load)[stops.findIndex(v=>v>t)]
    },
    camera(progress,option){
      const t=progress*42
      if(option&&t>9.2&&t<15.7)return {eye:[4.871,1.317,-5.122],target:[5.866,.851,-5.936]}
      if(t>9.2&&t<15.7)return {eye:[4.143,1.54,-5.496],target:[4.996,1.041,-6.38]}
      if(t>16.5&&t<20.9||t>28.9&&t<33.1)return {eye:[4.692,1.229,-4.916],target:[5.447,.659,-5.904]}
    },
    update(progress,option){
      const t=progress*42, unload=option===1
      const active=t>0 && t<42
      if(t>=42)rest=unload?'drawer':'machine'
      led.set(active&&t<41.9)
      const open=hold(t,.32,1.65,40.01,41.62)
      slats.forEach((slat,i)=>{
        const y=.973+i*.027+open*.608
        slat.position.set(.185,Math.min(1.55,y),.552-Math.max(0,y-1.55))
        slat.rotation.x=-half*ease(y,1.538,1.562)
        slat.visible=y<1.556
      })
      const deploy=hold(t,1.65,2.39,39.04,40.01)
      runner.position.z=deploy*.346+.04*(hold(t,4,5.09,5.65,6.35)+hold(t,34.03,34.51,35.32,36.47))
      arm.root.position.z=.494+runner.position.z
      arm.root.visible=open>.05
      const door=half*hold(t,3.42,5.5,34.77,36.93)
      const lower=unload?hold(t,18.17,19.52,26.25,27.78):hold(t,6.67,8.04,19.37,20.84)
      const upper=unload?hold(t,9.18,10.38,15.84,17.1):hold(t,22.03,23.05,31.59,33.03)
      axis.rotation.x=door
      racks[0].position.z=low+travel*lower
      racks[1].position.z=low+travel*upper
      drawer.position.z=.35+(unload?draw*hold(t,6.96,8.23,29.64,31.37):0)
      const rinse=unload?0:hold(t,13.16,13.81,15.46,15.83)+hold(t,26.43,26.73,28.08,28.38)
      stream.scale.y=rinse*.84
      stream.visible=rinse>0
      const inRack=(which:'cup'|'plate'):Pose=>which==='cup'
        ? [.43,.598,racks[1].position.z+.055,Math.PI]
        : [.324,.329,racks[0].position.z+.055,half]
      const inDrawer=(which:'cup'|'plate'):Pose=>which==='cup'
        ? [.908,.693,drawer.position.z+.15,0]
        : [.89,.637,drawer.position.z-.104,0]
      const P=(!active&&rest==='machine')||(active&&(unload?t<=20.72:t>=18.56))?inRack('plate')
        :(!active&&rest==='drawer')||(active&&unload&&t>=24.18)?inDrawer('plate')
        :active&&unload?sample(t,plateOut):sample(active?t:0,plateTrack)
      const C=(!active&&rest==='machine')||(active&&(unload?t<=11.35:t>=30.53))?inRack('cup')
        :(!active&&rest==='drawer')||(active&&unload&&t>=14.27)?inDrawer('cup')
        :active&&unload?sample(t,glassOut):sample(active?t:0,glassTrack)
      plate.position.set(P[0],P[1],P[2]);plate.rotation.x=P[3]
      cup.position.set(C[0],C[1],C[2]);cup.rotation.x=C[3]
      if(!arm.root.visible)return
      const hand=sample(t,unload?unloadHand:loadHand)
      const tip:V=[hand[0],hand[1],hand[2]]
      const takingPlate=unload?t>=20.72&&t<=24.18:t>=10.15&&t<=18.56
      const takingCup=unload?t>=11.35&&t<=14.27:t>=25.25&&t<=30.53
      const gripPlate=unload?hold(t,20.52,20.72,24.18,24.53):hold(t,9.9,10.15,18.56,18.86)
      const gripCup=unload?hold(t,11.14,11.35,14.27,14.51):hold(t,24.97,25.25,30.53,30.85)
      if(takingPlate)tip.splice(0,3,P[0],P[1]+.095*Math.sin(P[3])+.014,P[2]-.095*Math.cos(P[3])-.014)
      if(takingCup)tip.splice(0,3,C[0],C[1]+.047,C[2])
      const handle=hold(t,3.26,3.42,5.5,5.68)+hold(t,34.6,34.77,36.93,37.14)
      if(t>3.42&&t<5.5 || t>34.77&&t<36.93){
        tip[1]=.112+.709*Math.cos(door)+.007*Math.sin(door)
        tip[2]=.648+.738*Math.sin(door)+.06*Math.cos(door)
      }
      const wristYaw=half*(1-(unload?hold(t,10.4,11.03,14.64,15.73):hold(t,23.09,24.6,31.03,31.53)))
      const reach=hold(t,2.39,2.98,38.02,39.04)
      const cross=unload?0:hold(t,7.14,8.39,9.35,10.22)
      const glassMove=unload?0:hold(t,22.08,23.04,30.76,31.72)
      const returnCup=unload?0:hold(t,24.54,25.38,30.3,31.12)
      const doorSwing=hold(t,2.43,2.91,5.62,6.61)+hold(t,35.33,36.48,38.22,38.96)
      const pole:V=[
        (.45+.98*doorSwing-.3*cross-.45*glassMove-.44*returnCup)*reach,
        1,reach*(2.17-2.04*cross-1.42*glassMove-.68*returnCup)
      ]
      const angle=unload?0:hold(t,25.98,26.56,28.01,28.66)
      arm.pose(tip,hold(t,1.43,1.92,39.59,40.16),[0,-reach,1-reach-.05*handle-angle*.91],.96*gripPlate+.17*gripCup+.74*handle,pole,wristYaw)
    }
  }
}
