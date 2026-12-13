#!/usr/bin/env python3
"""
Builds the edi.md Christmas Edition audio pack directly from real studio samples
in /home/edi/Scrivania/audio (Sonatina Celesta/Crotales, VCSL Glockenspiel/Sleigh
Bells/Bell Tree, VSCO2 Concert Harp, Roland CR-78, BBC Christmas SFX).

Outputs:
  assets/audio/xmas-loop.mp3       (19.2s seamless 100 BPM winter music-box / lo-fi loop)
  assets/audio/sfx/celesta-c5.mp3
  assets/audio/sfx/glock-c6.mp3
  assets/audio/sfx/crotale-ice.mp3
  assets/audio/sfx/sleigh-hit.mp3
  assets/audio/sfx/sleigh-shake.mp3
  assets/audio/sfx/bell-tree.mp3
  assets/audio/sfx/cork-pop.mp3
  assets/audio/sfx/snow-step.mp3
  assets/audio/sfx/snow-wind.mp3   (4.0s seamless alpine wind / snow glide bed)
"""

import pathlib
import subprocess
import tempfile
import wave
import numpy as np

SR = 44100
AUDIO_ROOT = pathlib.Path("/home/edi/Scrivania/audio")
OUT_DIR = pathlib.Path("/home/edi/Scrivania/FAKTOTUM_project/edi.md/assets/audio")
SFX_DIR = OUT_DIR / "sfx"
SFX_DIR.mkdir(parents=True, exist_ok=True)


def load_stereo(path: pathlib.Path, max_sec: float | None = None, start_sec: float = 0.0) -> np.ndarray:
    """Decode any WAV/FLAC via ffmpeg into float32 stereo [-1, 1] at 44100 Hz."""
    cmd = ["ffmpeg", "-v", "error"]
    if start_sec > 0:
        cmd += ["-ss", f"{start_sec:.3f}"]
    cmd += ["-i", str(path)]
    if max_sec is not None:
        cmd += ["-t", f"{max_sec:.3f}"]
    cmd += ["-ar", str(SR), "-ac", "2", "-f", "f32le", "-"]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    return arr


def trim_silence(arr: np.ndarray, thresh: float = 0.004, pad_pre: int = 80) -> np.ndarray:
    mag = np.max(np.abs(arr), axis=1)
    idx = np.where(mag > thresh)[0]
    if len(idx) == 0:
        return arr
    s = max(0, int(idx[0]) - pad_pre)
    e = min(len(arr), int(idx[-1]) + int(SR * 0.08))
    return arr[s:e].copy()


