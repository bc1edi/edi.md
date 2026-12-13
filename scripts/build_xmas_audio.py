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
import struct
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

    def render_midi(self, target: int, dur_sec: float | None = None) -> np.ndarray:
        best_m, best_s = min(self.bank, key=lambda kv: abs(kv[0] - target))
        s = pitch_shift(best_s, target - best_m)
        if dur_sec is not None:
            max_n = int(dur_sec * SR)
            if len(s) > max_n:
                s = apply_fades(s[:max_n], fade_in_ms=2.0, fade_out_ms=90.0)
        return s

    def render_note(self, note_name: str, dur_sec: float | None = None) -> np.ndarray:
        return self.render_midi(midi_of(note_name), dur_sec)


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
    pizz_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Violin Section/Pizz"
    harp_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Harp"
    bbc_dir = AUDIO_ROOT / "libreria/bbc-sfx-natale"

    # 1. Celesta C5
    cel = apply_fades(normalize(trim_silence(load_stereo(cel_dir / "celeste-c5-soft.flac", 1.3)), -1.5), 2, 120)
    save_mp3(cel, SFX_DIR / "celesta-c5.mp3", "96k")

    # 2. Glockenspiel C6
    glk = apply_fades(normalize(trim_silence(load_stereo(glock_dir / "glock_medium_C6_01.wav", 1.0)), -1.5), 2, 110)
    save_mp3(glk, SFX_DIR / "glock-c6.mp3", "96k")

    # 3. Crotale ice ping
    crt = apply_fades(normalize(trim_silence(load_stereo(crot_dir / "crotale-d6-pp.flac", 0.9)), -2.0), 2, 120)
    save_mp3(crt, SFX_DIR / "crotale-ice.mp3", "96k")

    # 4. Violin Section Pizzicato C4 (Nutcracker playful pluck)
    pizz = apply_fades(normalize(trim_silence(load_stereo(pizz_dir / "VlnEns_Pizz_C4_v2_rr1.wav", 0.75)), -1.5), 2, 140)
    save_mp3(pizz, SFX_DIR / "pizz-c4.mp3", "96k")

    # 5. Concert Harp C5 (shimmering arpeggios & glissandos)
    harp = apply_fades(normalize(trim_silence(load_stereo(harp_dir / "KSHarp_C5_mf.wav", 1.75)), -1.5), 2, 220)
    save_mp3(harp, SFX_DIR / "harp-c5.mp3", "96k")

    # 6. Cork pop (rocket launch pop)
    pop_raw = load_stereo(bbc_dir / "festa_e_brindisi/07042181 - Cork twist & pop. (Comedy Spot Effect.).wav", 5.0)
    env = np.max(np.abs(pop_raw), axis=1)
    pk_idx = int(np.argmax(env))
    s_pop = max(0, pk_idx - int(SR * 0.04))
    e_pop = min(len(pop_raw), pk_idx + int(SR * 0.38))
    pop = apply_fades(normalize(pop_raw[s_pop:e_pop], -1.5), 2, 60)
    save_mp3(pop, SFX_DIR / "cork-pop.mp3", "96k")

    # 7. Crunchy snow step / landing thump
    snow_raw = load_stereo(bbc_dir / "neve_e_inverno/07043090 - Footsteps in snow.wav", 6.0, start_sec=1.0)
    win = int(SR * 0.30)
    step_env = np.convolve(np.max(np.abs(snow_raw), axis=1), np.ones(400) / 400, mode="same")
    best_i = int(np.argmax(step_env[int(SR * 0.3):int(SR * 3.5)])) + int(SR * 0.3)
    s_st = max(0, best_i - int(SR * 0.05))
    e_st = min(len(snow_raw), s_st + win)
    snow_step = apply_fades(normalize(snow_raw[s_st:e_st], -1.8), 6, 75)
    save_mp3(snow_step, SFX_DIR / "snow-step.mp3", "96k")

    # 8. Seamless 4.0s gentle alpine wind / snow-glide bed
    wind_raw = load_stereo(bbc_dir / "neve_e_inverno/07061032 - Post snow storm - soft, gentle wind after snow has settled.wav", 5.4, start_sec=3.0)
    loop_n = int(SR * 4.0)
    xf = int(SR * 0.8)
    body = wind_raw[:loop_n].copy()
    tail = wind_raw[loop_n:loop_n + xf].copy()
    fade = np.linspace(0.0, 1.0, xf, dtype=np.float32)[:, None]
    body[:xf] = body[:xf] * fade + tail * (1.0 - fade)
    body = normalize(body, -4.0)
    save_mp3(body, SFX_DIR / "snow-wind.mp3", "96k")


