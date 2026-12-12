import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { createArm, cameraShutter, statusLight } from '../src/units/hardware'
import { create } from '../src/units/bath'
import type { V } from '../src/types'

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)

test('each arm solves in the moving parent frame with rigid links', () => {
  const parent = new Group()
  parent.position.set(7, 0.32, -5)
  parent.rotation.y = Math.PI / 2
  const base: V = [-0.1, 0.83, 0.12]
  for (const tool of ['gripper', 'bare', 'paddle'] as const) {
    const arm = createArm(parent, base, { tool, reach: 1.1, width: 0.06 })
    for (const pos of [
      [0.37, 0.16, 0.34],
      [-0.1, 0.83, 0.12001],
      [-0.1, 1.13, 0.12],
    ] as V[]) {
      arm.pose(pos, 1)
      const actual = parent.worldToLocal(arm.tip.getWorldPosition(new Vector3()))
      near(actual.distanceTo(new Vector3(...pos)), 0)
      near(arm.elbow.position.length(), arm.linkLength)
      near(arm.elbow.position.distanceTo(arm.wrist.position), arm.linkLength)
    }
    arm.pose([-0.1, -0.27, 0.12], 1)
    const verticalReach = parent.worldToLocal(arm.tip.getWorldPosition(new Vector3()))
    near(verticalReach.y, -0.27)
    arm.pose([-20, -20, -20], 1)
    const limited = parent.worldToLocal(arm.tip.getWorldPosition(new Vector3()))
    assert.ok(limited.distanceTo(new Vector3(...base)) <= 1.100001)
  }
})

test('the lens has a sliding physical cover and the idle indicator is dark', () => {
  const parent = new Group()
  const lens = cameraShutter(parent, [0, 0, 0])
  const light = statusLight(parent, [0, 0.1, 0])
  const x0 = lens.blade.position.x
  light.set(true)
  lens.set(1)
  assert.ok(Math.abs(lens.blade.position.x - x0) > 0.018)
  assert.equal(light.glow.visible, true)
  lens.set(0)
  light.set(false)
  near(lens.blade.position.x, x0)
  assert.equal(light.glow.visible, false)
})

test('each bathroom device physically covers its optics before the light goes out', () => {
  const scene = new Group()
  const units = create({ scene, block: () => {}, links: {}, privacy: () => false, garage: () => {} })
  assert.deepEqual(
    units.map((u) => u.id),
    ['toilet-arm', 'ensuite-toilet', 'shower'],
  )
  for (const unit of units) {
    const fixture = unit.object!
    const strip = fixture.getObjectByName('Amber strip')!
    const blade = fixture.getObjectByName('Lens cover')!
    const hatch = fixture.getObjectByName(unit.id === 'shower' ? 'Tile hatch' : 'Tank hatch')!
    const elbow = fixture.getObjectByName('Home arm')!.children[1]
    const closed = blade.position.x
    const openAngle = () => Math.abs(hatch.rotation.y) + Math.abs(hatch.rotation.x)
    assert.equal(openAngle(), 0)
    let previous = elbow.getWorldPosition(new Vector3())
    let openCount = 0
    const frames = unit.duration * 30
    for (let i = 0; i <= frames; i++) {
      unit.update(i / frames, 0)
      const lit = strip.children.at(-1)!.visible
      if (i === 0 || i === frames) {
        assert.equal(lit, false)
        near(openAngle(), 0)
        near(blade.position.x, closed)
      }
      if (openAngle() > 0.001) assert.ok(lit)
      if (blade.position.x < closed - 0.0001) {
        assert.ok(openAngle() > 1)
        openCount++
      }
      const current = elbow.getWorldPosition(new Vector3())
      assert.ok(current.distanceTo(previous) < 0.095, `${unit.id} joint jump at ${i / 30} seconds`)
      previous = current
    }
    assert.ok(openCount > frames * 0.5)
  }
})
