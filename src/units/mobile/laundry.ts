import {Mesh} from 'three'
import {batch, box, group, path} from '../../model'
import type {Context, Unit, V} from '../../types'
import {platform, rest} from './chassis'
import {interval,local,phase,ramp,shift,track,transfer,view,world} from './motion'
import type {Pose, Stop} from './motion'

// Make the same six turns on all four journeys. Keep a straight heading at
// each jamb so the loaded basket clears the door even while reversing.
const crossing:Stop[]=[
  [0,3.72,-2.22,90,.77],
  [1.25,4.90,-2.158,180,.77],[2.55,4.90,-3.774,180,.77],
  [5.29,.753,-3.481,282,.77],[8.35,.753,1.55,0,.77],
  [10.25,-1.79,1.55,-90,.77],[11.22,-3.05,1.55,-90,.77],
  [11.58,-3.05,1.55,-180,.77],[12.77,-3.05,-1.064,-180,.77],
  [13.4,-3.957,-1.064,-90,.704]
]
function pass(start:number,back=false):Stop[] {
  const stops=back?[...crossing].reverse():crossing
  return stops.map(([t,...args])=>[start+(back?13.4-t:t),...args])
}
const run:Stop[]=[
  [0,2.45,-2.30,90,.54],[1.7,2.45,-2.30,90,.54],
  ...pass(3.1), ...pass(19.4,true),
  [34.03,3.46,-1.55,-90,.68],[39.87,3.46,-1.55,-90,.68],
  [41.15,3.46,-1.55,-90,.66],[42.32,3.46,-.88,-90,.66],
  [46.02,3.46,-.88,-90,.66],[46.99,3.46,-.88,-90,1.06],
  [47.82,3.307,-1.179,-90,1.04],[55.86,3.307,-1.179,-90,1.04],
  ...pass(57.5),[71.67,-3.573,-1.816,-180,.774],
  [73.1,-3.676,-4.027,-180,.794],[76.2,-3.676,-4.027,-180,.794],
  [77.58,-3.573,-1.816,-180,.774],[78.3,-3.957,-1.064,-90,.704],
  ...pass(81.2,true),[96,2.45,-2.30,90,.54],[97.7,2.45,-2.30,90,.54]
]
const hamper:V=[-4.55,.004,-1.064], cradle:V=[0,.419,.306]
function basket(ctx:Context) {
  const body=group(ctx.scene)
  const flax='fabric:#b69368', edge='#795a3d'
  box(body,0,.012,0,.351,.023,.196,flax)
  for(const s of [-1,1]) {
    box(body,s*.166,.097,0,.018,.193,.19,flax)
    box(body,0,.097,s*.093,.346,.193,.014,flax)
    box(body,s*.168,.19,0,.019,.018,.206,edge)
    box(body,0,.19,s*.094,.337,.018,.018,edge)
    path(body,[[s*.162,.185,-.048],[s*.164,.226,-.037],
      [s*.164,.226,.037],[s*.162,.185,.048]],.008,edge)
    for(let j=0;j<8;j++) {
      box(body,0,.025+j*.019,s*.1,.35,.007,.005,'#c9ac83',.002)
      box(body,s*.173,.025+j*.019,0,.007,.007,.205,'#c9ac83',.002)
    }
  }
  batch(body)
  return body
}

function linens(ctx:Context,side:number) {
  const stack=group(ctx.scene)
  const colors=side<0?['#9ba196','#ede5d7','#657775']:['#c49c84','#b48b58','#f2e6ca']
  for(const [i,color] of colors.entries()) {
    box(stack,(i-1)*.002,.025+i*.05,.001,.146,.052,.152,'fabric:'+color,.019,.026*i)
    box(stack,.036,.025+i*.05,-.074,.014,.032,.004,'fabric:#d1c6a9')
    box(stack,0,.034+i*.05,-.074,.125,.006,.005,'fabric:'+color,.003)
  }
  batch(stack)
  // Keep the seams and woven trim on the same moving surface as the towels.
  const meshes=stack.children.filter(o=>o instanceof Mesh).map(m=>({
    geometry:m.geometry,rest:m.geometry.attributes.position.clone()
  }))
  let last=-1
  function fold(t:number) {
    const loose=1-ramp(t,47.5,48.79)
    const along=interval(t,49.08,49.65,49.65,50.31)
    const across=interval(t,50.97,51.63,51.63,52.34)
    const state=loose+2*along+3*across
    if(state===last)return
    last=state
    for(const {geometry,rest} of meshes) {
      const vertices=geometry.attributes.position
      for(let i=0; i<rest.count; i++) {
        const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i)
        const wrinkle=.023*Math.sin(x*35+z*25+side)+.017*Math.cos(z*57-x*71)
        const a=along*ramp(x*side,-.015,.07), b=across*ramp(z,-.015,.07)
        vertices.setXYZ(i,x+.011*loose*Math.sin(71*y)-.034*a*side,
          y+wrinkle*loose*ramp(y,.004,.122)+a*.177+b*.131,
          z+.009*loose*Math.sin(y*25+x*47)-.051*b)
      }
      vertices.needsUpdate=true
      geometry.computeVertexNormals()
    }
  }
  return {stack,fold}
}