def parse_midi_tracks(mid_path: pathlib.Path) -> list[list[tuple[float, float, int, int]]]:
    data = mid_path.read_bytes()

    def read_vlq(pos: int) -> tuple[int, int]:
        val = 0
        while True:
            b = data[pos]
            pos += 1
            val = (val << 7) | (b & 0x7F)
            if not (b & 0x80):
                return val, pos

    _fmt, ntrks, tpq = struct.unpack(">HHH", data[8:14])
    pos = 14
    tracks = []
    for _ in range(ntrks):
        length = struct.unpack(">I", data[pos + 4:pos + 8])[0]
        pos += 8
        end = pos + length
        tick = 0
        running = 0
        active: dict[int, tuple[int, int]] = {}
        notes: list[tuple[float, float, int, int]] = []
        while pos < end:
            dt, pos = read_vlq(pos)
            tick += dt
            b = data[pos]
            if b < 0x80:
                status = running
            else:
                status = b
                pos += 1
                if status < 0xF0:
                    running = status
            if status == 0xFF:
                pos += 1
                mlen, pos = read_vlq(pos)
                pos += mlen
            elif status in (0xF0, 0xF7):
                mlen, pos = read_vlq(pos)
                pos += mlen
            else:
                cmd = status & 0xF0
                if cmd in (0xC0, 0xD0):
                    pos += 1
                else:
                    d1 = data[pos]
                    d2 = data[pos + 1]
                    pos += 2
                    if cmd == 0x90 and d2 > 0:
                        active[d1] = (tick, d2)
                    elif cmd == 0x80 or (cmd == 0x90 and d2 == 0):
                        if d1 in active:
                            st, vel = active.pop(d1)
                            notes.append((st / tpq, (tick - st) / tpq, d1, vel))
        tracks.append(notes)
    return tracks


