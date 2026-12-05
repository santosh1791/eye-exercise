# Eye Exercise Trainer (Ocular Motion & 20-20-20) — Application Specification

## 1. Purpose & Clinical Rationale
**Eye Exercise Trainer** is a standalone, browser-based HTML5/JavaScript visual therapy and digital eye-strain relief web application. It turns doctor-recommended extraocular muscle, accommodation, and relaxation exercises into an intuitive, snake-like interactive cursor game.

By guiding the user's cursor—and therefore their gaze—along precise geometric paths using trails of **minor spots** leading into **major spots**, the app ensures smooth pursuit eye movements across the full visual field rather than uncontrolled jumping (saccades).

> **Medical Disclaimer:** Built for general eye relaxation and ocular mobility practice. Users should keep their **head still** and move **only their eyes**, blink naturally, and stop immediately if they experience dizziness, headache, or eye pain. Not a substitute for professional ophthalmological or optometric care.

---

## 2. Core Gameplay & Spot Mechanics ("Snake-Trail" Guidance)

### 2.1 Major Spots & Minor Spots
Each exercise movement is broken into sequential segments (arcs or sweeps). Every segment renders:
- **Minor Spots (Breadcrumb Trail):** A visible chain of smaller colored pellets distributed evenly along the exact straight line, perimeter edge, curve, or circular arc of the current segment—similar to pellets in a Snake/Pac-Man path.
- **Major Spot (Segment Destination):** A larger, distinct target orb positioned at the end/cardinal anchor of the segment.

### 2.2 Sequential Collection Rule
1. **All minor spots** on the current active segment are visible simultaneously so the user can see the upcoming trajectory.
2. **Strict Sequential Order:** Minor spots must be collected in order (`0 → 1 → 2 → … → N - 1`).
   - **Next Active Minor Spot:** Highlighted with a brighter core and subtle pulsing ring so the user immediately sees the next target along the path.
   - **Queued Minor Spots:** Visible at softer opacity along the arc to show the path ahead.
   - **Collected Minor Spots:** Trigger a brief pop/fade animation and extend a glowing snake-like cursor trail behind the pointer.
3. **Major Spot Activation:** The Major Spot stays visually "locked" (dimmed outline / progress ring) until the final minor spot on that segment is collected. Once all minor spots are cleared, the Major Spot illuminates and unlocks; moving the cursor onto it completes the segment and spawns the next arc/sweep.
4. **Anti-Shortcut Benefit:** Because minor spots enforce ordered traversal along the curve, the user cannot cut straight across the screen during circular, perimeter, or Figure-8 exercises—their eyes are guided smoothly through the full prescribed path.

---

## 3. Exercise Routine & Modes

Users can run the **Full Guided Doctor Routine** (auto-sequencing through Phases 1–9 with rest prompts between sets), select any **Single Exercise** individually, or launch the **20-20-20 Rest Timer Mode**.

### 3.1 Full Guided Routine Phases (Up to 10-Phase Intense Routine)
All spatial paths dynamically scale to **~85–90% of the active viewport/fullscreen dimensions** (with safe HUD margins, further adjusted by the selected **Age**, **Daily Screen Time**, and **Comfort Profile**) so the eyes stretch across a safe, personalized range of motion.

1. **Phase 1 — Horizontal Sweeps (Left ↔ Right)**
   - Path across the horizontal midline (`y = 50%`), alternating Left-to-Right and Right-to-Left (3 cycles; 4 in Intense mode unless safety-capped).
2. **Phase 2 — Vertical Sweeps (Top ↔ Bottom)**
   - Path along the vertical midline (`x = 50%`), alternating Top-to-Bottom and Bottom-to-Top (3 cycles; 4 in Intense mode unless safety-capped).
3. **Phase 3 — Diagonal Sweeps (`↘↖` and `↙↗`)**
   - Top-Left ↔ Bottom-Right, followed by Top-Right ↔ Bottom-Left (2 cycles).
4. **Phase 4 — 4-Corner Perimeter Box (`┌ ┐ ┘ └`)**
   - Traces the outer edges and extreme corners of the screen: Cycle 1 clockwise (`Top-Left → Top-Right → Bottom-Right → Bottom-Left → Top-Left`) and Cycle 2 counter-clockwise (`Top-Left → Bottom-Left → Bottom-Right → Top-Right → Top-Left`).
5. **Phase 5 — Radial Star Reset (`✳` — Added for 4–8h & 8+h Screen Time, or Standalone)**
   - Breaks near-screen "tunnel vision" by guiding gaze from the **center anchor** radially out to all **8 compass extremes** (`N, NE, E, SE, S, SW, W, NW`) and back to center (1 cycle = 8 spokes for Moderate `4–8 hrs`; 2 cycles for Intense `8+ hrs` unless safety-capped).
