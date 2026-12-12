import { batch, box, cyl, group } from '../../model'
import type { Context, Unit, V } from '../../types'
import { cameraShutter, createArm, statusLight } from '../hardware'
import { ease, enamel, gasket, graphite, half, hold } from './detail'
import type { fridge, pantry } from './storage'
import type { garage } from './garage'

export function doorSensor({ chassis, hinge }: ReturnType<typeof fridge>): Unit {
  const bar = group(chassis, 0, 1.909, 0.613)
  box(bar, 0, 0, 0, 0.699, 0.082, 0.052, graphite, 0.012)
  const camera = cameraShutter(bar, [0, 0, 0.027], 0.11)
  camera.root.rotation.x = 0.29
  const led = statusLight(chassis, [0, 2.034, 0.694], 0.194)
  return {
    id: 'fridge',
    name: 'Fridge sensor bar',
    room: 'kitchen',
    text: 'A strip clips under the top lip of the fridge. The door switch exposes the lens only while the door is open. This is the kitchen’s only fixed camera. A local log records what goes in and out.',
    report: ['Added to the list · Milk, oranges', 'Running low · Yogurt, eggs'],
    marker: [7.107, 1.67, -4.585],
    eye: [5.548, 1.617, -4.109],
    target: [7.31, 1.413, -4.54],
    object: chassis,
    duration: 16,
    schedule: [467, 745, 1080],
    phase: (t) =>
      t < 0.25 ? 'Opening the fridge' : t < 0.77 ? 'Checking the door shelf' : 'Closing the shutter',
    update(t) {
      led.set(t > 0 && t < 0.985)
      const open = hold(t, 0.029, 0.249, 0.756, 0.971)
      hinge.rotation.y = open * -1.92
      camera.set(ease(open, 0.18, 0.69))
    },
  }
}

export function shelfScales({ bank, stations }: ReturnType<typeof pantry>): Unit {
  const led = statusLight(bank, [0, 1.032, 0.431], 0.183)
  const shelves = stations.map((_, i) => statusLight(bank, [(i - 1) * 0.375, 1.062, 0.399], 0.076))
  return {
    id: 'pantry-scales',
    room: 'pantry',
    name: 'Shelf scales',
    text: 'The liners weigh each jar after it settles. A tare value for the empty jar lets the panel estimate what’s left. There are no cameras in the pantry.',
    report: ['Rice · 940 g', 'Flour · 760 g', 'Running low · Coffee, 85 g'],
    marker: [7.446, 1.24, -1.245],
    eye: [6.629, 1.477, -1.462],
    target: [7.611, 1.245, -1.247],
    object: bank,
    duration: 8,
    schedule: [495, 1115],
    phase: (t) =>
      t > 0.865
        ? 'Updating the list'
        : 'Weighing ' + ['rice', 'flour', 'coffee'][Math.floor(Math.max(0, t - 0.055) / 0.27)],
    update(t) {
      led.set(t > 0 && t < 0.991)
      stations.forEach((jar, i) => {
        const settle = hold(t - i * 0.27, 0.055, 0.107, 0.278, 0.312)
        jar.position.y = 1.081 - 0.004 * settle
        shelves[i].set(settle > 0.05)
      })
    },
  }
}

export function charger(ctx: Context, { flap }: ReturnType<typeof garage>): Unit {
  const wall = group(ctx.scene, 7.907, 0, 3.049, -half)
  ctx.block(7.707, 2.789, 7.914, 3.309)
  const casing = group(wall)
  box(casing, 0, 1.298, 0.049, 0.546, 0.816, 0.088, graphite, 0.032)
  for (const s of [-1, 1]) {
    box(casing, s * 0.251, 1.299, 0.106, 0.042, 0.807, 0.161, enamel, 0.018)
    box(casing, 0, 1.299 + s * 0.377, 0.101, 0.49, 0.058, 0.155, enamel, 0.016)
  }
  batch(casing)
  const panel = group(wall, 0, 0.951, 0.182)
  box(panel, 0, 0.348, 0, 0.462, 0.696, 0.026, enamel, 0.011)
  const led = statusLight(wall, [0, 1.679, 0.186], 0.157)
  const arm = createArm(wall, [0.117, 1.064, 0.139], { reach: 0.868, width: 0.061, tool: 'bare' })
  // Barrel and keyed plug follow the wrist, including during insertion and withdrawal.
  cyl(arm.tip, 0, 0.046, 0, 0.049, 0.036, 0.101, graphite, 24)
  cyl(arm.tip, 0, 0.105, 0, 0.029, 0.029, 0.028, gasket, 24)
  cyl(arm.tip, 0, 0.121, 0, 0.027, 0.027, 0.008, 'steel', 24)
  batch(arm.tip)
  return {
    id: 'charger',
    name: 'Charging arm',
    room: 'garage',
    text: 'A short arm bolts beside the parking bay and carries a standard plug. It waits for the car to park and release the port door. If the socket is out of reach it asks for a second try.',
    marker: [7.686, 1.435, 3.055],
    eye: [7.383, 1.441, 1.326],
    target: [7.51, 1.101, 3.015],
    object: wall,
    duration: 18,
    schedule: [1054],
    phase: (t) =>
      t < 0.27
        ? 'Locating the socket'
        : t < 0.417
          ? 'Inserting the plug'
          : t < 0.65
            ? 'Charging at the bay'
            : t < 0.78
              ? 'Unplugging'
              : 'Folding into the wall',
    camera: (t) =>
      t > 0.27 && t < 0.76 ? { eye: [7.475, 1.134, 2.321], target: [7.476, 0.849, 3.052] } : undefined,
    update(t) {
      led.set(t > 0 && t < 0.988)
      panel.scale.y = 1 - 0.998 * hold(t, 0.022, 0.149, 0.854, 0.969)
      flap.rotation.x = -2.1 * hold(t, 0.093, 0.242, 0.757, 0.845)
      const reach = hold(t, 0.151, 0.324, 0.713, 0.848)
      const insert = hold(t, 0.35, 0.426, 0.648, 0.714)
      const target: V = [-0.046 * (1 - reach), 1.055 - 0.333 * reach, 0.133 + 0.279 * reach + 0.132 * insert]
      arm.root.visible = t > 0.061 && t < 0.937
      arm.pose(target, hold(t, 0.111, 0.172, 0.824, 0.879), [0, -1 + reach, reach], 1, [0, 1, 0.156 * reach])
    },
  }
}
