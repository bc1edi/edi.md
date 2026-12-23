#!/usr/bin/env python3
"""
Builds the edi.md Christmas Edition audio pack (11 studio orchestral Christmas BGM loops
from /home/edi/Scrivania/audio/spartiti/natale + 8 interactive SFX) using real studio
samples from /home/edi/Scrivania/audio (Sonatina Celesta/Crotales, VCSL Glockenspiel/
Tubular Bells/Sleigh Bells, VSCO2 Concert Harp/Violin & Cello Pizzicato/Flute Staccato,
and BBC Winter SFX).
"""

import pathlib
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
import numpy as np

SR = 44100
AUDIO_ROOT = pathlib.Path("/home/edi/Scrivania/audio")
MIDI_DIR = AUDIO_ROOT / "spartiti/natale"
OUT_DIR = pathlib.Path("/home/edi/Scrivania/FAKTOTUM_project/edi.md/assets/audio")
SFX_DIR = OUT_DIR / "sfx"
TRACKS_DIR = OUT_DIR / "tracks"
SFX_DIR.mkdir(parents=True, exist_ok=True)
TRACKS_DIR.mkdir(parents=True, exist_ok=True)


def load_stereo(path: pathlib.Path, max_sec: float | None = None, start_sec: float = 0.0) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error"]
    if start_sec > 0:
        cmd += ["-ss", f"{start_sec:.3f}"]
    cmd += ["-i", str(path)]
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


def normalize(arr: np.ndarray, peak_db: float = -1.5) -> np.ndarray:
    pk = float(np.max(np.abs(arr)))
    if pk < 1e-6:
        return arr
    target = 10.0 ** (peak_db / 20.0)
    return arr * (target / pk)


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
    dur_s = len(arr) / SR
    print(f"  wrote {out_path.name:30s} ({dur_s:4.1f}s, {out_path.stat().st_size / 1024:5.1f} KB)")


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
        rem = n_c - first
        buf[:rem] += c[first:first + min(rem, n_buf)]


def add_simple_reverb(buf: np.ndarray, wet: float = 0.22) -> np.ndarray:
    taps_l = [(int(SR * 0.037), 0.36), (int(SR * 0.079), 0.26), (int(SR * 0.131), 0.18), (int(SR * 0.211), 0.11)]
    taps_r = [(int(SR * 0.043), 0.36), (int(SR * 0.089), 0.26), (int(SR * 0.149), 0.18), (int(SR * 0.229), 0.11)]
    rev = np.zeros_like(buf)
    for d, g in taps_l:
        rev[:, 0] += np.roll(buf[:, 0], d) * g
    for d, g in taps_r:
        rev[:, 1] += np.roll(buf[:, 1], d) * g
    kernel = np.array([0.2, 0.3, 0.3, 0.2], dtype=np.float32)
    rev[:, 0] = np.convolve(np.concatenate([rev[-3:, 0], rev[:, 0]]), kernel, mode="valid")
    rev[:, 1] = np.convolve(np.concatenate([rev[-3:, 1], rev[:, 1]]), kernel, mode="valid")
    return buf * (1.0 - wet * 0.35) + rev * wet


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


