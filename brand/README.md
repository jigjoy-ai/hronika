# hronika — brand kit

**Concept:** the `h` carries a *checkpoint* — a dot sitting on the stem exactly
where the arch branches off. A saved state that the timeline continues from.
The thin knockout ring around the dot separates it from the strokes, like a commit node.

## Logos
| File | Use |
|---|---|
| `svg/hronika-mark-*.svg` | Square mark (1:1), transparent. Avatars, social, docs. |
| `svg/hronika-icon-*.svg` | Square app icon on a rounded tile. Favicons, GitHub org, app stores. |
| `svg/hronika-horizontal-*.svg` | Full wordmark, transparent. Headers, README, slides. |
| `svg/hronika-banner.svg` | Dark banner (1280×400) that reads in light and dark themes. README headers, npm, social. PNGs: `png/hronika-banner-{1280,2560}.png`. |
| `favicon.ico` | 16/32/48/64 px favicon. |

Variants: `color` (ink + orange dot, light bg) · `color-dark` (white + orange dot, dark bg) ·
`black` · `white` (one-color). PNGs in `png/` at several sizes (`-h256` = 256 px tall).

## Social and SEO banners
Dark background, white wordmark, the tagline "Version control for AI agents", and a faint timeline that runs into the checkpoint dot.
Each comes as `svg/<name>.svg`, `png/<name>.png` and `png/<name>@2x.png`.

| Name | Size | Use |
|---|---|---|
| `hronika-og` | 1200×630 | Open Graph / SEO image. Link previews on LinkedIn, X, Slack. Used by the website. |
| `hronika-x-header` | 1500×500 | X (Twitter) profile header |
| `hronika-linkedin-cover` | 1128×191 | LinkedIn company page cover |
| `hronika-linkedin-banner` | 1584×396 | LinkedIn personal profile background |

Regenerate with `python3 source/banners.py . <Geist-Regular.ttf> <Geist-Mono-Regular.ttf>` (needs `fonttools`, `cairosvg`).

## Colors
| Name | Hex | Role |
|---|---|---|
| Ink | `#111113` | Letterforms, dark backgrounds |
| Paper | `#FFFFFF` | Light backgrounds, reversed letterforms |
| Checkpoint | `#FF5A1F` | The dot only — keep it for the checkpoint and key accents |

## Rules
- Clear space around any logo: at least the diameter of the checkpoint dot.
- Minimum size: mark 16 px, horizontal 80 px wide.
- Don't recolor the letterforms orange, add effects, or retype the wordmark in a font —
  the letters are custom geometric drawings (all SVGs are outlined paths, no fonts needed).
- Suggested companion typeface for UI/text: Inter or Geist; code: JetBrains Mono / Geist Mono.

`source/build.py` regenerates everything (needs `shapely`, `cairosvg`, `pillow`).
