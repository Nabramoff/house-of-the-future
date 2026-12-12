import {
  AdditiveBlending,
  DataTexture,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type Object3D,
} from 'three'
import { box, cyl, group, batch } from '../../model'
import type { V } from '../../types'

const limit = (n: number) => Math.max(0, Math.min(n, 1))
const satin = new MeshStandardMaterial({ color: 0xece9e1, roughness: 0.39 })
const silver = new MeshStandardMaterial({ color: 0xb9baba, metalness: 0.77, roughness: 0.31 })
const inset = new MeshStandardMaterial({ color: 0x292a29, metalness: 0.15, roughness: 0.53 })
const seal = new MeshStandardMaterial({ color: 0x494844, roughness: 0.67 })
const glass = new MeshStandardMaterial({ color: 0x131713, metalness: 0.3, roughness: 0.11 })
const amber = new MeshBasicMaterial({ color: 0xffad4c, toneMapped: false })

// A small, local halo on the diffuser. No global post-processing or extra lights.
function diffuseStrip() {
  const w = 96,
    h = 32,
    rgba = new Uint8Array(4 * w * h)
  for (let i = 0; i < w * h; ++i) {
    const x = Math.max(0, Math.abs((i % w) + 0.5 - w / 2) - w * 0.36)
    const y = Math.floor(i / w) + 0.5 - h / 2
    rgba.set([255, 255, 255, Math.round(64 * Math.exp(-0.025 * (x * x + y * y)))], i * 4)
  }
  const map = new DataTexture(rgba, w, h)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return new MeshBasicMaterial({
    map,
    color: 0xff9030,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  })
}
const halo = diffuseStrip()

export function statusLight(parent: Object3D, pos: V, length = 0.12) {
  const root = group(parent, ...pos)
  root.name = 'Amber strip'
  const height = Math.min(0.008, length * 0.1)
  box(root, 0, 0, 0, length + 0.003, height + 0.003, 0.003, seal, 0.0014)
  const lens = box(root, 0, 0, 0.0018, length, height, 0.002, inset, 0.0009)
  const glow = new Mesh(new PlaneGeometry(length * 1.25, height * 7), halo)
  glow.position.z = 0.003
  root.add(glow)
  function set(value: number | boolean) {
    glow.visible = Boolean(value)
    lens.material = glow.visible ? amber : inset
  }
  set(false)
  return { root, glow, set }
}

export function cameraShutter(parent: Object3D, pos: V, width = 0.055) {
  const root = group(parent, ...pos)
  root.name = 'Optics'
  const fixed = group(root)
  const w = width
  box(fixed, 0, 0, 0, w, w * 0.412, w * 0.16, inset, w * 0.063)
  box(fixed, 0, 0, 0.074 * w, w * 0.903, w * 0.323, w * 0.022, seal, w * 0.009)
  for (const [u, r] of [
    [0.128, 0.102],
    [0.33, 0.066],
  ]) {
    cyl(fixed, u * w, 0, 0.092 * w, r * w, r * w, w * 0.02, silver, 22, 0, Math.PI / 2)
    cyl(fixed, u * w, 0, 0.11 * w, r * w * 0.85, r * w * 0.85, w * 0.017, glass, 22, 0, Math.PI / 2)
    cyl(fixed, u * w, 0, 0.12 * w, r * w * 0.49, r * w * 0.49, w * 0.006, inset, 16, 0, Math.PI / 2)
  }
  batch(fixed)

  // The plate slides along a rail into the blank half of the bezel.
  const blade = group(root, 0, 0, 0.145 * w)
  blade.name = 'Lens cover'
  box(blade, 0, 0, 0, w * 0.42, w * 0.296, w * 0.038, silver, w * 0.014)
  for (let i = 0; i < 3; ++i)
    box(blade, (-0.174 + i * 0.04) * w, 0, 0.021 * w, 0.013 * w, 0.17 * w, 0.008 * w, inset, 0.003 * w)
  batch(blade)
  function set(open: number | boolean) {
    blade.position.x = w * (0.214 - 0.434 * limit(Number(open)))
  }
  set(0)
  return { root, blade, set }
}

type ArmOptions = {
  /** Full reach from shoulder center to fingertip, in metres. */
  reach?: number
  /** Diameter of the wrist body. */
  width?: number
  tool?: 'gripper' | 'paddle' | 'bare'
}
const down = new Vector3(0, -1, 0)
const toolRest = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI)
const localY = new Vector3(0, 1, 0)

/** The shoulder, elbow and wrist are joint centres. The analytic solution keeps
 * both links rigid, even at reach limits. Coordinates are in the parent frame.
 * Tool +Y follows the specified direction. At rest the camera looks along +Z. */
