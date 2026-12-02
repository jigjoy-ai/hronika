import math, os, sys
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
import cairosvg
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

# ---- type system (y down, baseline = 0) ----
X = 100.0     # x-height
A = 146.0     # ascender
W = 15.0      # stroke weight
R = 78.0      # arch radius (h, n)
DOT = 1.22 * W   # checkpoint radius
GAP = 0.32 * W   # knockout ring around checkpoint
INK = "#111113"
ACCENT = "#FF5A1F"
PAPER = "#FFFFFF"

def stroke(pts, w=W):
    return LineString(pts).buffer(w / 2, cap_style="flat", join_style="round", quad_segs=32)

def arc(cx, cy, r, a0, a1, n=96):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def bez(p0, p1, p2, p3, n=96):
    out=[]
    for i in range(n+1):
        t=i/n; u=1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],
                    u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out

TOP = -X + W / 2          # centerline of the arch apex
CXF = 0.46                # ellipse centre as fraction of arch width
RYF = 0.46                # vertical radius as fraction of x-height

def ell(cx, cy, rx, ry, a0, a1, n=128):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def shoulder_params(width):
    cx = CXF * width; rx = width - cx; ry = RYF * X; cy = TOP + ry
    th0 = -180 + math.degrees(math.acos(cx / rx))
    return cx, cy, rx, ry, th0

def shoulder(width, end=0.0, down=True):
    cx, cy, rx, ry, th0 = shoulder_params(width)
    pts = ell(cx, cy, rx, ry, th0, end)
    if down:
        pts += [(width, 20)]
    return pts

def junction(width):
    cx, cy, rx, ry, th0 = shoulder_params(width)
    return cy + ry * math.sin(math.radians(th0))

YJ = junction(R)

def band(g, top, bot=0.0):
    return g.intersection(box(-1000, top, 1000, bot))

def glyph_h(checkpoint=True):
    yj = YJ
    stem = band(stroke([(0, -A - 20), (0, 20)]), -A)
    arch = band(stroke(shoulder(R)), -X - 50)
    body = unary_union([stem, arch])
    if not checkpoint:
        return body, None
    ring = Point(0, yj).buffer(DOT + GAP, quad_segs=64)
    return body.difference(ring), Point(0, yj).buffer(DOT, quad_segs=64)

def glyph_r():
    stem = band(stroke([(0, -X), (0, 20)]), -X)
    a = stroke(shoulder(R, end=-84, down=False))
    return unary_union([stem, a])

def glyph_o(cx=0):
    r = (X - W) / 2 + 1.2
    c = Point(cx, -X / 2)
    return c.buffer(r + W / 2, quad_segs=96).difference(c.buffer(r - W / 2, quad_segs=96))

def glyph_n():
    stem = band(stroke([(0, -X), (0, 20)]), -X)
    arch = band(stroke(shoulder(R)), -X - 50)
    return unary_union([stem, arch])

def glyph_i():
    stem = band(stroke([(0, -X), (0, 20)]), -X)
    ri = 0.72 * W
    return unary_union([stem, Point(0, -A + ri).buffer(ri, quad_segs=48)])

def glyph_k():
    stem = band(stroke([(0, -A), (0, 20)]), -A)
    p0 = (W * 0.2, -X * 0.30)
    p1 = (0.70 * X, -X)
    d = (p1[0] - p0[0], p1[1] - p0[1])
    upper = stroke([(p0[0] - d[0] * 0.2, p0[1] - d[1] * 0.2), (p1[0] + d[0] * 0.3, p1[1] + d[1] * 0.3)])
    t = 0.30
    q0 = (p0[0] + d[0] * t, p0[1] + d[1] * t)
    q1 = (0.76 * X, 0)
    e = (q1[0] - q0[0], q1[1] - q0[1])
    lower = stroke([q0, (q1[0] + e[0] * 0.3, q1[1] + e[1] * 0.3)])
    diag = band(unary_union([upper, lower]), -X).intersection(box(0, -1000, 1000, 1000))
    return unary_union([stem, diag])

def glyph_a():
    r = (X - W) / 2 + 1.2
    o = glyph_o(0)
    stem = band(stroke([(r, -X), (r, 20)]), -X)
    return unary_union([o, stem])

# ---- svg helpers ----
def ring_d(coords):
    pts = list(coords)
    return "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts[:-1]) + " Z"

def geom_d(g):
    polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
    out = []
    for p in polys:
        if p.geom_type != "Polygon" or p.is_empty:
            continue
        out.append(ring_d(p.exterior.coords))
        out += [ring_d(i.coords) for i in p.interiors]
    return " ".join(out)

def svg(vb, layers, bg=None, bg_rx=0):
    x, y, w, h = vb
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.2f} {y:.2f} {w:.2f} {h:.2f}" width="{w:.0f}" height="{h:.0f}">']
    if bg:
        s.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{bg_rx:.2f}" fill="{bg}"/>')
    for g, color in layers:
        if g is not None and not g.is_empty:
            s.append(f'<path fill="{color}" fill-rule="evenodd" d="{geom_d(g)}"/>')
    s.append("</svg>")
    return "\n".join(s)

