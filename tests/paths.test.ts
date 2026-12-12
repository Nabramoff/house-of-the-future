import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Walk } from '../src/navigation'
import { rooms, type Rect } from '../src/rooms'
import { Group } from 'three'
import * as bath from '../src/units/bath'
import * as services from '../src/units/services'
import * as mobile from '../src/units/mobile'
import type { Context } from '../src/types'

const obstacles: Rect[] = ['shell', 'social', 'suite'].flatMap((p) =>
  JSON.parse(readFileSync('public/' + p + '.json', 'utf8')),
)
const ctx: Context = {
  scene: new Group(),
  block: (...r) => obstacles.push(r),
  garage: () => {},
  links: {},
  privacy: () => false,
}
const units = [bath, services, mobile].flatMap((mod) => mod.create(ctx))
const walk = new Walk(obstacles)
test('All 11 units register exactly once', () => {
  assert.equal(new Set(units.map((u) => u.id)).size, 11)
})
for (const r of rooms)
  test('Walk to ' + r.id + ' without crossing a wall or furniture', () => {
    const [x, , z] = r.eye
    assert.ok(walk.clear(x, z), 'Blocked camera ' + r.id + ' ' + x + ',' + z)
    const path = walk.route([0.23, 5.68], [x, z])
    assert.ok(path.length > 1)
    for (let i = 1; i < path.length; i++) assert.ok(walk.line(path[i - 1], path[i]))
  })
