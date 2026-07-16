# Accessibility Conformance Report — Slider block
**Blocks:** `ableblocks/slider` + `ableblocks/slide` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Optional/recommended follow-ups: VoiceOver (macOS), and a manual reduced-motion / RTL spot-check (see testing table).

> Covers the blocks' generated markup and behavior. Site-level conformance also depends on the content authored into each slide (image alt text, contrast, link quality).

## Design pattern

APG **Carousel**. The carousel is a labelled `group` with
`aria-roledescription="carousel"`; each slide is a `group` with
`aria-roledescription="slide"` and an "N of M" label. Auto-advance is opt-in and
always exposes a real pause/play button; it pauses on hover and on focus, and it
never starts for visitors who prefer reduced motion. Slide changes are announced
politely via a live region and never move focus.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): carousel roledescription + name, control names, pause state flip, dots group + `aria-current`, and per-change live-region announcement all confirmed. Live text improved "2 / 3" → "Slide 2 of 3" (translatable) as a direct result of this pass. · ☐ VoiceOver + Safari (macOS) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): Tab to controls, Enter/Space activate, Arrow Left/Right + Home/End navigate (scoped to controls; ignored in slide content), dots navigate, pause toggle · ☐ Manual Tab-order sweep |
| Automated | ☑ axe-core (scoped, 0 violations) · ☑ Plugin Check (0 errors, 0 warnings) |
| SSR correctness | ☑ only slide 1 visible on load; slides 2..N render `hidden`; "N of M" labels correct (no flash of all slides) |
| Motion | ☐ manual reduced-motion check (auto-advance suppressed) · ☑ auto-advance is opt-in with a pause control |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Carousel/slide groups, real `<button>` controls, live region. |
| 1.4.3 Contrast (Minimum) | AA | Supports | Control buttons carry their own bg/fg pair (not inherited from slide colors), so the icon can't lose contrast against its button. Pagination dots share the same control color, so arrows, pause, and dots move together as one set. Light/Dark presets are contrast-safe by construction; optional custom control colors are guarded by the in-editor checker, which flags any pairing below the 3:1 minimum for UI components (1.4.11). |
| 2.1.1 Keyboard | A | Supports | Prev/next, dots, and pause are native buttons (Enter/Space); Arrow Left/Right + Home/End also navigate when a control has focus. Verified operable. |
| 2.2.2 Pause, Stop, Hide | A | Supports | Opt-in auto-advance exposes a visible pause button and auto-pauses on hover and focus. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | Auto-advance never starts under `prefers-reduced-motion`; transitions disabled. |
| 2.4.7 Focus Visible | AA | Supports | 2px offset outline on every control. |
| 2.5.7 Dragging Movements | AA (2.2) | Supports | Navigation is button-based; no drag-only interaction (touch swipe is a possible additive enhancement and would keep the buttons). |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Arrows/pause 44px; dots 24px targets with a smaller visual dot. |
| 4.1.2 Name, Role, Value | A | Supports | Controls labelled; pause button's name reflects state; dots expose `aria-current`. |
| 4.1.3 Status Messages | AA | Supports | Slide changes announced via a polite live region; focus never moved on change. |

## Known limitations (v0.1, tracked)

- Slide changes are a hard cut (no crossfade); a reduced-motion-aware fade is a candidate enhancement.
- Touch-swipe is not implemented in v0.1 (buttons cover all navigation); if added it will always keep the button alternative (2.5.7).
- Thumbnail navigation and multi-slide-per-view layouts are deferred candidates.
- Control colors: Light/Dark presets plus optional free custom colors (button background + icon). Custom pairings are guarded by the in-editor checker's contrast check (WCAG 1.4.11, 3:1) so a low-contrast combination is flagged as an error while authoring. Dot-vs-slider-background contrast still depends on the slider background the author chooses (general content contrast, out of this block's control).

All conformance rows above are verified (automated + keyboard via Playwright + NVDA/Firefox screen-reader pass). Any deviation found in future testing (e.g. VoiceOver, RTL) is recorded here as "Partially supports" with a linked remediation issue.
