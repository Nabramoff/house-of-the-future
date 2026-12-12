import type { Context, Unit } from '../../types'
import { parcel } from './parcel'
import { tidy } from './tidy'
import { bins } from './bins'
import { laundry } from './laundry'

export function create(ctx: Context): Unit[] {
  return [parcel(ctx), tidy(ctx), bins(ctx), laundry(ctx)]
}
