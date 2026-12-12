import { box, cyl, ball, group, lathe, batch, label } from '../../model'
import type { Context, M } from '../../types'
import {
  compact,
  contact,
  shaker,
  bottle,
  clay,
  enamel,
  gasket,
  graphite,
  half,
  milk,
  pull,
  sage,
  warm,
  wood,
  type Parent,
} from './detail'

function carton(p: Parent, x: number, y: number, z: number, m: M) {
  box(p, x, y + 0.094, z, 0.085, 0.188, 0.087, m)
  box(p, x, y + 0.064, z, 0.087, 0.073, 0.089, milk)
  for (const s of [-1, 1]) box(p, x + s * 0.021, y + 0.205, z, 0.054, 0.007, 0.087, m, 0.002, 0, 0, -s * 0.7)
  box(p, x, y + 0.228, z, 0.009, 0.02, 0.087, m)
}
function bowl(p: Parent, x: number, y: number, z: number, m: M) {
  lathe(
    p,
    x,
    y,
    z,
    [
      [0, 0],
      [0.077, 0],
      [0.106, 0.021],
      [0.119, 0.049],
      [0.126, 0.095],
      [0.121, 0.095],
      [0.109, 0.061],
      [0.074, 0.015],
      [0, 0.015],
    ],
    m,
    24,
  )
  for (let k = 0; k < 5; k++)
    ball(
      p,
      x + 0.069 * Math.cos(1.256 * k),
      y + 0.082,
      z + 0.069 * Math.sin(1.256 * k),
      0.047,
      0.041,
      0.045,
      k % 2 ? '#da8d20' : '#a1432e',
      12,
    )
}
export function fridge(ctx: Context) {
  // Counter-depth refrigerator. The upper compartment and freezer have separate gaskets.
  const chassis = group(ctx.scene, 7.91, 0, -4.585, -half)
  const fixed = group(chassis)
  box(fixed, 0, 1.201, 0.057, 0.926, 2.282, 0.098, wood)
  for (const s of [-1, 1]) {
    box(fixed, s * 0.471, 1.253, 0.337, 0.038, 2.48, 0.668, wood)
    box(fixed, s * 0.424, 1.298, 0.384, 0.047, 1.344, 0.563, enamel)
    box(fixed, s * 0.428, 1.298, 0.652, 0.032, 1.355, 0.009, gasket)
  }
  box(fixed, 0, 1.294, 0.121, 0.833, 1.347, 0.041, milk)
  for (const y of [0.614, 1.974]) {
    box(fixed, 0, y, 0.365, 0.895, 0.046, 0.597, enamel)
    box(fixed, 0, y, 0.663, 0.882, 0.027, 0.01, gasket)
  }
  box(fixed, 0, 2.253, 0.334, 0.908, 0.492, 0.634, 'walnut')
  for (const s of [-1, 1]) {
    shaker(fixed, s * 0.226, 2.252, 0.664, 0.445, 0.482, 0.027)
    pull(fixed, s * 0.049, 2.144, 0.679, 0.14, 'brass', true)
  }
  box(fixed, 0, 0.335, 0.371, 0.882, 0.519, 0.662, graphite, 0.013)
  box(fixed, 0, 0.34, 0.708, 0.888, 0.502, 0.06, 'steel', 0.016)
  pull(fixed, 0, 0.516, 0.743, 0.72)
  for (let i = 0; i < 4; i++) {
    const y = 0.647 + 0.309 * i
    box(fixed, 0, y, 0.363, 0.796, 0.014, 0.428, '#c3c9bf')
    box(fixed, 0, y, 0.578, 0.795, 0.027, 0.022, milk)
  }
  for (const s of [-1, 1]) {
    box(fixed, s * 0.196, 0.758, 0.377, 0.381, 0.197, 0.382, '#b7beb4', 0.012)
    box(fixed, s * 0.196, 0.834, 0.57, 0.381, 0.031, 0.015, enamel)
    box(fixed, s * 0.196, 0.831, 0.581, 0.174, 0.012, 0.009, graphite)
  }
  for (let i = 0; i < 3; i++) carton(fixed, -0.307 + i * 0.114, 1.581, 0.367, [milk, '#829a8b', '#b07948'][i])
  for (let i = 0; i < 5; i++)
    bottle(
      fixed,
      -0.34 + i * 0.121,
      0.963,
      0.386,
      i % 2 ? '#47533c' : '#8c582f',
      0.233 + (i % 2) * 0.027,
      0.042,
    )
  for (let i = 0; i < 2; i++) {
    box(fixed, -0.205, 1.318 + i * 0.091, 0.362, 0.289, 0.088, 0.245, '#c3ba95', 0.013)
    box(fixed, -0.205, 1.359 + i * 0.091, 0.362, 0.292, 0.015, 0.25, sage, 0.007)
  }
  bowl(fixed, 0.214, 1.272, 0.35, warm)
  bowl(fixed, 0.223, 1.582, 0.35, milk)
  const hinge = group(chassis, -0.44, 1.296, 0.679)
  const slab = group(hinge, 0.44, 0, 0)
  box(slab, 0, 0, 0.032, 0.887, 1.36, 0.073, 'steel', 0.018)
  box(slab, 0, 0, -0.006, 0.822, 1.278, 0.029, enamel, 0.01)
  for (const y of [-0.558, -0.175, 0.194]) {
    box(slab, 0, y, -0.05, 0.706, 0.027, 0.107, milk)
    box(slab, 0, y + 0.044, -0.101, 0.708, 0.066, 0.013, '#c3c9bf')
    for (let i = 0; i < 5; i++)
      bottle(
        slab,
        -0.272 + i * 0.129,
        y + 0.014,
        -0.057,
        i % 2 ? clay : '#716d38',
        0.153 + 0.045 * (i % 3),
        0.03,
        'steel',
      )
  }
  pull(slab, 0.353, -0.118, 0.071, 0.849, 'steel', true)
  compact(fixed)
  batch(slab)
  ctx.block(7.121, -5.076, 7.914, -4.094)
  return { chassis, hinge }
}

