import { batch, box, cyl, group, lathe, path } from '../../model'
import type { Context, Unit, V } from '../../types'
import { platform, rest } from './chassis'
import { interval, local, phase, ramp, shift, track, view, world } from './motion'
import type { Pose, Stop } from './motion'

const run: Stop[] = [
  [0, 5.93, -3.3, -180, 0.54],
  [1.7, 5.93, -3.3, -180, 0.54],
  [3.2, 5.93, -4.55, -270, 0.76],
  [4.45, 6.65, -4.41, 0, 0.76],
  [4.64, 6.65, -4.41, 0, 0.76],
  [5.86, 6.65, -4.55, 0, 0.76],
  [9.64, 6.65, -4.55, 0, 0.76],
  [10.69, 6.65, -4.41, 0, 0.76],
  [11.03, 6.65, -4.41, 0, 0.76],
  [13.1, 4.9, -4.31, 0, 0.78],
  [16.4, 4.9, -0.35, 0, 0.78],
  [21.7, 4.9, 6.11, 0, 0.78],
  [25.68, 4.9, 10.7, 0, 1.05],
  [30.3, 4.9, 10.7, 0, 1.05],
  [31.55, 4.9, 10.7, 180, 0.73],
  [35.8, 4.9, 6.12, 180, 0.73],
  [41.3, 4.9, -0.4, 180, 0.73],
  [44.72, 4.9, -4.4, 180, 0.73],
  [46.51, 5.93, -4.39, 180, 0.54],
  [47.86, 5.93, -3.3, 180, 0.54],
  [49.56, 5.93, -3.3, 180, 0.54],
]

function sorter(ctx: Context) {
  const housing = group(ctx.scene, 6.65, 0, -3.3),
    drawer = group(housing)
  ctx.block(6.35, -3.64, 6.95, -2.96)
  const frame = group(housing)
  box(frame, 0, 0.877, 0, 0.598, 0.046, 0.68, 'stone')
  box(frame, 0, 0.053, 0, 0.575, 0.096, 0.634, '#4f463d')
  box(frame, 0, 0.45, 0.3, 0.565, 0.815, 0.041, '#564d42')
  for (const side of [-1, 1]) {
    box(frame, side * 0.282, 0.464, 0, 0.029, 0.82, 0.678, 'oak')
    box(drawer, side * 0.251, 0.161, 0, 0.031, 0.056, 0.483, 'steel')
    box(drawer, side * 0.205, 0.303, 0, 0.019, 0.269, 0.418, '#686861')
  }
  box(frame, 0, 0.722, -0.323, 0.529, 0.265, 0.028, 'oak')
  box(frame, 0, 0.683, -0.339, 0.227, 0.006, 0.006, 'black')
  box(drawer, 0, 0.347, -0.323, 0.529, 0.477, 0.027, 'oak')
  box(drawer, 0, 0.531, -0.352, 0.182, 0.021, 0.031, 'brass')
  box(drawer, 0, 0.147, 0, 0.481, 0.061, 0.495, '#4b4b42')
  for (const s of [-1, 1]) box(drawer, 0, 0.303, s * 0.203, 0.419, 0.269, 0.019, '#686861')
  const liner = group(drawer, 0, 0.177, 0)
  for (const s of [-1, 1]) {
    box(liner, s * 0.194, 0.13, 0, 0.009, 0.273, 0.413, '#cecbba')
    box(liner, 0, 0.13, s * 0.192, 0.404, 0.27, 0.009, '#cecaba')
    box(liner, s * 0.202, 0.266, 0, 0.042, 0.032, 0.449, '#f0ebd9')
    box(liner, 0, 0.266, s * 0.204, 0.449, 0.032, 0.042, '#d9d0b5')
  }
  // Keep the new liner independent from the drawer when it unfurls.
  liner.removeFromParent()
  batch(frame)
  batch(drawer)
  batch(liner)
  drawer.add(liner)
  return { drawer, liner }
}

