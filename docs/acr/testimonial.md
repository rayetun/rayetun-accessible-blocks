# Accessibility Conformance Report — Testimonial block

**Block:** `ableblocks/testimonial` · **Plugin version:** 1.0.1 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + structural + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS).

> A static content block (no interactivity), so the accessibility work is entirely in the markup: correct quotation semantics and a rating that reads as text.

## Design pattern

**A semantic `<figure>` with `<blockquote>` and `<figcaption>`** — the correct structure for a quotation attributed to a source (1.3.1). The `figcaption` is the figure's **first** child in the *review* preset (the reviewer and rating come before the review, as on a review site) and its **last** child in the *card* and *quote* presets; both positions are valid HTML for `figcaption`.

**The star rating is one labelled image.** The wrapper is `role="img"` with `aria-label="Rated N out of 5"`, and the individual star glyphs are `aria-hidden`. A screen reader announces the score once, as text — not five separate "star" graphics, and not a meaningless run of symbols.

**The avatar is decorative** (`alt=""`): the author's name is already present as real text in the attribution, so a duplicate accessible name on the image would just be noise.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: read as a figure — "Rated 5 out of 5, graphic", the quote as a block quote, and the source in the caption ("Jordan Lee, Product Manager"); the avatar is silent. · ☐ VoiceOver (optional). |
| Automated / structural | ☑ Playwright, WP 7.0: every preset renders `figure > blockquote + figcaption`; the review preset's `figcaption` is the first child, the card preset's is the last; the rating exposes `role="img"` + `aria-label`; the avatar's `alt` is empty. No console errors. ☑ `testimonial-no-quote` editor check unit-tested. |
| Contrast | ☑ Presets ship on light surfaces with dark text; the accent (stars / quote mark) defaults to a warm gold and is author-overridable. Author-set text/background colours are the block's standard colour support. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | The rating carries a text alternative; the star glyphs and the decorative avatar are hidden from AT. |
| 1.3.1 Info and Relationships | A | Supports | `figure`/`blockquote`/`figcaption` expose the quotation and its attribution as related, structured content. |
| 1.4.1 Use of Color | A | Supports | The rating's meaning is in its `aria-label` text, not the star colour alone. |
| 4.1.2 Name, Role, Value | A | Supports | The rating is a named `role="img"`. |

## Known limitations (tracked)

- Ratings are whole stars (0–5); half-star display is not offered in v1.
- The block styles a testimonial *like* a review card (the "Google review" look). It is the author's own content — it does not, and must not be used to, present fabricated reviews as if verified by a third party.

All rows above are verified — automated + structural testing plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver) will be recorded here as "Partially supports" with a linked remediation issue.
