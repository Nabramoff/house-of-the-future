import { box, group, batch } from './model'
import type { Group } from 'three'

// Flush paneling and a darker field behind the entry print, inspired by the reference.
export function entryFinish(scene: Group) {
  const millwork = group(scene)
  const ivory = '#f2ede4'
  for (const [a, b] of [
    [2.1, 4.25],
    [5.35, 6.89],
  ]) {
    const z = (a + b) / 2,
      d = b - a
    box(millwork, -2.334, 0.542, z, 0.01, 0.91, d, ivory, 0.001)
    box(millwork, -2.331, 1.878, z, 0.012, 1.737, d, 'plaster:#434d51', 0.001)
    for (const y of [0.16, 0.946]) box(millwork, -2.322, y, z, 0.021, 0.122, d, ivory, 0.002)
    for (let i = 0; i <= 3; i++)
      box(millwork, -2.325, 0.56, a + 0.041 + ((d - 0.082) * i) / 3, 0.019, 0.695, 0.074, ivory, 0.002)
    box(millwork, -2.317, 1.006, z, 0.041, 0.026, d, ivory, 0.004)
    box(millwork, -2.32, 2.714, z, 0.032, 0.069, d, ivory, 0.003)
    box(millwork, -2.305, 2.737, z, 0.042, 0.026, d, ivory, 0.003)
  }
  for (const z of [1.55, 4.8]) {
    for (const s of [-1, 1]) box(millwork, -2.314, 1.176, z + s * 0.572, 0.032, 2.352, 0.085, ivory, 0.004)
    box(millwork, -2.313, 2.385, z, 0.035, 0.081, 1.229, ivory, 0.003)
  }
  batch(millwork)
}
