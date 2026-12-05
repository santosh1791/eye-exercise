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
    id: "starScan",
    name: "Radial Star Reset",
    directionLabel: "Center ↔ 8 Directions",
    instruction: "Break near-screen tunnel vision by sweeping from center out to all 8 compass edges.",
    color: "#ec4899",
    accent: "#fbcfe8",
    cycles: 1,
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

const AGE_PROFILES = {
  kids: {
    key: "kids",
    label: "Kids & Teens (6–17)",
    spanScale: 0.88,
    cyclesMultiplier: 0.67,
    minorRadius: 11,
    majorRadius: 23,
    hitBonus: 8,
    restSec: 5,
    nearSec: 8,
    farSec: 20,
    palmingSec: 15,
    warmPalette: false,
    tip: "Shorter cycles & forgiving targets. Pair with outdoor breaks to limit near-screen strain.",
  },
  standard: {
    key: "standard",
    label: "Adults (18–39 • Standard)",
    spanScale: 1.0,
    cyclesMultiplier: 1.0,
    minorRadius: 10,
    majorRadius: 20,
    hitBonus: 0,
    restSec: 6,
    nearSec: 10,
    farSec: 20,
    palmingSec: 20,
    warmPalette: false,
    tip: "Standard 9-phase routine across full screen span with 6s blink rests.",
  },
  midlife: {
    key: "midlife",
    label: "Mid-Life (40–59 • Presbyopia Care)",
    spanScale: 0.94,
    cyclesMultiplier: 1.0,
    minorRadius: 11.5,
    majorRadius: 22,
    hitBonus: 4,
    restSec: 8,
    nearSec: 14,
    farSec: 22,
    palmingSec: 20,
    warmPalette: true,
    tip: "Presbyopia care: 14s Near Focus hold, warmer high-contrast tones, and 8s blink breaks.",
  },
  senior: {
    key: "senior",
    label: "Seniors (60+ • Gentle Mobility)",
    spanScale: 0.78,
    cyclesMultiplier: 0.67,
    minorRadius: 12.5,
    majorRadius: 24,
    hitBonus: 8,
    restSec: 10,
    nearSec: 12,
    farSec: 20,
    palmingSec: 20,
    warmPalette: true,
    tip: "Gentle 78% screen span, larger low-glare targets & 10s rests. Skip rotations if dizzy or post-surgery.",
  },
};

const SCREEN_PROFILES = {
  light: {
    key: "light",
    label: "< 4 hrs/day",
    includeStar: false,
    extraCycles: 0,
    farBonusSec: 0,
    palmingBonusSec: 0,
    denseMinor: false,
    auto202020: false,
    tip: "",
  },
  moderate: {
    key: "moderate",
    label: "4–8 hrs/day",
    includeStar: true,
    extraCycles: 0,
    farBonusSec: 5,
    palmingBonusSec: 0,
    denseMinor: false,
    auto202020: false,
    tip: "4–8h screen mode: adds Radial Star Reset & 25s Far Gaze",
  },
  heavy: {
    key: "heavy",
    label: "8+ hrs/day (Intense)",
    includeStar: true,
    extraCycles: 1,
    farBonusSec: 5,
    palmingBonusSec: 10,
    denseMinor: true,
    auto202020: true,
    tip: "Intense 8+h recovery: 10 phases (+Radial Star, +cycles, 25s Far Gaze, 30s Palming & 20-20-20 timer)",
  },
};

function resolveProfileSettings(ageKey = "standard", comfort = {}) {
  const base = AGE_PROFILES[ageKey] || AGE_PROFILES.standard;
  const screen = SCREEN_PROFILES[comfort.screenTime] || SCREEN_PROFILES.light;
  const dryEye = Boolean(comfort.dryEye);
  const motionSensitive = Boolean(comfort.motionSensitive);

  let spanScale = base.spanScale;
  if (motionSensitive) {
    spanScale = Math.min(spanScale, 0.76);
  }

  const safetyCap = base.key === "senior" || motionSensitive;
  const extraCycles = safetyCap ? 0 : screen.extraCycles;
  const restSec = base.restSec + (dryEye ? 2 : 0);
  const nearSec = base.nearSec + (screen.key === "heavy" && base.key === "standard" ? 2 : 0);
  const farSec = base.farSec + screen.farBonusSec;
  const palmingSec = base.palmingSec + screen.palmingBonusSec;
  const glowAlpha = dryEye || base.warmPalette ? 0.85 : 1.0;

  const extras = [];
  if (screen.tip) extras.push(screen.tip);
  if (dryEye) extras.push("Dry-Eye mode (+2s blink breaks)");
  if (motionSensitive) extras.push("Motion-Safe (gentler circles & 76% span)");

  const note = extras.length > 0 ? `${base.tip} ${extras.join(" • ")}.` : base.tip;

  return {
    ...base,
    screenKey: screen.key,
    includeStar: screen.includeStar,
    extraCycles,
    denseMinor: screen.denseMinor,
    auto202020: screen.auto202020,
    spanScale,
    restSec,
    nearSec,
    farSec,
    palmingSec,
    glowAlpha,
    dryEye,
    motionSensitive,
    note,
  };
}