function cart(ctx: Context) {
  const base = group(ctx.scene, 4.9, 0, 11.36)
  const dust = '#365343'
  for (const s of [-1, 1]) {
    box(base, s * 0.232, 0.506, 0, 0.035, 0.789, 0.504, dust, 0.012)
    box(base, 0, 0.506, s * 0.232, 0.48, 0.789, 0.036, dust, 0.012)
    box(base, s * 0.234, 0.886, 0, 0.062, 0.047, 0.53, dust)
    box(base, 0, 0.886, s * 0.232, 0.531, 0.047, 0.062, dust)
    cyl(base, s * 0.245, 0.109, 0.206, 0.109, 0.109, 0.058, 'black', 22, 0, 0, Math.PI / 2)
    cyl(base, s * 0.276, 0.109, 0.206, 0.056, 0.056, 0.01, 'steel', 18, 0, 0, Math.PI / 2)
    box(base, s * 0.192, 0.066, -0.187, 0.056, 0.13, 0.055, dust)
    box(base, s * 0.216, 0.785, -0.24, 0.026, 0.211, 0.041, dust)
  }
  box(base, 0, 0.091, 0, 0.453, 0.028, 0.471, dust)
  path(
    base,
    [
      [-0.183, 0.8, 0.234],
      [-0.18, 0.832, 0.337],
      [0.18, 0.832, 0.337],
      [0.183, 0.8, 0.234],
    ],
    0.019,
    dust,
  )
  batch(base)
  const lid = group(base, 0, 0.925, 0.248)
  box(lid, 0, 0, -0.246, 0.542, 0.037, 0.55, dust, 0.018)
  box(lid, 0, 0.024, -0.246, 0.438, 0.034, 0.428, dust, 0.013)
  box(lid, 0, 0.008, -0.536, 0.184, 0.022, 0.06, '#1e3829')
  batch(lid)
  return lid
}

