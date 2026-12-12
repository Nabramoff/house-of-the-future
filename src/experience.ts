import * as T from 'three'
import { World } from './world'
import { Walk, dist, type Point } from './navigation'
import { at, byId, rooms, type Room } from './rooms'
import { panels } from './panels'
import type { Unit, V, View, Context } from './types'
// Factories that provide station controls must run before the mobile clients.
const factories = import.meta.glob<{ create?: (ctx: Context) => Unit[] }>('./units/*/index.ts', {
  eager: true,
})

type Page = 'rooms' | 'panel' | 'note' | 'help' | 'clock' | ''
type Run = { u: Unit; p: number; option: number; scheduled?: number }
const order = [
  'parcel',
  'tidy',
  'sink-arm',
  'fridge',
  'pantry-scales',
  'laundry',
  'bins',
  'charger',
  'toilet-arm',
  'ensuite-toilet',
  'shower',
]
const vec = (v: V) => new T.Vector3(...v)
const direction = (v: View) => vec(v.target).sub(vec(v.eye)).normalize()
const mix = (t: number) => t * t * (3 - 2 * t)
const clamp = T.MathUtils.clamp
const fmt = (n: number) => String(n).padStart(2, '0')
export const clock = (n: number) => fmt(Math.floor(n / 60)) + ':' + fmt(n % 60)
export const localTime = (n: number) =>
  (Math.floor(n / 60) % 12 || 12) + ':' + fmt(n % 60) + (n >= 720 && n < 1440 ? ' pm' : ' am')
