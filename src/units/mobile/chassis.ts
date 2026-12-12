import * as T from 'three'
import {group, box, cyl, batch} from '../../model'
import type {Context, V} from '../../types'
import {createArm, statusLight} from '../hardware'
import {interval, rad, route, world, mix} from './motion'
import type {Stop} from './motion'

const graphite='#302f2d', enamel='#e6e3db', liner='#615b52', aluminum='#a9a79f'
type Kind = 'laundry' | 'tidy' | 'bins'
export const tips = (side:number):V => [side*.144,.38,.105]
export const rest = (side:number):V => [side*.158,.583,.155]

// Split folding front. The two leaves are equal lengths and connected along
// the midrail. A front guide keeps the lower edge parallel to the jambs.
export function cabinet(ctx:Context, home:Stop, kind:Kind) {
  const [,x,z,yaw]=home
  const tidy=kind==='tidy', wash=kind==='laundry', refuse=kind==='bins'
  const w=tidy?.744:wash?.76:.82, d=tidy?.64:.68, h=tidy?.784:.90
  const finish=wash?'#dbd5c7':tidy?'walnut':'oak'
  const root=group(ctx.scene,x,0,z,rad*yaw)
  const fixed=group(root), a=w/2,b=d/2
  const dx=refuse?a:b, dz=refuse?b:a
  ctx.block(x-dx,z-dz,x+dx,z+dz)
  box(fixed,0,h/2,-b+.018,w-.018,h-.016,.035,liner)
  for (const s of [-1,1]) {
    box(fixed,s*(a-.029),h/2,0,.057,h-.012,d,finish,.009)
    box(fixed,s*(a-.029),.014,0,.046,.027,d-.04,graphite)
    box(fixed,s*(a-.063),h/2,b-.028,.01,h-.02,.018,graphite)
  }
  // Recessed contacts and rubber threshold.
  box(fixed,0,.125,-b+.044,.37,.17,.055,graphite,.018)
  for(const x of [-.086,.086]) box(fixed,x,.138,-b+.074,.035,.076,.009,'brass')
  box(fixed,0,.004,0,w-.12,.008,d-.06,graphite)
  box(fixed,0,h-.081,b-.042,w-.106,.086,.075,finish)
  const lid=group(root,0,h-.021,-b+.029)
  box(lid,0,0,b-.029,w,.042,d+.007,tidy?'walnut':'stone',.011)
  if(tidy) {
    box(lid,0,-.019,b-.028,w-.05,.026,d-.028,graphite)
    for(const s of [-1,1]) cyl(lid,s*(a-.085),-.014,0,.014,.014,.068,'steel',14,0,0,Math.PI/2)
  }
  batch(fixed)
  const light=statusLight(root,[0,h-.079,b+.001],.105)
  const length=(h-.139)*.5
  const upper=group(root,0,h-.125,b-.011), lower=group(root,0,h-.125-length,b-.011)
  for(const leaf of [upper,lower]) {
    box(leaf,0,-length/2,0,w-.122,length-.003,.026,finish,.004)
    if(tidy || wash) {
      const count=tidy?27:16
      for(let i=0; i<count; ++i)
        box(leaf,(w-.156)*((i+.5)/count-.5),-length/2,.013,
          (w-.156)/count*.68,length-.005,.010,finish,.004)
    }
    if(leaf===lower) {
      box(leaf,0,-length+.031,.018,w-.14,.018,.013,graphite,.004)
      box(leaf,0,-length+.037,.026,.20,.012,.018,'brass',.004)
    }
    batch(leaf)
  }
  return {
    root,
    set(t:number,end:number) {
      light.set(t>0 && t<end)
      const up = interval(t,.25,1.57,end-1.57,end-.25)
      upper.rotation.x=-up*1.49
      lower.rotation.x=-upper.rotation.x
      lower.position.set(0,h-.125-length*Math.cos(upper.rotation.x),b-.011-length*Math.sin(upper.rotation.x))
      if(tidy) lid.rotation.x=-interval(t,.22,1.33,end-1.33,end-.22)*1.22
    },
  }
}

