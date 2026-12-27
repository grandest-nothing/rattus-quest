# Rattus Quest: how Act I flows

One drawing, one camera, one rat. Nothing cuts and nothing is pinned scene by scene.

| Scroll (u) | What you see | Sir Rattus |
| --- | --- | --- |
| 0 | Night sky, logo, cheese and circles drifting; small eye and arrow | asleep, unseen |
| 1350 | The villa and its lit grate | |
| 1800-3000 | Down through the lamplight; ink strokes turn night into paper | |
| 3000-3500 | Asleep in the hollow book, with the dream and close-up insets | asleep |
| 3820-4300 | Closed eye, a blink, open eye | wakes |
| 4650 | The shelf | steps out from behind the tall book, calm |
| 6000 | Bare paper, inked route | calm |
| 7000 | The casks | calm |
| 8500 | The unrolled map | rushes |
| 10000 | The floor, light running out | calm |
| 11500 | The dark; the Cat King's eye opens | gone |

`1u` is 1/1000 of a desktop screen height. Positions and words live in `src/world.ts`.

- `src/world.ts`: ground line, camera track, captions.
- `src/engine.ts`: the single animation loop (scroll, tilt, walk, captions).
- `src/App.tsx`: the scenery. `src/Ink.tsx`: panels, props, wobbling ink lines.

Rules
- He always faces right, so the earring stays on his right ear.
- Steps are driven by distance, so feet stay with the ground; scrolling up plays them backwards.
- When scrolling stops he ambles on a little by himself, then stands and breathes.
- He rushes on the map, or anywhere if the reader scrolls fast. Pace changes only as a foot lands.
- Captions unroll from the left, then lines slide in 0.2 s apart. They reverse on leaving.
- Reduced motion: no tilt, drift, wobble or ambling; captions appear at once.
