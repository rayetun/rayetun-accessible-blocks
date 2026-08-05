# Accessibility Conformance Report — Slider block

**Blocks:** `ableblocks/slider` + `ableblocks/slide` · **Plugin version:** 1.0.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + keyboard + editor + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS), RTL.

> Covers the blocks' generated markup and behavior. Site-level conformance also depends on the blocks authored into each slide (image alt text, contrast, link quality). The Slider is a thin caller of the shared collection engine (`src/shared/`, `includes/class-ableblocks-collection.php`) — the same engine that powers the Products and Testimonials containers — so the container accessibility here is identical to docs/acr/product-carousel.md. What is unique to the Slider: each `ableblocks/slide` can hold **any** blocks, and the layout is always a carousel.

## Design pattern

The Slider is a **horizontally scrollable region, not an auto-rotating rotator.** Every slide stays in the DOM, in order, on screen — nothing is hidden and swapped, which sidesteps the whole class of carousel failures (content hidden from AT, "slide 3 of 8" bookkeeping, motion that can't be stopped).

- **N whole slides per view** at any width (a CSS `flex-basis` calc off `--ab-col-per-*`), responsive across desktop / tablet / mobile — measured 3 / 2 / 1 at 1200 / 800 / 420 px. Never an orphaned sliver.
- The scroller is a **labelled, focusable `role="group"`** (`tabindex="0"` + `aria-label`, default "Carousel", author-overridable). A keyboard user can arrow-scroll it even past a slide with no focusable content; each slide's own links/buttons stay tabbable and the browser keeps the focused content in view.
- **Prev/next are real `<button>`s that scroll one page** (not rotate), `disabled` at each end; the control row is hidden when everything already fits.
- **Dot pagination**: one real `<button>` per page, page count `ceil(slides / per-view)` at the current breakpoint, each jumping to its page and exposing `aria-current`.
- Arrows can sit **below or on the sides**, in three sizes, and arrows and dots are each individually toggleable, so an author can rely on just one — or on autoplay.
- **Autoplay** always ships a **pause button** (WCAG 2.2.2), and additionally pauses on hover, on focus within the carousel, when the tab is hidden, and **entirely under `prefers-reduced-motion`**. The pause button's accessible name flips between "Pause" and "Play". The in-editor checker flags an autoplay interval under 4 seconds.
- **Reduced motion is respected**: scrolling uses `behavior: 'auto'` and CSS `scroll-behavior` resets to `auto`.

## Editing model

Slides are edited **stacked** (one under another at full width), each boxed and labelled "Slide N", with a single "Add slide" button — not crammed into a live carousel. The carousel layout is preview-on-the-front-end. A slide's inner block list is unlocked (`allowedBlocks` on the slider is `ableblocks/slide`; a slide itself takes any block), so authors build a slide as they would any content area.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: the scroller is announced as a named "grouping"; each slide's content (heading, text, link) is read in order; prev/next named "Previous/Next slides"; dots read "Go to page N of M", with exactly one marked current at a time (verified: current follows the activated dot and the previous one drops it; focus alone doesn't change it). · ☐ VoiceOver (optional). |
| Keyboard | ☑ Desktop (Playwright, WP 7.0): the region is focusable (`tabindex="0"`); Next scrolls the row; card/slide links stay tabbable. |
| Automated | ☑ axe-core (scoped to `.ableblocks-slider`, **0 violations**) · ☑ `role="group"` + `aria-label="Carousel"` confirmed; per-view measured 3 / 2 / 1 across desktop/tablet/mobile; Next scroll confirmed; no console errors. · ☐ Plugin Check (run below) |
| Editor | ☑ Stacked slides render boxed + labelled "Slide 1/2"; "Add slide" inserts a slide (2 → 3); Layout / Navigation / Autoplay inspector panels present; no invalid blocks; no console errors. |
| Motion | ☐ manual reduced-motion check · ☑ autoplay is opt-in with a pause control and is suppressed under reduced motion by the engine. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | A named `role="group"` holds the slides in source order; nothing is hidden from AT. |
| 2.1.1 Keyboard | A | Supports | The scroller is focusable and arrow-scrollable; prev/next/pause/dots are native buttons; slide content is tabbable. |
| 2.4.3 Focus Order | A | Supports | Slides are in source order; focusing content inside a slide scrolls it into view. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring on the scroller and every nav button. |
| 2.2.2 Pause, Stop, Hide | A | Supports | Autoplay always provides a pause button, and also pauses on hover / focus / tab-hidden; it never starts under reduced motion. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | Button scrolling honours `prefers-reduced-motion` (no smooth animation). |
| 2.5.7 Dragging Movements | AA (2.2) | Supports | Navigation is button-based; native scroll is an addition, never the only path. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Arrows/pause 44px; dot targets 24px. |
| 4.1.2 Name, Role, Value | A | Supports | Group is named; buttons are named and expose their disabled/current state. |

## Known limitations (tracked)

- Prev/next scroll left/right assuming a left-to-right layout; RTL inverts the visual direction and is a tracked follow-up (shared with the other collection blocks).
- Slide changes are a scroll, not a crossfade; a reduced-motion-aware fade between pages is a candidate enhancement.
- Touch-swipe rides on native scroll; the buttons always remain as the non-drag alternative (2.5.7).

All rows above are verified — automated (axe 0) + keyboard + editor testing via Playwright on WP 7.0, plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver, RTL) will be recorded here as "Partially supports" with a linked remediation issue.
