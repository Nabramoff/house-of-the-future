import type { V, View } from '../../types'

export const ease = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

export function mix(a: V, b: V, u: number): V {
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
}

export function direction([x, y, z]: V): V {
  const r = Math.hypot(x, y, z) || 1
  return [x / r, y / r, z / r]
}

export function offset(a: V, axis: V, d: number): V {
  return [a[0] + axis[0] * d, a[1] + axis[1] * d, a[2] + axis[2] * d]
}

export function interpolate(a: View, b: View, u: number): View {
  return { eye: mix(a.eye, b.eye, u), target: mix(a.target, b.target, u) }
}

type Key = [number, V]
export function keys(t: number, ...keys: Key[]): V {
  for (let i = 1; i < keys.length; ++i) {
    const [a, p] = keys[i - 1],
      [b, q] = keys[i]
    if (t <= b) return mix(p, q, ease(t, a, b))
  }
  return keys[keys.length - 1][1]
}

export function describe(t: number, phases: [number, string][]) {
  let phase = ''
  for (const [start, label] of phases) if (t >= start) phase = label
  return phase
}
