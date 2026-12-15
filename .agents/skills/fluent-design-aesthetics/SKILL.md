---
name: fluent-design-aesthetics
description: >-
  High-craft UI design and Fluent 2 Design System aesthetic guidelines combining
  anti-AI-slop principles (Impeccable, frontend-design, UI/UX Pro Max) with
  Microsoft Fluent 2 materials (Mica, Acrylic), elevation ramps, typography,
  restraint, and Light/Dark/High-Contrast accessibility. Use when designing or
  refining pages, dashboards, or visual systems in this project.
---

# Fluent 2 Design Aesthetics & Anti-Slop Skill

High-craft frontend guidelines tailored for engineering transit visualization and progress tracking surfaces. Combines **Impeccable** / **frontend-design** / **UI/UX Pro Max** anti-slop discipline with **Microsoft Fluent 2** materials, elevation ramps, and accessibility tokens.

---

## 1. Anti-AI-Slop Mandate

Avoid generic AI UI defaults:
- **No centered SaaS template boilerplate**: Prefer asymmetric editorial or engineering tool layouts where the product artifact (e.g., 45° schematic preview, route matrix) anchors the composition.
- **No uncalibrated purple-to-blue gradients** or glowing neon glass cards. Let calm neutral surfaces host crisp metro line color accents.
- **No card-inside-card nesting**: Group related cards directly on the base Mica canvas under clean section headers rather than wrapping card grids inside outer cards.
- **No decorative icon-tile clutter or floating KPI boxes**: Integrate telemetry strips cleanly into primary containers with hairline dividers instead of scattering redundant metric tiles.
- **No generic scroll choreography**: Keep surfaces immediate and responsive; reserve motion for purposeful interaction feedback.

---

## 2. Fluent 2 Material & Surface Hierarchy

Establish clear depth through distinct material layers rather than heavy borders:

- **Mica Base Canvas (`.fluent-mica-canvas`)**:
  - Calm tinted neutral backdrop with subtle radial ambient depth.
  - Do not overlay busy CAD grids on overview or reading surfaces; reserve `.canvas-grid-bg` strictly for the interactive track diagram canvas.
- **Acrylic Command Bar (`.fluent-acrylic-bar`)**:
  - Frosted translucent surface (`backdrop-filter: blur(24px) saturate(140%)`) reserved strictly for sticky top command bars and transient overlays.
  - Strip `backdrop-filter` completely and enforce crisp `2px` borders in High-Contrast theme.
- **Layer 1 & Layer 2 Elevation (`.fluent-layer-1`, `.fluent-layer-2`)**:
  - **Layer 1**: Subtle translucent structural container (`--fluent-layer-1`) with `--fluent-shadow-2` and a subtle top-edge specular highlight (`--fluent-stroke-top-highlight`).
  - **Layer 2**: Solid elevated interactive card (`--fluent-layer-2`) with `--fluent-shadow-4` at rest, rising to `--fluent-shadow-8` and `--fluent-stroke-card-hover` on hover (`.fluent-layer-2-interactive`).
  - Elevation shadows pair a sharp directional key shadow with a diffused ambient shadow (`--fluent-shadow-2` / `4` / `8` / `16`).

---

## 3. Typography & Optical Discipline

- **Single Clean Sans-Serif Family**: Use `'Segoe UI Variable', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, sans-serif` consistently across headings, controls, and telemetry.
- **Scale & Alignment**: Left-align headings and lead copy on product overview surfaces for authoritative scanability; keep type hierarchy disciplined (`2.5rem` hero display, `1.25rem` section title, `0.9375rem` card title, `0.75rem–0.875rem` metadata).
- **Tabular Numerals**: Always apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to station counts, completion percentages, milestone dates, and summary statistics so columns align vertically.

---

## 4. Color & Contrast Rigor

- **Semantic Neutrality**: Keep text in semantic foreground tokens (`--fluent-text-primary`, `--fluent-text-secondary`).
- **Metro Line Colors**: Use official line colors (`lineColor`) only on structural visual identifiers—left identity rails, circular/pill swatches, timeline nodes, and progress bar fills.
- **Contrast Guardrail**: **Never** render raw metro line colors (especially yellow, cyan, or light green) as small text or percentage labels on light or dark card surfaces. Keep percentage figures in `--fluent-text-primary`.
- **Theme Parity**: Every component and custom token must define explicit values for `:root` (Light), `:root[data-theme='dark']` (Dark), and `:root[data-theme='high-contrast']` (High-Contrast: `#000000` background, `#ffffff` borders, `#1aebff` accent, `#ffff00` focus ring, zero shadows/blur).

---

## 5. Spatial Layout & Fluent Controls

- **4px / 8px Rhythm**: Maintain consistent spacing steps (`gap-2`, `gap-3.5`, `gap-5`, `p-4`, `p-6`, `p-8`).
- **Fluent Pivot (`.fluent-pivot-tab`)**: Horizontal tab strip with a crisp `2.5px` bottom accent indicator bar expanding on `[aria-selected='true']`.
- **Fluent SearchBox (`.fluent-search-box`)**: Subtle fill, hairline stroke, and a `2px` bottom accent focus bar on `:focus-within`.
- **Fluent Segmented Control (`.fluent-segmented`)**: Compact pill/track container for mutually exclusive view/theme switches with crisp active surface contrast.

---

## 6. Purposeful Motion & Reduced Motion

- **Fluent Decelerate Curve**: Use `cubic-bezier(0.1, 0.9, 0.2, 1)` (`--motion-spring`) at `120ms`–`200ms` for hover elevation, indicator slides, and active press feedback.
- **Accessibility**: Always provide a `@media (prefers-reduced-motion: reduce)` rule that neutralizes continuous animations and spatial translate shifts while preserving clear hover/focus color and border feedback.

---

## 7. Fluent 2 Editorial / Full-Bleed Marketing Mode (`--m365-*`)

For public landing pages that follow **Microsoft 365**'s full-bleed consumer/editorial Fluent 2 rhythm:
- **Porcelain & Midnight Canvas**: Warm porcelain (`#FFFDFB`) in Light mode and deep obsidian (`#0D1117`) in Dark mode, paired with high-contrast midnight ink (`#0E1726`) / slate secondary text (`#424B5A`).
- **Full-Screen Negative Space Hero**: Generous centered typography (`500` medium weight, tight `-0.025em` tracking) floating over unobstructed negative space, anchored by sculptural translucent 3D ribbon/silk artwork along the bottom edge blended via `.m365-hero-fade` (and hidden in High-Contrast).
- **Floating Pill Dock & Sticky Section Bar**: A pill-shaped quick-jump dock anchored at the bottom of the hero viewport, paired with a floating `.m365-float-nav` rounded-2xl sticky navigation bar (`backdrop-filter: blur(20px)`) as the user scrolls.
- **Editorial Rhythm & M365 Square-Chevron Actions**: Alternate clean white/obsidian sections (`HOW IT WORKS` vertical left-bar accordion + visual stage) with soft full-bleed iridescent pastel washes (`.m365-pastel-wash`), spacious `rounded-3xl` `.m365-card` containers, and dark-ink square chevron action cues (`w-7 h-7 rounded-lg`).
- **High-Contrast Separation**: Keep `--m365-heading` (`#FFFFFF`) distinct from `--m365-ink` (`#1AEBFF`) so headings remain pure white while primary buttons retain accessible high-contrast cyan backgrounds with black text.
