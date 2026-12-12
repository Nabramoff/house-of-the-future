import * as T from 'three'
import { box, cyl, ball, rod, group, mat, lathe, path, batch } from '../../model'
import type { Context } from '../../types'
import {
  compact,
  shaker,
  runner,
  contact,
  anemones,
  planter,
  bottle,
  enamel,
  gasket,
  graphite,
  half,
  knob,
  milk,
  pull,
  ring,
  warm,
  wood,
  type Parent,
} from './detail'

function machine(ctx: Context, bank: Parent, z: number, washer: boolean) {
  const body = group(bank, 0, 0, 0)
  const hingeSide = washer ? 1 : -1
  const q = group(ctx.scene, 2.1, 0, z, half)
  // The opening and the drum are actual cavities so that the bundle can pass inside.
  const edge = new T.Shape()
  edge.moveTo(-0.326, 0.055)
  edge.lineTo(0.326, 0.055)
  edge.lineTo(0.326, 0.857)
  edge.lineTo(-0.326, 0.857)
  edge.closePath()
  const hole = new T.Path()
  hole.absarc(0, 0.47, 0.232, 0, Math.PI * 2, true)
  edge.holes.push(hole)
  const front = new T.Mesh(
    new T.ExtrudeGeometry(edge, {
      depth: 0.014,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 2,
      curveSegments: 24,
    }),
    mat(enamel),
  )
  front.position.z = 0.648
  body.add(front)
  for (const s of [-1, 1]) box(body, s * 0.32, 0.455, 0.344, 0.019, 0.8, 0.613, enamel)
  box(body, 0, 0.043, 0.34, 0.633, 0.066, 0.6, graphite)
  box(body, 0, 0.785, 0.67, 0.65, 0.137, 0.019, milk)
  box(body, 0, 0.79, 0.682, 0.63, 0.101, 0.005, washer ? milk : enamel)
  box(body, -0.199, 0.801, 0.686, 0.21, 0.086, 0.01, '#b7b9b7', 0.002)
  box(body, -0.199, 0.803, 0.691, 0.207, 0.082, 0.012, enamel, 0.002)
  box(body, -0.2, 0.782, 0.699, 0.156, 0.016, 0.005, graphite, 0.002)
  knob(body, -0.009, 0.797, 0.694, 0.044)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.32
    box(
      body,
      -0.009 + 0.057 * Math.sin(a),
      0.797 + 0.057 * Math.cos(a),
      0.692,
      0.001,
      0.005,
      0.003,
      graphite,
      0.0003,
      0,
      0,
      -a,
    )
  }
  box(body, 0.192, 0.8, 0.693, 0.228, 0.081, 0.011, gasket, 0.005)
  for (let i = 0; i < 5; i++) box(body, 0.112 + i * 0.04, 0.78, 0.7, 0.024, 0.003, 0.002, '#959693', 0.001)
  box(body, 0, 0.14, 0.666, 0.644, 0.002, 0.004, warm, 0.001)
  cyl(body, 0.234, 0.099, 0.67, 0.029, 0.029, 0.008, '#c9ccc9', 24, 0, half)
  cyl(body, 0.234, 0.099, 0.676, 0.027, 0.027, 0.004, enamel, 24, 0, half)
  cyl(body, 0, 0.47, 0.306, 0.227, 0.227, 0.015, graphite, 40, 0, half)
  lathe(
    body,
    0,
    0.47,
    0.49,
    [
      [0.229, 0.17],
      [0.228, 0.155],
      [0.224, 0.11],
      [0.22, -0.155],
      [0.17, -0.176],
      [0, -0.177],
    ],
    '#5b6261',
    48,
  ).rotation.x = half
  for (let i = 0; i < 6; i++) ring(body, 0, 0.47, 0.358 + i * 0.05, 0.218, 0.004, '#747a78')
  ring(body, 0, 0.47, 0.666, 0.236, 0.024, gasket, 64)
  ring(body, 0, 0.47, 0.66, 0.26, 0.008, 'steel', 64)
  const axis = group(q, 0.248 * hingeSide, 0.47, 0.686)
  const door = group(axis, -0.248 * hingeSide, 0, 0)
  ring(door, 0, 0, 0.004, 0.224, 0.036, graphite, 64)
  ring(door, 0, 0, 0.016, 0.251, 0.008, 'steel', 64)
  ring(door, 0, 0, 0.036, 0.206, 0.006, '#616768', 64)
  ball(door, 0, 0, 0.017, 0.206, 0.206, 0.027, '#222c2e', 32)
  box(door, -0.237 * hingeSide, 0, 0.018, 0.035, 0.096, 0.05, gasket, 0.014)
  box(door, 0.249 * hingeSide, 0, 0.001, 0.034, 0.079, 0.045, 'steel')
  batch(door)
  ctx.links[washer ? 'washer' : 'dryer'] = (t) => {
    axis.rotation.y = hingeSide * t * 1.83
  }
}
export function laundry(ctx: Context) {
  const fixed = group(ctx.scene)
  machine(ctx, group(fixed, 2.1, 0, -1.55, half), -1.55, true)
  machine(ctx, group(fixed, 2.1, 0, -0.88, half), -0.88, false)
  const run = group(fixed, 2.1, 0, -1.215, half)
  box(run, -0.39, 0.885, 0.35, 2.15, 0.05, 0.695, 'stone', 0.009)
  box(run, -1.057, 0.433, 0.329, 0.78, 0.866, 0.641, wood)
  for (let i = 0; i < 3; i++) {
    shaker(run, -1.058, 0.211 + i * 0.26, 0.657, 0.756, 0.254, 0.027)
    pull(run, -1.05, 0.296 + i * 0.26, 0.67, 0.18, 'brass')
  }
  box(run, -0.39, 1.298, 0.026, 2.15, 0.778, 0.041, 'tile')
  // An open shelf keeps supplies within reach, with linen storage above.
  box(run, -0.39, 1.616, 0.178, 2.15, 0.036, 0.345, wood)
  box(run, -0.39, 2.176, 0.179, 2.15, 0.68, 0.348, '#d3c9b7')
  for (let i = 0; i < 4; i++) {
    const x = -1.19 + i * 0.535
    shaker(run, x, 2.179, 0.364, 0.529, 0.675, 0.025)
    pull(run, x + 0.204 * (i % 2 ? 1 : -1), 1.964, 0.377, 0.145, 'brass', true)
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.31 + 0.105 * i
    bottle(run, x, 1.634, 0.164, ['#685743', '#535742', milk][i % 3], 0.16 + 0.027 * (i % 2), 0.041, 'steel')
  }
  for (let i = 0; i < 4; i++) {
    box(
      run,
      0.35 + 0.009 * (i % 2),
      1.667 + i * 0.063,
      0.168,
      0.368,
      0.066,
      0.244,
      i % 2 ? 'fabric:#f2ede1' : 'fabric:#b0ac9e',
      0.027,
    )
    box(run, 0.45, 1.667 + i * 0.063, 0.288, 0.023, 0.047, 0.004, 'fabric:#848c82', 0.002)
  }
  const basket = group(run, -1.014, 0.91, 0.32)
  box(basket, 0, 0.12, 0, 0.46, 0.23, 0.37, '#997954', 0.036)
  for (let i = 0; i < 14; i++) box(basket, 0, 0.014 + i * 0.016, 0, 0.465, 0.012, 0.376, '#c3a27b', 0.005)
  box(basket, 0, 0.222, 0.188, 0.112, 0.028, 0.005, graphite)
  for (let i = 0; i < 4; i++)
    box(
      basket,
      -0.1 + i * 0.06,
      0.251,
      0.01,
      0.18,
      0.074,
      0.31,
      i % 2 ? 'fabric:#ebe7e1' : 'fabric:#8d8c82',
      0.028,
    ).rotation.z = ((i % 2) - 0.5) * 0.37
  const bench = group(fixed, 3.58, 0, 0.295, Math.PI)
  box(bench, 0, 0.454, 0.22, 1.36, 0.054, 0.433, wood, 0.012)
  box(bench, 0, 0.056, 0.214, 1.36, 0.044, 0.419, wood)
  for (let i = 0; i < 4; i++) box(bench, -0.662 + i * 0.441, 0.25, 0.216, 0.031, 0.36, 0.418, wood)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const boot = group(bench, -0.55 + i * 0.452 + j * 0.18, 0.08, 0.185, (i + j - 0.5) * 0.12)
      const m = i ? '#945e37' : '#4b513e'
      ball(boot, 0, 0.069, 0.027, 0.071, 0.066, 0.139, m)
      ball(boot, 0, 0.024, 0.027, 0.073, 0.025, 0.147, '#2b2a23')
      cyl(boot, 0, 0.133, -0.038, 0.068, 0.065, i ? 0.14 : 0.225, m, 18)
      cyl(boot, 0, i ? 0.201 : 0.246, -0.038, 0.05, 0.05, 0.005, gasket, 18)
    }
  }
  box(bench, 0, 1.649, 0.044, 1.34, 0.101, 0.035, wood)
  for (let i = 0; i < 5; i++) {
    const x = -0.518 + 0.259 * i
    path(
      bench,
      [
        [x, 1.64, 0.06],
        [x, 1.645, 0.134],
        [x, 1.688, 0.146],
      ],
      0.012,
      'brass',
    )
  }
  const tote = group(bench, 0.26, 1.047, 0.146)
  box(tote, 0, 0.12, 0, 0.293, 0.37, 0.098, 'fabric:#b7a688', 0.042)
  box(tote, 0, 0.12, 0.047, 0.21, 0.194, 0.021, 'fabric:#bbb096', 0.01)
  for (const z of [-0.035, 0.035])
    path(
      tote,
      [
        [-0.108, 0.24, z],
        [-0.089, 0.41, z],
        [0, 0.62, 0],
        [0.089, 0.41, z],
        [0.108, 0.24, z],
      ],
      0.009,
      'fabric:#b7a688',
    )
  box(bench, 0, 2.07, 0.164, 1.36, 0.045, 0.32, wood)
  for (const x of [-0.51, 0.51]) rod(bench, [x, 1.85, 0.03], [x, 2.06, 0.26], 0.012, 'brass')
  runner(fixed, 3.562, -1.439, 0)
  contact(run, -0.394, 0.004, 0.628, 3.165, 0.643)
  contact(run, -1.047, 0.91, 0.319, 0.742, 0.655)
  box(run, -0.39, 2.534, 0.191, 2.205, 0.06, 0.406, '#ede7dc')
  box(run, -0.39, 2.573, 0.207, 2.241, 0.029, 0.434, '#e3dcce')
  planter(bench, -0.429, 2.093, 0.179, 0.864)
  anemones(bench, 0.454, 2.093, 0.144, 0.75)
  for (let i = 0; i < 3; i++)
    box(
      bench,
      0.41,
      0.521 + i * 0.067,
      0.207,
      0.322,
      0.073,
      0.281,
      i % 2 ? 'fabric:#b4a38b' : 'fabric:#f0ebdf',
      0.025,
    )
  contact(bench, 0, 0.004, 0.263, 2.21, 0.846)
  const panel = group(fixed, 3.215, 0, -2.79)
  box(panel, 0, 1.639, 0.026, 0.695, 0.98, 0.032, 'walnut')
  box(panel, 0, 1.639, 0.047, 0.653, 0.938, 0.018, '#ebe5d8')
  box(panel, 0, 1.639, 0.057, 0.471, 0.748, 0.006, '#b3a189')
  for (let i = 0; i < 5; i++) {
    const x = -0.129 + i * 0.07,
      y = 1.463 + 0.089 * i
    rod(panel, [0, 1.301, 0.062], [x, y, 0.062], 0.003, '#6b5a42')
    ball(panel, x, y, 0.062, 0.063, 0.111, 0.005, i % 2 ? '#505946' : '#737b56', 10).rotation.z =
      -0.72 + 0.44 * i
  }
  compact(fixed)
  ctx.block(2.09, -1.89, 2.82, 0.25)
  ctx.block(2.9, -0.14, 4.26, 0.31)
}
