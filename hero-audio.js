(() => {
  /**
   * edi.md Christmas Edition — Web Audio Hybrid Sample + Synth Engine
   * Uses real studio Christmas samples (Sonatina Celesta/Crotales, VCSL Glockenspiel/
   * Sleigh Bells/Bell Tree, VSCO2 Harp, Roland CR-78, BBC Winter SFX) decoded into
   * AudioBuffers for 0ms latency, with master limiting and background-tab auto-pause.
   */

  const ASSET_URLS = {
    bgm: "./assets/audio/xmas-loop.mp3",
    celesta: "./assets/audio/sfx/celesta-c5.mp3",
    glock: "./assets/audio/sfx/glock-c6.mp3",
    ice: "./assets/audio/sfx/crotale-ice.mp3",
    pizz: "./assets/audio/sfx/pizz-c4.mp3",
    harp: "./assets/audio/sfx/harp-c5.mp3",
    hoHoHodl: "./assets/audio/sfx/ho-ho-hodl.mp3",
    corkPop: "./assets/audio/sfx/cork-pop.mp3",
    snowStep: "./assets/audio/sfx/snow-step.mp3",
    snowWind: "./assets/audio/sfx/snow-wind.mp3",
  };

  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let bgmFilter = null;
  let sfxGain = null;
  let windGain = null;
  let glideGain = null;
  let glideFilter = null;
  let grindGain = null;

  const buffers = {};
  let loadStarted = false;
  let bgmSource = null;
  let windSource = null;
  let glideSource = null;
  let grindNoiseSource = null;

  let enabled = false;
  let alpineMood = 0; // 0 = Act 1 warm, 1 = Act 2 snow/alpine
  let lastIcePingTs = 0;
  let lastStepTs = 0;
  let treeNoteIdx = 0;

  const listeners = new Set();
  const notify = () => {
    listeners.forEach((fn) => {
      try {
        fn(enabled);
      } catch {}
    });
  };

  const ensureContext = () => {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    bgmFilter = ctx.createBiquadFilter();
    bgmFilter.type = "lowpass";
    bgmFilter.frequency.value = 6200;
    bgmFilter.Q.value = 0.6;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.34;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.72;

    windGain = ctx.createGain();
    windGain.gain.value = 0.0001;

    glideFilter = ctx.createBiquadFilter();
    glideFilter.type = "bandpass";
    glideFilter.frequency.value = 1400;
    glideFilter.Q.value = 0.9;

    glideGain = ctx.createGain();
    glideGain.gain.value = 0.0001;

    grindGain = ctx.createGain();
    grindGain.gain.value = 0.0001;

    bgmGain.connect(bgmFilter);
    bgmFilter.connect(comp);
    sfxGain.connect(comp);
    windGain.connect(comp);
    glideFilter.connect(glideGain);
    glideGain.connect(comp);
    grindGain.connect(comp);

    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Pre-build a 1.5s metallic-bright noise buffer for crisp rail grind texture
    const noiseLen = Math.floor(ctx.sampleRate * 1.5);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i += 1) {
      nd[i] = (Math.random() * 2 - 1) * 0.5;
    }
    buffers._railNoise = noiseBuf;

    startLoadingAssets();
    return ctx;
  };

  const startLoadingAssets = () => {
    if (loadStarted || !ctx) return;
    loadStarted = true;
    Object.entries(ASSET_URLS).forEach(([key, url]) => {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((ab) => (ab && ctx ? ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (!buf) return;
          buffers[key] = buf;
          if (enabled) {
            if (key === "bgm") startBgmLoop();
            if (key === "snowWind") startWindLoops();
          }
        })
        .catch(() => {});
    });
  };

  const startBgmLoop = () => {
    if (!ctx || !buffers.bgm || bgmSource) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers.bgm;
    src.loop = true;
    src.connect(bgmGain);
    src.start(0);
    bgmSource = src;
  };

  const startWindLoops = () => {
    if (!ctx || !buffers.snowWind) return;
    if (!windSource) {
      const w = ctx.createBufferSource();
      w.buffer = buffers.snowWind;
      w.loop = true;
      w.connect(windGain);
      w.start(0);
      windSource = w;
    }
    if (!glideSource) {
      const g = ctx.createBufferSource();
      g.buffer = buffers.snowWind;
      g.loop = true;
      g.playbackRate.value = 1.65;
      g.connect(glideFilter);
      g.start(0);
      glideSource = g;
    }
    if (!grindNoiseSource && buffers._railNoise) {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3400;
      bp.Q.value = 4.2;
      const gn = ctx.createBufferSource();
      gn.buffer = buffers._railNoise;
      gn.loop = true;
      gn.connect(bp);
      bp.connect(grindGain);
      gn.start(0);
      grindNoiseSource = gn;
    }
  };

  const playBuf = (key, { gain = 0.5, rate = 1.0, pan = 0, delay = 0 } = {}) => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const buf = buffers[key];
    if (!buf) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = Math.max(0.25, Math.min(4.0, rate));
    const g = ctx.createGain();
    g.gain.value = gain;
    if (typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.02) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      src.connect(g);
      g.connect(p);
      p.connect(sfxGain);
    } else {
      src.connect(g);
      g.connect(sfxGain);
    }
    src.start(t0);
  };

  const semi = (n) => Math.pow(2, n / 12);

  const playHarpGliss = (semitones, stepDelay = 0.045, gain = 0.28, startDelay = 0) => {
    semitones.forEach((st, i) => {
      const pan = semitones.length > 1 ? -0.28 + (0.56 * i) / (semitones.length - 1) : 0;
      playBuf("harp", { gain, rate: semi(st), delay: startDelay + i * stepDelay, pan });
    });
  };

  const enable = async () => {
    const c = ensureContext();
    if (!c) return false;
    try {
      if (c.state === "suspended") await c.resume();
    } catch {}
    enabled = true;
    startBgmLoop();
    startWindLoops();
    const now = c.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.88, now, 0.08);
    setAlpineMood(alpineMood);
    try {
      window.localStorage.setItem("edimd-xmas-audio", "on");
    } catch {}
    notify();
    // Warm Concert Harp confirmation arpeggio (no double sleigh bells)
    if (buffers.harp) {
      playHarpGliss([5, 9, 12], 0.055, 0.30);
    } else {
      window.setTimeout(() => {
        if (enabled) playHarpGliss([5, 9, 12], 0.055, 0.30);
      }, 320);
    }
    return true;
  };

  const disable = () => {
    enabled = false;
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      glideGain.gain.setTargetAtTime(0.0001, now, 0.04);
      grindGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
    try {
      window.localStorage.setItem("edimd-xmas-audio", "off");
    } catch {}
    notify();
  };

  const toggle = () => (enabled ? (disable(), Promise.resolve(false)) : enable());

  // Auto-pause cleanly when tab goes to background or phone locks
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    if (document.hidden) {
      masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
    } else if (enabled) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      masterGain.gain.setTargetAtTime(0.88, now, 0.08);
    }
  });

  // Dynamic Act 1 <-> Act 2 mood & snow-wind bed
  const setAlpineMood = (level = 0) => {
    alpineMood = Math.max(0, Math.min(1, level));
    if (!enabled || !ctx || !bgmFilter || !windGain) return;
    const now = ctx.currentTime;
    bgmFilter.frequency.setTargetAtTime(5800 + alpineMood * 10500, now, 0.25);
    windGain.gain.setTargetAtTime(0.0001 + alpineMood * 0.14, now, 0.35);
  };

  // Continuous velocity-modulated snow carving & rail grind texture
  const setGlide = (speedNorm = 0, isGrinding = false) => {
    if (!enabled || !ctx || !glideGain || !grindGain) return;
    const now = ctx.currentTime;
    const sp = Math.max(0, Math.min(1.4, speedNorm));
    if (isGrinding) {
      glideGain.gain.setTargetAtTime(0.0001, now, 0.04);
      grindGain.gain.setTargetAtTime(0.11 + sp * 0.08, now, 0.03);
    } else if (sp > 0.08) {
      glideFilter.frequency.setTargetAtTime(950 + sp * 1150, now, 0.06);
      glideGain.gain.setTargetAtTime(Math.min(0.28, sp * 0.22), now, 0.05);
      grindGain.gain.setTargetAtTime(0.0001, now, 0.04);
    } else {
      glideGain.gain.setTargetAtTime(0.0001, now, 0.06);
      grindGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
  };

  // ── Semantic Hero & Page SFX Triggers ───────────────────────────────────
  const playHolo = (dir = "in") => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    const f0 = dir === "in" ? 310 : 760;
    const f1 = dir === "in" ? 880 : 240;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.38);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  };

  const playStep = (heightNorm = 0) => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - lastStepTs < 110) return;
    lastStepTs = nowMs;
    // Soft muted wooden footstep rising gently with Edi's altitude (matches 1/z perspective!)
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    const baseF = 165 + heightNorm * 95;
    osc.frequency.setValueAtTime(baseF, now);
    osc.frequency.exponentialRampToValueAtTime(baseF * 0.55, now + 0.045);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  };

  const playJump = (heightNorm = 0) => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    const f0 = 240 + heightNorm * 140;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.95, now + 0.11);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  };

  const playLand = (impactNorm = 0.5, onSnow = false) => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const mag = Math.max(0.25, Math.min(1.2, impactNorm));
    if (onSnow) {
      playBuf("snowStep", { gain: 0.34 * mag, rate: 0.90 + Math.random() * 0.22 });
      return;
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.075);
    g.gain.setValueAtTime(0.11 * mag, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.085);
  };

  // Pure coin farming shimmer (4 ascending Glockenspiel notes on B + "Ho, ho, hodl!" payoff on 4th stomp)
  const playCoin = (coinIdx = 1) => {
    const semis = [4, 7, 11, 16]; // E6 -> G6/G#6 -> B6 -> E7
    const st = semis[(Math.max(1, coinIdx) - 1) % semis.length];
    playBuf("glock", { gain: 0.40, rate: semi(st), pan: (coinIdx % 2 === 0 ? 0.22 : -0.22) });
    playBuf("pizz", { gain: 0.24, rate: semi(st + 5), delay: 0.02 });
    if (coinIdx === 4) {
      playBuf("hoHoHodl", { gain: 0.72, rate: 1.0, delay: 0.12 });
    }
  };

  const playTypeTick = () => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(920 + Math.random() * 280, now);
    g.gain.setValueAtTime(0.018, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.024);
  };

  const playShipRocket = () => {
    playBuf("corkPop", { gain: 0.46, rate: 1.06 });
    // Nutcracker Concert Harp upward sweep + festive Pizzicato chord
    playHarpGliss([5, 9, 12, 14, 17, 21], 0.055, 0.30, 0.18);
    playBuf("pizz", { gain: 0.34, rate: semi(5), delay: 0.52, pan: -0.2 });
    playBuf("pizz", { gain: 0.34, rate: semi(9), delay: 0.58, pan: 0.0 });
    playBuf("pizz", { gain: 0.38, rate: semi(12), delay: 0.64, pan: 0.2 });
    playBuf("pizz", { gain: 0.40, rate: semi(17), delay: 0.74, pan: 0.0 });
  };

  const playFrozenDrop = () => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - lastIcePingTs < 140) return;
    lastIcePingTs = nowMs;
    const st = [-3, 0, 2, 5, 7, 9][Math.floor(Math.random() * 6)];
    playBuf("ice", { gain: 0.16, rate: semi(st), pan: (Math.random() - 0.5) * 0.7 });
  };

  const playBadgeShatter = () => {
    playBuf("snowStep", { gain: 0.44, rate: 1.35 });
    playBuf("ice", { gain: 0.34, rate: semi(0), pan: -0.35 });
    playBuf("ice", { gain: 0.30, rate: semi(4), pan: 0.35, delay: 0.04 });
    playBuf("ice", { gain: 0.26, rate: semi(7), pan: 0.0, delay: 0.09 });
  };

  const playTakeoff = (big = false) => {
    playBuf("snowStep", { gain: big ? 0.32 : 0.22, rate: 1.25 });
    if (big) {
      playBuf("pizz", { gain: 0.30, rate: semi(5) });
      playBuf("pizz", { gain: 0.32, rate: semi(12), delay: 0.06 });
    }
  };

  const playSpin360 = () => {
    // Fairytale Concert Harp swirl + crisp Pizzicato accent at peak
    playHarpGliss([5, 7, 9, 12, 14, 17, 19, 21], 0.048, 0.32, 0.02);
    playBuf("pizz", { gain: 0.32, rate: semi(17), delay: 0.36 });
  };

  const playWipeout = () => {
    playBuf("snowStep", { gain: 0.50, rate: 0.78 });
    // Playful cartoonish Pizzicato tumble
    [12, 9, 7, 4].forEach((st, i) => {
      playBuf("pizz", { gain: 0.28, rate: semi(st), delay: 0.14 + i * 0.10, pan: i % 2 === 0 ? -0.25 : 0.25 });
    });
  };

  const playDanceWin = () => {
    // Signature "Ho, ho, hodl!" cheer + warm Concert Harp & Pizzicato Fmaj9 victory finale
    playBuf("hoHoHodl", { gain: 0.74, rate: 1.0, delay: 0.04 });
    playHarpGliss([5, 9, 12, 16], 0.07, 0.28, 0.12);
    playBuf("pizz", { gain: 0.32, rate: semi(5), delay: 0.02 });
    playBuf("pizz", { gain: 0.34, rate: semi(17), delay: 0.42 });
  };

  const playTreeClick = (mode = "twinkle") => {
    if (mode === "off") {
      playUiClick();
      return;
    }
    const scale = [5, 7, 9, 12, 14, 17];
    const st = scale[treeNoteIdx % scale.length];
    treeNoteIdx += 1;
    playBuf("pizz", { gain: 0.32, rate: semi(st) });
    playBuf("harp", { gain: 0.30, rate: semi(st + 12), delay: 0.04 });
  };

  const playEdiContact = (idx = 0) => {
    playJump(0.4);
    const notes = [5, 9, 12, 14, 17];
    const st = notes[idx % notes.length];
    playBuf("pizz", { gain: 0.34, rate: semi(st), delay: 0.04 });
    if (idx % 5 === 0) {
      playBuf("hoHoHodl", { gain: 0.76, rate: 1.0, delay: 0.06 });
    } else {
      playBuf("harp", { gain: 0.32, rate: semi(st + 7), delay: 0.07 });
    }
  };

  const playUiClick = () => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.032);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.04);
  };

  window.EdiXmasAudio = {
    enable,
    disable,
    toggle,
    isEnabled: () => enabled,
    onChange: (fn) => listeners.add(fn),
    setAlpineMood,
    setGlide,
    playHolo,
    playStep,
    playJump,
    playLand,
    playCoin,
    playTypeTick,
    playShipRocket,
    playFrozenDrop,
    playBadgeShatter,
    playTakeoff,
    playSpin360,
    playWipeout,
    playDanceWin,
    playTreeClick,
    playEdiContact,
    playUiClick,
  };
})();
