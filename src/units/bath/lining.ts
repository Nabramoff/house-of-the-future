import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
} from 'three'
import { box, batch, group } from '../../model'

// A shallow service wall accommodates the pocket without breaching the
// exterior wall. The vertical joints follow the glazed return walls.
export function lining(parent: Object3D) {
  const backing = group(parent)
  const mortar = '#777f77'
  for (const [x1, x2, y1, y2] of [
    [-0.86, 1.554, -1.308, -0.3],
    [-0.86, 1.554, 0.3, 1.4],
    [-0.86, -0.2, -0.3, 0.3],
    [0.2, 1.554, -0.3, 0.3],
  ])
    box(backing, (x1 + x2) / 2, (y1 + y2) / 2, 0.053, x2 - x1, y2 - y1, 0.104, mortar, 0)
  batch(backing)
  const vertices: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const palette = [0x93a397, 0x97a698, 0x92a092, 0x8b9e92].map((hex) => new Color(hex))
  for (let i = -9; i < 16; i++)
    for (let j = -5; j < 5; j++) {
      if (i >= -2 && i < 2 && j >= -1 && j < 1) continue
      const a = Math.max(-0.86, i * 0.1),
        b = Math.min(1.554, i * 0.1 + 0.1)
      const c = Math.max(-1.308, j * 0.3),
        d = Math.min(1.4, j * 0.3 + 0.3)
      const tint = palette[(i * 17 + j * j * 13 + i * j * 7 + 2048) % 4]
      const k = vertices.length / 3
      for (const [inset, z] of [
        [0.0007, 0.1052],
        [0.002, 0.109],
      ]) {
        for (const [x, y] of [
          [a + inset, c + inset],
          [b - inset, c + inset],
          [b - inset, d - inset],
          [a + inset, d - inset],
        ]) {
          const edge = Math.min(x + 0.86, 1.554 - x, y + 1.308, 1.4 - y)
          const seam = Math.hypot(Math.max(0, Math.abs(x) - 0.2), Math.max(0, Math.abs(y) - 0.3))
          const ao =
            (1 - 0.31 * Math.exp(-edge / 0.066) - 0.19 * Math.exp(-seam / 0.038)) * (z < 0.106 ? 0.73 : 1)
          vertices.push(x, y, z)
          colors.push(tint.r * ao, tint.g * ao, tint.b * ao)
        }
      }
      indices.push(k + 4, k + 5, k + 6, k + 4, k + 6, k + 7)
      for (let p = 0; p < 4; p++) {
        const v = k + p,
          w = k + ((p + 1) % 4)
        indices.push(v, w, w + 4, v, w + 4, v + 4)
      }
    }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  const faces = geo.toNonIndexed()
  faces.computeVertexNormals()
  const tiles = new Mesh(faces, new MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }))
  tiles.castShadow = tiles.receiveShadow = true
  parent.add(tiles)
}