function tin(p: Parent, x: number, y: number, z: number, h: number, r: number, col: M) {
  cyl(p, x, y + h * 0.495, z, r, r, h * 0.99, col, 16)
  cyl(p, x, y + h * 0.957, z, r + 0.003, r + 0.003, 0.024, 'walnut', 16)
  cyl(p, x, y + h * 0.98, z, r - 0.003, r - 0.003, 0.021, wood, 16)
  box(p, x, y + h * 0.53, z + r, 0.092, 0.038, 0.005, milk, 0.002)
  for (let i = 0; i < 2; i++)
    box(p, x, y + h * 0.52 + i * 0.008, z + r + 0.003, 0.057 - i * 0.026, 0.003, 0.001, graphite, 0.0002)
}
export function pantry(ctx: Context) {
  const bank = group(ctx.scene, 7.91, 0, -1.247, -half)
  const fixed = group(bank)
  box(fixed, 0, 1.246, 0.02, 3.01, 2.43, 0.036, 'walnut')
  for (const x of [-1.494, -0.581, 0.581, 1.494]) box(fixed, x, 1.245, 0.217, 0.035, 2.43, 0.423, wood)
  for (const y of [0.177, 0.649, 1.031, 1.438, 1.855, 2.421])
    box(fixed, 0, y, 0.216, 3.012, 0.04, 0.428, wood)
  box(fixed, 0, 0.095, 0.165, 2.997, 0.19, 0.316, 'walnut')
  for (let i = 0; i < 6; i++) {
    const x = (i < 3 ? -1.34 : 0.75) + (i % 3) * 0.287
    for (let k = 0; k < 2; k++) {
      tin(
        fixed,
        x - 0.045,
        0.669 + 0.382 * k,
        0.176,
        0.203 + (i % 3) * 0.038,
        0.078,
        [sage, clay, warm][(i + k) % 3],
      )
      bottle(
        fixed,
        x + 0.052,
        0.669 + 0.382 * k,
        0.311,
        i % 2 ? '#624834' : '#485131',
        0.216 + 0.049 * (i % 2),
      )
    }
    for (let j = 0; j < 3; j++)
      box(fixed, x - 0.089 + j * 0.077, 1.587, 0.21, 0.071, 0.249, 0.178, [milk, sage, '#c5925a'][j], 0.005)
    box(fixed, x, 2.047, 0.23, 0.241, 0.325, 0.312, 'fabric:#c4ad8a', 0.009)
    box(fixed, x, 2.081, 0.39, 0.095, 0.025, 0.012, graphite)
  }
  for (const x of [-1.043, -0.266, 0.266, 1.043]) {
    const w = Math.abs(x) > 0.5 ? 0.72 : 0.469
    box(fixed, x, 0.345, 0.213, w, 0.293, 0.332, '#a27f53', 0.015)
    for (let i = 0; i < 10; i++) box(fixed, x, 0.215 + i * 0.029, 0.379, w, 0.021, 0.01, '#cda578', 0.005)
    box(fixed, x, 0.41, 0.388, 0.131, 0.039, 0.006, '#684831', 0.003)
  }
  for (let i = 0; i < 5; i++) {
    tin(fixed, -0.446 + i * 0.217, 1.458, 0.221, 0.235, 0.084, enamel)
    tin(fixed, -0.446 + i * 0.217, 0.669, 0.211, 0.225, 0.083, clay)
  }
  for (const s of [-1, 1]) box(fixed, s * 0.269, 2.061, 0.201, 0.493, 0.364, 0.308, 'fabric:#b8a685', 0.014)
  const stations = [-0.375, 0, 0.375].map((x, i) => {
    box(fixed, x, 1.059, 0.232, 0.331, 0.016, 0.327, graphite, 0.009)
    box(fixed, x, 1.073, 0.232, 0.323, 0.013, 0.319, 'steel', 0.005)
    contact(fixed, x, 1.079, 0.235, 0.395, 0.393)
    const jar = group(bank, x, 1.081, 0.237)
    cyl(jar, 0, 0.134, 0, 0.108, 0.104, 0.264, [milk, '#e2d0a9', '#865233'][i], 28)
    cyl(jar, 0, 0.27, 0, 0.11, 0.11, 0.028, wood, 28)
    cyl(jar, 0, 0.293, 0, 0.025, 0.022, 0.02, 'walnut')
    batch(jar)
    if (typeof document !== 'undefined')
      label(jar, 0, 0.153, 0.11, 0.145, 0.055, ['Rice', 'Flour', 'Coffee'][i], '#302d27', '#efeadd')
    return jar
  })
  for (const y of [0.669, 1.458, 1.875]) {
    for (const x of [-1, 0, 1]) contact(fixed, x, y, 0.141, 1.863, 0.619)
  }
  compact(fixed)
  ctx.block(7.48, -2.772, 7.915, 0.286)
  return { bank, stations }
}
