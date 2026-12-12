import * as T from 'three'
import { group, box, cyl, batch } from '../../model'
import type { Context, V } from '../../types'
import { createArm, statusLight } from '../hardware'
import { interval, rad, route, world, mix } from './motion'
import type { Stop } from './motion'

const graphite = '#302f2d',
  enamel = '#e6e3db',
  liner = '#615b52',
  aluminum = '#a9a79f'
type Kind = 'laundry' | 'tidy' | 'bins'
export const tips = (side: number): V => [side * 0.144, 0.38, 0.105]
export const rest = (side: number): V => [side * 0.158, 0.583, 0.155]

// Split folding front. The two leaves are equal lengths and connected along
// the midrail. A front guide keeps the lower edge parallel to the jambs.
export function cabinet(ctx: Context, home: Stop, kind: Kind) {
  const [, x, z, yaw] = home
  const tidy = kind === 'tidy',
    wash = kind === 'laundry',
    refuse = kind === 'bins'
  const w = tidy ? 0.744 : wash ? 0.76 : 0.82,
    d = tidy ? 0.64 : 0.68,
    h = tidy ? 0.784 : 0.9
  const finish = wash ? '#dbd5c7' : tidy ? 'walnut' : 'oak'
  const root = group(ctx.scene, x, 0, z, rad * yaw)
  const fixed = group(root),
    a = w / 2,
    b = d / 2
  const dx = refuse ? a : b,
    dz = refuse ? b : a
  ctx.block(x - dx, z - dz, x + dx, z + dz)
  box(fixed, 0, h / 2, -b + 0.018, w - 0.018, h - 0.016, 0.035, liner)
  for (const s of [-1, 1]) {
    box(fixed, s * (a - 0.029), h / 2, 0, 0.057, h - 0.012, d, finish, 0.009)
    box(fixed, s * (a - 0.029), 0.014, 0, 0.046, 0.027, d - 0.04, graphite)
    box(fixed, s * (a - 0.063), h / 2, b - 0.028, 0.01, h - 0.02, 0.018, graphite)
  }
  // Recessed contacts and rubber threshold.
  box(fixed, 0, 0.125, -b + 0.044, 0.37, 0.17, 0.055, graphite, 0.018)
  for (const x of [-0.086, 0.086]) box(fixed, x, 0.138, -b + 0.074, 0.035, 0.076, 0.009, 'brass')
  box(fixed, 0, 0.004, 0, w - 0.12, 0.008, d - 0.06, graphite)
  box(fixed, 0, h - 0.081, b - 0.042, w - 0.106, 0.086, 0.075, finish)
  const lid = group(root, 0, h - 0.021, -b + 0.029)
  box(lid, 0, 0, b - 0.029, w, 0.042, d + 0.007, tidy ? 'walnut' : 'stone', 0.011)
  if (tidy) {
    box(lid, 0, -0.019, b - 0.028, w - 0.05, 0.026, d - 0.028, graphite)
    for (const s of [-1, 1])
      cyl(lid, s * (a - 0.085), -0.014, 0, 0.014, 0.014, 0.068, 'steel', 14, 0, 0, Math.PI / 2)
  }
  batch(fixed)
  const light = statusLight(root, [0, h - 0.079, b + 0.001], 0.105)
  const length = (h - 0.139) * 0.5
  const upper = group(root, 0, h - 0.125, b - 0.011),
    lower = group(root, 0, h - 0.125 - length, b - 0.011)
  for (const leaf of [upper, lower]) {
    box(leaf, 0, -length / 2, 0, w - 0.122, length - 0.003, 0.026, finish, 0.004)
    if (tidy || wash) {
      const count = tidy ? 27 : 16
      for (let i = 0; i < count; ++i)
        box(
          leaf,
          (w - 0.156) * ((i + 0.5) / count - 0.5),
          -length / 2,
          0.013,
          ((w - 0.156) / count) * 0.68,
          length - 0.005,
          0.01,
          finish,
          0.004,
        )
    }
    if (leaf === lower) {
      box(leaf, 0, -length + 0.031, 0.018, w - 0.14, 0.018, 0.013, graphite, 0.004)
      box(leaf, 0, -length + 0.037, 0.026, 0.2, 0.012, 0.018, 'brass', 0.004)
    }
    batch(leaf)
  }
  return {
    root,
    set(t: number, end: number) {
      light.set(t > 0 && t < end)
      const up = interval(t, 0.25, 1.57, end - 1.57, end - 0.25)
      upper.rotation.x = -up * 1.49
      lower.rotation.x = -upper.rotation.x
      lower.position.set(
        0,
        h - 0.125 - length * Math.cos(upper.rotation.x),
        b - 0.011 - length * Math.sin(upper.rotation.x),
      )
      if (tidy) lid.rotation.x = -interval(t, 0.22, 1.33, end - 1.33, end - 0.22) * 1.22
    },
  }
}

