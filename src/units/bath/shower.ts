import { InstancedMesh, Matrix4, MeshStandardMaterial, SphereGeometry } from 'three'
import { box, cyl, group, batch, rod } from '../../model'
import { lining } from './lining'
import type { Unit, Context, V } from '../../types'
import { createArm, statusLight } from '../hardware'
import { ease, mix, keys, direction, offset, describe } from './motion'

const duration = 17
const slate = '#505852'

export function shower(ctx: Context): Unit {
  const frame = group(ctx.scene, -7.03, 1.35, -6.882)
  frame.name = 'Shower niche'
  lining(group(ctx.scene, -7.03, 1.35, -6.882))
  const recess = group(frame)
  box(recess, 0, 0, 0.004, 0.4, 0.6, 0.013, slate, 0.004)
  box(recess, 0, 0, 0.014, 0.373, 0.567, 0.012, '#91988d', 0.006)
  for (const s of [-1, 1]) {
    box(recess, s * 0.194, 0, 0.054, 0.012, 0.6, 0.109, '#939f97', 0.003)
    box(recess, 0, s * 0.294, 0.054, 0.392, 0.012, 0.109, '#939f97', 0.003)
    rod(recess, [s * 0.043, -0.249, 0.027], [s * 0.043, 0.249, 0.027], 0.006, 'steel')
    box(recess, s * 0.043, 0, 0.023, 0.025, 0.535, 0.009, slate, 0.004)
    box(recess, -0.191, s * 0.218, 0.096, 0.021, 0.053, 0.023, 'steel', 0.004)
  }
  batch(recess)
  const door = group(frame, -0.2, 0, 0.112)
  door.name = 'Tile hatch'
  box(door, 0.2, 0, 0, 0.397, 0.596, 0.014, '#646d66', 0.002)
  const tile = ['#95a597', '#92a092', '#98a69a', '#8b9e92', '#93a397']
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      box(
        door,
        0.05 + i * 0.1,
        0.15 - j * 0.3,
        0.011,
        0.098,
        0.297,
        0.012,
        tile[(i + j * 2) % tile.length],
        0.003,
      )
    }
  batch(door)
  const strip = statusLight(frame, [0.087, -0.303, 0.117], 0.113)
  const carriage = group(frame)
  box(carriage, 0, 0, -0.032, 0.134, 0.068, 0.022, slate, 0.007)
  cyl(carriage, 0, 0, -0.019, 0.031, 0.031, 0.045, 'steel', 16, 0, Math.PI / 2)
  const arm = createArm(carriage, [0, 0, 0], { width: 0.047, reach: 1.015, tool: 'bare' })
  const rubber = group(arm.tip)
  const extra = 0.082
  cyl(rubber, 0, 0.022, 0, 0.013, 0.012, 0.052, 'steel', 16)
  box(rubber, 0, 0.05, 0, 0.225, 0.027, 0.028, '#e0e1d9', 0.011)
  box(rubber, 0, 0.063, 0, 0.222, 0.012, 0.018, slate, 0.005)
  box(rubber, 0, 0.074, 0, 0.221, 0.016, 0.005, '#39433d', 0.002)
  batch(rubber)
  // Recess coordinates put the glass at z = 1.062 m. An offset slide clears
  // the tile lip before the first downward pass of the blade.
  const slide = cyl(frame, 0, 0, 0, 0.018, 0.018, 1, 'steel', 18, 0, Math.PI / 2)
  const wet = new InstancedMesh(
    new SphereGeometry(1, 8, 6),
    new MeshStandardMaterial({
      color: 0xd2dddd,
      roughness: 0.13,
      transparent: true,
      opacity: 0.57,
      depthWrite: false,
    }),
    112,
  )
  const transform = new Matrix4()
  wet.frustumCulled = false
  frame.add(wet)
  function update(progress: number) {
    const t = duration * progress
    const hatch = ease(t, 0.28, 1.9) - ease(t, 15.1, 16.74)
    const open = ease(t, 2.35, 3.07) - ease(t, 13.89, 14.61)
    const reach = ease(t, 2.75, 4.46) - ease(t, 12.85, 14.22)
    const stroke = ease(t, 1.91, 2.78) - ease(t, 14.25, 15.1)
    door.rotation.y = -1.72 * hatch
    strip.set(progress > 0 && progress < 1)
    carriage.visible = slide.visible = hatch > 0
    const base: V = [0, -0.227 * (1 - reach), 0.064 + 0.198 * stroke]
    carriage.position.fromArray(base)
    slide.position.set(0, base[1], (0.022 + base[2]) / 2)
    slide.scale.y = Math.max(0.001, base[2] - 0.022)
    const axis = direction(
      keys(
        t,
        [2.82, [0, 1, 0]],
        [4.17, [0, 0, 1]],
        [9.88, [0, 0, 1]],
        [10.48, [1, 0, 0.02]],
        [10.98, [0, 0, -1]],
        [12.32, [0, 0, -1]],
        [12.91, [1, 0, 0.02]],
        [13.32, [0, 0, 1]],
        [14.24, [0, 1, 0]],
      ),
    )
    const folded: V = [0.074, -0.2 + extra + arm.toolLength, base[2] + 0.002]
    const p = keys(
      t,
      [2.82, folded],
      [3.62, [0.041, 0.115, 0.617]],
      [4.92, [-0.094, 0.32, 1.055]],
      [6.81, [-0.094, -0.33, 1.055]],
      [7.41, [0.106, -0.22, 0.905]],
      [8.17, [0.106, 0.31, 1.055]],
      [9.88, [0.106, -0.304, 1.055]],
      [10.48, [0.352, -0.17, 0.42]],
      [11.01, [0.387, -0.235, 0.11]],
      [12.34, [0.387, 0.206, 0.11]],
      [12.98, [0.354, 0.11, 0.395]],
      [13.51, [0.043, 0.04, 0.617]],
      [14.24, folded],
    )
    wet.visible = t > 0 && t < 9.88
    if (wet.visible) {
      const damp = ease(t, 0, 0.44)
      for (let i = 0; i < wet.count; i++) {
        const x = (((i * 173) % 251) / 251 - 0.5) * 0.39
        const y = (((i * 367) % 433) / 433 - 0.5) * 0.596
        const pass = x < 0.012 ? ease(t, 4.92, 6.81) : ease(t, 8.17, 9.88)
        const r = y > 0.32 - 0.65 * pass ? 0 : damp * (0.0014 + 0.0027 * (1 + Math.sin(13 * i)) * 0.5)
        transform.makeScale(r, r * 1.53, r * 0.74).setPosition(x, y, 1.055)
        wet.setMatrixAt(i, transform)
      }
      wet.instanceMatrix.needsUpdate = true
    }
    const wall = ease(t, 9.92, 10.51) - ease(t, 12.69, 13.52)
    arm.pose(
      offset(p, axis, -extra).map((v, i) => v - base[i]) as V,
      open,
      axis,
      0,
      mix([0, 1, 0], [0.1, 0.48, 1], wall),
    )
  }
  update(0)
  return {
    id: 'shower',
    name: 'Shower niche',
    room: 'ensuite',
    object: frame,
    marker: [-7.03, 1.35, -6.74],
    eye: [-6.154, 1.54, -5.062],
    target: [-7.017, 1.35, -6.318],
    text: 'The tile panel opens after the shower is empty. A short arm draws a rubber blade down the glass and wipes the nearby tile. The corners and grout still need a hand.',
    duration,
    update,
    schedule: [497],
    phase: (p) =>
      describe(p * duration, [
        [0, 'Opening the niche'],
        [2.35, 'Unfolding the arm'],
        [4.93, 'Clearing the glass'],
        [10, 'Wiping the tile'],
        [12.59, 'Stowing the blade'],
        [15, 'Closing the niche'],
      ]),
  }
}