export function laundry(ctx:Context):Unit {
  const base=platform(ctx,run,'laundry'), {duration}=base
  const hamperModel=basket(ctx)
  const stacks=[linens(ctx,-1),linens(ctx,1)]
  const eye:V=[4.292,1.446,-1.074],target:V=[2.544,.537,-1.92]
  ctx.block(-4.662,-1.259,-4.448,-.869)
  let pose:Pose

  function update(f:number) {
    const t=ctx.privacy()?0:duration*f
    pose=base.advance(t)
    ctx.links.washer?.(interval(t,33.25,34.18,37.18,37.98)+interval(t,39.08,39.88,41.48,42.35))
    ctx.links.dryer?.(interval(t,40.75,41.64,43.46,44.11)+interval(t,44.77,45.38,46.84,47.58))
    const collapse=interval(t,35.11,35.67,54.14,55.45)
    const atHome=t<16.5 || t>=81.2
    const collecting=t>=16.5 && t<19.4
    const returning=t>=78.3 && t<81.2
    const pickFrom=local(pose,hamper)
    const handoff=collecting?[16.5,19.4]:[78.3,81.2]
    const basketMotion=(s:number)=>transfer(t,handoff[0],handoff[1],
      collecting?pickFrom:cradle,collecting?cradle:pickFrom,.493,
      [s*.165,.226,0],rest(s))
    const basketAt=collecting||returning ? basketMotion(0).point : cradle
    const at=atHome?hamper:world(pose,basketAt)
    hamperModel.position.set(...at)
    hamperModel.rotation.y=atHome?-Math.PI/2:pose.yaw
    hamperModel.scale.y=1-.843*collapse

    for(const [index,s] of [-1,1].entries()) {
      const {stack,fold}=stacks[index], neutral=rest(s)
      fold(t)
      const inside:V=[s*.081,.463,.306], z=s*.069
      const wet:V=[2.631,.379,-1.55+z], dry:V=[2.631,.379,-.88+z]
      const counter:V=[2.655,.912,-1.179+s*.159]
      const goal:V=[-3.676-s*.14,.635,-4.66]
      const store=world(pose,inside)
      let point:V=atHome?shift(at,0,.044,s*.081):world(pose,shift(basketAt,s*.081,.044,0))
      let hand=neutral, contact=0
      if(collecting||returning) hand=basketMotion(s).hand
      let direction:V=[0,-1,0]
      if(t>=34.1 && t<55.87) {
        // Guide the bundle through the centre of each drum. The normal wash
        // and dry intervals are compressed, but both doors latch between moves.
        const wash=interval(t,38,38.29,38.71,39.04)
        const tumble=interval(t,44.03,44.28,44.54,44.83)
        const turn=wash*Math.PI*2.4*(t-38)+tumble*Math.PI*2.4*(t-44)
        const piece=track(t,
          [34.6,[3.154,.463,-1.55+s*.081]],[35.11,[3.154,.696,-1.55+z]],
          [35.62,[2.916,.696,-1.55+z]],[36.26,[2.916,.392,-1.55+z]],
          [36.86,wet],[40.31,wet],[41.069,[2.916,.388,-1.55+z]],
          [42.32,[2.916,.388,-.88+z]],[43.08,dry],[45.62,dry],
          [46.15,[2.916,.388,-.88+z]],[46.97,[2.916,1.061,-.88+z]],
          [47.84,[2.655,1.061,counter[2]]],[48.43,counter],[53.45,counter],
          [53.98,[2.655,1.062,counter[2]]],[54.54,[3.001,1.062,-1.179+s*.081]],
          [55.39,[3.001,.463,-1.179+s*.081]])
        point=shift(piece,0,.055*(wash+tumble),z*(Math.cos(turn)-1))
        const insertion=interval(t,35.62,36.21,37.04,37.93)+
          interval(t,39.76,40.27,43.2,43.89)+interval(t,45.19,45.62,46.29,46.93)
        const angle=insertion*Math.PI*.5
        direction=[0,-Math.cos(angle),Math.sin(angle)]
        const reach=local(pose,point)
        const pinch=shift(reach,0,.15-.076*insertion,-.07*insertion)
        const edge=shift(reach,s*.093,.08,0)
        const corner=shift(reach,0,.153,.078)
        const crease=shift(reach,0,.13,-.049)
        const ease:V=[s*.113,.496,.53]
        hand=track(t,[34.1,neutral],[34.57,pinch],[36.89,pinch],
          [37.29,ease],[37.93,neutral],[39.64,neutral],[40,ease],
          [40.31,pinch],[43.08,pinch],[43.46,ease],[43.89,neutral],
          [44.94,neutral],[45.27,ease],[45.62,pinch],[48.43,pinch],
          [48.97,edge],[49.68,shift(edge,-s*.06,.14)],[50.29,pinch],
          [50.94,corner],[51.62,shift(corner,0,.132,-.072)],
          [52.29,crease],[53.05,pinch],[55.4,pinch],[55.86,neutral])
        const spread=interval(t,47.51,48.79,49.19,50.31)
        const long=interval(t,47.51,48.79,51.1,52.32)
        stack.scale.set(1+.98*spread,1-.31*spread-.22*long,1+.81*long)
        stack.rotation.x=turn
      } else {
        stack.scale.setScalar(1)
        stack.rotation.x=0
        if(t>=55.87 && t<73.1) point=store
        if(t>=73.1 && t<76.2) {
          const deliver=transfer(t,73.1,76.2,inside,local(pose,goal),.797,[0,.15,0],neutral)
          hand=deliver.hand
          point=world(pose,deliver.point)
          contact=deliver.grip
        }
        if(t>=76.2) point=goal
      }
      stack.position.set(...point)
      stack.rotation.y=t<16.5?-Math.PI/2:t>=76.2?-Math.PI:pose.yaw
      base.hand(s,t,hand,contact,direction)
    }
  }
  update(0)
  return {
    id:'laundry',name:'Laundry unit',room:'laundry',eye,target,
    text:'Two arms lift the hamper and use the existing front loaders. Folding paddles sort the towels by person on the counter. The stacks go on the bed when the room is empty. Drawers stay closed.',
    object:base.object,marker:base.marker,position:base.position,duration,
    schedule:[870],update,phase:f=>phase(f*duration,[3,'Leaving the hamper cabinet'],
      [16.5,'Going to the bedroom'],[19.4,'Lifting the hamper'],[33,'Returning to the washer'],
      [37.94,'Loading the washer'],[39.27,'Washing'],[43.9,'Transferring to the dryer'],
      [45.1,'Drying'],[48.43,'Unloading onto the counter'],[53.38,'Folding by person'],
      [56,'Stacking the towels'],[73.1,'Carrying clean laundry'],[76.2,'Leaving stacks on the bed'],
      [81.2,'Replacing the hamper'],[96,'Returning to the mudroom']),
    camera(f) {
      const t=f*duration,{x,z}=pose
      if(t<2.7||t>95.22) return view(eye,target)
      if(t>32.49&&t<57.6) {
        if(t>46.87 && t<55.73) return view([3.815,1.689,-.414],[2.78,.935,-1.192])
        return view([4.146,1.207,-.437],[2.905,.551,z])
      }
      if(x<-3.36 && z<-1.56) return view([-4.939,1.486,z+.88],[x,.573,z-.315])
      if(x<-3.36) return view([-4.829,1.267,-2.18],[-4.203,.473,-1.08])
      if(x<-2.66) return view([-3.05,1.807,z-1.11],[x,.548,z])
      if(z>1.32 && x<.75) return view([x+1.12,1.622,1.55],[x,.66,1.55])
      if(x<1.1) return view([.98,1.775,z+1.172],[x,.603,z])
      if(x<4.43 && z<-3) return view([x-.68,1.686,z-1.106],[x,.663,z])
      return view([4.9,1.72,z+.985],[x,.625,z])
    }
  }
}
