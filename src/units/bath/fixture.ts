import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  DataTexture,
  LinearFilter,
  MeshBasicMaterial,
  PlaneGeometry,
  type Object3D,
} from 'three'
import { box, cyl, group, path, rod, batch } from '../../model'
import type { Context, V } from '../../types'

// A cross-section describes an elliptical profile parallel to the floor.
// The last values control squareness and the small amount of baked recess shade.
type Section = [
  height: number,
  halfWidth: number,
  halfDepth: number,
  centerZ: number,
  exponent?: number,
  shade?: number,
]

const china = new MeshStandardMaterial({
  color: 0xf9f8f4,
  roughness: 0.21,
  vertexColors: true,
})
const resin = new MeshStandardMaterial({
  color: 0xfaf9f6,
  roughness: 0.32,
  vertexColors: true,
})
const water = new MeshStandardMaterial({
  color: 0xc8dcdb,
  roughness: 0.08,
  vertexColors: true,
})

function contour(parent: Object3D, material: MeshStandardMaterial, rings: Section[]) {
  const segments = 56,
    verts: number[] = [],
    rgb: number[] = [],
    faces: number[] = []
  const pow = (v: number, n: number) => Math.sign(v) * Math.pow(Math.abs(v), n)
  for (const [r, [y, w, d, z, e = 1, a = 1]] of rings.entries()) {
    for (let i = 0; i < segments; ++i) {
      const ang = (i / segments) * Math.PI * 2
      verts.push(w * pow(Math.sin(ang), e), y, z + d * pow(Math.cos(ang), e))
      rgb.push(a, a, a)
      if (r === 0) continue
      const b = (r - 1) * segments + i,
        c = (r - 1) * segments + ((i + 1) % segments)
      faces.push(b, c, b + segments, c, c + segments, b + segments)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new Float32BufferAttribute(verts, 3))
  mesh.setAttribute('color', new Float32BufferAttribute(rgb, 3))
  mesh.setIndex(faces)
  mesh.computeVertexNormals()
  const form = new Mesh(mesh, material)
  form.castShadow = form.receiveShadow = true
  parent.add(form)
  return form
}

export const seatPivot: V = [0, 0.427, 0.265]
export const handlePivot: V = [0.24, 0.683, 0.136]

// Light reaching the narrow gaps at the floor and wall is occluded by the
// fixture, which is installed separately from the baked architecture.
function contactMap(ground: boolean) {
  const n = 128,
    rgba = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n) + 0.5) / n - 0.5,
      y = (Math.floor(i / n) + 0.5) / n - 0.5
    const a = Math.abs(x * (ground ? 0.82 : 0.94)) - (ground ? 0.141 : 0.221)
    const b = Math.abs(y * (ground ? 0.96 : 1.04)) - (ground ? 0.261 : 0.245)
    const r = ground ? 0.063 : 0.045
    const d = Math.max(0, Math.hypot(Math.max(0, a + r), Math.max(0, b + r)) - r)
    const shade = ground
      ? (0.41 * Math.exp(-d / 0.017) + 0.225 * Math.exp(-d / 0.089)) * (0.296 - y * 0.96 > 0 ? 1 : 0)
      : 0.43 * Math.exp(-d / 0.072)
    rgba.set([255, 255, 255, Math.round(255 * shade)], 4 * i)
  }
  const map = new DataTexture(rgba, n, n)
  map.minFilter = map.magFilter = LinearFilter
  map.needsUpdate = true
  return new MeshBasicMaterial({ map, color: 0x392e25, transparent: true, depthWrite: false })
}
const floorContact = contactMap(true),
  wallContact = contactMap(false)

