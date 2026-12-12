import * as T from 'three'
import { batch, box, cyl, group, lathe } from '../../model'
import type { Unit, V } from '../../types'
import { createArm, statusLight } from '../hardware'
import { ease, graphite, half, hold, milk, ring, wood, type Parent } from './detail'
import type { kitchen } from './kitchen'

type Key = [seconds: number, x: number, y: number, z: number, tilt?: number]
type Pose = [x: number, y: number, z: number, tilt: number]
function sample(t: number, keys: Key[]): Pose {
  const index = keys.findIndex((k) => k[0] >= t)
  const b = keys[index < 0 ? keys.length - 1 : index]
  const a = index > 0 ? keys[index - 1] : b
  const u = a === b ? 1 : ease(t, a[0], b[0])
  return [
    a[1] + u * (b[1] - a[1]),
    a[2] + u * (b[2] - a[2]),
    a[3] + u * (b[3] - a[3]),
    (a[4] || 0) + u * ((b[4] || 0) - (a[4] || 0)),
  ]
}
function garage(p: Parent) {
  const casework = group(p)
  box(casework, 0.185, 1.271, 0.07, 0.475, 0.722, 0.069, graphite)
  for (const s of [-1, 1]) box(casework, 0.185 + 0.227 * s, 1.271, 0.318, 0.026, 0.722, 0.519, wood)
  box(casework, 0.185, 1.585, 0.315, 0.444, 0.091, 0.525, wood)
  box(casework, 0.185, 0.937, 0.319, 0.444, 0.052, 0.508, wood)
  const led = statusLight(p, [0.185, 1.587, 0.58], 0.144)
  batch(casework)
  const slats = Array.from({ length: 21 }, (_, i) => {
    const o = group(p, 0.185, 0.973 + i * 0.027, 0.552)
    box(o, 0, 0, 0, 0.424, 0.0265, 0.025, wood, 0.002)
    if (!i) box(o, 0, 0.014, 0.02, 0.169, 0.012, 0.02, 'brass', 0.005)
    return o
  })
  const runner = group(p)
  box(runner, 0.176, 0.967, 0.288, 0.108, 0.038, 0.541, 'steel', 0.011)
  box(casework, 0.176, 0.963, 0.319, 0.147, 0.032, 0.525, graphite, 0.009)
  box(runner, 0.176, 0.986, 0.492, 0.12, 0.035, 0.128, graphite, 0.016)
  batch(runner)
  // A translating shoulder can reach the far edge of the open dishwasher
  // and still tuck the full-length links behind the roll-front slats.
  const arm = createArm(p, [0.176, 1.042, 0.494], { reach: 1.108, width: 0.06, tool: 'gripper' })
  return { arm, led, runner, slats }
}
function dishes(p: Parent) {
  const plate = group(p)
  lathe(
    plate,
    0,
    0,
    0,
    [
      [0, -0.007],
      [0.072, -0.007],
      [0.108, 0.007],
      [0.116, 0.014],
      [0.116, 0.018],
      [0.106, 0.018],
      [0.074, 0.002],
      [0, 0.001],
    ],
    milk,
    44,
  )
  ring(plate, 0, 0.017, 0, 0.109, 0.002, '#59726e').rotation.x = half
  const cup = group(p)
  const crystal = new T.MeshStandardMaterial({
    color: '#92b5b4',
    roughness: 0.15,
    transparent: true,
    opacity: 0.56,
    side: T.DoubleSide,
  })
  lathe(
    cup,
    0,
    0,
    0,
    [
      [0, -0.064],
      [0.032, -0.064],
      [0.036, -0.056],
      [0.043, 0.064],
      [0.04, 0.064],
      [0.033, -0.051],
      [0, -0.052],
    ],
    crystal,
    28,
  )
  for (const s of [-1, 1])
    ring(cup, 0, 0.063 * s, 0, s < 0 ? 0.032 : 0.041, 0.0022, '#7f9e9e', 26).rotation.x = half
  const stream = group(p, -0.344, 1.177, 0.337)
  const water = new T.MeshStandardMaterial({
    color: '#b6d9d1',
    roughness: 0.05,
    transparent: true,
    opacity: 0.62,
  })
  cyl(stream, 0, -0.135, 0, 0.006, 0.009, 0.27, water, 10)
  // The fixed silicone lip sits inside the sink. The gripper draws the plate
  // over it before the rinse rather than switching to a second utensil.
  box(p, -0.534, 0.899, 0.315, 0.109, 0.061, 0.033, '#788779', 0.014)
  box(p, -0.587, 0.889, 0.307, 0.201, 0.023, 0.024, 'steel')
  plate.name = 'Dinner plate'
  cup.name = 'Tumbler'
  return { plate, cup, stream }
}
const plateCentre: V = [-0.432, 0.862, 0.429]
const glassCentre: V = [-0.172, 0.811, 0.313]
const low = 0.359,
  draw = 0.62,
  travel = 0.632
