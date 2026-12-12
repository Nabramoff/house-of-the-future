import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial,
  DataTexture, LinearFilter, MeshBasicMaterial, PlaneGeometry,
  type Object3D,
} from 'three'
import { box, cyl, group, path, rod, batch } from '../../model'
import type { Context, V } from '../../types'

// A cross-section describes an elliptical profile parallel to the floor.
// The last values control squareness and the small amount of baked recess shade.
type Section = [height:number, halfWidth:number, halfDepth:number, centerZ:number, exponent?:number, shade?:number]

const china = new MeshStandardMaterial({
  color: 0xf9f8f4, roughness: .21, vertexColors: true,
})
const resin = new MeshStandardMaterial({
  color: 0xfaf9f6, roughness: .32, vertexColors: true,
})
const water = new MeshStandardMaterial({
  color: 0xc8dcdb, roughness: .08, vertexColors: true,
})

function contour(parent:Object3D, material:MeshStandardMaterial, rings:Section[]) {
  const segments = 56, verts:number[] = [], rgb:number[] = [], faces:number[] = []
  const pow = (v:number,n:number) => Math.sign(v) * Math.pow(Math.abs(v), n)
  for (const [r, [y,w,d,z,e=1,a=1]] of rings.entries()) {
    for (let i=0; i<segments; ++i) {
      const ang = i / segments * Math.PI * 2
      verts.push(w * pow(Math.sin(ang),e), y, z + d * pow(Math.cos(ang),e))
      rgb.push(a,a,a)
      if (r===0) continue
      const b=(r-1)*segments+i, c=(r-1)*segments+(i+1)%segments
      faces.push(b,c,b+segments, c,c+segments,b+segments)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new Float32BufferAttribute(verts,3))
  mesh.setAttribute('color', new Float32BufferAttribute(rgb,3))
  mesh.setIndex(faces)
  mesh.computeVertexNormals()
  const form = new Mesh(mesh,material)
  form.castShadow = form.receiveShadow = true
  parent.add(form)
  return form
}

export const seatPivot:V = [0,.427,.265]
export const handlePivot:V = [.24,.683,.136]

// Light reaching the narrow gaps at the floor and wall is occluded by the
// fixture, which is installed separately from the baked architecture.
function contactMap(ground:boolean) {
  const n=128, rgba=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const x=(i%n+.5)/n-.5, y=(Math.floor(i/n)+.5)/n-.5
    const a=Math.abs(x*(ground?.82:.94))-(ground?.141:.221)
    const b=Math.abs(y*(ground?.96:1.04))-(ground?.261:.245)
    const r=ground?.063:.045
    const d=Math.max(0,Math.hypot(Math.max(0,a+r),Math.max(0,b+r))-r)
    const shade=ground
      ? (.41*Math.exp(-d/.017)+.225*Math.exp(-d/.089))*(.296-y*.96>0?1:0)
      : .43*Math.exp(-d/.072)
    rgba.set([255,255,255,Math.round(255*shade)],4*i)
  }
  const map=new DataTexture(rgba,n,n)
  map.minFilter=map.magFilter=LinearFilter
  map.needsUpdate=true
  return new MeshBasicMaterial({map,color:0x392e25,transparent:true,depthWrite:false})
}
const floorContact=contactMap(true), wallContact=contactMap(false)

