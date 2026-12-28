# Rattus Quest: how the eight acts flow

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
| 32500 | The gold sun, cracked salt | calm |
| 34500 | Night comes over the page in ink strokes; hot-paws inset | calm |
| 35500-35900 | The donkey waits | runs and leaps on |
| 35900-40000 | The camera steps back; moon, ridge and stars drift slowly; a cheese palace shimmers and dissolves | rides |
| 40000-40600 | The fig tree, the first green thing | leaps off |
| 40800-42600 | Down a root into the dark | climbs down, lamp glow |
| 42600-44000 | The well, still undrawn; the pointer's lantern finds its colour | calm |
| 44000-47200 | Guinneli; colour floods in, paws inset, lilies open one by one | stops, offers a paw |
| 49200-50400 | A green bank | climbs |
| 51200 | A door in the edge of the dark, "The Master Alchemist" | calm, lamp glow |
| 54350-57750 | The forge: the fire throws his shadow as a giant cat; the fear goes into the crucible, the shadow shrinks to his own size, the lead stone turns gold | stops, holds out a paw |
| 58800-61500 | A mountain path, "The Voice of the Wind" | climbs |
| 63950-65950 | The storm; two guards block him, he asks the wind, rays burst all round, the guards are blown away | stops, eyes closed, arms open |
| 66500-67600 | The cliff | rushes, leaps |
| 67600-72900 | The camera steps back; storm strokes give way to paper, and the country he crossed passes below | flies |
| 73500 | "The Return to the Roots": the villa by day | lands, calm |
| 76050-77400 | Under the old tree the soil clears away; the golden wheel glows in the roots | digs |
| 77400-78400 | The wheel rises, gold fills the page | watches |
| 78550-79450 | The last frame; "Walk it again" | sits and eats |
| after | An empty screen of the same paper (`#after-story` in `src/App.tsx`), free for new content | |

`1u` is 1/1000 of a desktop screen height. Positions and words live in `src/world.ts`.

- `src/world.ts`: ground line, camera track, captions.
- `src/engine.ts`: the single animation loop (scroll, tilt, walk, captions).
- `src/App.tsx`: the scenery of Acts I to III. `src/Desert.tsx`: Acts IV and V, and the ground strips. `src/Finale.tsx`: Acts VI to VIII. `src/Ink.tsx`: panels, props, wobbling ink lines.

Rules
- He always faces right, so the earring stays on his right ear.
- Steps are driven by distance, so feet stay with the ground; scrolling up plays them backwards.
- When scrolling stops he ambles on a little by himself, then stands and breathes.
- He rushes on the map, down the drain and after the thieves, or anywhere if the reader scrolls fast. Pace changes only as a foot lands.
- Captions unroll from the left, then lines slide in 0.2 s apart. They reverse on leaving.
- In the well, the forge and the Voice of the Wind the words play as a list (`src/dialogue.ts`): each line opens in turn, stays long enough to read, and none is skipped, even on a fast scroll. Scrolling back plays them in reverse.
- The two guards fade out as their flight ends (`src/fadeGuards.ts`).
- At a stop (`STOPS` in `world.ts`) he holds his place while the scene plays with the scroll.
- The header is a drop hanging from the top edge. It greets as a pill for two seconds, then closes. Hover, tap or focus opens it; pressing the open pill returns to the top.
- He is never without ground, except in flight: `src/Desert.tsx` lays strips between drawings (`src/paths.json`), baked along the same curve as `ground()`. Change that curve and the strips must be baked again.
- On the salt and in flight the camera scale comes from `zoomAt()`; captions keep their size. A leap always finishes, even if the reader stops scrolling.
- Pictures marked `data-src` load shortly before the camera reaches them.
- Reduced motion: no tilt, drift, wobble or ambling; captions appear at once.
