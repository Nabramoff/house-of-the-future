import { box, cyl, group, rod, path, lathe } from '../../model'
import type { Context, V } from '../../types'
import {
  compact,
  contact,
  bottle,
  clay,
  enamel,
  gasket,
  graphite,
  half,
  milk,
  pull,
  ring,
  sage,
  spout,
  wood,
  type Parent,
} from './detail'
import { wagon, chargeFlap } from './wagon'

function bike(p: Parent, paint: string) {
  for (const x of [-0.552, 0.552]) {
    ring(p, x, 0.344, 0, 0.316, 0.026, gasket, 48)
    ring(p, x, 0.344, 0, 0.286, 0.009, 'steel', 48)
    for (let i = 0; i < 16; i++)
      rod(
        p,
        [x, 0.344, 0],
        [x + 0.288 * Math.sin((i * Math.PI) / 8), 0.344 + 0.288 * Math.cos((i * Math.PI) / 8), 0],
        0.002,
        'steel',
        6,
      )
    cyl(p, x, 0.344, 0, 0.032, 0.032, 0.107, graphite, 16, 0, half)
  }
  const bottom: V = [-0.084, 0.293, 0],
    seat: V = [-0.202, 0.798, 0],
    fork: V = [0.415, 0.865, 0]
  for (const [a, b] of [
    [[0.552, 0.344, 0], fork],
    [seat, bottom],
    [fork, bottom],
    [fork, seat],
    [seat, [-0.552, 0.344, 0]],
    [bottom, [-0.552, 0.344, 0]],
  ] as [V, V][])
    rod(p, a, b, 0.02, paint)
  rod(p, seat, [-0.236, 0.936, 0], 0.017, graphite)
  box(p, -0.218, 0.934, 0, 0.222, 0.056, 0.094, gasket, 0.022)
  rod(p, fork, [0.452, 1.027, 0], 0.019, graphite)
  path(
    p,
    [
      [0.39, 1.033, -0.212],
      [0.456, 1.017, 0],
      [0.39, 1.033, 0.212],
    ],
    0.015,
    graphite,
  )
  ring(p, -0.084, 0.293, 0.037, 0.089, 0.011, graphite, 26)
  rod(p, [-0.1, 0.15, 0.057], [-0.068, 0.446, 0.057], 0.014, graphite)
}
function dockWall(p: Parent) {
  // Low rubber aprons lead to two charge contacts and a clean / return coupling.
  for (let i = 0; i < 3; i++) {
    const x = 0.49 - i * 0.49
    box(p, x, 0.222, 0.054, 0.427, 0.433, 0.102, enamel, 0.027)
    box(p, x, 0.016, 0.22, 0.428, 0.032, 0.421, graphite, 0.014)
    box(p, x, 0.174, 0.107, 0.278, 0.18, 0.033, graphite, 0.011)
    for (const s of [-1, 1]) {
      box(p, x + 0.091 * s, 0.156, 0.129, 0.018, 0.103, 0.012, 'brass')
      cyl(p, x + s * 0.032, 0.196, 0.127, 0.025, 0.025, 0.024, 'steel', 16, 0, half)
      cyl(p, x + s * 0.032, 0.196, 0.14, 0.016, 0.016, 0.004, gasket, 16, 0, half)
    }
  }
  box(p, 0, 1.068, 0.036, 1.46, 0.944, 0.061, '#575e5a')
  for (let i = 0; i < 10; i++) box(p, 0, 0.649 + i * 0.094, 0.067, 1.455, 0.008, 0.006, '#323935', 0.001)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.225
    box(p, x, 1.259, 0.109, 0.097, 0.027, 0.095, 'steel')
    cyl(p, x, 1.247, 0.146, 0.035, 0.035, 0.087, enamel)
    cyl(p, x, 1.196, 0.146, 0.03, 0.03, 0.022, graphite)
    cyl(p, x, 1.165, 0.146, 0.021, 0.021, 0.06, 'steel')
    if (i < 2) {
      cyl(p, x, 1.098, 0.146, 0.039, 0.039, 0.103, milk, 14)
      for (let j = 0; j < 6; j++)
        ring(p, x, 1.057 + 0.018 * j, 0.146, 0.041, 0.006, sage, 16).rotation.x = half
    } else if (i < 4) {
      box(p, x, 1.123, 0.146, 0.12, 0.032, 0.035, enamel)
      for (const s of [-1, 1]) box(p, x + s * 0.052, 1.062, 0.146, 0.017, 0.098, 0.031, 'steel')
    } else {
      box(p, x, 1.096, 0.146, 0.144, 0.127, 0.036, milk)
      box(p, x, 1.043, 0.146, 0.167, 0.029, 0.045, graphite)
    }
  }
  box(p, 0, 1.624, 0.172, 1.602, 0.047, 0.327, wood)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.493
    box(p, x, 1.82, 0.183, 0.455, 0.344, 0.291, i === 0 ? sage : '#b2bab2', 0.013)
    box(p, x, 1.863, 0.33, 0.156, 0.046, 0.009, graphite)
  }
}
function workshop(p: Parent) {
  box(p, 0, 0.865, 0.328, 1.774, 0.08, 0.625, wood)
  for (const s of [-1, 1])
    for (const z of [0.087, 0.541]) box(p, s * 0.762, 0.419, z, 0.079, 0.839, 0.079, graphite)
  box(p, 0.414, 0.491, 0.322, 0.72, 0.629, 0.514, graphite)
  for (const x of [0.117, 0.719])
    for (const z of [0.137, 0.516]) {
      box(p, x, 0.144, z, 0.049, 0.087, 0.049, 'steel')
      cyl(p, x, 0.062, z, 0.064, 0.064, 0.042, gasket, 18, 0, half)
      cyl(p, x, 0.062, z + 0.023, 0.024, 0.024, 0.017, 'steel', 16, 0, half)
    }
  for (let i = 0; i < 4; i++) {
    box(p, 0.414, 0.263 + 0.15 * i, 0.597, 0.698, 0.138, 0.036, '#7b4840')
    pull(p, 0.414, 0.305 + 0.15 * i, 0.616, 0.33, 'steel')
  }
  box(p, 0, 1.884, 0.23, 1.732, 0.049, 0.426, wood)
  box(p, 0, 1.332, 0.072, 1.665, 0.716, 0.041, 'walnut')
  for (let i = 0; i < 12; i++) {
    const x = -0.737 + i * 0.134
    box(p, x, 1.473, 0.107, 0.041, 0.046, 0.043, 'steel')
    rod(p, [x, 1.53, 0.133], [x, 1.126 + i * 0.009, 0.133], 0.009, 'steel')
    cyl(p, x, 1.151 + i * 0.009, 0.133, 0.022, 0.02, 0.129, i % 2 ? graphite : clay, 10)
  }
  for (let i = 0; i < 5; i++)
    bottle(p, -0.689 + i * 0.129, 1.911, 0.201, i % 2 ? milk : graphite, 0.258, 0.049)
  for (let i = 0; i < 2; i++)
    box(p, 0.311, 2.018 + 0.219 * i, 0.204, 0.654, 0.208, 0.347, i ? graphite : sage, 0.012)
  box(p, -0.485, 1.046, 0.285, 0.571, 0.27, 0.352, graphite, 0.023)
  box(p, -0.485, 1.111, 0.285, 0.575, 0.034, 0.361, clay)
  pull(p, -0.485, 1.188, 0.268, 0.18, 'steel').rotation.x = -half
  for (let i = 0; i < 3; i++)
    cyl(p, 0.421 + 0.125 * i, 1.016, 0.23, 0.056, 0.056, 0.218, i % 2 ? 'steel' : sage, 16)
}