// The model origin is the wall, at floor level. Positive Z points into the room.
export function fixture(ctx: Context, x: number, z: number, yaw: number) {
  const frame = group(ctx.scene, x, 0, z, yaw)
  const fixed = group(frame)
  const floor = new Mesh(new PlaneGeometry(0.82, 0.96), floorContact)
  floor.position.set(0, 0.002, 0.296)
  floor.rotation.x = -Math.PI / 2
  const wall = new Mesh(new PlaneGeometry(0.94, 1.04), wallContact)
  wall.position.set(0, 0.531, 0.002)
  frame.add(floor, wall)
  const world = ([u, y, v]: V): V => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    y,
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  const [x1, , z1] = world([-0.245, 0, 0]),
    [x2, , z2] = world([0.245, 0, 0.68])
  ctx.block(Math.min(x1, x2), Math.min(z1, z2), Math.max(x1, x2), Math.max(z1, z2))

  // One continuous slip-cast skirt, bowl and inner rim.
  contour(fixed, china, [
    [0.001, 0.138, 0.265, 0.295, 0.48, 0.17],
    [0.005, 0.143, 0.271, 0.295, 0.48, 0.31],
    [0.014, 0.146, 0.274, 0.295, 0.48, 0.61],
    [0.033, 0.146, 0.274, 0.295, 0.48, 0.75],
    [0.119, 0.136, 0.254, 0.295, 0.49, 0.71],
    [0.162, 0.135, 0.251, 0.295, 0.51, 0.62],
    [0.193, 0.139, 0.262, 0.296, 0.52, 0.68],
    [0.224, 0.149, 0.28, 0.306, 0.56, 0.75],
    [0.25, 0.161, 0.299, 0.326, 0.6, 0.87],
    [0.273, 0.17, 0.31, 0.338, 0.65],
    [0.303, 0.178, 0.317, 0.346, 0.68],
    [0.344, 0.183, 0.32, 0.351, 0.68],
    [0.38, 0.184, 0.32, 0.352, 0.67],
    [0.387, 0.183, 0.32, 0.352, 0.67],
    [0.392, 0.18, 0.317, 0.352, 0.67, 0.77],
    [0.395, 0.171, 0.306, 0.353, 0.69, 0.59],
    [0.395, 0.153, 0.206, 0.451, 0.92, 0.57],
    [0.394, 0.139, 0.167, 0.467, 0.95, 0.72],
    [0.389, 0.132, 0.161, 0.467, 0.95, 0.95],
    [0.376, 0.131, 0.16, 0.467, 0.95, 0.72],
    [0.362, 0.132, 0.163, 0.467, 0.95, 0.88],
    [0.331, 0.129, 0.158, 0.463, 0.95, 0.81],
    [0.298, 0.115, 0.143, 0.46, 0.96, 0.75],
    [0.259, 0.09, 0.113, 0.45, 1, 0.66],
    [0.236, 0.079, 0.096, 0.44, 1, 0.55],
    [0.218, 0.063, 0.074, 0.428, 1, 0.45],
    [0.211, 0.001, 0.001, 0.419, 1, 0.36],
  ])
  const surface = contour(frame, water, [
    [0.25, 0.085, 0.107, 0.446, 1, 0.68],
    [0.247, 0.079, 0.096, 0.445, 1, 0.85],
    [0.247, 0.05, 0.065, 0.437, 1, 0.79],
    [0.247, 0.001, 0.001, 0.414, 1, 0.47],
  ])

  // Tank flares very slightly toward the rim.
  contour(fixed, china, [
    [0.393, 0.149, 0.072, 0.114, 0.39, 0.6],
    [0.4, 0.162, 0.078, 0.114, 0.39, 0.79],
    [0.416, 0.184, 0.086, 0.114, 0.37, 0.87],
    [0.441, 0.195, 0.09, 0.114, 0.35, 0.77],
    [0.548, 0.211, 0.093, 0.114, 0.32],
    [0.738, 0.227, 0.098, 0.114, 0.32, 0.76],
    [0.747, 0.227, 0.098, 0.114, 0.32, 0.62],
    [0.753, 0.222, 0.093, 0.114, 0.32, 0.76],
    [0.754, 0.001, 0.001, 0.114, 0.32, 0.65],
  ])
  box(fixed, 0, 0.755, 0.114, 0.446, 0.005, 0.186, '#797a75', 0.002)

  // Supply valve, T fitting and braided feed routed up the back of the tank.
  cyl(fixed, -0.173, 0.218, 0.011, 0.036, 0.036, 0.022, 'steel', 24, 0, Math.PI / 2)
  rod(fixed, [-0.173, 0.218, 0.02], [-0.173, 0.218, 0.096], 0.013, 'steel')
  cyl(fixed, -0.173, 0.219, 0.1, 0.023, 0.023, 0.016, 'steel', 24, 0, Math.PI / 2)
  for (const y of [0.24, 0.271, 0.392]) {
    cyl(fixed, -0.173, y, 0.063, 0.015, 0.015, 0.018, 'steel', 6)
  }
  rod(fixed, [-0.173, 0.22, 0.063], [-0.173, 0.29, 0.063], 0.011, 'steel')
  path(
    fixed,
    [
      [-0.173, 0.285, 0.063],
      [-0.173, 0.315, 0.063],
      [-0.164, 0.366, 0.065],
      [-0.164, 0.412, 0.065],
    ],
    0.008,
    'steel',
  )
  path(
    fixed,
    [
      [-0.173, 0.259, 0.063],
      [-0.205, 0.259, 0.062],
      [-0.208, 0.301, 0.024],
      [-0.21, 0.717, 0.014],
      [-0.21, 0.762, 0.036],
    ],
    0.005,
    '#b6b3aa',
  )
  // Soft-close hinge feet and axle.
  for (const s of [-1, 1]) {
    cyl(fixed, s * 0.073, 0.398, 0.265, 0.02, 0.021, 0.008, 'steel')
    box(fixed, s * 0.073, 0.411, 0.265, 0.018, 0.028, 0.018, 'steel', 0.005)
    for (const dz of [-0.078, 0.078]) {
      box(fixed, s * 0.138, 0.399, 0.471 + dz, 0.024, 0.008, 0.049, '#d0ccc1', 0.004)
    }
  }
  rod(fixed, [-0.096, 0.427, 0.265], [0.096, 0.427, 0.265], 0.009, 'steel')
  box(fixed, 0, 0.414, 0.302, 0.179, 0.022, 0.068, 'white', 0.01)
  contour(fixed, resin, [
    [0.403, 0.17, 0.186, 0.473, 0.9, 0.7],
    [0.405, 0.177, 0.19, 0.473, 0.9, 0.87],
    [0.412, 0.178, 0.191, 0.473, 0.9],
    [0.418, 0.176, 0.19, 0.473, 0.9],
    [0.423, 0.166, 0.181, 0.473, 0.9],
    [0.423, 0.154, 0.17, 0.473, 0.9],
    [0.419, 0.128, 0.148, 0.473, 0.96],
    [0.412, 0.123, 0.144, 0.473, 0.96, 0.9],
    [0.405, 0.125, 0.146, 0.473, 0.96, 0.78],
    [0.403, 0.136, 0.156, 0.473, 0.96, 0.72],
    [0.403, 0.17, 0.186, 0.473, 0.9, 0.7],
  ])
  const cover = group(frame, ...seatPivot)
  for (const s of [-1, 1]) {
    box(cover, s * 0.05, 0.009, 0.025, 0.028, 0.021, 0.063, 'white', 0.008)
    rod(cover, [s * 0.036, 0, 0], [s * 0.064, 0, 0], 0.011, 'white')
  }
  contour(cover, resin, [
    [0.002, 0.001, 0.001, 0.205, 1, 0.88],
    [0.002, 0.15, 0.173, 0.205, 0.88, 0.93],
    [0.003, 0.174, 0.19, 0.205, 0.88, 0.95],
    [0.006, 0.182, 0.196, 0.205, 0.88],
    [0.013, 0.183, 0.197, 0.205, 0.88],
    [0.019, 0.18, 0.195, 0.205, 0.88],
    [0.022, 0.163, 0.181, 0.205, 0.88],
    [0.026, 0.105, 0.132, 0.205, 0.93],
    [0.028, 0.001, 0.001, 0.205, 1],
  ])
  rod(fixed, [0.208, 0.683, 0.136], [0.235, 0.683, 0.136], 0.022, 'steel', 24)
  const lever = group(frame, ...handlePivot)
  cyl(lever, 0, 0, 0, 0.015, 0.015, 0.014, 'steel', 24, 0, 0, Math.PI / 2)
  box(lever, 0, 0, 0.052, 0.016, 0.014, 0.112, 'steel', 0.006)
  box(lever, 0, 0.001, 0.09, 0.022, 0.014, 0.046, 'steel', 0.006)
  batch(fixed)
  return { frame, world, cover, lever, surface }
}
