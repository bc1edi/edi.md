#!/usr/bin/env python3
"""
Builds the complete edi.md Christmas Edition 11-track Symphonic Winter Album (~3:00 each):
  - Track 01: Waltz of the Flowers (Tchaikovsky, 1892 — 100% secular Public Domain ballet, 3:00)
  - Tracks 02..11: 100% original, secular, copyright-free 3-minute studio winter compositions,
    each replacing any flute whistle with a distinct studio symphonic instrument from
    /home/edi/Scrivania/audio (Marimba, Xylophone, Tubular Bells, Bowed Vibraphone, Clarinet,
    Oboe, French Horn, Trumpet, Wine Glasses, Bowed Psaltery, Warm Strings, Timpani, Harp, Celesta).
"""

import pathlib
import struct
import subprocess
import sys
import tempfile
import wave
import numpy as np

SR = 44100
AUDIO_ROOT = pathlib.Path("/home/edi/Scrivania/audio")
LIB = AUDIO_ROOT / "libreria"
MIDI_DIR = AUDIO_ROOT / "spartiti/natale"
OUT_DIR = pathlib.Path("/home/edi/Scrivania/FAKTOTUM_project/edi.md/assets/audio")
TRACKS_DIR = OUT_DIR / "tracks"
TRACKS_DIR.mkdir(parents=True, exist_ok=True)


def load_stereo(path: pathlib.Path, max_sec: float | None = None) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", str(path)]
    if max_sec is not None:
        cmd += ["-t", f"{max_sec:.3f}"]
    cmd += ["-ar", str(SR), "-ac", "2", "-f", "f32le", "-"]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def trim_silence(arr: np.ndarray, thresh: float = 0.004, pad_pre: int = 80) -> np.ndarray:
    mag = np.max(np.abs(arr), axis=1)
    idx = np.where(mag > thresh)[0]
    if len(idx) == 0:
        return arr
    s = max(0, int(idx[0]) - pad_pre)
    e = min(len(arr), int(idx[-1]) + int(SR * 0.08))
    return arr[s:e].copy()