const query = new URLSearchParams(location.search)
const startRoom = byId(query.get('room'))
export class Experience {
  renderer: T.WebGLRenderer
  world = new World()
  cam = new T.PerspectiveCamera(63, 1, 0.022, 92)
  walk!: Walk
  emit = () => {}
  room = startRoom
  page: Page = ''
  selected?: Unit
  option = 0
  entered = ['room', 'unit', 'view', 'tour', 'time'].some((k) => query.has(k))
  ready = false
  dirty = true
  doll = false
  tour = -1
  paused = false
  units: Unit[] = []
  active = new Map<string, Run>()
  completed = new Set<string>()
  time = 850
  day = false
  playDay = false
  speed = 1
  sound = false
  pointer = false
  bob = false
  stick = [0, 0]
  keys = new Set<string>()
  note = ''
  private last = 0
  private ping = 0
  private delay = 0
  private timer = 0
  private refreshPanel!: (active: Set<string>) => void
  private pan?: {
    from: T.Vector3
    to: T.Vector3
    rot: T.Quaternion
    goal: T.Quaternion
    elapsed: number
    duration: number
    way: Point[]
    len: number
  }
  private audio?: AudioContext
  private whir?: GainNode
  private offset = 0
  private framing = false
  private infoTimer = 0
  private previousFrame = 0
  private home: Room = startRoom
  private get canvas() {
    return this.renderer.domElement
  }
  constructor(host: HTMLElement) {
    this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    const r = this.renderer
    r.shadowMap.enabled = true
    r.shadowMap.autoUpdate = false
    r.shadowMap.needsUpdate = true
    r.shadowMap.type = T.PCFSoftShadowMap
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.08
    this.cam.rotation.order = 'YXZ'
    host.appendChild(this.canvas)
    this.resize()
    addEventListener('resize', this.resize)
    this.bind()
  }
  async init() {
    await this.world.init()
    const ctx = this.world.ctx
    const modules = Object.entries(factories).sort(
      ([a], [b]) => Number(a.includes('/mobile/')) - Number(b.includes('/mobile/')),
    )
    this.units = this.world.units = modules.flatMap(([, mod]) => mod.create?.(ctx) ?? [])
    this.units.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
    this.units.forEach((u) => u.update(0, 0))
    this.refreshPanel = panels(this.world)
    this.refreshPanel(new Set())
    this.walk = new Walk([...this.world.walls, ...this.world.furniture])
    const u = this.units.find((u) => u.id === query.get('unit'))
    const param = query.get('time')
    if (param && /^(?:[01]?\d|2[0-3]):[0-5]\d$|^24:00$/.test(param)) {
      const [h, m] = param.split(':').map(Number)
      this.setTime(clamp(h * 60 + m, 360, 1440), true)
      this.page = 'clock'
    }
    this.doll = query.get('view') === 'dollhouse'
    if (query.get('tour') === '1' && this.units.length) this.tour = u ? this.units.indexOf(u) : 0
    this.selected = this.doll ? undefined : this.tour >= 0 ? this.units[this.tour] : u
    if (this.selected) {
      this.room = byId(this.selected.room)
      this.page = ''
    }
    this.home = this.room
    this.world.overview(this.doll)
    this.fly(this.doll ? this.aerial() : this.selected || this.room, true)
    this.resize()
    this.ready = true
    this.update()
    this.draw(1)
    this.renderer.domElement.dataset.ready = 'true'
    requestAnimationFrame(this.tick)
    T.DefaultLoadingManager.onLoad = () => {
      this.dirty = true
    }
    setTimeout(() => {
      this.dirty = true
    }, 500)
  }
  get phone() {
    return innerWidth < 720
  }
  private resize = () => {
    const width = innerWidth,
      height = innerHeight
    this.cam.aspect = width / height
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, this.phone ? 1.45 : 1.5, Math.sqrt(1850000 / (width * height))),
    )
    this.renderer.setSize(width, height)
    if (this.doll) this.fly(this.aerial(), true)
    this.cam.updateProjectionMatrix()
    this.dirty = true
  }
  private aerial(): View {
    const distance = Math.max(25.5, 25.6 / this.cam.aspect)
    return { eye: [0, distance * 0.951, distance * 0.309], target: [0, 0.93, 0] }
  }
  private fly(v: View, instant = false, route?: Point[]) {
    const from = this.cam.position.clone(),
      to = vec(v.eye)
    const rot = this.cam.quaternion.clone()
    const goal = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(to, vec(v.target), this.cam.up),
    )
    const way = route || []
    const len = way.reduce((sum, p, i) => (i ? sum + dist(way[i - 1], p) : 0), 0)
    if (instant) {
      this.cam.position.copy(to)
      this.cam.quaternion.copy(goal)
      this.pan = undefined
    } else
      this.pan = {
        from,
        to,
        rot,
        goal,
        elapsed: 0,
        duration: way.length
          ? clamp(0.38 + len * 0.205, 0.52, 3.8)
          : clamp(0.56 + from.distanceTo(to) * 0.08, 0.58, 1.42),
        way,
        len,
      }
    this.dirty = true
  }
  private moveAlong(t: number) {
    const a = this.pan!
    this.cam.position.lerpVectors(a.from, a.to, t)
    if (a.len > 2) {
      this.cam.position.y =
        T.MathUtils.lerp(a.from.y, 1.65, mix(Math.min(1, t * 5))) +
        (a.to.y - 1.65) * mix(Math.max(0, (t - 0.8) * 5))
    }
    if (a.way.length) {
      let s = t * a.len
      for (let i = 1; i < a.way.length; i++) {
        const p = a.way[i - 1],
          q = a.way[i],
          len = dist(p, q)
        if (s > len) {
          s -= len
          continue
        }
        const f = len ? s / len : 1
        this.cam.position.x = p[0] + f * (q[0] - p[0])
        this.cam.position.z = p[1] + f * (q[1] - p[1])
        break
      }
    }
    if (a.from.y > 3 || a.to.y > 3) {
      const f = a.from.y > 3 ? 1 - (1 - t) ** 2 : t * t
      this.cam.position.x = a.from.x + (a.to.x - a.from.x) * f
      this.cam.position.z = a.from.z + (a.to.z - a.from.z) * f
      if (!this.doll && this.cam.position.y < 2.64 && !this.world.roof.visible) this.world.overview(false)
    }
    this.cam.quaternion.slerpQuaternions(a.rot, a.goal, t)
  }
  private sync() {
    const params = new URLSearchParams()
    if (this.tour >= 0) {
      params.set('tour', '1')
      if (this.selected && this.tour > 0) params.set('unit', this.selected.id)
    } else if (this.doll) params.set('view', 'dollhouse')
    else if (this.selected) params.set('unit', this.selected.id)
    else if (this.entered) params.set('room', this.room.id)
    if (this.day) params.set('time', clock(this.time))
    const href = location.pathname + (params.size ? '?' + params : '')
    if (href !== location.pathname + location.search) history.replaceState(null, '', href)
  }
  update() {
    this.sync()
    this.emit()
    this.dirty = true
  }
  enter() {
    this.entered = true
    this.update()
  }
  menu(p: Page) {
    if (this.pointer) document.exitPointerLock()
    this.page = this.page === p ? '' : p
    if (this.page === 'clock') this.day = true
    this.update()
  }
  toast(str: string) {
    this.note = str
    clearTimeout(this.infoTimer)
    this.infoTimer = window.setTimeout(() => {
      this.note = ''
      this.emit()
    }, 3500)
    this.emit()
  }
  private routeTo(v: View) {
    const p = this.cam.position
    if (p.y > 2.6 || p.z > 6.85 || this.doll) return
    const route = this.walk.route([p.x, p.z], [v.eye[0], v.eye[2]])
    if (route.length > 1) {
      route[0] = [p.x, p.z]
      route[route.length - 1] = [v.eye[0], v.eye[2]]
    }
    return route
  }
  visit(room: Room) {
    const route = this.routeTo(room)
    this.home = this.room = room
    this.page = ''
    this.tour = -1
    this.selected = undefined
    this.doll = false
    this.world.overview(this.cam.position.y > 2.65)
    this.fly(room, false, route)
    this.update()
  }
  overview() {
    if (this.doll) {
      this.visit(this.home)
      return
    }
    if (this.pointer) document.exitPointerLock()
    this.doll = true
    this.page = ''
    this.tour = -1
    this.selected = undefined
    this.world.overview(true)
    this.fly(this.aerial())
    this.update()
  }
  select(u: Unit, guided = false) {
    const route = this.routeTo(u)
    this.doll = false
    this.world.overview(this.cam.position.y > 2.65)
    if (!guided) this.tour = -1
    this.selected = u
    this.home = this.room = byId(u.room)
    this.page = ''
    this.option = this.active.get(u.id)?.option || 0
    this.delay = 0
    this.fly(u, false, route)
    this.update()
  }
  close() {
    if (this.page) {
      this.page = ''
      this.update()
      return
    }
    if (this.doll) {
      this.overview()
      return
    }
    if (this.selected) this.visit(this.home)
  }
  guide(idx = 0) {
    if (idx >= this.units.length) {
      this.visit(byId('office'))
      this.menu('note')
      return
    }
    this.playDay = false
    this.paused = false
    this.tour = idx
    this.select(this.units[idx], true)
  }
  privacy() {
    if (this.active.has('laundry')) {
      this.toast('The laundry unit is out. Wait until it returns to change access.')
      return
    }
    this.world.locked = !this.world.locked
    this.refreshPanel(new Set(this.active.keys()))
    this.update()
  }
  wakeRoom() {
    const list = this.units.filter((u) => u.room === this.room.id)
    if (!list.length) {
      this.menu('note')
      return
    }
    list.forEach((u) => this.run(u, u === this.selected ? this.option : 0))
  }
  run(u: Unit, option = 0, scheduled?: number) {
    if (this.active.has(u.id)) return
    if (this.world.locked && u.id === 'laundry') {
      this.toast('Bedroom entry is blocked at the nightstand.')
      return
    }
    this.active.set(u.id, { u, option, p: 0.0001, scheduled })
    this.completed.delete(u.id)
    u.update(0.0001, option)
    this.refreshPanel(new Set(this.active.keys()))
    this.click()
    this.update()
  }
  setTime(minute: number, direct = false) {
    const old = this.time
    this.time = minute
    this.day = true
    this.world.time(minute)
    for (const u of this.units) {
      const run = this.active.get(u.id)
      // A manual demonstration lasts until it finishes, even when the sun moves.
      // A scrub outside a scheduled task restores that task to its parked pose.
      if (direct && run?.scheduled !== undefined && Math.abs(run.scheduled - minute) > 5) {
        u.update(1, run.option)
        this.active.delete(u.id)
        this.refreshPanel(new Set(this.active.keys()))
      }
      const start = u.schedule.find((m) => (direct ? minute >= m && minute < m + 5 : old < m && m <= minute))
      if (start !== undefined) this.run(u, 0, start)
    }
    this.update()
  }
  toggleSound() {
    if (!this.audio) {
      this.audio = new AudioContext()
      const motor = this.audio.createOscillator()
      motor.frequency.value = 91
      motor.type = 'triangle'
      this.whir = this.audio.createGain()
      this.whir.gain.value = 0
      motor.connect(this.whir).connect(this.audio.destination)
      motor.start()
    }
    this.sound = !this.sound
    if (!this.sound) this.whir!.gain.value = 0
    else {
      this.audio.resume()
      this.click()
    }
    this.emit()
  }
  private click() {
    const a = this.audio
    if (!a || !this.sound) return
    const o = a.createOscillator(),
      g = a.createGain()
    o.frequency.setValueAtTime(490, a.currentTime)
    o.frequency.exponentialRampToValueAtTime(94, a.currentTime + 0.04)
    g.gain.setValueAtTime(0.055, a.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.065)
    o.connect(g).connect(a.destination)
    o.start()
    o.stop(a.currentTime + 0.07)
  }
  lock() {
    if (this.pointer) document.exitPointerLock()
    else {
      this.page = ''
      this.canvas.requestPointerLock?.()?.catch(() => this.toast('Drag to look around.'))
      this.update()
    }
  }
  private bind() {
    const el = this.canvas
    let down = false,
      moved = 0,
      x = 0,
      y = 0
    const look = (dx: number, dy: number) => {
      this.pan = undefined
      this.cam.rotation.y -= dx * 0.0032
      this.cam.rotation.x = clamp(this.cam.rotation.x - dy * 0.0032, -1.47, 1.47)
      this.cam.rotation.z = 0
      this.dirty = true
    }
    el.onpointerdown = (e) => {
      if (!this.entered || !this.ready) return
      if (this.page && this.page !== 'clock') {
        this.menu(this.page)
        return
      }
      x = e.clientX
      y = e.clientY
      down = true
      moved = 0
      if (!this.pointer) el.setPointerCapture(e.pointerId)
    }
    el.onpointermove = (e) => {
      if (this.doll || this.cam.position.y > 2.64) return
      if (this.pointer) {
        look(e.movementX, e.movementY)
        return
      }
      if (!down || this.selected) return
      const dx = e.clientX - x,
        dy = e.clientY - y
      moved += Math.hypot(dx, dy)
      if (moved > 3) look(dx, dy)
      x = e.clientX
      y = e.clientY
    }
    el.onpointercancel = () => (down = false)
    el.onpointerup = (e) => {
      if (!down) return
      down = false
      if (moved > 5 || this.pan) return
      if (this.pointer) {
        document.exitPointerLock()
        return
      }
      if (this.selected) {
        this.close()
        return
      }
      const ray = new T.Raycaster()
      ray.setFromCamera(
        new T.Vector2((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight),
        this.cam,
      )
      if (!this.doll) {
        for (const u of this.units) {
          if (!u.object) continue
          const hit = ray.intersectObject(u.object, true)[0]
          if (hit && hit.distance < 3.5 && u.room === this.room.id) {
            this.select(u)
            return
          }
        }
      }
      const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
      if (!hit || Math.abs(hit.x) >= 8 || Math.abs(hit.z) >= 7) return
      if (this.doll) {
        this.visit(at(hit.x, hit.z))
        return
      }
      const p = this.cam.position
      const route = this.walk.route([p.x, p.z], [hit.x, hit.z])
      if (route.length < 2) return
      const [a, b] = route[route.length - 1]
      const eye: V = [a, 1.65, b]
      const target = vec(eye).add(this.cam.getWorldDirection(new T.Vector3())).toArray() as V
      this.fly({ eye, target }, false, route)
    }
    document.onpointerlockchange = () => {
      this.pointer = !!document.pointerLockElement
      this.emit()
    }
    addEventListener('keydown', (e) => {
      if (!this.ready || !this.entered || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') this.close()
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.code === 'KeyM' && !e.repeat) this.overview()
      if (e.code === 'KeyF' && !e.repeat && !this.doll && !this.selected) this.lock()
      this.keys.add(e.code)
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    addEventListener('blur', () => {
      this.keys.clear()
      down = false
      this.stick = [0, 0]
    })
  }
  private movement(dt: number) {
    if (this.doll || this.selected || !this.entered) return
    const k = (code: string) => Number(this.keys.has(code))
    const x = k('KeyD') - k('KeyA') + this.stick[0],
      z = k('KeyS') - k('KeyW') + this.stick[1]
    const yaw = k('ArrowLeft') - k('ArrowRight'),
      pitch = k('ArrowUp') - k('ArrowDown')
    if (yaw || pitch) {
      this.cam.rotation.y += dt * 1.6 * yaw
      this.cam.rotation.x = clamp(this.cam.rotation.x + pitch * dt, -1.48, 1.48)
      this.dirty = true
    }
    if ((x || z) && this.cam.position.y < 2.1) {
      this.pan = undefined
      const v = new T.Vector3(x, 0, z)
        .clampLength(0, 1)
        .multiplyScalar(dt * 1.79)
        .applyAxisAngle(new T.Vector3(0, 1, 0), this.cam.rotation.y)
      const p = this.cam.position
      if (this.walk.clear(p.x + v.x, p.z)) p.x += v.x
      if (this.walk.clear(p.x, p.z + v.z)) p.z += v.z
      p.y = 1.65 + (this.bob ? 0.017 * Math.sin(this.last * 0.011) : 0)
      this.dirty = true
    }
    if (!this.pan) {
      const r = at(this.cam.position.x, this.cam.position.z)
      if (this.room !== r) {
        this.home = this.room = r
        this.update()
      }
    }
  }
  private tick = (now: number) => {
    requestAnimationFrame(this.tick)
    const dt = this.last ? clamp((now - this.last) * 0.001, 0, 0.12) : 0
    this.last = now
    if (!this.ready || !this.entered || document.hidden) return
    if (this.pan) {
      const a = this.pan
      const fraction = clamp((a.elapsed += dt) / a.duration, 0, 1)
      this.moveAlong(mix(fraction))
      if (fraction === 1) this.pan = undefined
      this.dirty = true
    }
    this.movement(dt)
    if (this.playDay && (this.timer += dt) > 0.15) {
      this.timer = 0
      if (this.time === 1440) this.playDay = false
      else this.setTime(Math.min(1440, this.time + 1))
    }
    const u = this.selected
    if (this.tour >= 0 && !this.paused && u && !this.pan) {
      this.delay += dt
      if (this.delay > 1 && this.delay < 2) {
        this.delay = 2
        this.run(u)
      }
      if (this.delay > 3.4 && !this.active.has(u.id)) this.guide(this.tour + 1)
    }
    for (const [id, run] of this.active) {
      if (this.tour >= 0 && this.paused && run.u === this.selected) continue
      const speed =
        this.tour >= 0 && run.u === u
          ? Math.max(1, run.u.duration / 14)
          : this.playDay && run.scheduled !== undefined
            ? Math.max(1, run.u.duration / 6)
            : this.speed
      run.p = Math.min(1, run.p + (dt * speed) / run.u.duration)
      run.u.update(run.p, run.option)
      this.dirty = true
      if (run.p === 1) {
        this.active.delete(id)
        this.completed.add(id)
        this.click()
        this.world.sun.shadow.needsUpdate = true
        this.refreshPanel(new Set(this.active.keys()))
        this.emit()
      }
    }
    if (this.whir && this.sound && this.audio)
      this.whir.gain.setTargetAtTime(this.active.size ? 0.008 : 0, this.audio.currentTime, 0.2)
    if (u && this.selected === u && !this.pan && (this.dirty || this.framing)) {
      const run = this.active.get(u.id)
      const view = (run && u.camera?.(run.p, run.option)) || u
      const f =
        1 -
        Math.exp(
          -dt *
            6.5 *
            (this.tour >= 0
              ? Math.max(1, u.duration / 14)
              : this.playDay && run?.scheduled !== undefined
                ? Math.max(1, u.duration / 6)
                : this.speed),
        )
      this.cam.position.lerp(vec(view.eye), f)
      const dir = direction(view)
      const aimed = new T.Quaternion().setFromRotationMatrix(
        new T.Matrix4().lookAt(new T.Vector3(), dir, this.cam.up),
      )
      this.cam.quaternion.slerp(aimed, f)
      this.framing =
        this.cam.position.distanceToSquared(vec(view.eye)) > 1e-6 ||
        this.cam.quaternion.angleTo(aimed) > 0.0005
      if (this.framing) this.dirty = true
    }
    if (this.active.size && now - this.ping > 95) {
      this.ping = now
      this.emit()
    }
    if (this.dirty || Math.abs(this.offset - Number(!!this.selected)) > 0.001)
      this.draw(1 - Math.exp(-dt * 6))
  }
  private draw(f: number) {
    this.dirty = false
    const cam = this.cam
    this.offset += f * (Number(!!this.selected) - this.offset)
    cam.fov = this.doll ? 42 : (this.phone ? 75 : 63) - this.offset * (this.phone ? 7 : 11)
    cam.clearViewOffset()
    const dx = this.phone ? 0 : Math.min(innerWidth * 0.185, 194) * this.offset
    const dy = this.phone ? Math.min(innerHeight * 0.18, 138) * this.offset : 0
    cam.setViewOffset(innerWidth, innerHeight, dx, dy, innerWidth, innerHeight)
    cam.updateProjectionMatrix()
    if (this.last - this.previousFrame > 180 && this.active.size) {
      this.world.sun.shadow.needsUpdate = true
      this.previousFrame = this.last
    }
    if (this.world.sun.shadow.needsUpdate) this.renderer.shadowMap.needsUpdate = true
    this.renderer.render(this.world.scene, cam)
    this.markers()
  }
  markers() {
    const c = this.cam,
      p = c.position
    const place = (id: string, v: V, allowed: boolean) => {
      const el = document.getElementById('pin-' + id)
      if (!el) return
      const pt = vec(v).project(c)
      const show = allowed && pt.z < 1 && pt.z > 0 && Math.abs(pt.x) < 0.97 && Math.abs(pt.y) < 0.96
      el.hidden = !show
      if (show) {
        el.style.left = (pt.x + 1) * 50 + '%'
        el.style.top = (1 - pt.y) * 50 + '%'
      }
    }
    for (const u of this.units) {
      const v = u.position?.() || u.marker
      place(
        u.id,
        v,
        this.doll ||
          (!this.selected &&
            (this.room.id === u.room || this.active.has(u.id)) &&
            vec(v).distanceTo(p) < (u.room === 'garage' ? 5.6 : 4.3)),
      )
    }
    place('panel', [0.95, 1.405, 6.88], !this.selected && !this.doll && this.room.id === 'entry')
    place('switch', [-2.79, 0.68, -6.2], !this.selected && !this.doll && this.room.id === 'bedroom')
    for (const {
      rect: [a, b, x, z],
      id,
    } of rooms) {
      const dz = id === 'pantry' ? -0.92 : id === 'ensuite' ? 0.98 : id === 'bathroom' ? 0.21 : 0
      place('room-' + id, [(a + x) / 2, 1.48, (z + b) / 2 + dz], this.doll)
    }
    const arrow = document.getElementById('heading')
    if (arrow)
      arrow.setAttribute(
        'transform',
        'translate(' + p.x + ' ' + p.z + ') rotate(' + (-c.rotation.y * 180) / Math.PI + ')',
      )
  }
}
