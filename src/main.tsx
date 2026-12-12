import React, { useLayoutEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Eye,
  FastForward,
  Footprints,
  Info,
  MapPin,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  Power,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { rooms, byId } from './rooms'
import { Experience, localTime } from './experience'
import '@fontsource-variable/manrope/index.css'
import './style.css'

const host = document.getElementById('root')!
const stage = document.createElement('div')
stage.id = 'scene'
document.body.prepend(stage)
const root = createRoot(host)
let app: Experience
function fail(message: string) {
  root.render(
    <main className="error">
      <h1>House of the Future</h1>
      <p>{message}</p>
    </main>,
  )
}
function Logo() {
  return (
    <svg
      width="48"
      height="42"
      fill="none"
      viewBox="0 0 48 42"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M3 38V15L24 3l21 12v23H3ZM3 15l21 11 21-11M24 26v12M15 38V22m18 16V22M12 10l21 11 9 5M33 8 12 20v7" />
    </svg>
  )
}
function Landing() {
  return (
    <main className="landing">
      <div className="copy">
        <Logo />
        <h1>
          House of
          <br />
          the Future
        </h1>
        <p>Walk through a home in 2035 and see where the robots go when the work is done.</p>
        <button className="enter" onClick={() => app.enter()}>
          Enter house <ArrowRight size={20} />
        </button>
      </div>
    </main>
  )
}

function Plan() {
  const { room, world } = app
  const [small, set] = useState(false)
  return (
    <aside className={'plan paper' + (small ? ' small' : '')}>
      {!small && (
        <svg viewBox="-8.45 -7.45 16.9 14.9" aria-label="Floor plan">
          {rooms.map(({ rect: [x, z, x2, z2], id, name }) => (
            <rect
              className="room"
              key={id}
              x={x}
              y={z}
              width={x2 - x}
              height={z2 - z}
              fill={room.id === id ? '#dcc395' : '#e8e4dc'}
              role="button"
              aria-label={'Visit ' + name}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') app.visit(byId(id))
              }}
              onClick={() => app.visit(byId(id))}
            >
              <title>{name}</title>
            </rect>
          ))}
          {[world.furniture, world.walls].map((blocks, i) => (
            <g
              key={i}
              pointerEvents="none"
              fill={i ? '#494945' : '#bdb7aa'}
              stroke={i ? '#494945' : '#ada699'}
              strokeWidth={i ? 0.066 : 0.025}
            >
              {blocks.map(([x, z, X, Z], j) => (
                <rect
                  key={j}
                  x={x}
                  y={z}
                  width={Math.max(0.02, X - x)}
                  height={Math.max(0.02, Z - z)}
                  rx={i ? 0 : 0.05}
                />
              ))}
            </g>
          ))}
          <g id="heading" pointerEvents="none">
            <path d="M0 0 -1.25 -2.16 Q0 -2.84 1.25 -2.16Z" fill="#ac650d" opacity=".29" />
            <circle r=".55" fill="#faf8f3" />
            <circle r=".405" fill="#3d3c33" />
            <path d="M0 -.84 .3 -.34H-.3Z" fill="#3d3c33" />
          </g>
        </svg>
      )}
      <button aria-label={small ? 'Show floor plan' : 'Minimize floor plan'} onClick={() => set(!small)}>
        {small ? <Maximize2 /> : <Minimize2 />} Floor plan
      </button>
    </aside>
  )
}
function Markers() {
  return (
    <div className="markers">
      {app.units.map((u) => (
        <button
          hidden
          id={'pin-' + u.id}
          key={u.id}
          title={u.name}
          aria-label={u.name + ' in ' + byId(u.room).name}
          className={'pin ' + (app.doll ? 'dot ' : '') + (app.active.has(u.id) ? 'awake' : '')}
          onClick={() => app.select(u)}
        >
          <i />
        </button>
      ))}
      <button
        className="pin"
        id="pin-panel"
        hidden
        title="Wall panel"
        aria-label="Wall panel"
        onClick={() => app.menu('panel')}
      >
        <i />
      </button>
      <button
        className="pin"
        id="pin-switch"
        hidden
        title="Bedside switch"
        aria-label="Bedside switch"
        onClick={() => app.menu('note')}
      >
        <i />
      </button>
      {rooms.map((r) => (
        <button key={r.id} id={'pin-room-' + r.id} hidden className="roomlabel" onClick={() => app.visit(r)}>
          {r.name}
        </button>
      ))}
    </div>
  )
}
function Close({ back = false }: { back?: boolean }) {
  return (
    <button
      title="Close"
      aria-label="Close"
      className="close"
      onClick={() => (back ? app.visit(app.room) : app.close())}
    >
      <X />
    </button>
  )
}
function Access() {
  const locked = app.world.locked
  return (
    <button className="access" role="switch" aria-checked={locked} onClick={() => app.privacy()}>
      <span>
        Bedroom entry <strong>{locked ? 'blocked' : 'open'}</strong>
      </span>
      <span className={'switch ' + (locked ? 'on' : '')} />
    </button>
  )
}
function Panel() {
  return (
    <aside className="side paper status">
      <Close />
      <h2>House panel</h2>
      <p>{app.active.size ? app.active.size + ' awake' : 'All units asleep'}</p>
      {app.units.map((u) => (
        <button className="row" key={u.id} onClick={() => app.select(u)}>
          <span>
            {u.name}
            <small>{byId(u.room).name}</small>
          </span>
          <span className={'state ' + (app.active.has(u.id) ? 'lit' : '')}>
            {app.active.has(u.id) ? 'Awake' : 'Asleep'}
          </span>
        </button>
      ))}
      <Access />
    </aside>
  )
}
function UnitCard() {
  const u = app.selected!
  const run = app.active.get(u.id),
    done = app.completed.has(u.id)
  return (
    <aside className="paper side unit">
      <Close back />
      <h2>{u.name}</h2>
      <p>{u.text}</p>
      {u.report && done && (
        <div className="report">
          {u.report.map((v) => (
            <div key={v}>{v}</div>
          ))}
        </div>
      )}
      {u.options && !run && (
        <div className="options">
          {u.options.map((v, i) => (
            <button
              key={v}
              className={app.option === i ? 'chosen' : ''}
              onClick={() => {
                app.option = i
                app.emit()
              }}
            >
              {v}
            </button>
          ))}
        </div>
      )}
      {run ? (
        <>
          <div className="progress">
            <span>{u.phase?.(run.p, run.option) || 'Running cycle'}</span>
            {app.tour < 0 && (
              <button
                title="Playback speed"
                onClick={() => {
                  app.speed = app.speed === 1 ? 2 : app.speed === 2 ? 4 : 1
                  app.emit()
                }}
              >
                <FastForward />
                {app.speed}×
              </button>
            )}
          </div>
          <div className="bar">
            <span style={{ width: run.p * 100 + '%' }} />
          </div>
        </>
      ) : (
        <button className="action" onClick={() => app.run(u, app.option)}>
          <Play />
          {done ? 'Run again' : 'Run cycle'}
          <span>{Math.round(u.duration)} s</span>
        </button>
      )}
    </aside>
  )
}
function Notes() {
  return (
    <aside className="side paper">
      <Close />
      <h2>{app.room.name}</h2>
      <p>{app.room.note}</p>
      {app.room.id === 'bedroom' && <Access />}
      {app.units
        .filter((u) => u.room === app.room.id || (app.room.id === 'dining' && u.id === 'tidy'))
        .map((u) => (
          <button key={u.id} className="row" onClick={() => app.select(u)}>
            {u.name}
            <ArrowRight />
          </button>
        ))}
    </aside>
  )
}
function Help() {
  return (
    <aside className="side paper">
      <Close />
      <h2>Getting around</h2>
      <p>Drag to look around. Tap a clear spot on the floor to move there, or pick a room on the plan.</p>
      <p>
        Use W A S D to walk and the arrow keys to look. Press F to capture the mouse and Esc to release it. On
        a phone, use the thumb control to walk.
      </p>
      <p>
        Open a round marker to watch a unit work. A steady amber light means the shutter can open. When it
        goes dark, the cover is closed.
      </p>
      <button
        className="access"
        role="switch"
        aria-checked={app.bob}
        onClick={() => {
          app.bob = !app.bob
          app.emit()
        }}
      >
        Head movement
        <span className={'switch ' + (app.bob ? 'on' : '')} />
      </button>
      {!app.phone && (
        <button className="action" onClick={() => app.lock()}>
          <Eye /> Mouse look
        </button>
      )}
    </aside>
  )
}
function Day() {
  const next = app.units
    .flatMap((u) => u.schedule.map((t) => ({ t, u })))
    .sort((a, b) => a.t - b.t)
    .find(({ t }) => t > app.time)
  const current = [...app.active.values()][0]?.u
  return (
    <aside className="paper clock">
      <Close />
      <div className="time">
        <button
          aria-label={app.playDay ? 'Pause day' : 'Play day'}
          onClick={() => {
            if (app.time === 1440) app.setTime(360, true)
            app.playDay = !app.playDay
            app.update()
          }}
        >
          {app.playDay ? <Pause /> : <Play />}
        </button>
        <strong>{localTime(app.time)}</strong>
        {current ? (
          <button className="next" onClick={() => app.select(current)}>
            {current.name} awake <ChevronRight />
          </button>
        ) : (
          next && (
            <button className="next" onClick={() => app.setTime(next.t, true)}>
              {next.u.name} · {localTime(next.t)}
              <ChevronRight />
            </button>
          )
        )}
      </div>
      <div className="track">
        <Sun />
        <input
          type="range"
          min="360"
          max="1440"
          step="1"
          aria-label="Time of day"
          value={app.time}
          onChange={(e) => {
            app.playDay = false
            app.setTime(+e.target.value, true)
          }}
        />
        <Moon />
      </div>
    </aside>
  )
}
function Joystick() {
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - rect.left - rect.width / 2,
      y = e.clientY - rect.top - rect.height / 2
    const size = Math.max(31, Math.hypot(x, y))
    app.stick = [x / size, y / size]
    e.currentTarget.style.setProperty('--dx', app.stick[0] * 29 + 'px')
    e.currentTarget.style.setProperty('--dy', app.stick[1] * 29 + 'px')
  }
  return (
    <div
      className="joystick"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onLostPointerCapture={(e) => {
        app.stick = [0, 0]
        e.currentTarget.removeAttribute('style')
      }}
    >
      <i />
    </div>
  )
}
function Controls() {
  const page = app.page,
    units = app.units.filter((u) => u.room === app.room.id)
  return (
    <>
      <Markers />
      <div className="left paper strip">
        <button title="Choose a room" onClick={() => app.menu('rooms')}>
          <MapPin />
          {app.doll ? 'Dollhouse' : app.room.name}
          <ChevronDown />
        </button>
        {!app.doll && (
          <button
            className="icon"
            title="Room notes"
            aria-label="Room notes"
            onClick={() => app.menu('note')}
          >
            <Info />
          </button>
        )}
      </div>
      {page === 'rooms' && (
        <div className="rooms paper">
          {rooms.map((r) => (
            <button key={r.id} className={r === app.room ? 'current' : ''} onClick={() => app.visit(r)}>
              {r.name}
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
      <div className="right paper strip">
        <button
          className="statusbtn"
          aria-label="House panel"
          title="House panel"
          onClick={() => app.menu('panel')}
        >
          <Smartphone />
          <span>{app.active.size ? app.active.size + ' awake' : 'All asleep'}</span>
        </button>
        <button
          className="icon"
          title={app.sound ? 'Mute' : 'Enable sound'}
          aria-label={app.sound ? 'Mute' : 'Enable sound'}
          onClick={() => app.toggleSound()}
        >
          {app.sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button className="icon" title="Help" aria-label="Help" onClick={() => app.menu('help')}>
          <CircleHelp />
        </button>
      </div>
      {page === 'panel' ? (
        <Panel />
      ) : page === 'note' ? (
        <Notes />
      ) : page === 'help' ? (
        <Help />
      ) : (
        app.selected && page !== 'rooms' && <UnitCard />
      )}
      {app.tour >= 0 ? (
        <div className="bottom paper strip tour">
          <button title="Previous" disabled={app.tour === 0} onClick={() => app.guide(app.tour - 1)}>
            <ChevronLeft />
          </button>
          <button
            title={app.paused ? 'Resume tour' : 'Pause tour'}
            onClick={() => {
              app.paused = !app.paused
              app.emit()
            }}
          >
            {app.paused ? <Play /> : <Pause />} {app.tour + 1} / {app.units.length}
          </button>
          <button title="Next" onClick={() => app.guide(app.tour + 1)}>
            <ChevronRight />
          </button>
          <button title="End tour" onClick={() => app.visit(app.room)}>
            End tour
          </button>
        </div>
      ) : (
        <>
          {!app.selected && !app.doll && (
            <>
              <Plan />
              <Joystick />
            </>
          )}
          {!app.selected && (
            <div className="bottom paper strip">
              <button onClick={() => app.overview()}>
                {app.doll ? <Footprints /> : <Box />}
                {app.doll ? 'Walk' : 'Dollhouse'}
              </button>
              <button onClick={() => app.guide()}>
                <Play />
                Guided tour
              </button>
              <button className={page === 'clock' ? 'current' : ''} onClick={() => app.menu('clock')}>
                <Clock3 />
                {app.day ? localTime(app.time) : 'Day mode'}
              </button>
              {!app.doll && units.length > 0 && (
                <button
                  className="wake"
                  aria-label="Wake room"
                  title="Wake every unit in this room"
                  onClick={() => app.wakeRoom()}
                >
                  <Power />
                  <span>Wake room</span>
                </button>
              )}
            </div>
          )}
          {page === 'clock' && <Day />}
        </>
      )}
      {app.note && <div className="toast paper">{app.note}</div>}
      {app.pointer && <i className="reticle" />}
    </>
  )
}
function App() {
  const [, force] = useReducer((x) => x + 1, 0)
  app.emit = force
  useLayoutEffect(() => {
    if (app.ready) app.markers()
  })
  if (!app.entered) return <Landing />
  if (!app.ready)
    return (
      <div className="loading">
        <Logo />
        <span>Opening the house…</span>
      </div>
    )
  return <Controls />
}
if (typeof WebAssembly === 'undefined' || !document.createElement('canvas').getContext('webgl2')) {
  fail('This tour needs WebGL 2 and WebAssembly. Try a recent browser with hardware acceleration enabled.')
} else {
  try {
    app = new Experience(stage)
    root.render(<App />)
    app.init().catch((e) => {
      console.error(e)
      fail('The house could not load. Check your connection and reload this page.')
    })
  } catch (e) {
    console.error(e)
    fail('This browser could not start the 3D view. Enable hardware acceleration and reload.')
  }
}
