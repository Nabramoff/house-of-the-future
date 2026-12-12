import * as T from 'three'
import { box, cyl, rod, group, path } from '../../model'
import type { V } from '../../types'
import { gasket, graphite, half, ring, type Parent } from './detail'

// Longitudinal interpolation of belt line, cowl, pillars and roof.
// Rows give longitudinal station, roof half-width, height and shoulder half-width.
const rails = [
  [-2.245, 0.58, 0.63, 0.703],
  [-2.193, 0.707, 0.732, 0.814],
  [-1.89, 0.716, 0.815, 0.875],
  [-1.4, 0.7, 0.857, 0.898],
  [-1.03, 0.714, 0.901, 0.9],
  [-0.514, 0.664, 1.265, 0.898],
  [-0.19, 0.651, 1.414, 0.897],
  [0.08, 0.61, 1.458, 0.897],
  [0.893, 0.62, 1.46, 0.897],
  [1.285, 0.634, 1.422, 0.896],
  [1.8, 0.681, 1.245, 0.893],
  [2.108, 0.713, 1.017, 0.854],
  [2.201, 0.7, 0.915, 0.823],
  [2.227, 0.654, 0.701, 0.759],
]
const paint = new T.MeshStandardMaterial({
  color: '#637872',
  metalness: 0.49,
  roughness: 0.24,
  side: T.DoubleSide,
})
const glass = new T.MeshStandardMaterial({
  color: '#223135',
  metalness: 0.53,
  roughness: 0.16,
  side: T.DoubleSide,
})

