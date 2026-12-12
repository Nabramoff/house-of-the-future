import { box, cyl, ball, rod, group, lathe, batch } from '../../model'
import type { Context } from '../../types'
import {
  compact,
  bottle,
  clay,
  enamel,
  gasket,
  graphite,
  half,
  knob,
  milk,
  anemones,
  shaker,
  runner,
  contact,
  pull,
  ring,
  spout,
  wood,
  type Parent,
} from './detail'

export const origin = [5.13, 0, -6.91] as const

function cabinets(p: Parent) {
  // The counter returns around an undermount bowl. Leave the rack bay open.
  box(p, 0.51, 0.056, 0.282, 4.45, 0.112, 0.562, 'walnut')
  for (const [x, w] of [
    [-1.25, 1.01],
    [-0.368, 0.747],
    [0.89, 0.49],
    [2.347, 0.849],
  ]) {
    box(p, x, 0.222, 0.326, w, 0.213, 0.628, 'walnut')
    for (let i = 0; i < 3; i++) {
      const y = 0.231 + i * 0.245
      if (x === 0.89 && i === 2) continue
      shaker(p, x, y, 0.644, w - 0.007, 0.239, 0.036)
      pull(p, x, y + 0.074, 0.661, 0.195, 'brass')
    }
    if (x === 0.89 || x === -0.368) continue
    box(p, x, 0.586, 0.165, w, 0.564, 0.315, 'walnut')
  }
  for (const x of [-1.729, -0.745, -0.005, 0.645, 1.135, 1.92, 2.739]) {
    box(p, x, 0.489, 0.331, 0.016, 0.748, 0.635, wood, 0.002)
  }
  for (const [x, w] of [
    [-1.234, 1.088],
    [0.55, 1.116],
    [2.347, 0.846],
  ]) {
    box(p, x, 0.885, 0.342, w, 0.05, 0.684, 'stone', 0.007)
  }
  box(p, -0.35, 0.885, 0.08, 0.682, 0.05, 0.16, 'stone', 0.003)
  box(p, -0.35, 0.885, 0.642, 0.682, 0.05, 0.084, 'stone', 0.003)
  box(p, -0.35, 0.733, 0.38, 0.685, 0.02, 0.453, 'steel', 0.01)
  for (const x of [-0.695, -0.005]) box(p, x, 0.803, 0.38, 0.012, 0.16, 0.46, 'steel', 0.002)
  for (const z of [0.154, 0.607]) box(p, -0.35, 0.803, z, 0.686, 0.16, 0.014, 'steel', 0.002)
  cyl(p, -0.36, 0.746, 0.385, 0.046, 0.044, 0.004, graphite)
  ring(p, -0.36, 0.75, 0.385, 0.047, 0.004, 'steel').rotation.x = half
  spout(p, -0.344, 0.913, 0.115, 0.389, 0.222)
  bottle(p, -0.605, 0.91, 0.095, '#956139', 0.172, 0.029, 'brass')
  box(p, -0.607, 1.086, 0.11, 0.014, 0.008, 0.055, 'brass', 0.003)
  // Backsplash with a low return under the sill and a full tile course behind the range.
  box(p, 0.51, 0.96, 0.022, 4.53, 0.102, 0.042, 'stone')
  box(p, 1.342, 1.42, 0.017, 2.858, 0.837, 0.029, 'tile', 0.002)
  for (const [x, w] of [
    [0.788, 0.677],
    [2.361, 0.803],
  ]) {
    box(p, x, 2.033, 0.189, w, 0.953, 0.361, '#d5c9b9')
    for (const sign of [-1, 1]) {
      shaker(p, x + sign * w * 0.25, 2.035, 0.375, w * 0.5 - 0.008, 0.948, 0.03)
      pull(p, x + sign * 0.044, 1.716, 0.391, 0.169, 'brass', true)
    }
    box(p, x, 1.556, 0.272, w - 0.037, 0.008, 0.017, 'lamp', 0.002)
  }
  box(p, 0.181, 2.076, 0.19, 0.511, 0.869, 0.355, '#dacfc0')
  shaker(p, 0.181, 2.076, 0.376, 0.501, 0.86)
  box(p, 0.751, 2.531, 0.211, 0.75, 0.048, 0.41, '#ede7dc')
  box(p, 0.168, 2.531, 0.212, 0.468, 0.048, 0.408, '#ede7dc')
  box(p, 2.362, 2.531, 0.211, 0.811, 0.048, 0.41, '#ede7dc')
  box(p, 0.181, 1.75, 0.376, 0.458, 0.008, 0.014, 'walnut', 0.002)
  box(p, 1.54, 2.199, 0.175, 0.4, 0.668, 0.32, 'steel', 0.018)
  box(p, 1.54, 1.85, 0.25, 0.79, 0.123, 0.494, 'steel', 0.016)
  box(p, 1.54, 1.793, 0.263, 0.713, 0.025, 0.434, graphite, 0.012)
  for (const x of [1.245, 1.833]) cyl(p, x, 1.78, 0.4, 0.034, 0.034, 0.007, 'lamp')
  for (let i = 0; i < 4; i++) cyl(p, 1.767 + i * 0.024, 1.85, 0.499, 0.007, 0.007, 0.005, gasket, 12, 0, half)
  const range = group(p, 1.523, 0, 0)
  box(range, 0, 0.493, 0.334, 0.793, 0.832, 0.65, 'steel', 0.02)
  box(range, 0, 0.899, 0.34, 0.802, 0.018, 0.677, graphite, 0.009)
  box(range, 0, 0.912, 0.339, 0.783, 0.009, 0.643, gasket, 0.004)
  for (const x of [-0.196, 0.196])
    for (const z of [0.19, 0.485]) {
      ring(range, x, 0.919, z, x > 0 ? 0.125 : 0.115, 0.002, '#6d7370', 32).rotation.x = half
      ring(range, x, 0.919, z, 0.07, 0.001, '#565955', 32).rotation.x = half
    }
  for (let i = 0; i < 5; i++) knob(range, -0.296 + i * 0.148, 0.815, 0.674, 0.036)
  box(range, 0, 0.456, 0.676, 0.757, 0.549, 0.039, gasket, 0.012)
  box(range, 0, 0.419, 0.697, 0.616, 0.357, 0.007, '#222a2b')
  for (let i = 0; i < 2; i++) box(range, 0, 0.35 + i * 0.117, 0.701, 0.55, 0.003, 0.001, '#383d3c', 0)
  pull(range, 0, 0.686, 0.701, 0.662)
  box(range, 0, 0.14, 0.668, 0.753, 0.073, 0.032, 'steel')
  const pot = group(range, 0.191, 0.917, 0.187)
  lathe(
    pot,
    0,
    0,
    0,
    [
      [0, 0],
      [0.096, 0],
      [0.117, 0.013],
      [0.125, 0.042],
      [0.13, 0.123],
      [0.13, 0.13],
      [0, 0.13],
    ],
    '#9e5032',
  )
  for (const s of [-1, 1]) box(pot, s * 0.137, 0.099, 0, 0.06, 0.014, 0.06, '#9e5032', 0.006)
  ball(pot, 0, 0.137, 0, 0.134, 0.021, 0.134, '#b65c36')
  cyl(pot, 0, 0.166, 0, 0.024, 0.018, 0.024, gasket)
}
function counterObjects(p: Parent) {
  anemones(p, -1.575, 0.91, 0.214, 0.98)
  contact(p, -1.575, 0.91, 0.215, 0.389, 0.436)
  contact(p, -1.218, 0.91, 0.455, 0.798, 0.425)
  contact(p, 2.485, 0.91, 0.307, 0.633, 0.759)
  contact(p, -0.599, 0.91, 0.099, 0.147, 0.138)
  for (let i = 0; i < 4; i++) contact(p, -1.28 + i * 1.18, 0.004, 0.472, 2.28, 0.787)
  runner(p, -0.27, 1.443, half)
  const vase = group(p, 0.792, 0.91, 0.345)
  lathe(
    vase,
    0,
    0,
    0,
    [
      [0, 0],
      [0.087, 0],
      [0.161, 0.048],
      [0.192, 0.119],
      [0.186, 0.12],
      [0.147, 0.058],
      [0.083, 0.014],
      [0, 0.014],
    ],
    'walnut',
  )
  contact(p, 0.792, 0.91, 0.345, 0.62, 0.54)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 3
    const lemon = ball(
      vase,
      i < 6 ? 0.11 * Math.sin(a) : 0.041 * (i - 6),
      i < 6 ? 0.121 : 0.152,
      i < 6 ? 0.11 * Math.cos(a) : 0.01,
      0.047,
      0.05,
      0.058,
      i % 3 ? '#e2b93d' : '#afae36',
      12,
    )
    lemon.rotation.set(0.449, a, 0.47)
  }
  box(p, -1.223, 0.923, 0.48, 0.508, 0.026, 0.319, 'walnut', 0.012, 0.124)
  box(p, -1.503, 0.922, 0.514, 0.167, 0.024, 0.084, 'walnut', 0.011, 0.124)
  for (let i = 0; i < 3; i++) {
    ball(
      p,
      -1.27 + 0.064 * i,
      0.971,
      0.472 - 0.037 * (i % 2),
      0.042,
      0.039,
      0.035,
      i % 2 ? '#ad3f22' : '#d15629',
    )
    cyl(p, -1.27 + 0.064 * i, 1.009, 0.472 - 0.037 * (i % 2), 0.005, 0.009, 0.012, '#56813a', 8)
  }
  box(p, -1.248, 1.063, 0.079, 0.315, 0.316, 0.038, wood, 0.015, 0.025, 0.126)
  box(p, -1.132, 1.008, 0.125, 0.223, 0.199, 0.026, 'walnut', 0.011, -0.16, 0.11)
  // Slab on the right holds a little burr grinder and a jar of beans.
  box(p, 2.479, 1.103, 0.235, 0.291, 0.386, 0.335, '#333632', 0.027)
  box(p, 2.479, 1.017, 0.36, 0.289, 0.202, 0.188, gasket, 0.025)
  box(p, 2.479, 1.215, 0.385, 0.291, 0.141, 0.171, 'steel', 0.016)
  cyl(p, 2.479, 1.145, 0.437, 0.052, 0.052, 0.085, 'steel')
  rod(p, [2.479, 1.121, 0.465], [2.38, 1.119, 0.606], 0.014, gasket)
  box(p, 2.479, 0.939, 0.44, 0.287, 0.047, 0.218, 'steel', 0.012)
  knob(p, 2.479, 1.214, 0.468, 0.038)
  for (const x of [2.386, 2.57]) cyl(p, x, 1.209, 0.474, 0.014, 0.014, 0.008, graphite, 16, 0, half)
  lathe(
    p,
    2.48,
    0.962,
    0.473,
    [
      [0, 0],
      [0.029, 0],
      [0.042, 0.059],
      [0.038, 0.059],
      [0.026, 0.013],
      [0, 0.013],
    ],
    milk,
  )
  ring(p, 2.52, 1.001, 0.47, 0.017, 0.004, milk, 20)
  for (let i = 0; i < 2; i++) {
    cyl(p, 2.054 + 0.145 * i, 0.985, 0.191, 0.062, 0.059, 0.15, i ? clay : milk)
    cyl(p, 2.054 + 0.145 * i, 1.07, 0.191, 0.064, 0.064, 0.02, 'walnut')
  }
}
function dishwasher(p: Parent, bank: Parent) {
  const bay = group(p, 0.32, 0, 0)
  box(bay, 0, 0.453, 0.062, 0.606, 0.799, 0.058, '#484d4b')
  for (const sign of [-1, 1]) box(bay, sign * 0.301, 0.46, 0.364, 0.024, 0.787, 0.554, 'steel')
  box(bay, 0, 0.139, 0.332, 0.583, 0.024, 0.566, 'steel')
  box(bay, 0, 0.844, 0.332, 0.583, 0.021, 0.592, 'steel')
  const axis = group(bank, 0.32, 0.112, 0.648)
  const door = group(axis)
  box(door, 0, 0.37, 0, 0.61, 0.737, 0.041, 'steel', 0.011)
  box(door, 0, 0.356, -0.021, 0.531, 0.65, 0.017, '#9b9d96', 0.008)
  box(door, 0.126, 0.437, -0.035, 0.195, 0.09, 0.018, enamel)
  box(door, 0, 0.728, 0.022, 0.596, 0.017, 0.004, gasket, 0.003)
  box(door, 0, 0.668, 0.023, 0.347, 0.071, 0.005, graphite, 0.004)
  pull(door, 0, 0.684, 0.025, 0.412)
  batch(door)
  const racks = [0.195, 0.52].map((height) => {
    const basket = group(bank, 0.32, height, 0.359)
    for (const y of [0.008, 0.137])
      for (const sign of [-1, 1]) {
        rod(basket, [-0.254, y, sign * 0.224], [0.254, y, sign * 0.224], 0.004, '#656965', 7)
        rod(basket, [sign * 0.254, y, -0.224], [sign * 0.254, y, 0.224], 0.004, '#656965', 7)
      }
    for (let i = 0; i <= 8; i++) {
      const z = -0.224 + 0.056 * i
      rod(basket, [-0.256, 0, z], [0.256, 0, z], 0.0035, '#82867f', 7)
      for (const s of [-1, 1]) rod(basket, [s * 0.253, 0, z], [s * 0.253, 0.137, z], 0.0034, '#797f7b', 7)
    }
    for (let i = 0; i <= 8; i++) {
      const x = -0.254 + 0.0635 * i
      rod(basket, [x, 0.006, -0.224], [x, 0.006, 0.224], 0.0035, '#82867f', 7)
      for (const s of [-1, 1]) rod(basket, [x, 0, 0.224 * s], [x, 0.137, 0.224 * s], 0.0034, '#797f7b', 7)
    }
    for (const x of [-0.094, 0.094])
      for (let i = 0; i < 7; i++) {
        rod(basket, [x, 0, -0.184 + i * 0.056], [x, 0.118, -0.2 + i * 0.056], 0.0031, graphite, 7)
      }
    box(basket, 0, 0.134, 0.228, 0.165, 0.026, 0.024, graphite)
    batch(basket)
    return basket
  })
  const drawer = group(bank, 0.89, 0.612, 0.35)
  box(drawer, 0, 0.006, 0, 0.455, 0.012, 0.57, wood)
  for (const s of [-1, 1]) box(drawer, s * 0.22, 0.091, 0, 0.014, 0.167, 0.57, wood)
  box(drawer, 0, 0.09, -0.278, 0.455, 0.167, 0.014, wood)
  shaker(drawer, 0, 0.109, 0.294, 0.474, 0.239, 0.036)
  pull(drawer, 0, 0.183, 0.312, 0.195, 'brass')
  batch(drawer)
  return { axis, racks, drawer }
}

export function kitchen(ctx: Context) {
  const bank = group(ctx.scene, ...origin)
  const fixed = group(bank)
  cabinets(fixed)
  counterObjects(fixed)
  const equipment = dishwasher(fixed, bank)
  compact(fixed)
  ctx.block(3.352, -6.91, 7.92, -6.215)
  return { bank, ...equipment }
}