const plateTrack: Key[] = [
  [10.15, ...plateCentre, half],
  [11.05, -0.478, 1.013, 0.34, 1.28],
  [11.89, -0.49, 0.986, 0.342, 1.67],
  [12.48, -0.411, 0.985, 0.345, 1.27],
  [13.13, -0.476, 1.011, 0.348, 1.6],
  [13.85, -0.426, 0.977, 0.381, 1.18],
  [14.65, -0.412, 0.948, 0.345, 1.97],
  [15.35, -0.399, 0.95, 0.327, 1.24],
  [16.29, -0.216, 1.105, 0.782, half],
  [17.25, 0.324, 1.055, 1.06, half],
  [18.56, 0.324, 0.329, 1.046, half],
]
const glassTrack: Key[] = [
  [25.25, ...glassCentre],
  [25.98, -0.211, 0.972, 0.403],
  [26.69, -0.33, 1.007, 0.353],
  [27.28, -0.331, 0.986, 0.359, 0.28],
  [28.04, -0.329, 0.98, 0.355, -0.21],
  [28.79, -0.21, 1.055, 1.037, half],
  [29.61, 0.43, 0.982, 1.043, Math.PI],
  [30.53, 0.43, 0.598, 1.046, Math.PI],
]
const glassOut: Key[] = [
  [11.35, 0.43, 0.598, 1.046, Math.PI],
  [12.14, 0.43, 0.949, 1.039, Math.PI],
  [13.14, 0.841, 1.065, 0.989, half],
  [14.27, 0.908, 0.693, 1.12],
]
const plateOut: Key[] = [
  [20.72, 0.324, 0.329, 1.046, half],
  [22.01, 0.32, 1.011, 1.095, half],
  [23.2, 0.83, 1.003, 0.868, 0.39],
  [24.18, 0.89, 0.637, 0.866, 0],
]
const stow: V = [0.258, 1.022, 0.38]
const pre: V = [0.211, 1.21, 0.87]
const rackStart: V = [0.32, 0.329, 0.587]
const rackEnd: V = [0.32, 0.329, 1.219]
const doorStart: V = [0.32, 0.821, 0.708]
const doorEnd: V = [0.32, 0.119, 1.386]
const reachPlate: V = [-0.432, 0.971, 0.415]
const reachGlass: V = [-0.172, 0.858, 0.313]
const takePlate: V = [0.324, 0.438, 1.032]
const takeGlass: V = [0.43, 0.645, 1.046]
const dryGrip: V = [0.89, 0.651, 0.757]
const dryGlass: V = [0.908, 0.74, 1.12]
const loadHand: Key[] = [
  [1.65, ...stow],
  [2.39, 0.258, 1.022, 0.726],
  [2.87, ...pre],
  [3.42, ...doorStart],
  [5.5, ...doorEnd],
  [6.04, 0.32, 0.398, 0.918],
  [6.67, ...rackStart],
  [8.04, ...rackEnd],
  [8.59, 0.32, 0.872, 1.044],
  [9.23, -0.349, 1.124, 0.715],
  [9.9, ...reachPlate],
  [10.16, ...reachPlate],
  [18.58, ...takePlate],
  [18.86, ...takePlate],
  [19.37, ...rackEnd],
  [20.84, ...rackStart],
  [21.47, 0.32, 0.658, 0.722],
  [22.03, 0.32, 0.654, 0.587],
  [23.05, 0.32, 0.654, 1.219],
  [23.77, 0.061, 1.03, 1.116],
  [24.4, -0.179, 1.077, 0.55],
  [24.97, ...reachGlass],
  [25.27, ...reachGlass],
  [30.54, ...takeGlass],
  [30.85, ...takeGlass],
  [31.59, 0.32, 0.654, 1.219],
  [33.03, 0.32, 0.654, 0.587],
  [33.86, 0.24, 0.643, 1.06],
  [34.77, ...doorEnd],
  [36.93, ...doorStart],
  [37.96, ...pre],
  [39.04, 0.258, 1.022, 0.726],
  [40.01, ...stow],
]
const unloadHand: Key[] = [
  [1.65, ...stow],
  [2.39, 0.258, 1.022, 0.726],
  [2.87, ...pre],
  [3.42, ...doorStart],
  [5.5, ...doorEnd],
  [6.23, 0.36, 0.85, 0.896],
  [6.96, 0.89, 0.795, 0.7],
  [8.23, 0.89, 0.795, 1.32],
  [8.76, 0.53, 0.82, 0.904],
  [9.18, 0.32, 0.654, 0.587],
  [10.38, 0.32, 0.654, 1.219],
  [10.84, 0.43, 0.809, 1.056],
  [11.14, ...takeGlass],
  [11.35, ...takeGlass],
  [14.28, ...dryGlass],
  [14.51, ...dryGlass],
  [15.13, 0.874, 0.925, 1.129],
  [15.84, 0.32, 0.654, 1.219],
  [17.1, 0.32, 0.654, 0.587],
  [17.64, 0.32, 0.474, 0.77],
  [18.17, ...rackStart],
  [19.52, ...rackEnd],
  [20.1, 0.32, 0.601, 1.08],
  [20.52, ...takePlate],
  [20.74, ...takePlate],
  [24.18, ...dryGrip],
  [24.53, ...dryGrip],
  [25.27, 0.789, 0.955, 1.123],
  [26.25, ...rackEnd],
  [27.78, ...rackStart],
  [28.74, 0.545, 0.805, 1.076],
  [29.64, 0.89, 0.795, 1.32],
  [31.37, 0.89, 0.795, 0.7],
  [32.52, 0.46, 0.87, 0.826],
  [33.86, 0.24, 0.643, 1.06],
  [34.77, ...doorEnd],
  [36.93, ...doorStart],
  [37.96, ...pre],
  [39.04, 0.258, 1.022, 0.726],
  [40.01, ...stow],
]
const messages = {
  load: [
    'Opening the dishwasher',
    'Extending the lower rack',
    'Scraping the plate',
    'Rinsing at the tap',
    'Loading the lower rack',
    'Extending the upper rack',
    'Rinsing the glass',
    'Loading the upper rack',
    'Returning the racks',
  ],
  unload: [
    'Opening the dishwasher',
    'Opening the dish drawer',
    'Extending the upper rack',
    'Moving the glass',
    'Returning the upper rack',
    'Extending the lower rack',
    'Moving the plate',
    'Returning the lower rack',
    'Closing the dish drawer',
  ],
}
export function sink({ bank, axis, drawer, racks }: ReturnType<typeof kitchen>): Unit {
  const { arm, runner, slats, led } = garage(bank)
  const { plate, cup, stream } = dishes(bank)
  let rest = 'sink'
  return {
    id: 'sink-arm',
    name: 'Sink-side arm',
    room: 'kitchen',
    schedule: [1160],
    duration: 42,
    marker: [5.31, 1.315, -6.289],
    eye: [4.458, 1.659, -4.643],
    target: [5.27, 0.877, -6.016],
    object: bank,
    text: 'A roll-front cabinet holds the arm next to a standard dishwasher. It scrapes against a silicone edge, rinses under the tap and separates plates from glasses. The clean load goes into a nearby drawer. Anything fragile waits for a person.',
    options: ['Load', 'Unload'],
    phase(progress, option) {
      const t = progress * 42
      if (t < 3.42) return 'Opening the cabinet'
      if (t > 36.94) return 'Folding behind the slats'
      if (t >= 34) return 'Closing the dishwasher'
      const stops = option
        ? [6, 8.6, 11.15, 15.48, 17.5, 20.5, 25.02, 28.4, 34]
        : [6, 10, 13.3, 15.89, 20.98, 25.14, 28.46, 31.34, 34]
      return (option ? messages.unload : messages.load)[stops.findIndex((v) => v > t)]
    },
    camera(progress, option) {
      const t = progress * 42
      if (option && t > 9.2 && t < 15.7)
        return { eye: [4.871, 1.317, -5.122], target: [5.866, 0.851, -5.936] }
      if (t > 9.2 && t < 15.7) return { eye: [4.143, 1.54, -5.496], target: [4.996, 1.041, -6.38] }
      if ((t > 16.5 && t < 20.9) || (t > 28.9 && t < 33.1))
        return { eye: [4.692, 1.229, -4.916], target: [5.447, 0.659, -5.904] }
    },
    update(progress, option) {
      const t = progress * 42,
        unload = option === 1
      const active = t > 0 && t < 42
      if (t >= 42) rest = unload ? 'drawer' : 'machine'
      led.set(active && t < 41.9)
      const open = hold(t, 0.32, 1.65, 40.01, 41.62)
      slats.forEach((slat, i) => {
        const y = 0.973 + i * 0.027 + open * 0.608
        slat.position.set(0.185, Math.min(1.55, y), 0.552 - Math.max(0, y - 1.55))
        slat.rotation.x = -half * ease(y, 1.538, 1.562)
        slat.visible = y < 1.556
      })
      const deploy = hold(t, 1.65, 2.39, 39.04, 40.01)
      runner.position.z =
        deploy * 0.346 + 0.04 * (hold(t, 4, 5.09, 5.65, 6.35) + hold(t, 34.03, 34.51, 35.32, 36.47))
      arm.root.position.z = 0.494 + runner.position.z
      arm.root.visible = open > 0.05
      const door = half * hold(t, 3.42, 5.5, 34.77, 36.93)
      const lower = unload ? hold(t, 18.17, 19.52, 26.25, 27.78) : hold(t, 6.67, 8.04, 19.37, 20.84)
      const upper = unload ? hold(t, 9.18, 10.38, 15.84, 17.1) : hold(t, 22.03, 23.05, 31.59, 33.03)
      axis.rotation.x = door
      racks[0].position.z = low + travel * lower
      racks[1].position.z = low + travel * upper
      drawer.position.z = 0.35 + (unload ? draw * hold(t, 6.96, 8.23, 29.64, 31.37) : 0)
      const rinse = unload ? 0 : hold(t, 13.16, 13.81, 15.46, 15.83) + hold(t, 26.43, 26.73, 28.08, 28.38)
      stream.scale.y = rinse * 0.84
      stream.visible = rinse > 0
      const inRack = (which: 'cup' | 'plate'): Pose =>
        which === 'cup'
          ? [0.43, 0.598, racks[1].position.z + 0.055, Math.PI]
          : [0.324, 0.329, racks[0].position.z + 0.055, half]
      const inDrawer = (which: 'cup' | 'plate'): Pose =>
        which === 'cup'
          ? [0.908, 0.693, drawer.position.z + 0.15, 0]
          : [0.89, 0.637, drawer.position.z - 0.104, 0]
      const P =
        (!active && rest === 'machine') || (active && (unload ? t <= 20.72 : t >= 18.56))
          ? inRack('plate')
          : (!active && rest === 'drawer') || (active && unload && t >= 24.18)
            ? inDrawer('plate')
            : active && unload
              ? sample(t, plateOut)
              : sample(active ? t : 0, plateTrack)
      const C =
        (!active && rest === 'machine') || (active && (unload ? t <= 11.35 : t >= 30.53))
          ? inRack('cup')
          : (!active && rest === 'drawer') || (active && unload && t >= 14.27)
            ? inDrawer('cup')
            : active && unload
              ? sample(t, glassOut)
              : sample(active ? t : 0, glassTrack)
      plate.position.set(P[0], P[1], P[2])
      plate.rotation.x = P[3]
      cup.position.set(C[0], C[1], C[2])
      cup.rotation.x = C[3]
      if (!arm.root.visible) return
      const hand = sample(t, unload ? unloadHand : loadHand)
      const tip: V = [hand[0], hand[1], hand[2]]
      const takingPlate = unload ? t >= 20.72 && t <= 24.18 : t >= 10.15 && t <= 18.56
      const takingCup = unload ? t >= 11.35 && t <= 14.27 : t >= 25.25 && t <= 30.53
      const gripPlate = unload ? hold(t, 20.52, 20.72, 24.18, 24.53) : hold(t, 9.9, 10.15, 18.56, 18.86)
      const gripCup = unload ? hold(t, 11.14, 11.35, 14.27, 14.51) : hold(t, 24.97, 25.25, 30.53, 30.85)
      if (takingPlate)
        tip.splice(0, 3, P[0], P[1] + 0.095 * Math.sin(P[3]) + 0.014, P[2] - 0.095 * Math.cos(P[3]) - 0.014)
      if (takingCup) tip.splice(0, 3, C[0], C[1] + 0.047, C[2])
      const handle = hold(t, 3.26, 3.42, 5.5, 5.68) + hold(t, 34.6, 34.77, 36.93, 37.14)
      if ((t > 3.42 && t < 5.5) || (t > 34.77 && t < 36.93)) {
        tip[1] = 0.112 + 0.709 * Math.cos(door) + 0.007 * Math.sin(door)
        tip[2] = 0.648 + 0.738 * Math.sin(door) + 0.06 * Math.cos(door)
      }
      const wristYaw =
        half * (1 - (unload ? hold(t, 10.4, 11.03, 14.64, 15.73) : hold(t, 23.09, 24.6, 31.03, 31.53)))
      const reach = hold(t, 2.39, 2.98, 38.02, 39.04)
      const cross = unload ? 0 : hold(t, 7.14, 8.39, 9.35, 10.22)
      const glassMove = unload ? 0 : hold(t, 22.08, 23.04, 30.76, 31.72)
      const returnCup = unload ? 0 : hold(t, 24.54, 25.38, 30.3, 31.12)
      const doorSwing = hold(t, 2.43, 2.91, 5.62, 6.61) + hold(t, 35.33, 36.48, 38.22, 38.96)
      const pole: V = [
        (0.45 + 0.98 * doorSwing - 0.3 * cross - 0.45 * glassMove - 0.44 * returnCup) * reach,
        1,
        reach * (2.17 - 2.04 * cross - 1.42 * glassMove - 0.68 * returnCup),
      ]
      const angle = unload ? 0 : hold(t, 25.98, 26.56, 28.01, 28.66)
      arm.pose(
        tip,
        hold(t, 1.43, 1.92, 39.59, 40.16),
        [0, -reach, 1 - reach - 0.05 * handle - angle * 0.91],
        0.96 * gripPlate + 0.17 * gripCup + 0.74 * handle,
        pole,
        wristYaw,
      )
    },
  }
}