def load_orchestra() -> dict:
    print("Loading studio Christmas orchestra samples...")
    cel_dir = AUDIO_ROOT / "libreria/sonatina-natale/Sonatina Symphonic Orchestra/Samples/Celeste"
    glock_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Glockenspiel"
    harp_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Harp"
    vln_pizz_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Violin Section/Pizz"
    cel_pizz_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Strings/Cello Section/pizzT"
    flute_dir = AUDIO_ROOT / "libreria/vsco2-ce-natale/Woodwinds/Flute/stac"
    chimes_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Tubular Bells 1"
    sleigh_dir = AUDIO_ROOT / "libreria/vcsl-natale/Idiophones/Struck Idiophones/Sleigh Bells"

    return {
        "celesta": MultiSampler({
            "C4": trim_silence(load_stereo(cel_dir / "celeste-c4-soft.flac", 2.0)),
            "E4": trim_silence(load_stereo(cel_dir / "celeste-e4-soft.flac", 2.0)),
            "G#4": trim_silence(load_stereo(cel_dir / "celeste-g#4-soft.flac", 2.0)),
            "C5": trim_silence(load_stereo(cel_dir / "celeste-c5-soft.flac", 2.0)),
            "E5": trim_silence(load_stereo(cel_dir / "celeste-e5-soft.flac", 2.0)),
            "G#5": trim_silence(load_stereo(cel_dir / "celeste-g#5-soft.flac", 2.0)),
            "C6": trim_silence(load_stereo(cel_dir / "celeste-c6-soft.flac", 1.8)),
        }),
        "glock": MultiSampler({
            "G5": trim_silence(load_stereo(glock_dir / "glock_soft_G5_01.wav", 1.2)),
            "C6": trim_silence(load_stereo(glock_dir / "glock_soft_C6_01.wav", 1.2)),
        }),
        "harp": MultiSampler({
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
        }),
        "vln_pizz": MultiSampler({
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
        }),
        "cel_pizz": MultiSampler({
            "B1": trim_silence(load_stereo(cel_pizz_dir / "pizzT_B1_v1_RR1.wav", 1.2)),
            "D2": trim_silence(load_stereo(cel_pizz_dir / "pizzT_D2_v1_RR1.wav", 1.2)),
            "A2": trim_silence(load_stereo(cel_pizz_dir / "pizzT_A2_v1_RR1.wav", 1.1)),
            "C3": trim_silence(load_stereo(cel_pizz_dir / "pizzT_C3_v1_RR1.wav", 1.1)),
            "B3": trim_silence(load_stereo(cel_pizz_dir / "pizzT_B3_v1_RR1.wav", 1.0)),
        }),
        "flute": MultiSampler({
            "C4": trim_silence(load_stereo(flute_dir / "LDFlute_stac_C4_v2_rr1.wav", 0.8)),
            "E4": trim_silence(load_stereo(flute_dir / "LDFlute_stac_E4_v2_rr1.wav", 0.8)),
            "A4": trim_silence(load_stereo(flute_dir / "LDFlute_stac_A4_v2_rr1.wav", 0.8)),
            "C5": trim_silence(load_stereo(flute_dir / "LDFlute_stac_C5_v2_rr1.wav", 0.8)),
            "E5": trim_silence(load_stereo(flute_dir / "LDFlute_stac_E5_v2_rr1.wav", 0.8)),
            "A5": trim_silence(load_stereo(flute_dir / "LDFlute_stac_A5_v2_rr1.wav", 0.8)),
            "C6": trim_silence(load_stereo(flute_dir / "LDFlute_stac_C6_v2_rr1.wav", 0.8)),
        }),
        "chimes": MultiSampler({
            "C3": trim_silence(load_stereo(chimes_dir / "chimes_C3_pp_rr2.wav", 2.2)),
            "D3": trim_silence(load_stereo(chimes_dir / "chimes_D3_pp_rr3.wav", 2.2)),
            "E3": trim_silence(load_stereo(chimes_dir / "chimes_E3_pp_rr1.wav", 2.2)),
            "F#3": trim_silence(load_stereo(chimes_dir / "chimes_F#3_p_rr1.wav", 2.2)),
            "G#3": trim_silence(load_stereo(chimes_dir / "chimes_G#3_p_rr2.wav", 2.2)),
            "A#3": trim_silence(load_stereo(chimes_dir / "chimes_A#3_pp_rr1.wav", 2.2)),
            "C4": trim_silence(load_stereo(chimes_dir / "chimes_C4_p_rr1.wav", 2.2)),
            "D4": trim_silence(load_stereo(chimes_dir / "chimes_D4_p_rr1.wav", 2.2)),
            "E4": trim_silence(load_stereo(chimes_dir / "chimes_E4_pp_rr3.wav", 2.2)),
        }),
        "sleigh1": normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr1_Mid.wav", 0.55)), -3.0),
        "sleigh2": normalize(trim_silence(load_stereo(sleigh_dir / "Sleighbells_Hit_rr2_Mid.wav", 0.55)), -3.0),
    }


