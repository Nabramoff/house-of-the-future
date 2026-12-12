import { kitchen } from './kitchen'
import { laundry } from './laundry'
import { fridge, pantry } from './storage'
import { garage } from './garage'
import { sink } from './sink'
import { doorSensor, shelfScales, charger } from './instruments'
import type { Context, Unit } from '../../types'

export function createFixtures(ctx: Context) {
  laundry(ctx)
  return { sink: kitchen(ctx), fresh: fridge(ctx), store: pantry(ctx), car: garage(ctx) }
}
export function create(ctx: Context): Unit[] {
  const fixtures = createFixtures(ctx)
  const units = [
    sink(fixtures.sink),
    doorSensor(fixtures.fresh),
    shelfScales(fixtures.store),
    charger(ctx, fixtures.car),
  ]
  units.forEach((u) => u.update(0, 0))
  return units
}