// The same drive, front tool rail and sliding column appear beneath all three
// appliances. Coordinates passed to the arms stay local to the moving base.
export function platform(ctx:Context, stops:Stop[], kind:Kind) {
  const enclosing=cabinet(ctx,stops[0],kind), root=group(ctx.scene)
  const furniture=group(root), mast=group(root), shoulders=group(root)
  const wheels:T.Group[]=[]
  for (const s of [-1,1]) for(const v of [-1,1]) {
    const w=group(root,s*.145,.059,v*.149)
    cyl(w,0,0,0,.059,.059,.052,'black',20,0,0,Math.PI/2)
    cyl(w,s*.027,0,0,.04,.04,.008,aluminum,20,0,0,Math.PI/2)
    cyl(w,s*.034,0,0,.023,.023,.009,graphite,20,0,0,Math.PI/2)
    box(w,s*.04,.021,0,.005,.015,.005,enamel)
    wheels.push(w)
  }
  cyl(furniture,0,.095,0,.233,.224,.071,graphite,32)
  cyl(furniture,0,.139,0,.238,.238,.013,'steel',32)
  cyl(furniture,0,.206,0,.23,.234,.128,enamel,32)
  cyl(furniture,0,.273,0,.218,.23,.012,'steel',32)
  cyl(furniture,0,.279,0,.212,.212,.007,graphite,32)
  for (const s of [-1,1]) {
    box(furniture,s*.228,.211,0,.019,.055,.112,graphite,.009)
    for (let i=-3;i<=3;i++)
      box(furniture,s*.238,.211,i*.014,.004,.044,.004,aluminum)
  }
  box(furniture,0,.368,-.061,.158,.224,.166,enamel,.039)
  box(furniture,0,.478,-.061,.155,.022,.158,graphite,.011)
  box(mast,0,.5,-.061,.122,1,.136,'steel',.022)
  box(shoulders,0,-.043,-.061,.151,.054,.15,graphite,.014)
  box(shoulders,0,0,-.061,.291,.093,.116,enamel,.032)
  for(const s of [-1,1])
    cyl(shoulders,s*.123,0,-.061,.052,.052,.016,'steel',24,0,0,Math.PI/2)
  // Low ledge slides forward only after the unit has cleared its door.
  const tray=group(root)
  for (const s of [-1,1]) {
    box(furniture,s*.052,.348,.081,.037,.052,.181,graphite,.009)
    box(tray,s*.052,.348,-.115,.026,.031,.279,'steel',.007)
  }
  box(tray,0,.356,0,.181,.046,.081,graphite,.009)
  box(tray,0,.395,0,.447,.035,.238,enamel,.014)
  box(tray,0,.413,0,.426,.011,.214,liner,.005)
  for (const s of [-1,1])
    box(tray,s*.217,.418,0,.012,.038,.233,enamel,.005)
  batch(tray)
  batch(furniture)
  batch(shoulders)
  const front=statusLight(shoulders,[0,.005,-.002],.144)
  const rear=statusLight(shoulders,[0,.005,-.12],.144)
  rear.root.rotation.y=Math.PI
  const shadow=group(root)
  const shade = new T.MeshBasicMaterial({color:'#241914',transparent:true,opacity:.12,depthWrite:false})
  for(let i=0; i<4; i++) cyl(shadow,0,.009,0,.175+i*.028,.175+i*.028,.001,shade,24)

  // One shared arm on each side of the mast. To unfold, the elbow sweeps
  // sideways rather than changing solution through the middle of the column.
  const arms = [-1,1].map(s => createArm(shoulders,[s*.145,0,-.061],
    {reach:.96,width:.048,tool:kind==='laundry'?'paddle':'gripper'}))
  let pose=route(0,stops)
  const duration=stops.at(-1)![0]
  const marker=world(pose,[0,kind==='tidy'?.70:.82,.351])
  function advance(t:number) {
    enclosing.set(t,duration)
    pose=route(t,stops)
    root.visible=t>.22 && t<duration-.22
    root.position.set(pose.x,0,pose.z)
    root.rotation.y=pose.yaw
    wheels.forEach(w=>w.rotation.x=pose.distance/.059)
    mast.position.y=.455
    mast.scale.y=pose.shoulder-.46
    shoulders.position.y=pose.shoulder
    front.set(t>0&&t<duration)
    rear.set(t>0&&t<duration)
    const deployed=kind==='bins'
      ? interval(t,7.92,8.4,29,30)
      : interval(t,2.36,3.22,duration-3.22,duration-2.36)
    tray.position.z=.115+.192*deployed
    tray.scale.set(.53+.47*deployed,.88+.12*deployed,.4+.6*deployed)
    tray.visible=deployed>.02
    return pose
  }
  function hand(side:number,t:number,tip:V,grip=0,direction:V=[0,-1,0],open=1) {
    const arm=arms[side===-1?0:1]
    const active=interval(t,2.20,3.61,duration-3.61,duration-2.20)
    const [x,y,z]=mix(tips(side),tip,active)
    const bend=active*open
    arm.pose([x,y-pose.shoulder,z],active,direction,grip,
      [side*(.08+.85*Math.sin(bend*Math.PI*.926)), -1+2*bend,-.03-.18*bend])
  }
  const position = ():V=>root.visible?world(pose,[0,pose.shoulder+.155,0]):marker
  root.visible=false
  return {advance,hand,position,marker,root,object:enclosing.root,duration}
}
