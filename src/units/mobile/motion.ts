import type { V, View } from '../../types'

export const rad = Math.PI / 180
export const ramp = (t: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const interval = (t: number, a: number, b: number, c: number, d: number) =>
  ramp(t, a, b) - ramp(t, c, d)
export function mix(a: V, b: V, u: number): V {
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
}
export const shift = ([x, y, z]: V, dx = 0, dy = 0, dz = 0): V => [x + dx, y + dy, z + dz]
export type Key = [seconds: number, point: V]
export function track(t: number, ...frames: Key[]): V {
  for (let i = 1; i < frames.length; i++) {
    const [b, v] = frames[i]
    if (t <= b) {
      const [a, u] = frames[i - 1]
      return mix(u, v, ramp(t, a, b))
    }
  }
  return frames[frames.length - 1][1]
}

// Paths deliberately stop at doorways and before lowering the arm. Heading is
// independent of the travel vector, like a platform with powered swivel wheels.
export type Stop = [time: number, x: number, z: number, heading: number, shoulder: number]
export function route(t: number, stops: Stop[]) {
  let distance = 0
  for (let i = 1; i < stops.length; ++i) {
    const [t0, x, z, h, y] = stops[i - 1],
      [t1, X, Z, H, Y] = stops[i]
    const f = ramp(t, t0, t1)
    distance += f * Math.hypot(X - x, Z - z)
    if (t <= t1 || i === stops.length - 1) {
      const a = (h + f * (((H - h + 540) % 360) - 180)) * rad
      return { x: x + f * (X - x), z: z + f * (Z - z), yaw: a, shoulder: y + f * (Y - y), distance }
    }
  }
  throw new Error('A drive path requires at least two stops')
}
export type Pose = ReturnType<typeof route>
export function world(p: Pose, [x, y, z]: V): V {
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw)
  return [p.x + x * c + z * s, y, p.z - x * s + z * c]
}
export function local(p: Pose, [x, y, z]: V): V {
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw)
  return [(x - p.x) * c - (z - p.z) * s, y, (x - p.x) * s + (z - p.z) * c]
}
export function phase(t: number, ...phases: [number, string][]) {
  return phases.find(([end]) => t < end)?.[1] ?? 'Closing the cabinet'
}
export function view(eye: V, target: V): View {
  return { eye, target }
}

// One pick or place operation. Coordinates refer to the object's base. The
// gripper and the object share the same path only after contact is made.
export function transfer(t: number, start: number, end: number, a: V, b: V, via: number, offset: V, home: V) {
  const u = (t - start) / (end - start),
    A: V = [a[0], via, a[2]],
    B: V = [b[0], via, b[2]]
  const point = track(u, [0.21, a], [0.418, A], [0.641, B], [0.81, b])
  const contact = shift(point, ...offset)
  const hand = track(
    u,
    [0, home],
    [0.105, shift(contact, 0, 0.09)],
    [0.18, contact],
    [0.83, contact],
    [0.9, shift(contact, 0, 0.09)],
    [1, home],
  )
  return { point, hand, grip: interval(u, 0.175, 0.215, 0.805, 0.845) }
}
