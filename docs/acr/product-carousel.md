# Accessibility Conformance Report — Product Carousel block

**Block:** `ableblocks/product-carousel` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** PARTIALLY VERIFIED — automated + keyboard passes complete (Playwright, WP 7.0). Human screen-reader pass (gate 7) pending.

> Holds `ableblocks/product-card` blocks. It contributes the *container* accessibility; each card's own conformance is in docs/acr/product-card.md.

## Design pattern — a scroll region, not a rotator

The deliberate choice: this is a **horizontally scrollable region**, not an auto-rotating carousel. Every product card stays in the DOM, in order, on screen — nothing is hidden and swapped. That sidesteps the whole class of carousel accessibility failures (content hidden from AT, "slide 3 of 8" bookkeeping, motion that can't be stopped).

- The scroller is a **labelled, focusable `role="group"`** (`tabindex="0"` + `aria-label`). A keyboard user can focus it and arrow-scroll even past a card that has no focusable content; and because the cards' own links/buttons are focusable, Tab moves through them while the browser keeps the focused card in view.
- **Prev/next are real `<button>`s that scroll** (not rotate). They are `disabled` at each end, and the whole control row is hidden when the cards already fit (nothing to scroll).
- **Reduced motion is respected**: the button scroll uses `behavior: 'auto'` (no smooth animation) when the visitor asks for reduced motion, and the CSS `scroll-behavior` is reset to `auto` too.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☐ NVDA + Firefox (pending) · ☐ VoiceOver. Expected: "Featured products, group"; each card reachable; the prev/next buttons named "Previous/Next products". |
| Keyboard | ☑ Desktop (Playwright, WP 7.0): the region is focusable (`tabindex="0"`); Next scrolls the row; Prev is disabled at the start and enabled after scrolling; the cards' links/buttons are all tabbable. |
| Automated | ☑ `role="group"` + `aria-label`; buttons carry aria-labels; controls hidden when there's no overflow; end buttons disable correctly. No console errors. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | A named `role="group"` holds the cards; nothing is hidden from AT. |
| 2.1.1 Keyboard | A | Supports | The scroller is focusable and arrow-scrollable; prev/next are native buttons; card links/buttons are tabbable. |
| 2.4.3 Focus Order | A | Supports | Cards are in source order; focusing a card's control scrolls it into view. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring on the scroller and the nav buttons. |
| 2.3.3 Animation from Interactions | AAA | Supports | Button scrolling honours `prefers-reduced-motion` (no smooth animation). |
| 4.1.2 Name, Role, Value | A | Supports | Group is named; buttons are named and expose their disabled state. |

## Known limitations (tracked)

- Prev/next scroll left/right assuming a left-to-right layout; RTL inverts the visual direction and is a tracked follow-up.
- It carousels `ableblocks/product-card` blocks specifically (the inserter is locked to them); a general-purpose scroller is out of scope.

Rows above are verified by automated + keyboard testing; conformance is **not** final until the gate-7 screen-reader pass (NVDA + Firefox).
