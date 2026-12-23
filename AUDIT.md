# Sir Rattus: Quest for Cheese - Motion Audit and Build Plan

Reference: https://santionispirits.com/ (Active Theory, dev; Plan8, audio). Awwwards SOTD + Developer Award.
Purpose: Detailed motion and architectural audit of the comic-scroll experience, customized for **Rattus Quest** (Italian Renaissance alchemy woodcut aesthetic).

---

## 1. Video and Reference Motion Breakdown

### Panel-to-Panel Scrollytelling Transitions
- **Sticky Stage with Vertical Panel Push:** Each panel occupies the full viewport height or a pinned sub-frame. As the user scrolls, the active panel remains pinned while internal animation scrubs. Once the scene's internal choreography completes, the incoming panel slides up from below, overlapping or pushing the preceding frame.
- **Micro-Detail Vignettes:** Inset picture-in-picture frames float at offset corners (e.g., close-ups of bare feet walking on cross-hatched ground or hands adjusting garments). These inset frames translate with independent parallax velocity (`data-speed="1.2"` vs `data-speed="1.0"`).
- **Camera Angle Transitions (2D Side-Scroll to 3D Low-Angle Vista):**
  - Starts as an architectural 2D profile view (protagonist walking horizontally across mist).
  - Transitions into an extreme low-angle, over-the-shoulder perspective looking up stone steps toward a monolithic portal with an imposing sphere suspended above.
  - The camera glides forward and downward along a 3D spline as the hero climbs toward the portal.
- **Focus and Radiating Lines:** In epiphany moments, radial ink hatch marks burst from behind the subject's silhouette, synced to scroll scrub.

---

## 2. Visual & Design System

- **Art Style:** Italian Renaissance master sketches (Leonardo da Vinci / Albrecht Dürer pen-and-ink engraving and crosshatching).
- **Color Hierarchy:**
  - **Primary Base:** Deep near-black ink (`#0e0d0b`).
  - **Secondary:** Aged yellowed parchment / sepia paper (`#f2ebd9`).
  - **Tertiary Accent:** Golden cheese yellow (`#e5a93c` / `#f4c430`) used selectively for the glowing cheese relic, alchemical runes, and lantern light.
- **Typography:**
  - **Display:** Blackletter old-style typeface (e.g., UnifrakturMaguntia or Cloister Black).
  - **Body / Captions:** Old-style calm Renaissance serif (e.g., EB Garamond or Cormorant Garamond) set in clean rectangular ink-bordered dialogue boxes.
- **Header:**
  - Minimal sticky navigation featuring the clean wordmark **"Rattus Quest"**.
  - Dynamic glass-morphism backdrop blur (`backdrop-filter: blur(12px)`) that fades in smoothly upon passing the initial scroll threshold.

---

## 3. Pointer & Interaction Model

- **Lantern / Alchemical Candle Light Cursor:**
  - The default state of unvisited comic scenes is shrouded in dark ink wash.
  - The cursor operates as an ambient light source (custom GLSL fragment shader).
  - Moving the pointer over dark panels illuminates the canvas within a soft radial falloff, unveiling intricate crosshatching and aged parchment grain beneath.
- **Hold & Drag Interactions:**
  - Crucial plot gates (e.g., opening cellar vaults, turning alchemical keys) require the user to hold down the pointer to charge a progress ring before the scroll timeline unlocks.

---

## 4. Technical Architecture & Tech Stack

- **Framework:** Vite + React + TypeScript.
- **Canvas / 3D:** Three.js / React Three Fiber.
- **Shader Pipeline:**
  - Crosshatching post-processing shader (tonal density mapped to light intensity).
  - Paper grain noise texture overlay.
  - Radial mouse-driven illumination mask uniform (`u_mouse`, `u_light_radius`).
- **Scroll Engine:**
  - GSAP ScrollTrigger (with `scrub: 1` for fluid momentum).
  - Lenis for smooth inertial scrolling bound to GSAP ticker.
- **State Management:** Zustand for tracking active acts, scroll progress, audio stems, and interaction gates.
- **Audio:** Howler.js for ambient sewer drips, wind, paper rustling, and dynamic orchestral soundtrack crossfades.

---

## 5. Milestone Implementation Roadmap

1. **Sprint 1: Scaffold & Layout:** Setup Vite + TypeScript + Tailwind, Lenis smooth scroll, and sticky glassmorphic "Rattus Quest" header.
2. **Sprint 2: Panel Scroll System:** Build the pinned multi-panel container with GSAP ScrollTrigger scrub matching the reference video pacing.
3. **Sprint 3: Shaders & Lighting:** Implement the paper texture canvas and lantern-cursor shader revealing paper underneath ink shadows.
4. **Sprint 4: 3D Camera & Spline Path:** Implement the transition from 2D profile walk to 3D low-angle staircase vista toward the Great Vault.
5. **Sprint 5: Story & Assets Integration:** Embed character art, dialogue boxes, and sound design across all 8 acts.
