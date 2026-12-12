import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, Vector3 } from 'three'
import type { Context, Unit } from '../src/types'
import { create } from '../src/units/services'

const ctx: Context = { scene: new Group(), links: {}, privacy: () => false, block() {}, garage() {} }
const units = create(ctx)
const unit = (id: string) => units.find((u) => u.id === id)!
const lit = (u: Unit) =>
  u
    .object!.getObjectByName('Amber strip')!
    .children.some(
      (child) => child.visible && child instanceof Mesh && child.geometry?.type === 'PlaneGeometry',
    )

test('each service unit starts dark and returns to sleep after a cycle', () => {
  assert.equal(units.length, 4)
  for (const u of units) {
    assert.equal(lit(u), false)
    u.update(0.5, 0)
    assert.equal(lit(u), true)
    for (let i = 0; i <= 100; i++) assert.ok(u.phase?.(i / 100, 0))
    u.update(1, 0)
    assert.equal(lit(u), false)
    assert.ok(!u.object!.getObjectByName('Home arm')?.visible)
  }
  assert.equal(unit('pantry-scales').object!.getObjectByName('Optics'), undefined)
})

test('plate and tumbler go in different racks, then into the same drawer', () => {
  const u = unit('sink-arm')
  const plate = u.object!.getObjectByName('Dinner plate')!
  const cup = u.object!.getObjectByName('Tumbler')!
  u.update(1, 0)
  assert.ok(plate.position.y < 0.37 && cup.position.y > 0.55)
  assert.ok(cup.rotation.x > 3)
  u.update(1, 1)
  assert.ok(plate.position.x > 0.85 && cup.position.x > 0.85)
  assert.equal(plate.rotation.x, 0)
  assert.equal(cup.rotation.x, 0)
})

test('deterministic arm paths stay continuous in both dishwasher scenarios and at the EV port', () => {
  for (const id of ['sink-arm', 'charger']) {
    const u = unit(id)
    const arm = u.object!.getObjectByName('Home arm')!
    for (let option = 0; option < (u.options?.length ?? 1); option++) {
      const tool = arm.getObjectByName('Contact point')!
      let lastTool: Vector3 | undefined, lastElbow: Vector3 | undefined
      const frames = u.duration * 60
      for (let i = 0; i <= frames; i++) {
        u.update(i / frames, option)
        if (!arm.visible) continue
        const tip = tool.getWorldPosition(new Vector3())
        const elbow = arm.children[1].getWorldPosition(new Vector3())
        if (lastTool && lastElbow) {
          assert.ok(lastTool.distanceTo(tip) < 0.045, id + ' wrist at ' + i)
          assert.ok(lastElbow.distanceTo(elbow) < 0.055, id + ' elbow at ' + i)
        }
        lastTool = tip
        lastElbow = elbow
      }
    }
  }
})