export function garage(ctx: Context) {
  const fixed = group(ctx.scene)
  wagon(fixed)
  const flap = chargeFlap(ctx.scene)
  workshop(group(fixed, 3.21, 0, 0.509))
  dockWall(group(fixed, 2.098, 0, 1.98, half))
  const tub = group(fixed, 2.098, 0, 3.308, half)
  box(tub, 0, 0.367, 0.318, 0.752, 0.703, 0.532, '#9b9f98')
  box(tub, 0, 0.723, 0.331, 0.777, 0.342, 0.612, enamel, 0.033)
  lathe(
    tub,
    0,
    0.897,
    0.344,
    [
      [0, 0.001],
      [0.247, 0.001],
      [0.247, 0.014],
      [0.23, 0.015],
      [0.23, 0.001],
    ],
    '#737774',
    28,
  )
  spout(tub, 0, 0.893, 0.084, 0.425, 0.214)
  for (let i = 0; i < 2; i++)
    bike(group(fixed, 2.335 + 0.316 * i, 0, 5.41 - 0.37 * i, half), i ? '#b55f38' : '#465856')
  contact(fixed, 6.315, 0.004, 4.082, 3.382, 6.612)
  for (const x of [5.495, 7.124]) for (const z of [2.728, 5.467]) contact(fixed, x, 0.004, z, 0.634, 0.912)
  contact(fixed, 3.172, 0.004, 0.887, 2.719, 1.483)
  contact(fixed, 2.376, 0.004, 5.356, 1.177, 3.215)
  contact(fixed, 2.29, 0.004, 3.302, 1.421, 1.77)
  compact(fixed)
  ctx.block(2.14, 0.475, 4.119, 1.155)
  ctx.block(2.093, 1.23, 2.508, 2.715)
  ctx.block(2.093, 2.875, 2.747, 3.731)
  ctx.block(2.118, 4.125, 2.853, 6.318)
  ctx.block(5.347, 1.827, 7.266, 6.317)
  return { flap }
}
