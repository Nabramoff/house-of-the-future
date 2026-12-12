// All fixtures use metres. Local +Z points out through the appliance door.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { batch, box, cyl, ball, group, mat, lathe, path } from '../../model'
import type { M } from '../../types'

export type Parent = T.Object3D
export const half = Math.PI / 2
export const graphite = '#282a28',
  gasket = '#141716',
  enamel = '#e5e4df',
  milk = '#f5f2e9',
  clay = '#ab6440'
export const wood = 'oak',
  green = '#516451',
  warm = '#ccc3b1',
  sage = '#839074'
export function ring(p: Parent, x: number, y: number, z: number, r: number, t: number, m: M, n = 40) {
  const mesh = new T.Mesh(new T.TorusGeometry(r, t, 7, n), typeof m === 'string' ? mat(m) : m)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  p.add(mesh)
  return mesh
}
export function knob(p: Parent, x: number, y: number, z: number, r = 0.03) {
  cyl(p, x, y, z, r * 1.09, r * 1.09, 0.008, graphite, 28, 0, half)
  cyl(p, x, y, z + 0.014, r * 0.94, r, 0.024, 'steel', 28, 0, half)
  box(p, x, y + r * 0.66, z + 0.027, 0.002, r * 0.32, 0.002, gasket, 0.0005)
}
export function pull(
  p: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  m: M = 'steel',
  vertical = false,
) {
  const base = group(p, x, y, z)
  if (vertical) base.rotation.z = half
  for (const sign of [-1, 1]) cyl(base, sign * (w / 2 - 0.018), 0, 0.018, 0.008, 0.008, 0.036, m, 12, 0, half)
  box(base, 0, 0, 0.038, w, 0.021, 0.021, m, 0.007)
  return base
}
export function spout(p: Parent, x: number, y: number, z: number, h = 0.36, d = 0.19) {
  cyl(p, x, y + 0.053, z, 0.019, 0.021, 0.106, 'steel')
  cyl(p, x, y + 0.006, z, 0.029, 0.03, 0.012, 'steel')
  path(
    p,
    [
      [x, y + 0.09, z],
      [x, y + h - 0.085, z],
      [x, y + h - 0.024, z + 0.024],
      [x, y + h, z + d / 2],
      [x, y + h - 0.024, z + d - 0.024],
      [x, y + h - 0.085, z + d],
    ],
    0.012,
    'steel',
  )
  cyl(p, x, y + h - 0.098, z + d, 0.017, 0.017, 0.055, 'steel')
  cyl(p, x, y + h - 0.125, z + d, 0.014, 0.013, 0.006, graphite)
  cyl(p, x + 0.024, y + 0.055, z, 0.018, 0.018, 0.03, 'steel', 20, 0, 0, half)
  box(p, x + 0.035, y + 0.089, z, 0.007, 0.082, 0.012, 'steel', 0.003)
}
export function bottle(
  p: Parent,
  x: number,
  y: number,
  z: number,
  m: M,
  h = 0.24,
  r = 0.037,
  cap: M = graphite,
) {
  lathe(
    p,
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.92, 0],
      [r, 0.005],
      [r, h * 0.62],
      [0.96 * r, h * 0.66],
      [r * 0.44, h * 0.75],
      [r * 0.4, h * 0.89],
      [0.47 * r, h * 0.91],
      [0, h * 0.92],
    ],
    m,
    16,
  )
  cyl(p, x, y + h * 0.95, z, r * 0.45, r * 0.45, h * 0.1, cap, 16)
  cyl(p, x, y + h * 0.38, z, r + 0.0007, r + 0.0007, h * 0.29, milk, 16)
  cyl(p, x, y + h * 0.43, z, r + 0.0012, r + 0.0012, h * 0.034, warm, 16)
}
export function planter(p: Parent, x: number, y: number, z: number, s = 1, shade: M = clay) {
  const b = group(p, x, y, z)
  b.scale.setScalar(s)
  lathe(
    b,
    0,
    0,
    0,
    [
      [0, 0],
      [0.066, 0],
      [0.095, 0.135],
      [0.099, 0.137],
      [0.099, 0.151],
      [0.092, 0.153],
      [0.087, 0.148],
      [0.084, 0.12],
      [0, 0.1],
    ],
    shade,
    24,
  )
  cyl(b, 0, 0.137, 0, 0.087, 0.084, 0.011, '#4d372b')
  for (let i = 0; i < 13; ++i) {
    const a = i * 2.4,
      h = 0.14 + ((i * 3) % 7) * 0.026
    const v = group(b, 0, 0.13, 0, a)
    v.rotation.x = 0.23 + (i % 3) * 0.33
    cyl(v, 0, h * 0.5, 0, 0.0015, 0.0028, h, green, 6)
    for (let j = 0; j < 3; j++) {
      const k = (i + j) % 2 ? 1 : -1
      const leaf = ball(
        v,
        k * 0.021,
        h - j * 0.049,
        0.015,
        0.025,
        0.05,
        0.006,
        [sage, green, '#5a7034', '#8f9b53'][i % 4],
        7,
      )
      leaf.rotation.set(0.64, 0, -k * 0.69)
    }
  }
}
export function ease(t: number, a: number, b: number) {
  const q = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return q * q * (3 - 2 * q)
}
export function hold(t: number, a: number, b: number, c: number, d: number) {
  return ease(t, a, b) * (1 - ease(t, c, d))
}

