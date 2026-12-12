import type { Unit, Context } from '../../types'
import { tank } from './tank'
import { shower } from './shower'
export function create(ctx: Context): Unit[] {
  return [tank(ctx, false), tank(ctx, true), shower(ctx)]
}
