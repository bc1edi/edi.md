#!/usr/bin/env python3
"""Generate 4 seamless looping 480x320@20fps agent_world skill clips + posters for edi.md."""

import argparse
import math
import os
import subprocess
import sys
from pathlib import Path

# Configure daylight light theme before importing agent_world modules.
os.environ["AGENT_WORLD_THEME"] = "light"
os.environ["AGENT_WORLD_PROFILE"] = "multi"
os.environ["AGENT_WORLD_ARRIVAL"] = "hologram"
os.environ["AGENT_WORLD_TRANSITIONS"] = "off"

RASPY_PI_DIR = Path("/home/edi/Scrivania/raspy/pi")
REPO_ROOT = Path("/home/edi/Scrivania/FAKTOTUM_project/edi.md")
PROPS_DIR = REPO_ROOT / "scripts" / "pixel_props"
FONTS_DIR = REPO_ROOT / "fonts"
OUT_DIR = REPO_ROOT / "assets" / "clips"

if str(RASPY_PI_DIR) not in sys.path:
    sys.path.insert(0, str(RASPY_PI_DIR))

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

import agents
import cast
import effects
import hud
import materialize
import rooms
import world

WIDTH = rooms.WIDTH
HEIGHT = rooms.HEIGHT
HEADER_HEIGHT = rooms.HEADER_HEIGHT
GROUND_Y = rooms.GROUND_Y
EXIT_X = rooms.EXIT_X
ROOM_FIRST_X = rooms.ROOM_FIRST_X
ROOM_SLOT = rooms.ROOM_SLOT

FPS = 20
TOTAL_FRAMES = 150  # 7.5 seconds @ 20 FPS
DT = 1.0 / FPS
MAX_VIDEO_BYTES = 350 * 1024

# Enforce English HUD regardless of any local override in raspy/pi/profiles/*.local.json.
EN_UI = {
    "idle": "IDLE",
    "working": "WORKING",
    "waiting": "WAITING",
    "done": "DONE",
    "error": "ERROR",
    "exit": "exit",
    "inside": "inside",
    "files": "files",
}
EN_BADGES = {
    "idle": ("IDLE", world.MUTED, world.PAPER),
    "working": ("WORKING", world.ACCENT, world.PAPER),
    "waiting": ("WAITING", world.WARNING, world.INK_STRONG),
    "done": ("DONE", world.MASCOT_SHADE, world.PAPER),
    "shipped": ("SHIPPED", world.MASCOT_SHADE, world.PAPER),
    "error": ("ERROR", world.DESTRUCTIVE, world.PAPER),
}

world.UI = EN_UI
world.UI_LANG = "en"
world.ROOT_LABEL = "home"
world.STATE_BADGES = EN_BADGES
world.ROOM_CTX.ui = EN_UI

# Palette aliases aligned with edi.md
PAPER = (247, 247, 244)
INK = (38, 37, 30)
INK_STRONG = (20, 19, 14)
MUTED = (90, 88, 82)
ACCENT = (245, 78, 0)
ACCENT_DEEP = (184, 54, 0)
SECONDARY = (44, 201, 126)
SECONDARY_HI = (128, 237, 183)
SECONDARY_DEEP = (31, 138, 101)
CYAN = (110, 220, 245)
WARNING = (255, 200, 0)
TERM_BG = (20, 19, 14)
TERM_BAR = (34, 33, 26)


def _load_var_font(path: Path, size: int, weight: int) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(path), size)
    try:
        font.set_variation_by_axes([weight])
    except Exception:
        pass
    return font


FONT_PIXEL_TITLE = _load_var_font(FONTS_DIR / "PixelifySans.woff2", 14, 700)
FONT_PIXEL_HOLO = _load_var_font(FONTS_DIR / "PixelifySans.woff2", 12, 700)
FONT_MONT_WALL = _load_var_font(FONTS_DIR / "Montserrat.woff2", 10, 800)
FONT_MONT_ACTIVITY = _load_var_font(FONTS_DIR / "Montserrat.woff2", 11, 600)
FONT_MONT_PILL = _load_var_font(FONTS_DIR / "Montserrat.woff2", 9, 700)
FONT_MONT_PLAQUE = _load_var_font(FONTS_DIR / "Montserrat.woff2", 9, 700)
FONT_DEJAVU_BUBBLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
FONT_DEJAVU_CHECK = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 10)
FONT_TERM_MONO = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 9)


def _load_prop(filename: str) -> Image.Image:
    return Image.open(PROPS_DIR / filename).convert("RGBA")


