import * as T from 'three'
import { box, group, label } from './model'
import type { World } from './world'
export function panels(world: World) {
  const canvas = document.createElement('canvas')
  canvas.width = 492
  canvas.height = 650
  const g = canvas.getContext('2d')!
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const panel = (where: T.Group, w: number) => {
    const h = (w * 650) / 492
    box(where, 0, 0, 0, w + 0.02, h + 0.02, 0.025, 'black', 0.012)
    const screen = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false }))
    screen.position.z = 0.013
    where.add(screen)
  }
  panel(group(world.objects, 0.95, 1.36, 6.883, Math.PI), 0.255)
  const stand = group(world.objects, -2.79, 0.665, -6.26)
  stand.rotation.x = -0.21
  panel(stand, 0.15)
  box(stand, 0, -0.086, -0.029, 0.132, 0.022, 0.093, 'black')
  const toggle = group(world.objects, -2.785, 0.57, -6.199)
  box(toggle, 0, 0, 0, 0.159, 0.037, 0.045, 'walnut')
  const lever = box(toggle, 0.045, 0.019, 0, 0.044, 0.017, 0.039, 'brass')
  const blocked = label(toggle, 0, 0, 0.023, 0.132, 0.024, 'Entry blocked', '#faf5eb', '#422e24')
  const open = label(toggle, 0, 0, 0.0235, 0.132, 0.024, 'Entry open', '#faf5eb', '#422e24')
  return (active: Set<string>) => {
    lever.position.x = world.locked ? -0.049 : 0.049
    blocked.visible = world.locked
    open.visible = !world.locked
    g.fillStyle = '#f1eee6'
    g.fillRect(0, 0, 492, 650)
    g.fillStyle = '#21231e'
    g.font = 'bold 36px Arial'
    g.fillText('House panel', 26, 54)
    g.font = '23px Arial'
    g.fillText(active.size ? active.size + ' awake' : 'All units asleep', 26, 95)
    world.units.forEach((u, i) => {
      const y = 146 + Math.min(40, 434 / world.units.length) * i
      g.fillStyle = '#292722'
      g.textAlign = 'left'
      g.fillText(u.id === 'ensuite-toilet' ? 'En suite toilet' : u.name, 26, y)
      g.textAlign = 'right'
      g.fillStyle = active.has(u.id) ? '#954000' : '#596152'
      g.fillText(active.has(u.id) ? 'Awake' : 'Asleep', 466, y)
    })
    g.textAlign = 'left'
    g.fillText(world.locked ? 'Bedroom entry blocked' : 'Bedroom entry open', 26, 620)
    map.needsUpdate = true
  }
}
