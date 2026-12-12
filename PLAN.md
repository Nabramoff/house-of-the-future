# House of the Future

A walkable study of retrofit domestic hardware in 2035. The first view looks north from the entry, across a sitting area to a garden through full-height glazing. The everyday appliances work independently of the added hardware. The default visit starts with shutters and doors shut and no status lights.

## Plan

World units are metres, with x east, y up, z south. The street is south. The 16 × 14 m envelope contains 184.4 m² of conditioned space (about 1,985 ft²) and a 6 × 6.6 m garage. Ceilings are 2.75 m, interior doors about 0.90 m wide, worktops 0.91 m and walking eye height 1.65 m.

| Area | x bounds | z bounds | Access |
| --- | --- | --- | --- |
| Entry | −2.4 to 2 | 2.5 to 7 | Front door x 0, open north |
| Living | −2.4 to 2 | −2.9 to 2.5 | Open to dining and foyer |
| Dining | −2.4 to 3.35 | −7 to −2.9 | Garden side |
| Kitchen | 3.35 to 8 | −7 to −2.9 | Open west, laundry door x 4.9 |
| Walk-in pantry | 6.25 to 8 | −2.9 to 0.4 | Through laundry at z −1.3 |
| Laundry and mudroom | 2 to 6.25 | −2.9 to 0.4 | Garage door x 4.9 |
| Garage | 2 to 8 | 0.4 to 7 | Driveway to south |
| Hall | −3.7 to −2.4 | −0.6 to 7 | Opening to living at z 1.55 and foyer at 4.8 |
| Hall bathroom | −8 to −3.7 | −0.6 to 2.6 | Hall door z 1 |
| Office | −8 to −3.7 | 2.6 to 7 | Hall door z 4.8 |
| Primary bedroom | −5.4 to −2.4 | −7 to −0.6 | Hall door x −3.05 |
| En suite | −8 to −5.4 | −7 to −3 | Bedroom door z −3.75 |
| Closet | −8 to −5.4 | −3 to −0.6 | Bedroom door z −1.65 |

## Hardware

- Entry bench with an internal parcel transfer arm, plus a wall panel mirrored by the phone and bedside controls.
- Two matching tank lids, each with a jointed cleaning arm, sliding camera cover, brush, pad and spray. One tile-front shower niche in the en suite.
- Sink-side appliance garage beside a stock dishwasher for loading and unloading. Fridge door sensor and weight-only pantry liners. The optional prep rail is outside the core installation.
- Oak cabinet for a wheeled tidying arm, pull-out waste bay for a related carrier, and a hamper cabinet with twin laundry arms. The garage has a service wall, tool rack and folding charger.
- The dining table, mudroom bench and office stay free of installed robotics. A mechanical switch restricts bedroom entry. The only live indicator on a unit is a steady amber strip that outlasts the entire open interval.

## Production order

1. Model the architectural shell, test light, scale, movement and openings. Furnish and inspect the rooms. Use original Blender 4.3 geometry, project-made surfaces and licensed CC0 maps where available. Track sources in ASSETS.md. Export optimized GLBs for static assets.
2. Prototype the tank lid and one full cycle with the reusable articulated arm. Inspect shutter and tool contact at close range.
3. Extend the hardware family to the remaining rooms. Use procedural scene graphs for moving parts and tool paths. Keep appliance and mobile states local to their modules.
4. Connect live markers, plan, cutaway, tour, privacy controls and a 06:00 to midnight schedule. Check all query links and transitions.
5. Tune materials, lighting, audio and touch interaction. Verify the production build at its repository base and capture reference frames. Keep git milestones for the shell, first arm, full installation and release. Publish to GitHub Pages via Actions when the repository is writable, then recheck the public build.

## As built

The completed set has eleven units. Parcel locker, tidy unit, sink-side arm, fridge bar, shelf scales, laundry unit, bin carrier, EV charger, two toilet arms and one shower wiper are registered in the tour. The house has thirteen selectable floor regions including the hall, pantry, closet and en suite. A slider controls daylight and can start the scheduled tasks.

The foyer has a blue-grey wall above painted paneling, with a print and a vase of cosmos. The kitchen has inset cream doors, a patterned runner and a bowl of lemons. Low daylight reaches the seating area. These changes follow the supplied walkthrough reference. The reference video is not distributed.

Blender exports the shell, built-ins and soft furnishings in three Meshopt GLBs. The static mesh assets carry baked occlusion in a second UV set. React manages controls, with direct Three.js animation and analytic two-link inverse kinematics for the arms. This keeps collisions, glides, tools and moving props on one simulation clock. The optional prep rail was omitted. Task durations in the tour are compressed. The bed is the laundry handoff point, and a single wide drawer beside the dishwasher receives the clean load.
