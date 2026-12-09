# Accessibility Conformance Report — Testimonials block (grid / carousel)

**Block:** `ableblocks/testimonials` · **Plugin version:** 1.0.2 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + keyboard + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS).

> Holds `ableblocks/testimonial` items and lays them out as a grid or carousel. It runs the **same shared collection engine** as the Products block (`src/shared/`), so its container-level accessibility is identical — see docs/acr/product-carousel.md for the full rationale. Each testimonial item's own conformance is in docs/acr/testimonial.md.

## Design pattern

Identical to the Products container:

- **Grid mode** — a plain CSS grid (`repeat(N, 1fr)`, responsive), no JavaScript, nothing hidden.
- **Carousel mode** — a labelled, focusable `role="group"` scroll region (not a rotator): exactly N whole testimonials per view, page-scrolling prev/next disabled at the ends, and dot pagination (one accessible button per page, `aria-current`). Arrows can sit below or on the sides; reduced motion is honoured.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: "What customers say, grouping"; each testimonial figure/block quote/caption read in order; prev/next named "Previous/Next testimonials"; dots read "Go to page N of M" with only the current one marked. · ☐ VoiceOver (optional). |
| Keyboard | ☑ Desktop (Playwright, WP 7.0): the region is focusable; Next scrolls one page; Prev disables at the start; the testimonial items' own content is in order. |
| Automated | ☑ Grid renders a CSS grid; carousel shows exactly N whole items per view (verified 3-of-6 with 2 dots); a dot exposes `aria-current` after navigating; sides/below arrow positions render. No console errors. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | A named `role="group"` holds the testimonials; nothing hidden from AT. |
| 2.1.1 Keyboard | A | Supports | Focusable, arrow-scrollable region; native prev/next/dot buttons. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring on the scroller, arrows and dots. |
| 2.3.3 Animation from Interactions | AAA | Supports | Scrolling honours `prefers-reduced-motion`. |
| 4.1.2 Name, Role, Value | A | Supports | Group and buttons are named; dots expose current state. |

## Known limitations (tracked)

- LTR scroll direction assumed; RTL is a tracked follow-up (shared with Products).
- The inserter is locked to `ableblocks/testimonial` items.

All rows above are verified — automated + keyboard testing plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver) will be recorded here as "Partially supports" with a linked remediation issue.
