#!/usr/bin/env python3
"""Build crisp 16-bit pixel-art props & logo rasterizations for agent_world & edi.md.

Rules:
- Palette strictly aligned with edi.md/styles.css & raspy/pi/rooms.py.
- Zero antialiasing, hard alpha (0 or 255), crisp 1px #14130e outer outlines.
- Designed at native 1x pixel grid, scaled 2x strictly via Image.NEAREST.
"""

import os
import re
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = "/home/edi/Scrivania/FAKTOTUM_project/edi.md"
LOGOS_DIR = os.path.join(REPO_ROOT, "assets", "logos")
OUT_DIR = os.path.join(REPO_ROOT, "scripts", "pixel_props")
CONTACT_SHEET_PATH = (
    "/home/edi/.gemini/antigravity-cli/brain/08909569-9289-4a36-82c5-74913c04b7ae"
    "/scratch/wave1a_pixel_assets_sheet.png"
)

# Strict edi.md / agent_world RGBA palette
T = (0, 0, 0, 0)
INK_STRONG = (20, 19, 14, 255)      # #14130e
INK = (38, 37, 30, 255)             # #26251e
CHARCOAL = (58, 56, 47, 255)        # #3a382f
METAL = (84, 80, 68, 255)           # #545044
MUTED = (90, 88, 82, 255)           # #5a5852
LIGHT_GRAY = (216, 214, 206, 255)   # #d8d6ce
PAPER = (247, 247, 244, 255)        # #f7f7f4
CLOUD = (255, 255, 255, 255)        # #ffffff

ACCENT = (245, 78, 0, 255)          # #f54e00
ACCENT_DEEP = (184, 54, 0, 255)     # #b83600
ACCENT_HI = (255, 115, 51, 255)     # #ff7333

SECONDARY = (44, 201, 126, 255)     # #2cc97e
SECONDARY_DEEP = (31, 138, 101, 255)# #1f8a65
SECONDARY_HI = (128, 237, 183, 255) # #80edb7

WARNING = (255, 200, 0, 255)        # #ffc800
CYAN = (110, 220, 245, 255)         # #6edcf5

# Warm library wood tones from raspy/pi/rooms.py FurnitureMaker._doc
WOOD_HI = (148, 104, 64, 255)
WOOD_MID = (122, 84, 50, 255)
WOOD_DARK = (88, 58, 34, 255)
WOOD_SHADOW = (78, 52, 28, 255)


def hex_to_rgba(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


def rasterize_pixel_svg(svg_path):
    """Exact integer-grid rasterizer for crispEdges SVGs made of M x y h w v h ... / <rect>."""
    with open(svg_path, "r", encoding="utf-8") as f:
        text = f.read()

    vb = re.search(r'viewBox="0 0 (\d+) (\d+)"', text)
    if not vb:
        raise ValueError(f"Missing integer viewBox in {svg_path}")
    w, h = int(vb.group(1)), int(vb.group(2))
    img = Image.new("RGBA", (w, h), T)
    px = img.load()

    for m in re.finditer(r'<path[^>]*fill="(#[0-9a-fA-F]{6})"[^>]*d="([^"]+)"', text):
        col = hex_to_rgba(m.group(1))
        d = m.group(2)
        for seg in re.finditer(r'M(\d+) (\d+)h(\d+)v(\d+)h-\d+z', d):
            x0, y0, rw, rh = map(int, seg.groups())
            for yy in range(y0, y0 + rh):
                for xx in range(x0, x0 + rw):
                    if 0 <= xx < w and 0 <= yy < h:
                        px[xx, yy] = col

    for m in re.finditer(
        r'<rect[^>]*x="(\d+)"[^>]*y="(\d+)"[^>]*width="(\d+)"[^>]*height="(\d+)"[^>]*fill="(#[0-9a-fA-F]{6})"',
        text,
    ):
        x0, y0, rw, rh = map(int, m.groups()[:4])
        col = hex_to_rgba(m.group(5))
        for yy in range(y0, y0 + rh):
            for xx in range(x0, x0 + rw):
                if 0 <= xx < w and 0 <= yy < h:
                    px[xx, yy] = col

    return img


def px_rect(img, x0, y0, x1, y1, color):
    """Inclusive integer pixel rectangle with zero antialiasing."""
    w, h = img.size
    px = img.load()
    for y in range(max(0, y0), min(h, y1 + 1)):
        for x in range(max(0, x0), min(w, x1 + 1)):
            px[x, y] = color


def px_dot(img, x, y, color):
    w, h = img.size
    if 0 <= x < w and 0 <= y < h:
        img.load()[x, y] = color


def px_hline(img, x0, x1, y, color):
    px_rect(img, x0, y, x1, y, color)


def px_vline(img, x, y0, y1, color):
    px_rect(img, x, y0, x, y1, color)


def outline_alpha(img, outline_color=INK_STRONG):
    """Apply a crisp 1px 4-connected outline around all opaque pixels."""
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] != 0:
                continue
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] == 255:
                    dst[x, y] = outline_color
                    break
    return out


def verify_hard_alpha(img, name):
    """Ensure zero antialiasing / semi-transparent pixels."""
    alpha_hist = img.getchannel("A").histogram()
    bad = [a for a in range(1, 255) if alpha_hist[a] > 0]
    assert not bad, f"{name}: found semi-transparent alpha values {bad}"


def scale_nearest(img, factor=2):
    return img.resize((img.width * factor, img.height * factor), Image.NEAREST)