// Recessed centre panels cast a narrow reveal at the rails.
export function shaker(p: Parent, x: number, y: number, z: number, w: number, h: number, d = 0.03) {
  const c = '#ece7d9',
    step = 0.039
  box(p, x, y, z, w, h, d, c, 0.003)
  for (const s of [-1, 1]) {
    box(p, x + (s * (w - step)) / 2, y, z + d / 2 + 0.004, step, h, 0.011, c, 0.002)
    box(p, x, y + (s * (h - step)) / 2, z + d / 2 + 0.004, w - 2 * step, step, 0.011, c, 0.002)
    box(p, x + (s * (w - step * 2)) / 2, y, z + d / 2 + 0.002, 0.004, h - 0.075, 0.004, '#d0c5b4', 0.001)
    box(p, x, y + (s * (h - step * 2)) / 2, z + d / 2 + 0.002, w - 0.075, 0.004, 0.004, '#d0c5b4', 0.001)
  }
}
export function anemones(p: Parent, x: number, y: number, z: number, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  lathe(
    g,
    0,
    0,
    0,
    [
      [0, 0],
      [0.062, 0],
      [0.093, 0.017],
      [0.116, 0.065],
      [0.109, 0.151],
      [0.092, 0.185],
      [0.053, 0.211],
      [0.041, 0.241],
      [0.041, 0.261],
      [0.035, 0.261],
      [0.032, 0.217],
    ],
    milk,
  )
  for (let i = 0; i < 7; i++) {
    const a = 2.4 * i,
      h = 0.22 + ((i * 4) % 7) * 0.035
    const branch = group(g, 0, 0.201, 0, a)
    branch.rotation.x = 0.132 + (i % 4) * 0.151
    cyl(branch, 0, h * 0.5, 0, 0.0025, 0.0027, h, green, 6)
    for (let j = 0; j < 2; j++) {
      const k = (i + j) % 2 ? 1 : -1
      ball(branch, k * 0.029, h - 0.09 - j * 0.068, 0, 0.021, 0.07, 0.007, j ? sage : green, 7).rotation.set(
        0.31,
        0,
        -k * 0.58,
      )
    }
    const head = group(branch, 0, h, 0)
    head.rotation.x = 0.75
    for (let j = 0; j < 6; j++) {
      const blossom = group(head, 0, 0, 0, (j * Math.PI) / 3)
      ball(blossom, 0.021, 0, 0, 0.027, 0.009, 0.019, i % 3 ? '#be6054' : '#d48372', 7).rotation.z = 0.35
    }
    ball(head, 0, 0.006, 0, 0.014, 0.012, 0.014, '#80542f', 8)
  }
}

// A single shared falloff texture for tight contact shadows on shelves and floors.
const atlas = new Uint8Array(64 * 64 * 4)
for (let i = 0; i < 64 * 64; i++) {
  const x = ((i % 64) - 31.5) / 31.5,
    y = (Math.floor(i / 64) - 31.5) / 31.5
  atlas.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - x * x - y * y) ** 1.8)], i * 4)
}
const shadeMap = new T.DataTexture(atlas, 64, 64)
shadeMap.magFilter = T.LinearFilter
shadeMap.needsUpdate = true
const shade = new T.MeshBasicMaterial({
  map: shadeMap,
  color: '#1c150e',
  transparent: true,
  opacity: 0.43,
  depthWrite: false,
})
export function contact(p: Parent, x: number, y: number, z: number, w: number, d: number) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), shade)
  m.rotation.x = -half
  m.position.set(x, y + 0.0015, z)
  p.add(m)
  return m
}