def render_midi_track(orch: dict, cache: dict, cfg: dict) -> None:
    mid_path = MIDI_DIR / cfg["midi"]
    out_path = TRACKS_DIR / cfg["out"]
    tracks = parse_midi_tracks(mid_path)

    start_beat = cfg["start_beat"]
    total_beats = cfg["total_beats"]
    end_beat = start_beat + total_beats
    bpm = cfg["bpm"]
    bpb = cfg["bpb"]
    beat_sec = 60.0 / bpm
    buf = np.zeros((int(round(total_beats * beat_sec * SR)), 2), dtype=np.float32)

    def bpos(beat_rel: float) -> int:
        return int(round(beat_rel * beat_sec * SR))

    def get_clip(inst_name: str, pitch: int, dur_sec: float) -> np.ndarray:
        dur_q = int(round(min(2.2, max(0.22, dur_sec)) * 10))
        key = (inst_name, pitch, dur_q)
        if key not in cache:
            cache[key] = orch[inst_name].render_midi(pitch, dur_q / 10.0)
        return cache[key]

    mel_tracks = set(cfg["mel_tracks"])
    acc_tracks = set(cfg["acc_tracks"])
    style = cfg["style"]

    for t_idx, notes in enumerate(tracks):
        if t_idx not in mel_tracks and t_idx not in acc_tracks:
            continue
        is_mel = t_idx in mel_tracks
        for st, dur, pitch, vel in notes:
            if st < start_beat - 0.01 or st >= end_beat - 0.01:
                continue
            rel = max(0.0, st - start_beat)
            beat_in_bar = rel % bpb
            v = 0.56 + 0.44 * (vel / 127.0)
            dur_s = max(0.28, min(1.85, dur * beat_sec + 0.32))
            is_downbeat = beat_in_bar < 0.22 or beat_in_bar > (bpb - 0.15)

            if is_mel:
                # Keep celesta in sweet sparkling range (C4..E6)
                cel_p = pitch + 12 if pitch < 60 else (pitch - 12 if pitch > 96 else pitch)
                if style == "sugar_plum":
                    mix_wrap(buf, get_clip("celesta", cel_p, dur_s), bpos(rel), gain=0.38 * v, pan=0.06)
                    if pitch >= 76:
                        mix_wrap(buf, get_clip("glock", min(96, cel_p), 0.75), bpos(rel), gain=0.09 * v, pan=-0.22)
                elif style == "carol_bells":
                    mix_wrap(buf, get_clip("celesta", cel_p, dur_s), bpos(rel), gain=0.31 * v, pan=0.14)
                    mix_wrap(buf, get_clip("glock", min(96, cel_p), 0.85), bpos(rel), gain=0.14 * v, pan=-0.18)
                    if is_downbeat and pitch >= 67:
                        ch_p = pitch - 12 if pitch > 76 else pitch
                        mix_wrap(buf, get_clip("chimes", ch_p, 1.5), bpos(rel), gain=0.09 * v, pan=0.0)
                elif style == "flute_festive":
                    mix_wrap(buf, get_clip("celesta", cel_p, dur_s), bpos(rel), gain=0.28 * v, pan=0.14)
                    mix_wrap(buf, get_clip("harp", min(86, pitch), min(1.6, dur_s + 0.15)), bpos(rel), gain=0.17 * v, pan=-0.16)
                    if pitch >= 62 and pitch <= 86:
                        mix_wrap(buf, get_clip("flute", pitch, min(0.75, dur_s)), bpos(rel), gain=0.14 * v, pan=-0.24)
                elif style == "dreamy_harp":
                    mix_wrap(buf, get_clip("celesta", cel_p, min(1.9, dur_s + 0.2)), bpos(rel), gain=0.32 * v, pan=0.12)
                    mix_wrap(buf, get_clip("harp", min(86, pitch), min(2.0, dur_s + 0.3)), bpos(rel), gain=0.24 * v, pan=-0.14)
                    if pitch >= 71 and dur >= 0.6:
                        mix_wrap(buf, get_clip("glock", min(96, cel_p), 0.95), bpos(rel), gain=0.085 * v, pan=0.24)
                elif style == "joy_chimes":
                    mix_wrap(buf, get_clip("celesta", cel_p, dur_s), bpos(rel), gain=0.32 * v, pan=0.10)
                    mix_wrap(buf, get_clip("harp", min(86, pitch), min(1.7, dur_s + 0.18)), bpos(rel), gain=0.18 * v, pan=-0.16)
                    if pitch >= 69:
                        mix_wrap(buf, get_clip("glock", min(96, cel_p), 0.85), bpos(rel), gain=0.11 * v, pan=0.24)
                    if is_downbeat:
                        ch_p = pitch - 12 if pitch > 76 else pitch
                        mix_wrap(buf, get_clip("chimes", ch_p, 1.5), bpos(rel), gain=0.085 * v, pan=-0.06)
                else:  # "waltz_classic" / "carol_warm"
                    mix_wrap(buf, get_clip("celesta", cel_p, dur_s), bpos(rel), gain=0.33 * v, pan=0.12)
                    mix_wrap(buf, get_clip("harp", min(86, pitch), min(1.8, dur_s + 0.2)), bpos(rel), gain=0.18 * v, pan=-0.16)
                    if pitch >= 72 and dur >= 0.4:
                        mix_wrap(buf, get_clip("glock", min(96, cel_p), 0.85), bpos(rel), gain=0.095 * v, pan=0.24)
            else:
                # Accompaniment tracks
                if style == "dreamy_harp":
                    mix_wrap(buf, get_clip("harp", max(31, min(86, pitch)), 1.65), bpos(rel), gain=0.26 * v, pan=-0.12 if pitch < 55 else 0.16)
                    if pitch < 52:
                        mix_wrap(buf, get_clip("cel_pizz", max(35, pitch), 1.0), bpos(rel), gain=0.13 * v, pan=-0.22)
                elif style == "sugar_plum":
                    if pitch < 54:
                        mix_wrap(buf, get_clip("cel_pizz", max(35, pitch), 0.95), bpos(rel), gain=0.30 * v, pan=-0.18)
                        mix_wrap(buf, get_clip("harp", max(31, pitch), 1.25), bpos(rel), gain=0.14 * v, pan=-0.08)
                    else:
                        mix_wrap(buf, get_clip("vln_pizz", min(78, pitch), 0.60), bpos(rel), gain=0.23 * v, pan=0.20)
                else:
                    if pitch < 52 or is_downbeat:
                        mix_wrap(buf, get_clip("harp", max(31, min(86, pitch)), 1.45), bpos(rel), gain=0.26 * v, pan=-0.10)
                        mix_wrap(buf, get_clip("cel_pizz", max(35, min(64, pitch)), 0.95), bpos(rel), gain=0.20 * v, pan=-0.22)
                    else:
                        mix_wrap(buf, get_clip("vln_pizz", max(43, min(78, pitch)), 0.62), bpos(rel), gain=0.15 * v, pan=0.24)
                        mix_wrap(buf, get_clip("harp", max(31, min(86, pitch)), 0.95), bpos(rel), gain=0.12 * v, pan=-0.18)

    # Soft background sleigh bells tailored to meter & mood
    sleigh_mode = cfg.get("sleigh", "waltz")
    s1, s2 = orch["sleigh1"], orch["sleigh2"]
    n_bars = int(round(total_beats / bpb))
    for bar in range(n_bars):
        t0 = bar * bpb
        if sleigh_mode == "waltz":
            mix_wrap(buf, s1, bpos(t0 + 1.0), gain=0.080, pan=0.32)
            mix_wrap(buf, s2, bpos(t0 + 2.0), gain=0.064, pan=-0.28)
        elif sleigh_mode == "jingle_4":
            mix_wrap(buf, s1, bpos(t0 + 1.0), gain=0.105, pan=0.32)
            mix_wrap(buf, s2, bpos(t0 + 3.0), gain=0.105, pan=-0.32)
            mix_wrap(buf, s1, bpos(t0 + 2.0), gain=0.050, pan=0.14)
        elif sleigh_mode == "upbeat_4":
            mix_wrap(buf, s1, bpos(t0 + 1.0), gain=0.082, pan=0.30)
            mix_wrap(buf, s2, bpos(t0 + 3.0), gain=0.082, pan=-0.30)
        elif sleigh_mode == "duple_2":
            mix_wrap(buf, s1 if bar % 2 == 0 else s2, bpos(t0 + 1.0), gain=0.072, pan=0.26 if bar % 2 == 0 else -0.26)
        elif sleigh_mode == "gentle_68":
            mix_wrap(buf, s1, bpos(t0 + 1.5), gain=0.065, pan=0.28)
        elif sleigh_mode == "whisper":
            if bar % 2 == 0:
                mix_wrap(buf, s1, bpos(t0 + 1.5), gain=0.042, pan=0.24)

    buf = add_simple_reverb(buf, wet=cfg.get("reverb", 0.23))
    buf = np.tanh(buf * 1.12)
    buf = normalize(buf, -1.8)
    save_mp3(buf, out_path, "96k")


