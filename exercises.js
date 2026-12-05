/**
 * Parametric clinical eye exercise definitions and viewport-scaled path generators.
 * Each segment produces a visible trail of sequential minor spots leading to a major spot.
 */

const EXERCISE_PHASES = [
  {
    id: "horizontal",
    name: "Horizontal Sweeps",
    directionLabel: "Left ↔ Right",
    instruction: "Keep your head still. Follow the trail smoothly left and right.",
    color: "#38bdf8",
    accent: "#7dd3fc",
    cycles: 3,
    kind: "path",
  },
  {
    id: "vertical",
    name: "Vertical Sweeps",
    directionLabel: "Top ↔ Bottom",
    instruction: "Keep your head still. Move only your eyes up and down the center line.",
    color: "#34d399",
    accent: "#6ee7b7",
    cycles: 3,
    kind: "path",
  },
  {
    id: "diagonal",
    name: "Diagonal Sweeps",
    directionLabel: "Corners ↘ ↙",
    instruction: "Trace corner-to-corner diagonals to stretch oblique eye muscles.",
    color: "#fbbf24",
    accent: "#fde68a",
    cycles: 2,
    kind: "path",
  },
  {
    id: "boxScan",
    name: "4-Corner Perimeter Box",
    directionLabel: "Corners ┌ ┐ ┘ └",
    instruction: "Trace the outer corners clockwise, then reverse counter-clockwise.",
    color: "#f97316",
    accent: "#fed7aa",
    cycles: 2,
    kind: "path",
  },
  {
    id: "circleCW",
    name: "Clockwise Rotation",
    directionLabel: "Clockwise ↻",
    instruction: "Trace the minor spots clockwise around the perimeter (12 → 3 → 6 → 9 → 12).",
    color: "#a78bfa",
    accent: "#ddd6fe",
    cycles: 3,
    kind: "path",
  },
  {
    id: "circleCCW",
    name: "Anti-Clockwise Rotation",
    directionLabel: "Anti-Clockwise ↺",
    instruction: "Trace the minor spots counter-clockwise (12 → 9 → 6 → 3 → 12).",
    color: "#fb7185",
    accent: "#fecdd3",
    cycles: 3,
    kind: "path",
  },
  {
    id: "figure8",
    name: "Figure-8 Infinity",
    directionLabel: "Infinity Loop ∞",
    instruction: "Follow the continuous Figure-8 arc smoothly across both sides.",
    color: "#2dd4bf",
    accent: "#99f6e4",
    cycles: 3,
    kind: "path",
  },
  {
    id: "nearFar",
    name: "Near / Far Focus",
    directionLabel: "Focus Near ↔ 20 ft",
    instruction: "Hold your gaze sharply on the pulsing center dot, then look 20 ft away.",
    color: "#60a5fa",
    accent: "#bfdbfe",
    cycles: 2,
    kind: "nearFar",
  },
  {
    id: "palming",
    name: "Palming Cooldown",
    directionLabel: "Close Eyes • 20s",
    instruction: "Rub palms warm, close eyes, and cup gently until the chime sounds.",
    color: "#f59e0b",
    accent: "#fde68a",
    cycles: 1,
    kind: "palming",
  },
];

function getViewportBounds(width, height) {
  const padX = Math.max(52, width * 0.065);
  const padTop = Math.max(46, height * 0.075);
  const padBottom = Math.max(66, height * 0.1);

  const left = padX;
  const right = Math.max(left + 120, width - padX);
  const top = padTop;
  const bottom = Math.max(top + 120, height - padBottom);
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const usableW = right - left;
  const usableH = bottom - top;

  return { left, right, top, bottom, cx, cy, usableW, usableH };
}

function sampleLineSegment(x1, y1, x2, y2, minorCount, label) {
  const minorSpots = [];
  for (let i = 1; i <= minorCount; i++) {
    const t = i / (minorCount + 1);
    minorSpots.push({
      x: x1 + (x2 - x1) * t,
      y: y1 + (y2 - y1) * t,
    });
  }
  return {
    label,
    minorSpots,
    majorSpot: { x: x2, y: y2 },
  };
}

function sampleArcSegment(cx, cy, rx, ry, startAngle, endAngle, minorCount, label) {
  const minorSpots = [];
  for (let i = 1; i <= minorCount; i++) {
    const t = i / (minorCount + 1);
    const angle = startAngle + (endAngle - startAngle) * t;
    minorSpots.push({
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    });
  }
  return {
    label,
    minorSpots,
    majorSpot: {
      x: cx + rx * Math.cos(endAngle),
      y: cy + ry * Math.sin(endAngle),
    },
  };
}

function sampleFigure8Segment(cx, cy, rx, ry, startT, endT, minorCount, label) {
  const pointAt = (t) => ({
    x: cx + rx * Math.sin(t),
    y: cy + ry * Math.sin(2 * t),
  });

  const minorSpots = [];
  for (let i = 1; i <= minorCount; i++) {
    const u = i / (minorCount + 1);
    minorSpots.push(pointAt(startT + (endT - startT) * u));
  }
  return {
    label,
    minorSpots,
    majorSpot: pointAt(endT),
  };
}

/**
 * Generates the ordered array of segments for a phase at the given canvas size.
 * Each segment belongs to a 1-based cycle index so the HUD tracks cycle progress cleanly.
 */
