import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {box,group,mat,batch} from './model'
import type {Rect} from './rooms'
import type {Context,Unit} from './types'

export class World {
  scene=new T.Scene()
  objects=group(this.scene)
  roof=group(this.scene)
  outside=group(this.scene)
  panels=group(this.objects)
  walls:Rect[]=[]
  furniture:Rect[]=[]
  units:Unit[]=[]
  locked=false
  sun=new T.DirectionalLight(0xffebcb,3)
  sky=new T.HemisphereLight(0xfffbf1,0xf5e8d7,1)
  lamps:T.PointLight[]=[]
  background!:T.Texture
  ctx:Context={
    scene:this.objects, block:(...r)=>this.furniture.push(r),
    garage:(t)=>{this.panels.position.y=t*2.36},
    privacy:()=>this.locked,links:{}
  }

  async init(){
    const base=import.meta.env.BASE_URL
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const parts=['shell','social','suite']
    const [env,background,models,ao,blocks]=await Promise.all([
      new HDRLoader().loadAsync(base+'maps/garden.hdr'),
      new T.TextureLoader().loadAsync(base+'maps/garden.webp'),
      Promise.all(parts.map(name=>loader.loadAsync(base+name+'-ao.glb'))),
      Promise.all(parts.map(name=>new T.TextureLoader().loadAsync(base+name+'-ao.webp'))),
      Promise.all(parts.map(name=>fetch(base+name+'.json').then(r=>r.json() as Promise<Rect[]>)))
    ])
    this.background=background
    env.mapping=background.mapping=T.EquirectangularReflectionMapping
    background.colorSpace=T.SRGBColorSpace
    this.scene.environment=env
    this.scene.background=background
    this.walls=blocks[0]
    this.furniture.push(...blocks.slice(1).flat())
    models.forEach(({scene},i)=>{
      ao[i].channel=1;ao[i].flipY=false
      const ceiling:T.Object3D[]=[]
      scene.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        const key=o.material.name
        o.material=mat(key)
        if(!o.material.transparent&&key!=='lamp'&&!key.startsWith('ceiling-')){
          o.material=o.material.clone();o.material.aoMap=ao[i]
        }
        o.castShadow=o.receiveShadow=!o.material.transparent
        if(key.startsWith('ceiling'))ceiling.push(o)
        if(key==='ceiling')o.material.shadowSide=T.DoubleSide
      })
      this.objects.add(scene)
      ceiling.forEach(ob=>this.roof.attach(ob))
    })
    for(let i=0;i<6;i++)box(this.panels,5,.194+i*.39,7,5.09,.387,.075,'#e1dfd8',.009)
    box(this.outside,4.99,-.07,9.45,5.52,.125,4.93,'plaster:#b0aaa1')
    box(this.outside,0,-.128,14,40,.10,4.32,'#575755')
    box(this.outside,0,-.076,9.39,1.52,.136,4.9,'stone')
    box(this.outside,0,-.12,8.62,23,.065,7,'#657246')
    batch(this.outside)
    this.sun.castShadow=true
    const res=innerWidth<750?1024:2048
    this.sun.shadow.mapSize.set(res,res)
    Object.assign(this.sun.shadow.camera,{left:-10.7,right:10.7,bottom:-10.7,top:10.7,near:.5,far:50})
    this.sun.shadow.normalBias=.016;this.sun.shadow.bias=-.00014
    this.scene.add(this.sky,this.sun,this.sun.target)
    for(const [x,z] of [[-.3,-1.1],[-4,-4.6],[5,-4.3],[-5.6,4.4],[4,3]]){
      const light=new T.PointLight(0xffc687,0,6,1.8)
      light.position.set(x,2.48,z);this.lamps.push(light);this.scene.add(light)
    }
    this.time(870)
  }

  overview(active:boolean){
    this.roof.visible=this.outside.visible=!active
    this.scene.background=active?new T.Color('#dfdcd4'):this.background
    this.sun.shadow.needsUpdate=true
  }
  time(minute:number){
    const day=Math.max(0,Math.sin((minute-360)*Math.PI/830))
    const dayFactor=T.MathUtils.smoothstep(day,0,.35)
    const warm=new T.Color('#ffad62')
    this.sun.color.copy(warm).lerp(new T.Color('#fff1dd'),day**2)
    this.sun.position.set(10*Math.cos((minute-360)*Math.PI/830),3+day*6,-16)
    this.sun.intensity=3.8*day**.44
    this.sky.color.set('#f8faff').lerp(new T.Color('#ffdebd'),1-dayFactor)
    this.sky.intensity=.38+.58*dayFactor
    this.scene.environmentIntensity=.14+.39*dayFactor
    this.scene.backgroundIntensity=.045+dayFactor*1.36
    this.sun.shadow.needsUpdate=true
    this.lamps.forEach(l=>l.intensity=.3+6*(1-dayFactor))
    mat('lamp').emissiveIntensity=1.6-dayFactor
    mat('ceiling-light').emissiveIntensity=2-1.82*dayFactor
  }
}
