import { batch, box, cyl, group } from '../../model'
import type { Context, Unit, V } from '../../types'
import { createArm, statusLight } from '../hardware'
import { interval, phase, shift, track, view } from './motion'

/** Rear hatch at the street, sliding security panel, and a separate receiving
 * drawer. The two apertures never overlap. Local +Z points into the foyer. */
export function parcel(ctx: Context): Unit {
  const base = group(ctx.scene, 1.27, 0, 6.63, Math.PI)
  const frame = group(base)
  ctx.block(0.694, 6.34, 1.846, 6.92)
  const oak = 'oak',
    felt = 'fabric:#818471',
    black = '#3b3731'
  box(frame, 0, 0.031, 0, 1.094, 0.062, 0.516, black)
  box(frame, 0, 0.072, 0, 1.149, 0.034, 0.568, oak)
  box(frame, 0, 0.461, 0, 1.156, 0.044, 0.575, oak, 0.012)
  box(frame, 0, 0.518, 0.004, 1.128, 0.079, 0.541, felt, 0.039)
  box(frame, 0, 0.497, 0.003, 1.133, 0.009, 0.549, 'fabric:#666b59')
  for (const s of [-1, 1]) {
    box(frame, 0.554 * s, 0.266, 0, 0.037, 0.361, 0.568, oak)
    box(frame, 0.12 + 0.319 * s, 0.266, -0.27, s === 1 ? 0.207 : 0.673, 0.354, 0.02, black)
    box(frame, 0.056 + 0.353 * s, 0.103, 0.018, 0.014, 0.027, 0.479, 'steel')
    for (let i = 0; i < 4; i++) box(frame, 0.563 * s, 0.477, -0.16 + 0.1 * i, 0.014, 0.007, 0.011, 'brass')
  }
  box(frame, 0.462, 0.265, 0.267, 0.143, 0.352, 0.036, oak)
  box(frame, -0.448, 0.265, 0.267, 0.18, 0.352, 0.036, oak)
  box(frame, 0.104, 0.255, -0.257, 0.421, 0.293, 0.011, '#98846d')
  box(frame, 0.104, 0.246, -0.075, 0.424, 0.015, 0.022, '#bc9670')
  box(frame, 0.104, 0.13, -0.14, 0.432, 0.05, 0.21, '#a58d70')
  // The shoulder is bolted to a pedestal behind the left jamb.
  box(frame, -0.259, 0.171, -0.082, 0.076, 0.168, 0.079, '#c1bcb1', 0.015)
  cyl(frame, -0.259, 0.246, -0.082, 0.034, 0.042, 0.022, 'steel')
  box(frame, -0.259, 0.097, -0.082, 0.107, 0.019, 0.112, black)
  for (const s of [-1, 1]) {
    box(frame, 0.099 + s * 0.196, 0.103, 0.098, 0.022, 0.023, 0.341, 'steel')
    box(frame, 0.099 + s * 0.196, 0.097, 0.196, 0.028, 0.011, 0.164, black)
  }
  batch(frame)
  const light = statusLight(base, [-0.449, 0.385, 0.285], 0.084)
  const door = group(base, 0.017, 0.437, 0.271)
  box(door, 0, -0.174, 0, 0.74, 0.348, 0.029, oak)
  box(door, 0, -0.308, 0.019, 0.195, 0.019, 0.016, 'brass')
  batch(door)
  const tray = group(base, 0.099, 0.102, 0.135)
  box(tray, 0, 0.034, 0, 0.482, 0.033, 0.236, 'walnut')
  box(tray, 0, 0.048, 0, 0.466, 0.015, 0.216, 'fabric:#7c7565')
  for (const s of [-1, 1]) box(tray, s * 0.24, 0.061, 0, 0.012, 0.063, 0.24, 'walnut')
  box(tray, 0, 0.042, 0.112, 0.49, 0.053, 0.011, 'walnut')
  for (const s of [-1, 1]) {
    box(tray, s * 0.196, 0.014, -0.117, 0.016, 0.012, 0.412, 'steel')
    box(tray, s * 0.196, 0.006, -0.207, 0.022, 0.011, 0.129, black)
  }
  batch(tray)
  const pkg = group(base)
  box(pkg, 0, 0.049, 0, 0.288, 0.098, 0.181, '#b48d5d', 0.004)
  box(pkg, 0, 0.049, 0, 0.045, 0.1, 0.182, '#9f7648', 0.002)
  box(pkg, 0.076, 0.099, -0.007, 0.098, 0.002, 0.121, '#eee9da', 0.0005)
  for (let i = 0; i < 17; i++) {
    box(pkg, 0.046 + i * 0.0037, 0.1005, 0.025, i % 3 ? 0.0013 : 0.003, 0.0007, 0.028, '#41372b', 0)
  }
  for (let i = 0; i < 4; i++)
    box(pkg, 0.07, 0.1005, -0.047 + i * 0.009, 0.046 + i * 0.004, 0.0007, 0.002, '#595547', 0)
  batch(pkg)
  const arm = createArm(base, [-0.259, 0.266, -0.082], { tool: 'bare', reach: 0.551, width: 0.037 })
  cyl(arm.tip, 0, 0.003, 0, 0.021, 0.011, 0.006, 'black')
  const eye: V = [0.615, 1.24, 5.106],
    target: V = [1.26, 0.325, 6.554]
  const duration = 10.9
  function update(f: number) {
    const t = f * duration
    light.set(t > 0 && t < duration)
    door.rotation.x = -interval(t, 0.38, 1.63, 9.28, 10.58) * 1.535
    tray.position.z = 0.135 + 0.349 * interval(t, 5.08, 6.47, 7.86, 9.22)
    const from: V = [0.104, 0.156, -0.144],
      to: V = [0.104, 0.158, tray.position.z]
    const boxPos = track(
      t,
      [2.72, from],
      [3.31, shift(from, 0, 0.063)],
      [4.06, shift(to, 0, 0.063)],
      [4.76, to],
    )
    pkg.position.set(...boxPos)
    const tuck: V = [-0.237, 0.234, 0.077]
    const pickup = shift(boxPos, 0, 0.105)
    const tip = track(
      t,
      [1.42, tuck],
      [2.15, shift(pickup, 0, 0.046)],
      [2.54, pickup],
      [4.76, pickup],
      [5.07, shift(pickup, 0, 0.042)],
      [5.81, [-0.146, 0.317, 0.073]],
      [8.95, tuck],
    )
    arm.root.visible = tray.visible = pkg.visible = t > 0.29 && t < duration - 0.29
    arm.pose(tip, interval(t, 1.28, 1.86, 8.91, 9.43), [0, -1, 0], 0, [-0.41, -0.09, 1])
  }
  update(0)
  return {
    id: 'parcel',
    name: 'Parcel locker',
    room: 'entry',
    object: base,
    marker: [1.226, 0.401, 6.324],
    eye,
    target,
    duration,
    schedule: [731],
    update,
    text: 'A delivery goes through the street side of the bench. That hatch latches before an arm moves the box onto an inside tray. Oversize parcels still need a hand at the door.',
    phase: (f) =>
      phase(
        f * duration,
        [1.85, 'Securing the outside hatch'],
        [4.83, 'Transferring the parcel'],
        [7.86, 'Presenting the delivery'],
        [9.45, 'Sliding the tray home'],
      ),
    camera: (f) =>
      f > 0.12 && f < 0.89 ? view([1.19, 0.405, 5.534], [1.26, 0.26, 6.548]) : view(eye, target),
  }
}