def save(name, svgtext, png_sizes):
    with open(f"{OUT}/svg/{name}.svg", "w") as f:
        f.write(svgtext)
    for size in png_sizes:
        kw = {"output_width": size} if isinstance(size, int) else {"output_height": size[1]}
        tag = size if isinstance(size, int) else f"h{size[1]}"
        cairosvg.svg2png(bytestring=svgtext.encode(), write_to=f"{OUT}/png/{name}-{tag}.png", **kw)

os.makedirs(f"{OUT}/svg", exist_ok=True)
os.makedirs(f"{OUT}/png", exist_ok=True)

# ---- the mark ----
body, dot = glyph_h()
allm = unary_union([body, dot])
minx, miny, maxx, maxy = allm.bounds
S = 1024.0
scale = S * 0.66 / (maxy - miny)
def place(g, scale, cx, cy, bounds):
    bx = (bounds[0] + bounds[2]) / 2; by = (bounds[1] + bounds[3]) / 2
    g = affinity.translate(g, -bx, -by)
    g = affinity.scale(g, scale, scale, origin=(0, 0))
    return affinity.translate(g, cx, cy)

# optical centering: shift slightly toward the stem side (dot adds visual weight left)
mb = place(body, scale, S / 2 + 8, S / 2, allm.bounds)
md = place(dot, scale, S / 2 + 8, S / 2, allm.bounds)
variants = {
    "color":       [(mb, INK), (md, ACCENT)],
    "black":       [(mb, INK), (md, INK)],
    "white":       [(mb, PAPER), (md, PAPER)],
    "color-dark":  [(mb, PAPER), (md, ACCENT)],
}
for k, layers in variants.items():
    save(f"hronika-mark-{k}", svg((0, 0, S, S), layers), [64, 256, 512, 1024])

# app icon tiles (filled background)
sc2 = S * 0.56 / (maxy - miny)
tb = place(body, sc2, S / 2 + 6, S / 2, allm.bounds)
td = place(dot, sc2, S / 2 + 6, S / 2, allm.bounds)
save("hronika-icon-dark", svg((0, 0, S, S), [(tb, PAPER), (td, ACCENT)], bg=INK, bg_rx=S * 0.22), [32, 180, 192, 512, 1024])
save("hronika-icon-light", svg((0, 0, S, S), [(tb, INK), (td, ACCENT)], bg=PAPER, bg_rx=S * 0.22), [32, 180, 192, 512, 1024])
save("hronika-icon-accent", svg((0, 0, S, S), [(tb, PAPER), (td, INK)], bg=ACCENT, bg_rx=S * 0.22), [512, 1024])

# ---- the wordmark ----
G = 25.0   # base gap between straight sides
ROUND = 6.0  # optical tighten next to rounds
seq = [("h", glyph_h()), ("r", (glyph_r(), None)), ("o", (glyph_o(), None)), ("n", (glyph_n(), None)),
       ("i", (glyph_i(), None)), ("k", (glyph_k(), None)), ("a", (glyph_a(), None))]
rounds_left = {"o", "a"}
rounds_right = {"o"}
pair_adj = {("r", "o"): -8, ("k", "a"): -6, ("i", "k"): 0}
x = 0.0
bodies, dots = [], []
prev = None
for ch, (b, d) in seq:
    g = unary_union([b] + ([d] if d is not None else []))
    gx0 = g.bounds[0]
    if prev is not None:
        gap = G
        if ch in rounds_left: gap -= ROUND
        if prev[0] in rounds_right: gap -= ROUND
        gap += pair_adj.get((prev[0], ch), 0)
        x = prev[1] + gap
    dx = x - gx0
    bodies.append(affinity.translate(b, dx, 0))
    if d is not None:
        dots.append(affinity.translate(d, dx, 0))
    prev = (ch, g.bounds[2] + dx)
wb = unary_union(bodies)
wd = unary_union(dots)
wall = unary_union([wb, wd])
x0, y0, x1, y1 = wall.bounds
pad = 0.0
vb = (x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
# scale to a nice unit width
k = 1000.0 / vb[2]
def norm(g): return affinity.scale(affinity.translate(g, -vb[0], -vb[1]), k, k, origin=(0, 0))
nb, nd = norm(wb), norm(wd)
VB = (0, 0, 1000.0, vb[3] * k)
wvars = {
    "color":      [(nb, INK), (nd, ACCENT)],
    "black":      [(nb, INK), (nd, INK)],
    "white":      [(nb, PAPER), (nd, PAPER)],
    "color-dark": [(nb, PAPER), (nd, ACCENT)],
}
for kk, layers in wvars.items():
    save(f"hronika-horizontal-{kk}", svg(VB, layers), [(0, 128), (0, 256), (0, 512)])

# favicon.ico
icon = Image.open(f"{OUT}/png/hronika-icon-dark-512.png")
icon.save(f"{OUT}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print("done", VB)