def _build_rpi4_stand_sprite() -> Image.Image:
    """Mount prop_rpi4_tft.png cleanly atop a crisp 2px-grid pixel lab stand grounded at y=88."""
    tft = _load_prop("prop_rpi4_tft.png")
    canvas = Image.new("RGBA", (68, 88), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    # Low dark-steel workbench table (y = 52..88 -> height 36)
    draw.rectangle([2, 52, 65, 58], fill=(74, 80, 96), outline=INK_STRONG, width=2)
    draw.line([4, 54, 63, 54], fill=(122, 130, 150), width=2)
    draw.rectangle([6, 58, 61, 64], fill=(52, 56, 70), outline=INK_STRONG)
    # Legs touching exact bottom y=88
    draw.rectangle([8, 64, 15, 87], fill=(44, 48, 60), outline=INK_STRONG, width=2)
    draw.rectangle([52, 64, 59, 87], fill=(44, 48, 60), outline=INK_STRONG, width=2)
    # Subtle cable shadow bar
    draw.rectangle([16, 66, 51, 70], fill=(38, 42, 52))
    # Place Pi 4 TFT with feet (bottom at y=54 in tft) resting flush on table top (y=52)
    tft_x = (canvas.width - tft.width) // 2
    tft_y = 52 - 54
    canvas.alpha_composite(tft, (tft_x, max(0, tft_y)))
    return canvas


def register_custom_furniture():
    """Register custom pixel_props inside rooms.FURNITURE cache for all 3 variants."""
    custom_map = {
        "habilis_shelf": _load_prop("prop_habilis_shelf.png"),
        "qvac_phone": _load_prop("prop_qvac_phone.png"),
        "ryzen_rig": _load_prop("prop_ryzen_rig.png"),
        "rpi4_tft": _build_rpi4_stand_sprite(),
        "ollama_rack": _load_prop("prop_ollama_rack.png"),
        "bitcode_vault": _load_prop("prop_bitcode_vault.png"),
    }
    for cat, sprite in custom_map.items():
        for variant in (0, 1, 2):
            rooms.FURNITURE._cache[(cat, variant)] = sprite


def make_room(slug: str, archetype: str, depth: int, items: list, hide_bg_rack: bool = False) -> rooms.Room:
    """Create a Room backed by the real agent_world engine with deterministic daylight style."""
    ctx = rooms.RoomContext(
        world_map=None,
        ui=EN_UI,
        draw_door=world.Street._draw_door,
        draw_plaque=world.Street._draw_plaque,
        draw_exit=world.Street._draw_exit,
        font_plaque=FONT_MONT_PLAQUE,
        theme_getter=lambda: world.THEME,
        sky_getter=lambda now: ("day", 0),
        weather_getter=lambda: "clear",
    )
    room = rooms.Room((slug,), ctx=ctx)
    room.style_info = rooms.RoomStyle(
        archetype=archetype,
        badge=rooms.ARCHETYPE_BADGES[archetype],
        role=None,
        depth=depth,
        floor_label=f"F{depth}",
        has_skylight=False,
        door_style=rooms.DOOR_STYLES[archetype],
        window_kind=rooms.WINDOW_KINDS[archetype],
        accent_color=rooms.ARCHETYPE_PALETTES[archetype]["light"]["accent"],
        seed=101 + depth * 37,
        tint=(0, 0, 0),
        props=(),
    )
    room.door_style = rooms.DOOR_STYLES[archetype]
    room._set_slots(items)
    room.invalidate()

    if hide_bg_rack:
        # Build backdrop once and cleanly remove the passive background server rack at x=258..298
        # respecting the concrete wall panel seam at x=288 so the Pi 4 stand sits cleanly.
        strip = room._ensure_backdrop_strip(True)
        pal = room.style_info.palette(True)
        draw = ImageDraw.Draw(strip)
        draw.rectangle([258, GROUND_Y - 130, 287, GROUND_Y - 70], fill=pal["wall"])
        draw.rectangle([288, GROUND_Y - 130, 299, GROUND_Y - 70], fill=pal["wall_alt"])
        draw.line([288, GROUND_Y - 130, 288, GROUND_Y - 70], fill=pal["trim"], width=1)
        draw.rectangle([258, GROUND_Y - 70, 299, GROUND_Y - 68], fill=pal["trim"])
        draw.rectangle([258, GROUND_Y - 68, 299, GROUND_Y - 3], fill=pal["wainscot"])
        cy = GROUND_Y - 88
        draw.line([258, cy, 299, cy], fill=pal["accent2"], width=1)
        room._ambient_anchors = []
    return room


def draw_pixel_check(draw: ImageDraw.ImageDraw, x: int, y: int, color: tuple, scale: int = 2):
    """Draw a crisp 6x5 pixel-art checkmark anchored at (x, y)."""
    pts = [(0, 2), (1, 3), (2, 4), (3, 3), (4, 2), (5, 1), (6, 0)]
    for dx, dy in pts:
        draw.rectangle([x + dx * scale, y + dy * scale, x + (dx + 1) * scale - 1, y + (dy + 1) * scale - 1], fill=color)


def draw_pixel_bolt(draw: ImageDraw.ImageDraw, x: int, y: int, core_col=(255, 224, 60), edge_col=(245, 78, 0)):
    """Draw a crisp 8x10 pixel lightning bolt icon without any font glyph dependency."""
    shape = [
        "...EEEE.",
        "..EYYYE.",
        ".EYYYE..",
        "EYYYYYE.",
        "EWWYYYE.",
        "..EYYYE.",
        ".EYYYE..",
        ".EYYE...",
        "EYYE....",
        "EEE.....",
    ]
    for ry, row in enumerate(shape):
        for rx, ch in enumerate(row):
            if ch == ".":
                continue
            col = (255, 255, 255) if ch == "W" else (core_col if ch == "Y" else edge_col)
            draw.point((x + rx, y + ry), fill=col)


def draw_hud_header(view: Image.Image, agent_key: str, project: str, activity: str, state: str, now: float):
    """Render agent_world's 24px top header using edi.md PixelifySans + Montserrat fonts."""
    world.cached_layer  # keep cache reference
    session_like = type(
        "HudSession",
        (),
        {
            "agent": agent_key,
            "model": "",
            "project": project,
            "activity": activity,
            "state": state,
        },
    )()
    # Draw using custom crisp font bundle matching edi.md typography.
    layer = Image.new("RGBA", (WIDTH, HEADER_HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    theme = world.THEME
    draw.rectangle([0, 0, WIDTH, HEADER_HEIGHT], fill=theme["header_bg"])
    draw.line([0, HEADER_HEIGHT - 1, WIDTH, HEADER_HEIGHT - 1], fill=(224, 222, 214))

    label, badge_bg, badge_fg = EN_BADGES.get(state, ("WORKING", ACCENT, PAPER))
    badge_w = int(round(draw.textlength(label, font=FONT_MONT_PILL) + 12))
    badge_x = WIDTH - 8 - badge_w
    draw.rounded_rectangle([badge_x, 4, WIDTH - 8, 20], radius=4, fill=badge_bg)
    hud._draw_centered_text(draw, badge_x, 4, badge_w, 16, label, FONT_MONT_PILL, badge_fg)

    x = 8
    spec = agents.agent_spec(agent_key)
    tag = spec["tag"]
    tag_bg = spec["color"]
    lum = 0.299 * tag_bg[0] + 0.587 * tag_bg[1] + 0.114 * tag_bg[2]
    tag_fg = INK_STRONG if lum >= 150 else PAPER
    tag_w = hud._draw_pill(draw, x, 5, tag, FONT_MONT_PILL, tag_bg, tag_fg, pad_x=5, height=14, radius=4)
    x += tag_w + 6

    draw.text((x, 3), project, font=FONT_PIXEL_TITLE, fill=INK_STRONG)
    x += int(round(draw.textlength(project, font=FONT_PIXEL_TITLE))) + 6

    avail = badge_x - x - 10
    if activity and avail >= 28:
        act_text = world.fit_text(draw, "· " + activity, FONT_MONT_ACTIVITY, avail)
        draw.text((x, 5), act_text, font=FONT_MONT_ACTIVITY, fill=theme["header_muted"])

    view.alpha_composite(layer, (0, 0))


def draw_hud_footer(view: Image.Image, avatar, room_badge: str, active_count: int = 1):
    """Render agent_world's bottom breadcrumb and room badge using Montserrat."""
    hud.draw_pro_footer(
        view,
        avatar,
        "home",
        room_badge,
        active_count,
        world.THEME,
        EN_UI,
        FONT_MONT_PLAQUE,
        world.fit_text,
        GROUND_Y,
        world.cached_layer,
    )


def draw_slide_toast(view: Image.Image, text: str, bg: tuple, fg: tuple, now: float, start: float, duration: float, icon: str = None):
    """Render a right-aligned toast notification matching hud.ToastManager with crisp pixel icons."""
    age = now - start
    if age < 0 or age >= duration:
        return
    slide = hud.ToastManager._slide_progress(age, duration)
    draw = ImageDraw.Draw(view)
    font = FONT_MONT_PILL
    text_w = draw.textlength(text, font=font)
    icon_w = 14 if icon else 0
    pad_x = 7
    toast_w = int(round(text_w + icon_w + pad_x * 2))
    toast_h = 16
    margin_right = 8
    offset_x = int(round(slide * (toast_w + margin_right + 4)))
    x1 = WIDTH - margin_right + offset_x
    x0 = x1 - toast_w
    y0 = HEADER_HEIGHT + 6
    if x0 >= WIDTH:
        return
    draw.rounded_rectangle([x0, y0, x1, y0 + toast_h], radius=5, fill=bg, outline=INK_STRONG, width=1)
    bbox = draw.textbbox((0, 0), text, font=font)
    th = bbox[3] - bbox[1]
    tx = x0 + pad_x - bbox[0]
    ty = y0 + (toast_h - th) // 2 - bbox[1]
    draw.text((tx, ty), text, font=font, fill=fg)
    if icon == "check":
        draw_pixel_check(draw, int(x0 + pad_x + text_w + 4), y0 + 4, SECONDARY_HI if bg != SECONDARY else INK_STRONG, scale=1)
        # Double-weight crisp check for readability
        draw_pixel_check(draw, int(x0 + pad_x + text_w + 4), y0 + 3, SECONDARY_HI if bg != SECONDARY else INK_STRONG, scale=1)
    elif icon == "bolt":
        draw_pixel_bolt(draw, int(x0 + pad_x + text_w + 4), y0 + 3, core_col=WARNING, edge_col=(255, 140, 20))


def draw_framed_logo(view: Image.Image, logo: Image.Image, center_x: int, top_y: int, caption: str, frame_col: tuple, accent_col: tuple):
    """Mount a pixel-art project logo in a crisp framed wall plaque above the furniture."""
    draw = ImageDraw.Draw(view)
    pad = 4
    cap_h = 13
    w = logo.width + pad * 2
    h = logo.height + pad * 2 + cap_h
    x0 = int(center_x - w // 2)
    y0 = int(top_y)
    x1 = x0 + w
    y1 = y0 + h

    # Wall drop shadow
    draw.rectangle([x0 + 2, y0 + 2, x1 + 2, y1 + 2], fill=(0, 0, 0, 55))
    # Outer frame
    draw.rectangle([x0, y0, x1, y1], fill=frame_col, outline=INK_STRONG, width=2)
    # Mat background
    draw.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - cap_h - 1], fill=PAPER)
    # Tiny corner rivets / mount pins
    for rx, ry in ((x0 + 3, y0 + 3), (x1 - 5, y0 + 3)):
        draw.rectangle([rx, ry, rx + 1, ry + 1], fill=accent_col)
    # Logo sprite (exact integer coordinates, zero scaling blur)
    view.alpha_composite(logo, (x0 + pad, y0 + pad))
    # Bottom nameplate bar
    draw = ImageDraw.Draw(view)
    draw.rectangle([x0 + 2, y1 - cap_h, x1 - 2, y1 - 2], fill=INK_STRONG)
    hud._draw_centered_text(draw, x0 + 2, y1 - cap_h, w - 4, cap_h - 1, caption, FONT_MONT_WALL, PAPER)


def draw_zero_cloud_plaque(view: Image.Image, center_x: int, top_y: int):
    """Draw the custom ZERO CLOUD · LOCAL pixel wall sign for local-ai."""
    draw = ImageDraw.Draw(view)
    pw, ph = 166, 34
    x0 = int(center_x - pw // 2)
    y0 = int(top_y)
    x1, y1 = x0 + pw, y0 + ph

    draw.rectangle([x0 + 2, y0 + 2, x1 + 2, y1 + 2], fill=(0, 0, 0, 50))
    draw.rectangle([x0, y0, x1, y1], fill=PAPER, outline=INK_STRONG, width=2)
    draw.rectangle([x0 + 3, y0 + 3, x1 - 3, y1 - 3], outline=MUTED, width=1)
    # Corner screws
    for sx, sy in ((x0 + 5, y0 + 5), (x1 - 7, y0 + 5), (x0 + 5, y1 - 7), (x1 - 7, y1 - 7)):
        draw.rectangle([sx, sy, sx + 2, sy + 2], fill=INK)

    # Pixel crossed cloud icon (2px grid) at left side of plaque
    cloud_map = [
        "....KKKK....",
        "..KKWWWWKK..",
        ".KWWWWWWWWK.",
        "KWWWWWWWWWWK",
        "KSSSSSSSSSSK",
        ".KKKKKKKKKK.",
    ]
    cx0, cy0 = x0 + 10, y0 + 11
    for ry, row in enumerate(cloud_map):
        for rx, ch in enumerate(row):
            if ch == ".":
                continue
            col = INK if ch == "K" else ((232, 230, 222) if ch == "S" else (255, 255, 255))
            draw.rectangle([cx0 + rx * 2, cy0 + ry * 2, cx0 + rx * 2 + 1, cy0 + ry * 2 + 1], fill=col)
    # Crisp orange diagonal NO-CLOUD slash in 2px blocks
    for step in range(8):
        sx = cx0 + 2 + step * 2
        sy = cy0 - 1 + step * 2
        draw.rectangle([sx, sy, sx + 2, sy + 2], fill=ACCENT)

    # Crisp legible Montserrat Bold uppercase text
    hud._draw_centered_text(draw, x0 + 36, y0 + 4, pw - 42, ph - 8, "ZERO CLOUD · LOCAL", FONT_MONT_WALL, INK)


def draw_terminal_bubble(
    view: Image.Image,
    x: int,
    y: int,
    w: int,
    h: int,
    lines: list,
    border_col: tuple,
    now: float,
    tail_x: int = None,
    typed_chars: int = None,
):
    """Render a crisp dark pixel terminal speech bubble with optional typewriter typing."""
    draw = ImageDraw.Draw(view)
    draw.rectangle([x + 2, y + 2, x + w + 2, y + h + 2], fill=(0, 0, 0, 75))
    draw.rounded_rectangle([x, y, x + w, y + h], radius=4, fill=TERM_BG, outline=border_col, width=2)
    draw.rectangle([x + 2, y + 2, x + w - 2, y + 10], fill=TERM_BAR)
    draw.rectangle([x + 5, y + 5, x + 7, y + 7], fill=ACCENT)
    draw.rectangle([x + 10, y + 5, x + 12, y + 7], fill=WARNING)
    draw.rectangle([x + 15, y + 5, x + 17, y + 7], fill=SECONDARY)

    if tail_x is not None:
        tx = max(x + 12, min(x + w - 12, tail_x))
        draw.polygon([(tx - 4, y + h), (tx + 4, y + h), (tx, y + h + 6)], fill=border_col)
        draw.polygon([(tx - 2, y + h - 1), (tx + 2, y + h - 1), (tx, y + h + 3)], fill=TERM_BG)

    remaining = typed_chars
    cursor_pos = None
    for idx, (text, color) in enumerate(lines):
        ly = y + 14 + idx * 13
        if remaining is None:
            shown = text
        else:
            if remaining <= 0:
                shown = ""
            elif remaining >= len(text):
                shown = text
                remaining -= len(text)
            else:
                shown = text[:remaining]
                cursor_pos = (x + 7 + int(draw.textlength(shown, font=FONT_TERM_MONO)), ly + 1)
                remaining = 0
        if shown:
            draw.text((x + 7, ly), shown, font=FONT_TERM_MONO, fill=color)
        if remaining is None and idx == len(lines) - 1:
            cursor_pos = (x + 7 + int(draw.textlength(shown, font=FONT_TERM_MONO)) + 2, ly + 1)

    if cursor_pos and int(now * 4) % 2 == 0:
        cx, cy = cursor_pos
        if cx + 5 < x + w - 4:
            draw.rectangle([cx, cy, cx + 5, cy + 8], fill=SECONDARY_HI)


def draw_voice_waves(draw: ImageDraw.ImageDraw, cx: int, cy: int, now: float):
    """Draw expanding emerald/cyan pixel voice waves radiating from the QVAC phone."""
    for ring in range(4):
        phase = (now * 1.35 + ring / 4.0) % 1.0
        rad = int(10 + phase * 36)
        col = SECONDARY_HI if ring % 2 == 0 else CYAN
        if phase > 0.7:
            col = SECONDARY_DEEP
        # Left & right symmetric arcs plus top arc
        draw.arc([cx - rad, cy - rad, cx + rad, cy + rad], 210, 330, fill=col, width=2)
        draw.arc([cx - rad - 4, cy - rad // 2, cx + rad + 4, cy + rad // 2], 145, 215, fill=col, width=2)
        draw.arc([cx - rad - 4, cy - rad // 2, cx + rad + 4, cy + rad // 2], 325, 35, fill=col, width=2)


def draw_hologram_usdm_badge(view: Image.Image, center_x: int, center_y: int, age: float, fade_out: float = 1.0):
    """Materialize a glowing USDm + pixel checkmark hologram badge above the QVAC phone."""
    if age <= 0 or fade_out <= 0:
        return
    bw, bh = 74, 24
    badge = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(badge)
    bdraw.rounded_rectangle([1, 1, bw - 2, bh - 2], radius=5, fill=(14, 38, 44, 235), outline=CYAN, width=2)
    bdraw.text((8, 5), "USDm", font=FONT_PIXEL_HOLO, fill=SECONDARY_HI)
    draw_pixel_check(bdraw, 51, 7, SECONDARY_HI, scale=2)

    if age < materialize.HOLOGRAM_SECONDS:
        holo = materialize.hologram(badge, age)
    else:
        holo = badge
    if fade_out < 1.0:
        arr = np.array(holo)
        arr[..., 3] = (arr[..., 3].astype(np.float32) * max(0.0, min(1.0, fade_out))).astype(np.uint8)
        holo = Image.fromarray(arr, "RGBA")
    view.alpha_composite(holo, (int(center_x - bw // 2), int(center_y - bh // 2)))


def draw_data_bus(draw: ImageDraw.ImageDraw, x0: int, x1: int, y: int, now: float, active: bool = True):
    """Draw a crisp horizontal pixel data wire with animated green/cyan packets."""
    draw.rectangle([x0, y - 2, x1, y + 2], fill=INK_STRONG)
    draw.line([x0, y, x1, y], fill=SECONDARY_DEEP, width=2)
    if not active:
        return
    span = max(1, x1 - x0)
    for idx in range(5):
        # Seamless periodic motion
        t = (now * 0.9 + idx * 0.2) % 1.0
        px = int(x0 + t * span)
        col = CYAN if idx % 2 == 0 else SECONDARY_HI
        draw.rectangle([px - 3, y - 2, px + 3, y + 2], fill=col)
        draw.rectangle([px - 1, y - 1, px + 1, y + 1], fill=PAPER)


def draw_ollama_leds(draw: ImageDraw.ImageDraw, rack_cx: int, now: float, intensity: float = 1.0):
    """Animate blinking LED rows and activity bars directly on prop_ollama_rack.png."""
    left = rack_cx - 44
    top = GROUND_Y - 112
    # Top turquoise-green status bar pulse
    if int(now * 6) % 2 == 0:
        draw.rectangle([left + 38, top + 28, left + 50, top + 29], fill=CYAN)
    # 4 blade indicator LEDs & bar pulses
    blade_rows = [38, 52, 66, 80]
    palette = [SECONDARY_HI, CYAN, WARNING, ACCENT]
    for idx, ry in enumerate(blade_rows):
        phase = int(now * (4 + idx) + idx * 2) % 4
        led_col = palette[(idx + phase) % len(palette)] if phase != 3 else (40, 46, 54)
        draw.rectangle([left + 62, top + ry, left + 63, top + ry + 1], fill=led_col)
        if intensity > 0.5 and phase in (0, 1):
            bar_w = 2 + ((phase + idx) % 3) * 4
            draw.rectangle([left + 48, top + ry + 1, left + 48 + bar_w, top + ry + 2], fill=palette[idx])


def draw_rpi4_screen_fx(draw: ImageDraw.ImageDraw, stand_cx: int, now: float):
    """Animate subtle flickering green/cyan activity inside the Pi 4 3.5\" TFT screen."""
    # TFT is mounted at stand_x + 6, stand_y - 2
    stand_left = stand_cx - 34
    stand_top = GROUND_Y - 88
    tft_left = stand_left + 6
    tft_top = stand_top + 0  # offset inside stand is 0 because 52-54=-2 clipped to 0? Wait: 52-54=-2 clamped to 0!
    # Check _build_rpi4_stand_sprite: tft_y = max(0, 52 - 54) = 0!
    sx0, sy0 = tft_left + 10, tft_top + 18
    # Subtle animated activity dots & blinking cursor inside mini TFT screen
    tick = int(now * 6)
    for i in range(4):
        dx = sx0 + 4 + ((i * 7 + tick * 3) % 24)
        dy = sy0 + 4 + ((i * 3) % 8)
        col = SECONDARY_HI if (tick + i) % 2 == 0 else CYAN
        draw.rectangle([dx, dy, dx + 1, dy + 1], fill=col)
    # Top-right TFT status LEDs
    led_col = SECONDARY_HI if int(now * 5) % 2 == 0 else WARNING
    draw.rectangle([tft_left + 34, tft_top + 14, tft_left + 35, tft_top + 15], fill=led_col)


def draw_pixel_lightning_arc(draw: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, progress: float, now: float):
    """Draw a bright jagged pixel lightning bolt flashing from vault dial to terminal/desk."""
    if progress <= 0 or progress >= 1.0:
        return
    # Stepped pixel zigzag vertices
    steps = 7
    pts = []
    flicker = int(now * 24)
    for i in range(steps + 1):
        t = i / steps
        px = int(x0 + (x1 - x0) * t)
        py = int(y0 + (y1 - y0) * t - math.sin(t * math.pi) * 34)
        if 0 < i < steps:
            jitter = ((i * 19 + flicker * 7) % 13) - 6
            py += jitter
        pts.append((px, py))

    # Draw visible segments up to progress
    max_seg = max(1, int(math.ceil(progress * steps)))
    for i in range(min(steps, max_seg)):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        draw.line([ax, ay, bx, by], fill=ACCENT, width=5)
        draw.line([ax, ay, bx, by], fill=WARNING, width=3)
        draw.line([ax, ay, bx, by], fill=(255, 255, 255), width=1)
    # Spark flare at endpoints
    fx, fy = pts[min(steps, max_seg)]
    draw.rectangle([fx - 3, fy - 3, fx + 3, fy + 3], fill=WARNING)
    draw.rectangle([fx - 1, fy - 1, fx + 1, fy + 1], fill=(255, 255, 255))


def draw_cast_actor(
    view: Image.Image,
    draw: ImageDraw.ImageDraw,
    sprites_bank: cast.CastSprites,
    species: str,
    x: float,
    facing: int,
    moving: bool,
    phase: float,
    now: float,
    born_age: float = 99.0,
    fade_age: float = 0.0,
    custom_walk=None,
    custom_stand=None,
    tag_agent: str = None,
    tag_text_override: str = None,
    bob_px: int = 0,
):
    """Render a grounded cast creature at GROUND_Y+4 with optional hologram spawn/dissolve & agent tag."""
    if moving:
        frames = custom_walk[facing] if custom_walk else sprites_bank.walk[(species, facing)]
        sprite = frames[int(phase) % len(frames)]
    else:
        sprite = custom_stand[facing] if custom_stand else sprites_bank.stand[(species, facing)]

    if born_age < 0.9:
        # Crisp fast hologram reveal over 0.9s
        sprite = materialize.hologram(sprite, born_age * (materialize.HOLOGRAM_SECONDS / 0.9))
    elif fade_age > 0.0:
        # Reverse hologram scanline fade out over 0.65s
        rev = max(0.0, 1.0 - fade_age / 0.65)
        if rev <= 0.0:
            return
        sprite = materialize.hologram(sprite, rev * materialize.HOLOGRAM_SECONDS * 0.7)

    baseline = GROUND_Y + 4
    half = sprite.width * 0.4
    draw.ellipse([x - half, baseline - 4, x + half, baseline + 4], fill=world.THEME["shadow"])
    top = baseline - sprite.height + bob_px
    view.alpha_composite(sprite, (int(x - sprite.width / 2), int(top)))

    if tag_agent or tag_text_override:
        if born_age >= 0.55 and fade_age < 0.25:
            spec = agents.agent_spec(tag_agent or "claude")
            bg = spec["color"]
            tag_label = tag_text_override or spec["tag"]
            lum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]
            fg = INK_STRONG if lum >= 150 else PAPER
            bbox = draw.textbbox((0, 0), tag_label, font=FONT_MONT_PILL)
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            pw = tw + 10
            ph = max(12, th + 4)
            bottom = int(round(top - 3))
            top_p = bottom - ph
            left = int(round(x - pw / 2))
            draw.rounded_rectangle([left, top_p, left + pw, bottom], radius=4, fill=bg, outline=INK_STRONG)
            hud._draw_centered_text(draw, left, top_p, pw, ph, tag_label, FONT_MONT_PILL, fg)


def draw_edi(view: Image.Image, draw: ImageDraw.ImageDraw, x: float, facing: int, pose: str, phase: float, now: float, bubble=None):
    """Render Edi grounded at GROUND_Y+6 using real world.py sprites & bubbles."""
    side = "right" if facing > 0 else "left"
    bob = 0
    if pose == "walk":
        frames = world.SPRITES[f"walk_{side}"]
        sprite = frames[int(phase) % len(frames)]
    elif pose in ("type", "scratch", "cheer", "dance"):
        frames = world.SPRITES[f"{pose}_{side}"]
        fps = world.POSE_FRAMES_PER_SECOND[pose]
        sprite = frames[int(now * fps) % len(frames)]
        if pose == "scratch":
            bob = int(math.sin(now * 2.5) * 1)
    else:
        sprite = world.SPRITES[f"stand_{side}"]
        bob = int(math.sin(now * 2.5) * 1)

    left = int(x - sprite.width / 2)
    top = GROUND_Y + 6 - sprite.height + bob
    draw.ellipse([x - 22, GROUND_Y + 1, x + 22, GROUND_Y + 9], fill=world.THEME["shadow"])
    view.alpha_composite(sprite, (left, top))

    if bubble is not None:
        symbol, bg, fg = bubble
        lift = int(math.sin(now * 4.5) * 2)
        b_bottom = top - 10
        b_top = b_bottom - 28 + lift
        hx = int(x)
        draw.rounded_rectangle([hx - 13, b_top, hx + 13, b_top + 24], radius=6, fill=bg, outline=INK_STRONG)
        draw.polygon([(hx - 4, b_top + 24), (hx + 4, b_top + 24), (hx - 2, b_top + 30)], fill=bg)
        if symbol == "check":
            draw_pixel_check(draw, hx - 7, b_top + 7, fg, scale=2)
        else:
            sw = draw.textlength(symbol, font=FONT_DEJAVU_BUBBLE)
            draw.text((hx - sw / 2, b_top + 1), symbol, font=FONT_DEJAVU_BUBBLE, fill=fg)


def _lerp(a: float, b: float, t: float) -> float:
    t = max(0.0, min(1.0, t))
    return a + (b - a) * t


def _ease_in_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# Clip 1: habilis (Library · AI Agents & Workflows)
# ---------------------------------------------------------------------------
def render_habilis_frames() -> list[Image.Image]:
    room = make_room(
        "habilis",
        "library",
        depth=1,
        items=[
            rooms.RoomItem("capitoli-1..12", "file", "habilis_shelf"),
            rooms.RoomItem("claims.md", "file", "code"),
        ],
    )
    logo = _load_prop("logo_habilis_32.png")
    cast_sprites = world.CAST.sprites
    juice = world.MotionJuice()
    avatar_proxy = type("Av", (), {"street": ("habilis",), "indoors": True})()

    creatures = [
        ("bird", 30, 274.0, 294.0, 1, (110, 220, 245)),
        ("robot", 38, 304.0, 330.0, 1, (124, 92, 250)),
        ("alien", 46, 396.0, 418.0, -1, (44, 201, 126)),
        ("person", 54, 434.0, 454.0, -1, (245, 78, 0)),
    ]

    frames = []
    for f in range(TOTAL_FRAMES):
        now = f * DT
        juice.update(DT)

        # Edi trajectory: 0..18 walk 124->152, 18..35 type, 35..75 oversee/type, 75..125 cheer/dance, 125..147 walk back 152->124, 147..150 ready
        if f < 18:
            t = _ease_in_out(f / 18.0)
            edi_x = _lerp(124.0, 152.0, t)
            edi_facing = 1
            edi_pose = "walk"
            edi_phase = f * 0.45
            if f in (3, 9, 15):
                juice.emit_dust(edi_x, GROUND_Y + 6, 1)
        elif f < 75:
            edi_x = 152.0
            edi_facing = 1
            edi_pose = "type" if f < 42 or (52 <= f < 66) else "stand"
            edi_phase = 0.0
        elif f < 126:
            edi_x = 152.0
            edi_facing = 1
            edi_pose = "cheer" if f < 94 else "dance"
            edi_phase = 0.0
        elif f < 147:
            t = _ease_in_out((f - 126) / 21.0)
            edi_x = _lerp(152.0, 124.0, t)
            edi_facing = -1
            edi_pose = "walk"
            edi_phase = (f - 126) * 0.45
            if f in (130, 138, 144):
                juice.emit_dust(edi_x, GROUND_Y + 6, -1)
        else:
            edi_x = 124.0
            edi_facing = 1
            edi_pose = "stand"
            edi_phase = 0.0

        # Emit briefing sparks when each sub-agent spawns
        for sp, spawn_f, x0, _, _, col in creatures:
            if f == spawn_f:
                juice.emit_briefing_spark(edi_x, x0, GROUND_Y - 42, col)

        view = room.backdrop(0, now=now)
        draw_framed_logo(view, logo, center_x=278, top_y=40, caption="HABILIS", frame_col=(106, 72, 42), accent_col=ACCENT)

        target_name = "capitoli-1..12" if 16 <= f < 128 else None
        room.draw_foreground(view, 0, target_name, now, interaction=None, avatar_x=edi_x)

        draw = ImageDraw.Draw(view)
        # Cyan read scanline FX cleanly gliding across the shelf during frames 26..75 without covering the bobbing orange arrow
        if 26 <= f < 75:
            shelf_left, shelf_top = 214 - 44, GROUND_Y - 112
            scan_y = shelf_top + 6 + int(((now * 38) % 98))
            draw.line([shelf_left + 4, scan_y, shelf_left + 84, scan_y], fill=CYAN, width=2)
            draw.line([shelf_left + 4, scan_y + 2, shelf_left + 84, scan_y + 2], fill=SECONDARY_HI, width=1)
        # Render sub-agents during frames 30..136 (spawn via hologram, pace/bob, dematerialize smoothly)
        visible_agents = 1
        for idx, (sp, spawn_f, x0, x1, base_dir, _) in enumerate(creatures):
            if f < spawn_f or f >= 136:
                continue
            visible_agents += 1
            born_age = (f - spawn_f) * DT
            fade_age = max(0.0, (f - 122) * DT) if f >= 122 else 0.0
            if f < spawn_f + 16:
                cx = x0
                cfacing = base_dir
                cmoving = False
                cphase = 0.0
                cbob = 0
            elif f < 75:
                # Pace actively between x0 and x1
                cyc = ((f - (spawn_f + 16)) * DT * 0.9) % 2.0
                prog = cyc if cyc <= 1.0 else 2.0 - cyc
                cx = _lerp(x0, x1, prog)
                cfacing = 1 if cyc <= 1.0 else -1
                if x1 - x0 < 5:
                    cfacing = base_dir
                cmoving = True
                cphase = (f - spawn_f) * 0.55
                cbob = 0
            elif f < 122:
                # Celebrate gently in place with subtle hop
                cx = (x0 + x1) * 0.5
                cfacing = -1 if cx > edi_x else 1
                cmoving = False
                cphase = 0.0
                cbob = -int(abs(math.sin(now * 6.0 + idx * 1.1)) * 4)
            else:
                cx = (x0 + x1) * 0.5
                cfacing = -1 if cx > edi_x else 1
                cmoving = False
                cphase = 0.0
                cbob = 0

            draw_cast_actor(
                view,
                draw,
                cast_sprites,
                sp,
                cx,
                cfacing,
                cmoving,
                cphase,
                now,
                born_age=born_age,
                fade_age=fade_age,
                bob_px=cbob,
            )

        bubble = ("check", SECONDARY, INK_STRONG) if 75 <= f < 126 else None
        draw_edi(view, draw, edi_x, edi_facing, edi_pose, edi_phase, now, bubble=bubble)
        juice.draw(draw, 0, room, lambda p, wx, cl: wx - cl)

        if f >= 75:
            effects.draw_effects(draw, [("tests_ok", 75 * DT)], 245, GROUND_Y - 82, GROUND_Y + 6, now)

        if 75 <= f < 136:
            state = "done"
            activity = "5/5 agents"
        else:
            state = "working"
            activity = "orchestrates 5 agents"
        draw_hud_header(view, "claude", "habilis", activity, state, now)
        draw_hud_footer(view, avatar_proxy, "F1 · LIBRARY", active_count=visible_agents)
        frames.append(view.convert("RGB"))
    return frames


# ---------------------------------------------------------------------------
# Clip 2: metevo (Dev Lab · Web App & MVP)
# ---------------------------------------------------------------------------
def render_metevo_frames() -> list[Image.Image]:
    room = make_room(
        "metevo",
        "project",
        depth=2,
        items=[
            rooms.RoomItem("USDm · QVAC", "file", "qvac_phone"),
            rooms.RoomItem("utexo-lsp.go", "file", "code"),
        ],
    )
    logo = _load_prop("logo_metevo_32.png")
    cast_sprites = world.CAST.sprites
    juice = world.MotionJuice()
    avatar_proxy = type("Av", (), {"street": ("metevo",), "indoors": True})()

    frames = []
    for f in range(TOTAL_FRAMES):
        now = f * DT
        juice.update(DT)

        # Edi stays at x=148 beside phone (214): 0..45 type/listen, 45..100 watch/type, 100..135 cheer/dance, 135..150 ready
        edi_x = 148.0
        edi_facing = 1
        if f < 45:
            edi_pose = "type" if (f % 16) < 11 else "stand"
        elif f < 100:
            edi_pose = "stand" if f < 72 else "type"
        elif f < 135:
            edi_pose = "cheer" if f < 116 else "dance"
        else:
            edi_pose = "stand"

        if f == 45:
            juice.emit_briefing_spark(edi_x, 290.0, GROUND_Y - 42, (245, 78, 0))

        view = room.backdrop(0, now=now)
        draw_framed_logo(view, logo, center_x=282, top_y=48, caption="METEVO", frame_col=(84, 96, 114), accent_col=SECONDARY)

        # Focus switches from USDm · QVAC (0..45) -> utexo-lsp.go edit (45..100) -> USDm · QVAC (100..136)
        if f < 45:
            target_name = "USDm · QVAC"
            interaction = None
        elif f < 100:
            target_name = "utexo-lsp.go"
            interaction = "edit"
        elif f < 136:
            target_name = "USDm · QVAC"
            interaction = None
        else:
            target_name = "USDm · QVAC"
            interaction = None

        room.draw_foreground(view, 0, target_name, now, interaction=interaction, avatar_x=412)
        draw = ImageDraw.Draw(view)

        # Voice waves radiating from QVAC phone screen during frames 4..58
        if 4 <= f < 58:
            draw_voice_waves(draw, 214, GROUND_Y - 66, now)

        # Floating terminal bubble over Edi typing `$ qvac listen` / `> send 25 USDm` (frames 4..64)
        if 4 <= f < 64:
            typed = max(4, int((f - 4) * 1.7))
            draw_terminal_bubble(
                view,
                104,
                96,
                134,
                44,
                [("$ qvac listen", CYAN), ("> send 25 USDm", SECONDARY_HI)],
                border_col=SECONDARY,
                now=now,
                tail_x=152,
                typed_chars=typed,
            )

        # Sub-agent cast-person spawns at f=45, walks cleanly to x=416 beside utexo-lsp.go (346), fades 132..145
        active_count = 1
        if 45 <= f < 145:
            active_count = 2
            born_age = (f - 45) * DT
            fade_age = max(0.0, (f - 132) * DT) if f >= 132 else 0.0
            if f < 66:
                t = _ease_in_out((f - 45) / 21.0)
                px = _lerp(280.0, 416.0, t)
                pmoving = True
                pfacing = 1
                pphase = (f - 45) * 0.55
            elif f < 132:
                px = 416.0
                pmoving = False
                pfacing = -1
                pphase = 0.0
            else:
                px = 416.0
                pmoving = False
                pfacing = -1
                pphase = 0.0
            cbob = -int(abs(math.sin(now * 6.0)) * 3) if 100 <= f < 132 else 0
            draw_cast_actor(
                view,
                draw,
                cast_sprites,
                "person",
                px,
                pfacing,
                pmoving,
                pphase,
                now,
                born_age=born_age,
                fade_age=fade_age,
                bob_px=cbob,
            )

        # Glowing hologram badge `USDm ✓` materializing above phone (frames 60..136)
        if 60 <= f < 136:
            holo_age = (f - 60) * DT
            fade_out = 1.0 if f < 126 else max(0.0, 1.0 - (f - 126) / 10.0)
            draw_hologram_usdm_badge(view, 214, 126, holo_age, fade_out=fade_out)

        bubble = ("check", SECONDARY, INK_STRONG) if 100 <= f < 135 else None
        draw_edi(view, draw, edi_x, edi_facing, edi_pose, 0.0, now, bubble=bubble)
        juice.draw(draw, 0, room, lambda p, wx, cl: wx - cl)

        # Celebratory pixel sparks burst cleanly above plaques in open air (frames 96..134)
        if 96 <= f < 134:
            age_s = (f - 96) * DT
            effects.burst(draw, 166, 132, age_s, 36, 2)
            effects.burst(draw, 392, 134, age_s - 0.18, 38, 5)

        if 96 <= f < 118:
            state = "shipped"
            activity = "QVAC voice -> USDm"
        elif 118 <= f < 138:
            state = "done"
            activity = "25 USDm settled"
        else:
            state = "working"
            activity = "QVAC voice -> USDm"

        draw_hud_header(view, "claude", "metevo", activity, state, now)
        draw_hud_footer(view, avatar_proxy, "F2 · DEV LAB", active_count=active_count)
        draw_slide_toast(view, "RGB + LN OK", SECONDARY_DEEP, PAPER, now, start=96 * DT, duration=2.2)
        frames.append(view.convert("RGB"))
    return frames


# ---------------------------------------------------------------------------
# Clip 3: local-ai (Dev Lab · Local AI & Hardware Setup)
# ---------------------------------------------------------------------------
def _build_local_robot_sprites(cast_sprites: cast.CastSprites):
    """Recolor cast-robot accents to cyan/teal (#14b8a6, hue=172) for the LOC agent."""
    walk_r = [agents.recolor_sprite_accent(fr, 172) for fr in cast_sprites.walk[("robot", 1)]]
    stand_r = agents.recolor_sprite_accent(cast_sprites.stand[("robot", 1)], 172)
    return {
        "walk": {1: walk_r, -1: [ImageOps.mirror(fr) for fr in walk_r]},
        "stand": {1: stand_r, -1: ImageOps.mirror(stand_r)},
    }


def render_local_ai_frames() -> list[Image.Image]:
    # Custom positioned hardware rigs: Ryzen 7 (x=200), Pi 4 TFT (x=292), Ollama Rack (x=386)
    items_specs = [
        ("Ryzen 7 · 42GB", "ryzen_rig", 200),
        ('Pi 4 · 3.5"', "rpi4_tft", 292),
        ("ollama · gemma4-26b", "ollama_rack", 386),
    ]
    room = make_room(
        "local-ai",
        "project",
        depth=2,
        items=[],
        hide_bg_rack=True,
    )
    cast_sprites = world.CAST.sprites
    loc_robot = _build_local_robot_sprites(cast_sprites)
    juice = world.MotionJuice()
    avatar_proxy = type("Av", (), {"street": ("local-ai",), "indoors": True})()

    frames = []
    for f in range(TOTAL_FRAMES):
        now = f * DT
        juice.update(DT)

        edi_x = 128.0
        edi_facing = 1
        if f < 55:
            edi_pose = "type"
        elif f < 110:
            edi_pose = "type" if (f % 20) < 12 else "stand"
        elif f < 140:
            edi_pose = "cheer" if f < 126 else "dance"
        else:
            edi_pose = "stand"

        if f == 42:
            juice.emit_briefing_spark(edi_x, 340.0, GROUND_Y - 42, (20, 184, 166))

        view = room.backdrop(0, now=now)
        # Draw exit door via Room and ZERO CLOUD · LOCAL plaque on wall
        draw = ImageDraw.Draw(view)
        room._draw_exit(view, draw, 54)
        draw_zero_cloud_plaque(view, center_x=312, top_y=54)

        # Draw data bus behind/connecting the hardware rigs (Ryzen 7 -> Pi 4 -> Ollama)
        draw = ImageDraw.Draw(view)
        draw_data_bus(draw, 224, 370, GROUND_Y - 24, now, active=(f < 145))

        # Focus shifts: Ryzen 7 (0..55) -> ollama rack (55..110) -> none/settled (110..150)
        if f < 55:
            focused_name = "Ryzen 7 · 42GB"
        elif f < 110:
            focused_name = "ollama · gemma4-26b"
        else:
            focused_name = None

        for name, cat, cx in items_specs:
            item = rooms.RoomItem(name, "file", cat)
            room._draw_object(view, draw, item, cx, highlighted=(name == focused_name), now=now)

        # Animate OLED/LED telemetry on Ollama rack & Pi 4 TFT screen
        draw_ollama_leds(draw, 386, now, intensity=1.0 if 45 <= f < 140 else 0.6)
        draw_rpi4_screen_fx(draw, 292, now)

        # Floating terminal bubble over Edi typing `$ ollama run gemma4` / `> 0 cloud · local`
        if 4 <= f < 66:
            typed = max(4, int((f - 4) * 1.6))
            draw_terminal_bubble(
                view,
                74,
                96,
                148,
                44,
                [("$ ollama run gemma4", CYAN), ("> 0 cloud · local", SECONDARY_HI)],
                border_col=SECONDARY,
                now=now,
                tail_x=130,
                typed_chars=typed,
            )

        # Local-agent robot (`LOC` tag) spawns at f=42, patrols between Ollama rack (438) & Pi 4 (326), fades 134..146
        active_count = 1
        if 42 <= f < 146:
            active_count = 2
            born_age = (f - 42) * DT
            fade_age = max(0.0, (f - 134) * DT) if f >= 134 else 0.0
            if f < 60:
                rx, rfacing, rmoving, rphase = 436.0, -1, False, 0.0
            elif f < 86:
                t = _ease_in_out((f - 60) / 26.0)
                rx = _lerp(436.0, 326.0, t)
                rfacing, rmoving = -1, True
                rphase = (f - 60) * 0.55
            elif f < 94:
                rx, rfacing, rmoving, rphase = 326.0, -1, False, 0.0
            elif f < 114:
                t = _ease_in_out((f - 94) / 20.0)
                rx = _lerp(326.0, 436.0, t)
                rfacing, rmoving = 1, True
                rphase = (f - 94) * 0.55
            else:
                rx, rfacing, rmoving, rphase = 436.0, -1, False, 0.0

            cbob = -int(abs(math.sin(now * 6.0)) * 3) if 114 <= f < 134 else 0
            draw_cast_actor(
                view,
                draw,
                cast_sprites,
                "robot",
                rx,
                rfacing,
                rmoving,
                rphase,
                now,
                born_age=born_age,
                fade_age=fade_age,
                custom_walk=loc_robot["walk"],
                custom_stand=loc_robot["stand"],
                tag_agent="local",
                tag_text_override="LOC",
                bob_px=cbob,
            )

        bubble = ("check", SECONDARY, INK_STRONG) if 106 <= f < 140 else None
        draw_edi(view, draw, edi_x, edi_facing, edi_pose, 0.0, now, bubble=bubble)
        juice.draw(draw, 0, room, lambda p, wx, cl: wx - cl)

        if 106 <= f < 140:
            age_s = (f - 106) * DT
            effects.burst(draw, 198, 128, age_s, 34, 3)
            effects.burst(draw, 392, 128, age_s - 0.16, 36, 7)

        state = "done" if 106 <= f < 142 else "working"
        draw_hud_header(view, "local", "local-ai", "ollama run qwen4", state, now)
        draw_hud_footer(view, avatar_proxy, "F2 · DEV LAB", active_count=active_count)
        draw_slide_toast(view, "100% LOCAL", SECONDARY_DEEP, PAPER, now, start=106 * DT, duration=1.75, icon="check")
        frames.append(view.convert("RGB"))
    return frames


# ---------------------------------------------------------------------------
# Clip 4: bitcode (Vault · Bitcoin / Lightning Tools)
# ---------------------------------------------------------------------------
def render_bitcode_frames() -> list[Image.Image]:
    room = make_room(
        "bitcode",
        "vault",
        depth=1,
        items=[
            rooms.RoomItem("~/.bitcode", "file", "bitcode_vault"),
            rooms.RoomItem("lightning-rgb.ts", "file", "code"),
        ],
    )
    logo = _load_prop("logo_bitcode_32.png")
    cast_sprites = world.CAST.sprites
    avatar_proxy = type("Av", (), {"street": ("bitcode",), "indoors": True})()

    frames = []
    for f in range(TOTAL_FRAMES):
        now = f * DT

        edi_x = 148.0
        edi_facing = 1
        if f < 82:
            edi_pose = "scratch"
        elif f < 135:
            edi_pose = "cheer" if f < 114 else "dance"
        else:
            edi_pose = "stand"

        view = room.backdrop(0, now=now)
        draw_framed_logo(view, logo, center_x=260, top_y=64, caption="BITCODE", frame_col=(64, 70, 84), accent_col=ACCENT)

        # Target & interaction FX
        if f < 82:
            target_name = "~/.bitcode"
            interaction = "wait"
        elif f < 134:
            target_name = "lightning-rgb.ts"
            interaction = "edit"
        else:
            target_name = "~/.bitcode"
            interaction = None

        room.draw_foreground(view, 0, target_name, now, interaction=interaction, avatar_x=414)
        draw = ImageDraw.Draw(view)

        # Standard orange cast-robot with orange BTC tag working at lightning-rgb.ts (x=414, facing left)
        robot_bob = -int(abs(math.sin(now * 6.0)) * 3) if 95 <= f < 134 else 0
        draw_cast_actor(
            view,
            draw,
            cast_sprites,
            "robot",
            414.0,
            -1,
            False,
            0.0,
            now,
            tag_agent="claude",
            tag_text_override="BTC",
            bob_px=robot_bob,
        )

        # Floating dark terminal prompt above Edi (frames 50..96)
        if 50 <= f < 96:
            # Type `> pay 12,000 sats` / `> cap 50k [y/n]: ` then `y` at frame 78
            if f < 78:
                typed = max(4, min(33, int((f - 50) * 1.4)))
            else:
                typed = 99
            draw_terminal_bubble(
                view,
                76,
                92,
                148,
                44,
                [("> pay 12,000 sats", WARNING), ("> cap 50k [y/n]: y", SECONDARY_HI if f >= 78 else PAPER)],
                border_col=SECONDARY if f >= 82 else WARNING,
                now=now,
                tail_x=148,
                typed_chars=typed,
            )

        # Bubble: yellow `!` (0..82), flips to green `✓` (82..135)
        if f < 82:
            bubble = ("!", WARNING, INK_STRONG)
        elif f < 135:
            bubble = ("check", SECONDARY, INK_STRONG)
        else:
            bubble = None

        draw_edi(view, draw, edi_x, edi_facing, edi_pose, 0.0, now, bubble=bubble)

        # Pixel lightning bolt shooting from vault dial (210, 246) -> lightning-rgb.ts (346, 224)
        if 95 <= f < 118:
            prog = (f - 95) / 14.0
            draw_pixel_lightning_arc(draw, 210, 246, 346, 224, min(0.99, prog), now)

        # Orange + green pixel sparks/fireworks burst cleanly above plaques (frames 96..138)
        if 96 <= f < 138:
            age_s = (f - 96) * DT
            effects.burst(draw, 174, 132, age_s, 36, 1)
            effects.burst(draw, 396, 134, age_s - 0.14, 38, 4)

        if f < 82:
            state = "waiting"
            activity = "cap check: 50k sats"
        elif f < 95:
            state = "working"
            activity = "signing 12k sats"
        elif f < 138:
            state = "done"
            activity = "12k / 50k sats OK"
        else:
            state = "waiting"
            activity = "cap check: 50k sats"

        draw_hud_header(view, "claude", "bitcode", activity, state, now)
        draw_hud_footer(view, avatar_proxy, "F1 · VAULT", active_count=2)
        draw_slide_toast(view, "CAP OK · SENT", ACCENT, PAPER, now, start=95 * DT, duration=2.15, icon="bolt")
        frames.append(view.convert("RGB"))
    return frames


# ---------------------------------------------------------------------------
# Encoding & QC Contact Sheet
# ---------------------------------------------------------------------------
def _encode_ffmpeg(frames: list[Image.Image], out_path: Path, codec_args: list[str]):
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{WIDTH}x{HEIGHT}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-sws_flags",
        "neighbor",
        "-vf",
        f"scale={WIDTH}:{HEIGHT}:flags=neighbor",
        *codec_args,
        "-an",
        str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None
    for frame in frames:
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg failed ({ret}) for {out_path}")


def encode_clip_outputs(slug: str, frames: list[Image.Image], poster_idx: int) -> dict:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    mp4_path = OUT_DIR / f"{slug}.mp4"
    webm_path = OUT_DIR / f"{slug}.webm"
    poster_path = OUT_DIR / f"{slug}-poster.png"

    # Poster PNG
    frames[poster_idx].save(poster_path, optimize=True)

    # MP4 (H.264, yuv420p, faststart, sharp nearest-neighbor)
    for crf in (21, 23, 25, 27):
        _encode_ffmpeg(
            frames,
            mp4_path,
            ["-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart"],
        )
        if mp4_path.stat().st_size <= MAX_VIDEO_BYTES:
            break

    # WebM (VP9, crisp, <= 350 KB)
    for crf in (28, 31, 34, 37):
        _encode_ffmpeg(
            frames,
            webm_path,
            ["-c:v", "libvpx-vp9", "-crf", str(crf), "-b:v", "0", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p"],
        )
        if webm_path.stat().st_size <= MAX_VIDEO_BYTES:
            break

    return {
        "slug": slug,
        "mp4_kb": mp4_path.stat().st_size / 1024.0,
        "webm_kb": webm_path.stat().st_size / 1024.0,
        "poster_kb": poster_path.stat().st_size / 1024.0,
        "mp4_path": mp4_path,
        "webm_path": webm_path,
        "poster_path": poster_path,
    }


def extract_mp4_frame(mp4_path: Path, frame_idx: int) -> Image.Image:
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-i",
        str(mp4_path),
        "-vf",
        f"select=eq(n\\,{frame_idx})",
        "-vframes",
        "1",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ]
    raw = subprocess.check_output(cmd)
    return Image.frombytes("RGB", (WIDTH, HEIGHT), raw)


def build_qc_sheet(slugs: list[str], out_sheet: Path, sample_frames=(10, 55, 100, 130)):
    pad = 8
    label_h = 18
    cols = len(sample_frames)
    rows = len(slugs)
    sheet_w = cols * WIDTH + (cols + 1) * pad
    sheet_h = rows * (HEIGHT + label_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), PAPER)
    draw = ImageDraw.Draw(sheet)

    for r_idx, slug in enumerate(slugs):
        mp4_path = OUT_DIR / f"{slug}.mp4"
        for c_idx, f_idx in enumerate(sample_frames):
            x = pad + c_idx * (WIDTH + pad)
            y = pad + r_idx * (HEIGHT + label_h + pad)
            draw.text((x, y), f"{slug}.mp4 · f{f_idx}", font=FONT_MONT_PILL, fill=INK_STRONG)
            im = extract_mp4_frame(mp4_path, f_idx)
            sheet.paste(im, (x, y + label_h))
            draw.rectangle([x - 1, y + label_h - 1, x + WIDTH, y + label_h + HEIGHT], outline=INK_STRONG, width=1)

    out_sheet.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_sheet, optimize=True)


CLIP_SPECS = {
    "habilis": (render_habilis_frames, 92),
    "metevo": (render_metevo_frames, 106),
    "local-ai": (render_local_ai_frames, 114),
    "bitcode": (render_bitcode_frames, 103),
}


def main():
    parser = argparse.ArgumentParser(description="Build 4 seamless agent_world skill clips for edi.md.")
    parser.add_argument("--only", nargs="*", choices=list(CLIP_SPECS.keys()), help="Render subset of clips")
    parser.add_argument("--qc-sheet", type=Path, default=None, help="Optional 4x4 QC contact sheet path")
    args = parser.parse_args()

    register_custom_furniture()
    selected = args.only or list(CLIP_SPECS.keys())

    results = []
    for slug in selected:
        renderer, poster_idx = CLIP_SPECS[slug]
        print(f"Rendering {slug} ({TOTAL_FRAMES} frames @ {FPS}fps)...")
        frames = renderer()
        assert len(frames) == TOTAL_FRAMES
        info = encode_clip_outputs(slug, frames, poster_idx)
        results.append(info)
        print(
            f"  -> {slug}: mp4={info['mp4_kb']:.1f} KB, "
            f"webm={info['webm_kb']:.1f} KB, poster={info['poster_kb']:.1f} KB"
        )

    if args.qc_sheet:
        build_qc_sheet(selected, args.qc_sheet)
        print(f"QC sheet saved: {args.qc_sheet}")


if __name__ == "__main__":
    main()
