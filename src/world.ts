import { entryFinish } from './trim'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { box, group, mat, batch } from './model'
import type { Rect } from './rooms'
import type { Context, Unit } from './types'

export class World {
  scene = new T.Scene()
  objects = group(this.scene)
  roof = group(this.scene)
  outside = group(this.scene)
  panels = group(this.objects)
  walls: Rect[] = []
  furniture: Rect[] = []
  units: Unit[] = []
  locked = false
  sun = new T.DirectionalLight(0xffebcb, 3)
  sky = new T.HemisphereLight(0xfffbf1, 0xf5e8d7, 1)
  lamps: T.PointLight[] = []
  background!: T.Texture
  ctx: Context = {
    scene: this.objects,
    block: (...r) => this.furniture.push(r),
    garage: (t) => {
      this.panels.position.y = t * 2.36
    },
    privacy: () => this.locked,
    links: {},
  }

  async init() {
    const base = import.meta.env.BASE_URL
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const parts = ['shell', 'social', 'suite']
    // A transient image failure should not prevent the geometry from opening.
    const image = async (name: string) => {
      try {
        return await new T.TextureLoader().loadAsync(base + name)
      } catch {
        return new T.TextureLoader().loadAsync(base + name + '?retry=1').catch(() => undefined)
      }
    }
    const [env, background, models, ao, blocks] = await Promise.all([
      new HDRLoader().loadAsync(base + 'maps/garden.hdr'),
      image('maps/garden.webp'),
      Promise.all(parts.map((name) => loader.loadAsync(base + name + '-ao.glb'))),
      Promise.all(parts.map((name) => image(name + '-ao.webp'))),
      Promise.all(parts.map((name) => fetch(base + name + '.json').then((r) => r.json() as Promise<Rect[]>))),
    ])
    this.background = background || env
    env.mapping = this.background.mapping = T.EquirectangularReflectionMapping
    if (background) background.colorSpace = T.SRGBColorSpace
    this.scene.environment = env
    this.scene.background = this.background
    this.walls = blocks[0]
    this.furniture.push(...blocks.slice(1).flat())
    models.forEach(({ scene }, i) => {
      const atlas = ao[i]
      if (atlas) {
        atlas.channel = 1
        atlas.flipY = false
      }
      const ceiling: T.Object3D[] = []
      scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        const key = o.material.name
        o.material = mat(key)
        if (atlas && !o.material.transparent && key !== 'lamp' && !key.startsWith('ceiling-')) {
          o.material = o.material.clone()
          o.material.aoMap = atlas
        }
        o.castShadow = o.receiveShadow = !o.material.transparent
        if (key.startsWith('ceiling')) ceiling.push(o)
        if (key === 'ceiling') {
          o.material.shadowSide = T.DoubleSide
          o.material.emissive.set('#faeedd')
          o.material.emissiveIntensity = 0.115
        }
      })
      this.objects.add(scene)
      ceiling.forEach((ob) => this.roof.attach(ob))
    })
    entryFinish(this.objects)
    for (let i = 0; i < 6; i++) box(this.panels, 5, 0.194 + i * 0.39, 7, 5.09, 0.387, 0.075, '#e1dfd8', 0.009)
    box(this.outside, 4.99, -0.07, 9.45, 5.52, 0.125, 4.93, 'plaster:#b0aaa1')
    box(this.outside, 0, -0.128, 14, 40, 0.1, 4.32, '#575755')
    box(this.outside, 0, -0.076, 9.39, 1.52, 0.136, 4.9, 'stone')
    box(this.outside, 0, -0.12, 8.62, 23, 0.065, 7, '#657246')
    batch(this.outside)
    this.sun.castShadow = true
    const res = innerWidth < 750 ? 1024 : 2048
    this.sun.shadow.mapSize.set(res, res)
    Object.assign(this.sun.shadow.camera, {
      left: -10.7,
      right: 10.7,
      bottom: -10.7,
      top: 10.7,
      near: 0.5,
      far: 50,
    })
    this.sun.shadow.normalBias = 0.016
    this.sun.shadow.bias = -0.00014
    this.scene.add(this.sky, this.sun, this.sun.target)
    for (const [x, z] of [
      [-0.3, -1.1],
      [-4, -4.6],
      [5, -4.3],
      [-5.6, 4.4],
      [4, 3],
    ]) {
      const light = new T.PointLight(0xffc687, 0, 6, 1.8)
      light.position.set(x, 2.48, z)
      this.lamps.push(light)
      this.scene.add(light)
    }
    this.time(850)
  }

  overview(active: boolean) {
    this.roof.visible = this.outside.visible = !active
    this.scene.background = active ? new T.Color('#dfdcd4') : this.background
    this.sun.shadow.needsUpdate = true
  }
  time(minute: number) {
    const day = Math.max(0, Math.sin(((minute - 360) * Math.PI) / 830))
    const dayFactor = T.MathUtils.smoothstep(day, 0, 0.35)
    const warm = new T.Color('#ffad62')
    this.sun.color.copy(warm).lerp(new T.Color('#fff1dd'), day ** 2)
    this.sun.position.set(10 * Math.cos(((minute - 360) * Math.PI) / 830), 1.95 + day * 3.1, -16)
    this.sun.intensity = 3.8 * day ** 0.44
    this.sky.color.set('#f8faff').lerp(new T.Color('#ffdebd'), 1 - dayFactor)
    this.sky.intensity = 0.4 + 0.58 * dayFactor
    this.scene.environmentIntensity = 0.14 + 0.39 * dayFactor
    this.scene.backgroundIntensity = 0.045 + dayFactor * 1.36
    this.sun.shadow.needsUpdate = true
    this.lamps.forEach((l) => (l.intensity = 0.3 + 6 * (1 - dayFactor)))
    mat('lamp').emissiveIntensity = 1.6 - dayFactor
    mat('ceiling-light').emissiveIntensity = 2 - 1.82 * dayFactor
  }
}
