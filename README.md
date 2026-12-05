# Eye Exercise Trainer

An interactive HTML5/JavaScript visual therapy and ocular mobility web application based on [SPEC.md](SPEC.md).

## Features
- **Snake-Trail Major & Minor Spots:** Each movement displays a visible breadcrumb trail of minor spots leading into a major spot, collected sequentially to keep gaze smooth across the full path.
- **9-Phase Max Clinical Routine:** Horizontal sweeps, vertical sweeps, diagonal sweeps, 4-corner perimeter box scan, clockwise & anti-clockwise circular rotations, Figure-8 infinity loops, Near/Far accommodation focus, and a Palming relaxation cooldown.
- **Age & Comfort Profiles:** Tailors screen span, spot size, hit tolerance, Near/Far hold duration, and rest breaks for **Kids (6–17)**, **Adults (18–39)**, **Mid-Life Presbyopia (40–59)**, and **Seniors (60+)**, plus **Dry Eyes / Contact Lenses** and **Motion / Vertigo Sensitive** toggles.
- **20-20-20 Rest Timer:** Background countdown prompting a 20-second far-gaze break every 20 minutes.
- **Gentle Web Audio Chimes:** Optional synthesized chimes (`Sound: On/Off`) signal when eyes-off-screen breaks (Far Gaze, 20-20-20, Palming) complete.
- **Ergonomic Safety:** Between-set blink/relax prompts, head-still posture cues, low-glare dark canvas, and Fullscreen support.

## Running Locally
Open `index.html` directly in any modern web browser, or serve via HTTP:

```powershell
python -m http.server 8080
```
Then open `http://localhost:8080`.
