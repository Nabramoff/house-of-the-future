# House of the Future

[Enter the house](https://nabramoff.github.io/house-of-the-future/) · [Dollhouse](https://nabramoff.github.io/house-of-the-future/?view=dollhouse) · [Guided tour](https://nabramoff.github.io/house-of-the-future/?tour=1)

A walkable study of a single-storey home in 2035. Eleven pieces of retrofit equipment share a simple rule. The amber strip comes on before a cover opens and goes dark after it closes.

![A view across the living room to the garden](public/house.jpg)

## Visit

- Drag to turn, click a clear spot on the floor to glide, or choose a room from the floor plan. On touch screens, walk with the thumb control and drag elsewhere to turn.
- Walk with WASD. Turn with the arrow keys or press F for captured mouse look. Esc releases the mouse or closes the current card. M switches to the roofless view.
- Select a round marker or choose a unit from the phone panel. Run a cycle and use the speed button to change playback. Select Load or Unload on the sink-side arm. The room power button starts all the units installed in that room.
- Open the room notes for details. The panel and the bedside switch can block laundry access to the bedroom. The switch can change when the unit is home.
- Use Day mode to move the sun and run a schedule from 6 am to midnight. Tap the upcoming task to jump to it. The first visit starts with all units asleep and audio muted.
- The guided tour opens each card and automatically demonstrates the unit. Use the arrows to skip ahead or go back.

## Share a view

| Query | Opens |
| --- | --- |
| [room=kitchen](https://nabramoff.github.io/house-of-the-future/?room=kitchen) | Kitchen at standing height |
| [unit=toilet-arm](https://nabramoff.github.io/house-of-the-future/?unit=toilet-arm) | Tank lid and cycle controls |
| [unit=sink-arm](https://nabramoff.github.io/house-of-the-future/?unit=sink-arm) | Dishwasher and roll-front cabinet |
| [view=dollhouse](https://nabramoff.github.io/house-of-the-future/?view=dollhouse) | Roof removed, room links and device indicators |
| [tour=1](https://nabramoff.github.io/house-of-the-future/?tour=1) | Guided visit |
| [time=10:30](https://nabramoff.github.io/house-of-the-future/?time=10:30) | The morning cleaning schedule |

Room IDs are `entry`, `living`, `dining`, `kitchen`, `pantry`, `laundry`, `garage`, `hall`, `bathroom`, `bedroom`, `ensuite`, `closet` and `office`. Unit IDs are `parcel`, `tidy`, `sink-arm`, `fridge`, `pantry-scales`, `laundry`, `bins`, `charger`, `toilet-arm`, `ensuite-toilet` and `shower`. The address follows room and unit selections. A shared room opens at its designed camera position.

## Develop

Use Node.js 22.12+ or 24 with npm. The web build uses the committed GLBs and local maps. It does not run Blender or contact asset hosts.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Open the printed URL including `/house-of-the-future/`. The site needs WebGL 2 and WebAssembly. The production directory is `dist/`. The Pages workflow tests, builds and publishes on pushes to `main`. If the repository is renamed, update the Vite base and Open Graph address. In GitHub Pages settings choose GitHub Actions as the source.

## Scene and interaction

React handles the panels and tour controls. Direct Three.js animation keeps camera interpolation and the shared arm rig on the same frame clock. Stationary views render on demand. Active tasks refresh shadow maps at a reduced rate. Device pixel ratio is capped by viewport area. A circular footprint moves against the same wall and furniture rectangles used for the floor plan. Floor hops search a 10 cm grid, then simplify the waypoints with clearance tests.

The shared hardware lives under `src/units/hardware/`. Add a folder at `src/units/<name>/` and export `create(ctx: Context): Unit[]` from its `index.ts`. The application discovers it at build time. Define the marker, text, room, schedule, camera and normalized timeline using `src/types.ts`. Set both endpoints to physically closed and dark. The service fixtures expose washer and dryer controls before the mobile modules are created. Add a unique ID to the tour order for explicit placement and update the expected unit count in the tests.

See [PLAN.md](PLAN.md) for dimensions and design decisions, and [ASSETS.md](ASSETS.md) for sources, licenses and regeneration. Run `npm run models` to regenerate the Blender exports and baked occlusion. The landing image and sharing crop come from `blender -b -P blender/cover.py`. The script header documents a separate denoiser option for Blender builds that omit OpenImageDenoise.

## Simulation limits

The hardware is conceptual. All sensor readings and grocery lists are simulated locally. The site requests no camera or microphone access. Cycles use authored object paths and compress washing, charging and other long waits. Soft goods deform along keyframes. The floor plan and collision shapes approximate furniture outlines, and animated demonstrations can cross the visitor's path. Desktop and mobile frame rates depend on the device and browser.
