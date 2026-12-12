import type { Rect } from './rooms'
export type Point = [number, number]
export const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
export class Walk {
  constructor(public blocks: Rect[]) {}
  clear(x: number, z: number, r = 0.19) {
    if (x <= -7.9 || x >= 7.9 || z <= -6.9 || z >= 6.9) return false
    return !this.blocks.some(
      ([a, b, c, d]) => Math.max(a - x, 0, x - c) ** 2 + Math.max(b - z, 0, z - d) ** 2 < r * r,
    )
  }
  line(a: Point, b: Point, r = 0.19) {
    const n = Math.ceil(dist(a, b) / 0.06)
    for (let i = 0; i <= n; i++)
      if (!this.clear(a[0] + ((b[0] - a[0]) * i) / (n || 1), a[1] + ((b[1] - a[1]) * i) / (n || 1), r))
        return false
    return true
  }
  nearest(x: number, z: number): Point {
    if (this.clear(x, z)) return [x, z]
    for (let radius = 0.08; radius < 4; radius += 0.08)
      for (let i = 0; i < 32; i++) {
        const angle = (i * Math.PI) / 16,
          px = x + Math.sin(angle) * radius,
          pz = z + Math.cos(angle) * radius
        if (this.clear(px, pz)) return [px, pz]
      }
    return [0, 5.65]
  }
  route(from: Point, destination: Point): Point[] {
    const start = this.nearest(...from),
      end = this.nearest(...destination)
    if (this.line(start, end)) return [start, end]
    const queue = [start],
      prev = [-1],
      seen = new Set<number>()
    const key = ([x, z]: Point) => Math.round(10 * x) * 160 + Math.round(10 * z)
    seen.add(key(start))
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i]
      if (dist(p, end) < 0.3 && this.line(p, end)) {
        const raw: Point[] = [end]
        for (let j = i; j >= 0; j = prev[j]) raw.unshift(queue[j])
        const smooth: Point[] = [start]
        for (let k = 0; k < raw.length - 1;) {
          let j = raw.length - 1
          while (j > k + 1 && !this.line(raw[k], raw[j])) j--
          smooth.push(raw[j])
          k = j
        }
        return smooth
      }
      for (const [x, z] of [
        [0.1, 0],
        [-0.1, 0],
        [0, 0.1],
        [0, -0.1],
      ]) {
        const next: Point = [p[0] + x, p[1] + z]
        const id = key(next)
        if (seen.has(id)) continue
        seen.add(id)
        if (!this.clear(...next, 0.2)) continue
        prev.push(i)
        queue.push(next)
      }
    }
    return []
  }
}
