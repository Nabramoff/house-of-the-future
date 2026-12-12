import { MeshStandardMaterial, Mesh, RingGeometry, MeshBasicMaterial, DoubleSide } from 'three'
import { box, cyl, group, rod, batch, ball } from '../../model'
import type { Unit, Context, V, View } from '../../types'
import { createArm, statusLight } from '../hardware'
import { fixture, handlePivot } from './fixture'
import { ease, mix, keys, direction, offset, interpolate, describe } from './motion'

const lidFinish=new MeshStandardMaterial({color:0xf6f5ef,roughness:.33})
const metal=new MeshStandardMaterial({color:0xb8b9b6,metalness:.75,roughness:.27})
const dark='#4e5150'
const duration=36
const width=.046, reach=.831, accessory=.132
const flange=.98*width
const parked:V=[-.195,.801,.066]

export function tank(ctx:Context,ensuite:boolean):Unit {
  const {frame,world,cover,lever,surface} = ensuite
    ? fixture(ctx,-7.89,-5.12,Math.PI/2)
    : fixture(ctx,-6.14,-.505,0)
  frame.name='Tank lid'
  cover.name='Seat lid'
  const tray=group(frame)
  box(tray,0,.762,.115,.464,.015,.21,lidFinish,.007)
  box(tray,0,.771,.115,.45,.007,.198,dark,.003)
  box(tray,0,.799,.214,.462,.08,.012,lidFinish,.006)
  box(tray,0,.799,.017,.462,.08,.012,lidFinish,.006)
  for(const sign of [-1,1]) {
    box(tray,sign*.226,.799,.115,.012,.08,.204,lidFinish,.006)
    cyl(tray,sign*.209,.776,.168,.006,.006,.005,metal,12)
  }
  box(tray,0,.777,.067,.421,.007,.035,metal,.003)
  box(tray,0,.781,.067,.416,.003,.015,dark,.001)
  rod(tray,[-.174,.838,.022],[.174,.838,.022],.006,metal)
  batch(tray)
  const strip=statusLight(frame,[.164,.812,.22],.09)
  const lid=group(frame,0,.839,.017)
  lid.name='Tank hatch'
  box(lid,0,.012,.097,.469,.025,.216,lidFinish,.012)
  box(lid,0,-.001,.097,.452,.004,.196,'#8b8b85',.002)
  box(lid,0,-.003,.099,.436,.004,.184,'#d5d4cc',.002)
  for(const side of [-1,1]) {
    box(lid,side*.135,-.003,.009,.034,.014,.02,metal,.006)
  }
  batch(lid)

  // A lifting carriage brings the shoulder above the conventional seat hinge.
  const lift=group(frame)
  lift.name='Shoulder rail'
  const slide=box(frame,0,0,0,.063,.012,.042,metal,.005)
  const mast=cyl(frame,0,0,0,.014,.018,1,metal)
  const track=box(frame,0,0,0,.029,.016,1,metal,.005)
  const arm=createArm(lift,[0,0,0],{width,reach,tool:'bare'})
  const tool=group(arm.tip)
  tool.name='Brush and retracting pad'
  cyl(tool,0,.015,0,.013,.016,.029,dark)
  cyl(tool,0,.052,0,.007,.008,.069,metal)
  cyl(tool,0,.081,0,.014,.008,.026,'#cdcac2')
  cyl(tool,0,.092,0,.015,.015,.009,dark)
  batch(tool)

  const brush=group(tool,0,.093,0)
  cyl(brush,0,.014,0,.009,.01,.029,'#c2c4bc')
  for(let i=0;i<32;i++) {
    const theta=2*Math.PI*i/32, c=Math.cos(theta), s=Math.sin(theta)
    for(const row of [0,1,2,3,4,5]){
      const r=(row===5?.016:.021)-.0015*Math.sin(i*13+row*5)
      rod(brush,[.008*c,.005+row*.0046,.008*s],[c*r,.007+row*.0053,s*r],.0017,
        (i+row)%3===0?'#88938d':'#b9c1b7',5)
    }
    rod(brush,[.006*c,.027,.006*s],[.008*c,.038,.008*s],.0025,'#9da99c',5)
  }
  batch(brush)
  const button=group(tool,0,.092,0)
  cyl(button,0,.016,0,.007,.011,.032,'#afada5')
  cyl(button,0,.034,0,.011,.011,.009,dark)
  ball(button,0,.038,0,.010,.002,.010,dark)
  batch(button)
  const pad=group(tool,0,.092,0)
  cyl(pad,0,.013,0,.027,.014,.025,'#b7b5ae')
  cyl(pad,0,.027,0,.031,.028,.008,dark)
  cyl(pad,0,.035,0,.03,.032,.01,'fabric:#e9e5d7')
  batch(pad)
  // Water is visible only between the nozzle and the floor during the spray pass.
  const spray=group(tool,0,accessory,0)
  const drops:Mesh[]=[]
  const clear=new MeshStandardMaterial({color:0xd4e1e0,roughness:.12,transparent:true,opacity:.72})
  for(let i=0;i<18;i++) drops.push(ball(spray,0,0,0,.0018,.0048,.0018,clear,8))
  const rings=[0,1,2].map(()=> {
    const ring=new Mesh(new RingGeometry(.93,1,48),new MeshBasicMaterial({
      color:0xdfeee9,transparent:true,depthWrite:false,opacity:.7,side:DoubleSide,
    }))
    ring.rotation.x=-Math.PI/2
    frame.add(ring)
    return ring
  })

  function update(progress:number) {
    const t=duration*progress
    const gate=(a:number,b:number,c:number,d:number)=>ease(t,a,b)-ease(t,c,d)
    const hatch=gate(.38,1.96,34.03,35.62)
    const raised=gate(1.70,2.75,33.07,34.07)
    const shutter=gate(2.9,3.74,32.15,32.95)
    const extended=gate(4.07,6.68,29.69,31.92)
    const deployed=gate(5.35,7.65,29.26,30.78)
    const seat=gate(6.43,7.95,28.16,29.76)
    strip.set(progress>0&&progress<1)
    lid.rotation.x=-1.496*hatch
    cover.rotation.x=-1.604*seat
    lever.rotation.x=.33*gate(26.32,26.99,27.2,27.88)
    const act=gate(25.1,26.32,27.21,28.51)
    const floorAngle=Math.PI*ease(t,19.43,22.37)
    const base:V=[
      parked[0]*(1-extended),
      parked[1]+.135*raised-.052*deployed,
      parked[2]+.247*deployed+.233*Math.sin(floorAngle),
    ]
    slide.position.set(base[0],.785,parked[2])
    mast.position.set(base[0],(.779+base[1])/2,parked[2])
    mast.scale.y=base[1]-.779
    track.position.set(base[0],base[1],(parked[2]+base[2])*.5)
    track.scale.z=.017+base[2]-parked[2]
    lift.position.fromArray(base)
    lift.visible=track.visible=slide.visible=mast.visible=hatch>0

    // The parked wrist and shoulder sit in two parallel channels. The elbow
    // first pivots into the room before the short rail moves over the seat.
    const stowedAxis=direction([1,0,.236])
    const stowed=offset([parked[0],base[1],.149],stowedAxis,flange+accessory)
    const down:V=[0,-1,0]
    let axis=direction(mix(stowedAxis,down,gate(4.06,5.83,30.92,31.9)))
    let pole:V=[1,.27*extended,.31*deployed]
    let contact=keys(t,
      [4.07,stowed],[5.55,[-.12,.773,.466]],[6.47,[.178,.765,.565]],
      [8.25,[0,.557,.476]],[9.28,[0,.252,.452]],
      [12.29,[0,.252,.452]],[12.93,[0,.561,.476]],
      [13.83,[.151,.424,.473]],[16.86,[.151,.424,.473]],
      [17.71,[.282,.508,.423]],[18.82,[.209,.093,.423]],
      [19.43,[.209,.0015,.423]],[22.37,[-.209,.0015,.423]],
      [23.15,[-.281,.521,.438]],[23.98,[0,.530,.482]],
      [24.61,[0,.235,.45]],[24.91,[0,.235,.45]],
      [25.41,[.172,.519,.441]],[26.32,[.24,.691,.226]],
      [27.2,[.24,.691,.226]],[28.13,[.221,.796,.477]],
      [29.72,[.16,.761,.54]],[30.88,[-.119,.773,.467]],[31.92,stowed],
    )
    const wipe=gate(12.31,13.01,23.29,23.95)
    pad.scale.set(.3+.70*wipe,Math.max(.001,wipe),.3+.70*wipe)
    const press=gate(25.21,25.72,28.12,28.63)
    button.visible=press>.002
    button.scale.y=Math.max(.001,press)
    brush.scale.y=Math.max(.001,1-wipe-press)
    pad.visible=wipe>.002
    brush.visible=wipe+press<.999
    if(t>=9.28&&t<=12.29){
      const q=ease(t,9.28,12.29)
      const angle=q*Math.PI*4
      const pressure=Math.sin(Math.PI*q)
      contact=[.089*Math.cos(angle)*pressure,.252+.06*pressure,.452+.113*Math.sin(angle)*pressure]
    }
    if(t>=13.83&&t<=16.86){
      const angle=ease(t,13.83,16.86)*Math.PI*2
      contact=[.151*Math.cos(angle),.424,.473+.169*Math.sin(angle)]
    }
    if(t>=19.43&&t<=22.37){
      contact=[.209*Math.cos(floorAngle),.0015,.423+.234*Math.sin(floorAngle)]
    }
    const floorPass=gate(16.86,18.61,23.2,24.57)
    pole=mix(pole,[Math.cos(floorAngle),.21,Math.sin(floorAngle)],floorPass)
    pole[1]+=.89*gate(25,26.21,28.61,29.78)
    // Return the elbow above the bowl instead of crossing through the seat.
    if(t>=23.20&&t<=24.57) pole[2]+=.9*Math.sin(Math.PI*ease(t,23.2,24.57))
    spray.visible=t>18.42&&t<19.27
    if(spray.visible) drops.forEach((drop,i)=>{
      const p=(t*4+i/18)%1
      drop.position.set(Math.sin(i*5.42)*p*.052,p*contact[1],Math.cos(i*5.42)*p*.052)
    })
    if(act>0) {
      axis=direction(mix(axis,[-.31,-.95,0],act))
      // The normal chrome lever pivots as the pad bears on the end.
      const leverAngle=lever.rotation.x
      if(t>=26.32&&t<=27.2) contact=[
        handlePivot[0],handlePivot[1]+.008-.09*Math.sin(leverAngle),
        handlePivot[2]+.09*Math.cos(leverAngle),
      ]
      if(t>27.2&&t<27.88) {
        const u=1-ease(t,27.2,27.88)
        contact[1]-=u*.09*Math.sin(.33)
        contact[2]-=u*.09*(1-Math.cos(.33))
      }
    }
    arm.pose(offset(contact,axis,-accessory).map((v,i)=>v-base[i]) as V,shutter,axis,0,pole)
    surface.position.y=-.026*gate(27,28.5,28.85,30.65)
    rings.forEach((ring,i)=>{
      const k=(t-26.8-.22*i)/.82
      ring.visible=k>0&&k<3.0
      if(ring.visible) {
        ring.position.set(0,.248+surface.position.y,.443)
        const size=.009+.063*(k%1)
        ring.scale.set(size,size*1.25,size)
        ring.material.opacity=.85*(1-k%1)
      }
    })
  }
  update(0)
  const view:View={eye:world([.531,1.10,1.504]),target:world([0,.513,.364])}
  const close:View={eye:world([-.135,.976,.368]),target:world([-.164,.935,.168])}
  const bowl:View={eye:world([.428,1.296,1.102]),target:world([0,.47,.414])}
  const handle:View={eye:world([.641,1.144,1.549]),target:world([.08,.74,.314])}
  const floor:View={eye:world([.497,.707,1.367]),target:world([0,.342,.429])}
  return {
    id:ensuite?'ensuite-toilet':'toilet-arm',name:'Toilet arm',
    room:ensuite?'ensuite':'bathroom',object:frame,marker:world([.164,.812,.236]),
    duration,schedule:[630],...view,update,
    text:'Replaces the tank lid and draws water from a tee on the supply line. A four-minute cycle cleans the bowl, seat and floor around the base. The wrist camera stays behind a sliding cover between cycles. A clog goes to the house panel.',
    camera:p=>{
      const t=p*duration
      const detail=ease(t,.6,2.69)-ease(t,3.95,5.55)+ease(t,30.99,32.08)-ease(t,33,34.68)
      const inspection=interpolate(view,close,detail)
      const rim=interpolate(inspection,bowl,.68*(ease(t,7.32,9.15)-ease(t,15.32,16.67)))
      const base=interpolate(rim,floor,ease(t,16.4,18.6)-ease(t,22.31,23.89))
      return interpolate(base,handle,ease(t,24.61,26.23)-ease(t,28.43,30.18))
    },
    phase:p=>describe(p*duration,[
      [0,'Lifting the tank lid'],[2.79,'Opening the camera shutter'],
      [4.07,'Unfolding the arm'],[6.43,'Raising the seat lid'],[8.25,'Scrubbing the bowl'],
      [12.48,'Wiping the seat and rim'],[17.72,'Spraying the floor'],
      [19.32,'Wiping around the base'],[23.2,'Rinsing the brush'],
      [25.1,'Pressing the flush lever'],[28.15,'Lowering the seat lid'],
      [29.8,'Folding the arm'],[32,'Closing the camera shutter'],[33,'Closing the tank lid'],
    ]),
  }
}