6. **Phase 6 — Clockwise Circular Rotation (CW)**
   - Large elliptical/circular perimeter path divided into 4 quadrant arcs with **Major Spots** at **12, 3, 6, and 9 o'clock** (returning to 12) and curved minor-spot trails between each quadrant (3 rotations; 4 in Intense mode unless safety-capped).
7. **Phase 7 — Anti-Clockwise Circular Rotation (CCW)**
   - Same perimeter path in reverse direction (**12 → 9 → 6 → 3 → 12 o'clock**) to balance extraocular muscle engagement (3 rotations; 4 in Intense mode unless safety-capped).
8. **Phase 8 — Figure-8 (Infinity Loop `∞`)**
   - Parametric lemniscate curve spanning left and right visual fields with **Major Spots** at the left extremum, center crossover, and right extremum, connected by smooth curved minor-spot trails (3 loops; 4 in Intense mode unless safety-capped).
9. **Phase 9 — Near / Far Focus & Accommodation Relief**
   - Alternates (2 cycles; 3 in Intense mode unless safety-capped) between:
     - **Near Focus (8–14s):** A central pulsing target on screen that the user tracks and keeps sharply in focus while holding the cursor inside the focal ring.
     - **Far Focus Cue (20–25s):** Guided prompt instructing the user to look away from the screen at an object **20 feet (6 meters) away** to relax ciliary muscles, ending with an optional gentle chime.
10. **Phase 10 — Palming Cooldown (15–30s)**
    - Guided relaxation finale: prompts the user to rub their palms together until warm, close their eyes, and gently cup their palms over closed eyelids without pressing on the eyeballs, sounding a calm completion chime when finished.

### 3.2 Dedicated 20-20-20 Rest Timer Mode
- Independent or background timer following the clinical **20-20-20 rule**:
  - **Work Interval:** 20-minute countdown (plus quick-test presets such as 1m / 5m / 20m) shown unobtrusively in the HUD.
  - **Rest Trigger:** Automatically pauses any active exercise and displays a calm 20-second full-overlay break prompting the user to **look 20 feet away and blink slowly**, sounding a gentle chime when the 20 seconds complete.

---

## 4. Age-Specific & Comfort Profiles

Clinically, extraocular muscle geometry does not differ by gender, whereas **age**, **dry-eye susceptibility**, and **vestibular sensitivity** meaningfully change optimal pacing, range of motion, and rest intervals. The app provides an **Age Group** selector plus two **Comfort Toggles** (synced between the Welcome screen and HUD, and saved in `localStorage` when available):

### 4.1 Age Profiles
1. **Kids & Teens (`6–17`):**
   - Shorter routine (`0.67×` cycles, e.g., 2 cycles instead of 3) to maintain focus, larger spot/hit radii (`+8 px` hit forgiveness), `5 s` between-set breaks, `8 s` Near Focus, `15 s` Palming, and an outdoor/20-20-20 reminder.
2. **Adults (`18–39` — Standard):**
   - Default 9-phase max routine (`1.0×` viewport span, `6 s` rest breaks, `10 s` Near Focus, `20 s` Far Gaze, `20 s` Palming).
3. **Mid-Life (`40–59` — Presbyopia Care):**
   - Slightly larger spots (`+4 px` hit tolerance), warmer high-contrast tones, **`8 s` blink breaks**, and extended **`14 s` Near Focus** hold so an aging lens has comfortable time to accommodate.
4. **Seniors (`60+` — Gentle Mobility):**
   - Narrower comfortable screen span (`0.78×` usable range to prevent extreme-corner strain/dizziness), reduced cycle counts (`0.67×`), larger low-glare warm targets (`+8 px` hit tolerance), **`10 s` extended rest breaks**, and a medical caution reminder for glaucoma, vertigo, or recent eye surgery.

### 4.2 Daily Screen Time Intensity Selector
Heavy screen users (software engineers, gamers, students, and heavy mobile/phone users) experience deeper accommodative lock-up, incomplete blinking, and central tunnel vision. Users select their daily screen exposure before starting (and can switch anytime in the HUD):
- **Light (`< 4 hrs/day`):** Standard 9-phase routine (`starScan` omitted unless launched standalone).
- **Moderate (`4–8 hrs/day`):** Adds **Phase 5: Radial Star Reset** (1 cycle = 8 compass spokes) and extends Far Gaze to `25 s`.
- **Heavy / Intense (`8+ hrs/day` — Engineers, Gamers & Heavy Mobile):**
  - Activates the **10-phase Intense Screen-Recovery Routine**:
    - Includes **2 cycles of Radial Star Reset** (`1` if Senior/Motion-Safe) to relieve center-screen tunnel vision.
    - Adds **`+1` cycle** to core sweeps/rotations/Figure-8/Near-Far (capped safely when `Senior 60+` or `Motion Sensitive` is active).
    - Extends **Far Gaze (`+5 s` → `25 s`)** and **Palming Cooldown (`+10 s` → `30 s`)** for deeper ciliary & optic nerve recovery.
    - Automatically activates the **20-20-20 work/rest timer** when starting a Heavy routine (if not already running) unless stopped by the user.

### 4.3 Comfort / Symptom Toggles
- **Dry Eyes / Contact Lenses:** Adds `+2 s` to between-set blink breaks, dims harsh spot glow slightly (`0.85×` alpha), and surfaces mid-phase **"Slow Full Blink"** reminders.
- **Motion / Vertigo Sensitive:** Caps viewport span to `0.76×` and limits `circleCW`, `circleCCW`, and `figure8` to `1` gentle cycle with tighter radius (`0.85×`) to minimize dizziness.

### 4.4 Home-Screen Cursor Size Selector (`Small`, `Medium`, `Big`)
To make carrying the cursor smoothly across every minor spot toward each major spot effortless (especially for older adults or users with visual fatigue), the Welcome / Home screen displays all three custom cursor sizes side-by-side with live scaled dot previews and pixel dimensions:
- **Small (`16 px` diameter / `8 px` radius):** Compact precision cursor.
- **Medium (`28 px` diameter / `14 px` radius — Default):** Larger, high-visibility glowing orb + center crosshair dot for easy tracking.
- **Big (`44 px` diameter / `22 px` radius — Elderly-Friendly):** Extra-large glowing guide cursor with expanded hit reach so touching spots along the trail feels effortless.
- **Canvas Rendering:** On the active exercise canvas (`cursor: none`), the app renders the custom cursor at the selected pixel size alongside a proportionally tapered glowing snake trail, and adds cursor-radius hit reach (`+0 px` Small, `+6 px` Medium, `+14 px` Big) on top of the active profile's hit radius. Cursor size is chosen on the home screen only (and persisted in `localStorage`).

---

## 5. Safety, Ergonomics & UI Controls

### 5.1 Gentle Web Audio Chimes (`Sound: On / Off`)
- Uses the browser's built-in **Web Audio API** (zero external audio files) with a HUD mute/unmute toggle (`Sound: On` by default).
- Plays soft tactile cues on spot/segment completion and a clear soothing **double-bell chime** whenever an eyes-off-screen timer (**20-20-20 break**, **Far-Gaze**, **Palming**, or **between-set rest**) finishes—so users do not need to peek back at the screen prematurely.

### 5.2 Between-Set Blink & Rest Prompts
- Between exercise phases, the app pauses for a **profile-adjusted Blink & Rest Cue (`5–12 s`)**:
  - Reminds the user: *"Keep your head still — move only your eyes. Blink 3–5 times slowly."*
  - Shows a countdown ring plus **Continue Now** and **Pause** buttons.

### 5.3 Fullscreen Mode Toggle
- Dedicated **Fullscreen** button in the top HUD calling `document.documentElement.requestFullscreen()` (with graceful fallback/exit handling).
- Automatically recalculates viewport bounds and regenerates the current segment's spot coordinates on resize/fullscreen transition so spots never clip off-screen.

### 5.4 Eye-Friendly Visual Design & HUD
- **Low-Glare Dark Canvas (`#0b0f19`):** Minimizes screen brightness strain while keeping colored spots crisp and easy to track.
- **Head-Still Posture Guide:** Subtle center crosshair reference anchor and header reminder.
- **HUD & Completion Summary:** Mode selector (Full 9-Phase Routine or any individual phase), Age Profile selector, `Phase`, `Cycle`, `Spots`, `Time`, `20-20-20` timer widget, `Sound` toggle, `Pause/Resume`, `Restart`, `Fullscreen`, and final session summary.

---

## 6. Technical Architecture & File Structure
Pure client-side web application with zero external build tools or server dependencies—runs directly by opening `index.html` in any modern desktop browser (or via a static HTTP server).

- `index.html` — Semantic layout, top HUD bar, mode/exercise selector, between-set rest overlay, 20-20-20 break modal, and full-viewport `<canvas>`.
- `styles.css` — Low-glare dark ergonomic theme, HUD styling, responsive layout, and smooth modal transitions.
- `exercises.js` — Parametric path generators (`horizontal`, `vertical`, `diagonal`, `boxScan`, `starScan`, `circleCW`, `circleCCW`, `figure8`, `nearFar`, `palming`) plus `AGE_PROFILES` and `SCREEN_PROFILES` returning viewport-scaled `{ minorSpots[], majorSpot }` segments and phase metadata.
- `game.js` — `requestAnimationFrame` canvas render loop, sequential minor-to-major hit detection, glowing snake cursor trail, Web Audio chime synthesizer, rest-break & 20-20-20 timer state machine, and Fullscreen API integration.
- `README.md` — Project overview and local run instructions.
