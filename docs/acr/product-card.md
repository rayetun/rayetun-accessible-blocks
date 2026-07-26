# Accessibility Conformance Report — Product Card block

**Block:** `ableblocks/product-card` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** PARTIALLY VERIFIED — automated + structural passes complete (Playwright, WP 7.0). Human screen-reader pass (gate 7) pending.

> A static, author-populated product card (no WooCommerce dependency in v1). The accessibility work is in the markup.

## Design pattern

- **The product image has real `alt`** — it's meaningful content — and the editor warns when it's missing (`productcard-image-alt`).
- **The title is a real heading** at an author-chosen level (h2–h6), so a grid of cards slots into the page's outline without hardcoding a level (1.3.1, 2.4.10).
- **A sale is spelled out.** The old price is a `<del>` introduced by a visually hidden "Original price:", the new one by "Sale price:", so a screen reader hears which is which — not two bare numbers.
- **Every button names its product.** Visually hidden text appends " — {product}", so a page full of identical "View product" links each has a distinct purpose (2.4.4).
- **The rating is one labelled image** (`role="img"` + `aria-label="Rated N out of 5"`, glyphs `aria-hidden`).
- **The overlay preset never puts text straight on a photo** — a fixed dark gradient scrim sits under the white text, so contrast holds regardless of the image.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ◑ NVDA + Firefox (partial): title reads as a level-3 heading link and the button as "View product — Wireless Headphones" (confirmed by Tab). Still to confirm in browse mode: the image alt, the "Original price … Sale price …" split, and the "Rated N out of 5" label. · ☐ VoiceOver. |
| Automated / structural | ☑ Playwright, WP 7.0: title renders as `<h3>` (author level); image `alt` non-empty; rating `role="img"` + label; button accessible name includes the product ("View product — Wireless Headphones"); the sale reads "Original price: $99 Sale price: $79". No console errors. ☑ `productcard-no-title` / `productcard-image-alt` checks unit-tested. |
| Contrast | ☑ Standard/Horizontal use dark text on a light card; Overlay uses white text on a fixed dark scrim over the image. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | Product image carries alt; the editor flags a missing one. |
| 1.3.1 Info and Relationships | A | Supports | Real heading, real prices, structured card. |
| 1.4.3 Contrast (Minimum) | AA | Supports | Light presets are dark-on-light; the Overlay preset guarantees contrast with a scrim. |
| 2.4.4 Link Purpose (In Context) | A | Supports | Each button/link's accessible name includes the product name. |
| 2.4.10 Section Headings | AAA | Supports | Author-selectable title level keeps the outline intact across a grid of cards. |
| 4.1.2 Name, Role, Value | A | Supports | The rating is a named `role="img"`; links and buttons are native. |

## Known limitations (tracked)

- Prices are free text (any currency/format); the block does no currency formatting or tax logic — it is presentational.
- v1 has no WooCommerce data source; products are author-entered (dynamic sourcing is a candidate follow-up).
- Ratings are whole stars (0–5).

Rows above are verified by automated + structural testing; conformance is **not** final until the gate-7 screen-reader pass (NVDA + Firefox).