TRACK_CONFIGS = [
    {
        "out": "02-sugar-plum-daemon.mp3",
        "midi": "Dance_of_the_sugar_plum_fairy.mid",
        "start_beat": 0.0,
        "total_beats": 108.0,
        "bpm": 88.0,
        "bpb": 2.0,
        "mel_tracks": [1],
        "acc_tracks": [2],
        "style": "sugar_plum",
        "sleigh": "whisper",
        "reverb": 0.25,
    },
    {
        "out": "03-carol-of-the-blocks.mp3",
        "midi": "Carol_of_the_Bells.mid",
        "start_beat": 0.0,
        "total_beats": 144.0,
        "bpm": 170.0,
        "bpb": 3.0,
        "mel_tracks": [1],
        "acc_tracks": [2],
        "style": "carol_bells",
        "sleigh": "waltz",
        "reverb": 0.24,
    },
    {
        "out": "04-jingle-sats.mp3",
        "midi": "Jingle_Bells.mid",
        "start_beat": 1.0,
        "total_beats": 128.0,
        "bpm": 192.0,
        "bpb": 4.0,
        "mel_tracks": [1, 2, 3],
        "acc_tracks": [4],
        "style": "carol_warm",
        "sleigh": "jingle_4",
        "reverb": 0.20,
    },
    {
        "out": "05-deck-the-stack.mp3",
        "midi": "Deck_the_Halls.mid",
        "start_beat": 0.5,
        "total_beats": 128.0,
        "bpm": 144.0,
        "bpb": 4.0,
        "mel_tracks": [1, 2, 3],
        "acc_tracks": [4],
        "style": "flute_festive",
        "sleigh": "upbeat_4",
        "reverb": 0.21,
    },
    {
        "out": "06-merry-shipmas.mp3",
        "midi": "We_Wish_You_a_Merry_Christmas.mid",
        "start_beat": 1.0,
        "total_beats": 120.0,
        "bpm": 168.0,
        "bpb": 3.0,
        "mel_tracks": [1, 2],
        "acc_tracks": [3, 4],
        "style": "carol_warm",
        "sleigh": "waltz",
        "reverb": 0.22,
    },
    {
        "out": "07-silent-node.mp3",
        "midi": "Stille_Nacht_voce_e_chitarra.mid",
        "start_beat": 0.0,
        "total_beats": 39.0,
        "bpm": 80.0,
        "bpb": 3.0,
        "mel_tracks": [1],
        "acc_tracks": [8],
        "style": "dreamy_harp",
        "sleigh": "whisper",
        "reverb": 0.28,
    },
    {
        "out": "08-zero-cloud-stars.mp3",
        "midi": "Tu_scendi_dalle_stelle.mid",
        "start_beat": 0.0,
        "total_beats": 78.0,
        "bpm": 96.0,
        "bpb": 3.0,
        "mel_tracks": [2],
        "acc_tracks": [4],
        "style": "carol_warm",
        "sleigh": "gentle_68",
        "reverb": 0.25,
    },
    {
        "out": "09-o-pixel-tree.mp3",
        "midi": "O_Tannenbaum.mid",
        "start_beat": 0.0,
        "total_beats": 36.0,
        "bpm": 94.0,
        "bpb": 3.0,
        "mel_tracks": [2, 4],
        "acc_tracks": [1, 3],
        "style": "carol_warm",
        "sleigh": "waltz",
        "reverb": 0.24,
    },
    {
        "out": "10-green-candles.mp3",
        "midi": "What_Child_Is_This_Greensleeves.mid",
        "start_beat": 0.0,
        "total_beats": 48.0,
        "bpm": 66.0,
        "bpb": 3.0,
        "mel_tracks": [1],
        "acc_tracks": [2],
        "style": "dreamy_harp",
        "sleigh": "whisper",
        "reverb": 0.27,
    },
    {
        "out": "11-joy-to-the-chain.mp3",
        "midi": "Joy_to_the_World_Antioch.mid",
        "start_beat": 0.0,
        "total_beats": 38.0,
        "bpm": 76.0,
        "bpb": 2.0,
        "mel_tracks": [1],
        "acc_tracks": [2],
        "style": "joy_chimes",
        "sleigh": "duple_2",
        "reverb": 0.23,
    },
]


def main() -> None:
    # Keep existing Waltz of the Flowers as Track 01!
    waltz_old = OUT_DIR / "xmas-loop.mp3"
    waltz_new = TRACKS_DIR / "01-waltz-of-the-nodes.mp3"
    if waltz_old.exists() and not waltz_new.exists():
        shutil.copy2(waltz_old, waltz_new)
        print(f"  kept  {waltz_new.name:30s} ({waltz_new.stat().st_size / 1024:5.1f} KB)")

    orch = load_orchestra()
    cache: dict[tuple[str, int, int], np.ndarray] = {}

    only = set(sys.argv[1:])
    for cfg in TRACK_CONFIGS:
        if only and cfg["out"] not in only:
            continue
        print(f"Rendering {cfg['out']} from {cfg['midi']}...")
        render_midi_track(orch, cache, cfg)

    total_kb = sum(p.stat().st_size for p in OUT_DIR.rglob("*.mp3")) / 1024
    print(f"All tracks done! Total assets/audio size: {total_kb:.1f} KB")


if __name__ == "__main__":
    main()