export function createArm(parent: Object3D, base: V, options: ArmOptions = {}) {
  const { reach = 1.05, width: w = 0.06, tool = 'gripper' } = options
  const root = group(parent, ...base)
  root.name = 'Home arm'
  const shoulder = group(root),
    elbow = group(root),
    wrist = group(root)
  const toolLength = w * (tool === 'bare' ? 0.98 : 2.25)
  const linkLength = (reach - toolLength) / 2
  if (linkLength < w * 1.45) throw new Error('Arm reach is too short for this wrist')
  const tip = group(wrist, 0, toolLength, 0)
  tip.name = 'Contact point'

  function joint(node: Object3D, s: number) {
    const a = w * s
    cyl(node, 0, 0, 0, a * 0.57, a * 0.57, a * 1.08, satin, 28, 0, 0, Math.PI / 2)
    for (const side of [-1, 1]) {
      cyl(node, side * a * 0.536, 0, 0, a * 0.578, a * 0.578, a * 0.08, silver, 28, 0, 0, Math.PI / 2)
      cyl(node, side * a * 0.582, 0, 0, a * 0.465, a * 0.465, a * 0.022, inset, 28, 0, 0, Math.PI / 2)
      cyl(node, side * a * 0.601, 0, 0, a * 0.427, a * 0.427, a * 0.025, satin, 28, 0, 0, Math.PI / 2)
      cyl(node, side * a * 0.619, 0, 0, a * 0.114, a * 0.114, a * 0.012, silver, 18, 0, 0, Math.PI / 2)
    }
  }
  function link(node: Object3D, diameter: number) {
    const a = w * diameter
    joint(node, diameter * 1.05)
    const len = linkLength - a * 0.58
    box(node, 0, linkLength * 0.5, 0, 0.84 * a, len, a, satin, a * 0.31)
    // Machined collars and the small black line of the compressed gasket.
    for (const end of [0, 1]) {
      const s = end === 0 ? 1 : -1
      const y = linkLength * end + s * a * 0.83
      cyl(node, 0, y, 0, 0.491 * a, 0.491 * a, a * 0.157, silver)
      cyl(node, 0, y + s * a * 0.089, 0, 0.486 * a, 0.486 * a, a * 0.029, inset)
    }
    batch(node)
  }
  link(shoulder, 1)
  link(elbow, 0.88)
  const head = group(wrist)
  joint(head, 0.84)
  cyl(head, 0, w * 0.525, 0, 0.419 * w, 0.462 * w, w * 0.735, satin)
  cyl(head, 0, w * 0.738, 0, 0.453 * w, 0.453 * w, w * 0.052, inset)
  cyl(head, 0, 0.857 * w, 0, w * 0.481, w * 0.481, 0.176 * w, silver)
  cyl(head, 0, 0.955 * w, 0, w * 0.414, w * 0.414, 0.066 * w, inset)
  const lens = cameraShutter(wrist, [0, w * 0.37, w * 0.46], w * 0.98)

  const jaws: { node: Object3D; side: number }[] = []
  if (tool === 'gripper') {
    box(head, 0, w * 1.117, 0, w * 2.045, 0.3 * w, w * 0.605, satin, 0.121 * w)
    box(head, 0, w * 1.267, 0, w * 1.942, w * 0.075, w * 0.35, inset, w * 0.033)
    for (const s of [-1, 1]) {
      const jaw = group(wrist)
      box(jaw, 0, w * 1.741, 0, w * 0.197, w * 0.955, w * 0.358, silver, w * 0.083)
      box(jaw, -s * w * 0.084, w * 2.006, 0, w * 0.156, w * 0.478, w * 0.4, seal, w * 0.064)
      batch(jaw)
      jaws.push({ node: jaw, side: s })
    }
  }
  if (tool === 'paddle') {
    cyl(head, 0, w * 1.48, 0, w * 0.16, w * 0.2, w, silver, 18)
    box(head, 0, 2.018 * w, 0, w * 1.37, w * 0.353, w * 0.97, satin, w * 0.113)
    box(head, 0, 2.165 * w, 0, w * 2.28, w * 0.166, w * 3.14, seal, w * 0.078)
  }
  batch(head)
  const axis = new Vector3(),
    end = new Vector3(),
    side = new Vector3()
  const hinge = new Vector3(),
    dir = new Vector3(),
    cross = new Vector3()
  const rotation = new Matrix4(),
    roll = new Quaternion()
  function align(node: Object3D, delta: Vector3) {
    delta.normalize()
    cross.crossVectors(hinge, delta)
    node.quaternion.setFromRotationMatrix(rotation.makeBasis(hinge, delta, cross))
  }
  function pose(
    target: V,
    open: number,
    direction: V = [0, -1, 0],
    grip = 0,
    pole: V = [0, 1, 0],
    twist = 0,
  ) {
    axis.fromArray(direction)
    if (axis.lengthSq() < 1e-10) axis.copy(down)
    axis.normalize()
    end.fromArray(target).sub(root.position).addScaledVector(axis, -toolLength)
    const distance = Math.min(2 * linkLength, Math.max(0.000001, end.length()))
    if (end.lengthSq() < 1e-12) end.set(0, 0, 1)
    end.normalize()
    side.fromArray(pole)
    side.addScaledVector(end, -side.dot(end))
    // At a collinear pole the bend plane is underdetermined. Retain the
    // previous hinge direction whenever possible, then choose a stable axis.
    if (side.lengthSq() < 1e-9) {
      side.crossVectors(hinge, end)
      if (side.lengthSq() < 1e-9) {
        side.set(Math.abs(end.x) < 0.9 ? 1 : 0, 0, Math.abs(end.x) < 0.9 ? 0 : 1)
        side.addScaledVector(end, -side.dot(end))
      }
    }
    side.normalize()
    hinge.crossVectors(end, side).normalize()
    const bend = Math.sqrt(Math.max(0, linkLength ** 2 - distance ** 2 * 0.25))
    elbow.position
      .copy(end)
      .multiplyScalar(distance * 0.5)
      .addScaledVector(side, bend)
    wrist.position.copy(end).multiplyScalar(distance)
    align(shoulder, dir.copy(elbow.position))
    align(elbow, dir.subVectors(wrist.position, elbow.position))
    if (axis.y > 1 - 1e-10) wrist.quaternion.set(1, 0, 0, 0)
    else wrist.quaternion.setFromUnitVectors(down, axis)
    wrist.quaternion.multiply(toolRest).multiply(roll.setFromAxisAngle(localY, twist))
    for (const { node, side: s } of jaws) node.position.x = s * w * (0.933 - 0.75 * limit(grip))
    lens.set(open)
  }
  return { root, shoulder, elbow, wrist, tip, lens, linkLength, toolLength, pose }
}