# ---------------------------------------------------------------------------
# Prop 1: prop_ryzen_rig.png (1x: 46x56 -> 2x: 92x112)
# AMD Ryzen 7 8845HS mini-workstation + dual-bar telemetry monitor + desk + mug
# ---------------------------------------------------------------------------
def build_prop_ryzen_rig():
    im = Image.new("RGBA", (46, 56), T)

    # Desk legs & crossbeam (grounded cleanly at y=54, outline reaches y=55!)
    px_rect(im, 4, 38, 6, 54, CHARCOAL)
    px_vline(im, 4, 38, 54, METAL)
    px_vline(im, 6, 38, 54, INK)

    px_rect(im, 39, 38, 41, 54, CHARCOAL)
    px_vline(im, 39, 38, 54, METAL)
    px_vline(im, 41, 38, 54, INK)

    # Under-desk modesty bar + subtle cable
    px_rect(im, 7, 39, 38, 41, INK)
    px_hline(im, 7, 38, 39, CHARCOAL)
    # Power strip / under-desk LED indicator
    px_rect(im, 10, 40, 11, 40, SECONDARY)

    # Desk tabletop surface
    px_rect(im, 2, 34, 43, 37, CHARCOAL)
    px_hline(im, 2, 43, 34, METAL)
    px_hline(im, 2, 43, 37, INK)

    # Compact dark aluminum Ryzen 7 8845HS mini-workstation on left of desk
    px_rect(im, 3, 21, 13, 33, CHARCOAL)
    px_hline(im, 3, 13, 21, LIGHT_GRAY)   # brushed aluminum top sheen
    px_hline(im, 3, 13, 22, METAL)
    px_vline(im, 3, 22, 33, METAL)
    px_vline(im, 13, 22, 33, INK)
    px_hline(im, 3, 13, 33, INK)
    # Recessed dark front fascia + ventilation grille slots
    px_rect(im, 5, 24, 11, 31, INK)
    for vy in (25, 27, 29):
        px_hline(im, 6, 10, vy, INK_STRONG)
    # Signature Ryzen orange power LED + accent stripe + cyan USB-C indicator
    px_rect(im, 5, 31, 9, 31, ACCENT)
    px_dot(im, 5, 31, ACCENT_HI)
    px_dot(im, 11, 31, CYAN)
    # Subtle Ryzen badge dot on top front
    px_rect(im, 5, 22, 7, 22, ACCENT)

    # Monitor stand & base
    px_rect(im, 26, 29, 29, 32, CHARCOAL)
    px_vline(im, 26, 29, 32, METAL)
    px_rect(im, 22, 32, 33, 33, METAL)
    px_hline(im, 22, 33, 33, INK)

    # Wide monitor housing & bezel
    px_rect(im, 15, 7, 41, 28, INK)
    px_hline(im, 15, 41, 7, METAL)        # top metallic bezel sheen
    px_vline(im, 15, 7, 28, CHARCOAL)
    px_hline(im, 15, 41, 28, CHARCOAL)
    px_dot(im, 39, 27, SECONDARY)         # monitor power LED

    # Deep OLED screen (x=17..39, y=9..26)
    px_rect(im, 17, 9, 39, 26, INK_STRONG)

    # Screen header bar: RYZEN 7 · 42GB micro-HUD
    px_hline(im, 17, 39, 9, INK)
    px_hline(im, 17, 39, 10, INK)
    px_rect(im, 18, 9, 19, 10, ACCENT)    # Ryzen orange icon
    px_hline(im, 21, 25, 10, PAPER)       # "RYZEN 7" micro-text
    px_dot(im, 27, 10, MUTED)
    px_hline(im, 29, 34, 10, CYAN)        # "42GB" micro-text
    px_rect(im, 37, 9, 38, 10, SECONDARY) # live status badge

    # Upper telemetry bar chart: 8-core Ryzen CPU activity in emerald & hi-green
    core_heights = (4, 6, 5, 7, 6, 4, 5, 3)
    for i, ch in enumerate(core_heights):
        bx = 18 + i * 2 + (i // 4)
        for dy in range(ch):
            yy = 18 - dy
            col = ACCENT_HI if dy == 6 else (SECONDARY_HI if dy >= 4 else SECONDARY)
            px_dot(im, bx, yy, col)
            px_dot(im, bx + 1, yy, col if dy < 5 else SECONDARY_HI)
    # Separator rule
    px_hline(im, 18, 38, 20, CHARCOAL)

    # Lower dual telemetry bar: 42GB RAM allocation in neon cyan + white highlights
    px_rect(im, 18, 22, 38, 24, INK)
    # 75% filled RAM segments (cyan + specular)
    for sx in range(19, 33, 2):
        px_rect(im, sx, 22, sx, 24, CYAN)
        px_dot(im, sx, 22, CLOUD)
    # Remaining headroom slots
    for sx in range(33, 38, 2):
        px_rect(im, sx, 22, sx, 24, CHARCOAL)
    # Tiny orange memory peak marker
    px_rect(im, 31, 22, 31, 24, ACCENT)

    # Low-profile mechanical keyboard on desk
    px_rect(im, 16, 34, 34, 36, INK)
    px_hline(im, 17, 33, 34, LIGHT_GRAY)
    px_hline(im, 17, 33, 35, PAPER)
    px_dot(im, 17, 34, ACCENT)            # orange ESC keycap!
    px_dot(im, 33, 35, SECONDARY)         # green Enter keycap!
    for kx in range(19, 33, 2):
        px_dot(im, kx, 34, MUTED)         # crisp keycap gaps

    # Pixel coffee mug on right side of desk
    px_rect(im, 37, 29, 41, 33, ACCENT)
    px_vline(im, 37, 29, 33, ACCENT_HI)
    px_vline(im, 41, 29, 33, ACCENT_DEEP)
    px_hline(im, 37, 41, 29, PAPER)       # ceramic rim
    px_rect(im, 42, 30, 42, 32, ACCENT_DEEP)  # mug handle

    im = outline_alpha(im, INK_STRONG)
    # Add delicate un-outlined steam pixels after outlining so they read as light steam
    px_dot(im, 38, 27, LIGHT_GRAY)
    px_dot(im, 40, 26, PAPER)
    verify_hard_alpha(im, "prop_ryzen_rig")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Prop 2: prop_rpi4_tft.png (1x: 28x28 -> 2x: 56x56)
# Miniature Raspberry Pi 4 board/enclosure + glowing 3.5" SPI agent_world TFT
# showing tiny pixel Edi & green room!
# ---------------------------------------------------------------------------
def build_prop_rpi4_tft():
    im = Image.new("RGBA", (28, 28), T)

    # Raspberry Pi 4 green PCB base + rubber feet (grounded y=25..26)
    px_rect(im, 4, 24, 6, 25, INK)
    px_rect(im, 21, 24, 23, 25, INK)
    px_rect(im, 3, 18, 24, 23, SECONDARY_DEEP)
    px_hline(im, 3, 24, 18, SECONDARY)
    px_hline(im, 3, 24, 23, INK)

    # Metallic USB-A & Ethernet port blocks on right edge of Pi 4
    px_rect(im, 21, 14, 25, 22, LIGHT_GRAY)
    px_hline(im, 21, 25, 14, CLOUD)
    px_vline(im, 25, 14, 22, MUTED)
    px_rect(im, 22, 16, 24, 17, INK)      # upper USB port opening
    px_rect(im, 22, 19, 24, 21, CHARCOAL) # Ethernet port opening
    px_dot(im, 22, 20, WARNING)           # Ethernet link LED

    # Gold GPIO pin header row peeking behind display
    for gx in range(5, 19, 2):
        px_dot(im, gx, 4, WARNING)
    # Front Pi status LEDs (red/orange PWR + bright green ACT)
    px_dot(im, 5, 21, ACCENT)
    px_dot(im, 7, 21, SECONDARY_HI)
    # Tiny micro-HDMI / USB-C notch details on front edge
    px_rect(im, 11, 21, 13, 22, CHARCOAL)
    px_rect(im, 16, 21, 18, 22, CHARCOAL)

    # 3.5" SPI TFT enclosure bezel mounted atop the Pi 4
    px_rect(im, 2, 5, 22, 20, INK)
    px_hline(im, 2, 22, 5, METAL)
    px_vline(im, 2, 5, 20, CHARCOAL)
    px_hline(im, 2, 22, 20, CHARCOAL)

    # Glowing 3.5" SPI agent_world screen (x=4..20, y=7..18)
    # 1) Top HUD bar (y=7..8)
    px_rect(im, 4, 7, 20, 8, INK_STRONG)
    px_hline(im, 5, 9, 7, SECONDARY_HI)   # room title micro-bar
    px_dot(im, 17, 7, CYAN)               # weather icon dot
    px_dot(im, 19, 7, WARNING)            # status dot

    # 2) Green studio room wall (y=9..15)
    px_rect(im, 4, 9, 20, 15, SECONDARY_DEEP)
    px_rect(im, 4, 9, 20, 12, SECONDARY)
    # Wainscot trim line
    px_hline(im, 4, 20, 13, SECONDARY_HI)
    # Tiny glowing window on right side of room
    px_rect(im, 15, 10, 19, 13, CYAN)
    px_dot(im, 16, 10, CLOUD)
    px_vline(im, 17, 10, 13, INK)

    # 3) Warm room floor (y=16..18)
    px_rect(im, 4, 16, 20, 18, METAL)
    px_hline(im, 4, 20, 16, LIGHT_GRAY)

    # 4) Tiny recognizable pixel Edi standing in the room (x=7..12, y=10..17)!
    px_rect(im, 7, 10, 9, 11, INK_STRONG) # dark hoodie hood
    px_dot(im, 8, 11, PAPER)              # face highlight
    px_rect(im, 7, 12, 9, 15, INK)        # dark hoodie body + pants
    px_dot(im, 8, 13, ACCENT)             # iconic orange hoodie drawstring!
    px_dot(im, 7, 16, ACCENT)             # left orange sneaker!
    px_dot(im, 9, 16, ACCENT_HI)          # right orange sneaker!
    # Edi's glowing laptop held to the right
    px_rect(im, 10, 12, 12, 13, INK_STRONG)
    px_dot(im, 11, 12, SECONDARY_HI)      # glowing emerald laptop screen!

    im = outline_alpha(im, INK_STRONG)
    verify_hard_alpha(im, "prop_rpi4_tft")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Prop 3: prop_ollama_rack.png (1x: 44x56 -> 2x: 88x112)
# Local LLM server tower/rack with glowing emerald/cyan/orange LED bars
# and crisp pixel llama local-AI badge on top!
# ---------------------------------------------------------------------------
def build_prop_ollama_rack():
    im = Image.new("RGBA", (44, 56), T)

    # Server rack rubber feet (grounded y=54, outline y=55)
    px_rect(im, 10, 52, 14, 54, INK)
    px_rect(im, 29, 52, 33, 54, INK)

    # Main server rack tower chassis (x=8..35, y=15..52)
    px_rect(im, 8, 15, 35, 52, INK)
    px_hline(im, 8, 35, 15, METAL)        # top steel bezel
    px_vline(im, 8, 15, 52, CHARCOAL)     # left bevel
    px_vline(im, 9, 16, 51, METAL)        # vertical rack rail highlight
    px_vline(im, 34, 16, 51, CHARCOAL)    # right rack rail

    # 5 stacked rackmount LLM compute blades (x=11..32)
    # Blade 1 (y=17..22): Inference OLED telemetry strip
    px_rect(im, 11, 17, 32, 22, CHARCOAL)
    px_rect(im, 12, 18, 27, 21, INK_STRONG)
    # Live token-stream cyan/green sparkline inside OLED
    for i, hy in enumerate((20, 19, 20, 18, 19, 20, 18, 19, 20, 19, 18, 20, 19)):
        col = CYAN if i % 3 != 0 else SECONDARY_HI
        px_dot(im, 13 + i, hy, col)
    px_rect(im, 29, 18, 31, 19, SECONDARY)
    px_dot(im, 29, 18, SECONDARY_HI)
    px_dot(im, 30, 21, CYAN)

    # Blade 2 (y=24..29): GPU Compute Unit A (emerald activity bars)
    px_rect(im, 11, 24, 32, 29, CHARCOAL)
    px_hline(im, 11, 32, 24, METAL)
    px_rect(im, 12, 25, 22, 28, INK_STRONG)
    for vx in range(13, 22, 2):
        px_vline(im, vx, 26, 27, INK)
    # Glowing emerald LED bar graph
    px_rect(im, 24, 26, 25, 27, SECONDARY_DEEP)
    px_rect(im, 26, 26, 27, 27, SECONDARY)
    px_rect(im, 28, 26, 29, 27, SECONDARY_HI)
    px_dot(im, 31, 26, CYAN)

    # Blade 3 (y=31..36): GPU Compute Unit B (cyan + amber activity bars)
    px_rect(im, 11, 31, 32, 36, CHARCOAL)
    px_hline(im, 11, 32, 31, METAL)
    px_rect(im, 12, 32, 22, 35, INK_STRONG)
    for vx in range(13, 22, 2):
        px_vline(im, vx, 33, 34, INK)
    px_rect(im, 24, 33, 25, 34, CYAN)
    px_rect(im, 26, 33, 27, 34, CYAN)
    px_dot(im, 26, 33, CLOUD)
    px_rect(im, 28, 33, 29, 34, WARNING)
    px_dot(im, 31, 33, SECONDARY)

    # Blade 4 (y=38..43): Local Weights / NVMe Unit (orange activity bars)
    px_rect(im, 11, 38, 32, 43, CHARCOAL)
    px_hline(im, 11, 32, 38, METAL)
    px_rect(im, 12, 39, 22, 42, INK_STRONG)
    for vx in range(13, 22, 2):
        px_vline(im, vx, 40, 41, INK)
    px_rect(im, 24, 40, 25, 41, ACCENT_DEEP)
    px_rect(im, 26, 40, 27, 41, ACCENT)
    px_rect(im, 28, 40, 29, 41, ACCENT_HI)
    px_dot(im, 31, 40, WARNING)

    # Blade 5 (y=45..50): Cooling intake grille + rack handles + twin power LEDs
    px_rect(im, 11, 45, 32, 50, CHARCOAL)
    px_hline(im, 11, 32, 45, METAL)
    for gy in (46, 48):
        px_hline(im, 13, 27, gy, INK_STRONG)
    px_rect(im, 29, 46, 31, 47, SECONDARY_HI)
    px_rect(im, 29, 49, 31, 49, ACCENT)

    # Illuminated Local-AI plinth on top of rack (x=13..30, y=13..14)
    px_rect(im, 13, 13, 30, 14, CHARCOAL)
    px_hline(im, 14, 29, 14, SECONDARY)
    px_hline(im, 18, 25, 14, CYAN)

    # Cute unmistakable Pixel Llama badge standing on top plinth (x=16..27, y=2..12)!
    # Ears (tall iconic twin llama ears!)
    px_vline(im, 18, 2, 4, PAPER)
    px_dot(im, 18, 2, CLOUD)
    px_vline(im, 20, 2, 4, LIGHT_GRAY)
    # Head & snout facing left
    px_rect(im, 16, 4, 20, 6, PAPER)
    px_dot(im, 16, 5, CLOUD)              # cute nose highlight
    px_dot(im, 18, 5, INK_STRONG)         # crisp dark eye!
    px_dot(im, 16, 6, LIGHT_GRAY)         # chin shade
    # Long llama neck
    px_rect(im, 18, 7, 20, 10, PAPER)
    px_vline(im, 20, 7, 10, LIGHT_GRAY)
    # Fluffy body + little upturned tail on right
    px_rect(im, 19, 8, 26, 10, PAPER)
    px_hline(im, 20, 25, 8, CLOUD)
    px_hline(im, 19, 26, 10, LIGHT_GRAY)
    px_dot(im, 27, 8, PAPER)              # fluffy tail!
    # 4 stubby llama legs standing on plinth
    px_vline(im, 19, 11, 12, PAPER)
    px_vline(im, 21, 11, 12, LIGHT_GRAY)
    px_vline(im, 24, 11, 12, PAPER)
    px_vline(im, 26, 11, 12, LIGHT_GRAY)

    im = outline_alpha(im, INK_STRONG)
    verify_hard_alpha(im, "prop_ollama_rack")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Prop 4: prop_qvac_phone.png (1x: 44x56 -> 2x: 88x112)
# Desk stand holding a crisp pixel smartphone showing USDm + green audio
# waveform bars (METEVO on-device QVAC voice wallet).
# ---------------------------------------------------------------------------
def build_prop_qvac_phone():
    im = Image.new("RGBA", (44, 56), T)

    # Studio desk / display plinth (grounded y=54, outline y=55)
    px_rect(im, 6, 42, 37, 45, CHARCOAL)
    px_hline(im, 6, 37, 42, METAL)
    px_hline(im, 6, 37, 45, INK)
    px_rect(im, 8, 46, 11, 54, CHARCOAL)
    px_vline(im, 8, 46, 54, METAL)
    px_rect(im, 32, 46, 35, 54, CHARCOAL)
    px_vline(im, 35, 46, 54, INK)
    px_rect(im, 12, 47, 31, 49, INK)

    # Angled metallic phone dock/cradle + charging status glow
    px_rect(im, 14, 39, 29, 42, METAL)
    px_hline(im, 14, 29, 39, LIGHT_GRAY)
    px_rect(im, 16, 41, 27, 41, SECONDARY)
    px_hline(im, 19, 24, 41, SECONDARY_HI)

    # Smartphone body (x=11..32, y=4..39)
    px_rect(im, 11, 4, 32, 39, INK)
    px_hline(im, 12, 31, 4, METAL)
    px_vline(im, 11, 5, 38, CHARCOAL)
    px_vline(im, 32, 5, 38, INK)
    # Hardware side buttons on right edge
    px_rect(im, 33, 12, 33, 15, METAL)
    px_rect(im, 33, 18, 33, 20, CHARCOAL)

    # OLED Smartphone Screen (x=13..30, y=6..37)
    px_rect(im, 13, 6, 30, 37, INK_STRONG)
    # Top dynamic island / speaker + status icons
    px_rect(im, 19, 6, 24, 7, CHARCOAL)
    px_dot(im, 14, 7, SECONDARY_HI)       # signal dot
    px_hline(im, 28, 29, 7, PAPER)        # battery bar

    # USDm Wallet Card (x=14..29, y=9..17)
    px_rect(im, 14, 9, 29, 17, INK)
    px_hline(im, 14, 29, 9, CHARCOAL)
    # Golden USDm coin badge (x=15..19, y=11..15)
    px_rect(im, 16, 11, 18, 15, WARNING)
    px_rect(im, 15, 12, 19, 14, WARNING)
    px_dot(im, 16, 11, CLOUD)             # coin specular glint
    px_vline(im, 17, 12, 14, ACCENT)      # '$' vertical bar inside coin
    # Crisp pixel "USDm" / balance readout lines
    px_hline(im, 21, 27, 11, PAPER)       # top balance line
    px_dot(im, 28, 11, SECONDARY_HI)
    px_hline(im, 21, 25, 13, LIGHT_GRAY)  # sub-line
    px_hline(im, 21, 28, 15, SECONDARY)   # positive green ticker line

    # On-device QVAC green audio waveform visualizer (x=14..29, y=19..29)
    # 7 crisp vertical symmetric audio bars centered at y=24!
    wave_half_heights = (1, 3, 2, 5, 4, 2, 1)
    for i, hh in enumerate(wave_half_heights):
        bx = 15 + i * 2
        for dy in range(-hh, hh + 1):
            yy = 24 + dy
            if abs(dy) == 0:
                col = CLOUD if hh >= 4 else SECONDARY_HI
            elif abs(dy) <= 2:
                col = SECONDARY_HI if i % 2 == 1 else CYAN
            else:
                col = SECONDARY
            px_dot(im, bx, yy, col)
            if hh >= 4 and abs(dy) <= 1:
                px_dot(im, bx + 1, yy, SECONDARY)

    # Bottom glowing orange voice-mic action button (x=18..25, y=31..36)
    px_rect(im, 19, 31, 24, 36, ACCENT)
    px_rect(im, 18, 32, 25, 35, ACCENT)
    px_hline(im, 19, 24, 31, ACCENT_HI)
    px_hline(im, 19, 24, 36, ACCENT_DEEP)
    # Tiny crisp white microphone glyph inside orange button
    px_rect(im, 21, 32, 22, 34, CLOUD)
    px_hline(im, 20, 23, 35, PAPER)

    im = outline_alpha(im, INK_STRONG)
    verify_hard_alpha(im, "prop_qvac_phone")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Prop 5: prop_habilis_shelf.png (1x: 44x56 -> 2x: 88x112)
# Wooden library bookcase packed with 12 colorful chapters + a prominent
# glowing orange-and-paper master tome (HABILIS) on the reading lectern!
# ---------------------------------------------------------------------------
def build_prop_habilis_shelf():
    im = Image.new("RGBA", (44, 56), T)

    # Bookcase outer wooden cabinet (x=5..38, y=3..54)
    px_rect(im, 5, 3, 38, 54, WOOD_MID)
    px_vline(im, 5, 4, 54, WOOD_HI)
    px_vline(im, 38, 4, 54, WOOD_SHADOW)
    # Ornate top cornice
    px_rect(im, 3, 2, 40, 4, WOOD_HI)
    px_hline(im, 3, 40, 4, WOOD_SHADOW)
    # Plinth base
    px_rect(im, 4, 52, 39, 54, WOOD_DARK)
    px_hline(im, 4, 39, 52, WOOD_HI)

    # Two upper shelves with 12 distinct colorful chapter books (6 per shelf!)
    shelf1_books = [
        (4, 11, ACCENT, ACCENT_HI),
        (4, 10, SECONDARY, SECONDARY_HI),
        (5, 12, CYAN, CLOUD),
        (4, 10, WARNING, PAPER),
        (4, 11, PAPER, CLOUD),
        (5, 11, ACCENT_DEEP, ACCENT),
    ]
    shelf2_books = [
        (4, 11, SECONDARY_DEEP, SECONDARY),
        (5, 12, ACCENT_HI, WARNING),
        (4, 10, LIGHT_GRAY, PAPER),
        (4, 11, SECONDARY_HI, CLOUD),
        (5, 10, MUTED, LIGHT_GRAY),
        (4, 12, WARNING, ACCENT_HI),
    ]

    for shelf_y, books in ((6, shelf1_books), (20, shelf2_books)):
        # Dark shelf cavity
        px_rect(im, 7, shelf_y, 36, shelf_y + 12, WOOD_SHADOW)
        cx = 7
        for bw, bh, col, hi in books:
            if cx + bw > 36:
                bw = 36 - cx
            top_y = shelf_y + 13 - bh
            px_rect(im, cx, top_y, cx + bw - 1, shelf_y + 12, col)
            px_hline(im, cx, cx + bw - 1, top_y, hi)           # top page highlight
            px_hline(im, cx + 1, cx + bw - 2, top_y + 3, INK)  # spine band detail
            px_vline(im, cx + bw - 1, top_y, shelf_y + 12, INK)# crisp spine separator
            cx += bw + 1
        # Wooden shelf divider plank
        px_rect(im, 6, shelf_y + 13, 37, shelf_y + 14, WOOD_HI)
        px_hline(im, 6, 37, shelf_y + 14, WOOD_DARK)

    # Lower recessed shelf background
    px_rect(im, 7, 35, 36, 51, WOOD_DARK)

    # Reading lectern pedestal jutting cleanly in front (x=9..34, y=38..54)
    px_rect(im, 18, 45, 25, 53, WOOD_MID)
    px_vline(im, 18, 45, 53, WOOD_HI)
    px_vline(im, 25, 45, 53, WOOD_SHADOW)
    px_rect(im, 13, 52, 30, 54, WOOD_HI)
    px_hline(im, 13, 30, 54, WOOD_SHADOW)
    # Slanted wooden lectern desk surface
    px_rect(im, 9, 41, 34, 46, WOOD_MID)
    px_hline(im, 9, 34, 41, WOOD_HI)
    px_hline(im, 9, 34, 46, WOOD_SHADOW)

    # Prominent glowing orange-and-paper HABILIS master tome open on lectern!
    # Orange hardcover binding (x=10..33, y=34..44)
    px_rect(im, 10, 34, 33, 44, ACCENT)
    px_hline(im, 10, 33, 34, ACCENT_HI)
    px_hline(im, 10, 33, 44, ACCENT_DEEP)
    px_vline(im, 21, 34, 44, ACCENT_DEEP)
    px_vline(im, 22, 34, 44, ACCENT_DEEP)

    # Crisp glowing open pages left & right (paper + bright cloud highlights)
    px_rect(im, 12, 35, 20, 42, PAPER)
    px_hline(im, 12, 20, 35, CLOUD)
    px_rect(im, 23, 35, 31, 42, PAPER)
    px_hline(im, 23, 31, 35, CLOUD)
    # Book spine crease
    px_vline(im, 21, 35, 43, LIGHT_GRAY)
    px_vline(im, 22, 35, 43, MUTED)
    # Tiny crisp pixel typography lines + orange Habilis motif on open pages!
    px_hline(im, 13, 19, 37, INK)
    px_hline(im, 13, 18, 39, MUTED)
    px_hline(im, 13, 19, 41, MUTED)
    # Right page mini orange diagram (brain/threads motif!)
    px_rect(im, 25, 37, 29, 37, ACCENT)
    px_dot(im, 26, 38, ACCENT_HI)
    px_dot(im, 28, 38, ACCENT_HI)
    px_rect(im, 25, 39, 29, 41, LIGHT_GRAY)
    px_dot(im, 27, 40, ACCENT)

    # Golden bookmark ribbon draping off center spine
    px_rect(im, 21, 43, 22, 48, WARNING)
    px_dot(im, 21, 49, ACCENT_HI)

    im = outline_alpha(im, INK_STRONG)
    # Subtle luminous sparkle pixels above the master tome (added post-outline)
    px_dot(im, 15, 32, ACCENT_HI)
    px_dot(im, 22, 31, WARNING)
    px_dot(im, 28, 32, ACCENT_HI)
    verify_hard_alpha(im, "prop_habilis_shelf")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Prop 6: prop_bitcode_vault.png (1x: 44x56 -> 2x: 88x112)
# Heavy dark steel Bitcoin/Lightning vault safe with golden/orange pixel
# lightning lock dial and glowing green status LED (~/.bitcode).
# ---------------------------------------------------------------------------
def build_prop_bitcode_vault():
    im = Image.new("RGBA", (44, 56), T)

    # Heavy armored steel feet (grounded y=54, outline y=55)
    px_rect(im, 7, 51, 13, 54, INK)
    px_vline(im, 7, 51, 54, CHARCOAL)
    px_rect(im, 30, 51, 36, 54, INK)
    px_vline(im, 30, 51, 54, CHARCOAL)

    # Heavy dark steel vault body (x=5..38, y=9..51)
    px_rect(im, 5, 9, 38, 51, INK)
    px_hline(im, 5, 38, 9, METAL)         # top steel bevel
    px_hline(im, 6, 37, 10, CHARCOAL)
    px_vline(im, 5, 9, 51, CHARCOAL)      # left edge bevel
    px_hline(im, 5, 38, 51, INK_STRONG)

    # Heavy external hinges on left edge
    px_rect(im, 4, 15, 6, 20, METAL)
    px_hline(im, 4, 6, 15, LIGHT_GRAY)
    px_rect(im, 4, 38, 6, 43, METAL)
    px_hline(im, 4, 6, 38, LIGHT_GRAY)

    # Armored recessed vault door panel (x=8..35, y=12..48)
    px_rect(im, 8, 12, 35, 48, CHARCOAL)
    px_hline(im, 8, 35, 12, METAL)
    px_vline(im, 8, 12, 48, METAL)
    px_hline(im, 8, 35, 48, INK_STRONG)
    px_vline(im, 35, 12, 48, INK_STRONG)

    # Corner steel rivets
    for rx, ry in ((9, 13), (34, 13), (9, 47), (34, 47)):
        px_dot(im, rx, ry, LIGHT_GRAY)

    # Top recessed status strip (~/.bitcode terminal + glowing emerald LED)
    px_rect(im, 11, 14, 32, 18, INK_STRONG)
    px_hline(im, 11, 32, 14, INK)
    # Micro "~/.bitcode" cyan/green prompt pixels
    px_hline(im, 13, 14, 16, ACCENT_HI)   # "~" orange
    px_dot(im, 16, 16, CYAN)              # "/"
    px_hline(im, 18, 25, 16, SECONDARY)   # ".bitcode" green line
    px_dot(im, 21, 16, SECONDARY_HI)
    # Glowing emerald vault-locked/armed status LED
    px_rect(im, 29, 15, 31, 17, SECONDARY)
    px_dot(im, 29, 15, CLOUD)
    px_dot(im, 30, 16, SECONDARY_HI)

    # Heavy circular/octagonal steel lock dial (centered at x=20, y=33, radius ~9)
    cx, cy = 20, 33
    for y in range(23, 44):
        for x in range(10, 31):
            d2 = (x - cx) ** 2 + (y - cy) ** 2
            if d2 <= 95:
                if d2 >= 72:
                    px_dot(im, x, y, INK_STRONG)
                elif d2 >= 50:
                    col = LIGHT_GRAY if (x + y < cx + cy - 3) else (MUTED if (x + y > cx + cy + 4) else METAL)
                    px_dot(im, x, y, col)
                elif d2 >= 40:
                    px_dot(im, x, y, INK)
                else:
                    px_dot(im, x, y, INK_STRONG)

    # Cardinal steel dial grips/lugs
    for lx, ly in ((20, 24), (20, 42), (11, 33), (29, 33)):
        px_rect(im, lx - 1, ly - 1, lx + 1, ly + 1, LIGHT_GRAY)
        px_dot(im, lx, ly, ACCENT)

    # Blazing golden-orange pixel Lightning Bolt inside dial center!
    bolt_pixels = [
        # Top-right strike down to mid-left
        (21, 27, CLOUD), (22, 27, WARNING),
        (20, 28, CLOUD), (21, 28, WARNING), (22, 28, ACCENT),
        (19, 29, WARNING), (20, 29, WARNING), (21, 29, ACCENT),
        (18, 30, WARNING), (19, 30, WARNING), (20, 30, ACCENT),
        (17, 31, WARNING), (18, 31, WARNING), (19, 31, WARNING), (20, 31, WARNING),
        # Center lightning crossbar!
        (17, 32, ACCENT), (18, 32, WARNING), (19, 32, CLOUD), (20, 32, WARNING), (21, 32, WARNING), (22, 32, WARNING), (23, 32, ACCENT),
        (19, 33, ACCENT), (20, 33, WARNING), (21, 33, WARNING), (22, 33, ACCENT),
        # Lower strike down to bottom-left
        (20, 34, WARNING), (21, 34, WARNING), (22, 34, ACCENT),
        (19, 35, WARNING), (20, 35, WARNING), (21, 35, ACCENT),
        (18, 36, WARNING), (19, 36, WARNING), (20, 36, ACCENT),
        (18, 37, WARNING), (19, 37, ACCENT),
        (18, 38, ACCENT),
    ]
    for bx, by, col in bolt_pixels:
        px_dot(im, bx, by, col)

    # Right-side heavy locking handle & deadbolt indicator
    px_rect(im, 32, 27, 34, 39, METAL)
    px_vline(im, 32, 27, 39, LIGHT_GRAY)
    px_vline(im, 34, 27, 39, INK)
    px_rect(im, 32, 32, 34, 34, ACCENT)
    px_dot(im, 32, 32, ACCENT_HI)

    # Bottom armored steel trim plate
    px_rect(im, 11, 44, 32, 46, INK)
    px_hline(im, 13, 30, 45, CHARCOAL)

    im = outline_alpha(im, INK_STRONG)
    verify_hard_alpha(im, "prop_bitcode_vault")
    return scale_nearest(im, 2)


# ---------------------------------------------------------------------------
# Contact Sheet Generator (Task 3)
# ---------------------------------------------------------------------------
def load_font(size=12, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try:
        return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)
    except OSError:
        return ImageFont.load_default()


def build_contact_sheet(logo_imgs, prop_imgs):
    os.makedirs(os.path.dirname(CONTACT_SHEET_PATH), exist_ok=True)

    font_title = load_font(16, True)
    font_sub = load_font(11, True)
    font_meta = load_font(10, False)

    # Layout:
    # Header banner
    # Section 1: 6 Pixel-Art Logos @ 4x on BOTH #f7f7f4 paper & #26251e dark tiles
    # Section 2: 6 Custom Pixel Props @ 2x native output (side by side on neutral/dark split tiles)
    pad = 20
    cols = 6
    tile_w = 166
    logo_tile_h = 178
    prop_tile_h = 172

    total_w = pad + cols * (tile_w + pad)
    header_h = 56
    sec1_y = header_h + 20
    sec2_y = sec1_y + 24 + logo_tile_h * 2 + 16 + 26
    total_h = sec2_y + 24 + prop_tile_h + pad + 12

    sheet = Image.new("RGB", (total_w, total_h), (230, 229, 224))
    draw = ImageDraw.Draw(sheet)

    # Header bar
    draw.rectangle([0, 0, total_w, header_h], fill=(38, 37, 30))
    draw.rectangle([0, header_h - 3, total_w, header_h], fill=(245, 78, 0))
    draw.text((pad, 10), "WAVE 1A — PIXEL-ART LOGOS & AGENT_WORLD PROPS CONTACT SHEET", font=font_title, fill=(247, 247, 244))
    draw.text((pad, 32), "Strict edi.md / agent_world palette · Zero antialiasing · Hard alpha (0/255) · Nearest-neighbor scaling", font=font_meta, fill=(128, 237, 183))

    # Section 1: Logos @ 4x on Light (#f7f7f4) and Dark (#26251e)
    draw.text((pad, sec1_y), "1. PROJECT LOGOS (rendered @ 4x from crispEdges SVG on #f7f7f4 paper & #26251e dark)", font=font_sub, fill=(20, 19, 14))
    logo_order = ["habilis", "metevo", "onlysats", "promptos", "zero-to-bitcoin", "bitcode"]
    for i, name in enumerate(logo_order):
        native = logo_imgs[name]
        up4 = scale_nearest(native, 4)
        x0 = pad + i * (tile_w + pad)

        for row_i, (bg, fg, tag) in enumerate((
            ((247, 247, 244), (38, 37, 30), "LIGHT #f7f7f4"),
            ((38, 37, 30), (247, 247, 244), "DARK #26251e"),
        )):
            y0 = sec1_y + 22 + row_i * (logo_tile_h + 12)
            draw.rectangle([x0, y0, x0 + tile_w - 1, y0 + logo_tile_h - 1], fill=bg, outline=(20, 19, 14), width=2)
            ox = x0 + (tile_w - up4.width) // 2
            oy = y0 + 18 + (logo_tile_h - 36 - up4.height) // 2
            sheet.paste(up4, (ox, oy), up4)
            if row_i == 0:
                draw.text((x0 + 8, y0 + 5), f"{name}.svg", font=font_sub, fill=fg)
                draw.text((x0 + 8, y0 + logo_tile_h - 16), f"{native.width}x{native.height} -> 4x ({up4.width}x{up4.height})", font=font_meta, fill=(90, 88, 82))
            else:
                draw.text((x0 + 8, y0 + logo_tile_h - 16), tag, font=font_meta, fill=(216, 214, 206))

    # Section 2: Custom Props (native 2x PNG assets side by side)
    draw.text((pad, sec2_y), "2. CUSTOM AGENT_WORLD PROPS (native 2x PNG output, grounded on studio floor baseline)", font=font_sub, fill=(20, 19, 14))
    prop_order = [
        "prop_ryzen_rig",
        "prop_rpi4_tft",
        "prop_ollama_rack",
        "prop_qvac_phone",
        "prop_habilis_shelf",
        "prop_bitcode_vault",
    ]
    for i, name in enumerate(prop_order):
        spr = prop_imgs[name]
        x0 = pad + i * (tile_w + pad)
        y0 = sec2_y + 22
        # Split room backdrop (light wall upper, subtle floor lower) to preview in-room contrast!
        draw.rectangle([x0, y0, x0 + tile_w - 1, y0 + prop_tile_h - 1], fill=(238, 234, 224), outline=(20, 19, 14), width=2)
        floor_y = y0 + prop_tile_h - 24
        draw.rectangle([x0 + 2, floor_y, x0 + tile_w - 3, y0 + prop_tile_h - 3], fill=(196, 160, 118))
        draw.line([x0 + 2, floor_y, x0 + tile_w - 3, floor_y], fill=(144, 126, 104), width=2)

        ox = x0 + (tile_w - spr.width) // 2
        oy = floor_y - spr.height
        sheet.paste(spr, (ox, oy), spr)

        draw.text((x0 + 8, y0 + 5), f"{name}.png", font=font_sub, fill=(20, 19, 14))
        draw.text((x0 + 8, floor_y + 6), f"2x: {spr.width}x{spr.height} px", font=font_meta, fill=(20, 19, 14))

    sheet.save(CONTACT_SHEET_PATH)
    print(f"Saved contact sheet -> {CONTACT_SHEET_PATH} ({sheet.width}x{sheet.height})")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)

    # 1. Rasterize all 6 SVGs for contact sheet & save 3 wall-banner/HUD PNGs
    all_logo_names = ["habilis", "metevo", "onlysats", "promptos", "zero-to-bitcoin", "bitcode"]
    logo_imgs = {}
    for name in all_logo_names:
        svg_path = os.path.join(LOGOS_DIR, f"{name}.svg")
        img = rasterize_pixel_svg(svg_path)
        verify_hard_alpha(img, f"{name}.svg")
        logo_imgs[name] = img

    banner_exports = [
        ("habilis", "logo_habilis_32.png", 2),   # 32x32 -> 64x64
        ("metevo", "logo_metevo_32.png", 2),     # 32x24 -> 64x48
        ("bitcode", "logo_bitcode_32.png", 4),   # 16x16 -> 64x64 (matches 32x32 @ 2x)
    ]
    for src_name, filename, factor in banner_exports:
        out_img = scale_nearest(logo_imgs[src_name], factor)
        verify_hard_alpha(out_img, filename)
        out_path = os.path.join(OUT_DIR, filename)
        out_img.save(out_path)
        print(f"Saved {out_path} ({out_img.width}x{out_img.height})")

    # 2. Build & save all 6 custom pixel props
    builders = {
        "prop_ryzen_rig": build_prop_ryzen_rig,
        "prop_rpi4_tft": build_prop_rpi4_tft,
        "prop_ollama_rack": build_prop_ollama_rack,
        "prop_qvac_phone": build_prop_qvac_phone,
        "prop_habilis_shelf": build_prop_habilis_shelf,
        "prop_bitcode_vault": build_prop_bitcode_vault,
    }
    prop_imgs = {}
    for name, fn in builders.items():
        spr = fn()
        prop_imgs[name] = spr
        out_path = os.path.join(OUT_DIR, f"{name}.png")
        spr.save(out_path)
        print(f"Saved {out_path} ({spr.width}x{spr.height})")

    # 3. Build visual verification contact sheet
    build_contact_sheet(logo_imgs, prop_imgs)


if __name__ == "__main__":
    main()