// The same drive, front tool rail and sliding column appear beneath all three
// appliances. Coordinates passed to the arms stay local to the moving base.
export function platform(ctx: Context, stops: Stop[], kind: Kind) {
  const enclosing = cabinet(ctx, stops[0], kind),
    root = group(ctx.scene)
  const furniture = group(root),
    mast = group(root),
    shoulders = group(root)
  const wheels: T.Group[] = []
  for (const s of [-1, 1])
    for (const v of [-1, 1]) {
      const w = group(root, s * 0.145, 0.059, v * 0.149)
      cyl(w, 0, 0, 0, 0.059, 0.059, 0.052, 'black', 20, 0, 0, Math.PI / 2)
      cyl(w, s * 0.027, 0, 0, 0.04, 0.04, 0.008, aluminum, 20, 0, 0, Math.PI / 2)
      cyl(w, s * 0.034, 0, 0, 0.023, 0.023, 0.009, graphite, 20, 0, 0, Math.PI / 2)
      box(w, s * 0.04, 0.021, 0, 0.005, 0.015, 0.005, enamel)
      wheels.push(w)
    }
  cyl(furniture, 0, 0.095, 0, 0.233, 0.224, 0.071, graphite, 32)
  cyl(furniture, 0, 0.139, 0, 0.238, 0.238, 0.013, 'steel', 32)
  cyl(furniture, 0, 0.206, 0, 0.23, 0.234, 0.128, enamel, 32)
  cyl(furniture, 0, 0.273, 0, 0.218, 0.23, 0.012, 'steel', 32)
  cyl(furniture, 0, 0.279, 0, 0.212, 0.212, 0.007, graphite, 32)
  for (const s of [-1, 1]) {
    box(furniture, s * 0.228, 0.211, 0, 0.019, 0.055, 0.112, graphite, 0.009)
    for (let i = -3; i <= 3; i++) box(furniture, s * 0.238, 0.211, i * 0.014, 0.004, 0.044, 0.004, aluminum)
  }
  box(furniture, 0, 0.368, -0.061, 0.158, 0.224, 0.166, enamel, 0.039)
  box(furniture, 0, 0.478, -0.061, 0.155, 0.022, 0.158, graphite, 0.011)
  box(mast, 0, 0.5, -0.061, 0.122, 1, 0.136, 'steel', 0.022)
  box(shoulders, 0, -0.043, -0.061, 0.151, 0.054, 0.15, graphite, 0.014)
  box(shoulders, 0, 0, -0.061, 0.291, 0.093, 0.116, enamel, 0.032)
  for (const s of [-1, 1])
    cyl(shoulders, s * 0.123, 0, -0.061, 0.052, 0.052, 0.016, 'steel', 24, 0, 0, Math.PI / 2)
  // Low ledge slides forward only after the unit has cleared its door.
  const tray = group(root)
  for (const s of [-1, 1]) {
    box(furniture, s * 0.052, 0.348, 0.081, 0.037, 0.052, 0.181, graphite, 0.009)
    box(tray, s * 0.052, 0.348, -0.115, 0.026, 0.031, 0.279, 'steel', 0.007)
  }
  box(tray, 0, 0.356, 0, 0.181, 0.046, 0.081, graphite, 0.009)
  box(tray, 0, 0.395, 0, 0.447, 0.035, 0.238, enamel, 0.014)
  box(tray, 0, 0.413, 0, 0.426, 0.011, 0.214, liner, 0.005)
  for (const s of [-1, 1]) box(tray, s * 0.217, 0.418, 0, 0.012, 0.038, 0.233, enamel, 0.005)
  batch(tray)
  batch(furniture)
  batch(shoulders)
  const front = statusLight(shoulders, [0, 0.005, -0.002], 0.144)
  const rear = statusLight(shoulders, [0, 0.005, -0.12], 0.144)
  rear.root.rotation.y = Math.PI
  const shadow = group(root)
  const shade = new T.MeshBasicMaterial({
    color: '#241914',
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
  for (let i = 0; i < 4; i++) cyl(shadow, 0, 0.009, 0, 0.175 + i * 0.028, 0.175 + i * 0.028, 0.001, shade, 24)

  // One shared arm on each side of the mast. To unfold, the elbow sweeps
  // sideways rather than changing solution through the middle of the column.
  const arms = [-1, 1].map((s) =>
    createArm(shoulders, [s * 0.145, 0, -0.061], {
      reach: 0.96,
      width: 0.048,
      tool: kind === 'laundry' ? 'paddle' : 'gripper',
    }),
  )
  let pose = route(0, stops)
  const duration = stops.at(-1)![0]
  const marker = world(pose, [0, kind === 'tidy' ? 0.7 : 0.82, 0.351])
  function advance(t: number) {
    enclosing.set(t, duration)
    pose = route(t, stops)
    root.visible = t > 0.22 && t < duration - 0.22
    root.position.set(pose.x, 0, pose.z)
    root.rotation.y = pose.yaw
    wheels.forEach((w) => (w.rotation.x = pose.distance / 0.059))
    mast.position.y = 0.455
    mast.scale.y = pose.shoulder - 0.46
    shoulders.position.y = pose.shoulder
    front.set(t > 0 && t < duration)
    rear.set(t > 0 && t < duration)
    const deployed =
      kind === 'bins'
        ? interval(t, 7.92, 8.4, 29, 30)
        : interval(t, 2.36, 3.22, duration - 3.22, duration - 2.36)
    tray.position.z = 0.115 + 0.192 * deployed
    tray.scale.set(0.53 + 0.47 * deployed, 0.88 + 0.12 * deployed, 0.4 + 0.6 * deployed)
    tray.visible = deployed > 0.02
    return pose
  }
  function hand(side: number, t: number, tip: V, grip = 0, direction: V = [0, -1, 0], open = 1) {
    const arm = arms[side === -1 ? 0 : 1]
    const active = interval(t, 2.2, 3.61, duration - 3.61, duration - 2.2)
    const [x, y, z] = mix(tips(side), tip, active)
    const bend = active * open
    arm.pose([x, y - pose.shoulder, z], active, direction, grip, [
      side * (0.08 + 0.85 * Math.sin(bend * Math.PI * 0.926)),
      -1 + 2 * bend,
      -0.03 - 0.18 * bend,
    ])
  }
  const position = (): V => (root.visible ? world(pose, [0, pose.shoulder + 0.155, 0]) : marker)
  root.visible = false
  return { advance, hand, position, marker, root, object: enclosing.root, duration }
}