// The model origin is the wall, at floor level. Positive Z points into the room.
export function fixture(ctx:Context,x:number,z:number,yaw:number) {
  const frame = group(ctx.scene,x,0,z,yaw)
  const fixed = group(frame)
  const floor=new Mesh(new PlaneGeometry(.82,.96),floorContact)
  floor.position.set(0,.002,.296)
  floor.rotation.x=-Math.PI/2
  const wall=new Mesh(new PlaneGeometry(.94,1.04),wallContact)
  wall.position.set(0,.531,.002)
  frame.add(floor,wall)
  const world = ([u,y,v]:V):V => [
    x+u*Math.cos(yaw)+v*Math.sin(yaw),y,z-u*Math.sin(yaw)+v*Math.cos(yaw),
  ]
  const [x1,,z1] = world([-.245,0,0]), [x2,,z2] = world([.245,0,.68])
  ctx.block(Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2))

  // One continuous slip-cast skirt, bowl and inner rim.
  contour(fixed, china, [
    [.001,.138,.265,.295,.48,.17], [.005,.143,.271,.295,.48,.31],
    [.014,.146,.274,.295,.48,.61], [.033,.146,.274,.295,.48,.75],
    [.119,.136,.254,.295,.49,.71], [.162,.135,.251,.295,.51,.62],
    [.193,.139,.262,.296,.52,.68], [.224,.149,.280,.306,.56,.75],
    [.250,.161,.299,.326,.60,.87], [.273,.17,.31,.338,.65],
    [.303,.178,.317,.346,.68], [.344,.183,.32,.351,.68],
    [.38,.184,.32,.352,.67], [.387,.183,.32,.352,.67],
    [.392,.18,.317,.352,.67,.77], [.395,.171,.306,.353,.69,.59],
    [.395,.153,.206,.451,.92,.57], [.394,.139,.167,.467,.95,.72],
    [.389,.132,.161,.467,.95,.95], [.376,.131,.160,.467,.95,.72],
    [.362,.132,.163,.467,.95,.88], [.331,.129,.158,.463,.95,.81],
    [.298,.115,.143,.46,.96,.75], [.259,.09,.113,.45,1,.66],
    [.236,.079,.096,.44,1,.55], [.218,.063,.074,.428,1,.45],
    [.211,.001,.001,.419,1,.36],
  ])
  const surface = contour(frame,water,[
    [.25,.085,.107,.446,1,.68],[.247,.079,.096,.445,1,.85],
    [.247,.05,.065,.437,1,.79],[.247,.001,.001,.414,1,.47],
  ])

  // Tank flares very slightly toward the rim.
  contour(fixed,china,[
    [.393,.149,.072,.114,.39,.6],[.4,.162,.078,.114,.39,.79],
    [.416,.184,.086,.114,.37,.87],[.441,.195,.09,.114,.35,.77],
    [.548,.211,.093,.114,.32],[.738,.227,.098,.114,.32,.76],
    [.747,.227,.098,.114,.32,.62],[.753,.222,.093,.114,.32,.76],
    [.754,.001,.001,.114,.32,.65],
  ])
  box(fixed,0,.755,.114,.446,.005,.186,'#797a75',.002)

  // Supply valve, T fitting and braided feed routed up the back of the tank.
  cyl(fixed,-.173,.218,.011,.036,.036,.022,'steel',24,0,Math.PI/2)
  rod(fixed,[-.173,.218,.02],[-.173,.218,.096],.013,'steel')
  cyl(fixed,-.173,.219,.1,.023,.023,.016,'steel',24,0,Math.PI/2)
  for(const y of [.24,.271,.392]){
    cyl(fixed,-.173,y,.063,.015,.015,.018,'steel',6)
  }
  rod(fixed,[-.173,.22,.063],[-.173,.29,.063],.011,'steel')
  path(fixed,[[-.173,.285,.063],[-.173,.315,.063],[-.164,.366,.065],[-.164,.412,.065]],.008,'steel')
  path(fixed,[[-.173,.259,.063],[-.205,.259,.062],[-.208,.301,.024],[-.21,.717,.014],[-.21,.762,.036]],.005,'#b6b3aa')
  // Soft-close hinge feet and axle.
  for (const s of [-1,1]) {
    cyl(fixed,s*.073,.398,.265,.02,.021,.008,'steel')
    box(fixed,s*.073,.411,.265,.018,.028,.018,'steel',.005)
    for(const dz of [-.078,.078]){
      box(fixed,s*.138,.399,.471+dz,.024,.008,.049,'#d0ccc1',.004)
    }
  }
  rod(fixed,[-.096,.427,.265],[.096,.427,.265],.009,'steel')
  box(fixed,0,.414,.302,.179,.022,.068,'white',.01)
  contour(fixed,resin,[
    [.403,.17,.186,.473,.9,.7], [.405,.177,.19,.473,.9,.87],
    [.412,.178,.191,.473,.9], [.418,.176,.19,.473,.9],
    [.423,.166,.181,.473,.9], [.423,.154,.17,.473,.9],
    [.419,.128,.148,.473,.96], [.412,.123,.144,.473,.96,.9],
    [.405,.125,.146,.473,.96,.78], [.403,.136,.156,.473,.96,.72],
    [.403,.17,.186,.473,.9,.7],
  ])
  const cover = group(frame,...seatPivot)
  for (const s of [-1,1]) {
    box(cover,s*.05,.009,.025,.028,.021,.063,'white',.008)
    rod(cover,[s*.036,0,0],[s*.064,0,0],.011,'white')
  }
  contour(cover,resin,[
    [.002,.001,.001,.205,1,.88], [.002,.15,.173,.205,.88,.93],
    [.003,.174,.19,.205,.88,.95], [.006,.182,.196,.205,.88],
    [.013,.183,.197,.205,.88], [.019,.18,.195,.205,.88],
    [.022,.163,.181,.205,.88], [.026,.105,.132,.205,.93],
    [.028,.001,.001,.205,1],
  ])
  rod(fixed,[.208,.683,.136],[.235,.683,.136],.022,'steel',24)
  const lever = group(frame,...handlePivot)
  cyl(lever,0,0,0,.015,.015,.014,'steel',24,0,0,Math.PI/2)
  box(lever,0,0,.052,.016,.014,.112,'steel',.006)
  box(lever,0,.001,.09,.022,.014,.046,'steel',.006)
  batch(fixed)
  return {frame,world,cover,lever,surface}
}
