import type { V, View } from './types'

export type Rect = [number, number, number, number]
export type Room = View & { id: string; name: string; rect: Rect; note: string }
function room(id: string, name: string, rect: Rect, x: number, z: number, target: V, note: string): Room {
  return { id, name, rect, eye: [x, 1.65, z], target, note }
}
export const rooms: Room[] = [
  room(
    'entry',
    'Entry',
    [-2.4, 2.5, 2, 7],
    0.23,
    5.68,
    [-0.36, 1.24, -2.52],
    'The front bench takes parcels from the street. The panel beside the door shows which shutters are open throughout the house.',
  ),
  room(
    'living',
    'Living room',
    [-2.4, -2.9, 2, 2.5],
    0.94,
    1.53,
    [-1.48, 0.98, -0.69],
    'The oak cabinet holds a mobile arm. A conventional vacuum still fits under the console.',
  ),
  room(
    'dining',
    'Dining',
    [-2.4, -7, 3.35, -2.9],
    2.54,
    -3.56,
    [-0.35, 1, -5.06],
    'There’s no equipment attached to the table. The mobile unit comes over from the living room after dinner.',
  ),
  room(
    'kitchen',
    'Kitchen',
    [3.35, -7, 8, -2.9],
    3.45,
    -3.95,
    [5.66, 1.12, -6.28],
    'The dishwasher, range and faucet are standard models. Inside the fridge is the only kitchen camera that isn’t on an arm.',
  ),
  room(
    'pantry',
    'Pantry',
    [6.25, -2.9, 8, 0.4],
    6.62,
    -1.12,
    [7.69, 1.24, -1.34],
    'Shelf liners weigh the containers. There are no lenses in this room.',
  ),
  room(
    'laundry',
    'Laundry',
    [2, -2.9, 6.25, 0.4],
    5.65,
    -2.16,
    [2.65, 1.12, -1.02],
    'Front-loading machines face an open floor between the kitchen and garage. The shoe cubbies and hooks work as they always have.',
  ),
  room(
    'garage',
    'Garage',
    [2, 0.4, 8, 7],
    3.58,
    5.75,
    [5.25, 1.08, 2.24],
    'Docks along the wall supply power and water. The utility sink takes the waste water. Brushes and grippers store on the rack.',
  ),
  room(
    'hall',
    'Hall',
    [-3.7, -0.6, -2.4, 7],
    -3.04,
    5,
    [-3.09, 1.42, 0],
    'The hall separates the bedrooms and bathrooms from the kitchen and living room.',
  ),
  room(
    'bathroom',
    'Hall bath',
    [-8, -0.6, -3.7, 2.6],
    -4.52,
    1.82,
    [-6.15, 0.92, 0],
    'A replacement tank lid carries the entire cleaning mechanism. The toilet and its plumbing stay in place.',
  ),
  room(
    'bedroom',
    'Primary bedroom',
    [-5.4, -7, -2.4, -0.6],
    -4.64,
    -2.4,
    [-3.9, 0.98, -5.94],
    'There are no fixed cameras here. Folded clothes arrive only when the bedroom is empty. The bedside switch blocks entry until you open it again.',
  ),
  room(
    'ensuite',
    'En suite',
    [-8, -7, -5.4, -3],
    -6.11,
    -3.6,
    [-7.3, 1.13, -5.3],
    'A tile door conceals a squeegee. The toilet has the same lid as the one in the hall bathroom.',
  ),
  room(
    'closet',
    'Closet',
    [-8, -3, -5.4, -0.6],
    -5.85,
    -1.61,
    [-7.56, 1.25, -1.96],
    'Folded stacks stop at the bed. Where things go inside the closet stays a personal decision.',
  ),
  room(
    'office',
    'Office',
    [-8, 2.6, -3.7, 7],
    -4.29,
    4.35,
    [-6.15, 1.11, 5.99],
    'The second bedroom is a study. The desk and shelves are left alone, with no installed cameras or arms.',
  ),
]
export const byId = (id: string | null) => rooms.find((r) => r.id === id) || rooms[0]
export function at(x: number, z: number) {
  return rooms.find(({ rect: [a, b, c, d] }) => x >= a && z >= b && x <= c && z <= d) || byId('garage')
}