function getRoutinePhases(settings) {
  if (settings?.includeStar) {
    return [...EXERCISE_PHASES];
  }
  return EXERCISE_PHASES.filter((p) => p.id !== "starScan");
}

function getPhaseCycles(phase, settings) {
  if (!phase) return 1;
  if (settings?.motionSensitive && ["circleCW", "circleCCW", "figure8", "starScan"].includes(phase.id)) {
    return 1;
  }
  if (phase.id === "starScan") {
    return settings?.screenKey === "heavy" && settings?.key !== "senior" ? 2 : 1;
  }
  let base = phase.cycles;
  if ((settings?.cyclesMultiplier || 1) < 1) {
    if (["horizontal", "vertical", "circleCW", "circleCCW", "figure8"].includes(phase.id)) {
      base = 2;
    } else if (phase.id === "nearFar") {
      base = 1;
    }
  }
  if (
    (settings?.extraCycles || 0) > 0 &&
    ["horizontal", "vertical", "circleCW", "circleCCW", "figure8", "nearFar"].includes(phase.id)
  ) {
    base += settings.extraCycles;
  }
  return base;
}

function getPhaseVisualColors(phase, settings) {
  if (!settings?.warmPalette) {
    return { color: phase.color, accent: phase.accent };
  }
  // Warmer, glare-reduced tones for 40+ / 60+ profiles
  const warmMap = {
    horizontal: { color: "#2dd4bf", accent: "#99f6e4" },
    vertical: { color: "#34d399", accent: "#a7f3d0" },
    diagonal: { color: "#fbbf24", accent: "#fde68a" },
    boxScan: { color: "#fb923c", accent: "#fed7aa" },
    starScan: { color: "#fb7185", accent: "#fecdd3" },
    circleCW: { color: "#f59e0b", accent: "#fde68a" },
    circleCCW: { color: "#fb7185", accent: "#fecdd3" },
    figure8: { color: "#2dd4bf", accent: "#99f6e4" },
    nearFar: { color: "#fbbf24", accent: "#fef08a" },
    palming: { color: "#f59e0b", accent: "#fde68a" },
  };
  return warmMap[phase.id] || { color: phase.color, accent: phase.accent };
}

