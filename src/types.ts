import type { Group, Object3D, Material } from 'three'
export type V = [number, number, number]
export type M = string | Material
export type View = { eye: V; target: V }
export interface Context {
  scene: Group
  block(x1: number, z1: number, x2: number, z2: number): void
  privacy: () => boolean
  garage: (open01: number) => void
  links: Record<string, (value: number) => void>
}
export interface Unit extends View {
  id: string
  name: string
  room: string
  text: string
  marker: V
  duration: number // seconds
  schedule: number[] // minutes past midnight
  options?: string[] // first by default
  report?: string[]
  update: (progress01: number, option: number) => void // 0 asleep, 1 end
  phase?: (progress01: number, option: number) => string
  camera?: (progress01: number, option: number) => View | undefined
  position?: () => V // dynamic marker when moving
  object?: Object3D // for hit testing
}
