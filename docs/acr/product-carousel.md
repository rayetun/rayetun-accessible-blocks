# Accessibility Conformance Report — Products block (grid / carousel)

**Block:** `ableblocks/product-carousel` (title "Products") · **Plugin version:** 1.0.1 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + keyboard + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS).

> Holds `ableblocks/product-card` blocks and lays them out as a **grid** or a **carousel**. It contributes the *container* accessibility; each card's own conformance is in docs/acr/product-card.md. The same engine (`src/shared/`) powers the Testimonials container.

## Design pattern

**Grid mode** is a plain CSS grid (`repeat(N, 1fr)`, responsive per-view) — no JavaScript, nothing hidden, cards flow into rows.

**Carousel mode** is a **horizontally scrollable region, not an auto-rotating rotator.** Every card stays in the DOM, in order, on screen — nothing is hidden and swapped, which sidesteps the whole class of carousel failures (content hidden from AT, "slide 3 of 8" bookkeeping, motion that can't be stopped).

- Exactly **N whole cards per view** at any width (a CSS `flex-basis` calc), responsive across desktop/tablet/mobile — never an orphaned sliver.
- The scroller is a **labelled, focusable `role="group"`** (`tabindex="0"` + `aria-label`). A keyboard user can arrow-scroll it even past a card with no focusable content; the cards' own links/buttons stay tabbable and the browser keeps the focused card in view.
- **Prev/next are real `<button>`s that scroll one page** (not rotate), `disabled` at each end; the control row is hidden when everything already fits.
- **Dot pagination**: one real `<button>` per page (built to match the current breakpoint's page count), each jumping to its page and exposing `aria-current`. Page count is `ceil(cards / per-view)` — not a phantom extra page from the inter-page gap.
- Arrows can sit **below or on the sides** (the side arrows straddle the row's edges rather than covering the end cards), and are individually toggleable — as are the dots — so an author can rely on just one, or on autoplay.
- **Autoplay** always ships a **pause button** (WCAG 2.2.2), and additionally pauses on hover, on focus within the carousel, when the tab is hidden, and **entirely under `prefers-reduced-motion`**. The pause button's accessible name flips between "Pause" and "Play".
- **Reduced motion is respected**: scrolling uses `behavior: 'auto'` and CSS `scroll-behavior` resets to `auto`.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: "Featured products, grouping"; each card reachable with its image, level-3 title link, price, and "View product — {name}" button; prev/next named "Previous/Next products"; dots read "Go to page N of M" with only the current one marked. · ☐ VoiceOver (optional). |
| Keyboard | ☑ Desktop (Playwright, WP 7.0): the region is focusable (`tabindex="0"`); Next scrolls the row; Prev is disabled at the start and enabled after scrolling; the cards' links/buttons are all tabbable. |
| Automated | ☑ `role="group"` + `aria-label`; buttons carry aria-labels; controls hidden when there's no overflow; end buttons disable correctly. No console errors. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | A named `role="group"` holds the cards; nothing is hidden from AT. |
| 2.1.1 Keyboard | A | Supports | The scroller is focusable and arrow-scrollable; prev/next are native buttons; card links/buttons are tabbable. |
| 2.4.3 Focus Order | A | Supports | Cards are in source order; focusing a card's control scrolls it into view. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring on the scroller and the nav buttons. |
| 2.2.2 Pause, Stop, Hide | A | Supports | Autoplay always provides a pause button, and also pauses on hover/focus/tab-hidden; it never starts under reduced motion. |
| 2.3.3 Animation from Interactions | AAA | Supports | Button scrolling honours `prefers-reduced-motion` (no smooth animation). |
| 4.1.2 Name, Role, Value | A | Supports | Group is named; buttons are named and expose their disabled state. |

## Known limitations (tracked)

- Prev/next scroll left/right assuming a left-to-right layout; RTL inverts the visual direction and is a tracked follow-up.
- It carousels `ableblocks/product-card` blocks specifically (the inserter is locked to them); a general-purpose scroller is out of scope.

All rows above are verified — automated + keyboard testing plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver, RTL) will be recorded here as "Partially supports" with a linked remediation issue.
