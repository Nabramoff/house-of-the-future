import * as T from 'three'
import {box,ball,group,lathe,mat,path,batch} from '../../model'
import type {Context,Unit,V} from '../../types'
import {platform,rest} from './chassis'
import {interval,local,world,phase,transfer,track,mix,view,shift} from './motion'
import type {Stop,Pose} from './motion'

const drive:Stop[]=[
  [0,1.6,1.33,-90,.54],[1.7,1.6,1.33,-90,.54],
  [3,.57,1.33,-90,.54],[4.7,-.97,1.20,-132,.54],
  [7.15,-.97,1.20,-132,.54],[7.72,-.97,1.20,-132,.785],
  [10.9,-.97,1.20,-132,.785],[12.5,.47,.93,-90,.73],
  [13.6,.45,-.18,-90,.693],[16.65,.45,-.18,-90,.693],
  [20.4,.868,-3.986,-180,.858],[23.65,.868,-3.986,-180,.858],
  [24.5,1.43,-3.66,-261,.8],[27.14,4.06,-4.12,-231,.8],
  [28.9,4.25,-5.762,-180,.988],[35.25,4.25,-5.762,-180,.988],
  [37.14,4.14,-3.83,-89,.70],[40.47,.766,-3.38,-43,.70],
  [44.97,.67,1.33,-90,.54],[46.2,1.6,1.33,-90,.54],
  [47.9,1.6,1.33,-90,.54]
]

function sneaker(ctx:Context,x:number,z:number) {
  const g=group(ctx.scene,x,.004,z)
  const leather='#a86642', sole='#d8bd92'
  box(g,0,.018,.019,.111,.03,.18,sole,.014)
  ball(g,0,.021,-.064,.056,.018,.069,sole)
  ball(g,0,.052,-.036,.053,.036,.096,leather)
  box(g,0,.068,.037,.106,.095,.15,leather,.034)
  ball(g,0,.115,.055,.04,.008,.048,'#3c2e26')
  for(let j=0;j<4;j++) {
    const z=-.054+j*.017
    path(g,[[-.035,.076+j*.008,z],[0,.091+j*.009,z+.01],[.035,.076+j*.008,z]],.003,'#e7d8b7')
  }
  batch(g)
  return g
}

// The throw wraps around the curved south arm of the sofa. The free edge is
// animated separately from the contact surface, so it never cuts through it.
function blanket(ctx:Context) {
  const geom=new T.PlaneGeometry(1,1,26,48), position=geom.attributes.position
  const cloth=mat('fabric:#b46b46').clone()
  cloth.side=T.DoubleSide
  cloth.vertexColors=true
  const colors=new Float32Array(position.count*3)
  for(let i=0;i<position.count;i++) {
    const row=Math.floor(i/27)
    const value=(row===43 || row===41 || row===4 || row===6)?.52:1
    colors.fill(value,i*3,i*3+3)
  }
  geom.setAttribute('color',new T.BufferAttribute(colors,3))
  const throwCover=new T.Mesh(geom,cloth)
  throwCover.castShadow=throwCover.receiveShadow=true
  ctx.scene.add(throwCover)
  let previous=-1
  function drape(t:number) {
    const crest=interval(t,8.28,9.09,9.12,10.03)
    const fold=interval(t,8.28,10.03,50,51)
    if (previous===fold) return
    previous=fold
    for(let j=0;j<=48;j++) {
      const v=j/48
      const [,,depth]=track(v,[0,[0,0,.29]],[.22,[0,0,.54]],[.40,[0,0,.596]],[.67,[0,0,.783]],[.75,[0,0,.812]],[1,[0,0,.83]])
      const [,sy,sz]=track(v,[0,[0,.469,.123]],[.43,[0,.47,.512]],[.60,[0,.681,.588]],[1,[0,.699,.58]])
      const [,fy]=track(v,[0,[0,.47,0]],[.22,[0,.479,0]],[.4,[0,.692,0]],[.67,[0,.687,0]],[.75,[0,.641,0]],[1,[0,.393,0]])
      for(let i=0;i<=26;i++) {
        const u=i/26, wave=.009*Math.cos(u*24+v*3)+.006*Math.sin(u*48-v*4)
        const rise=crest*(.18*v+.225*v*v)
        const x=-1.782+u*.438+Math.sin(5*v)*.013
        const y=sy+fold*(fy-sy)+rise+wave+.003*u
        const z=sz+fold*(depth-sz)+.006*Math.sin(13*u)+wave*.52
        position.setXYZ(j*27+i,x,y,z)
      }
    }
    position.needsUpdate=true
    geom.computeVertexNormals()
    geom.computeBoundingSphere()
  }
  drape(0)
  return drape
}