def build_bgm_loop() -> None:
    print("Rendering Waltz of the Flowers (64-bar seamless orchestral Christmas loop)...")
    midi_path = AUDIO_ROOT / "spartiti/natale/Waltz_of_the_Flowers.mid"
    cel_dir = AUDIO_ROOT / "libreria/sonatina-natale/Sonatina Symphonic Orchestra/Samples/Celeste"
    glock_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Glockenspiel"
    harp_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Harp"
    vln_pizz_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Violin Section/Pizz"
    cel_pizz_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Cello Section/pizzT"
    sleigh_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells"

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
        "G5": trim_silence(load_stereo(glock_dir / "glock_soft_G5_01.wav", 1.2)),
        "C6": trim_silence(load_stereo(glock_dir / "glock_soft_C6_01.wav", 1.2)),
    })
    harp = MultiSampler({
        "G1": trim_silence(load_stereo(harp_dir / "KSHarp_G1_mp.wav", 2.2)),
        "B1": trim_silence(load_stereo(harp_dir / "KSHarp_B1_mf.wav", 2.2)),
        "D2": trim_silence(load_stereo(harp_dir / "KSHarp_D2_mf.wav", 2.2)),
        "F2": trim_silence(load_stereo(harp_dir / "KSHarp_F2_mf.wav", 2.2)),
        "A2": trim_silence(load_stereo(harp_dir / "KSHarp_A2_mf.wav", 2.2)),
        "C3": trim_silence(load_stereo(harp_dir / "KSHarp_C3_mf.wav", 2.1)),
        "E3": trim_silence(load_stereo(harp_dir / "KSHarp_E3_mf.wav", 2.1)),
        "G3": trim_silence(load_stereo(harp_dir / "KSHarp_G3_mf.wav", 2.1)),
        "B3": trim_silence(load_stereo(harp_dir / "KSHarp_B3_mf.wav", 2.0)),
        "D4": trim_silence(load_stereo(harp_dir / "KSHarp_D4_mf.wav", 2.0)),
        "F4": trim_silence(load_stereo(harp_dir / "KSHarp_F4_mf.wav", 2.0)),
        "A4": trim_silence(load_stereo(harp_dir / "KSHarp_A4_mf.wav", 1.9)),
        "C5": trim_silence(load_stereo(harp_dir / "KSHarp_C5_mf.wav", 1.9)),
        "E5": trim_silence(load_stereo(harp_dir / "KSHarp_E5_mf.wav", 1.8)),
        "G5": trim_silence(load_stereo(harp_dir / "KSHarp_G5_mf.wav", 1.8)),
        "B5": trim_silence(load_stereo(harp_dir / "KSHarp_B5_mf.wav", 1.7)),
        "D6": trim_silence(load_stereo(harp_dir / "KSHarp_D6_mf.wav", 1.6)),
    })
    vln_pizz = MultiSampler({
        "G2": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_G2_v1_rr1.wav", 0.9)),
        "A2": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_A2_v1_rr1.wav", 0.9)),
        "B2": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_B2_v1_rr1.wav", 0.9)),
        "D3": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_D3_v1_rr1.wav", 0.9)),
        "F#3": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_F#3_v1_rr1.wav", 0.9)),
        "A3": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_A3_v1_rr1.wav", 0.85)),
        "C4": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_C4_v1_rr1.wav", 0.85)),
        "E4": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_E4_v1_rr1.wav", 0.85)),
        "G4": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_G4_v1_rr1.wav", 0.85)),
        "B4": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_B4_v1_rr1.wav", 0.8)),
        "D5": trim_silence(load_stereo(vln_pizz_dir / "VlnEns_Pizz_D5_v1_rr1.wav", 0.8)),
    })
    cel_pizz = MultiSampler({
        "B1": trim_silence(load_stereo(cel_pizz_dir / "pizzT_B1_v1_RR1.wav", 1.2)),
        "D2": trim_silence(load_stereo(cel_pizz_dir / "pizzT_D2_v1_RR1.wav", 1.2)),
        "A2": trim_silence(load_stereo(cel_pizz_dir / "pizzT_A2_v1_RR1.wav", 1.1)),
        "C3": trim_silence(load_stereo(cel_pizz_dir / "pizzT_C3_v1_RR1.wav", 1.1)),
        "B3": trim_silence(load_stereo(cel_pizz_dir / "pizzT_B3_v1_RR1.wav", 1.0)),
    })
    sleigh1 = normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr1_Mid.wav", 0.55)), -3.0)
    sleigh2 = normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr2_Mid.wav", 0.55)), -3.0)

    tracks = parse_midi_tracks(midi_path)
    rh_notes = tracks[1]
    lh_notes = tracks[2]

    # Bars 4..67 (64 bars = 192 beats in 3/4): Theme A1 + A2 + soaring Theme B,
    # whose bar 67 dominant turnaround resolves seamlessly straight back into Bar 4!
    start_beat = 12.0   # Bar 4
    total_beats = 192.0  # 64 bars of 3/4
    end_beat = start_beat + total_beats
    bpm = 174.0  # Warm, graceful orchestral waltz tempo (~66.2s full loop)
    beat_sec = 60.0 / bpm
    buf = np.zeros((int(round(total_beats * beat_sec * SR)), 2), dtype=np.float32)

    def bpos(beat_rel: float) -> int:
        return int(round(beat_rel * beat_sec * SR))

    # Cache rendered MIDI pitches per instrument so rendering 700+ notes is instant
    cache: dict[tuple[str, int, int], np.ndarray] = {}

    def get_clip(inst_name: str, sampler: MultiSampler, pitch: int, dur_sec: float) -> np.ndarray:
        dur_q = int(round(min(2.2, max(0.25, dur_sec)) * 10))
        key = (inst_name, pitch, dur_q)
        if key not in cache:
            cache[key] = sampler.render_midi(pitch, dur_q / 10.0)
        return cache[key]

    # 1. Right Hand Melody -> Sonatina Celesta (+ Concert Harp warmth + Glockenspiel high sparkle)
    for st, dur, pitch, vel in rh_notes:
        if st < start_beat - 0.01 or st >= end_beat - 0.01:
            continue
        rel = max(0.0, st - start_beat)
        bar_idx = int(rel // 3.0)
        v = 0.55 + 0.45 * (vel / 127.0)
        dur_s = max(0.32, min(1.85, dur * beat_sec + 0.35))
        # Celesta lead (slightly lifted +12 if below C4 so it always stays in sweet music-box register)
        cel_pitch = pitch + 12 if pitch < 60 else pitch
        pan_mel = 0.12 if bar_idx < 32 else -0.10
        mix_wrap(buf, get_clip("cel", celesta, cel_pitch, dur_s), bpos(rel), gain=0.33 * v, pan=pan_mel)

        # Concert Harp graceful melodic bloom (gentle in A, fuller in sweeping B section)
        harp_g = (0.20 if bar_idx >= 32 else 0.13) * v
        mix_wrap(buf, get_clip("harp", harp, pitch, min(1.8, dur_s + 0.2)), bpos(rel), gain=harp_g, pan=-0.16)

        # Delicate Glockenspiel winter sparkle on high soaring notes (D5+)
        if pitch >= 74 and (dur >= 0.45 or bar_idx >= 32):
            mix_wrap(buf, get_clip("glk", glock, pitch, 0.85), bpos(rel), gain=0.095 * v, pan=0.26)

    # 2. Left Hand Waltz Accompaniment -> Concert Harp + Cello/Violin Pizzicato (oom-pah-pah)
    for st, dur, pitch, vel in lh_notes:
        if st < start_beat - 0.01 or st >= end_beat - 0.01:
            continue
        rel = max(0.0, st - start_beat)
        beat_in_bar = rel % 3.0
        v = 0.55 + 0.45 * (vel / 127.0)
        is_downbeat = beat_in_bar < 0.25 or beat_in_bar > 2.85

        if pitch < 52 or is_downbeat:
            # Beat 1 warm "oom": deep Concert Harp + Cello Pizzicato
            mix_wrap(buf, get_clip("harp", harp, pitch, 1.45), bpos(rel), gain=0.27 * v, pan=-0.10)
            mix_wrap(buf, get_clip("cpizz", cel_pizz, pitch, 0.95), bpos(rel), gain=0.21 * v, pan=-0.22)
        else:
            # Beats 2 & 3 crisp "pah-pah": Violin Pizzicato + soft Harp chord
            mix_wrap(buf, get_clip("vpizz", vln_pizz, pitch, 0.60), bpos(rel), gain=0.145 * v, pan=0.24)
            mix_wrap(buf, get_clip("harp", harp, pitch, 0.95), bpos(rel), gain=0.115 * v, pan=-0.18)

    # 3. Soft Background Sleigh Bells (delicate 3/4 waltz pulse on beats 2 & 3)
    for bar in range(int(total_beats // 3)):
        t0 = bar * 3.0
        # Gentle waltz shimmer on beat 2 & beat 3 (soft background bed)
        mix_wrap(buf, sleigh1, bpos(t0 + 1.0), gain=0.085, pan=0.34)
        mix_wrap(buf, sleigh2, bpos(t0 + 2.0), gain=0.068, pan=-0.30)

    # Warm winter hall shimmer + gentle soft-clip master
    buf = add_simple_reverb(buf, wet=0.24)
    buf = np.tanh(buf * 1.12)
    buf = normalize(buf, -1.8)
    save_mp3(buf, OUT_DIR / "xmas-loop.mp3", "96k")


if __name__ == "__main__":
    build_sfx_pack()
    build_bgm_loop()
    print("Done! Total audio size:", sum(p.stat().st_size for p in OUT_DIR.rglob("*.mp3")) / 1024, "KB")
