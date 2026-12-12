import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { create } from '../src/units/mobile'
import type { Rect } from '../src/rooms'
import type { V } from '../src/types'

const scene = new Group()
const state = { privacy: false, garage: 0, washer: 0, dryer: 0 }
const units = create({
  scene,
  block: () => {},
  privacy: () => state.privacy,
  garage: (v) => (state.garage = v),
  links: { washer: (v) => (state.washer = v), dryer: (v) => (state.dryer = v) },
})
const shell: Rect[] = JSON.parse(readFileSync('public/shell.json', 'utf-8'))
const furniture: Rect[] = ['social', 'suite'].flatMap((name) =>
  JSON.parse(readFileSync('public/' + name + '.json', 'utf-8')),
)
function clear(x: number, z: number, margin: number, blocks: Rect[]) {
  if (z > 6.6 && x > 2.5 && x < 7.5 && state.garage > 0.7) return true
  return !blocks.some(
    ([a, b, c, d]) => Math.hypot(Math.max(0, a - x, x - c), Math.max(0, b - z, z - d)) < margin,
  )
}
for (const unit of units) {
  test(unit.id + ' keeps its indicator on through the cycle and returns to sleep', () => {
    const light = unit.object!.getObjectByName('Amber strip')!.children.at(-1)!
    for (const t of [0, 0.001, 0.3, 0.999, 1]) {
      unit.update(t, 0)
      assert.equal(light.visible, t > 0 && t < 1)
    }
    assert.deepEqual(unit.position?.() ?? unit.marker, unit.marker)
  })
  test(unit.id + ' path clears doors, furniture and sight lines', () => {
    const tips = scene.getObjectsByProperty('name', 'Contact point')
    const last = tips.map(() => new Vector3())
    const dt = 1 / 25
    for (let frame = 0; frame * dt < unit.duration; frame++) {
      const t = frame * dt,
        progress = t / unit.duration
      unit.update(progress, 0)
      const [x, , z] = unit.position?.() ?? unit.marker
      if (unit.position && t > 1.8 && t < unit.duration - 1.8)
        assert.ok(clear(x, z, 0.229, shell) && clear(x, z, 0.229, furniture), 'chassis at ' + t)
      const { eye, target } = unit.camera?.(progress, 0) ?? unit
      for (let j = 0; j <= 12; j++)
        assert.ok(
          clear(
            eye[0] + ((target[0] - eye[0]) * j) / 12,
            eye[2] + ((target[2] - eye[2]) * j) / 12,
            0.028,
            shell,
          ),
          'lens at ' + t,
        )
      tips.forEach((obj, i) => {
        const pos = obj.getWorldPosition(new Vector3())
        if (frame) assert.ok(pos.distanceTo(last[i]) < dt * 5.5, 'tool jump at ' + t)
        last[i].copy(pos)
      })
    }
    unit.update(1, 0)
  })
}

test('the garage door and both appliance doors close after service', () => {
  const bins = units.find((u) => u.id === 'bins')!,
    laundry = units.find((u) => u.id === 'laundry')!
  bins.update(22.8 / bins.duration, 0)
  assert.equal(state.garage, 1)
  bins.update(1, 0)
  assert.equal(state.garage, 0)
  const positions: V[] = [
    [36, 1, 0],
    [42, 0, 1],
    [97, 0, 0],
  ]
  for (const [t, washer, dryer] of positions) {
    laundry.update(t / laundry.duration, 0)
    assert.equal(state.washer > 0.6, !!washer)
    assert.equal(state.dryer > 0.6, !!dryer)
  }
})

test('the bedroom privacy switch prevents dispatch', () => {
  const laundry = units.find((u) => u.id === 'laundry')!
  state.privacy = true
  laundry.update(0.76, 0)
  assert.deepEqual(laundry.position!(), laundry.marker)
  state.privacy = false
  laundry.update(0.76, 0)
  assert.ok(laundry.position!()[0] < -3)
  laundry.update(1, 0)
})
