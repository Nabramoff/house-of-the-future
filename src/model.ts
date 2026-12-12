import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { M, V } from './types'

const cache = new Map<string, T.MeshStandardMaterial>(),
  maps = new Map<string, T.Texture>()
const scale: Record<string, number> = {
  floor: 2.3,
  oak: 0.85,
  walnut: 1,
  plaster: 1,
  stone: 1.5,
  fabric: 0.48,
  tile: 1.9,
  steel: 0.5,
}
const colors: Record<string, string> = {
  black: '#252525',
  white: '#f3f2ed',
  brass: '#c09258',
  glass: '#bbd5d5',
  mirror: '#d9dcdb',
  lamp: '#fff1d8',
  ceiling: '#f4efe9',
  'ceiling-rim': '#ddd8ca',
  'ceiling-light': '#fff9ed',
}
const loader = new T.TextureLoader()
function texture(name: string, channel: string) {
  const id = name + '.' + channel
  if (!maps.has(id)) {
    const tex = loader.load(import.meta.env.BASE_URL + 'maps/' + id + '.webp')
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.setScalar(1 / scale[name])
    tex.anisotropy = name === 'floor' ? 8 : 2
    if (channel === 'color') tex.colorSpace = T.SRGBColorSpace
    maps.set(id, tex)
  }
  return maps.get(id)!
}
export function mat(key: string) {
  if (cache.has(key)) return cache.get(key)!
  const [name, tint] = key.split(':')
  const color = tint || colors[name] || (name.startsWith('#') ? name : '#ffffff')
  const m = new T.MeshStandardMaterial({ color, roughness: 0.64, side: T.DoubleSide })
  if (scale[name] && typeof document !== 'undefined') {
    m.map = texture(name, 'color')
    m.normalMap = texture(name, 'normal')
    m.normalScale.setScalar(name === 'floor' ? 0.43 : 0.64)
    m.roughnessMap = m.aoMap = texture(name, 'arm')
    m.roughness = 1
    if (name === 'steel') m.metalness = 0.73
  }
  if (name === 'brass' || name === 'mirror') {
    m.metalness = 0.92
    m.roughness = name === 'mirror' ? 0.065 : 0.35
  }
  if (name === 'glass' || name === 'window') {
    m.transparent = true
    m.opacity = name === 'glass' ? 0.17 : 0.036
    m.depthWrite = false
    m.roughness = 0.13
  }
  if (name === 'lamp' || name === 'ceiling-light') {
    m.emissive.set('#ffe3b8')
    m.emissiveIntensity = 0.65
  }
  m.name = key
  cache.set(key, m)
  return m
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, ry = 0) {
  const ob = new T.Group()
  ob.position.set(x, y, z)
  ob.rotation.y = ry
  parent.add(ob)
  return ob
}
function part(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  g: T.BufferGeometry,
  m: M,
  ry = 0,
  rx = 0,
  rz = 0,
) {
  const obj = new T.Mesh(g, typeof m === 'string' ? mat(m) : m)
  obj.position.set(x, y, z)
  obj.rotation.set(rx, ry, rz)
  obj.castShadow = obj.receiveShadow = !obj.material.transparent
  p.add(obj)
  return obj
}
export function box(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: M,
  r = 0.006,
  ry = 0,
  rx = 0,
  rz = 0,
) {
  const g =
    r > 0
      ? new RoundedBoxGeometry(w, h, d, r > 0.016 ? 2 : 1, Math.min(r, w * 0.495, h * 0.495, d * 0.495))
      : new T.BoxGeometry(w, h, d)
  const uv = g.attributes.uv
  if (typeof m === 'string' && scale[m.split(':')[0]])
    for (let i = 0; i < uv.count; i++) {
      const j = Math.floor((i * 6) / uv.count)
      uv.setXY(i, uv.getX(i) * (j < 2 ? d : w), uv.getY(i) * (j === 2 || j === 3 ? d : h))
    }
  return part(p, x, y, z, g, m, ry, rx, rz)
}
export function cyl(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  rt: number,
  rb: number,
  h: number,
  m: M,
  n = 24,
  ry = 0,
  rx = 0,
  rz = 0,
) {
  return part(p, x, y, z, new T.CylinderGeometry(rt, rb, h, n), m, ry, rx, rz)
}
export function ball(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  m: M,
  n = 16,
) {
  const o = part(p, x, y, z, new T.SphereGeometry(1, n, Math.max(6, n >> 1)), m)
  o.scale.set(rx, ry, rz)
  return o
}
export function rod(p: T.Object3D, a: V, b: V, r: number, m: M, n = 12) {
  const delta = new T.Vector3(...b).sub(new T.Vector3(...a))
  const ob = cyl(p, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, r, delta.length(), m, n)
  ob.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return ob
}
export function lathe(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  profile: [number, number][],
  m: M,
  n = 32,
) {
  return part(
    p,
    x,
    y,
    z,
    new T.LatheGeometry(
      profile.map((t) => new T.Vector2(...t)),
      n,
    ),
    m,
  )
}
export function path(p: T.Object3D, points: V[], r: number, m: M) {
  return part(
    p,
    0,
    0,
    0,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
      Math.max(12, points.length * 3),
      r,
      8,
      false,
    ),
    m,
  )
}
export function label(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  color = '#282521',
  background = 'transparent',
  ry = 0,
) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = Math.ceil((c.width * h) / w)
  const g = c.getContext('2d')!
  g.fillStyle = background
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = color
  g.font = '500 ' + c.height * 0.71 + 'px Arial'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 256, c.height / 2, 501)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return part(
    p,
    x,
    y,
    z,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    ry,
  )
}
export function batch(p: T.Object3D) {
  const buckets = new Map<T.Material, T.Mesh[]>()
  p.updateWorldMatrix(true, true)
  const base = p.matrixWorld.clone().invert()
  p.traverse((o) => {
    if (
      !(o instanceof T.Mesh) ||
      o.material.transparent ||
      Array.isArray(o.material) ||
      o.geometry.attributes.color ||
      !o.geometry.attributes.uv ||
      o === p
    )
      return
    if (!buckets.has(o.material)) buckets.set(o.material, [])
    buckets.get(o.material)!.push(o)
  })
  for (const [m, parts] of buckets) {
    if (parts.length < 2) continue
    const gs = parts.map((o) => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(base, o.matrixWorld))
      return g
    })
    const merged = mergeGeometries(gs)
    if (merged) {
      parts.forEach((o) => o.removeFromParent())
      part(p, 0, 0, 0, merged, m)
    }
    gs.forEach((g) => g.dispose())
  }
  return p
}