function getViewportBounds(width, height, spanScale = 1.0) {
  const padX = Math.max(52, width * 0.065);
  const padTop = Math.max(46, height * 0.075);
  const padBottom = Math.max(66, height * 0.1);

  const fullLeft = padX;
  const fullRight = Math.max(fullLeft + 120, width - padX);
  const fullTop = padTop;
  const fullBottom = Math.max(fullTop + 120, height - padBottom);
  const cx = (fullLeft + fullRight) / 2;
  const cy = (fullTop + fullBottom) / 2;
  const halfW = ((fullRight - fullLeft) / 2) * spanScale;
  const halfH = ((fullBottom - fullTop) / 2) * spanScale;

  const left = cx - halfW;
  const right = cx + halfW;
  const top = cy - halfH;
  const bottom = cy + halfH;
  const usableW = halfW * 2;
  const usableH = halfH * 2;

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
function buildPhaseSegments(phaseId, width, height, settings = resolveProfileSettings()) {
  const b = getViewportBounds(width, height, settings.spanScale);
  const phaseMeta = EXERCISE_PHASES.find((p) => p.id === phaseId);
  const cycleCount = getPhaseCycles(phaseMeta, settings);
  const segments = [];
  const lineMinorCount = settings.denseMinor ? 9 : 7;
  const arcMinorCount = settings.denseMinor ? 7 : 6;
  const spokeMinorCount = settings.denseMinor ? 5 : 4;

  if (phaseId === "horizontal") {
    for (let c = 1; c <= cycleCount; c++) {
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
    for (let c = 1; c <= cycleCount; c++) {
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
    // Cycle 1: top-left <-> bottom-right, Cycle 2: top-right <-> bottom-left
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
  } else if (phaseId === "starScan") {
    const spokes = [
      { x: b.cx, y: b.top, outLbl: "Star North ↑", backLbl: "Return Center ↓" },
      { x: b.right, y: b.top, outLbl: "Star North-East ↗", backLbl: "Return Center ↙" },
      { x: b.right, y: b.cy, outLbl: "Star East →", backLbl: "Return Center ←" },
      { x: b.right, y: b.bottom, outLbl: "Star South-East ↘", backLbl: "Return Center ↖" },
      { x: b.cx, y: b.bottom, outLbl: "Star South ↓", backLbl: "Return Center ↑" },
      { x: b.left, y: b.bottom, outLbl: "Star South-West ↙", backLbl: "Return Center ↗" },
      { x: b.left, y: b.cy, outLbl: "Star West ←", backLbl: "Return Center →" },
      { x: b.left, y: b.top, outLbl: "Star North-West ↖", backLbl: "Return Center ↘" },
    ];
    for (let c = 1; c <= cycleCount; c++) {
      for (const sp of spokes) {
        segments.push({
          cycle: c,
          ...sampleLineSegment(b.cx, b.cy, sp.x, sp.y, spokeMinorCount, sp.outLbl),
        });
        segments.push({
          cycle: c,
          ...sampleLineSegment(sp.x, sp.y, b.cx, b.cy, spokeMinorCount, sp.backLbl),
        });
      }
    }
  } else if (phaseId === "circleCW") {
    const curveScale = settings.motionSensitive ? 0.85 : 1.0;
    const rx = Math.min(b.usableW * 0.45, b.usableH * 0.68) * curveScale;
    const ry = b.usableH * 0.44 * curveScale;
    const quadrants = [
      [-Math.PI / 2, 0, "Clockwise 12 → 3"],
      [0, Math.PI / 2, "Clockwise 3 → 6"],
      [Math.PI / 2, Math.PI, "Clockwise 6 → 9"],
      [Math.PI, (3 * Math.PI) / 2, "Clockwise 9 → 12"],
    ];
    for (let c = 1; c <= cycleCount; c++) {
      for (const [a1, a2, lbl] of quadrants) {
        segments.push({
          cycle: c,
          ...sampleArcSegment(b.cx, b.cy, rx, ry, a1, a2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "circleCCW") {
    const curveScale = settings.motionSensitive ? 0.85 : 1.0;
    const rx = Math.min(b.usableW * 0.45, b.usableH * 0.68) * curveScale;
    const ry = b.usableH * 0.44 * curveScale;
    const quadrants = [
      [-Math.PI / 2, -Math.PI, "Anti-Clockwise 12 → 9"],
      [-Math.PI, (-3 * Math.PI) / 2, "Anti-Clockwise 9 → 6"],
      [(-3 * Math.PI) / 2, -2 * Math.PI, "Anti-Clockwise 6 → 3"],
      [-2 * Math.PI, (-5 * Math.PI) / 2, "Anti-Clockwise 3 → 12"],
    ];
    for (let c = 1; c <= cycleCount; c++) {
      for (const [a1, a2, lbl] of quadrants) {
        segments.push({
          cycle: c,
          ...sampleArcSegment(b.cx, b.cy, rx, ry, a1, a2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "figure8") {
    const curveScale = settings.motionSensitive ? 0.85 : 1.0;
    const rx = b.usableW * 0.44 * curveScale;
    const ry = b.usableH * 0.42 * curveScale;
    const arcs = [
      [0, Math.PI / 2, "Figure-8 Right Loop ↻"],
      [Math.PI / 2, Math.PI, "Figure-8 Return Center"],
      [Math.PI, (3 * Math.PI) / 2, "Figure-8 Left Loop ↺"],
      [(3 * Math.PI) / 2, 2 * Math.PI, "Figure-8 Complete ∞"],
    ];
    for (let c = 1; c <= cycleCount; c++) {
      for (const [t1, t2, lbl] of arcs) {
        segments.push({
          cycle: c,
          ...sampleFigure8Segment(b.cx, b.cy, rx, ry, t1, t2, arcMinorCount, lbl),
        });
      }
    }
  } else if (phaseId === "nearFar") {
    for (let c = 1; c <= cycleCount; c++) {
      segments.push({
        cycle: c,
        kind: "near",
        durationSec: settings.nearSec,
        label: `Near Focus (${settings.nearSec}s)`,
        center: { x: b.cx, y: b.cy },
        minorSpots: [],
        majorSpot: { x: b.cx, y: b.cy },
      });
      segments.push({
        cycle: c,
        kind: "far",
        durationSec: settings.farSec,
        label: `Far Gaze 20 ft (${settings.farSec}s)`,
        center: { x: b.cx, y: b.cy },
        minorSpots: [],
        majorSpot: { x: b.cx, y: b.cy },
      });
    }
  } else if (phaseId === "palming") {
    segments.push({
      cycle: 1,
      kind: "palming",
      durationSec: settings.palmingSec,
      label: `Palming Relaxation (${settings.palmingSec}s)`,
      center: { x: b.cx, y: b.cy },
      minorSpots: [],
      majorSpot: { x: b.cx, y: b.cy },
    });
  }

  return segments;
}

window.EyeExerciseCatalog = {
  EXERCISE_PHASES,
  AGE_PROFILES,
  SCREEN_PROFILES,
  resolveProfileSettings,
  getRoutinePhases,
  getPhaseCycles,
  getPhaseVisualColors,
  buildPhaseSegments,
};
