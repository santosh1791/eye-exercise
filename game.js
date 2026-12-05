/**
 * Eye Exercise Trainer — Interactive Canvas Engine, Snake-Trail Spot Tracker & 20-20-20 Timer
 */

document.addEventListener("DOMContentLoaded", () => {
  const {
    EXERCISE_PHASES,
    resolveProfileSettings,
    getRoutinePhases,
    getPhaseCycles,
    getPhaseVisualColors,
    buildPhaseSegments,
  } = window.EyeExerciseCatalog;

  // DOM References
  const canvas = document.getElementById("exercise-canvas");
  const ctx = canvas.getContext("2d");

  const modeSelect = document.getElementById("mode-select");
  const hudAgeSelect = document.getElementById("hud-age-select");
  const startAgeSelect = document.getElementById("start-age-select");
  const hudScreenSelect = document.getElementById("hud-screen-select");
  const startScreenSelect = document.getElementById("start-screen-select");
  const toggleDryEye = document.getElementById("toggle-dry-eye");
  const toggleMotionSensitive = document.getElementById("toggle-motion-sensitive");
  const cursorSizeGroup = document.getElementById("cursor-size-group");
  const profileNote = document.getElementById("profile-note");
  const hudPhase = document.getElementById("hud-phase");
  const hudCycle = document.getElementById("hud-cycle");
  const hudSpots = document.getElementById("hud-spots");
  const hudTime = document.getElementById("hud-time");
  const guidanceDirection = document.getElementById("guidance-direction");
  const guidanceText = document.getElementById("guidance-text");

  const btnSound = document.getElementById("btn-sound");
  const btnPause = document.getElementById("btn-pause");
  const btnRestart = document.getElementById("btn-restart");
  const btnFullscreen = document.getElementById("btn-fullscreen");

  // Modals & Buttons
  const overlayStart = document.getElementById("overlay-start");
  const btnStartFullscreen = document.getElementById("btn-start-fullscreen");
  const btnStartWindowed = document.getElementById("btn-start-windowed");
  const btnOpen202020 = document.getElementById("btn-open-202020");

  const overlayRest = document.getElementById("overlay-rest");
  const restTitle = document.getElementById("rest-title");
  const restInstruction = document.getElementById("rest-instruction");
  const restCountdownEl = document.getElementById("rest-countdown");
  const restNextPreview = document.getElementById("rest-next-preview");
  const btnSkipRest = document.getElementById("btn-skip-rest");
  const btnPauseDuringRest = document.getElementById("btn-pause-during-rest");

  const overlay202020 = document.getElementById("overlay-202020");
  const farCountdownEl = document.getElementById("far-countdown");
  const btn202020Done = document.getElementById("btn-202020-done");

  const overlayComplete = document.getElementById("overlay-complete");
  const completeSummary = document.getElementById("complete-summary");
  const sumPhases = document.getElementById("sum-phases");
  const sumSpots = document.getElementById("sum-spots");
  const sumTime = document.getElementById("sum-time");
  const btnRepeat = document.getElementById("btn-repeat");
  const btnComplete202020 = document.getElementById("btn-complete-202020");

  // 20-20-20 Timer Widget
  const btn202020Toggle = document.getElementById("btn-202020-toggle");
  const timerPopover = document.getElementById("timer-popover");
  const timerDot = document.getElementById("timer-dot");
  const timer202020Label = document.getElementById("timer-202020-label");
  const btn202020Now = document.getElementById("btn-202020-now");
  const btn202020Stop = document.getElementById("btn-202020-stop");

  // Application State
  const state = {
    status: "idle", // "idle" | "running" | "paused" | "resting" | "farBreak" | "complete"
    mode: "routine", // "routine" or phaseId
    ageKey: "standard",
    screenTime: "light",
    cursorSize: "medium",
    dryEye: false,
    motionSensitive: false,
    profileSettings: resolveProfileSettings("standard", {}),
    queue: [],
    phaseIndex: 0,
    segments: [],
    segmentIndex: 0,
    nextMinorIndex: 0,
    spotsCollected: 0,
    phasesCompleted: 0,
    elapsedMs: 0,
    lastFrameTime: performance.now(),

    // Rest break between sets
    restRemainingSec: 0,
    restAccumulatorMs: 0,

    // Near/Far Focus segment progress
    nearProgressMs: 0,
    farPhaseRemainingSec: 0,
    farPhaseAccumulatorMs: 0,

    // Pointer & Snake Trail
    pointer: { x: -100, y: -100, active: false },
    trail: [],
    bursts: [],

    // 20-20-20 Background Timer
    timer202020: {
      active: false,
      workDurationSec: 20 * 60,
      remainingWorkSec: 0,
      inBreak: false,
      remainingBreakSec: 20,
      accumMs: 0,
      pausedExercise: false,
    },
  };

  const BASE_MINOR_HIT_RADIUS = 24;
  const BASE_MAJOR_HIT_RADIUS = 32;
  const NEAR_FOCUS_HIT_RADIUS = 54;
  const MAX_TRAIL_POINTS = 26;
  const PREFS_STORAGE_KEY = "eyeExercisePrefs";

  const CURSOR_SIZES = {
    small: { key: "small", diameterPx: 16, radiusPx: 8, hitBonus: 0, trailMaxWidth: 5.5 },
    medium: { key: "medium", diameterPx: 28, radiusPx: 14, hitBonus: 6, trailMaxWidth: 8.5 },
    big: { key: "big", diameterPx: 44, radiusPx: 22, hitBonus: 14, trailMaxWidth: 12.5 },
  };

  function getCursorConfig() {
    return CURSOR_SIZES[state.cursorSize] || CURSOR_SIZES.medium;
  }

  function syncCanvasCursorClass() {
    canvas.classList.toggle("custom-cursor-active", state.status === "running");
  }

  function updateCursorSizeCards() {
    if (!cursorSizeGroup) return;
    cursorSizeGroup.querySelectorAll("[data-cursor-size]").forEach((btn) => {
      const isSelected = btn.getAttribute("data-cursor-size") === state.cursorSize;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function loadSavedPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.ageKey) state.ageKey = parsed.ageKey;
      if (parsed.screenTime) state.screenTime = parsed.screenTime;
      if (parsed.cursorSize && CURSOR_SIZES[parsed.cursorSize]) {
        state.cursorSize = parsed.cursorSize;
      }
      state.dryEye = Boolean(parsed.dryEye);
      state.motionSensitive = Boolean(parsed.motionSensitive);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          ageKey: state.ageKey,
          screenTime: state.screenTime,
          cursorSize: state.cursorSize,
          dryEye: state.dryEye,
          motionSensitive: state.motionSensitive,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function applyProfileSettings(rescaleActive = false) {
    state.profileSettings = resolveProfileSettings(state.ageKey, {
      screenTime: state.screenTime,
      dryEye: state.dryEye,
      motionSensitive: state.motionSensitive,
    });
    hudAgeSelect.value = state.profileSettings.key;
    startAgeSelect.value = state.profileSettings.key;
    hudScreenSelect.value = state.profileSettings.screenKey;
    startScreenSelect.value = state.profileSettings.screenKey;
    toggleDryEye.checked = state.dryEye;
    toggleMotionSensitive.checked = state.motionSensitive;
    updateCursorSizeCards();
    profileNote.textContent = state.profileSettings.note;

    if (rescaleActive && state.queue.length > 0 && state.phaseIndex < state.queue.length) {
      const currentPhaseObj = state.queue[state.phaseIndex];
      if (state.mode === "routine") {
        const updatedQueue = getRoutinePhases(state.profileSettings);
        const mappedIdx = updatedQueue.findIndex((p) => p.id === currentPhaseObj.id);
        if (mappedIdx >= 0) {
          state.queue = updatedQueue;
          state.phaseIndex = mappedIdx;
        }
      }
      state.segments = buildPhaseSegments(
        currentPhaseObj.id,
        state.viewWidth,
        state.viewHeight,
        state.profileSettings
      );
      if (state.segmentIndex >= state.segments.length) {
        state.segmentIndex = Math.max(0, state.segments.length - 1);
        state.nextMinorIndex = 0;
      }
      updateHud();
    }
  }

  loadSavedPrefs();
  applyProfileSettings(false);

  // ---------------- Web Audio Chimes ----------------
  class SoundCue {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, durationSec, gainPeak, delaySec = 0) {
      const ctxAudio = this.ensureContext();
      if (!ctxAudio) return;

      const t = ctxAudio.currentTime + delaySec;
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainPeak, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(t);
      osc.stop(t + durationSec + 0.02);
    }

    playMinor() {
      this.playTone(587.33, 0.06, 0.025);
    }

    playMajor() {
      this.playTone(659.25, 0.18, 0.055, 0);
      this.playTone(880.0, 0.22, 0.045, 0.04);
    }

    playBreakEnd() {
      this.playTone(523.25, 0.35, 0.09, 0);
      this.playTone(659.25, 0.5, 0.1, 0.14);
    }
  }

  const soundCue = new SoundCue();

  // ---------------- Canvas Sizing ----------------
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(260, Math.floor(rect.height));

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    state.viewWidth = width;
    state.viewHeight = height;

    // Rescale active phase segments without losing segment/minor progress
    if (state.queue.length > 0 && state.phaseIndex < state.queue.length) {
      const currentPhase = state.queue[state.phaseIndex];
      state.segments = buildPhaseSegments(currentPhase.id, width, height, state.profileSettings);
      if (state.segmentIndex >= state.segments.length) {
        state.segmentIndex = Math.max(0, state.segments.length - 1);
      }
    }
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // ---------------- Formatting Helpers ----------------
  function formatClock(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = String(Math.floor(s / 60)).padStart(2, "0");
    const secs = String(s % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function currentPhase() {
    return state.queue[state.phaseIndex] || null;
  }

  function currentSegment() {
    return state.segments[state.segmentIndex] || null;
  }

  // ---------------- Session Lifecycle ----------------
  function buildQueueForMode(mode) {
    if (mode === "routine") {
      return getRoutinePhases(state.profileSettings);
    }
    const found = EXERCISE_PHASES.find((p) => p.id === mode);
    return found ? [found] : getRoutinePhases(state.profileSettings);
  }

  function hideAllModals() {
    overlayStart.classList.add("hidden");
    overlayRest.classList.add("hidden");
    overlayComplete.classList.add("hidden");
  }

  function startSession(selectedMode) {
    state.mode = selectedMode || modeSelect.value;
    state.queue = buildQueueForMode(state.mode);
    state.phaseIndex = 0;
    state.spotsCollected = 0;
    state.phasesCompleted = 0;
    state.elapsedMs = 0;
    state.trail = [];
    state.bursts = [];

    hideAllModals();
    loadPhase(0);
    state.status = "running";
    syncCanvasCursorClass();
    btnPause.disabled = false;
    btnPause.textContent = "Pause";

    if (state.profileSettings.auto202020 && !state.timer202020.active) {
      start202020Timer(20);
    }
    updateHud();
  }

  function loadPhase(index) {
    state.phaseIndex = index;
    const phase = currentPhase();
    if (!phase) {
      finishSession();
      return;
    }
    state.segments = buildPhaseSegments(
      phase.id,
      state.viewWidth,
      state.viewHeight,
      state.profileSettings
    );
    state.segmentIndex = 0;
    loadSegment(0);
  }

  function loadSegment(segIdx) {
    state.segmentIndex = segIdx;
    state.nextMinorIndex = 0;
    state.nearProgressMs = 0;

    const seg = currentSegment();
    if (seg && (seg.kind === "far" || seg.kind === "palming")) {
      state.farPhaseRemainingSec = seg.durationSec;
      state.farPhaseAccumulatorMs = 0;
    }
    updateHud();
  }

  function advanceSegmentOrPhase() {
    const phase = currentPhase();
    if (!phase) return;

    if (state.segmentIndex + 1 < state.segments.length) {
      loadSegment(state.segmentIndex + 1);
      return;
    }

    // Completed current phase
    state.phasesCompleted += 1;

    if (state.phaseIndex + 1 < state.queue.length) {
      beginBetweenSetRest(state.phaseIndex + 1);
    } else {
      finishSession();
    }
  }

  function beginBetweenSetRest(nextIdx) {
    state.status = "resting";
    syncCanvasCursorClass();
    state.restRemainingSec = state.profileSettings.restSec;
    state.restAccumulatorMs = 0;

    const nextPhase = state.queue[nextIdx];
    restTitle.textContent = state.dryEye ? "Slow Blink & Tear Refresh" : "Blink & Relax Your Eyes";
    restInstruction.textContent = state.dryEye
      ? "Close gently and do 3–5 slow, full blinks to refresh your tear film. Keep your head still."
      : "Keep your head still and blink slowly 3–5 times before the next movement.";
    restCountdownEl.textContent = String(state.restRemainingSec);
    restNextPreview.textContent = `Next: ${nextPhase.name} (${nextPhase.directionLabel})`;
    btnPauseDuringRest.textContent = "Pause";

    overlayRest.classList.remove("hidden");
    updateHud();
  }

  function completeBetweenSetRest() {
    soundCue.playBreakEnd();
    overlayRest.classList.add("hidden");
    loadPhase(state.phaseIndex + 1);
    state.status = "running";
    syncCanvasCursorClass();
    updateHud();
  }

  function finishSession() {
    state.status = "complete";
    syncCanvasCursorClass();
    btnPause.disabled = true;
    sumPhases.textContent = String(state.phasesCompleted);
    sumSpots.textContent = String(state.spotsCollected);
    sumTime.textContent = formatClock(state.elapsedMs / 1000);
    completeSummary.textContent =
      state.mode === "routine"
        ? `You completed the full ${state.phasesCompleted}-phase doctor-recommended eye exercise routine.`
        : `You completed ${currentPhase()?.name || "the exercise"}.`;
    overlayComplete.classList.remove("hidden");
    updateHud();
  }

  // ---------------- HUD Updates ----------------
  function updateHud() {
    const phase = currentPhase();
    const seg = currentSegment();

    if (!phase || state.status === "idle") {
      hudPhase.textContent = "Ready";
      hudCycle.textContent = "0 / 0";
      guidanceDirection.textContent = "●";
      guidanceText.textContent = "Press Start to begin your guided eye exercise.";
    } else {
      const totalCycles = getPhaseCycles(phase, state.profileSettings);
      const colors = getPhaseVisualColors(phase, state.profileSettings);
      hudPhase.textContent = `${state.phaseIndex + 1}/${state.queue.length} ${phase.name}`;
      hudCycle.textContent = `${seg ? seg.cycle : 1} / ${totalCycles}`;
      guidanceDirection.textContent = seg ? seg.label : phase.directionLabel;
      guidanceDirection.style.color = colors.color;
      if (state.status === "paused") {
        guidanceText.textContent = "Paused — click Resume when ready.";
      } else if (seg?.kind === "near") {
        guidanceText.textContent =
          `Hold your cursor & gaze steadily on the pulsing center dot for ${seg.durationSec} seconds.`;
      } else if (seg?.kind === "far") {
        guidanceText.textContent =
          "Look away from the screen at an object ~20 feet away until the chime sounds.";
      } else if (seg?.kind === "palming") {
        guidanceText.textContent =
          "Rub palms warm, close eyes, and cup gently over eyelids until the chime sounds.";
      } else if (state.dryEye && seg && seg.cycle >= 2) {
        guidanceText.textContent = `${phase.instruction} (Dry-Eye cue: take a slow full blink!)`;
      } else {
        guidanceText.textContent = phase.instruction;
      }
    }

    hudSpots.textContent = String(state.spotsCollected);
    hudTime.textContent = formatClock(state.elapsedMs / 1000);
  }

  // ---------------- 20-20-20 Work/Rest Timer ----------------
  function start202020Timer(minutes) {
    const t = state.timer202020;
    t.active = true;
    t.inBreak = false;
    t.workDurationSec = minutes * 60;
    t.remainingWorkSec = t.workDurationSec;
    t.accumMs = 0;
    timerDot.classList.add("active");
    timerPopover.classList.add("hidden");
    update202020Hud();
  }

  function trigger202020Break() {
    const t = state.timer202020;
    t.active = true;
    t.inBreak = true;
    t.remainingBreakSec = 20;
    t.accumMs = 0;

    if (state.status === "running") {
      t.pausedExercise = true;
      state.status = "paused";
      syncCanvasCursorClass();
      btnPause.textContent = "Resume";
    } else {
      t.pausedExercise = false;
    }

    farCountdownEl.textContent = "20";
    overlay202020.classList.remove("hidden");
    timerPopover.classList.add("hidden");
    update202020Hud();
    updateHud();
  }

  function dismiss202020Break() {
    const t = state.timer202020;
    overlay202020.classList.add("hidden");
    t.inBreak = false;
    if (t.active) {
      t.remainingWorkSec = t.workDurationSec;
      t.accumMs = 0;
    }
    if (t.pausedExercise && state.status === "paused") {
      t.pausedExercise = false;
      state.status = "running";
      syncCanvasCursorClass();
      btnPause.textContent = "Pause";
    }
    update202020Hud();
    updateHud();
  }

  function stop202020Timer() {
    const t = state.timer202020;
    t.active = false;
    t.inBreak = false;
    t.remainingWorkSec = 0;
    timerDot.classList.remove("active");
    overlay202020.classList.add("hidden");
    timerPopover.classList.add("hidden");
    update202020Hud();
  }

  function update202020Hud() {
    const t = state.timer202020;
    if (!t.active) {
      timer202020Label.textContent = "20-20-20: Off";
    } else if (t.inBreak) {
      timer202020Label.textContent = `Break: ${t.remainingBreakSec}s`;
    } else {
      timer202020Label.textContent = `20-20-20: ${formatClock(t.remainingWorkSec)}`;
    }
  }

  function tick202020(dtMs) {
    const t = state.timer202020;
    if (!t.active) return;

    t.accumMs += dtMs;
    while (t.accumMs >= 1000) {
      t.accumMs -= 1000;
      if (t.inBreak) {
        t.remainingBreakSec -= 1;
        farCountdownEl.textContent = String(Math.max(0, t.remainingBreakSec));
        if (t.remainingBreakSec <= 0) {
          soundCue.playBreakEnd();
          dismiss202020Break();
          break;
        }
      } else {
        t.remainingWorkSec -= 1;
        if (t.remainingWorkSec <= 0) {
          trigger202020Break();
          break;
        }
      }
      update202020Hud();
    }
  }

  // ---------------- Pointer & Snake Trail ----------------
  function spawnBurst(x, y, color, isMajor = false) {
    const count = isMajor ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = (isMajor ? 95 : 55) + Math.random() * 60;
      state.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: isMajor ? 0.55 : 0.35,
        maxLife: isMajor ? 0.55 : 0.35,
        radius: isMajor ? 4.5 : 3,
        color,
      });
    }
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.active = true;

    if (state.status === "running") {
      const last = state.trail[0];
      if (!last || Math.hypot(x - last.x, y - last.y) >= 10) {
        state.trail.unshift({ x, y });
        if (state.trail.length > MAX_TRAIL_POINTS) {
          state.trail.pop();
        }
      }
      checkSpotCollisions();
    }
  }

  canvas.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerdown", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerleave", () => {
    state.pointer.active = false;
  });

  function checkSpotCollisions() {
    if (state.status !== "running" || !state.pointer.active) return;
    const phase = currentPhase();
    const seg = currentSegment();
    if (!phase || !seg || seg.kind === "near" || seg.kind === "far" || seg.kind === "palming") return;

    const px = state.pointer.x;
    const py = state.pointer.y;
    const colors = getPhaseVisualColors(phase, state.profileSettings);
    const cursorCfg = getCursorConfig();
    const minorHitR = BASE_MINOR_HIT_RADIUS + state.profileSettings.hitBonus + cursorCfg.hitBonus;
    const majorHitR = BASE_MAJOR_HIT_RADIUS + state.profileSettings.hitBonus + cursorCfg.hitBonus;

    // 1. Check sequential minor spot
    if (state.nextMinorIndex < seg.minorSpots.length) {
      const spot = seg.minorSpots[state.nextMinorIndex];
      const dist = Math.hypot(px - spot.x, py - spot.y);
      if (dist <= minorHitR) {
        state.nextMinorIndex += 1;
        state.spotsCollected += 1;
        soundCue.playMinor();
        spawnBurst(spot.x, spot.y, colors.accent, false);
        updateHud();
        return;
      }
    } else {
      // 2. All minor spots collected -> Major Spot is unlocked
      const dist = Math.hypot(px - seg.majorSpot.x, py - seg.majorSpot.y);
      if (dist <= majorHitR) {
        state.spotsCollected += 1;
        soundCue.playMajor();
        spawnBurst(seg.majorSpot.x, seg.majorSpot.y, colors.color, true);
        advanceSegmentOrPhase();
      }
    }
  }

  // ---------------- Main Loop & Rendering ----------------
  function updateSimulation(dtMs) {
    tick202020(dtMs);

    // Update burst particles
    const dtSec = dtMs / 1000;
    for (let i = state.bursts.length - 1; i >= 0; i--) {
      const b = state.bursts[i];
      b.x += b.vx * dtSec;
      b.y += b.vy * dtSec;
      b.life -= dtSec;
      if (b.life <= 0) {
        state.bursts.splice(i, 1);
      }
    }

    if (state.status === "resting") {
      state.restAccumulatorMs += dtMs;
      while (state.restAccumulatorMs >= 1000) {
        state.restAccumulatorMs -= 1000;
        state.restRemainingSec -= 1;
        restCountdownEl.textContent = String(Math.max(0, state.restRemainingSec));
        if (state.restRemainingSec <= 0) {
          completeBetweenSetRest();
          break;
        }
      }
      return;
    }

    if (state.status !== "running") return;

    state.elapsedMs += dtMs;
    hudTime.textContent = formatClock(state.elapsedMs / 1000);

    const seg = currentSegment();
    if (!seg) return;

    if (seg.kind === "near") {
      const dist = state.pointer.active
        ? Math.hypot(state.pointer.x - seg.center.x, state.pointer.y - seg.center.y)
        : Infinity;
      if (dist <= NEAR_FOCUS_HIT_RADIUS) {
        state.nearProgressMs += dtMs;
        if (state.nearProgressMs >= seg.durationSec * 1000) {
          state.spotsCollected += 1;
          soundCue.playMajor();
          spawnBurst(seg.center.x, seg.center.y, currentPhase().color, true);
          advanceSegmentOrPhase();
        }
      }
    } else if (seg.kind === "far" || seg.kind === "palming") {
      state.farPhaseAccumulatorMs += dtMs;
      while (state.farPhaseAccumulatorMs >= 1000) {
        state.farPhaseAccumulatorMs -= 1000;
        state.farPhaseRemainingSec -= 1;
        if (state.farPhaseRemainingSec <= 0) {
          state.spotsCollected += 1;
          soundCue.playBreakEnd();
          advanceSegmentOrPhase();
          break;
        }
      }
    }
  }

  function drawScene(now) {
    const w = state.viewWidth;
    const h = state.viewHeight;

    // Low-glare dark background
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0b0f19";
    ctx.fillRect(0, 0, w, h);

    // Subtle center head-still anchor crosshair
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.09)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 14, h / 2);
    ctx.lineTo(w / 2 + 14, h / 2);
    ctx.moveTo(w / 2, h / 2 - 14);
    ctx.lineTo(w / 2, h / 2 + 14);
    ctx.stroke();
    ctx.restore();

    const phase = currentPhase();
    const seg = currentSegment();
    const activeColors = phase
      ? getPhaseVisualColors(phase, state.profileSettings)
      : { color: "#38bdf8", accent: "#7dd3fc" };

    if (phase && seg && (state.status === "running" || state.status === "paused")) {
      const themedPhase = { ...phase, ...activeColors };
      if (seg.kind === "near") {
        drawNearFocusSegment(themedPhase, seg, now);
      } else if (seg.kind === "far") {
        drawFarFocusSegment(themedPhase, seg);
      } else if (seg.kind === "palming") {
        drawPalmingSegment(themedPhase, seg, now);
      } else {
        drawPathSegment(themedPhase, seg, now);
      }
    }

    drawSnakeTrail(activeColors.color);
    drawBursts();
    drawCustomCursor(activeColors.color, activeColors.accent);
  }

  function drawPathSegment(phase, seg, now) {
    const minorSpots = seg.minorSpots;
    const major = seg.majorSpot;
    const majorUnlocked = state.nextMinorIndex >= minorSpots.length;

    // 1. Subtle dashed trajectory guide connecting remaining minor spots -> major spot
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    let started = false;
    for (let i = state.nextMinorIndex; i < minorSpots.length; i++) {
      const p = minorSpots[i];
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    if (started) {
      ctx.lineTo(major.x, major.y);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Minor spots (colored snake pellets)
    const pulse = (Math.sin(now / 190) + 1) / 2;
    const minorR = state.profileSettings.minorRadius;
    const majorR = state.profileSettings.majorRadius;
    const alphaScale = state.profileSettings.glowAlpha;
    for (let i = 0; i < minorSpots.length; i++) {
      const spot = minorSpots[i];
      if (i < state.nextMinorIndex) {
        // Already collected breadcrumb ghost
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
        ctx.fill();
        continue;
      }

      const isNext = i === state.nextMinorIndex;
      const hueOffset = (i * 18) % 60;

      ctx.save();
      if (isNext) {
        // Outer guiding pulse ring
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, minorR + 3 + pulse * 6, 0, Math.PI * 2);
        ctx.strokeStyle = phase.accent;
        ctx.globalAlpha = (0.65 - pulse * 0.35) * alphaScale;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.globalAlpha = alphaScale;
        ctx.shadowColor = phase.color;
        ctx.shadowBlur = 16 * alphaScale;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, minorR, 0, Math.PI * 2);
        ctx.fillStyle = phase.accent;
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.72 * alphaScale;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, Math.max(6.5, minorR - 2.5), 0, Math.PI * 2);
        ctx.fillStyle = hueOffset % 36 === 0 ? phase.color : phase.accent;
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Major Spot (Segment Destination)
    ctx.save();
    const progress = minorSpots.length > 0 ? state.nextMinorIndex / minorSpots.length : 1;

    // Progress ring around major spot
    ctx.beginPath();
    ctx.arc(major.x, major.y, majorR + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = majorUnlocked ? phase.accent : "rgba(148, 163, 184, 0.5)";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (majorUnlocked) {
      ctx.beginPath();
      ctx.arc(major.x, major.y, majorR + 8 + pulse * 8, 0, Math.PI * 2);
      ctx.strokeStyle = phase.color;
      ctx.globalAlpha = (0.7 - pulse * 0.4) * alphaScale;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.globalAlpha = alphaScale;
      ctx.shadowColor = phase.color;
      ctx.shadowBlur = 24 * alphaScale;
      ctx.beginPath();
      ctx.arc(major.x, major.y, majorR, 0, Math.PI * 2);
      ctx.fillStyle = phase.color;
      ctx.fill();

      ctx.fillStyle = "#07101e";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("HIT", major.x, major.y);
    } else {
      ctx.beginPath();
      ctx.arc(major.x, major.y, majorR - 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.fill();
      ctx.strokeStyle = phase.color;
      ctx.globalAlpha = 0.45 * alphaScale;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawNearFocusSegment(phase, seg, now) {
    const cx = seg.center.x;
    const cy = seg.center.y;
    const breath = (Math.sin(now / 450) + 1) / 2;
    const coreRadius = 12 + breath * 18;
    const progress = Math.min(1, state.nearProgressMs / (seg.durationSec * 1000));
    const isTracking =
      state.pointer.active && Math.hypot(state.pointer.x - cx, state.pointer.y - cy) <= NEAR_FOCUS_HIT_RADIUS;

    ctx.save();
    // Outer focus ring
    ctx.beginPath();
    ctx.arc(cx, cy, NEAR_FOCUS_HIT_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = isTracking ? phase.accent : "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Progress arc
    ctx.beginPath();
    ctx.arc(cx, cy, NEAR_FOCUS_HIT_RADIUS + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = phase.color;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Breathing focal orb
    ctx.shadowColor = phase.color;
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
    ctx.fillStyle = phase.color;
    ctx.fill();

    // Sharp pinhole focus dot
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 14px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    const secLeft = Math.max(0, Math.ceil(seg.durationSec - state.nearProgressMs / 1000));
    ctx.fillText(
      isTracking ? `Focusing... ${secLeft}s` : `Hold cursor inside ring (${secLeft}s)`,
      cx,
      cy + NEAR_FOCUS_HIT_RADIUS + 34
    );
    ctx.restore();
  }

  function drawFarFocusSegment(phase, seg) {
    const cx = seg.center.x;
    const cy = seg.center.y;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(52, 211, 153, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "800 34px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${state.farPhaseRemainingSec}s`, cx, cy);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 17px Segoe UI, sans-serif";
    ctx.fillText("Look 20 feet (6m) away & blink slowly", cx, cy + 96);
    ctx.restore();
  }

  function drawPalmingSegment(phase, seg, now) {
    const cx = seg.center.x;
    const cy = seg.center.y;
    const glow = (Math.sin(now / 700) + 1) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 74 + glow * 8, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
    ctx.fill();
    ctx.strokeStyle = phase.color;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = phase.accent;
    ctx.font = "800 34px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${state.farPhaseRemainingSec}s`, cx, cy);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 17px Segoe UI, sans-serif";
    ctx.fillText("Warm your palms, close eyes & cup gently (do not press)", cx, cy + 102);
    ctx.restore();
  }

  function drawSnakeTrail(color) {
    if (state.trail.length < 2) return;
    const maxW = getCursorConfig().trailMaxWidth;
    ctx.save();
    for (let i = state.trail.length - 1; i >= 0; i--) {
      const pt = state.trail[i];
      const t = 1 - i / state.trail.length;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2 + t * maxW, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = t * 0.42;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBursts() {
    ctx.save();
    for (const b of state.bursts) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCustomCursor(color, accent) {
    if (!state.pointer.active) return;
    const cursorCfg = getCursorConfig();
    const r = cursorCfg.radiusPx;
    const px = state.pointer.x;
    const py = state.pointer.y;

    ctx.save();
    // Soft translucent glow body
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.fill();

    // Crisp outer ring
    ctx.globalAlpha = 0.92;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = accent;
    ctx.lineWidth = r >= 18 ? 3 : 2.2;
    ctx.stroke();

    // High-contrast focal center dot
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(3, r * 0.25), 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    // Subtle crosshair ticks for medium/big cursor sizes
    if (r >= 12) {
      const inner = Math.max(4.5, r * 0.36);
      const outer = r - 3;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px - outer, py);
      ctx.lineTo(px - inner, py);
      ctx.moveTo(px + inner, py);
      ctx.lineTo(px + outer, py);
      ctx.moveTo(px, py - outer);
      ctx.lineTo(px, py - inner);
      ctx.moveTo(px, py + inner);
      ctx.lineTo(px, py + outer);
      ctx.stroke();
    }
    ctx.restore();
  }

  function animationLoop(now) {
    const dtMs = Math.min(100, Math.max(0, now - state.lastFrameTime));
    state.lastFrameTime = now;

    updateSimulation(dtMs);
    drawScene(now);
    requestAnimationFrame(animationLoop);
  }

  requestAnimationFrame((now) => {
    state.lastFrameTime = now;
    requestAnimationFrame(animationLoop);
  });

  // ---------------- Fullscreen & Button Handlers ----------------
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen toggle blocked:", err);
    }
  }

  document.addEventListener("fullscreenchange", () => {
    btnFullscreen.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
    setTimeout(resizeCanvas, 60);
  });

  btnFullscreen.addEventListener("click", toggleFullscreen);

  btnSound.addEventListener("click", () => {
    soundCue.enabled = !soundCue.enabled;
    btnSound.textContent = soundCue.enabled ? "Sound: On" : "Sound: Off";
    if (soundCue.enabled) {
      soundCue.playMinor();
    }
  });

  btnStartFullscreen.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Proceed windowed if fullscreen is declined
    }
    startSession(modeSelect.value);
  });

  btnStartWindowed.addEventListener("click", () => startSession(modeSelect.value));

  btnOpen202020.addEventListener("click", () => {
    overlayStart.classList.add("hidden");
    start202020Timer(20);
    timerPopover.classList.remove("hidden");
  });

  modeSelect.addEventListener("change", () => {
    if (state.status !== "idle") {
      startSession(modeSelect.value);
    }
  });

  function onProfileChanged(newAgeKey, newScreenKey) {
    if (newAgeKey) state.ageKey = newAgeKey;
    if (newScreenKey) state.screenTime = newScreenKey;
    state.dryEye = toggleDryEye.checked;
    state.motionSensitive = toggleMotionSensitive.checked;
    savePrefs();
    applyProfileSettings(state.status !== "idle");
  }

  startAgeSelect.addEventListener("change", () => onProfileChanged(startAgeSelect.value, null));
  hudAgeSelect.addEventListener("change", () => onProfileChanged(hudAgeSelect.value, null));
  startScreenSelect.addEventListener("change", () => onProfileChanged(null, startScreenSelect.value));
  hudScreenSelect.addEventListener("change", () => onProfileChanged(null, hudScreenSelect.value));
  toggleDryEye.addEventListener("change", () => onProfileChanged(null, null));
  toggleMotionSensitive.addEventListener("change", () => onProfileChanged(null, null));

  if (cursorSizeGroup) {
    cursorSizeGroup.querySelectorAll("[data-cursor-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sizeKey = btn.getAttribute("data-cursor-size");
        if (sizeKey && CURSOR_SIZES[sizeKey]) {
          state.cursorSize = sizeKey;
          savePrefs();
          updateCursorSizeCards();
        }
      });
    });
  }

  btnPause.addEventListener("click", () => {
    if (state.status === "running") {
      state.status = "paused";
      syncCanvasCursorClass();
      btnPause.textContent = "Resume";
      updateHud();
    } else if (state.status === "paused") {
      state.status = "running";
      syncCanvasCursorClass();
      btnPause.textContent = "Pause";
      updateHud();
    }
  });

  btnRestart.addEventListener("click", () => startSession(modeSelect.value));

  btnSkipRest.addEventListener("click", () => {
    if (state.status === "resting") {
      completeBetweenSetRest();
    }
  });

  btnPauseDuringRest.addEventListener("click", () => {
    if (state.status === "resting") {
      state.status = "paused";
      syncCanvasCursorClass();
      overlayRest.classList.add("hidden");
      btnPause.textContent = "Resume";
      updateHud();
    }
  });

  btnRepeat.addEventListener("click", () => startSession(modeSelect.value));

  btnComplete202020.addEventListener("click", () => {
    overlayComplete.classList.add("hidden");
    start202020Timer(20);
  });

  // 20-20-20 Popover Controls
  btn202020Toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    timerPopover.classList.toggle("hidden");
  });

  document.addEventListener("click", (e) => {
    if (!timerPopover.classList.contains("hidden") && !e.target.closest("#timer-202020-widget")) {
      timerPopover.classList.add("hidden");
    }
  });

  timerPopover.querySelectorAll("[data-minutes]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.getAttribute("data-minutes")) || 20;
      start202020Timer(mins);
    });
  });

  btn202020Now.addEventListener("click", trigger202020Break);
  btn202020Stop.addEventListener("click", stop202020Timer);
  btn202020Done.addEventListener("click", dismiss202020Break);
});