def apply_fades(arr: np.ndarray, fade_in_ms: float = 4.0, fade_out_ms: float = 80.0) -> np.ndarray:
    out = arr.copy()
    n = len(out)
    fi = min(n // 2, int(SR * fade_in_ms / 1000.0))
    fo = min(n // 2, int(SR * fade_out_ms / 1000.0))
    if fi > 1:
        out[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
    if fo > 1:
        out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
    return out


def normalize(arr: np.ndarray, peak_db: float = -1.6) -> np.ndarray:
    pk = float(np.max(np.abs(arr)))
    if pk < 1e-6:
        return arr
    return arr * ((10.0 ** (peak_db / 20.0)) / pk)


def pitch_shift(arr: np.ndarray, semitones: float) -> np.ndarray:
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
    angle = (pan + 1.0) * 0.25 * np.pi
    out = arr.copy()
    out[:, 0] *= float(np.cos(angle)) * 1.15
    out[:, 1] *= float(np.sin(angle)) * 1.15
    return out


def save_mp3(arr: np.ndarray, out_path: pathlib.Path, bitrate: str = "80k") -> None:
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
    dur_s = len(arr) / SR
    print(f"  wrote {out_path.name:30s} ({dur_s:5.1f}s, {out_path.stat().st_size / 1024:6.1f} KB)")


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
    def __init__(self, samples_by_midi: dict[int, np.ndarray], fade_in_ms: float = 3.0, fade_out_ms: float = 95.0):
        self.bank = sorted(samples_by_midi.items(), key=lambda x: x[0])
        self.fade_in_ms = fade_in_ms
        self.fade_out_ms = fade_out_ms

    def render_midi(self, target: int, dur_sec: float | None = None) -> np.ndarray:
        best_m, best_s = min(self.bank, key=lambda kv: abs(kv[0] - target))
        shift = max(-14, min(14, target - best_m))
        s = pitch_shift(best_s, shift)
        if dur_sec is not None:
            max_n = int(dur_sec * SR)
            if len(s) > max_n:
                s = s[:max_n]
            s = apply_fades(s, fade_in_ms=self.fade_in_ms, fade_out_ms=min(self.fade_out_ms, dur_sec * 350.0))
        else:
            s = apply_fades(s, fade_in_ms=self.fade_in_ms, fade_out_ms=self.fade_out_ms)
        return s


def mix_wrap(buf: np.ndarray, clip: np.ndarray, start_sample: int, gain: float = 1.0, pan: float = 0.0) -> None:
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
        rem = min(n_c - first, n_buf)
        buf[:rem] += c[first:first + rem]


def add_concert_reverb(buf: np.ndarray, wet: float = 0.24) -> np.ndarray:
    """Linear (non-wrapping) stereo concert hall reverb so intros start clean and finales ring out naturally."""
    taps_l = [(int(SR * 0.037), 0.36), (int(SR * 0.079), 0.26), (int(SR * 0.131), 0.18), (int(SR * 0.211), 0.11), (int(SR * 0.313), 0.06)]
    taps_r = [(int(SR * 0.043), 0.36), (int(SR * 0.089), 0.26), (int(SR * 0.149), 0.18), (int(SR * 0.229), 0.11), (int(SR * 0.337), 0.06)]
    n = len(buf)
    rev = np.zeros_like(buf)
    for d, g in taps_l:
        if d < n:
            rev[d:, 0] += buf[:n - d, 0] * g
    for d, g in taps_r:
        if d < n:
            rev[d:, 1] += buf[:n - d, 1] * g
    kernel = np.array([0.2, 0.3, 0.3, 0.2], dtype=np.float32)
    rev[:, 0] = np.convolve(np.pad(rev[:, 0], (3, 0)), kernel, mode="valid")
    rev[:, 1] = np.convolve(np.pad(rev[:, 1], (3, 0)), kernel, mode="valid")
    return buf * (1.0 - wet * 0.35) + rev * wet


def mix_linear(buf: np.ndarray, clip: np.ndarray, start_sample: int, gain: float = 1.0, pan: float = 0.0) -> None:
    """Mix clip linearly into buffer (clipped cleanly at buffer end)."""
    if start_sample >= len(buf) or start_sample < 0:
        return
    c = pan_stereo(clip, pan) * gain
    end = min(len(buf), start_sample + len(c))
    buf[start_sample:end] += c[:end - start_sample]


def fit_exact_60s(buf: np.ndarray) -> np.ndarray:
    """Pad or trim cleanly to EXACTLY 60.000 seconds (2,646,000 samples) with crisp tail fade."""
    target_n = 60 * SR
    if len(buf) < target_n:
        out = np.zeros((target_n, 2), dtype=np.float32)
        out[:len(buf)] = buf
    else:
        out = buf[:target_n].copy()
    # Gentle 450ms natural tail fade at the very end so 60.000s ends cleanly on zero
    fo = int(SR * 0.45)
    out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
    return out


def add_adhoc_finale(buf: np.ndarray, cc: ClipCache, orch: dict, start_sec: float, finale: dict) -> None:
    """Custom ad-hoc grand cadence ending (rallentando cadence + Harp glissando + signature flourish + resonant tonic)."""
    s0 = int(round(start_sec * SR))
    bass = midi_of(finale["bass"])
    chord = [midi_of(n) for n in finale["chord"]]
    gliss = [midi_of(n) for n in finale["gliss"]]
    top = midi_of(finale["top"])
    color = finale["color"]
    pad = finale.get("pad")
    accent = finale.get("accent")

    # 1. Dominant-to-Tonic cadential pickup (0.0s -> 0.85s) if specified
    if "dom_bass" in finale:
        db = midi_of(finale["dom_bass"])
        dc = [midi_of(n) for n in finale["dom_chord"]]
        mix_linear(buf, cc.get("harp", db, 1.3), s0, gain=0.28, pan=-0.10)
        mix_linear(buf, cc.get("cel_pizz", max(36, db), 0.9), s0, gain=0.22, pan=-0.20)
        for k, cn in enumerate(dc):
            mix_linear(buf, cc.get("celesta", cn + (12 if cn < 60 else 0), 1.0), s0, gain=0.24, pan=-0.12 + k * 0.12)
            mix_linear(buf, cc.get(color, min(86, cn + 12 if cn < 55 else cn), 1.0), s0, gain=0.18, pan=-0.16)
        # Stepwise grace climb into tonic
        if "pickup" in finale:
            for j, pn in enumerate(finale["pickup"]):
                mix_linear(buf, cc.get("celesta", midi_of(pn), 0.7), s0 + int(SR * (0.38 + j * 0.24)), gain=0.28, pan=0.08)
        s_ton = s0 + int(SR * 0.92)
    else:
        s_ton = s0

    # 2. Grand Final Tonic Resolution!
    mix_linear(buf, cc.get("harp", bass, 2.5), s_ton, gain=0.38, pan=-0.06)
    mix_linear(buf, cc.get("cel_pizz", max(36, bass), 1.4), s_ton, gain=0.28, pan=-0.18)
    if accent == "timpani":
        mix_linear(buf, orch["timpani"], s_ton, gain=0.24, pan=0.0)
    if accent == "chimes":
        mix_linear(buf, cc.get("chimes", max(60, min(76, top - 12 if top > 76 else top)), 2.5), s_ton, gain=0.20, pan=0.0)

    # Lush sweeping Concert Harp upward glissando across the tonic chord
    for k, gn in enumerate(gliss):
        t_g = s_ton + int(SR * (0.02 + k * 0.075))
        pan_g = -0.35 + (0.70 * k) / max(1, len(gliss) - 1)
        mix_linear(buf, cc.get("harp", min(86, gn), 2.3), t_g, gain=0.24, pan=pan_g)
        if k >= len(gliss) - 3:
            mix_linear(buf, cc.get("celesta", min(96, gn), 2.0), t_g + int(SR * 0.03), gain=0.24, pan=pan_g * 0.7)

    # Warm orchestral chord swell (signature color instrument + pad)
    for k, cn in enumerate(chord):
        if pad:
            p_n = max(48, min(72, cn))
            if pad == "wineglass":
                p_n = max(63, min(74, cn + 12))
            mix_linear(buf, cc.get(pad, p_n, 2.5), s_ton + int(SR * 0.04), gain=0.14, pan=-0.28 + k * 0.28)
        mix_linear(buf, cc.get("vln_pizz", max(43, min(78, cn)), 0.9), s_ton, gain=0.16, pan=0.20)

    # Signature instrument crowning final note + crystalline Glockenspiel star on top!
    t_crown = s_ton + int(SR * (0.06 + len(gliss) * 0.075))
    mix_linear(buf, cc.get(color, min(86, top), 2.4), s_ton + int(SR * 0.08), gain=0.25, pan=-0.12)
    mix_linear(buf, cc.get("celesta", min(96, top), 2.2), t_crown, gain=0.34, pan=0.08)
    mix_linear(buf, cc.get("glock", min(96, top), 1.8), t_crown + int(SR * 0.04), gain=0.20, pan=0.22)
    # Soft closing sleigh-bell shimmer on the final cadence
    mix_linear(buf, orch["sleigh1"], s_ton + int(SR * 0.05), gain=0.075, pan=0.28)
    mix_linear(buf, orch["sleigh2"], t_crown + int(SR * 0.05), gain=0.055, pan=-0.26)


def load_bank(folder: pathlib.Path, mapping: list[tuple[str, str]], oct_shift: int = 0, max_sec: float = 2.4, fade_in_ms: float = 3.0, fade_out_ms: float = 110.0) -> MultiSampler:
    bank = {}
    for note_name, rel_file in mapping:
        p = folder / rel_file
        if p.exists():
            bank[midi_of(note_name) + oct_shift] = normalize(trim_silence(load_stereo(p, max_sec)), -3.0)
    return MultiSampler(bank, fade_in_ms=fade_in_ms, fade_out_ms=fade_out_ms)


def load_symphonic_orchestra() -> dict:
    print("Loading full concert-pitch-calibrated Christmas studio orchestra...")
    orch = {}

    # 1. Core music-box & harp (exact scientific pitch, oct_shift=0)
    orch["celesta"] = load_bank(
        LIB / "sonatina-natale/Sonatina Symphonic Orchestra/Samples/Celeste",
        [
            ("C4", "celeste-c4-soft.flac"), ("E4", "celeste-e4-soft.flac"),
            ("G#4", "celeste-g#4-soft.flac"), ("C5", "celeste-c5-soft.flac"),
            ("E5", "celeste-e5-soft.flac"), ("G#5", "celeste-g#5-soft.flac"),
            ("C6", "celeste-c6-soft.flac"),
        ],
        oct_shift=0, max_sec=2.0, fade_in_ms=2.0, fade_out_ms=110.0,
    )
    orch["glock"] = load_bank(
        LIB / "vcsl-natale/Idiophones/Struck Idiophones/Glockenspiel",
        [("G5", "glock_soft_G5_01.wav"), ("C6", "glock_soft_C6_01.wav")],
        oct_shift=0, max_sec=1.3, fade_in_ms=2.0, fade_out_ms=100.0,
    )
    orch["harp"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Harp",
        [
            ("G1", "KSHarp_G1_mp.wav"), ("B1", "KSHarp_B1_mf.wav"),
            ("D2", "KSHarp_D2_mf.wav"), ("F2", "KSHarp_F2_mf.wav"),
            ("A2", "KSHarp_A2_mf.wav"), ("C3", "KSHarp_C3_mf.wav"),
            ("E3", "KSHarp_E3_mf.wav"), ("G3", "KSHarp_G3_mf.wav"),
            ("B3", "KSHarp_B3_mf.wav"), ("D4", "KSHarp_D4_mf.wav"),
            ("F4", "KSHarp_F4_mf.wav"), ("A4", "KSHarp_A4_mf.wav"),
            ("C5", "KSHarp_C5_mf.wav"), ("E5", "KSHarp_E5_mf.wav"),
            ("G5", "KSHarp_G5_mf.wav"), ("B5", "KSHarp_B5_mf.wav"),
            ("D6", "KSHarp_D6_mf.wav"),
        ],
        oct_shift=0, max_sec=2.3, fade_in_ms=2.0, fade_out_ms=130.0,
    )

    # 2. Pizzicato Strings (VSCO2 C3=C4 -> calibrated oct_shift=+12)
    orch["vln_pizz"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Violin Section/Pizz",
        [
            ("G2", "VlnEns_Pizz_G2_v1_rr1.wav"), ("A2", "VlnEns_Pizz_A2_v1_rr1.wav"),
            ("B2", "VlnEns_Pizz_B2_v1_rr1.wav"), ("D3", "VlnEns_Pizz_D3_v1_rr1.wav"),
            ("F#3", "VlnEns_Pizz_F#3_v1_rr1.wav"), ("A3", "VlnEns_Pizz_A3_v1_rr1.wav"),
            ("C4", "VlnEns_Pizz_C4_v1_rr1.wav"), ("E4", "VlnEns_Pizz_E4_v1_rr1.wav"),
            ("G4", "VlnEns_Pizz_G4_v1_rr1.wav"), ("B4", "VlnEns_Pizz_B4_v1_rr1.wav"),
            ("D5", "VlnEns_Pizz_D5_v1_rr1.wav"),
        ],
        oct_shift=12, max_sec=0.85, fade_in_ms=2.0, fade_out_ms=90.0,
    )
    orch["cel_pizz"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Cello Section/pizzT",
        [
            ("B1", "pizzT_B1_v1_RR1.wav"), ("D2", "pizzT_D2_v1_RR1.wav"),
            ("A2", "pizzT_A2_v1_RR1.wav"), ("C3", "pizzT_C3_v1_RR1.wav"),
            ("B3", "pizzT_B3_v1_RR1.wav"),
        ],
        oct_shift=12, max_sec=1.1, fade_in_ms=2.0, fade_out_ms=100.0,
    )

    # 3. Mallet Percussion (Marimba, Xylophone, Bowed Vibraphone, Tubular Bells)
    orch["marimba"] = load_bank(
        LIB / "vsco2-ce-natale/Percussion/Marimba",
        [
            ("F1", "Marimba_hit_Outrigger_F1_loud_01.wav"), ("C2", "Marimba_hit_Outrigger_C2_loud_01.wav"),
            ("B2", "Marimba_hit_Outrigger_B2_loud_01.wav"), ("F3", "Marimba_hit_Outrigger_F3_loud_01.wav"),
            ("C4", "Marimba_hit_Outrigger_C4_loud_01.wav"), ("B4", "Marimba_hit_Outrigger_B4_loud_01.wav"),
            ("F5", "Marimba_hit_Outrigger_F5_loud_01.wav"), ("C6", "Marimba_hit_Outrigger_C6_loud_01.wav"),
        ],
        oct_shift=12, max_sec=1.3, fade_in_ms=2.0, fade_out_ms=120.0,
    )
    orch["xylo"] = load_bank(
        LIB / "vsco2-ce-natale/Percussion/Xylo",
        [
            ("G3", "Xylo_Medium_G3_ff_01_far.wav"), ("C4", "Xylo_Medium_C4_ff_01_far.wav"),
            ("G4", "Xylo_Medium_G4_ff_01_far.wav"), ("C5", "Xylo_Medium_C5_ff_01_far.wav"),
            ("G5", "Xylo_Medium_G5_ff_01_far.wav"), ("C6", "Xylo_Medium_C6_ff_01_far.wav"),
        ],
        oct_shift=12, max_sec=0.8, fade_in_ms=2.0, fade_out_ms=80.0,
    )
    orch["vibes"] = load_bank(
        LIB / "vcsl-natale/Idiophones/Struck Idiophones/Vibraphone",
        [
            ("A2", "Bowed/Vibes_bowed_A2_rr1_Main.wav"), ("E3", "Bowed/Vibes_bowed_E3_rr1_Main.wav"),
            ("G3", "Bowed/Vibes_bowed_G3_rr1_Main.wav"), ("D4", "Bowed/Vibes_bowed_D4_rr1_Main.wav"),
            ("A4", "Bowed/Vibes_bowed_A4_rr1_Main.wav"), ("E5", "Bowed/Vibes_bowed_E5_rr1_Main.wav"),
        ],
        oct_shift=12, max_sec=2.4, fade_in_ms=90.0, fade_out_ms=240.0,
    )
    orch["chimes"] = load_bank(
        LIB / "vcsl-natale/Idiophones/Struck Idiophones/Tubular Bells 1",
        [
            ("C3", "chimes_C3_pp_rr2.wav"), ("D3", "chimes_D3_pp_rr3.wav"),
            ("E3", "chimes_E3_pp_rr1.wav"), ("F#3", "chimes_F#3_p_rr1.wav"),
            ("G#3", "chimes_G#3_p_rr2.wav"), ("A#3", "chimes_A#3_pp_rr1.wav"),
            ("C4", "chimes_C4_p_rr1.wav"), ("D4", "chimes_D4_p_rr1.wav"),
            ("E4", "chimes_E4_pp_rr3.wav"),
        ],
        oct_shift=12, max_sec=2.2, fade_in_ms=3.0, fade_out_ms=220.0,
    )

    # 4. Warm Woodwinds, Brass & Bowed Strings (ZERO Flute!)
    orch["clarinet"] = load_bank(
        LIB / "vsco2-ce-natale/Woodwinds/Clarinet/susLong",
        [
            ("A#2", "DCClar_susLong_A#2_v2_rr1_sum.wav"), ("D3", "DCClar_susLong_D3_v2_rr1_sum.wav"),
            ("A#3", "DCClar_susLong_A#3_v2_rr1_sum.wav"), ("D4", "DCClar_susLong_D4_v2_rr1_sum.wav"),
            ("A#4", "DCClar_susLong_A#4_v2_rr1_sum.wav"), ("D5", "DCClar_susLong_D5_v2_rr1_sum.wav"),
        ],
        oct_shift=12, max_sec=2.2, fade_in_ms=35.0, fade_out_ms=160.0,
    )
    orch["oboe"] = load_bank(
        LIB / "vsco2-ce-natale/Woodwinds/Oboe/Vib",
        [
            ("A#2", "Oboe_Vib_A#2_v1_Main.wav"), ("D3", "Oboe_Vib_D3_v1_Main.wav"),
            ("F3", "Oboe_Vib_F3_v1_Main.wav"), ("A#3", "Oboe_Vib_A#3_v1_Main.wav"),
            ("D4", "Oboe_Vib_D4_v1_Main.wav"), ("F4", "Oboe_Vib_F4_v1_Main.wav"),
            ("A#4", "Oboe_Vib_A#4_v1_Main.wav"), ("D5", "Oboe_Vib_D5_v1_Main.wav"),
        ],
        oct_shift=12, max_sec=2.2, fade_in_ms=42.0, fade_out_ms=170.0,
    )
    orch["horn"] = load_bank(
        LIB / "vsco2-ce-natale/Brass/F Horn/sus",
        [
            ("C1", "MOHorn_sus_C1_v2_1.wav"), ("G1", "MOHorn_sus_G1_v2_1.wav"),
            ("A#1", "MOHorn_sus_A#1_v2_1.wav"), ("D2", "MOHorn_sus_D2_v2_1.wav"),
            ("F2", "MOHorn_sus_F2_v2_1.wav"), ("A2", "MOHorn_sus_A2_v2_1.wav"),
            ("C3", "MOHorn_sus_C3_v2_1.wav"),
        ],
        oct_shift=12, max_sec=2.4, fade_in_ms=55.0, fade_out_ms=200.0,
    )
    orch["trumpet"] = load_bank(
        LIB / "vsco2-ce-natale/Brass/Trumpet/sus",
        [
            ("A2", "Sum_SHTrumpet_sus_A2_v1_rr1.wav"), ("C3", "Sum_SHTrumpet_sus_C3_v1_rr1.wav"),
            ("D#3", "Sum_SHTrumpet_sus_D#3_v1_rr1.wav"), ("A#3", "Sum_SHTrumpet_sus_A#3_v1_rr1.wav"),
            ("D4", "Sum_SHTrumpet_sus_D4_v1_rr1.wav"), ("A4", "Sum_SHTrumpet_sus_A4_v1_rr1.wav"),
            ("C5", "Sum_SHTrumpet_sus_C5_v1_rr1.wav"),
        ],
        oct_shift=12, max_sec=2.1, fade_in_ms=32.0, fade_out_ms=160.0,
    )
    orch["violin"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Violin Section/susVib",
        [
            ("A2", "VlnEns_susVib_A2_v1.wav"), ("B2", "VlnEns_susVib_B2_v1.wav"),
            ("D3", "VlnEns_susVib_D3_v1.wav"), ("F3", "VlnEns_susVib_F3_v1.wav"),
            ("A3", "VlnEns_susVib_A3_v1.wav"), ("C4", "VlnEns_susVib_C4_v1.wav"),
            ("E4", "VlnEns_susVib_E4_v1.wav"), ("G4", "VlnEns_susVib_G4_v1.wav"),
        ],
        oct_shift=12, max_sec=2.5, fade_in_ms=85.0, fade_out_ms=240.0,
    )
    orch["viola"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Viola Section/susvib",
        [
            ("C2", "ViolaEns_susvib_C2_v1_1.wav"), ("B2", "ViolaEns_susvib_B2_v1_1.wav"),
            ("D3", "ViolaEns_susvib_D3_v1_1.wav"), ("A3", "ViolaEns_susvib_A3_v1_1.wav"),
            ("C4", "ViolaEns_susvib_C4_v1_1.wav"), ("B4", "ViolaEns_susvib_B4_v1_1.wav"),
        ],
        oct_shift=12, max_sec=2.5, fade_in_ms=95.0, fade_out_ms=250.0,
    )
    orch["cello"] = load_bank(
        LIB / "vsco2-ce-natale/Strings/Cello Section/susvib",
        [
            ("B1", "susvib_B1_v1_1.wav"), ("D2", "susvib_D2_v1_1.wav"),
            ("A2", "susvib_A2_v1_1.wav"), ("C3", "susvib_C3_v1_1.wav"),
            ("B3", "susvib_B3_v1_1.wav"), ("D4", "susvib_D4_v1_1.wav"),
        ],
        oct_shift=12, max_sec=2.5, fade_in_ms=90.0, fade_out_ms=250.0,
    )
    orch["psaltery"] = load_bank(
        LIB / "vcsl-natale/Chordophones/Zithers/Psaltery, Bowed and Plucked",
        [
            ("A#3", "LongBow/BowedPsaltery_A#3_Main_LongBow_rr2.wav"),
            ("C4", "LongBow/BowedPsaltery_C4_Main_LongBow_rr1.wav"),
            ("D4", "LongBow/BowedPsaltery_D4_Main_LongBow_rr1.wav"),
            ("A#4", "LongBow/BowedPsaltery_A#4_Main_LongBow_rr2.wav"),
            ("C5", "LongBow/BowedPsaltery_C5_Main_LongBow_rr1.wav"),
            ("D5", "LongBow/BowedPsaltery_D5_Main_LongBow_rr2.wav"),
        ],
        oct_shift=12, max_sec=2.3, fade_in_ms=80.0, fade_out_ms=240.0,
    )
    orch["wineglass"] = load_bank(
        LIB / "vcsl-natale/Idiophones/Friction Idiophones/Wine Glasses",
        [
            ("D#4", "Releases/Slow/glass1_D#4_Slow_1_Decay.wav"),
            ("F#4", "Releases/Slow/glass2_F#4_Slow_1_Decay.wav"),
            ("A#4", "Releases/Slow/glass3_A#4_Slow_1_Decay.wav"),
            ("D5", "Releases/Slow/glass4_D5_Slow_2_Decay.wav"),
        ],
        oct_shift=12, max_sec=2.5, fade_in_ms=110.0, fade_out_ms=280.0,
    )
    orch["timpani"] = normalize(trim_silence(load_stereo(LIB / "vsco2-ce-natale/Percussion/Timpani/Timpani1_Hit_v1_rr1_Sum.wav", 1.4)), -2.5)
    orch["sleigh1"] = normalize(trim_silence(load_stereo(LIB / "vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav", 0.55)), -3.0)
    orch["sleigh2"] = normalize(trim_silence(load_stereo(LIB / "vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells/Sleighbells_Hit_rr2_Mid.wav", 0.55)), -3.0)
    return orch


class ClipCache:
    def __init__(self, orch: dict):
        self.orch = orch
        self.cache: dict[tuple[str, int, int], np.ndarray] = {}

    def get(self, inst: str, pitch: int, dur_s: float) -> np.ndarray:
        dq = int(round(min(2.5, max(0.22, dur_s)) * 8))
        k = (inst, pitch, dq)
        if k not in self.cache:
            self.cache[k] = self.orch[inst].render_midi(pitch, dq / 8.0)
        return self.cache[k]


def parse_midi_tracks(mid_path: pathlib.Path):
    data = mid_path.read_bytes()
    def read_vlq(pos):
        val = 0
        while True:
            b = data[pos]; pos += 1
            val = (val << 7) | (b & 0x7F)
            if not (b & 0x80): return val, pos
    _fmt, ntrks, tpq = struct.unpack(">HHH", data[8:14])
    pos = 14; tracks = []
    for _ in range(ntrks):
        length = struct.unpack(">I", data[pos + 4:pos + 8])[0]
        pos += 8; end = pos + length
        tick = 0; running = 0; active = {}; notes = []
        while pos < end:
            dt, pos = read_vlq(pos); tick += dt
            b = data[pos]
            if b < 0x80: status = running
            else:
                status = b; pos += 1
                if status < 0xF0: running = status
            if status == 0xFF: pos += 1; mlen, pos = read_vlq(pos); pos += mlen
            elif status in (0xF0, 0xF7): mlen, pos = read_vlq(pos); pos += mlen
            else:
                cmd = status & 0xF0
                if cmd in (0xC0, 0xD0): pos += 1
                else:
                    d1 = data[pos]; d2 = data[pos + 1]; pos += 2
                    if cmd == 0x90 and d2 > 0: active[d1] = (tick, d2)
                    elif cmd == 0x80 or (cmd == 0x90 and d2 == 0):
                        if d1 in active:
                            st, vel = active.pop(d1)
                            notes.append((st / tpq, (tick - st) / tpq, d1, vel))
        tracks.append(notes)
    return tracks


# ─────────────────────────────────────────────────────────────────────────────
# TRACK 01: 01-waltz-of-the-nodes.mp3 (Waltz of the Flowers — Exact 1:00 + Grand Finale)
# ─────────────────────────────────────────────────────────────────────────────
def render_01_waltz(orch: dict, cc: ClipCache) -> None:
    print("Rendering 01-waltz-of-the-nodes.mp3 (1:00 exact Waltz of the Flowers + Ad-Hoc Finale)...")
    tracks = parse_midi_tracks(MIDI_DIR / "Waltz_of_the_Flowers.mid")
    rh, lh = tracks[1], tracks[2]
    # Bars 4..67 (64 bars = 192 beats) @ 206 BPM = 55.92s + 4.08s custom Grand Waltz Finale = 60.000s exact!
    bpm = 206.0
    beat_sec = 60.0 / bpm
    buf = np.zeros((60 * SR, 2), dtype=np.float32)
    bpos = lambda b: int(round(b * beat_sec * SR))

    for st, dur, pitch, vel in rh:
        if st < 11.99 or st >= 203.99:
            continue
        rel = max(0.0, st - 12.0)
        bar_i = int(rel // 3.0)
        v = 0.56 + 0.44 * (vel / 127.0)
        dur_s = max(0.30, min(1.85, dur * beat_sec + 0.35))
        cel_p = pitch + 12 if pitch < 60 else pitch

        mix_linear(buf, cc.get("celesta", cel_p, dur_s), bpos(rel), gain=0.33 * v, pan=0.10)
        mix_linear(buf, cc.get("harp", pitch, min(1.8, dur_s + 0.2)), bpos(rel), gain=0.18 * v, pan=-0.16)
        if bar_i >= 32 and dur >= 0.75 and pitch >= 62:
            mix_linear(buf, cc.get("violin", min(84, pitch), min(2.0, dur_s + 0.25)), bpos(rel), gain=0.14 * v, pan=-0.22)
        if pitch >= 74 and (dur >= 0.45 or bar_i >= 32):
            mix_linear(buf, cc.get("glock", pitch, 0.85), bpos(rel), gain=0.10 * v, pan=0.25)

    for st, dur, pitch, vel in lh:
        if st < 11.99 or st >= 203.99:
            continue
        rel = max(0.0, st - 12.0)
        bt_in_bar = rel % 3.0
        v = 0.56 + 0.44 * (vel / 127.0)
        is_down = bt_in_bar < 0.25 or bt_in_bar > 2.85
        if pitch < 52 or is_down:
            mix_linear(buf, cc.get("harp", pitch, 1.45), bpos(rel), gain=0.26 * v, pan=-0.10)
            mix_linear(buf, cc.get("cel_pizz", max(35, pitch), 0.95), bpos(rel), gain=0.20 * v, pan=-0.22)
        else:
            mix_linear(buf, cc.get("vln_pizz", max(43, pitch), 0.60), bpos(rel), gain=0.145 * v, pan=0.24)
            mix_linear(buf, cc.get("harp", pitch, 0.95), bpos(rel), gain=0.115 * v, pan=-0.18)

    for bar in range(64):
        t0 = bar * 3.0
        mix_linear(buf, orch["sleigh1"], bpos(t0 + 1.0), gain=0.080, pan=0.34)
        mix_linear(buf, orch["sleigh2"], bpos(t0 + 2.0), gain=0.064, pan=-0.30)

    # Ad-hoc D-major Grand Waltz Finale at 55.92s -> rings out cleanly to 60.000s!
    add_adhoc_finale(buf, cc, orch, 192.0 * beat_sec, {
        "dom_bass": "A1", "dom_chord": ["E3", "G3", "C#4"], "pickup": ["A4", "C#5"],
        "bass": "D2", "chord": ["D3", "F#3", "A3"],
        "gliss": ["D3", "F#3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"],
        "top": "D6", "color": "violin", "pad": "cello", "accent": "chimes",
    })

    buf = add_concert_reverb(buf, wet=0.24)
    buf = fit_exact_60s(normalize(np.tanh(buf * 1.12), -1.7))
    save_mp3(buf, TRACKS_DIR / "01-waltz-of-the-nodes.mp3", "96k")


# ─────────────────────────────────────────────────────────────────────────────
# GENERIC SYMPHONIC 1:00 MINI-SUITE COMPOSER (Exact 60.0s + Custom Ad-Hoc Finale!)
# ─────────────────────────────────────────────────────────────────────────────
def render_symphonic_suite(orch: dict, cc: ClipCache, spec: dict) -> None:
    out_name = spec["out"]
    print(f"Rendering {out_name} (1:00 exact {spec['label']})...")
    bpb = spec["bpb"]
    chapters = spec["chapters"]
    bars_per_part = len(spec["prog_A"])
    total_bars = len(chapters) * bars_per_part
    body_beats = total_bars * bpb
    # Auto-calibrate BPM so the main musical body lands at ~55.6s, leaving 4.4s for the custom Ad-Hoc Grand Finale -> 60.000s exact!
    body_sec = spec.get("body_sec", 55.6)
    beat_sec = body_sec / body_beats
    buf = np.zeros((60 * SR, 2), dtype=np.float32)
    bpos = lambda b: int(round(b * beat_sec * SR))

    lead_inst = spec["lead_inst"]
    color_inst = spec["color_inst"]
    pad_inst = spec["pad_inst"]
    accent_inst = spec.get("accent_inst")
    sleigh_mode = spec["sleigh"]
    reverb_wet = spec.get("reverb", 0.24)
    lead_oct_lift = spec.get("lead_oct_lift", 0)

    def m(n): return midi_of(n)

    for ch_idx, ch_cfg in enumerate(chapters):
        bar_base = ch_idx * bars_per_part
        is_B = ch_cfg["part"] == "B"
        mode = ch_cfg["mode"]
        prog = spec["prog_B"] if is_B else spec["prog_A"]
        mel = spec["mel_B"] if is_B else spec["mel_A"]
        counter = spec.get("counter_B" if is_B else "counter_A", [])

        for i, bar_harm in enumerate(prog):
            bar = bar_base + i
            t0 = bar * bpb
            bass = bar_harm[0]
            chord = bar_harm[1]
            bass_mid = bar_harm[2] if len(bar_harm) > 2 else bass

            bx_gain = 0.29 if mode != "intimate" else 0.24
            mix_linear(buf, cc.get("harp", m(bass), 1.7), bpos(t0), gain=bx_gain, pan=-0.10)
            if mode != "intimate":
                mix_linear(buf, cc.get("cel_pizz", max(36, m(bass)), 1.0), bpos(t0), gain=0.22, pan=-0.22)
            if accent_inst == "timpani" and mode in ("trio_full", "finale") and i % 2 == 0:
                mix_linear(buf, orch["timpani"], bpos(t0), gain=0.14, pan=-0.06)

            if pad_inst and mode in ("trio", "trio_full", "finale", "solo"):
                pad_g = 0.115 if mode in ("trio_full", "finale") else 0.085
                for k, cn in enumerate(chord[:2]):
                    p_note = m(cn)
                    if pad_inst == "horn":
                        p_note = max(53, min(69, p_note))
                    elif pad_inst in ("viola", "cello"):
                        p_note = max(48, min(72, p_note))
                    elif pad_inst == "wineglass":
                        p_note = max(63, min(74, p_note + 12))
                    mix_linear(buf, cc.get(pad_inst, p_note, min(2.4, bpb * beat_sec * 1.05)), bpos(t0), gain=pad_g, pan=-0.26 + k * 0.52)

            if mode in ("solo", "trio_full", "finale", "intimate"):
                arp_step = 0.5
                n_steps = int(bpb / arp_step)
                for s_i in range(n_steps):
                    cn = chord[s_i % len(chord)]
                    oct_up = 12 if (s_i >= len(chord) and mode != "intimate") else 0
                    ag = 0.13 if mode == "intimate" else 0.105
                    mix_linear(buf, cc.get("harp", min(86, m(cn) + oct_up), 1.35), bpos(t0 + s_i * arp_step), gain=ag, pan=-0.28 + (s_i % 4) * 0.18)

            if bpb == 3.0:
                if mode != "intimate":
                    for bt in (1.0, 2.0):
                        for cn in chord:
                            mix_linear(buf, cc.get("vln_pizz", m(cn), 0.62), bpos(t0 + bt), gain=0.135, pan=0.22)
                            mix_linear(buf, cc.get("harp", m(cn), 0.95), bpos(t0 + bt), gain=0.095, pan=-0.16)
            elif bpb == 4.0:
                mix_linear(buf, cc.get("harp", m(bass_mid), 1.25), bpos(t0 + 2.0), gain=0.21, pan=-0.08)
                if mode != "intimate":
                    mix_linear(buf, cc.get("cel_pizz", max(36, m(bass_mid)), 0.8), bpos(t0 + 2.0), gain=0.19, pan=-0.18)
                    for bt in (1.0, 3.0):
                        for cn in chord:
                            mix_linear(buf, cc.get("vln_pizz", m(cn), 0.55), bpos(t0 + bt), gain=0.145, pan=0.24)
                            mix_linear(buf, cc.get("harp", m(cn), 0.85), bpos(t0 + bt), gain=0.10, pan=-0.16)
            elif bpb == 2.0:
                if mode != "intimate":
                    for cn in chord:
                        mix_linear(buf, cc.get("vln_pizz", m(cn), 0.52), bpos(t0 + 1.0), gain=0.15, pan=0.22)
                        mix_linear(buf, cc.get("harp", m(cn), 0.85), bpos(t0 + 1.0), gain=0.10, pan=-0.16)

            smult = 0.65 if mode == "intimate" else (1.12 if mode == "finale" else 1.0)
            if sleigh_mode == "waltz":
                mix_linear(buf, orch["sleigh1"], bpos(t0 + 1.0), gain=0.072 * smult, pan=0.32)
                mix_linear(buf, orch["sleigh2"], bpos(t0 + 2.0), gain=0.058 * smult, pan=-0.28)
            elif sleigh_mode == "jingle_4":
                mix_linear(buf, orch["sleigh1"], bpos(t0 + 1.0), gain=0.092 * smult, pan=0.32)
                mix_linear(buf, orch["sleigh2"], bpos(t0 + 3.0), gain=0.092 * smult, pan=-0.32)
                mix_linear(buf, orch["sleigh1"], bpos(t0 + 2.0), gain=0.044 * smult, pan=0.14)
            elif sleigh_mode == "upbeat_4":
                mix_linear(buf, orch["sleigh1"], bpos(t0 + 1.0), gain=0.078 * smult, pan=0.30)
                mix_linear(buf, orch["sleigh2"], bpos(t0 + 3.0), gain=0.078 * smult, pan=-0.30)
            elif sleigh_mode == "duple_2":
                mix_linear(buf, orch["sleigh1" if bar % 2 == 0 else "sleigh2"], bpos(t0 + 1.0), gain=0.064 * smult, pan=0.26 if bar % 2 == 0 else -0.26)
            elif sleigh_mode == "whisper":
                if bar % 2 == 0:
                    mix_linear(buf, orch["sleigh1"], bpos(t0 + (1.5 if bpb == 3.0 else 1.0)), gain=0.042 * smult, pan=0.24)

        for bar_i, bt_i, note, dur_b, vel in mel:
            rel = (bar_base + bar_i) * bpb + bt_i
            p = m(note) + lead_oct_lift
            dur_s = max(0.28, min(2.2, dur_b * beat_sec + 0.38))

            cel_p = p + 12 if p < 60 else (p - 12 if p > 96 else p)
            if mode == "solo":
                mix_linear(buf, cc.get(color_inst, min(86, p), min(2.1, dur_s + 0.15)), bpos(rel), gain=0.30 * vel, pan=-0.10)
                mix_linear(buf, cc.get("celesta", cel_p, dur_s), bpos(rel), gain=0.18 * vel, pan=0.16)
            elif mode == "intimate":
                mix_linear(buf, cc.get(lead_inst, cel_p, dur_s), bpos(rel), gain=0.34 * vel, pan=0.08)
                mix_linear(buf, cc.get("harp", min(86, p), min(1.9, dur_s + 0.25)), bpos(rel), gain=0.18 * vel, pan=-0.14)
            elif mode in ("trio", "trio_full"):
                mix_linear(buf, cc.get(lead_inst, cel_p, dur_s), bpos(rel), gain=0.29 * vel, pan=0.12)
                mix_linear(buf, cc.get(color_inst, min(86, p), min(2.0, dur_s + 0.12)), bpos(rel), gain=0.21 * vel, pan=-0.16)
                if mode == "trio_full" and p >= 72:
                    mix_linear(buf, cc.get("glock", min(96, p), 0.85), bpos(rel), gain=0.10 * vel, pan=0.24)
            elif mode == "finale":
                mix_linear(buf, cc.get(lead_inst, cel_p, dur_s), bpos(rel), gain=0.34 * vel, pan=0.10)
                mix_linear(buf, cc.get(color_inst, min(86, p), min(2.0, dur_s + 0.15)), bpos(rel), gain=0.22 * vel, pan=-0.16)
                mix_linear(buf, cc.get("harp", min(86, p), min(1.9, dur_s + 0.2)), bpos(rel), gain=0.16 * vel, pan=-0.06)
                if p >= 70:
                    mix_linear(buf, cc.get("glock", min(96, p), 0.9), bpos(rel), gain=0.12 * vel, pan=0.25)
            else:
                mix_linear(buf, cc.get(lead_inst, cel_p, dur_s), bpos(rel), gain=0.33 * vel, pan=0.10)
                mix_linear(buf, cc.get("harp", min(86, p), min(1.8, dur_s + 0.2)), bpos(rel), gain=0.17 * vel, pan=-0.14)
                if accent_inst in ("xylo", "marimba") and dur_b <= 0.55:
                    mix_linear(buf, cc.get(accent_inst, min(88, p), 0.65), bpos(rel), gain=0.15 * vel, pan=-0.22)
                elif p >= 76:
                    mix_linear(buf, cc.get("glock", min(96, p), 0.8), bpos(rel), gain=0.09 * vel, pan=0.24)

            if accent_inst == "chimes" and bt_i < 0.1 and bar_i % 2 == 0 and mode in ("main", "trio_full", "finale"):
                ch_p = max(60, min(76, p - 12 if p > 76 else p))
                mix_linear(buf, cc.get("chimes", ch_p, 1.8), bpos(rel), gain=0.105 * vel, pan=-0.04)

        if counter and mode in ("main", "trio_full", "finale"):
            for bar_c, bt_c, note_c, dur_c in counter:
                rel = (bar_base + bar_c) * bpb + bt_c
                pc = m(note_c)
                mix_linear(buf, cc.get(color_inst, min(86, pc), dur_c * beat_sec + 0.25), bpos(rel), gain=0.18, pan=-0.26)

    # Add the song's tailored Ad-Hoc Grand Finale right after the last bar -> exact 60.000s!
    add_adhoc_finale(buf, cc, orch, body_sec, spec["finale"])

    buf = add_concert_reverb(buf, wet=reverb_wet)
    buf = fit_exact_60s(normalize(np.tanh(buf * 1.12), -1.7))
    save_mp3(buf, TRACKS_DIR / out_name, "96k")


# Helper to repeat an 8-bar block or build concise 16-bar melodic scores cleanly
def expand_mel(phrases):
    out = []
    for bar, notes in phrases:
        for bt, n, dur, *rest in notes:
            vel = rest[0] if rest else 0.9
            out.append((bar, bt, n, dur, vel))
    return out


# ─────────────────────────────────────────────────────────────────────────────
# 10 ORIGINAL 3-MINUTE SYMPHONIC COMPOSITIONS (ZERO FLUTE, ZERO RELIGION, 100% PD/ORIGINAL)
# ─────────────────────────────────────────────────────────────────────────────
SUITES = [
    # 02 · sugar_plum_daemon.mid — E minor 2/4 Music-Box Nocturne (Celesta + Marimba + Bassoon/Cello + Pizzicato)
    # 16 bars/ch * 6 chapters = 96 bars = 192 beats @ 64 BPM? Wait: 96 bars * 2 = 192 beats -> 12 chapters? No: 16 bars * 2 = 32 beats; 9 chapters = 288 beats @ 96 BPM = 180.0s!
    {
        "out": "02-sugar-plum-daemon.mp3",
        "label": "Original Music-Box Nocturne (Celesta + Marimba + Strings)",
        "bpm": 104.0, "bpb": 2.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "marimba", "pad_inst": "cello", "accent_inst": "marimba",
        "sleigh": "whisper", "reverb": 0.26,
        "chapters": [
            {"part": "A", "mode": "intimate"},
            {"part": "B", "mode": "trio"},
            {"part": "A", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "B1", "dom_chord": ["F#3", "B3", "D#4"], "pickup": ["B4", "D#5"],
            "bass": "E2", "chord": ["E3", "G3", "B3"],
            "gliss": ["E3", "G3", "B3", "E4", "G4", "B4", "E5", "G5", "B5", "E6"],
            "top": "E6", "color": "marimba", "pad": "cello", "accent": None,
        },
        "prog_A": [
            ("E2", ["B3", "E4", "G4"]), ("E2", ["B3", "E4", "G4"]),
            ("A2", ["C4", "E4", "A4"]), ("B1", ["B3", "D#4", "F#4"]),
            ("E2", ["B3", "E4", "G4"]), ("C2", ["C4", "E4", "G4"]),
            ("F#2", ["A3", "C4", "F#4"]), ("B1", ["B3", "D#4", "F#4"]),
            ("E2", ["B3", "E4", "G4"]), ("G2", ["B3", "D4", "G4"]),
            ("C2", ["C4", "E4", "G4"]), ("A2", ["C4", "E4", "A4"]),
            ("B1", ["B3", "E4", "G4"]), ("B1", ["B3", "D#4", "F#4"]),
            ("E2", ["B3", "E4", "G4"]), ("B1", ["B3", "D#4", "F#4"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"B5",0.5),(0.5,"G5",0.5),(1.0,"B5",0.5),(1.5,"E6",0.5)]),
            (1, [(0.0,"D#6",0.5),(0.5,"B5",0.5),(1.0,"G5",1.0)]),
            (2, [(0.0,"C6",0.5),(0.5,"A5",0.5),(1.0,"E5",0.5),(1.5,"A5",0.5)]),
            (3, [(0.0,"F#5",1.0),(1.0,"B5",1.0)]),
            (4, [(0.0,"G5",0.5),(0.5,"F#5",0.5),(1.0,"E5",0.5),(1.5,"G5",0.5)]),
            (5, [(0.0,"C6",0.5),(0.5,"B5",0.5),(1.0,"G5",1.0)]),
            (6, [(0.0,"A5",0.5),(0.5,"F#5",0.5),(1.0,"D#5",0.5),(1.5,"F#5",0.5)]),
            (7, [(0.0,"B5",1.5),(1.5,"A5",0.5)]),
            (8, [(0.0,"G5",0.5),(0.5,"B5",0.5),(1.0,"E6",0.5),(1.5,"D6",0.5)]),
            (9, [(0.0,"B5",0.5),(0.5,"G5",0.5),(1.0,"D6",1.0)]),
            (10, [(0.0,"E6",0.5),(0.5,"C6",0.5),(1.0,"G5",0.5),(1.5,"C6",0.5)]),
            (11, [(0.0,"A5",0.5),(0.5,"E5",0.5),(1.0,"C6",1.0)]),
            (12, [(0.0,"B5",0.5),(0.5,"G5",0.5),(1.0,"E5",0.5),(1.5,"G5",0.5)]),
            (13, [(0.0,"F#5",0.5),(0.5,"D#5",0.5),(1.0,"B5",1.0)]),
            (14, [(0.0,"E5",1.0),(1.0,"G5",0.5),(1.5,"B5",0.5)]),
            (15, [(0.0,"F#5",1.0),(1.0,"D#5",1.0)]),
        ]),
        "prog_B": [
            ("C2", ["C4", "E4", "G4"]), ("G2", ["B3", "D4", "G4"]),
            ("A2", ["C4", "E4", "A4"]), ("E2", ["B3", "E4", "G4"]),
            ("F#2", ["A3", "D4", "F#4"]), ("G2", ["B3", "D4", "G4"]),
            ("C2", ["C4", "E4", "G4"]), ("B1", ["B3", "D#4", "F#4"]),
            ("C2", ["C4", "E4", "G4"]), ("D2", ["A3", "D4", "F#4"]),
            ("G2", ["B3", "D4", "G4"]), ("E2", ["B3", "E4", "G4"]),
            ("A2", ["C4", "E4", "A4"]), ("F#2", ["A3", "C4", "F#4"]),
            ("B1", ["B3", "D#4", "F#4"]), ("B1", ["A3", "D#4", "F#4"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"E6",0.75),(0.75,"D6",0.25),(1.0,"C6",1.0)]),
            (1, [(0.0,"D6",0.75),(0.75,"C6",0.25),(1.0,"B5",1.0)]),
            (2, [(0.0,"C6",0.5),(0.5,"B5",0.5),(1.0,"A5",1.0)]),
            (3, [(0.0,"G5",1.0),(1.0,"B5",1.0)]),
            (4, [(0.0,"A5",0.5),(0.5,"F#5",0.5),(1.0,"D5",0.5),(1.5,"A5",0.5)]),
            (5, [(0.0,"B5",1.0),(1.0,"G5",1.0)]),
            (6, [(0.0,"E5",0.5),(0.5,"G5",0.5),(1.0,"C6",1.0)]),
            (7, [(0.0,"B5",1.5),(1.5,"F#5",0.5)]),
            (8, [(0.0,"G5",0.5),(0.5,"C6",0.5),(1.0,"E6",1.0)]),
            (9, [(0.0,"F#6",0.5),(0.5,"D6",0.5),(1.0,"A5",1.0)]),
            (10, [(0.0,"B5",0.5),(0.5,"D6",0.5),(1.0,"G6",1.0)]),
            (11, [(0.0,"E6",1.0),(1.0,"B5",1.0)]),
            (12, [(0.0,"C6",0.5),(0.5,"A5",0.5),(1.0,"E6",1.0)]),
            (13, [(0.0,"D#6",0.5),(0.5,"C6",0.5),(1.0,"A5",1.0)]),
            (14, [(0.0,"B5",1.0),(1.0,"F#5",0.5),(1.5,"A5",0.5)]),
            (15, [(0.0,"G5",0.5),(0.5,"F#5",0.5),(1.0,"D#5",1.0)]),
        ]),
        "counter_A": [(1,1.0,"E5",0.5),(3,1.0,"D#5",0.5),(5,1.0,"E5",0.5),(7,1.0,"F#5",0.5),(9,1.0,"G5",0.5),(11,1.0,"E5",0.5),(13,1.0,"F#5",0.5),(15,1.0,"B4",0.8)],
    },

    # 03 · carol_of_the_blocks.mid — D minor 3/4 Winter Ostinato (Glockenspiel + Tubular Bells + Bowed Vibraphone + Celesta)
    # 16 bars * 3 = 48 beats/ch; 10 chapters = 480 beats @ 160 BPM = 180.0s!
    {
        "out": "03-carol-of-the-blocks.mp3",
        "label": "Original Winter Ostinato (Bowed Vibraphone + Tubular Bells + Glockenspiel)",
        "bpm": 156.0, "bpb": 3.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "vibes", "pad_inst": "viola", "accent_inst": "chimes",
        "sleigh": "waltz", "reverb": 0.25,
        "chapters": [
            {"part": "A", "mode": "main"},
            {"part": "B", "mode": "trio_full"},
            {"part": "A", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "A1", "dom_chord": ["E3", "G3", "C#4"], "pickup": ["A4", "C#5"],
            "bass": "D2", "chord": ["D3", "F3", "A3"],
            "gliss": ["D3", "F3", "A3", "D4", "F4", "A4", "D5", "F5", "A5", "D6"],
            "top": "D6", "color": "vibes", "pad": "viola", "accent": "chimes",
        },
        "prog_A": [
            ("D2", ["D3", "F3", "A3"]), ("D2", ["D3", "F3", "A3"]),
            ("C2", ["C3", "E3", "A3"]), ("C2", ["C3", "E3", "A3"]),
            ("Bb1", ["D3", "F3", "Bb3"]), ("Bb1", ["D3", "F3", "Bb3"]),
            ("A1", ["C#3", "E3", "A3"]), ("A1", ["C#3", "E3", "A3"]),
            ("D2", ["D3", "F3", "A3"]), ("F2", ["C3", "F3", "A3"]),
            ("G2", ["D3", "G3", "Bb3"]), ("Bb1", ["D3", "F3", "Bb3"]),
            ("G2", ["D3", "G3", "Bb3"]), ("A1", ["C#3", "E3", "A3"]),
            ("D2", ["D3", "F3", "A3"]), ("A1", ["C#3", "E3", "A3"]),
        ],
        "mel_A": expand_mel([
            # Hypnotic 3/4 winter 4-note ostinato motif (original contour!)
            (0, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"F5",1.0)]),
            (1, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"F5",1.0)]),
            (2, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"E5",1.0)]),
            (3, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"E5",1.0)]),
            (4, [(0.0,"Bb5",1.0),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"F5",1.0)]),
            (5, [(0.0,"Bb5",1.0),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"F5",1.0)]),
            (6, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"E5",1.0)]),
            (7, [(0.0,"E5",1.0),(1.0,"F5",0.5),(1.5,"G5",0.5),(2.0,"A5",1.0)]),
            (8, [(0.0,"D6",1.0),(1.0,"C6",0.5),(1.5,"D6",0.5),(2.0,"A5",1.0)]),
            (9, [(0.0,"C6",1.0),(1.0,"Bb5",0.5),(1.5,"C6",0.5),(2.0,"A5",1.0)]),
            (10, [(0.0,"Bb5",1.0),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"G5",1.0)]),
            (11, [(0.0,"F5",1.0),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"Bb5",1.0)]),
            (12, [(0.0,"G5",1.0),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"G5",1.0)]),
            (13, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"E5",1.0)]),
            (14, [(0.0,"D5",1.5),(1.5,"F5",0.5),(2.0,"A5",1.0)]),
            (15, [(0.0,"G5",1.0),(1.0,"F5",0.5),(1.5,"E5",0.5),(2.0,"C#5",1.0)]),
        ]),
        "prog_B": [
            ("F2", ["C3", "F3", "A3"]), ("C2", ["C3", "E3", "G3"]),
            ("D2", ["D3", "F3", "A3"]), ("A1", ["C3", "E3", "A3"]),
            ("Bb1", ["D3", "F3", "Bb3"]), ("F2", ["C3", "F3", "A3"]),
            ("G2", ["D3", "G3", "Bb3"]), ("C2", ["C3", "E3", "G3"]),
            ("F2", ["C3", "F3", "A3"]), ("G2", ["D3", "G3", "Bb3"]),
            ("A2", ["C#3", "E3", "A3"]), ("D2", ["D3", "F3", "A3"]),
            ("Bb1", ["D3", "F3", "Bb3"]), ("G2", ["D3", "G3", "Bb3"]),
            ("A1", ["C#3", "E3", "A3"]), ("A1", ["E3", "G3", "A3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"F5",1.5),(1.5,"G5",0.5),(2.0,"A5",1.0)]),
            (1, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (2, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"D5",1.0)]),
            (3, [(0.0,"E5",2.0),(2.0,"A5",1.0)]),
            (4, [(0.0,"Bb5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (5, [(0.0,"A5",2.0),(2.0,"F5",1.0)]),
            (6, [(0.0,"G5",1.0),(1.0,"A5",1.0),(2.0,"Bb5",1.0)]),
            (7, [(0.0,"C6",2.0),(2.0,"G5",1.0)]),
            (8, [(0.0,"A5",1.5),(1.5,"C6",0.5),(2.0,"F6",1.0)]),
            (9, [(0.0,"E6",1.5),(1.5,"D6",0.5),(2.0,"Bb5",1.0)]),
            (10, [(0.0,"C#6",2.0),(2.0,"A5",1.0)]),
            (11, [(0.0,"D6",2.0),(2.0,"A5",1.0)]),
            (12, [(0.0,"Bb5",1.0),(1.0,"A5",1.0),(2.0,"G5",1.0)]),
            (13, [(0.0,"G5",1.0),(1.0,"F5",1.0),(2.0,"E5",1.0)]),
            (14, [(0.0,"A5",2.0),(2.0,"G5",1.0)]),
            (15, [(0.0,"E5",1.5),(1.5,"F5",0.5),(2.0,"G5",1.0)]),
        ]),
        "counter_B": [(1,2.0,"C6",1.0),(3,2.0,"C6",1.0),(5,2.0,"C6",1.0),(7,2.0,"E6",1.0),(11,2.0,"F6",1.0),(14,2.0,"C#6",1.0)],
    },

    # 04 · jingle_sats.mid — F major 4/4 Sleigh-Trot Polka (our beloved orig-02, flute replaced by Xylophone + French Horn!)
    # 16 bars * 4 = 64 beats/ch; 6 chapters = 384 beats @ 128 BPM = 180.0s!
    {
        "out": "04-jingle-sats.mp3",
        "label": "Original Sleigh-Trot Polka (Celesta + Xylophone + French Horn)",
        "bpm": 138.0, "bpb": 4.0, "body_sec": 55.6,
        "lead_inst": "celesta", "color_inst": "xylo", "pad_inst": "horn", "accent_inst": "xylo",
        "sleigh": "jingle_4", "reverb": 0.21,
        "chapters": [
            {"part": "A", "mode": "main"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "C2", "dom_chord": ["E3", "G3", "Bb3"], "pickup": ["C5", "E5"],
            "bass": "F2", "chord": ["F3", "A3", "C4"],
            "gliss": ["F3", "A3", "C4", "F4", "A4", "C5", "F5", "A5", "C6"],
            "top": "F6", "color": "xylo", "pad": "horn", "accent": None,
        },
        "prog_A": [
            ("F2",["A3","C4","F4"],"C3"), ("E2",["G3","C4","E4"],"C3"),
            ("D2",["F3","A3","D4"],"A2"), ("A2",["C4","E4","A4"],"E3"),
            ("Bb1",["D3","F3","Bb3"],"F2"), ("A1",["C3","F3","A3"],"F2"),
            ("G2",["Bb3","D4","G4"],"D3"), ("C2",["Bb3","C4","E4"],"G2"),
            ("Bb1",["D3","F3","Bb3"],"F2"), ("C2",["E3","G3","Bb3"],"G2"),
            ("A2",["C4","E4","A4"],"E3"), ("D2",["F3","A3","D4"],"A2"),
            ("G2",["Bb3","D4","F4"],"D3"), ("C2",["E3","G3","Bb3"],"G2"),
            ("F2",["A3","C4","F4"],"C3"), ("C2",["E3","G3","Bb3"],"G2"),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"C5",0.5),(0.5,"F5",0.5),(1.0,"A5",0.5),(1.5,"G5",0.5),(2.0,"F5",1.0),(3.0,"C5",0.5),(3.5,"D5",0.5)]),
            (1, [(0.0,"E5",0.5),(0.5,"G5",0.5),(1.0,"C6",0.5),(1.5,"Bb5",0.5),(2.0,"G5",1.5),(3.5,"E5",0.5)]),
            (2, [(0.0,"F5",0.5),(0.5,"A5",0.5),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"D5",1.0),(3.0,"F5",1.0)]),
            (3, [(0.0,"E5",1.0),(1.0,"C5",0.5),(1.5,"E5",0.5),(2.0,"A5",1.5),(3.5,"G5",0.5)]),
            (4, [(0.0,"F5",0.5),(0.5,"D5",0.5),(1.0,"Bb5",1.0),(2.0,"A5",0.5),(2.5,"G5",0.5),(3.0,"F5",1.0)]),
            (5, [(0.0,"C5",0.5),(0.5,"F5",0.5),(1.0,"A5",1.0),(2.0,"G5",0.5),(2.5,"F5",0.5),(3.0,"C5",1.0)]),
            (6, [(0.0,"D5",0.5),(0.5,"F5",0.5),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"Bb5",1.0),(3.0,"A5",1.0)]),
            (7, [(0.0,"G5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0),(3.0,"E5",0.5),(3.5,"G5",0.5)]),
            (8, [(0.0,"Bb5",1.0),(1.0,"A5",0.5),(1.5,"G5",0.5),(2.0,"F5",1.0),(3.0,"D5",1.0)]),
            (9, [(0.0,"G5",1.0),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"C6",1.5),(3.5,"Bb5",0.5)]),
            (10, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"E5",1.0),(3.0,"A5",1.0)]),
            (11, [(0.0,"F5",1.0),(1.0,"E5",0.5),(1.5,"D5",0.5),(2.0,"A5",1.5),(3.5,"G5",0.5)]),
            (12, [(0.0,"F5",0.5),(0.5,"G5",0.5),(1.0,"A5",0.5),(1.5,"Bb5",0.5),(2.0,"A5",1.0),(3.0,"G5",1.0)]),
            (13, [(0.0,"E5",0.5),(0.5,"G5",0.5),(1.0,"Bb5",0.5),(1.5,"C6",0.5),(2.0,"A5",1.0),(3.0,"G5",1.0)]),
            (14, [(0.0,"F5",1.0),(1.0,"A5",0.5),(1.5,"C6",0.5),(2.0,"F6",1.5),(3.5,"C6",0.5)]),
            (15, [(0.0,"Bb5",0.5),(0.5,"A5",0.5),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"E5",1.0),(3.0,"G5",1.0)]),
        ]),
        "prog_B": [
            ("D2",["F3","A3","D4"],"A2"), ("Bb1",["D3","F3","Bb3"],"F2"),
            ("C2",["E3","G3","C4"],"G2"), ("F2",["A3","C4","F4"],"C3"),
            ("G2",["Bb3","D4","G4"],"D3"), ("A2",["C#4","E4","A4"],"E3"),
            ("D2",["F3","A3","D4"],"A2"), ("C2",["E3","G3","Bb3"],"G2"),
            ("F2",["A3","C4","F4"],"C3"), ("Bb1",["D3","F3","Bb3"],"F2"),
            ("G2",["Bb3","D4","G4"],"D3"), ("C2",["E3","G3","C4"],"G2"),
            ("A2",["C4","E4","A4"],"E3"), ("D2",["F3","A3","D4"],"A2"),
            ("G2",["Bb3","D4","G4"],"D3"), ("C2",["E3","G3","Bb3"],"G2"),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"A5",1.0),(1.0,"F5",0.5),(1.5,"G5",0.5),(2.0,"A5",1.0),(3.0,"D5",1.0)]),
            (1, [(0.0,"Bb5",1.0),(1.0,"F5",0.5),(1.5,"G5",0.5),(2.0,"F5",1.5),(3.5,"D5",0.5)]),
            (2, [(0.0,"E5",0.5),(0.5,"G5",0.5),(1.0,"C6",1.0),(2.0,"Bb5",1.0),(3.0,"G5",1.0)]),
            (3, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F5",2.0)]),
            (4, [(0.0,"G5",0.5),(0.5,"Bb5",0.5),(1.0,"D6",1.0),(2.0,"C6",1.0),(3.0,"Bb5",1.0)]),
            (5, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"E5",2.0)]),
            (6, [(0.0,"F5",0.5),(0.5,"A5",0.5),(1.0,"D6",1.0),(2.0,"C6",1.0),(3.0,"A5",1.0)]),
            (7, [(0.0,"G5",2.0),(2.0,"C5",1.0),(3.0,"E5",1.0)]),
            (8, [(0.0,"F5",0.5),(0.5,"A5",0.5),(1.0,"C6",1.0),(2.0,"A5",1.0),(3.0,"F5",1.0)]),
            (9, [(0.0,"D5",0.5),(0.5,"F5",0.5),(1.0,"Bb5",1.0),(2.0,"A5",1.0),(3.0,"G5",1.0)]),
            (10, [(0.0,"G5",0.5),(0.5,"Bb5",0.5),(1.0,"D6",1.0),(2.0,"C6",1.0),(3.0,"Bb5",1.0)]),
            (11, [(0.0,"C6",1.5),(1.5,"Bb5",0.5),(2.0,"G5",2.0)]),
            (12, [(0.0,"A5",0.5),(0.5,"C6",0.5),(1.0,"E6",1.0),(2.0,"D6",1.0),(3.0,"C6",1.0)]),
            (13, [(0.0,"D6",1.0),(1.0,"C6",0.5),(1.5,"Bb5",0.5),(2.0,"A5",2.0)]),
            (14, [(0.0,"Bb5",0.5),(0.5,"A5",0.5),(1.0,"G5",0.5),(1.5,"F5",0.5),(2.0,"G5",1.0),(3.0,"A5",1.0)]),
            (15, [(0.0,"G5",1.0),(1.0,"E5",0.5),(1.5,"G5",0.5),(2.0,"C6",1.0),(3.0,"Bb5",1.0)]),
        ]),
        "counter_A": [(1,2.5,"E6",0.5),(3,2.5,"C6",0.5),(7,2.5,"C6",0.5),(9,2.5,"E6",0.5),(14,2.5,"A5",0.5)],
    },

    # 05 · deck_the_stack.mid — D major 4/4 Festive Galop (Clarinet + Marimba + Celesta + Harp + Pizzicato)
    # 16 bars * 4 = 64 beats/ch; 6 chapters = 384 beats @ 128 BPM = 180.0s!
    {
        "out": "05-deck-the-stack.mp3",
        "label": "Original Festive Galop (Clarinet + Marimba + Celesta)",
        "bpm": 138.0, "bpb": 4.0, "body_sec": 55.6,
        "lead_inst": "celesta", "color_inst": "clarinet", "pad_inst": "viola", "accent_inst": "marimba",
        "sleigh": "upbeat_4", "reverb": 0.22,
        "chapters": [
            {"part": "A", "mode": "solo"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "A1", "dom_chord": ["E3", "G3", "C#4"], "pickup": ["A4", "C#5"],
            "bass": "D2", "chord": ["D3", "F#3", "A3"],
            "gliss": ["D3", "F#3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"],
            "top": "D6", "color": "clarinet", "pad": "viola", "accent": None,
        },
        "prog_A": [
            ("D2",["F#3","A3","D4"],"A2"), ("G2",["G3","B3","D4"],"D3"),
            ("D2",["F#3","A3","D4"],"A2"), ("A1",["E3","G3","A3"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("B1",["F#3","B3","D4"],"F#2"),
            ("E2",["G3","B3","E4"],"B2"), ("A1",["E3","G3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("G2",["G3","B3","D4"],"D3"),
            ("F#2",["F#3","A3","C#4"],"C#3"), ("B1",["F#3","B3","D4"],"F#2"),
            ("G2",["G3","B3","D4"],"D3"), ("A1",["E3","G3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("A1",["E3","G3","C#4"],"E2"),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",1.0),(3.0,"D5",1.0)]),
            (1, [(0.0,"G5",0.5),(0.5,"A5",0.5),(1.0,"B5",1.0),(2.0,"A5",1.0),(3.0,"G5",1.0)]),
            (2, [(0.0,"F#5",1.0),(1.0,"E5",0.5),(1.5,"F#5",0.5),(2.0,"A5",1.0),(3.0,"F#5",1.0)]),
            (3, [(0.0,"E5",1.5),(1.5,"D5",0.5),(2.0,"E5",2.0)]),
            (4, [(0.0,"F#5",0.5),(0.5,"G5",0.5),(1.0,"A5",1.0),(2.0,"D6",1.0),(3.0,"A5",1.0)]),
            (5, [(0.0,"B5",1.0),(1.0,"A5",0.5),(1.5,"G5",0.5),(2.0,"F#5",2.0)]),
            (6, [(0.0,"E5",0.5),(0.5,"F#5",0.5),(1.0,"G5",0.5),(1.5,"A5",0.5),(2.0,"B5",1.0),(3.0,"G5",1.0)]),
            (7, [(0.0,"A5",2.0),(2.0,"E5",1.0),(3.0,"G5",1.0)]),
            (8, [(0.0,"F#5",1.5),(1.5,"G5",0.5),(2.0,"A5",1.0),(3.0,"D6",1.0)]),
            (9, [(0.0,"B5",0.5),(0.5,"C#6",0.5),(1.0,"D6",1.0),(2.0,"B5",1.0),(3.0,"G5",1.0)]),
            (10, [(0.0,"A5",1.0),(1.0,"F#5",0.5),(1.5,"A5",0.5),(2.0,"C#6",2.0)]),
            (11, [(0.0,"D6",1.0),(1.0,"C#6",0.5),(1.5,"B5",0.5),(2.0,"F#5",2.0)]),
            (12, [(0.0,"G5",0.5),(0.5,"A5",0.5),(1.0,"B5",1.0),(2.0,"A5",1.0),(3.0,"G5",1.0)]),
            (13, [(0.0,"F#5",0.5),(0.5,"G5",0.5),(1.0,"A5",1.0),(2.0,"E5",1.0),(3.0,"C#5",1.0)]),
            (14, [(0.0,"D5",1.0),(1.0,"F#5",0.5),(1.5,"A5",0.5),(2.0,"D6",2.0)]),
            (15, [(0.0,"C#6",1.0),(1.0,"B5",0.5),(1.5,"A5",0.5),(2.0,"G5",1.0),(3.0,"E5",1.0)]),
        ]),
        "prog_B": [
            ("G2",["G3","B3","D4"],"D3"), ("D2",["F#3","A3","D4"],"A2"),
            ("E2",["G3","B3","E4"],"B2"), ("A1",["E3","G3","C#4"],"E2"),
            ("B1",["F#3","B3","D4"],"F#2"), ("F#2",["F#3","A3","C#4"],"C#3"),
            ("G2",["G3","B3","D4"],"D3"), ("A1",["E3","G3","C#4"],"E2"),
            ("G2",["G3","B3","D4"],"D3"), ("A2",["E3","A3","C#4"],"E3"),
            ("B1",["F#3","B3","D4"],"F#2"), ("G2",["G3","B3","D4"],"D3"),
            ("D2",["F#3","A3","D4"],"A2"), ("E2",["G3","B3","E4"],"B2"),
            ("A1",["E3","G3","C#4"],"E2"), ("A1",["G3","A3","C#4"],"E2"),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"B5",1.0),(1.0,"D6",1.0),(2.0,"B5",1.0),(3.0,"G5",1.0)]),
            (1, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",2.0)]),
            (2, [(0.0,"G5",1.0),(1.0,"B5",1.0),(2.0,"E6",1.0),(3.0,"B5",1.0)]),
            (3, [(0.0,"C#6",2.0),(2.0,"A5",2.0)]),
            (4, [(0.0,"D6",1.0),(1.0,"B5",0.5),(1.5,"C#6",0.5),(2.0,"D6",1.0),(3.0,"B5",1.0)]),
            (5, [(0.0,"A5",1.5),(1.5,"F#5",0.5),(2.0,"C#6",2.0)]),
            (6, [(0.0,"B5",1.0),(1.0,"A5",0.5),(1.5,"G5",0.5),(2.0,"D5",2.0)]),
            (7, [(0.0,"E5",1.0),(1.0,"G5",1.0),(2.0,"A5",2.0)]),
            (8, [(0.0,"B5",0.5),(0.5,"A5",0.5),(1.0,"G5",1.0),(2.0,"D6",1.5),(3.5,"B5",0.5)]),
            (9, [(0.0,"C#6",1.0),(1.0,"A5",1.0),(2.0,"E6",2.0)]),
            (10, [(0.0,"D6",1.0),(1.0,"C#6",0.5),(1.5,"B5",0.5),(2.0,"F#5",2.0)]),
            (11, [(0.0,"G5",0.5),(0.5,"A5",0.5),(1.0,"B5",1.0),(2.0,"D6",2.0)]),
            (12, [(0.0,"A5",1.0),(1.0,"F#5",1.0),(2.0,"D6",2.0)]),
            (13, [(0.0,"B5",1.0),(1.0,"G5",1.0),(2.0,"E6",2.0)]),
            (14, [(0.0,"C#6",1.0),(1.0,"A5",0.5),(1.5,"B5",0.5),(2.0,"A5",2.0)]),
            (15, [(0.0,"G5",1.0),(1.0,"F#5",0.5),(1.5,"E5",0.5),(2.0,"A5",2.0)]),
        ]),
        "counter_A": [(3,2.5,"A5",0.8),(5,2.5,"D5",0.8),(7,2.5,"C#5",0.8),(11,2.5,"D5",0.8)],
    },

    # 06 · merry_shipmas.mid — G major 3/4 Cinema Winter Waltz (our beloved orig-01, flute replaced by Warm Violin Strings + French Horn!)
    # 16 bars * 3 = 48 beats/ch; 8 chapters = 384 beats @ 128 BPM = 180.0s!
    {
        "out": "06-merry-shipmas.mp3",
        "label": "Original Winter Waltz (Celesta + Warm Strings + French Horn)",
        "bpm": 156.0, "bpb": 3.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "violin", "pad_inst": "horn", "accent_inst": None,
        "sleigh": "waltz", "reverb": 0.25,
        "chapters": [
            {"part": "A", "mode": "intimate"},
            {"part": "B", "mode": "trio_full"},
            {"part": "A", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "D2", "dom_chord": ["A3", "C4", "F#4"], "pickup": ["D5", "F#5"],
            "bass": "G2", "chord": ["G3", "B3", "D4"],
            "gliss": ["G3", "B3", "D4", "G4", "B4", "D5", "G5", "B5", "D6"],
            "top": "G6", "color": "violin", "pad": "horn", "accent": None,
        },
        "prog_A": [
            ("G2",["D3","G3","B3"]), ("F#2",["D3","A3","D4"]),
            ("E2",["B2","G3","B3"]), ("B2",["F#3","A3","D4"]),
            ("C2",["G2","E3","G3"]), ("B1",["G2","D3","G3"]),
            ("A2",["E3","G3","C4"]), ("D2",["A2","F#3","C4"]),
            ("G2",["D3","G3","B3"]), ("B1",["F#2","D#3","A3"]),
            ("E2",["B2","G3","B3"]), ("D2",["G2","B2","F3"]),
            ("C2",["G2","E3","B3"]), ("C2",["G2","Eb3","A3"]),
            ("D2",["G2","B2","D3"]), ("D2",["A2","F#3","C4"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"B4",1.5),(1.5,"D5",0.5),(2.0,"G5",1.0)]),
            (1, [(0.0,"F#5",2.0),(2.0,"D5",1.0)]),
            (2, [(0.0,"E5",1.5),(1.5,"F#5",0.5),(2.0,"G5",1.0)]),
            (3, [(0.0,"D5",2.0),(2.0,"B4",1.0)]),
            (4, [(0.0,"E5",1.5),(1.5,"D5",0.5),(2.0,"C5",1.0)]),
            (5, [(0.0,"B4",1.5),(1.5,"A4",0.5),(2.0,"G4",1.0)]),
            (6, [(0.0,"A4",1.0),(1.0,"B4",1.0),(2.0,"C5",1.0)]),
            (7, [(0.0,"D5",2.5),(2.5,"C5",0.5)]),
            (8, [(0.0,"B4",1.5),(1.5,"D5",0.5),(2.0,"G5",1.0)]),
            (9, [(0.0,"F#5",1.5),(1.5,"A5",0.5),(2.0,"B5",1.0)]),
            (10, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (11, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"D5",1.0)]),
            (12, [(0.0,"E5",2.0),(2.0,"G5",1.0)]),
            (13, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"Eb5",1.0)]),
            (14, [(0.0,"D5",1.5),(1.5,"G5",0.5),(2.0,"B5",1.0)]),
            (15, [(0.0,"A5",2.0),(2.0,"F#5",1.0)]),
        ]),
        "prog_B": [
            ("C2",["G2","C3","E3"]), ("D2",["A2","D3","F#3"]),
            ("B1",["F#2","B2","D3"]), ("E2",["B2","E3","G3"]),
            ("A2",["E3","A3","C4"]), ("D2",["A2","D3","F#3"]),
            ("G2",["D3","G3","B3"]), ("G2",["D3","F3","B3"]),
            ("C2",["G2","C3","E3"]), ("C2",["G2","Eb3","C4"]),
            ("G2",["D3","G3","B3"]), ("E2",["B2","E3","G3"]),
            ("A2",["E3","A3","C4"]), ("A2",["E3","G3","C#4"]),
            ("D2",["A2","D3","F#3"]), ("D2",["A2","C3","F#3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"E5",1.5),(1.5,"G5",0.5),(2.0,"C6",1.0)]),
            (1, [(0.0,"A5",2.0),(2.0,"F#5",1.0)]),
            (2, [(0.0,"F#5",1.5),(1.5,"G5",0.5),(2.0,"B5",1.0)]),
            (3, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (4, [(0.0,"C5",1.0),(1.0,"E5",1.0),(2.0,"A5",1.0)]),
            (5, [(0.0,"F#5",2.0),(2.0,"D5",1.0)]),
            (6, [(0.0,"G5",2.0),(2.0,"B5",1.0)]),
            (7, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (8, [(0.0,"E5",1.5),(1.5,"G5",0.5),(2.0,"C6",1.0)]),
            (9, [(0.0,"C6",1.5),(1.5,"Bb5",0.5),(2.0,"G5",1.0)]),
            (10, [(0.0,"B5",2.0),(2.0,"G5",1.0)]),
            (11, [(0.0,"E5",2.0),(2.0,"G5",1.0)]),
            (12, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (13, [(0.0,"G5",1.5),(1.5,"F#5",0.5),(2.0,"E5",1.0)]),
            (14, [(0.0,"D5",2.0),(2.0,"F#5",1.0)]),
            (15, [(0.0,"A5",2.0),(2.0,"F#5",1.0)]),
        ]),
        "counter_A": [(1,1.0,"A5",1.2),(3,1.0,"F#5",1.2),(7,1.0,"A5",1.2),(10,1.0,"B5",1.2),(14,1.0,"G5",1.2)],
    },

    # 07 · silent_node.mid — C major 6/8 Starlight Lullaby (Concert Harp + Celesta + Wine Glasses + Warm Viola)
    # 16 bars * 3 = 48 beats/ch; 5 chapters = 240 beats @ 80 BPM = 180.0s!
    {
        "out": "07-silent-node.mp3",
        "label": "Original Starlight Lullaby (Concert Harp + Wine Glasses + Viola)",
        "bpm": 104.0, "bpb": 3.0, "body_sec": 55.2,
        "lead_inst": "celesta", "color_inst": "wineglass", "pad_inst": "viola", "accent_inst": None,
        "sleigh": "whisper", "reverb": 0.30,
        "chapters": [
            {"part": "A", "mode": "intimate"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "G2", "dom_chord": ["B3", "D4", "F4"], "pickup": ["G4", "B4"],
            "bass": "C2", "chord": ["C3", "E3", "G3"],
            "gliss": ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6"],
            "top": "C6", "color": "wineglass", "pad": "viola", "accent": None,
        },
        "prog_A": [
            ("C2",["G2","C3","E3"]), ("C2",["G2","C3","E3"]),
            ("G2",["B2","D3","G3"]), ("G2",["B2","D3","G3"]),
            ("A2",["C3","E3","A3"]), ("E2",["B2","E3","G3"]),
            ("F2",["C3","F3","A3"]), ("G2",["B2","D3","G3"]),
            ("C2",["G2","C3","E3"]), ("F2",["C3","F3","A3"]),
            ("D2",["A2","D3","F3"]), ("G2",["B2","D3","G3"]),
            ("A2",["C3","E3","A3"]), ("F2",["C3","F3","A3"]),
            ("G2",["B2","D3","G3"]), ("C2",["G2","C3","E3"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"E5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (1, [(0.0,"C5",2.0),(2.0,"E5",1.0)]),
            (2, [(0.0,"D5",1.5),(1.5,"F5",0.5),(2.0,"D5",1.0)]),
            (3, [(0.0,"B4",2.5),(2.5,"D5",0.5)]),
            (4, [(0.0,"C5",1.5),(1.5,"E5",0.5),(2.0,"A5",1.0)]),
            (5, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (6, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"C5",1.0)]),
            (7, [(0.0,"D5",2.5),(2.5,"G5",0.5)]),
            (8, [(0.0,"G5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (9, [(0.0,"A5",1.5),(1.5,"F5",0.5),(2.0,"C5",1.0)]),
            (10, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"D5",1.0)]),
            (11, [(0.0,"G5",2.0),(2.0,"B5",1.0)]),
            (12, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (13, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"C5",1.0)]),
            (14, [(0.0,"D5",1.5),(1.5,"E5",0.5),(2.0,"D5",1.0)]),
            (15, [(0.0,"C5",2.5),(2.5,"G4",0.5)]),
        ]),
        "prog_B": [
            ("F2",["C3","F3","A3"]), ("C2",["G2","C3","E3"]),
            ("D2",["A2","D3","F3"]), ("G2",["B2","D3","G3"]),
            ("E2",["B2","E3","G3"]), ("A2",["C3","E3","A3"]),
            ("F2",["C3","F3","A3"]), ("G2",["B2","D3","G3"]),
            ("F2",["C3","F3","A3"]), ("F2",["C3","F3","Ab3"]),
            ("C2",["G2","C3","E3"]), ("A2",["C3","E3","A3"]),
            ("D2",["A2","D3","F3"]), ("G2",["B2","D3","G3"]),
            ("C2",["G2","C3","E3"]), ("G2",["B2","D3","G3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F5",1.0)]),
            (1, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (2, [(0.0,"F5",1.5),(1.5,"E5",0.5),(2.0,"D5",1.0)]),
            (3, [(0.0,"G5",2.5),(2.5,"F5",0.5)]),
            (4, [(0.0,"E5",1.5),(1.5,"G5",0.5),(2.0,"B5",1.0)]),
            (5, [(0.0,"A5",2.0),(2.0,"E5",1.0)]),
            (6, [(0.0,"F5",1.5),(1.5,"G5",0.5),(2.0,"A5",1.0)]),
            (7, [(0.0,"G5",2.5),(2.5,"E5",0.5)]),
            (8, [(0.0,"A5",1.5),(1.5,"B5",0.5),(2.0,"C6",1.0)]),
            (9, [(0.0,"C6",1.5),(1.5,"Ab5",0.5),(2.0,"F5",1.0)]),
            (10, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (11, [(0.0,"E5",1.5),(1.5,"D5",0.5),(2.0,"C5",1.0)]),
            (12, [(0.0,"D5",1.5),(1.5,"F5",0.5),(2.0,"A5",1.0)]),
            (13, [(0.0,"G5",2.0),(2.0,"F5",1.0)]),
            (14, [(0.0,"E5",2.0),(2.0,"C5",1.0)]),
            (15, [(0.0,"D5",2.5),(2.5,"G4",0.5)]),
        ]),
        "counter_A": [(1,1.5,"G5",1.4),(5,1.5,"B5",1.4),(9,1.5,"C6",1.4),(15,1.5,"E5",1.4)],
    },

    # 08 · zero_cloud_stars.mid — Eb major 6/8 Alpine Pastoral (Oboe + Concert Harp + Celesta + Warm Cello)
    # 16 bars * 3 = 48 beats/ch; 6 chapters = 288 beats @ 96 BPM = 180.0s!
    {
        "out": "08-zero-cloud-stars.mp3",
        "label": "Original Alpine Pastoral (Oboe + Concert Harp + Warm Cello)",
        "bpm": 104.0, "bpb": 3.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "oboe", "pad_inst": "cello", "accent_inst": None,
        "sleigh": "waltz", "reverb": 0.26,
        "chapters": [
            {"part": "A", "mode": "solo"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "Bb1", "dom_chord": ["F3", "Ab3", "D4"], "pickup": ["Bb4", "D5"],
            "bass": "Eb2", "chord": ["Eb3", "G3", "Bb3"],
            "gliss": ["Eb3", "G3", "Bb3", "Eb4", "G4", "Bb4", "Eb5", "G5", "Bb5"],
            "top": "Eb6", "color": "oboe", "pad": "cello", "accent": None,
        },
        "prog_A": [
            ("Eb2",["G2","Bb2","Eb3"]), ("Bb1",["F2","Bb2","D3"]),
            ("C2",["G2","C3","Eb3"]), ("G2",["G2","Bb2","D3"]),
            ("Ab2",["Ab2","C3","Eb3"]), ("Eb2",["G2","Bb2","Eb3"]),
            ("F2",["Ab2","C3","F3"]), ("Bb1",["F2","Bb2","D3"]),
            ("Eb2",["G2","Bb2","Eb3"]), ("Ab2",["Ab2","C3","Eb3"]),
            ("Bb1",["F2","Bb2","D3"]), ("C2",["G2","C3","Eb3"]),
            ("Ab2",["Ab2","C3","Eb3"]), ("Bb1",["F2","Ab2","D3"]),
            ("Eb2",["G2","Bb2","Eb3"]), ("Bb1",["F2","Bb2","D3"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"Bb4",1.0),(1.0,"Eb5",1.0),(2.0,"G5",1.0)]),
            (1, [(0.0,"F5",1.5),(1.5,"Eb5",0.5),(2.0,"D5",1.0)]),
            (2, [(0.0,"Eb5",1.5),(1.5,"F5",0.5),(2.0,"G5",1.0)]),
            (3, [(0.0,"D5",2.0),(2.0,"Bb4",1.0)]),
            (4, [(0.0,"C5",1.0),(1.0,"Eb5",1.0),(2.0,"Ab5",1.0)]),
            (5, [(0.0,"G5",1.5),(1.5,"F5",0.5),(2.0,"Eb5",1.0)]),
            (6, [(0.0,"F5",1.0),(1.0,"G5",1.0),(2.0,"Ab5",1.0)]),
            (7, [(0.0,"F5",2.0),(2.0,"D5",1.0)]),
            (8, [(0.0,"Eb5",1.0),(1.0,"G5",1.0),(2.0,"Bb5",1.0)]),
            (9, [(0.0,"Ab5",1.5),(1.5,"G5",0.5),(2.0,"F5",1.0)]),
            (10, [(0.0,"G5",1.5),(1.5,"F5",0.5),(2.0,"D5",1.0)]),
            (11, [(0.0,"Eb5",2.0),(2.0,"C5",1.0)]),
            (12, [(0.0,"Ab5",1.0),(1.0,"G5",1.0),(2.0,"F5",1.0)]),
            (13, [(0.0,"G5",1.5),(1.5,"F5",0.5),(2.0,"D5",1.0)]),
            (14, [(0.0,"Eb5",2.0),(2.0,"G5",1.0)]),
            (15, [(0.0,"F5",2.0),(2.0,"D5",1.0)]),
        ]),
        "prog_B": [
            ("C2",["G2","C3","Eb3"]), ("G2",["G2","Bb2","D3"]),
            ("Ab2",["Ab2","C3","Eb3"]), ("Eb2",["G2","Bb2","Eb3"]),
            ("F2",["Ab2","C3","F3"]), ("C2",["G2","C3","Eb3"]),
            ("D2",["Ab2","C3","F3"]), ("Bb1",["F2","Bb2","D3"]),
            ("Ab2",["Ab2","C3","Eb3"]), ("Bb1",["F2","Bb2","D3"]),
            ("G2",["G2","Bb2","Eb3"]), ("C2",["G2","C3","Eb3"]),
            ("F2",["Ab2","C3","F3"]), ("Bb1",["F2","Ab2","D3"]),
            ("Eb2",["G2","Bb2","Eb3"]), ("Bb1",["F2","Bb2","D3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"G5",1.5),(1.5,"F5",0.5),(2.0,"Eb5",1.0)]),
            (1, [(0.0,"D5",2.0),(2.0,"Bb4",1.0)]),
            (2, [(0.0,"C5",1.5),(1.5,"D5",0.5),(2.0,"Eb5",1.0)]),
            (3, [(0.0,"G5",2.0),(2.0,"Eb5",1.0)]),
            (4, [(0.0,"Ab5",1.5),(1.5,"G5",0.5),(2.0,"F5",1.0)]),
            (5, [(0.0,"G5",2.0),(2.0,"C5",1.0)]),
            (6, [(0.0,"F5",1.5),(1.5,"Eb5",0.5),(2.0,"D5",1.0)]),
            (7, [(0.0,"Bb4",2.0),(2.0,"D5",1.0)]),
            (8, [(0.0,"Eb5",1.0),(1.0,"Ab5",1.0),(2.0,"C6",1.0)]),
            (9, [(0.0,"Bb5",2.0),(2.0,"F5",1.0)]),
            (10, [(0.0,"G5",1.5),(1.5,"Ab5",0.5),(2.0,"Bb5",1.0)]),
            (11, [(0.0,"G5",2.0),(2.0,"Eb5",1.0)]),
            (12, [(0.0,"F5",1.0),(1.0,"G5",1.0),(2.0,"Ab5",1.0)]),
            (13, [(0.0,"F5",1.5),(1.5,"Eb5",0.5),(2.0,"D5",1.0)]),
            (14, [(0.0,"Eb5",2.0),(2.0,"Bb4",1.0)]),
            (15, [(0.0,"D5",1.5),(1.5,"Eb5",0.5),(2.0,"F5",1.0)]),
        ]),
        "counter_A": [(3,1.5,"F5",1.2),(7,1.5,"Bb5",1.2),(11,1.5,"G5",1.2),(15,1.5,"Bb4",1.2)],
    },

    # 09 · o_pixel_tree.mid — G major 3/4 Stately Evergreen Anthem (French Horn + Warm Strings + Harp + Celesta)
    # 16 bars * 3 = 48 beats/ch; 7 chapters = 336 beats @ 112 BPM = 180.0s!
    {
        "out": "09-o-pixel-tree.mp3",
        "label": "Original Evergreen Anthem (French Horn + Warm Strings + Harp)",
        "bpm": 104.0, "bpb": 3.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "horn", "pad_inst": "violin", "accent_inst": None,
        "sleigh": "waltz", "reverb": 0.25,
        "chapters": [
            {"part": "A", "mode": "main"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "D2", "dom_chord": ["A3", "C4", "F#4"], "pickup": ["D5", "F#5"],
            "bass": "G2", "chord": ["G3", "B3", "D4"],
            "gliss": ["G3", "B3", "D4", "G4", "B4", "D5", "G5", "B5", "D6"],
            "top": "G6", "color": "horn", "pad": "violin", "accent": None,
        },
        "prog_A": [
            ("G2",["D3","G3","B3"]), ("D2",["A2","D3","F#3"]),
            ("G2",["D3","G3","B3"]), ("C2",["G2","C3","E3"]),
            ("A2",["E3","A3","C4"]), ("D2",["A2","D3","F#3"]),
            ("B1",["F#2","B2","D3"]), ("E2",["B2","E3","G3"]),
            ("C2",["G2","C3","E3"]), ("G2",["D3","G3","B3"]),
            ("A2",["E3","A3","C4"]), ("D2",["A2","D3","F#3"]),
            ("G2",["D3","G3","B3"]), ("C2",["G2","C3","E3"]),
            ("D2",["A2","D3","F#3"]), ("G2",["D3","G3","B3"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"D5",1.0),(1.0,"G5",1.5),(2.5,"G5",0.5)]),
            (1, [(0.0,"A5",1.5),(1.5,"F#5",0.5),(2.0,"D5",1.0)]),
            (2, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (3, [(0.0,"E5",2.0),(2.0,"G5",1.0)]),
            (4, [(0.0,"A5",1.0),(1.0,"B5",1.0),(2.0,"C6",1.0)]),
            (5, [(0.0,"A5",2.0),(2.0,"F#5",1.0)]),
            (6, [(0.0,"F#5",1.5),(1.5,"G5",0.5),(2.0,"A5",1.0)]),
            (7, [(0.0,"G5",2.0),(2.0,"E5",1.0)]),
            (8, [(0.0,"E5",1.0),(1.0,"G5",1.0),(2.0,"C6",1.0)]),
            (9, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (10, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (11, [(0.0,"F#5",2.0),(2.0,"D5",1.0)]),
            (12, [(0.0,"G5",1.0),(1.0,"A5",1.0),(2.0,"B5",1.0)]),
            (13, [(0.0,"C6",1.5),(1.5,"B5",0.5),(2.0,"A5",1.0)]),
            (14, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",1.0)]),
            (15, [(0.0,"G5",2.0),(2.0,"D5",1.0)]),
        ]),
        "prog_B": [
            ("E2",["B2","E3","G3"]), ("B1",["F#2","B2","D3"]),
            ("C2",["G2","C3","E3"]), ("G2",["D3","G3","B3"]),
            ("A2",["E3","A3","C4"]), ("E2",["B2","E3","G3"]),
            ("F#2",["A2","D3","F#3"]), ("D2",["A2","D3","F#3"]),
            ("G2",["D3","G3","B3"]), ("C2",["G2","C3","E3"]),
            ("D2",["A2","D3","F#3"]), ("B1",["F#2","B2","D3"]),
            ("C2",["G2","C3","E3"]), ("A2",["E3","A3","C4"]),
            ("D2",["A2","D3","F#3"]), ("D2",["A2","C3","F#3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0)]),
            (1, [(0.0,"F#5",2.0),(2.0,"D5",1.0)]),
            (2, [(0.0,"E5",1.5),(1.5,"F#5",0.5),(2.0,"G5",1.0)]),
            (3, [(0.0,"D5",2.0),(2.0,"G5",1.0)]),
            (4, [(0.0,"A5",1.5),(1.5,"B5",0.5),(2.0,"C6",1.0)]),
            (5, [(0.0,"B5",2.0),(2.0,"G5",1.0)]),
            (6, [(0.0,"A5",2.0),(2.0,"F#5",1.0)]),
            (7, [(0.0,"D5",2.0),(2.0,"F#5",1.0)]),
            (8, [(0.0,"G5",1.5),(1.5,"A5",0.5),(2.0,"B5",1.0)]),
            (9, [(0.0,"C6",2.0),(2.0,"G5",1.0)]),
            (10, [(0.0,"A5",1.5),(1.5,"B5",0.5),(2.0,"A5",1.0)]),
            (11, [(0.0,"F#5",2.0),(2.0,"D5",1.0)]),
            (12, [(0.0,"E5",1.0),(1.0,"G5",1.0),(2.0,"C6",1.0)]),
            (13, [(0.0,"A5",2.0),(2.0,"E5",1.0)]),
            (14, [(0.0,"F#5",1.5),(1.5,"G5",0.5),(2.0,"A5",1.0)]),
            (15, [(0.0,"D5",2.0),(2.0,"F#5",1.0)]),
        ]),
        "counter_A": [(3,1.5,"C5",1.2),(7,1.5,"B4",1.2),(11,1.5,"A4",1.2),(15,1.5,"B4",1.2)],
    },

    # 10 · green_candles.mid — E minor 6/8 Winter Folk Ballad (Concert Harp + Bowed Psaltery + Oboe + Cello)
    # 16 bars * 3 = 48 beats/ch; 5 chapters = 240 beats @ 80 BPM = 180.0s!
    {
        "out": "10-green-candles.mp3",
        "label": "Original Winter Folk Ballad (Concert Harp + Bowed Psaltery + Cello)",
        "bpm": 104.0, "bpb": 3.0, "body_sec": 55.2,
        "lead_inst": "celesta", "color_inst": "psaltery", "pad_inst": "cello", "accent_inst": None,
        "sleigh": "whisper", "reverb": 0.28,
        "chapters": [
            {"part": "A", "mode": "solo"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "B1", "dom_chord": ["F#3", "A3", "D#4"], "pickup": ["B4", "D#5"],
            "bass": "E2", "chord": ["E3", "G3", "B3"],
            "gliss": ["E3", "G3", "B3", "E4", "G4", "B4", "E5", "G5", "B5", "E6"],
            "top": "E6", "color": "psaltery", "pad": "cello", "accent": None,
        },
        "prog_A": [
            ("E2",["B2","E3","G3"]), ("D2",["A2","D3","F#3"]),
            ("C2",["G2","C3","E3"]), ("B1",["F#2","B2","D#3"]),
            ("E2",["B2","E3","G3"]), ("G2",["B2","D3","G3"]),
            ("A2",["C3","E3","A3"]), ("B1",["F#2","B2","D#3"]),
            ("E2",["B2","E3","G3"]), ("D2",["A2","D3","F#3"]),
            ("C2",["G2","C3","E3"]), ("G2",["B2","D3","G3"]),
            ("A2",["C3","E3","A3"]), ("B1",["F#2","B2","D#3"]),
            ("E2",["B2","E3","G3"]), ("B1",["F#2","B2","D#3"]),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"E5",1.0),(1.0,"G5",1.5),(2.5,"A5",0.5)]),
            (1, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"F#5",1.0)]),
            (2, [(0.0,"G5",1.5),(1.5,"F#5",0.5),(2.0,"E5",1.0)]),
            (3, [(0.0,"F#5",2.0),(2.0,"D#5",1.0)]),
            (4, [(0.0,"E5",1.0),(1.0,"G5",1.5),(2.5,"A5",0.5)]),
            (5, [(0.0,"B5",1.5),(1.5,"C6",0.5),(2.0,"B5",1.0)]),
            (6, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (7, [(0.0,"F#5",2.0),(2.0,"B4",1.0)]),
            (8, [(0.0,"E5",1.0),(1.0,"B5",1.5),(2.5,"A5",0.5)]),
            (9, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",1.0)]),
            (10, [(0.0,"G5",1.5),(1.5,"E5",0.5),(2.0,"C5",1.0)]),
            (11, [(0.0,"D5",2.0),(2.0,"G5",1.0)]),
            (12, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (13, [(0.0,"F#5",1.5),(1.5,"E5",0.5),(2.0,"D#5",1.0)]),
            (14, [(0.0,"E5",2.0),(2.0,"B4",1.0)]),
            (15, [(0.0,"D#5",1.5),(1.5,"E5",0.5),(2.0,"F#5",1.0)]),
        ]),
        "prog_B": [
            ("G2",["B2","D3","G3"]), ("D2",["A2","D3","F#3"]),
            ("E2",["B2","E3","G3"]), ("B1",["F#2","B2","D#3"]),
            ("C2",["G2","C3","E3"]), ("G2",["B2","D3","G3"]),
            ("A2",["C3","E3","A3"]), ("B1",["F#2","B2","D#3"]),
            ("G2",["B2","D3","G3"]), ("A2",["C3","E3","A3"]),
            ("D2",["A2","D3","F#3"]), ("G2",["B2","D3","G3"]),
            ("C2",["G2","C3","E3"]), ("A2",["C3","E3","A3"]),
            ("B1",["F#2","B2","D#3"]), ("B1",["A2","B2","D#3"]),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"D6",1.5),(1.5,"C6",0.5),(2.0,"B5",1.0)]),
            (1, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",1.0)]),
            (2, [(0.0,"G5",1.5),(1.5,"A5",0.5),(2.0,"B5",1.0)]),
            (3, [(0.0,"F#5",2.0),(2.0,"D#5",1.0)]),
            (4, [(0.0,"E5",1.5),(1.5,"G5",0.5),(2.0,"C6",1.0)]),
            (5, [(0.0,"B5",2.0),(2.0,"G5",1.0)]),
            (6, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (7, [(0.0,"F#5",2.0),(2.0,"B5",1.0)]),
            (8, [(0.0,"D6",1.5),(1.5,"B5",0.5),(2.0,"G5",1.0)]),
            (9, [(0.0,"C6",1.5),(1.5,"B5",0.5),(2.0,"A5",1.0)]),
            (10, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",1.0)]),
            (11, [(0.0,"G5",2.0),(2.0,"B5",1.0)]),
            (12, [(0.0,"C6",1.5),(1.5,"B5",0.5),(2.0,"G5",1.0)]),
            (13, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",1.0)]),
            (14, [(0.0,"F#5",2.0),(2.0,"B4",1.0)]),
            (15, [(0.0,"D#5",2.0),(2.0,"F#5",1.0)]),
        ]),
        "counter_A": [(3,1.5,"B5",1.3),(7,1.5,"D#5",1.3),(11,1.5,"B5",1.3),(14,1.5,"G5",1.3)],
    },

    # 11 · joy_to_the_chain.mid — D major 4/4 Triumphant Winter Fanfare (Trumpet + Tubular Bells + Timpani + Glockenspiel)
    # 16 bars * 4 = 64 beats/ch; 6 chapters = 384 beats @ 128 BPM = 180.0s!
    {
        "out": "11-joy-to-the-chain.mp3",
        "label": "Original Winter Fanfare (Trumpet + Tubular Bells + Timpani)",
        "bpm": 138.0, "bpb": 4.0, "body_sec": 55.4,
        "lead_inst": "celesta", "color_inst": "trumpet", "pad_inst": "horn", "accent_inst": "timpani",
        "sleigh": "upbeat_4", "reverb": 0.24,
        "chapters": [
            {"part": "A", "mode": "main"},
            {"part": "B", "mode": "finale"},
        ],
        "finale": {
            "dom_bass": "A1", "dom_chord": ["E3", "G3", "C#4"], "pickup": ["A4", "C#5"],
            "bass": "D2", "chord": ["D3", "F#3", "A3"],
            "gliss": ["D3", "F#3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"],
            "top": "D6", "color": "trumpet", "pad": "horn", "accent": "timpani",
        },
        "prog_A": [
            ("D2",["F#3","A3","D4"],"A2"), ("A1",["E3","A3","C#4"],"E2"),
            ("B1",["F#3","B3","D4"],"F#2"), ("G2",["G3","B3","D4"],"D3"),
            ("D2",["F#3","A3","D4"],"A2"), ("G2",["G3","B3","D4"],"D3"),
            ("A1",["E3","A3","C#4"],"E2"), ("A1",["E3","G3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("F#2",["F#3","A3","C#4"],"C#3"),
            ("G2",["G3","B3","D4"],"D3"), ("D2",["F#3","A3","D4"],"A2"),
            ("E2",["G3","B3","E4"],"B2"), ("A1",["E3","A3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("A1",["E3","G3","C#4"],"E2"),
        ],
        "mel_A": expand_mel([
            (0, [(0.0,"D6",1.0),(1.0,"A5",0.5),(1.5,"B5",0.5),(2.0,"A5",1.0),(3.0,"F#5",1.0)]),
            (1, [(0.0,"E5",1.5),(1.5,"F#5",0.5),(2.0,"G5",1.0),(3.0,"E5",1.0)]),
            (2, [(0.0,"F#5",1.0),(1.0,"B5",1.0),(2.0,"A5",1.0),(3.0,"F#5",1.0)]),
            (3, [(0.0,"G5",1.5),(1.5,"A5",0.5),(2.0,"B5",2.0)]),
            (4, [(0.0,"A5",1.0),(1.0,"F#5",0.5),(1.5,"A5",0.5),(2.0,"D6",2.0)]),
            (5, [(0.0,"B5",1.0),(1.0,"G5",0.5),(1.5,"B5",0.5),(2.0,"D6",2.0)]),
            (6, [(0.0,"C#6",1.0),(1.0,"B5",0.5),(1.5,"A5",0.5),(2.0,"E5",2.0)]),
            (7, [(0.0,"A5",1.0),(1.0,"G5",1.0),(2.0,"E5",2.0)]),
            (8, [(0.0,"D5",0.5),(0.5,"F#5",0.5),(1.0,"A5",1.0),(2.0,"D6",1.5),(3.5,"C#6",0.5)]),
            (9, [(0.0,"A5",1.0),(1.0,"F#5",1.0),(2.0,"C#6",2.0)]),
            (10, [(0.0,"B5",1.0),(1.0,"C#6",0.5),(1.5,"D6",0.5),(2.0,"B5",2.0)]),
            (11, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"F#5",2.0)]),
            (12, [(0.0,"G5",1.0),(1.0,"A5",0.5),(1.5,"B5",0.5),(2.0,"E5",2.0)]),
            (13, [(0.0,"A5",1.0),(1.0,"B5",0.5),(1.5,"C#6",0.5),(2.0,"A5",2.0)]),
            (14, [(0.0,"D6",1.5),(1.5,"A5",0.5),(2.0,"F#5",2.0)]),
            (15, [(0.0,"E5",1.0),(1.0,"G5",1.0),(2.0,"A5",2.0)]),
        ]),
        "prog_B": [
            ("G2",["G3","B3","D4"],"D3"), ("A2",["E3","A3","C#4"],"E3"),
            ("F#2",["F#3","A3","C#4"],"C#3"), ("B1",["F#3","B3","D4"],"F#2"),
            ("E2",["G3","B3","E4"],"B2"), ("A1",["E3","A3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("D2",["F#3","A3","C4"],"A2"),
            ("G2",["G3","B3","D4"],"D3"), ("G2",["G3","Bb3","D4"],"D3"),
            ("D2",["F#3","A3","D4"],"A2"), ("B1",["F#3","B3","D4"],"F#2"),
            ("E2",["G3","B3","E4"],"B2"), ("A1",["E3","A3","C#4"],"E2"),
            ("D2",["F#3","A3","D4"],"A2"), ("A1",["E3","G3","C#4"],"E2"),
        ],
        "mel_B": expand_mel([
            (0, [(0.0,"B5",1.5),(1.5,"A5",0.5),(2.0,"G5",1.0),(3.0,"B5",1.0)]),
            (1, [(0.0,"A5",1.5),(1.5,"G5",0.5),(2.0,"E5",2.0)]),
            (2, [(0.0,"A5",1.0),(1.0,"F#5",1.0),(2.0,"C#6",2.0)]),
            (3, [(0.0,"D6",1.5),(1.5,"C#6",0.5),(2.0,"B5",2.0)]),
            (4, [(0.0,"G5",1.0),(1.0,"B5",1.0),(2.0,"E6",2.0)]),
            (5, [(0.0,"C#6",1.5),(1.5,"B5",0.5),(2.0,"A5",2.0)]),
            (6, [(0.0,"D6",2.0),(2.0,"A5",2.0)]),
            (7, [(0.0,"A5",1.0),(1.0,"G5",0.5),(1.5,"F#5",0.5),(2.0,"D5",2.0)]),
            (8, [(0.0,"B5",1.0),(1.0,"D6",1.0),(2.0,"G5",2.0)]),
            (9, [(0.0,"Bb5",1.0),(1.0,"D6",1.0),(2.0,"G5",2.0)]),
            (10, [(0.0,"A5",1.5),(1.5,"B5",0.5),(2.0,"D6",2.0)]),
            (11, [(0.0,"B5",2.0),(2.0,"F#5",2.0)]),
            (12, [(0.0,"G5",1.0),(1.0,"A5",1.0),(2.0,"B5",2.0)]),
            (13, [(0.0,"C#6",1.0),(1.0,"B5",0.5),(1.5,"A5",0.5),(2.0,"E5",2.0)]),
            (14, [(0.0,"F#5",1.0),(1.0,"A5",1.0),(2.0,"D6",2.0)]),
            (15, [(0.0,"C#6",1.0),(1.0,"B5",1.0),(2.0,"A5",2.0)]),
        ]),
        "counter_A": [(3,2.5,"D5",0.9),(5,2.5,"G5",0.9),(7,2.5,"C#5",0.9),(11,2.5,"A5",0.9)],
    },
]


def main() -> None:
    orch = load_symphonic_orchestra()
    cc = ClipCache(orch)
    only = set(sys.argv[1:])

    if not only or "01-waltz-of-the-nodes.mp3" in only:
        render_01_waltz(orch, cc)

    for spec in SUITES:
        if only and spec["out"] not in only:
            continue
        render_symphonic_suite(orch, cc, spec)

    # Clean up temporary preview files if present
    for old in ("orig-01-snowfall-protocol.mp3", "orig-02-midnight-sats-express.mp3"):
        p = TRACKS_DIR / old
        if p.exists():
            p.unlink()

    total_mb = sum(p.stat().st_size for p in OUT_DIR.rglob("*.mp3")) / (1024 * 1024)
    print(f"\nALL 11 3-MINUTE SYMPHONIC TRACKS COMPLETE! Total assets/audio size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
