# Rattus Quest: how Acts I to III flow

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
| 11500 | The dark; the Cat King's eye opens | small lamp glow |
| 12110-12950 | Beneath the eye | stops |
| 13800 | "The Cat King's Threshold", then ink strokes back to paper | calm |
| 15000 | A fallen quill, used as a ramp | climbs |
| 16880-18200 | The scriptorium; King Barnaby sits, nods, points | stops |
| 19300-20900 | The drain | rushes |
| 21000-22500 | The sewer, opening on a sunset | calm |
| 23000 | "The Port of Barter and Broken Glass" | calm |
| 24900-25560 | The harbour cracks into shards; thieves run through | startled |
| 25600-26900 | The route breaks into loose dashes | rushes after them, then slows |
| 27700 | The glassblower's shop | calm |
| 28700-30100 | The dusty flask clears as he works | polishes |
| 31700 | Salt and a gold sun; Act IV is still to be drawn | stands |

`1u` is 1/1000 of a desktop screen height. Positions and words live in `src/world.ts`.

- `src/world.ts`: ground line, camera track, captions.
- `src/engine.ts`: the single animation loop (scroll, tilt, walk, captions).
- `src/App.tsx`: the scenery. `src/Ink.tsx`: panels, props, wobbling ink lines.

Rules
- He always faces right, so the earring stays on his right ear.
- Steps are driven by distance, so feet stay with the ground; scrolling up plays them backwards.
- When scrolling stops he ambles on a little by himself, then stands and breathes.
- He rushes on the map, down the drain and after the thieves, or anywhere if the reader scrolls fast. Pace changes only as a foot lands.
- Captions unroll from the left, then lines slide in 0.2 s apart. They reverse on leaving.
- At a stop (`STOPS` in `world.ts`) he holds his place while the scene plays with the scroll.
- The header is full width once the logo leaves, then folds into a centred pill that returns to the top.
- Pictures marked `data-src` load shortly before the camera reaches them.
- Reduced motion: no tilt, drift, wobble or ambling; captions appear at once.
