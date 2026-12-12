import { MeshStandardMaterial, Mesh, RingGeometry, MeshBasicMaterial, DoubleSide } from 'three'
import { box, cyl, group, rod, batch, ball } from '../../model'
import type { Unit, Context, V, View } from '../../types'
import { createArm, statusLight } from '../hardware'
import { fixture, handlePivot } from './fixture'
import { ease, mix, keys, direction, offset, interpolate, describe } from './motion'

const lidFinish = new MeshStandardMaterial({ color: 0xf6f5ef, roughness: 0.33 })
const metal = new MeshStandardMaterial({ color: 0xb8b9b6, metalness: 0.75, roughness: 0.27 })
const dark = '#4e5150'
const duration = 36
const width = 0.046,
  reach = 0.831,
  accessory = 0.132
const flange = 0.98 * width
const parked: V = [-0.195, 0.801, 0.066]

export function tank(ctx: Context, ensuite: boolean): Unit {
  const { frame, world, cover, lever, surface } = ensuite
    ? fixture(ctx, -7.89, -5.12, Math.PI / 2)
    : fixture(ctx, -6.14, -0.505, 0)
  frame.name = 'Tank lid'
  cover.name = 'Seat lid'
  const tray = group(frame)
  box(tray, 0, 0.762, 0.115, 0.464, 0.015, 0.21, lidFinish, 0.007)
  box(tray, 0, 0.771, 0.115, 0.45, 0.007, 0.198, dark, 0.003)
  box(tray, 0, 0.799, 0.214, 0.462, 0.08, 0.012, lidFinish, 0.006)
  box(tray, 0, 0.799, 0.017, 0.462, 0.08, 0.012, lidFinish, 0.006)
  for (const sign of [-1, 1]) {
    box(tray, sign * 0.226, 0.799, 0.115, 0.012, 0.08, 0.204, lidFinish, 0.006)
    cyl(tray, sign * 0.209, 0.776, 0.168, 0.006, 0.006, 0.005, metal, 12)
  }
  box(tray, 0, 0.777, 0.067, 0.421, 0.007, 0.035, metal, 0.003)
  box(tray, 0, 0.781, 0.067, 0.416, 0.003, 0.015, dark, 0.001)
  rod(tray, [-0.174, 0.838, 0.022], [0.174, 0.838, 0.022], 0.006, metal)
  batch(tray)
  const strip = statusLight(frame, [0.164, 0.812, 0.22], 0.09)
  const lid = group(frame, 0, 0.839, 0.017)
  lid.name = 'Tank hatch'
  box(lid, 0, 0.012, 0.097, 0.469, 0.025, 0.216, lidFinish, 0.012)
  box(lid, 0, -0.001, 0.097, 0.452, 0.004, 0.196, '#8b8b85', 0.002)
  box(lid, 0, -0.003, 0.099, 0.436, 0.004, 0.184, '#d5d4cc', 0.002)
  for (const side of [-1, 1]) {
    box(lid, side * 0.135, -0.003, 0.009, 0.034, 0.014, 0.02, metal, 0.006)
  }
  batch(lid)

  // A lifting carriage brings the shoulder above the conventional seat hinge.
  const lift = group(frame)
  lift.name = 'Shoulder rail'
  const slide = box(frame, 0, 0, 0, 0.063, 0.012, 0.042, metal, 0.005)
  const mast = cyl(frame, 0, 0, 0, 0.014, 0.018, 1, metal)
  const track = box(frame, 0, 0, 0, 0.029, 0.016, 1, metal, 0.005)
  const arm = createArm(lift, [0, 0, 0], { width, reach, tool: 'bare' })
  const tool = group(arm.tip)
  tool.name = 'Brush and retracting pad'
  cyl(tool, 0, 0.015, 0, 0.013, 0.016, 0.029, dark)
  cyl(tool, 0, 0.052, 0, 0.007, 0.008, 0.069, metal)
  cyl(tool, 0, 0.081, 0, 0.014, 0.008, 0.026, '#cdcac2')
  cyl(tool, 0, 0.092, 0, 0.015, 0.015, 0.009, dark)
  batch(tool)

  const brush = group(tool, 0, 0.093, 0)
  cyl(brush, 0, 0.014, 0, 0.009, 0.01, 0.029, '#c2c4bc')
  for (let i = 0; i < 32; i++) {
    const theta = (2 * Math.PI * i) / 32,
      c = Math.cos(theta),
      s = Math.sin(theta)
    for (const row of [0, 1, 2, 3, 4, 5]) {
      const r = (row === 5 ? 0.016 : 0.021) - 0.0015 * Math.sin(i * 13 + row * 5)
      rod(
        brush,
        [0.008 * c, 0.005 + row * 0.0046, 0.008 * s],
        [c * r, 0.007 + row * 0.0053, s * r],
        0.0017,
        (i + row) % 3 === 0 ? '#88938d' : '#b9c1b7',
        5,
      )
    }
    rod(brush, [0.006 * c, 0.027, 0.006 * s], [0.008 * c, 0.038, 0.008 * s], 0.0025, '#9da99c', 5)
  }
  batch(brush)
  const button = group(tool, 0, 0.092, 0)
  cyl(button, 0, 0.016, 0, 0.007, 0.011, 0.032, '#afada5')
  cyl(button, 0, 0.034, 0, 0.011, 0.011, 0.009, dark)
  ball(button, 0, 0.038, 0, 0.01, 0.002, 0.01, dark)
  batch(button)
  const pad = group(tool, 0, 0.092, 0)
  cyl(pad, 0, 0.013, 0, 0.027, 0.014, 0.025, '#b7b5ae')
  cyl(pad, 0, 0.027, 0, 0.031, 0.028, 0.008, dark)
  cyl(pad, 0, 0.035, 0, 0.03, 0.032, 0.01, 'fabric:#e9e5d7')
  batch(pad)
  // Water is visible only between the nozzle and the floor during the spray pass.
  const spray = group(tool, 0, accessory, 0)
  const drops: Mesh[] = []
  const clear = new MeshStandardMaterial({
    color: 0xd4e1e0,
    roughness: 0.12,
    transparent: true,
    opacity: 0.72,
  })
  for (let i = 0; i < 18; i++) drops.push(ball(spray, 0, 0, 0, 0.0018, 0.0048, 0.0018, clear, 8))
  const rings = [0, 1, 2].map(() => {
    const ring = new Mesh(
      new RingGeometry(0.93, 1, 48),
      new MeshBasicMaterial({
        color: 0xdfeee9,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
        side: DoubleSide,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    frame.add(ring)
    return ring
  })

  function update(progress: number) {
    const t = duration * progress
    const gate = (a: number, b: number, c: number, d: number) => ease(t, a, b) - ease(t, c, d)
    const hatch = gate(0.38, 1.96, 34.03, 35.62)
    const raised = gate(1.7, 2.75, 33.07, 34.07)
    const shutter = gate(2.9, 3.74, 32.15, 32.95)
    const extended = gate(4.07, 6.68, 29.69, 31.92)
    const deployed = gate(5.35, 7.65, 29.26, 30.78)
    const seat = gate(6.43, 7.95, 28.16, 29.76)
    strip.set(progress > 0 && progress < 1)
    lid.rotation.x = -1.496 * hatch
    cover.rotation.x = -1.604 * seat
    lever.rotation.x = 0.33 * gate(26.32, 26.99, 27.2, 27.88)
    const act = gate(25.1, 26.32, 27.21, 28.51)
    const floorAngle = Math.PI * ease(t, 19.43, 22.37)
    const base: V = [
      parked[0] * (1 - extended),
      parked[1] + 0.135 * raised - 0.052 * deployed,
      parked[2] + 0.247 * deployed + 0.233 * Math.sin(floorAngle),
    ]
    slide.position.set(base[0], 0.785, parked[2])
    mast.position.set(base[0], (0.779 + base[1]) / 2, parked[2])
    mast.scale.y = base[1] - 0.779
    track.position.set(base[0], base[1], (parked[2] + base[2]) * 0.5)
    track.scale.z = 0.017 + base[2] - parked[2]
    lift.position.fromArray(base)
    lift.visible = track.visible = slide.visible = mast.visible = hatch > 0

    // The parked wrist and shoulder sit in two parallel channels. The elbow
    // first pivots into the room before the short rail moves over the seat.
    const stowedAxis = direction([1, 0, 0.236])
    const stowed = offset([parked[0], base[1], 0.149], stowedAxis, flange + accessory)
    const down: V = [0, -1, 0]
    let axis = direction(mix(stowedAxis, down, gate(4.06, 5.83, 30.92, 31.9)))
    let pole: V = [1, 0.27 * extended, 0.31 * deployed]
    let contact = keys(
      t,
      [4.07, stowed],
      [5.55, [-0.12, 0.773, 0.466]],
      [6.47, [0.178, 0.765, 0.565]],
      [8.25, [0, 0.557, 0.476]],
      [9.28, [0, 0.252, 0.452]],
      [12.29, [0, 0.252, 0.452]],
      [12.93, [0, 0.561, 0.476]],
      [13.83, [0.151, 0.424, 0.473]],
      [16.86, [0.151, 0.424, 0.473]],
      [17.71, [0.282, 0.508, 0.423]],
      [18.82, [0.209, 0.093, 0.423]],
      [19.43, [0.209, 0.0015, 0.423]],
      [22.37, [-0.209, 0.0015, 0.423]],
      [23.15, [-0.281, 0.521, 0.438]],
      [23.98, [0, 0.53, 0.482]],
      [24.61, [0, 0.235, 0.45]],
      [24.91, [0, 0.235, 0.45]],
      [25.41, [0.172, 0.519, 0.441]],
      [26.32, [0.24, 0.691, 0.226]],
      [27.2, [0.24, 0.691, 0.226]],
      [28.13, [0.221, 0.796, 0.477]],
      [29.72, [0.16, 0.761, 0.54]],
      [30.88, [-0.119, 0.773, 0.467]],
      [31.92, stowed],
    )
    const wipe = gate(12.31, 13.01, 23.29, 23.95)
    pad.scale.set(0.3 + 0.7 * wipe, Math.max(0.001, wipe), 0.3 + 0.7 * wipe)
    const press = gate(25.21, 25.72, 28.12, 28.63)
    button.visible = press > 0.002
    button.scale.y = Math.max(0.001, press)
    brush.scale.y = Math.max(0.001, 1 - wipe - press)
    pad.visible = wipe > 0.002
    brush.visible = wipe + press < 0.999
    if (t >= 9.28 && t <= 12.29) {
      const q = ease(t, 9.28, 12.29)
      const angle = q * Math.PI * 4
      const pressure = Math.sin(Math.PI * q)
      contact = [
        0.089 * Math.cos(angle) * pressure,
        0.252 + 0.06 * pressure,
        0.452 + 0.113 * Math.sin(angle) * pressure,
      ]
    }
    if (t >= 13.83 && t <= 16.86) {
      const angle = ease(t, 13.83, 16.86) * Math.PI * 2
      contact = [0.151 * Math.cos(angle), 0.424, 0.473 + 0.169 * Math.sin(angle)]
    }
    if (t >= 19.43 && t <= 22.37) {
      contact = [0.209 * Math.cos(floorAngle), 0.0015, 0.423 + 0.234 * Math.sin(floorAngle)]
    }
    const floorPass = gate(16.86, 18.61, 23.2, 24.57)
    pole = mix(pole, [Math.cos(floorAngle), 0.21, Math.sin(floorAngle)], floorPass)
    pole[1] += 0.89 * gate(25, 26.21, 28.61, 29.78)
    // Return the elbow above the bowl instead of crossing through the seat.
    if (t >= 23.2 && t <= 24.57) pole[2] += 0.9 * Math.sin(Math.PI * ease(t, 23.2, 24.57))
    spray.visible = t > 18.42 && t < 19.27
    if (spray.visible)
      drops.forEach((drop, i) => {
        const p = (t * 4 + i / 18) % 1
        drop.position.set(Math.sin(i * 5.42) * p * 0.052, p * contact[1], Math.cos(i * 5.42) * p * 0.052)
      })
    if (act > 0) {
      axis = direction(mix(axis, [-0.31, -0.95, 0], act))
      // The normal chrome lever pivots as the pad bears on the end.
      const leverAngle = lever.rotation.x
      if (t >= 26.32 && t <= 27.2)
        contact = [
          handlePivot[0],
          handlePivot[1] + 0.008 - 0.09 * Math.sin(leverAngle),
          handlePivot[2] + 0.09 * Math.cos(leverAngle),
        ]
      if (t > 27.2 && t < 27.88) {
        const u = 1 - ease(t, 27.2, 27.88)
        contact[1] -= u * 0.09 * Math.sin(0.33)
        contact[2] -= u * 0.09 * (1 - Math.cos(0.33))
      }
    }
    arm.pose(offset(contact, axis, -accessory).map((v, i) => v - base[i]) as V, shutter, axis, 0, pole)
    surface.position.y = -0.026 * gate(27, 28.5, 28.85, 30.65)
    rings.forEach((ring, i) => {
      const k = (t - 26.8 - 0.22 * i) / 0.82
      ring.visible = k > 0 && k < 3.0
      if (ring.visible) {
        ring.position.set(0, 0.248 + surface.position.y, 0.443)
        const size = 0.009 + 0.063 * (k % 1)
        ring.scale.set(size, size * 1.25, size)
        ring.material.opacity = 0.85 * (1 - (k % 1))
      }
    })
  }
  update(0)
  const view: View = { eye: world([0.531, 1.1, 1.504]), target: world([0, 0.513, 0.364]) }
  const close: View = { eye: world([-0.135, 0.976, 0.368]), target: world([-0.164, 0.935, 0.168]) }
  const bowl: View = { eye: world([0.428, 1.296, 1.102]), target: world([0, 0.47, 0.414]) }
  const handle: View = { eye: world([0.641, 1.144, 1.549]), target: world([0.08, 0.74, 0.314]) }
  const floor: View = { eye: world([0.497, 0.707, 1.367]), target: world([0, 0.342, 0.429]) }
  return {
    id: ensuite ? 'ensuite-toilet' : 'toilet-arm',
    name: 'Toilet arm',
    room: ensuite ? 'ensuite' : 'bathroom',
    object: frame,
    marker: world([0.164, 0.812, 0.236]),
    duration,
    schedule: [630],
    ...view,
    update,
    text: 'Replaces the tank lid and draws water from a tee on the supply line. A four-minute cycle cleans the bowl, seat and floor around the base. The wrist camera stays behind a sliding cover between cycles. A clog goes to the house panel.',
    camera: (p) => {
      const t = p * duration
      const detail = ease(t, 0.6, 2.69) - ease(t, 3.95, 5.55) + ease(t, 30.99, 32.08) - ease(t, 33, 34.68)
      const inspection = interpolate(view, close, detail)
      const rim = interpolate(inspection, bowl, 0.68 * (ease(t, 7.32, 9.15) - ease(t, 15.32, 16.67)))
      const base = interpolate(rim, floor, ease(t, 16.4, 18.6) - ease(t, 22.31, 23.89))
      return interpolate(base, handle, ease(t, 24.61, 26.23) - ease(t, 28.43, 30.18))
    },
    phase: (p) =>
      describe(p * duration, [
        [0, 'Lifting the tank lid'],
        [2.79, 'Opening the camera shutter'],
        [4.07, 'Unfolding the arm'],
        [6.43, 'Raising the seat lid'],
        [8.25, 'Scrubbing the bowl'],
        [12.48, 'Wiping the seat and rim'],
        [17.72, 'Spraying the floor'],
        [19.32, 'Wiping around the base'],
        [23.2, 'Rinsing the brush'],
        [25.1, 'Pressing the flush lever'],
        [28.15, 'Lowering the seat lid'],
        [29.8, 'Folding the arm'],
        [32, 'Closing the camera shutter'],
        [33, 'Closing the tank lid'],
      ]),
  }
}
