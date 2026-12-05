# Eye Exercise Trainer

An interactive HTML5/JavaScript visual therapy and ocular mobility web application based on [SPEC.md](SPEC.md).

## Features
- **Snake-Trail Major & Minor Spots:** Each movement displays a visible breadcrumb trail of minor spots leading into a major spot, collected sequentially to keep gaze smooth across the full path.
- **Up to 10-Phase Clinical Routine:** Horizontal sweeps, vertical sweeps, diagonal sweeps, 4-corner perimeter box scan, Radial Star Reset (`✳`, for 4–8h / 8+h screen users), clockwise & anti-clockwise circular rotations, Figure-8 infinity loops, Near/Far accommodation focus, and a Palming relaxation cooldown.
- **Daily Screen-Time Intensity Selector:** Choose **Light (`<4h`)**, **Moderate (`4–8h`)**, or **Heavy / Intense (`8+h` for software engineers & heavy mobile users)** before starting to unlock Radial Star Resets, deeper cycles, longer Far-Gaze/Palming recovery, and automatic 20-20-20 timer activation.
- **Age & Comfort Profiles:** Tailors screen span, spot size, hit tolerance, Near/Far hold duration, and rest breaks for **Kids (6–17)**, **Adults (18–39)**, **Mid-Life Presbyopia (40–59)**, and **Seniors (60+)**, plus **Dry Eyes / Contact Lenses** and **Motion / Vertigo Sensitive** toggles.
- **Custom Cursor Size (Home Screen):** Choose **Small (`16 px`)**, **Medium (`28 px`, default)**, or **Big (`44 px`, elderly-friendly)** with live size previews for effortless tracking across minor and major spots.
- **20-20-20 Rest Timer:** Background countdown prompting a 20-second far-gaze break every 20 minutes.
- **Gentle Web Audio Chimes:** Optional synthesized chimes (`Sound: On/Off`) signal when eyes-off-screen breaks (Far Gaze, 20-20-20, Palming) complete.
- **Ergonomic Safety:** Between-set blink/relax prompts, head-still posture cues, low-glare dark canvas, and Fullscreen support.

## Running Locally
Open `index.html` directly in any modern web browser, or serve via HTTP:

```powershell
python -m http.server 8080
```
Then open `http://localhost:8080`.