function buildPhaseSegments(phaseId, width, height) {
  const b = getViewportBounds(width, height);
  const segments = [];
  const lineMinorCount = 7;
  const arcMinorCount = 6;

  if (phaseId === "horizontal") {
    for (let c = 1; c <= 3; c++) {
      segments.push({
        cycle: c,
        ...sampleLineSegment(b.left, b.cy, b.right, b.cy, lineMinorCount, "Sweep Right →"),
      });
      segments.push({
        cycle: c,
        ...sampleLineSegment(b.right, b.cy, b.left, b.cy, lineMinorCount, "Sweep Left ←"),
      });
    }
  } else if (phaseId === "vertical") {
    for (let c = 1; c <= 3; c++) {
      segments.push({
        cycle: c,
        ...sampleLineSegment(b.cx, b.top, b.cx, b.bottom, lineMinorCount, "Sweep Down ↓"),
      });
      segments.push({
        cycle: c,
        ...sampleLineSegment(b.cx, b.bottom, b.cx, b.top, lineMinorCount, "Sweep Up ↑"),
      });
    }
  } else if (phaseId === "diagonal") {
    // 2 cycles on top-left <-> bottom-right, 2 cycles on top-right <-> bottom-left
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.left, b.top, b.right, b.bottom, lineMinorCount, "Diagonal ↘"),
    });
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.right, b.bottom, b.left, b.top, lineMinorCount, "Diagonal ↖"),
    });
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.right, b.top, b.left, b.bottom, lineMinorCount, "Diagonal ↙"),
    });
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.left, b.bottom, b.right, b.top, lineMinorCount, "Diagonal ↗"),
    });
  } else if (phaseId === "boxScan") {
    // Cycle 1: Clockwise outer perimeter
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.left, b.top, b.right, b.top, lineMinorCount, "Top Edge →"),
    });
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.right, b.top, b.right, b.bottom, lineMinorCount, "Right Edge ↓"),
    });
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.right, b.bottom, b.left, b.bottom, lineMinorCount, "Bottom Edge ←"),
    });
    segments.push({
      cycle: 1,
      ...sampleLineSegment(b.left, b.bottom, b.left, b.top, lineMinorCount, "Left Edge ↑"),
    });
    // Cycle 2: Anti-clockwise outer perimeter
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.left, b.top, b.left, b.bottom, lineMinorCount, "Left Edge ↓"),
    });
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.left, b.bottom, b.right, b.bottom, lineMinorCount, "Bottom Edge →"),
    });
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.right, b.bottom, b.right, b.top, lineMinorCount, "Right Edge ↑"),
    });
    segments.push({
      cycle: 2,
      ...sampleLineSegment(b.right, b.top, b.left, b.top, lineMinorCount, "Top Edge ←"),
    });
  } else if (phaseId === "circleCW") {
    const rx = Math.min(b.usableW * 0.45, b.usableH * 0.68);
    const ry = b.usableH * 0.44;
    const quadrants = [
      [-Math.PI / 2, 0, "Clockwise 12 → 3"],
      [0, Math.PI / 2, "Clockwise 3 → 6"],
      [Math.PI / 2, Math.PI, "Clockwise 6 → 9"],
      [Math.PI, (3 * Math.PI) / 2, "Clockwise 9 → 12"],
    ];
    for (let c = 1; c <= 3; c++) {
      for (const [a1, a2, lbl] of quadrants) {
        segments.push({
          cycle: c,
          ...sampleArcSegment(b.cx, b.cy, rx, ry, a1, a2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "circleCCW") {
    const rx = Math.min(b.usableW * 0.45, b.usableH * 0.68);
    const ry = b.usableH * 0.44;
    const quadrants = [
      [-Math.PI / 2, -Math.PI, "Anti-Clockwise 12 → 9"],
      [-Math.PI, (-3 * Math.PI) / 2, "Anti-Clockwise 9 → 6"],
      [(-3 * Math.PI) / 2, -2 * Math.PI, "Anti-Clockwise 6 → 3"],
      [-2 * Math.PI, (-5 * Math.PI) / 2, "Anti-Clockwise 3 → 12"],
    ];
    for (let c = 1; c <= 3; c++) {
      for (const [a1, a2, lbl] of quadrants) {
        segments.push({
          cycle: c,
          ...sampleArcSegment(b.cx, b.cy, rx, ry, a1, a2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "figure8") {
    const rx = b.usableW * 0.44;
    const ry = b.usableH * 0.42;
    const arcs = [
      [0, Math.PI / 2, "Figure-8 Right Loop ↻"],
      [Math.PI / 2, Math.PI, "Figure-8 Return Center"],
      [Math.PI, (3 * Math.PI) / 2, "Figure-8 Left Loop ↺"],
      [(3 * Math.PI) / 2, 2 * Math.PI, "Figure-8 Complete ∞"],
    ];
    for (let c = 1; c <= 3; c++) {
      for (const [t1, t2, lbl] of arcs) {
        segments.push({
          cycle: c,
          ...sampleFigure8Segment(b.cx, b.cy, rx, ry, t1, t2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "nearFar") {
    for (let c = 1; c <= 2; c++) {
      segments.push({
        cycle: c,
        kind: "near",
        durationSec: 10,
        label: "Near Focus (10s)",
        center: { x: b.cx, y: b.cy },
        minorSpots: [],
        majorSpot: { x: b.cx, y: b.cy },
      });
      segments.push({
        cycle: c,
        kind: "far",
        durationSec: 20,
        label: "Far Gaze 20 ft (20s)",
        center: { x: b.cx, y: b.cy },
        minorSpots: [],
        majorSpot: { x: b.cx, y: b.cy },
      });
    }
  } else if (phaseId === "palming") {
    segments.push({
      cycle: 1,
      kind: "palming",
      durationSec: 20,
      label: "Palming Relaxation (20s)",
      center: { x: b.cx, y: b.cy },
      minorSpots: [],
      majorSpot: { x: b.cx, y: b.cy },
    });
  }

  return segments;
}

window.EyeExerciseCatalog = {
  EXERCISE_PHASES,
  buildPhaseSegments,
};