export function runner(p: Parent, x: number, z: number, rotation: number) {
  if (typeof document === 'undefined') return
  const e = document.createElement('canvas')
  e.width = 512
  e.height = 1152
  const g = e.getContext('2d')!
  const cream = '#d8bc9b',
    rust = '#864837',
    umber = '#664738',
    ash = '#666860',
    pink = '#c38568'
  for (const [i, c] of [
    [0, cream],
    [8, umber],
    [11, rust],
    [21, cream],
    [26, ash],
    [56, cream],
    [63, rust],
    [69, pink],
    [78, umber],
    [83, rust],
  ] as const) {
    g.fillStyle = c
    g.fillRect(i, i, 512 - 2 * i, 1152 - 2 * i)
  }
  function diamond(x: number, y: number, r: number, c: string) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(x, y - r)
    g.lineTo(x + r, y)
    g.lineTo(x, y + r)
    g.lineTo(x - r, y)
    g.closePath()
    g.fill()
  }
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i < 3; i++) {
      if ((i + j) % 2) continue
      const x = 115 + i * 141,
        y = 117 + j * 153
      for (const r of [25, 18, 9]) diamond(x, y, r, r === 18 ? ash : cream)
    }
  for (const y of [256, 576, 896]) {
    for (const [r, c] of [
      [149, cream],
      [142, ash],
      [128, umber],
      [92, pink],
      [74, cream],
      [58, ash],
      [43, cream],
      [26, umber],
      [16, pink],
    ] as const)
      diamond(256, y, r, c)
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25
      diamond(256 + 97 * Math.cos(a), y + 97 * Math.sin(a), 12, cream)
      diamond(256 + 97 * Math.cos(a), y + 97 * Math.sin(a), 6, umber)
    }
  }
  for (let i = 0; i < 27; i++)
    for (const x0 of [42, 470]) {
      diamond(x0, 56 + 40 * i, 13, cream)
      diamond(x0, 56 + 40 * i, 7, rust)
    }
  for (let i = 0; i < 10; i++)
    for (const y0 of [42, 1110]) {
      diamond(76 + i * 40, y0, 13, cream)
      diamond(76 + i * 40, y0, 7, rust)
    }
  const pixels = g.getImageData(0, 0, 512, 1152)
  let seed = 23
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647
    const n = (seed / 2147483647 - 0.39) * 54
    for (let j = 0; j < 3; j++) pixels.data[i + j] += n
  }
  g.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(e)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const wool = mat('fabric').clone()
  wool.map = map
  const item = group(p, x, 0.013, z, rotation)
  box(item, 0, 0, 0, 0.87, 0.012, 1.96, wool, 0)
  for (const s of [-1, 1])
    for (let i = 0; i < 32; i++)
      box(item, -0.415 + 0.0268 * i, -0.001, s * 0.989, 0.016, 0.004, 0.035, 'fabric:#dfc5a3', 0)
}

// Combine painted parts that differ only in pigment. Keep textured surfaces,
// metal, touch targets and the moving joints in their own draw groups.
const finish = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.64, side: T.DoubleSide })
export function compact(root: Parent) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const colors: T.Mesh[] = [],
    shadows: T.Mesh[] = []
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    const m = node.material
    if (m === shade) shadows.push(node)
    if (
      m instanceof T.MeshStandardMaterial &&
      !m.map &&
      !m.transparent &&
      !m.vertexColors &&
      m.name.startsWith('#')
    )
      colors.push(node)
  })
  for (const parts of [colors, shadows]) {
    if (parts.length < 2) continue
    const merged = mergeGeometries(
      parts.map((node) => {
        const g = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone()
        g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, node.matrixWorld))
        if (parts === colors) {
          const a = new Float32Array(g.attributes.position.count * 3),
            c = (node.material as T.MeshStandardMaterial).color
          for (let i = 0; i < a.length; i += 3) {
            a[i] = c.r
            a[i + 1] = c.g
            a[i + 2] = c.b
          }
          g.setAttribute('color', new T.BufferAttribute(a, 3))
        }
        return g
      }),
    )
    if (!merged) continue
    parts.forEach((node) => node.removeFromParent())
    const mesh = new T.Mesh(merged, parts === colors ? finish : shade)
    mesh.castShadow = mesh.receiveShadow = parts === colors
    root.add(mesh)
  }
  batch(root)
}
