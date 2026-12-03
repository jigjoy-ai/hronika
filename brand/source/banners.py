"""Social / SEO banners for hronika.

Usage: python3 banners.py <brand-dir> <Geist-Regular.ttf> <Geist-Mono.ttf>
Needs: fonttools, cairosvg. Text is converted to outlines, so the SVGs need no fonts.
"""

import re
import sys

import cairosvg
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

BRAND, SANS, MONO = sys.argv[1], sys.argv[2], sys.argv[3]

BG = "#0B0B0D"
WHITE = "#FFFFFF"
MUTED = "#9A9AA3"
ACCENT = "#FF5A1F"
TAGLINE = "Version control for AI agents"
URL = "hronika.io"

# ---- wordmark (white letters + orange checkpoint) ----
src = open(f"{BRAND}/svg/hronika-horizontal-color-dark.svg").read()
WM_W, WM_H = map(float, re.search(r'viewBox="0\.00 0\.00 ([\d.]+) ([\d.]+)"', src).groups())
paths = re.findall(r'<path fill="(#[0-9A-Fa-f]{6})"[^>]*d="([^"]+)"', src)
letters = next(d for c, d in paths if c.upper() == WHITE)
dot_d = next(d for c, d in paths if c.upper() == ACCENT)
nums = [float(n) for n in re.findall(r"-?\d+\.?\d*", dot_d)]
xs, ys = nums[0::2], nums[1::2]
DOT_CX, DOT_CY = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
DOT_R = (max(xs) - min(xs)) / 2


def text_path(font_file, text, size, tracking=0.0):
    """Outline `text` with its baseline at y=0, starting at x=0. Returns (svg_d, width)."""
    font = TTFont(font_file)
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font["head"].unitsPerEm
    s = size / upm
    pen = SVGPathPen(gs)
    x = 0.0
    for ch in text:
        name = cmap[ord(ch)]
        tp = TransformPen(pen, (s, 0, 0, -s, x, 0))
        gs[name].draw(tp)
        x += gs[name].width * s + tracking
    return pen.getCommands(), x - tracking


def banner(W, H, wm_w, tag_size, gap, show_url=True, timeline=True, grid=48, url_size=None):
    k = wm_w / WM_W
    wm_h = WM_H * k
    tag_d, tag_w = text_path(SANS, TAGLINE, tag_size, tracking=-0.01 * tag_size)
    cap = tag_size * 0.72
    block = wm_h + gap + cap
    wx = (W - wm_w) / 2
    wy = (H - block) / 2
    ty = wy + wm_h + gap + cap  # baseline
    tx = (W - tag_w) / 2
    dcx, dcy, dr = wx + DOT_CX * k, wy + DOT_CY * k, DOT_R * k

    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">', "<defs>"]
    out.append(
        f'<radialGradient id="fade" cx="{dcx / W:.3f}" cy="{dcy / H:.3f}" r="0.75">'
        '<stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
        '<mask id="m"><rect width="100%" height="100%" fill="url(#fade)"/></mask>'
        f'<radialGradient id="glow" cx="{dcx / W:.3f}" cy="{dcy / H:.3f}" r="{0.9 * max(H / W, 0.25):.3f}">'
        f'<stop offset="0" stop-color="{ACCENT}" stop-opacity="0.16"/><stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/></radialGradient>'
        f'<linearGradient id="line" x1="0" x2="{dcx:.1f}" y1="0" y2="0" gradientUnits="userSpaceOnUse">'
        '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.35"/></linearGradient>'
    )
    out.append("</defs>")
    out.append(f'<rect width="{W}" height="{H}" fill="{BG}"/>')
    # grid, faded towards the edges
    g = []
    off_x, off_y = dcx % grid, dcy % grid
    x = off_x
    while x < W:
        g.append(f"M{x:.1f} 0V{H}")
        x += grid
    y = off_y
    while y < H:
        g.append(f"M0 {y:.1f}H{W}")
        y += grid
    out.append(f'<path d="{"".join(g)}" stroke="#fff" stroke-opacity="0.06" stroke-width="1" fill="none" mask="url(#m)"/>')
    out.append(f'<rect width="{W}" height="{H}" fill="url(#glow)"/>')

    # timeline: the past runs in from the left edge and ends at the checkpoint
    if timeline:
        lw = max(1.5, dr * 0.16)
        out.append(f'<rect x="0" y="{dcy - lw / 2:.2f}" width="{dcx - dr * 1.6:.2f}" height="{lw:.2f}" fill="url(#line)"/>')
        step = dr * 5.2
        for i in range(1, 6):
            cx = dcx - i * step
            if cx < dr:
                break
            op = max(0.08, 0.55 - i * 0.1)
            out.append(f'<circle cx="{cx:.2f}" cy="{dcy:.2f}" r="{dr * 0.34:.2f}" fill="#fff" fill-opacity="{op:.2f}"/>')

    out.append(f'<g transform="translate({wx:.2f} {wy:.2f}) scale({k:.5f})">')
    out.append(f'<path fill="{WHITE}" fill-rule="evenodd" d="{letters}"/>')
    out.append(f'<path fill="{ACCENT}" fill-rule="evenodd" d="{dot_d}"/>')
    out.append("</g>")
    out.append(f'<path transform="translate({tx:.2f} {ty:.2f})" fill="{MUTED}" d="{tag_d}"/>')

    if show_url:
        us = url_size or tag_size * 0.62
        url_d, url_w = text_path(MONO, URL, us, tracking=0.04 * us)
        out.append(f'<path transform="translate({(W - url_w) / 2:.2f} {H - us * 2.2:.2f})" fill="{MUTED}" fill-opacity="0.7" d="{url_d}"/>')
    out.append("</svg>")
    return "\n".join(out)


SPECS = {
    # name: (W, H, wordmark width, tagline size, gap, show url, timeline)
    "hronika-og": (1200, 630, 500, 34, 44, True, True),               # SEO / Open Graph, LinkedIn & X link previews
    "hronika-x-header": (1500, 500, 520, 34, 40, False, True),        # X (Twitter) profile header
    "hronika-linkedin-cover": (1128, 191, 300, 19, 20, False, True),  # LinkedIn company page cover
    "hronika-linkedin-banner": (1584, 396, 480, 30, 34, False, True), # LinkedIn personal profile background
}

for name, (W, H, ww, ts, gap, url, tl) in SPECS.items():
    svg = banner(W, H, ww, ts, gap, show_url=url, timeline=tl)
    with open(f"{BRAND}/svg/{name}.svg", "w") as f:
        f.write(svg)
    cairosvg.svg2png(bytestring=svg.encode(), write_to=f"{BRAND}/png/{name}.png", output_width=W)
    cairosvg.svg2png(bytestring=svg.encode(), write_to=f"{BRAND}/png/{name}@2x.png", output_width=W * 2)
    print(name, W, H)