def apply_fades(arr: np.ndarray, fade_in_ms: float = 4.0, fade_out_ms: float = 35.0) -> np.ndarray:
    out = arr.copy()
    n = len(out)
    fi = min(n // 2, int(SR * fade_in_ms / 1000.0))
    fo = min(n // 2, int(SR * fade_out_ms / 1000.0))
    if fi > 1:
        out[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
    if fo > 1:
        out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
    return out


def normalize(arr: np.ndarray, peak_db: float = -1.2) -> np.ndarray:
    pk = float(np.max(np.abs(arr)))
    if pk < 1e-6:
        return arr
    target = 10.0 ** (peak_db / 20.0)
    return arr * (target / pk)


def pitch_shift(arr: np.ndarray, semitones: float) -> np.ndarray:
    """Clean linear-interpolated resampling pitch shift for melodic studio samples."""
    if abs(semitones) < 1e-4:
        return arr
    ratio = 2.0 ** (semitones / 12.0)
    new_len = max(1, int(len(arr) / ratio))
    x_old = np.arange(len(arr), dtype=np.float64)
    x_new = np.linspace(0.0, len(arr) - 1, new_len, dtype=np.float64)
    out = np.empty((new_len, 2), dtype=np.float32)
    out[:, 0] = np.interp(x_new, x_old, arr[:, 0])
    out[:, 1] = np.interp(x_new, x_old, arr[:, 1])
    return out


def pan_stereo(arr: np.ndarray, pan: float) -> np.ndarray:
    """pan in [-1, 1]"""
    angle = (pan + 1.0) * 0.25 * np.pi
    out = arr.copy()
    out[:, 0] *= float(np.cos(angle)) * 1.15
    out[:, 1] *= float(np.sin(angle)) * 1.15
    return out


def save_mp3(arr: np.ndarray, out_path: pathlib.Path, bitrate: str = "96k") -> None:
    arr = np.clip(arr, -0.99, 0.99)
    pcm = (arr * 32767.0).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = pathlib.Path(tf.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
        subprocess.check_call(
            [
                "ffmpeg", "-v", "error", "-y",
                "-i", str(wav_path),
                "-c:a", "libmp3lame",
                "-b:a", bitrate,
                "-write_xing", "0",
                str(out_path),
            ]
        )
    finally:
        wav_path.unlink(missing_ok=True)
    print(f"  wrote {out_path.name:20s} ({out_path.stat().st_size / 1024:.1f} KB)")


NOTE_TO_MIDI = {
    "C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4,
    "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11,
}


def midi_of(name: str) -> int:
    if len(name) >= 3 and name[1] in ("#", "b"):
        pc, octv = name[:2], int(name[2:])
    else:
        pc, octv = name[:1], int(name[1:])
    return (octv + 1) * 12 + NOTE_TO_MIDI[pc]


class MultiSampler:
    def __init__(self, samples_by_note: dict[str, np.ndarray]):
        self.bank = sorted([(midi_of(k), v) for k, v in samples_by_note.items()], key=lambda x: x[0])

    def render_note(self, note_name: str, dur_sec: float | None = None) -> np.ndarray:
        target = midi_of(note_name)
        best_m, best_s = min(self.bank, key=lambda kv: abs(kv[0] - target))
        s = pitch_shift(best_s, target - best_m)
        if dur_sec is not None:
            max_n = int(dur_sec * SR)
            if len(s) > max_n:
                s = apply_fades(s[:max_n], fade_in_ms=2.0, fade_out_ms=90.0)
        return s


def mix_wrap(buf: np.ndarray, clip: np.ndarray, start_sample: int, gain: float = 1.0, pan: float = 0.0) -> None:
    """Mix clip into circular loop buffer so reverb/ring tails wrap seamlessly into bar 1."""
    n_buf = len(buf)
    c = pan_stereo(clip, pan) * gain
    n_c = len(c)
    s0 = start_sample % n_buf
    end = s0 + n_c
    if end <= n_buf:
        buf[s0:end] += c
    else:
        first = n_buf - s0
        buf[s0:n_buf] += c[:first]
        rem = n_c - first
        buf[:rem] += c[first:first + min(rem, n_buf)]


def add_simple_reverb(buf: np.ndarray, wet: float = 0.18) -> np.ndarray:
    """Warm stereo winter hall shimmer (circular so seamless loop stays 100% continuous)."""
    taps_l = [(int(SR * 0.037), 0.36), (int(SR * 0.079), 0.26), (int(SR * 0.131), 0.18), (int(SR * 0.211), 0.11)]
    taps_r = [(int(SR * 0.043), 0.36), (int(SR * 0.089), 0.26), (int(SR * 0.149), 0.18), (int(SR * 0.229), 0.11)]
    rev = np.zeros_like(buf)
    for d, g in taps_l:
        rev[:, 0] += np.roll(buf[:, 0], d) * g
    for d, g in taps_r:
        rev[:, 1] += np.roll(buf[:, 1], d) * g
    # Gentle low-pass smoothing on reverb tail
    kernel = np.array([0.2, 0.3, 0.3, 0.2], dtype=np.float32)
    rev[:, 0] = np.convolve(np.concatenate([rev[-3:, 0], rev[:, 0]]), kernel, mode="valid")
    rev[:, 1] = np.convolve(np.concatenate([rev[-3:, 1], rev[:, 1]]), kernel, mode="valid")
    return buf * (1.0 - wet * 0.35) + rev * wet


def build_sfx_pack() -> None:
    print("Building SFX pack...")
    cel_dir = AUDIO_ROOT / "libreria/sonatina-natale/Sonatina Symphonic Orchestra/Samples/Celeste"
    glock_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Glockenspiel"
    crot_dir = AUDIO_ROOT / "libreria/sonatina-natale/Sonatina Symphonic Orchestra/Samples/Crotales"
    sleigh_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells"
    bell_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Bell Tree - Legacy"
    bbc_dir = AUDIO_ROOT / "libreria/bbc-sfx-natale"

    # 1. Celesta C5 (clean studio note for steps/trees/contacts/victory)
    cel = apply_fades(normalize(trim_silence(load_stereo(cel_dir / "celeste-c5-soft.flac", 1.3)), -1.5), 2, 120)
    save_mp3(cel, SFX_DIR / "celesta-c5.mp3", "96k")

    # 2. Glockenspiel C6 (bright golden coin chime for B farming & dizzy trill)
    glk = apply_fades(normalize(trim_silence(load_stereo(glock_dir / "glock_medium_C6_01.wav", 1.0)), -1.5), 2, 110)
    save_mp3(glk, SFX_DIR / "glock-c6.mp3", "96k")

    # 3. Crotale ice ping (frozen subtitle letters & badge ice shatter)
    crt = apply_fades(normalize(trim_silence(load_stereo(crot_dir / "crotale-d6-pp.flac", 0.9)), -2.0), 2, 120)
    save_mp3(crt, SFX_DIR / "crotale-ice.mp3", "96k")

    # 4. Sleigh bell single hit
    sl_hit = apply_fades(normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr1_Mid.wav", 0.85)), -1.5), 2, 90)
    save_mp3(sl_hit, SFX_DIR / "sleigh-hit.mp3", "96k")

    # 5. Sleigh bell festive shake
    sl_shk = apply_fades(normalize(trim_silence(load_stereo(sleigh_dir / "sleighbell1_shake1.wav", 1.15)), -1.5), 4, 120)
    save_mp3(sl_shk, SFX_DIR / "sleigh-shake.mp3", "96k")

    # 6. Bell tree magical shimmer (360° & SHIPPED! rocket)
    bt = apply_fades(normalize(trim_silence(load_stereo(bell_dir / "bell_tree_scrape1.wav", 1.35)), -1.5), 8, 160)
    save_mp3(bt, SFX_DIR / "bell-tree.mp3", "96k")

    # 7. Cork pop (rocket launch pop)
    pop_raw = load_stereo(bbc_dir / "festa_e_brindisi/07042181 - Cork twist & pop. (Comedy Spot Effect.).wav", 5.0)
    # Find sharpest peak (the actual POP!)
    env = np.max(np.abs(pop_raw), axis=1)
    pk_idx = int(np.argmax(env))
    s_pop = max(0, pk_idx - int(SR * 0.04))
    e_pop = min(len(pop_raw), pk_idx + int(SR * 0.38))
    pop = apply_fades(normalize(pop_raw[s_pop:e_pop], -1.5), 2, 60)
    save_mp3(pop, SFX_DIR / "cork-pop.mp3", "96k")

    # 8. Crunchy snow step / landing thump (single crisp step from BBC Footsteps in snow)
    snow_raw = load_stereo(bbc_dir / "neve_e_inverno/07043090 - Footsteps in snow.wav", 6.0, start_sec=1.0)
    # Find a strong single crunch window (~0.32s)
    win = int(SR * 0.30)
    step_env = np.convolve(np.max(np.abs(snow_raw), axis=1), np.ones(400) / 400, mode="same")
    best_i = int(np.argmax(step_env[int(SR * 0.3):int(SR * 3.5)])) + int(SR * 0.3)
    s_st = max(0, best_i - int(SR * 0.05))
    e_st = min(len(snow_raw), s_st + win)
    snow_step = apply_fades(normalize(snow_raw[s_st:e_st], -1.8), 6, 75)
    save_mp3(snow_step, SFX_DIR / "snow-step.mp3", "96k")

    # 9. Seamless 4.0s gentle alpine wind / snow-glide bed (crossfaded loop!)
    wind_raw = load_stereo(bbc_dir / "neve_e_inverno/07061032 - Post snow storm - soft, gentle wind after snow has settled.wav", 5.4, start_sec=3.0)
    loop_n = int(SR * 4.0)
    xf = int(SR * 0.8)
    body = wind_raw[:loop_n].copy()
    tail = wind_raw[loop_n:loop_n + xf].copy()
    fade = np.linspace(0.0, 1.0, xf, dtype=np.float32)[:, None]
    body[:xf] = body[:xf] * fade + tail * (1.0 - fade)
    body = normalize(body, -4.0)
    save_mp3(body, SFX_DIR / "snow-wind.mp3", "96k")


def build_bgm_loop() -> None:
    print("Composing 8-bar seamless Christmas music-box / winter lo-fi loop...")
    cel_dir = AUDIO_ROOT / "libreria/sonatina-natale/Sonatina Symphonic Orchestra/Samples/Celeste"
    glock_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Glockenspiel"
    harp_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Harp"
    sleigh_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells"
    cr_dir = AUDIO_ROOT / "kit_per_genere/lo-fi_vintage/batterie/Roland CR-78/Reverb Roland CR-78 Sample Pack_Audio Files"

    celesta = MultiSampler({
        "C4": trim_silence(load_stereo(cel_dir / "celeste-c4-soft.flac", 2.0)),
        "E4": trim_silence(load_stereo(cel_dir / "celeste-e4-soft.flac", 2.0)),
        "G#4": trim_silence(load_stereo(cel_dir / "celeste-g#4-soft.flac", 2.0)),
        "C5": trim_silence(load_stereo(cel_dir / "celeste-c5-soft.flac", 2.0)),
        "E5": trim_silence(load_stereo(cel_dir / "celeste-e5-soft.flac", 2.0)),
        "G#5": trim_silence(load_stereo(cel_dir / "celeste-g#5-soft.flac", 2.0)),
        "C6": trim_silence(load_stereo(cel_dir / "celeste-c6-soft.flac", 1.8)),
    })
    glock = MultiSampler({
        "G5": trim_silence(load_stereo(glock_dir / "glock_soft_G5_01.wav", 1.4)),
        "C6": trim_silence(load_stereo(glock_dir / "glock_soft_C6_01.wav", 1.4)),
    })
    harp = MultiSampler({
        "G1": trim_silence(load_stereo(harp_dir / "KSHarp_G1_mp.wav", 2.5)),
        "D2": trim_silence(load_stereo(harp_dir / "KSHarp_D2_mf.wav", 2.5)),
        "F2": trim_silence(load_stereo(harp_dir / "KSHarp_F2_mf.wav", 2.5)),
        "C3": trim_silence(load_stereo(harp_dir / "KSHarp_C3_mf.wav", 2.4)),
        "E3": trim_silence(load_stereo(harp_dir / "KSHarp_E3_mf.wav", 2.4)),
        "G3": trim_silence(load_stereo(harp_dir / "KSHarp_G3_mf.wav", 2.4)),
        "D4": trim_silence(load_stereo(harp_dir / "KSHarp_D4_mf.wav", 2.2)),
        "F4": trim_silence(load_stereo(harp_dir / "KSHarp_F4_mf.wav", 2.2)),
        "A4": trim_silence(load_stereo(harp_dir / "KSHarp_A4_mf.wav", 2.2)),
    })
    sleigh1 = normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr1_Mid.wav", 0.55)), -3.0)
    sleigh2 = normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr2_Mid.wav", 0.55)), -3.0)
    kick = normalize(trim_silence(load_stereo(cr_dir / "Reverb Roland CR-78 Sample Pack_Kick/Reverb Roland CR-78 Sample Pack_Kick1.wav", 0.4)), -2.0)
    rim = normalize(trim_silence(load_stereo(cr_dir / "Reverb Roland CR-78 Sample Pack_Rim Shot/Reverb Roland CR-78 Sample Pack_Rim Shot.wav", 0.3)), -3.0)
    hat = normalize(trim_silence(load_stereo(cr_dir / "Reverb Roland CR-78 Sample Pack_Hat/Reverb Roland CR-78 Sample Pack_Hat_Closed.wav", 0.2)), -4.0)

    bpm = 100.0
    beat_sec = 60.0 / bpm
    total_beats = 32  # 8 bars in 4/4 = 19.200s
    buf = np.zeros((int(round(total_beats * beat_sec * SR)), 2), dtype=np.float32)

    def bpos(beat: float) -> int:
        return int(round(beat * beat_sec * SR))

    # Warm winter progression in F major (8 bars):
    # Bar 0: Fmaj7 | Bar 1: Dm7 | Bar 2: Bbmaj7 | Bar 3: C9sus4 -> C7
    # Bar 4: Fmaj7 | Bar 5: Am7 | Bar 6: Gm7    | Bar 7: C7 (resolves smoothly into Bar 0!)
    chords = [
        ("F2", ["C3", "E3", "A3", "C4", "F4"]),
        ("D2", ["A2", "C3", "F3", "A3", "D4"]),
        ("Bb1", ["F2", "A2", "D3", "F3", "A3"]),
        ("C2", ["G2", "Bb2", "D3", "E3", "G3"]),
        ("F2", ["C3", "E3", "A3", "C4", "F4"]),
        ("A2", ["E3", "G3", "C4", "E4", "G4"]),
        ("G2", ["D3", "F3", "Bb3", "D4", "F4"]),
        ("C2", ["G2", "Bb2", "E3", "G3", "Bb3"]),
    ]

    # 1. Concert Harp warm bass + gentle broken arpeggios
    for bar, (bass, notes) in enumerate(chords):
        t0 = bar * 4.0
        mix_wrap(buf, harp.render_note(bass, 2.4), bpos(t0), gain=0.42, pan=-0.05)
        mix_wrap(buf, harp.render_note(bass, 1.8), bpos(t0 + 2.5), gain=0.22, pan=-0.05)
        arp_beats = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]
        for k, ab in enumerate(arp_beats):
            n_name = notes[k % len(notes)]
            pan = -0.35 + (k % 4) * 0.22
            g = 0.22 if k % 2 == 0 else 0.14
            mix_wrap(buf, harp.render_note(n_name, 1.5), bpos(t0 + ab), gain=g, pan=pan)

    # 2. Original catchy winter music-box Celesta melody (+ subtle Glockenspiel sparkle)
    # Tuples of (beat_offset, note, duration_beats, velocity, add_glock)
    melody = [
        # Bar 0 (Fmaj7)
        (0.0, "A5", 1.0, 0.34, True),
        (1.0, "G5", 0.5, 0.28, False),
        (1.5, "F5", 1.0, 0.32, False),
        (2.5, "C5", 0.5, 0.26, False),
        (3.0, "E5", 1.0, 0.30, False),
        # Bar 1 (Dm7)
        (4.0, "F5", 1.0, 0.34, True),
        (5.0, "A5", 0.5, 0.30, False),
        (5.5, "G5", 1.0, 0.28, False),
        (6.5, "E5", 0.5, 0.25, False),
        (7.0, "D5", 1.0, 0.30, False),
        # Bar 2 (Bbmaj7)
        (8.0, "D5", 0.5, 0.28, False),
        (8.5, "F5", 0.5, 0.30, False),
        (9.0, "A5", 1.0, 0.35, True),
        (10.0, "Bb5", 0.5, 0.31, False),
        (10.5, "A5", 0.5, 0.29, False),
        (11.0, "G5", 1.0, 0.30, False),
        # Bar 3 (C9sus4 -> C7)
        (12.0, "G5", 1.5, 0.33, True),
        (13.5, "F5", 0.5, 0.27, False),
        (14.0, "E5", 1.0, 0.30, False),
        (15.0, "C5", 1.0, 0.28, False),
        # Bar 4 (Fmaj7 - lifted variation)
        (16.0, "C6", 1.0, 0.36, True),
        (17.0, "A5", 0.5, 0.30, False),
        (17.5, "G5", 1.0, 0.30, False),
        (18.5, "F5", 0.5, 0.27, False),
        (19.0, "A5", 1.0, 0.33, False),
        # Bar 5 (Am7)
        (20.0, "G5", 1.0, 0.33, True),
        (21.0, "E5", 0.5, 0.28, False),
        (21.5, "C5", 1.0, 0.27, False),
        (22.5, "E5", 0.5, 0.26, False),
        (23.0, "G5", 1.0, 0.31, False),
        # Bar 6 (Gm7)
        (24.0, "F5", 0.5, 0.30, False),
        (24.5, "G5", 0.5, 0.31, False),
        (25.0, "A5", 1.0, 0.34, True),
        (26.0, "G5", 0.5, 0.28, False),
        (26.5, "F5", 0.5, 0.27, False),
        (27.0, "D5", 1.0, 0.29, False),
        # Bar 7 (C7 turnaround back to F)
        (28.0, "E5", 1.0, 0.32, False),
        (29.0, "G5", 0.5, 0.30, True),
        (29.5, "Bb5", 0.5, 0.28, False),
        (30.0, "A5", 1.0, 0.31, False),
        (31.0, "G5", 1.0, 0.29, False),
    ]
    for bt, note, dur_b, vel, with_glk in melody:
        mix_wrap(buf, celesta.render_note(note, dur_b * beat_sec + 0.45), bpos(bt), gain=vel, pan=0.14)
        if with_glk:
            mix_wrap(buf, glock.render_note(note, 0.9), bpos(bt), gain=vel * 0.36, pan=-0.22)

    # 3. Soft lo-fi vintage CR-78 groove + real VCSL Sleigh Bells on the upbeat!
    for bar in range(8):
        t0 = bar * 4.0
        # Gentle kick on 1 and 2.5
        mix_wrap(buf, kick, bpos(t0 + 0.0), gain=0.26, pan=0.0)
        mix_wrap(buf, kick, bpos(t0 + 2.5), gain=0.18, pan=0.0)
        # Soft rimshot on 2 and 4
        mix_wrap(buf, rim, bpos(t0 + 1.0), gain=0.14, pan=-0.12)
        mix_wrap(buf, rim, bpos(t0 + 3.0), gain=0.15, pan=-0.12)
        # Subtle vintage hat on 8ths
        for s in range(8):
            mix_wrap(buf, hat, bpos(t0 + s * 0.5), gain=0.055 if s % 2 == 0 else 0.038, pan=0.22)
        # Real Sleigh Bells on beats 2 & 4 (alternating round-robin samples!)
        mix_wrap(buf, sleigh1, bpos(t0 + 1.0), gain=0.15, pan=0.35)
        mix_wrap(buf, sleigh2, bpos(t0 + 3.0), gain=0.17, pan=-0.32)
        if bar in (3, 7):
            mix_wrap(buf, sleigh1, bpos(t0 + 3.5), gain=0.13, pan=0.18)

    # Warm winter hall shimmer + gentle soft-clip master
    buf = add_simple_reverb(buf, wet=0.22)
    buf = np.tanh(buf * 1.15)
    buf = normalize(buf, -1.8)
    save_mp3(buf, OUT_DIR / "xmas-loop.mp3", "112k")


if __name__ == "__main__":
    build_sfx_pack()
    build_bgm_loop()
    print("Done! Total audio size:", sum(p.stat().st_size for p in OUT_DIR.rglob("*.mp3")) / 1024, "KB")