export function bins(ctx: Context): Unit {
  const mobile = platform(ctx, run, 'bins'),
    { duration } = mobile
  const { drawer, liner } = sorter(ctx),
    lid = cart(ctx)
  const bag = group(ctx.scene)
  // Vary the tension around the tied neck, including the seam at angle 2π.
  const sack = lathe(
    bag,
    0,
    0,
    0,
    [
      [0, 0],
      [0.086, 0.002],
      [0.132, 0.042],
      [0.145, 0.096],
      [0.151, 0.217],
      [0.139, 0.278],
      [0.112, 0.312],
      [0.044, 0.357],
      [0.022, 0.386],
      [0.044, 0.416],
      [0, 0.418],
    ],
    '#424546',
    42,
  )
  const vertices = sack.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i),
      h = vertices.getY(i)
    const v = 1 + Math.cos(Math.atan2(z, x) * 9 + 4 * h) * (0.027 + 0.117 * h)
    vertices.setXYZ(i, x * v, h, z * v)
  }
  sack.geometry.computeVertexNormals()
  cyl(bag, 0, 0.385, 0, 0.028, 0.025, 0.016, '#c5b486')
  batch(bag)
  const eye: V = [4.797, 1.49, -5.25],
    target: V = [6.127, 0.522, -3.589]
  let p: Pose
  function update(progress: number) {
    const t = progress * duration
    p = mobile.advance(t)
    const draw = interval(t, 4.64, 5.86, 9.64, 10.69)
    drawer.position.z = -0.564 * draw
    liner.scale.y = 0.035 + 0.965 * ramp(t, 8.78, 9.5)
    const compressed = ramp(t, 6.34, 7.16)
    bag.scale.set(1 + 0.045 * compressed, 1 - 0.286 * compressed, 1 + 0.045 * compressed)
    const start: V = [6.65, 0.18, -3.3 + drawer.position.z],
      onTray: V = [0, 0.421, 0.308]
    const atCart: V = [4.9, 1.007, 11.36]
    let bagPoint = start
    if (t > 7.21 && t < 10.9) {
      bagPoint = track(
        t,
        [7.21, start],
        [8.04, [6.65, 0.639, -3.864]],
        [8.63, [6.65, 0.654, -4.243]],
        [9.32, world(p, onTray)],
      )
    } else if (t >= 10.9 && t < 25.68) bagPoint = world(p, onTray)
    else if (t >= 25.68) {
      bagPoint = track(
        t,
        [26.62, [4.9, 0.421, 11.008]],
        [27.94, [4.9, 1.013, 11.008]],
        [28.62, atCart],
        [28.78, atCart],
        [29.23, [4.9, 0.146, 11.36]],
      )
    }
    bag.position.set(...bagPoint)
    const door = interval(t, 18.3, 21.19, 36.43, 39.42)
    lid.parent!.visible = t > 16.3 && t < 41.3
    ctx.garage(door)
    lid.rotation.x = interval(t, 25.76, 26.59, 29.36, 30.28) * 1.91
    for (const side of [-1, 1]) {
      const neutral = rest(side)
      const pull = local(p, [6.65, 0.53, -3.656 + drawer.position.z])
      const knot = shift(local(p, bagPoint), side * 0.031, 0.395 * bag.scale.y)
      const release = shift(local(p, atCart), side * 0.031, 0.282)
      let hand = neutral,
        grip = 0
      if (t < 11.22) {
        hand = track(
          t,
          [4.09, neutral],
          [4.64, side === 1 ? pull : neutral],
          [5.86, side === 1 ? pull : neutral],
          [6.34, knot],
          [7.21, knot],
          [9.32, knot],
          [9.64, side === 1 ? pull : neutral],
          [10.69, side === 1 ? pull : neutral],
          [11.22, neutral],
        )
        grip = interval(t, 6.25, 6.39, 9.31, 9.48)
      } else if (t >= 25 && t < 30.5) {
        const tip = local(p, [
          4.9,
          0.935 + 0.536 * Math.sin(lid.rotation.x),
          11.608 - 0.536 * Math.cos(lid.rotation.x),
        ])
        // The lid tips back on its stop. Release it beyond the vertical before
        // taking hold of the bag, then retrieve it by the front of the hinge.
        const hold: V = [tip[0], Math.min(1.243, tip[1]), Math.min(0.648, tip[2])]
        hand = track(
          t,
          [25.2, neutral],
          [25.76, side === 1 ? hold : neutral],
          [26.29, side === 1 ? hold : neutral],
          [26.62, knot],
          [28.78, t <= 28.78 ? knot : release],
          [29.17, [side * 0.156, 1.31, 0.378]],
          [29.44, side === 1 ? hold : neutral],
          [30.28, side === 1 ? hold : neutral],
          [30.5, neutral],
        )
        grip = interval(t, 26.48, 26.61, 28.7, 28.78)
      }
      mobile.hand(side, t, hand, grip)
    }
  }
  update(0)
  return {
    id: 'bins',
    name: 'Bin unit',
    room: 'kitchen',
    text: 'One bay holds the carrier. The other holds a pull-out bin with a roll of liners under the base. On collection night the carrier compresses the bag, lifts it out and takes it through the garage to the curb.',
    duration,
    eye,
    target,
    schedule: [1260],
    update,
    object: mobile.object,
    marker: mobile.marker,
    position: mobile.position,
    phase: (f) =>
      phase(
        f * duration,
        [4.55, 'Leaving the bay'],
        [6.27, 'Opening the pull-out'],
        [7.23, 'Compressing the bag'],
        [8.93, 'Lifting the bag'],
        [10.76, 'Fitting a fresh liner'],
        [18.3, 'Crossing the mudroom'],
        [25.4, 'Taking the bag to the curb'],
        [30.46, 'Emptying into the cart'],
        [47.8, 'Returning to the kitchen'],
      ),
    camera(f) {
      const t = f * duration,
        { x, z } = p
      if (t < 3 || t > 45.5) return view(eye, target)
      if (t < 12) return view([5.29, 1.502, -4.966], [6.654, 0.624, -4.024])
      if (t < 12.81 || t > 44.75) return view([3.37, 1.55, -4.02], [x, 0.61, z])
      if (t < 18.25 || t > 39.5) return view([4.9, 1.879, z - 1.635], [x, 0.59, z])
      if (t < 21.2 || t > 35.8) return view([3.7, 1.53, z + 1.118], [x, 0.62, z])
      if (t < 24.37 || t > 32) return view([3.65, 1.59, z + 1.006], [x, 0.643, z])
      return view([3.814, 1.884, 10.413], [x, 0.664, 11.092])
    },
  }
}
