import * as T from 'three'
import {World} from './world'
import {byId} from './rooms'
const root=document.getElementById('root')!
const world=new World()
const camera=new T.PerspectiveCamera(63,innerWidth/innerHeight,.025,90)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(innerWidth,innerHeight)
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.15
root.appendChild(renderer.domElement)
const room=byId(new URLSearchParams(location.search).get('room'))
camera.position.set(...room.eye);camera.rotation.order='YXZ';camera.lookAt(...room.target)
const keys=new Set<string>()
onkeydown=e=>keys.add(e.code)
onkeyup=e=>keys.delete(e.code)
onmousemove=e=>{if(e.buttons){camera.rotation.y-=e.movementX*.003;camera.rotation.x-=e.movementY*.003}}
world.init().then(()=>{
 const walls=[...world.walls,...world.furniture]
 renderer.setAnimationLoop(()=>{
 const dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),dz=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))
 const pos=camera.position.clone()
 const {x,z}=camera.position.add(new T.Vector3(dx,0,dz).applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y).multiplyScalar(.065))
 if(walls.some(([a,b,c,d])=>a-.19<x&&c+.19>x&&b-.19<z&&d+.19>z))camera.position.copy(pos)
 renderer.render(world.scene,camera);root.dataset.ready='true'
 })
})
