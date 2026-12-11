# Design System — Paraglaz (paraglaz.art)

**Project:** Paraglaz — portfolio / creative hub of Dmitriy Yukhin (video editor, motion designer, Moscow)
**Stack:** vanilla HTML + CSS + JS (no build), GSAP + ScrollTrigger + Lenis, i18n EN/RU/ZH (default EN)
**Generated:** 2026-12-11 — adapted from the UI/UX Pro Max v2.15.0 design-system output. The raw suggestion (Brutalism + blue accent + Archivo/Space Grotesk) was **rejected**: it would break the established identity. This file documents what ships.

> Logic: when building a page, check `design-system/pages/[page].md` first — it overrides this file. If it does not exist, follow this Master.

---

## 1. Color

| Role | Value | CSS var |
|---|---|---|
| Background | `#0E0D0B` | `--bg` |
| Surface (cards/modal) | `#161412` | `--bg-2` |
| Ink (text) | `#F2EFE8` | `--ink` |
| Muted text | `rgba(242,239,232,.55)` | `--muted` |
| Line / border | `rgba(242,239,232,.14)` | `--line` |
| Accent (CTA, focus, active) | `#CD8110` | `--accent` |
| On accent | `#14120E` | `--accent-ink` |
| Gold (secondary accent) | `#C9A227` | `--gold` |

Rules:
- Dark-only surface. Light mode is not part of the design; if it is ever added, re-check 4.5:1 text contrast.
- Accent is used sparingly: CTA, active nav/rail, focus ring, links on hover. Do not paint large blocks with it.
- Group banners carry their own accent (per group) via `--g-accent`; the page accent stays orange.
- No pure black/white except near-black `#0A0908` media wells and white text on accent.

## 2. Typography

- **Body/UI:** JetBrains Mono (fallback ui-monospace, SF Mono, Menlo, Consolas, Noto Sans SC, monospace), 16px, line-height 1.6.
- **Marker/script:** Rosemary Love (with Neucha fallback) for the hero title and brand word; Rosemary Love Alt/Alt 2 for accents.
- **Chinese:** Noto Sans SC is in the stack for CJK fallback.
- Rules: mono is the identity — do not swap in a sans for body text. Headlines use tight tracking and large `clamp()` sizes. Script font only for short moments (hero, brand), never for paragraphs or UI labels.

## 3. Spacing, radius, borders, elevation

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px (rem equivalents). Sections use `clamp()` for vertical rhythm; do not invent new one-off values.
- Radius: `999px` pills (buttons, tags, rail dots), `10px` cards/thumbnails, `6px` small controls, `18px` modal panel. No other radii.
- Borders: `1px solid var(--line)` — the site is border-led, not shadow-led.
- Elevation: one subtle `box-shadow` (media/wellness wells). Modals use a border + dark scrim, not a big shadow.
- Layout width: content `min(1080px, 100%)` for the modal; page sections are fluid with `clamp()` gutters.

## 4. Components

- **Nav:** mono `YD` mark + tabs; burger on mobile; menu/search overlays with `is-open`; body locked while open.
- **Group banner:** full-bleed image or typographic fallback, bottom-aligned number + title, group accent color, scrim for legibility. Banner height `clamp(240px, 36vh, 400px)`.
- **Cards:** image or text placeholder, title (i18n), meta row (kind + views). Whole card opens the project modal. Hover accent border/title; no layout-shifting scale.
- **Project modal:** 1.15fr / 1fr grid (single column ≤860px), cover or typographic fallback, video, tag, title, meta, description, stills, Behance link. Focus-visible ring; Esc/close/backdrop close; body locked.
- **Scroll rail:** fixed right, progress fill + section dots, keyboard focusable labels.
- **Lightbox:** trailer player, controls preserved (`pointer-events` scoped, not blanket-none).
- **Fallback pattern:** missing image → designed typographic placeholder, never a 404 box or empty black frame.

## 5. Motion (GSAP)

- Cursor parallax is ON: hero image/content, scroll hint, section titles, group banners, manifesto. Mouse right → layers left; lerp via `gsap.ticker`.
- Scroll reveals: 600–900ms, `expo.out`/`power3.out`, subtle `y`/opacity. Headline splits only when short (< ~8 words), and `split.revert()` on cleanup; plain fade fallback otherwise.
- Parallax: decorative layers only, `yPercent` 5–15, clipped wrapper, `will-change` removed after settle. No parallax on body copy or controls.
- Scroll-scrub parallax and the fisheye card tilt were **removed at the user's request** — do not reintroduce without an explicit request.
- Durations: hero entrances ~1.4s; hover/color 150–300ms; modal 300–400ms. One duration per purpose, not a global 200ms.
- Always respect `prefers-reduced-motion`: `matchMedia` guard, final readable state immediately, scroll/scrub paused offscreen, Lenis/GSAP fallback for stalled rAF.
- Performance: transform/opacity only; avoid width/height animation; batch triggers; pause offscreen.

## 6. Accessibility & quality gates

- Text contrast ≥ 4.5:1 (muted text is the risk — check before adding).
- `:focus-visible` outline `2px solid var(--accent)` with offset; never remove without a replacement.
- Keyboard: cards/modal/rail reachable, Esc closes modal/lightbox, focus returns to the trigger.
- i18n: every string rendered from JS needs a key in all three languages and must re-render on `paraglaz:lang`; no hardcoded UI strings in JS.
- Responsive: 375 / 768 / 1024 / 1440 — no horizontal scroll, tap targets ≥ 44px, no zoom disabled.
- Assets: covers 60–200 KB, `assets/works` set under ~4 MB (excluding trailer); lazy loading; no 404 images (use fallbacks).
- Cache-busting: bump `?v=YYYYMMDDx` on CSS/JS after every edit; verify with cache disabled.

## 7. Pre-delivery checklist

- [ ] No emoji icons (SVG only)
- [ ] Clickable elements have `cursor:pointer`
- [ ] Hover states 150–300ms, no layout shift
- [ ] Contrast ≥ 4.5:1, focus visible
- [ ] `prefers-reduced-motion` respected
- [ ] 375/768/1024/1440 checked, no horizontal scroll
- [ ] No content hidden under fixed nav
- [ ] All i18n keys present in EN/RU/ZH
- [ ] All images resolve (or show the designed fallback)
- [ ] Cache-buster bumped; browser tested with cache disabled