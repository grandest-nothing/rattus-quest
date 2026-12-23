# Sir Rattus: Quest for Cheese - Motion Audit and Build Plan

Reference: https://santionispirits.com/ (Active Theory, dev; Plan8, audio). Awwwards SOTD + Developer Award.
Purpose: understand how the reference works, then build an original, similar experience about Sir Rattus. Do NOT copy its art, text, fonts or code.

## 1. What the reference is
- A full-screen WebGL experience: the body holds almost no HTML, one canvas renders every scene.
- Told as a scroll-driven ink comic: a hooded saint walks through mist toward a huge red circular door, then reaches the bottles.
- Built on Active Theory's in-house engine (Hydra); custom shaders, particles, post-processing.
- Palette: black ink, cream, strong red accent. Display serif with custom ligatures. Content via Sanity CMS.
- Flow: loader -> age gate -> intro -> scroll story (about 10 acts / 18 named scenes) -> hold-and-pour interaction -> collection.
- Orientation lock message ("rotate your device") on small screens; mute toggle for audio.

## 2. Motion notes
- Scroll-scrubbed animation: timeline progress is tied directly to scroll position, frame by frame.
- Sticky storytelling: the stage stays fixed; scenes change as scroll advances.
- Smooth (inertial) scroll replaces native scroll.
- Parallax depth layers: foreground / mid / background move at different speeds.
- Images are not flat PNGs: characters are meshes with hatching shaders (ink look), lit and masked into comic frames.
- Mist and ambient particles keep the scene alive between scroll events.
- Scroll also triggers the music score (Plan8), so audio is part of the choreography.

## 3. Pointer notes
- Custom cursor replaces the OS cursor.
- Hold-and-move prompts: press and hold, drag to advance (a hand draws forward); hold-and-pour at the end.
- Cursor drives a fluid/ink-like effect and draggable nodes in the scene.
- Mobile equivalent: touch-and-hold / drag.

## 4. Our concept: Sir Rattus
Black-and-white woodcut/ink look with a cheese-yellow accent (instead of red). Sir Rattus, a knightly rat with a tiny sword and cape, crosses a sewer, a moonlit rooftop, a cellar and a mousetrap maze to a giant cheese wheel (replaces the red door).

### Proposed acts
1. Loader: cheese wheel being nibbled to 100%.
2. Gate: "Are you brave enough?" (Yes / No -> humorous Denied screen).
3. Sewer: Sir Rattus walks in; mist and drips; parallax pipes.
4. Rooftop: moon, pigeons, cape in wind; cursor moves a lantern light.
5. Cellar: hold-to-push a heavy door; cursor reveals shelves by light.
6. Trap maze: scroll-scrubbed dodges; snap-trap gags.
7. Cat guardian: hold-and-move to sneak past.
8. The Great Wheel: giant cheese door opens; hold-to-slice.
9. Finale: Sir Rattus feasts; credits; replay.

## 5. Recommended stack
- Vite + React (or Next.js) + TypeScript.
- Three.js (optionally react-three-fiber) for the canvas; custom GLSL for ink/hatching, paper grain, mist.
- GSAP + ScrollTrigger (scrub: true) for scroll timelines; Lenis for smooth scroll, driven from the GSAP ticker.
- Zustand for global state (phase, scroll progress, audio, act).
- Howler.js or Web Audio for music/SFX, with a mute toggle.
- Optional: Sanity or a plain content/site.ts for all copy.
- Tier plan: Tier 1 = DOM + GSAP + SVG/PNG layers (fast to ship). Tier 2 = Three.js scenes with shaders.

## 6. Implementation recipes
- Smooth scroll: Lenis; lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0).
- Scroll-scrub: one master timeline per act, pinned section, scrub: 1 for slight lag.
- Shared progress: store scroll progress (0-1) and uniform uProgress for shaders.
- Parallax: layers with data-speed; translateY = scroll * speed; Z offsets in 3D.
- Ink look: grayscale + hatching by light intensity in the fragment shader, noise paper texture, panel masks via stencil or CSS clip-path.
- Custom cursor: lerped follower (position += (target - position) * 0.15) via requestAnimationFrame; states: default, hover, hold, drag.
- Hold interaction: pointerdown starts a 0-1 tween while held, releases back; progress drives animation/shader uniform.
- Pointer in shader: pass normalized mouse (smoothed) as uMouse; use for light, ripples, ink trails.
- Audio: start after the gate click (browser autoplay rules); crossfade stems by act.
- Loader: preload via LoadingManager; show real progress.

## 7. Requirements and polish
- prefers-reduced-motion: show final states, disable parallax and smooth scroll.
- Mobile: handle touch, orientation, and lower DPR (cap at 1.5-2); fall back to Tier 1 on weak GPUs.
- Performance: compress textures (KTX2), Draco meshes, lazy-load acts, dispose geometries.
- Accessibility: keyboard skip, visible focus, text alternative for story, mute persisted.

## 8. Assets to produce
- Sir Rattus illustration set (walk, jump, sneak, feast) as layered PSD/SVG; export PNG/WebP layers or meshes.
- Backgrounds per act (3 depth layers each), cheese wheel, traps, cat.
- Display typeface choice (open license), cursor states, SFX and score.

## 9. Suggested repo structure
```
src/
  app/ (layout, page, globals.css tokens)
  components/ overlay (Loader, Gate, Chrome), acts/, primitives/ (SplitText, Cursor)
  lib/ scroll.ts (Lenis+GSAP), store.ts (zustand), audio.ts
  shaders/ ink.frag, mist.frag, cursor.frag
  content/site.ts
public/assets/
```

## 10. Milestones
1. Scaffold, tokens, loader, gate.
2. Smooth scroll + pinned act framework + progress store.
3. Custom cursor + hold interaction.
4. Acts 3-5 with parallax (Tier 1).
5. Acts 6-9, audio.
6. Ink shaders / WebGL upgrade.
7. Mobile, reduced motion, performance pass, deploy.

## 11. Caveat
The live site renders in WebGL, so exact code and shader values are not visible in the DOM; sections 2-3 combine public breakdowns (Awwwards, WebGPU showcase, whatthefrontend) with observed behaviour. Verify by inspecting in DevTools / Spector.js when building.