function skin(p: Parent, rings: V[][], material: T.Material, solid = false) {
  const shape = new T.BufferGeometry()
  const positions = new Float32Array(rings.flat(2))
  const n = rings[0].length
  const indices: number[] = []
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i
      indices.push(a, a + 1, a + n, a + 1, a + n + 1, a + n)
    }
  if (solid) {
    for (let i = 1; i < n - 2; i++)
      for (const offset of [0, (rings.length - 1) * n]) {
        indices.push(offset, offset + i, offset + i + 1)
      }
  }
  shape.setAttribute('position', new T.BufferAttribute(positions, 3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const mesh = new T.Mesh(shape, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  p.add(mesh)
}
function wheel(g: Parent, s: number, z: number) {
  const p = group(g, s * 0.809, 0.342, z, s * half)
  cyl(p, 0, 0, 0, 0.323, 0.323, 0.211, gasket, 40, 0, half)
  ring(p, 0, 0, 0.071, 0.293, 0.048, gasket, 48)
  ring(p, 0, 0, 0.111, 0.262, 0.005, '#282a2b', 40)
  cyl(p, 0, 0, 0.107, 0.235, 0.235, 0.021, graphite, 40, 0, half)
  ring(p, 0, 0, 0.123, 0.226, 0.011, 'steel', 48)
  for (let i = 0; i < 10; i++) {
    const spoke = group(p)
    spoke.rotation.z = i * Math.PI * 0.2
    box(spoke, 0.014, 0.134, 0.12, 0.048, 0.174, 0.017, '#8d908c', 0.005, 0, 0, -0.18)
    if (i % 2 === 0) cyl(spoke, 0, 0.053, 0.14, 0.009, 0.009, 0.012, graphite, 10, 0, half)
  }
  cyl(p, 0, 0, 0.128, 0.078, 0.078, 0.018, 'steel', 24, 0, half)
  cyl(p, 0, 0, 0.138, 0.034, 0.034, 0.011, graphite, 20, 0, half)
  const arch: V[] = []
  for (let i = 0; i <= 14; i++)
    arch.push([0.37 * Math.cos((i * Math.PI) / 14), 0.367 * Math.sin((i * Math.PI) / 14), 0.086])
  path(p, arch, 0.024, graphite)
}
export function wagon(p: Parent) {
  const car = group(p, 6.315, 0, 4.082)
  const sections = rails.map(([z, rx, h, b]) => {
    const shoulder = Math.min(0.865, h - 0.075)
    const belt = shoulder - 0.053
    const flank: V[] = [
      [0.945 * b, 0.206, z],
      [b, 0.296, z],
      [b * 1.006, belt, z],
      [b, shoulder, z],
      [b - 0.042, shoulder + 0.034, z],
      [b - 0.098, shoulder + 0.052, z],
      [rx + 0.035, h - 0.022, z],
      [rx, h, z],
      [rx * 0.861, h + 0.027, z],
    ]
    return [
      ...flank,
      [0, h + 0.051, z] as V,
      ...flank
        .slice()
        .reverse()
        .map(([x, y, z]): V => [-x, y, z]),
    ]
  })
  skin(car, sections, paint, true)
  box(car, 0, 0.234, 0, 1.674, 0.129, 4.204, graphite, 0.051)
  for (const s of [-1, 1]) {
    wheel(car, s, -1.354)
    wheel(car, s, 1.385)
    box(car, s * 0.883, 0.246, 0, 0.038, 0.075, 2.047, graphite, 0.016)
    const glazing = rails.slice(4, 12).map(([z, rx, h, b]): V[] => [
      [s * (b - 0.078), 0.912, z],
      [s * (rx + 0.043), h - 0.017, z],
    ])
    glazing[0] = [
      [s * 0.83, 0.915, -0.934],
      [s * 0.784, 0.971, -0.883],
    ]
    glazing[glazing.length - 1] = [
      [s * 0.775, 0.935, 2.027],
      [s * 0.727, 1.033, 2.025],
    ]
    skin(car, glazing, glass)
    path(
      car,
      glazing.map(([v]) => v),
      0.013,
      'steel',
    )
    path(
      car,
      glazing.map(([, v]) => v),
      0.019,
      graphite,
    )
    for (const i of [3, 5]) rod(car, glazing[i][0], glazing[i][1], 0.034, gasket)
    rod(car, glazing[0][0], glazing[0][1], 0.012, gasket)
    rod(car, glazing[7][0], glazing[7][1], 0.014, gasket)
    for (const z of [-0.935, 0.085, 1.267]) {
      path(
        car,
        [
          [s * 0.887, 0.841, z],
          [s * 0.907, 0.781, z],
          [s * 0.908, 0.538, z],
          [s * 0.901, 0.306, Math.min(z, 1.026)],
        ],
        0.003,
        graphite,
      )
    }
    for (const z of [-0.106, 1.056]) box(car, s * 0.906, 0.74, z, 0.021, 0.029, 0.178, graphite, 0.009)
    rod(car, [s * 0.83, 0.868, -0.714], [s * 0.972, 0.994, -0.731], 0.033, graphite)
    box(car, s * 0.995, 0.996, -0.738, 0.207, 0.105, 0.113, paint, 0.047)
    box(car, s * 1.013, 0.996, -0.688, 0.158, 0.075, 0.016, glass, 0.008)
    box(car, s * 0.595, 0.594, -2.232, 0.413, 0.073, 0.034, '#c4c7b9', 0.016, -s * 0.089)
    box(car, s * 0.592, 0.65, 2.218, 0.433, 0.087, 0.034, '#923e31', 0.016, s * 0.118)
  }
  for (const entries of [rails.slice(4, 8), rails.slice(9, 13)]) {
    skin(
      car,
      entries.map(([z, r, h]): V[] => [
        [-r, h + 0.016, z],
        [-r * 0.87, h + 0.035, z],
        [0, h + 0.059, z],
        [r * 0.87, h + 0.035, z],
        [r, h + 0.016, z],
      ]),
      glass,
    )
  }
  box(car, 0, 0.368, -2.238, 1.128, 0.095, 0.034, graphite, 0.013)
  box(car, 0, 0.544, -2.253, 0.365, 0.159, 0.021, '#d6d2c7')
  box(car, 0, 0.529, 2.234, 0.365, 0.159, 0.021, '#d6d2c7')
  box(car, 0, 0.374, 2.227, 1.225, 0.064, 0.032, graphite, 0.015)
  // North starboard quarter. A displayed plug sits inside the recess at engagement.
  const port = group(car, 0.911, 0.722, -1.033, half)
  box(port, 0, 0, 0, 0.169, 0.172, 0.017, gasket, 0.008)
  ring(port, 0, 0, 0.015, 0.057, 0.006, '#797e7b', 20)
  for (let i = 0; i < 5; i++)
    cyl(
      port,
      0.031 * Math.cos(i * 1.257),
      0.031 * Math.sin(i * 1.257),
      0.01,
      0.009,
      0.009,
      0.012,
      'steel',
      12,
      0,
      half,
    )
}
export function chargeFlap(p: Parent) {
  const flap = group(p, 7.253, 0.813, 3.049, half)
  box(flap, 0, -0.092, 0, 0.184, 0.19, 0.018, paint, 0.008)
  return flap
}