export function tidy(ctx:Context):Unit {
  const unit=platform(ctx,drive,'tidy'), {duration}=unit
  const dish=group(ctx.scene), mug=group(ctx.scene)
  lathe(mug,0,0,0,[[0,0],[.03,0],[.036,.007],[.042,.088],[.041,.093],[.038,.093],[.036,.088],[.03,.013],[0,.013]],'#485749')
  path(mug,[[.032,.073,0],[.062,.071,0],[.067,.041,0],[.037,.022,0]],.006,'#485749')
  lathe(dish,0,0,0,[[0,0],[.046,0],[.065,.009],[.083,.019],[.087,.024],[.084,.026],[.068,.019],[.047,.008],[0,.008]],'#e5dcc3')
  lathe(dish,0,0,0,[[.086,.022],[.0874,.024],[.084,.027],[.081,.026]],'#995432')
  batch(dish); batch(mug)
  const shoe=sneaker(ctx,-1.411,1.207)
  sneaker(ctx,-1.872,1.089)
  const drape=blanket(ctx)
  const eye:V=[-.085,1.28,2.41], target:V=[1.54,.52,1.33]
  let p:Pose

  function cups(t:number,side:number,obj:T.Group,a:V,b:V,lift:number,start:number,drop:number) {
    const pad:V=[side*.109,.419,.303], home=rest(side)
    const gripOffset:V=side===-1?[0,.087,0]:[.065,.021,0]
    let hand=home, grip=0, position:V
    if (t<start) position=a
    else if (t<start+3.01) {
      const take=transfer(t,start,start+3,local(p,a),pad,lift,gripOffset,home)
      position=world(p,take.point)
      hand=take.hand
      grip=take.grip
    } else if(t<drop) position=world(p,pad)
    else if(t<drop+3.01) {
      const give=transfer(t,drop,drop+3,pad,local(p,b),1.044,gripOffset,home)
      position=world(p,give.point)
      hand=give.hand
      grip=give.grip
    } else position=b
    obj.position.set(...position)
    return {hand,grip}
  }

  function update(progress:number) {
    const t=duration*progress
    p=unit.advance(t)
    drape(t)
    const left=cups(t,-1,mug,[-.17,.365,-.18],[4.30,.919,-6.36],.556,13.61,32.13)
    const right=cups(t,1,dish,[.81,.754,-4.665],[4.30,.91,-6.36],.87,20.49,29)
    const shoeStart:V=[-1.411,.004,1.207], shoeEnd:V=[-1.711,.004,1.081]
    if (t>=4.7 && t<=7.13) {
      const pick=transfer(t,4.7,7.13,local(p,shoeStart),local(p,shoeEnd),.19,[0,.111,.048],rest(1))
      right.hand=pick.hand
      right.grip=pick.grip
      shoe.position.set(...world(p,pick.point))
    } else shoe.position.set(...(t<4.7?shoeStart:shoeEnd))
    if (t>=7.73 && t<=10.82) {
      const a=local(p,[-1.44,.706,.58]),b=local(p,[-1.44,.403,.831])
      left.hand=track(t,[7.73,rest(-1)],[8.18,a],[8.28,a],[9.09,shift(mix(a,b,.5),0,.405)],[10.03,b],[10.16,b],[10.82,rest(-1)])
      left.grip=interval(t,8.18,8.28,10.03,10.16)
    }
    unit.hand(-1,t,left.hand,left.grip)
    unit.hand(1,t,right.hand,right.grip)
  }
  update(0)
  return {
    id:'tidy', name:'Tidy unit', room:'living', eye, target,
    marker:unit.marker,position:unit.position,object:unit.object,
    duration, schedule:[565,1150],
    text:'The side cabinet holds a wheeled base and two folding arms. It pairs shoes and straightens the throw, then carries cups and plates to the sink. The dining table has no equipment of its own.',
    update,phase:f=>phase(f*duration,[4.7,'Leaving the side cabinet'],[7.4,'Pairing the shoes'],[11,'Folding the throw'],[16.7,'Collecting the mug'],[23.7,'Clearing the table'],[28.9,'Carrying dishes to the sink'],[35.25,'Setting down the dishes'],[46.3,'Returning to the dock']),
    camera(f) {
      const t=f*duration, {x,z}=p
      if(t<2.35 || t>45.5) return view(eye,target)
      if(t<12) return view([Math.max(-2.185,x-.855),1.48,z+1.122],[x-.193,.48,z-.18])
      if(t<18 || t>39) return view([1.25,1.47,z+1.32],[x-.27,.54,z])
      if(t<24.5) return view([1.816,1.61,-3.23],[x,.62,z-.235])
      if(t<27.7 || t>36.2) return view([x-1.26,1.65,z-.65],[x,.58,z])
      return view([3.01,1.5,-4.78],[4.25,.806,-5.96])
    }
  }
}
