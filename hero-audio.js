(() => {
  /**
   * edi.md Christmas Edition — Web Audio Hybrid Studio Orchestra + SFX Engine
   * 11 seamless studio Christmas loops rendered from /spartiti/natale MIDIs
   * (switched by pushing any Christmas tree) + dynamic key-matched SFX.
   */

  const VER = "xmas15";

  const PLAYLIST = [
    { id: "waltz", num: "01", title: "waltz_of_the_nodes.mid", sub: "Waltz of the Flowers · 1:00", url: `./assets/audio/tracks/01-waltz-of-the-nodes.mp3?v=${VER}`, root: 2, minor: false },
    { id: "sugarplum", num: "02", title: "sugar_plum_daemon.mid", sub: "Celesta & Pizzicato Strings · 1:00", url: `./assets/audio/tracks/02-sugar-plum-daemon.mp3?v=${VER}`, root: 4, minor: true },
    { id: "carol", num: "03", title: "carol_of_the_blocks.mid", sub: "Celesta, Strings & Choir Ostinato · 1:00", url: `./assets/audio/tracks/03-carol-of-the-blocks.mp3?v=${VER}`, root: 2, minor: true },
    { id: "jingle", num: "04", title: "jingle_sats.mid", sub: "Sleigh Bells & Strings Gallop · 1:00", url: `./assets/audio/tracks/04-jingle-sats.mp3?v=${VER}`, root: 5, minor: false },
    { id: "deck", num: "05", title: "deck_the_stack.mid", sub: "Celesta, Strings & Sleigh Bells · 1:00", url: `./assets/audio/tracks/05-deck-the-stack.mp3?v=${VER}`, root: 2, minor: false },
    { id: "shipmas", num: "06", title: "merry_shipmas.mid", sub: "Strings & Sleigh Bells Waltz · 1:00", url: `./assets/audio/tracks/06-merry-shipmas.mp3?v=${VER}`, root: 7, minor: false },
    { id: "silent", num: "07", title: "silent_node.mid", sub: "Celesta, Solo Violin & Choir Lullaby · 1:00", url: `./assets/audio/tracks/07-silent-node.mp3?v=${VER}`, root: 0, minor: false },
    { id: "stars", num: "08", title: "zero_cloud_stars.mid", sub: "Celesta, Harp & Choir Pastoral · 1:00", url: `./assets/audio/tracks/08-zero-cloud-stars.mp3?v=${VER}`, root: 3, minor: false },
    { id: "tree", num: "09", title: "o_pixel_tree.mid", sub: "Strings & Glockenspiel Anthem · 1:00", url: `./assets/audio/tracks/09-o-pixel-tree.mp3?v=${VER}`, root: 7, minor: false },
    { id: "candles", num: "10", title: "green_candles.mid", sub: "Solo Violin & Harp Folk Ballad · 1:00", url: `./assets/audio/tracks/10-green-candles.mp3?v=${VER}`, root: 4, minor: true },
    { id: "joy", num: "11", title: "joy_to_the_chain.mid", sub: "Strings, Clarinet & Choir Fanfare · 1:00", url: `./assets/audio/tracks/11-joy-to-the-chain.mp3?v=${VER}`, root: 2, minor: false },
  ];

  const SFX_URLS = {
    celesta: `./assets/audio/sfx/celesta-c5.mp3?v=${VER}`,
    glock: `./assets/audio/sfx/glock-c6.mp3?v=${VER}`,
    ice: `./assets/audio/sfx/crotale-ice.mp3?v=${VER}`,
    pizz: `./assets/audio/sfx/pizz-c4.mp3?v=${VER}`,
    harp: `./assets/audio/sfx/harp-c5.mp3?v=${VER}`,
    corkPop: `./assets/audio/sfx/cork-pop.mp3?v=${VER}`,
    snowStep: `./assets/audio/sfx/snow-step.mp3?v=${VER}`,
    snowWind: `./assets/audio/sfx/snow-wind.mp3?v=${VER}`,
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

  const sfxBuffers = {};
  const trackBuffers = {};
  const trackPromises = {};
  let sfxLoadStarted = false;

  let activeBgm = null; // { src, gain }
  let windSource = null;
  let glideSource = null;
  let grindNoiseSource = null;

  let enabled = false;
  let alpineMood = 0;
  let lastIcePingTs = 0;
  let lastStepTs = 0;
  let treeNoteIdx = 0;
  let switchSeq = 0;

  let trackIdx = 0;
  try {
    const savedIdx = parseInt(window.localStorage.getItem("edimd-xmas-track") || "0", 10);
    if (!Number.isNaN(savedIdx) && savedIdx >= 0 && savedIdx < PLAYLIST.length) {
      trackIdx = savedIdx;
    }
  } catch {}

  const listeners = new Set();
  const trackListeners = new Set();

  const notify = () => {
    listeners.forEach((fn) => {
      try {
        fn(enabled);
      } catch {}
    });
  };

  const getTrackInfo = () => ({
    track: PLAYLIST[trackIdx],
    index: trackIdx,
    total: PLAYLIST.length,
    enabled,
  });

  const notifyTrack = () => {
    const info = getTrackInfo();
    trackListeners.forEach((fn) => {
      try {
        fn(info);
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
    bgmFilter.frequency.value = 6400;
    bgmFilter.Q.value = 0.6;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.36;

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

    loadSfxAssets();
    return ctx;
  };

  const fetchDecode = async (url) => {
    if (!ctx) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return ctx.decodeAudioData(arr);
  };

  const loadSfxAssets = () => {
    if (sfxLoadStarted || !ctx) return;
    sfxLoadStarted = true;
    Object.entries(SFX_URLS).forEach(async ([key, url]) => {
      try {
        const decoded = await fetchDecode(url);
        if (!decoded) return;
        sfxBuffers[key] = decoded;
        if (key === "snowWind" && enabled) startWindLoops();
      } catch {}
    });
  };

  const loadTrackBuffer = (idx) => {
    const tr = PLAYLIST[idx];
    if (!tr || !ctx) return Promise.resolve(null);
    if (trackBuffers[tr.id]) return Promise.resolve(trackBuffers[tr.id]);
    if (trackPromises[tr.id]) return trackPromises[tr.id];
    trackPromises[tr.id] = fetchDecode(tr.url)
      .then((buf) => {
        if (buf) trackBuffers[tr.id] = buf;
        return buf;
      })
      .catch(() => null);
    return trackPromises[tr.id];
  };

  const stopActiveBgm = (fadeSec = 0.28) => {
    if (!activeBgm || !ctx) return;
    const prev = activeBgm;
    activeBgm = null;
    prev.src.onended = null;
    const now = ctx.currentTime;
    try {
      prev.gain.gain.cancelScheduledValues(now);
      prev.gain.gain.setValueAtTime(Math.max(0.0001, prev.gain.gain.value), now);
      prev.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      prev.src.stop(now + fadeSec + 0.05);
    } catch {}
  };

  const playTrackAt = async (idx, fadeSec = 0.24) => {
    if (!ctx) return;
    const mySeq = ++switchSeq;
    const buf = await loadTrackBuffer(idx);
    if (!buf || !enabled || mySeq !== switchSeq) return;

    stopActiveBgm(fadeSec);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = false;

    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(1.0, now + fadeSec);

    src.connect(g);
    g.connect(bgmGain);
    src.onended = () => {
      if (!enabled || mySeq !== switchSeq || !activeBgm || activeBgm.src !== src) return;
      activeBgm = null;
      window.setTimeout(() => {
        if (enabled && mySeq === switchSeq) {
          selectTrack(trackIdx + 1);
        }
      }, 450);
    };
    src.start(now);
    activeBgm = { src, gain: g, id: PLAYLIST[idx].id };
  };

  const createMetallicGrindLoop = () => {
    if (!ctx || grindNoiseSource) return;
    const len = Math.floor(ctx.sampleRate * 1.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const bp1 = ctx.createBiquadFilter();
    bp1.type = "bandpass";
    bp1.frequency.value = 3400;
    bp1.Q.value = 6.5;

    const bp2 = ctx.createBiquadFilter();
    bp2.type = "highpass";
    bp2.frequency.value = 1800;

    src.connect(bp1);
    bp1.connect(bp2);
    bp2.connect(grindGain);
    src.start(ctx.currentTime);
    grindNoiseSource = src;
  };

  const startWindLoops = () => {
    if (!ctx || !sfxBuffers.snowWind) return;
    if (!windSource) {
      windSource = ctx.createBufferSource();
      windSource.buffer = sfxBuffers.snowWind;
      windSource.loop = true;
      windSource.connect(windGain);
      windSource.start(ctx.currentTime);
    }
    if (!glideSource) {
      glideSource = ctx.createBufferSource();
      glideSource.buffer = sfxBuffers.snowWind;
      glideSource.loop = true;
      glideSource.playbackRate.value = 1.65;
      glideSource.connect(glideFilter);
      glideSource.start(ctx.currentTime);
    }
    createMetallicGrindLoop();
  };

  const playBuf = (key, opts = {}) => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const buf = sfxBuffers[key];
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    if (opts.rate) src.playbackRate.value = opts.rate;

    const g = ctx.createGain();
    const t0 = ctx.currentTime + (opts.delay || 0);
    g.gain.setValueAtTime(opts.gain ?? 0.5, t0);

    src.connect(g);
    if (typeof ctx.createStereoPanner === "function" && opts.pan) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, opts.pan));
      g.connect(panner);
      panner.connect(sfxGain);
    } else {
      g.connect(sfxGain);
    }
    src.start(t0);
  };

  const semi = (n) => Math.pow(2, n / 12);

  // Harmonic scale helper matched dynamically to the active Christmas track's key!
  const keyNote = (deg) => {
    const tr = PLAYLIST[trackIdx];
    const scale = tr.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    const oct = Math.floor(deg / 7);
    const idx = ((deg % 7) + 7) % 7;
    return tr.root + oct * 12 + scale[idx];
  };

  const playHarpGliss = (degrees, stepDelay = 0.045, gain = 0.28, startDelay = 0) => {
    degrees.forEach((deg, i) => {
      const pan = degrees.length > 1 ? -0.28 + (0.56 * i) / (degrees.length - 1) : 0;
      playBuf("harp", { gain, rate: semi(keyNote(deg)), delay: startDelay + i * stepDelay, pan });
    });
  };

  const enable = async (withChime = true) => {
    const c = ensureContext();
    if (!c) return false;
    try {
      if (c.state === "suspended") await c.resume();
    } catch {}
    enabled = true;
    startWindLoops();
    const now = c.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.88, now, 0.08);
    setAlpineMood(alpineMood);
    try {
      window.localStorage.setItem("edimd-xmas-audio", "on");
    } catch {}
    playTrackAt(trackIdx, 0.28);
    notify();
    notifyTrack();
    if (withChime) {
      if (sfxBuffers.harp) {
        playHarpGliss([0, 2, 4], 0.055, 0.30);
      } else {
        window.setTimeout(() => {
          if (enabled) playHarpGliss([0, 2, 4], 0.055, 0.30);
        }, 320);
      }
    }
    return true;
  };

  const disable = () => {
    enabled = false;
    switchSeq += 1;
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      glideGain.gain.setTargetAtTime(0.0001, now, 0.04);
      grindGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
    stopActiveBgm(0.12);
    try {
      window.localStorage.setItem("edimd-xmas-audio", "off");
    } catch {}
    notify();
    notifyTrack();
  };

  const toggle = () => (enabled ? (disable(), Promise.resolve(false)) : enable(true));

  const selectTrack = async (nextIdx) => {
    trackIdx = ((nextIdx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    try {
      window.localStorage.setItem("edimd-xmas-track", String(trackIdx));
    } catch {}
    if (!enabled) {
      await enable(false);
    } else {
      playTrackAt(trackIdx, 0.32);
      notifyTrack();
    }
    return getTrackInfo();
  };

  const nextTrack = () => selectTrack(trackIdx + 1);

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

  const setAlpineMood = (level = 0) => {
    alpineMood = Math.max(0, Math.min(1, level));
    if (!enabled || !ctx || !bgmFilter || !windGain) return;
    const now = ctx.currentTime;
    bgmFilter.frequency.setTargetAtTime(6000 + alpineMood * 10500, now, 0.25);
    windGain.gain.setTargetAtTime(0.0001 + alpineMood * 0.14, now, 0.35);
  };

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

  // ── Semantic Hero & Page SFX Triggers (dynamically in key!) ──────────────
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

  const playCoin = (coinIdx = 1) => {
    const degs = [0, 2, 4, 7];
    const st = keyNote(degs[(Math.max(1, coinIdx) - 1) % degs.length]);
    playBuf("glock", { gain: 0.40, rate: semi(st), pan: (coinIdx % 2 === 0 ? 0.22 : -0.22) });
    playBuf("pizz", { gain: 0.26, rate: semi(st + 12), delay: 0.02 });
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
    playHarpGliss([0, 2, 4, 5, 7, 9], 0.055, 0.30, 0.18);
    playBuf("pizz", { gain: 0.34, rate: semi(keyNote(0)), delay: 0.52, pan: -0.2 });
    playBuf("pizz", { gain: 0.34, rate: semi(keyNote(2)), delay: 0.58, pan: 0.0 });
    playBuf("pizz", { gain: 0.38, rate: semi(keyNote(4)), delay: 0.64, pan: 0.2 });
    playBuf("pizz", { gain: 0.40, rate: semi(keyNote(7)), delay: 0.74, pan: 0.0 });
  };

  const playFrozenDrop = () => {
    if (!enabled || !ctx || ctx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - lastIcePingTs < 140) return;
    lastIcePingTs = nowMs;
    const deg = [0, 1, 2, 4, 5, 7][Math.floor(Math.random() * 6)];
    playBuf("ice", { gain: 0.16, rate: semi(keyNote(deg) - 2), pan: (Math.random() - 0.5) * 0.7 });
  };

  const playBadgeShatter = () => {
    playBuf("snowStep", { gain: 0.44, rate: 1.35 });
    playBuf("ice", { gain: 0.34, rate: semi(keyNote(0) - 2), pan: -0.35 });
    playBuf("ice", { gain: 0.30, rate: semi(keyNote(2) - 2), pan: 0.35, delay: 0.04 });
    playBuf("ice", { gain: 0.26, rate: semi(keyNote(4) - 2), pan: 0.0, delay: 0.09 });
  };

  const playTakeoff = (big = false) => {
    playBuf("snowStep", { gain: big ? 0.32 : 0.22, rate: 1.25 });
    if (big) {
      playBuf("pizz", { gain: 0.30, rate: semi(keyNote(0)) });
      playBuf("pizz", { gain: 0.32, rate: semi(keyNote(4)), delay: 0.06 });
    }
  };

  const playSpin360 = () => {
    playHarpGliss([0, 1, 2, 4, 5, 7, 8, 9], 0.048, 0.32, 0.02);
    playBuf("pizz", { gain: 0.32, rate: semi(keyNote(7)), delay: 0.36 });
  };

  const playWipeout = () => {
    playBuf("snowStep", { gain: 0.50, rate: 0.78 });
    [7, 5, 4, 2].forEach((deg, i) => {
      playBuf("pizz", { gain: 0.28, rate: semi(keyNote(deg)), delay: 0.14 + i * 0.10, pan: i % 2 === 0 ? -0.25 : 0.25 });
    });
  };

  const playDanceWin = () => {
    playHarpGliss([0, 2, 4, 6], 0.07, 0.30, 0.06);
    playBuf("pizz", { gain: 0.34, rate: semi(keyNote(0)), delay: 0.02 });
    playBuf("pizz", { gain: 0.36, rate: semi(keyNote(7)), delay: 0.36 });
  };

  const playTreeClick = () => {
    const degs = [0, 1, 2, 4, 5, 7];
    const deg = degs[treeNoteIdx % degs.length];
    treeNoteIdx += 1;
    playBuf("pizz", { gain: 0.32, rate: semi(keyNote(deg)) });
    playBuf("harp", { gain: 0.30, rate: semi(keyNote(deg + 7)), delay: 0.04 });
  };

  const playEdiContact = (idx = 0) => {
    playJump(0.4);
    const degs = [0, 2, 4, 5, 7];
    const deg = degs[idx % degs.length];
    playBuf("pizz", { gain: 0.34, rate: semi(keyNote(deg)), delay: 0.04 });
    playBuf("harp", { gain: 0.32, rate: semi(keyNote(deg + 4)), delay: 0.07 });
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

  const tryAutoplay = async () => {
    try {
      if (window.localStorage.getItem("edimd-xmas-audio") === "off") return false;
    } catch {}
    const c = ensureContext();
    if (!c) return false;
    try {
      if (c.state === "suspended") {
        await Promise.race([
          c.resume(),
          new Promise((r) => window.setTimeout(r, 180)),
        ]);
      }
    } catch {}
    if (c.state === "running") {
      return enable(false);
    }
    return false;
  };

  window.EdiXmasAudio = {
    enable,
    tryAutoplay,
    disable,
    toggle,
    nextTrack,
    selectTrack,
    getCurrentTrack: getTrackInfo,
    getPlaylist: () => PLAYLIST.slice(),
    isEnabled: () => enabled,
    onChange: (fn) => listeners.add(fn),
    onTrackChange: (fn) => trackListeners.add(fn),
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
