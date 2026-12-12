import * as T from 'three'
import { box,cyl,rod,group,path } from '../../model'
import type {V} from '../../types'
import { gasket,graphite,half,ring,type Parent } from './detail'

// Longitudinal interpolation of belt line, cowl, pillars and roof.
// Rows give longitudinal station, roof half-width, height and shoulder half-width.
const rails = [
  [-2.245,.58,.63,.703],[-2.193,.707,.732,.814],[-1.89,.716,.815,.875],
  [-1.40,.7,.857,.898],[-1.03,.714,.901,.9],[-.514,.664,1.265,.898],
  [-.19,.651,1.414,.897],[.08,.61,1.458,.897],[.893,.62,1.46,.897],
  [1.285,.634,1.422,.896],[1.80,.681,1.245,.893],[2.108,.713,1.017,.854],
  [2.201,.7,.915,.823],[2.227,.654,.701,.759]
]
const paint = new T.MeshStandardMaterial({color:'#637872',metalness:.49,roughness:.24,side:T.DoubleSide})
const glass = new T.MeshStandardMaterial({color:'#223135',metalness:.53,roughness:.16,side:T.DoubleSide})

function skin(p:Parent, rings:V[][],material:T.Material, solid=false) {
  const shape=new T.BufferGeometry()
  const positions=new Float32Array(rings.flat(2))
  const n=rings[0].length
  const indices:number[]=[]
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n-1;i++){
    const a=j*n+i
    indices.push(a,a+1,a+n,a+1,a+n+1,a+n)
  }
  if(solid){
    for(let i=1;i<n-2;i++)for(const offset of [0,(rings.length-1)*n]) {
      indices.push(offset,offset+i,offset+i+1)
    }
  }
  shape.setAttribute('position',new T.BufferAttribute(positions,3))
  shape.setIndex(indices); shape.computeVertexNormals()
  const mesh=new T.Mesh(shape,material)
  mesh.castShadow=true; mesh.receiveShadow=true; p.add(mesh)
}
function wheel(g:Parent,s:number,z:number) {
  const p=group(g,s*.809,.342,z,s*half)
  cyl(p,0,0,0,.323,.323,.211,gasket,40,0,half)
  ring(p,0,0,.071,.293,.048,gasket,48)
  ring(p,0,0,.111,.262,.005,'#282a2b',40)
  cyl(p,0,0,.107,.235,.235,.021,graphite,40,0,half)
  ring(p,0,0,.123,.226,.011,'steel',48)
  for(let i=0;i<10;i++){
    const spoke=group(p)
    spoke.rotation.z=i*Math.PI*.2
    box(spoke,.014,.134,.12,.048,.174,.017,'#8d908c',.005,0,0,-.18)
    if(i%2===0)cyl(spoke,0,.053,.14,.009,.009,.012,graphite,10,0,half)
  }
  cyl(p,0,0,.128,.078,.078,.018,'steel',24,0,half)
  cyl(p,0,0,.138,.034,.034,.011,graphite,20,0,half)
  const arch:V[]=[]
  for(let i=0;i<=14;i++)arch.push([.37*Math.cos(i*Math.PI/14),.367*Math.sin(i*Math.PI/14),.086])
  path(p,arch,.024,graphite)
}
export function wagon(p:Parent){
  const car=group(p,6.315,0,4.082)
  const sections = rails.map(([z,rx,h,b])=>{
    const shoulder=Math.min(.865,h-.075)
    const belt=shoulder-.053
    const flank:V[]=[
      [.945*b,.206,z],[b,.296,z],[b*1.006,belt,z],[b,shoulder,z],
      [b-.042,shoulder+.034,z],[b-.098,shoulder+.052,z],
      [rx+.035,h-.022,z],[rx,h,z],[rx*.861,h+.027,z],
    ]
    return [...flank,[0,h+.051,z] as V,...flank.slice().reverse().map(([x,y,z]):V=>[-x,y,z])]
  })
  skin(car,sections,paint,true)
  box(car,0,.234,0,1.674,.129,4.204,graphite,.051)
  for(const s of [-1,1]){
    wheel(car,s,-1.354);wheel(car,s,1.385)
    box(car,s*.883,.246,0,.038,.075,2.047,graphite,.016)
    const glazing=rails.slice(4,12).map(([z,rx,h,b]):V[]=>[
      [s*(b-.078),.912,z],[s*(rx+.043),h-.017,z]
    ])
    glazing[0]=[[s*.83,.915,-.934],[s*.784,.971,-.883]]
    glazing[glazing.length-1]=[[s*.775,.935,2.027],[s*.727,1.033,2.025]]
    skin(car,glazing,glass)
    path(car,glazing.map(([v])=>v),.013,'steel')
    path(car,glazing.map(([,v])=>v),.019,graphite)
    for(const i of [3,5])rod(car,glazing[i][0],glazing[i][1],.034,gasket)
    rod(car,glazing[0][0],glazing[0][1],.012,gasket)
    rod(car,glazing[7][0],glazing[7][1],.014,gasket)
    for(const z of [-.935,.085,1.267]){
      path(car,[[s*.887,.841,z],[s*.907,.781,z],[s*.908,.538,z],[s*.901,.306,Math.min(z,1.026)]],.003,graphite)
    }
    for(const z of [-.106,1.056])box(car,s*.906,.74,z,.021,.029,.178,graphite,.009)
    rod(car,[s*.83,.868,-.714],[s*.972,.994,-.731],.033,graphite)
    box(car,s*.995,.996,-.738,.207,.105,.113,paint,.047)
    box(car,s*1.013,.996,-.688,.158,.075,.016,glass,.008)
    box(car,s*.595,.594,-2.232,.413,.073,.034,'#c4c7b9',.016,-s*.089)
    box(car,s*.592,.65,2.218,.433,.087,.034,'#923e31',.016,s*.118)
  }
  for(const entries of [rails.slice(4,8),rails.slice(9,13)]){
    skin(car,entries.map(([z,r,h]):V[]=>[
      [-r,h+.016,z],[-r*.87,h+.035,z],[0,h+.059,z],[r*.87,h+.035,z],[r,h+.016,z]
    ]),glass)
  }
  box(car,0,.368,-2.238,1.128,.095,.034,graphite,.013)
  box(car,0,.544,-2.253,.365,.159,.021,'#d6d2c7')
  box(car,0,.529,2.234,.365,.159,.021,'#d6d2c7')
  box(car,0,.374,2.227,1.225,.064,.032,graphite,.015)
  // North starboard quarter. A displayed plug sits inside the recess at engagement.
  const port=group(car,.911,.722,-1.033,half)
  box(port,0,0,0,.169,.172,.017,gasket,.008)
  ring(port,0,0,.015,.057,.006,'#797e7b',20)
  for(let i=0;i<5;i++)cyl(port,.031*Math.cos(i*1.257),.031*Math.sin(i*1.257),.01,.009,.009,.012,'steel',12,0,half)
}
export function chargeFlap(p:Parent) {
  const flap=group(p,7.253,.813,3.049,half)
  box(flap,0,-.092,0,.184,.19,.018,paint,.008)
  return flap
}
