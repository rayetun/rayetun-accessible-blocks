# Accessibility Conformance Report — Pricing Table block
**Blocks:** `ableblocks/pricing-table` + `ableblocks/pricing-plan` · **Plugin version:** 1.0.2 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Optional follow-up: VoiceOver.

> Covers the blocks' generated markup and behavior. Site-level conformance also depends on the plan content the author enters (clear plan names, feature text, contrast of chosen colors).

## Design pattern

The billing period is a real radio group (`<fieldset>` + `<legend>` + two native radios), keyboard-operable, visually styled as a segmented toggle but semantically radios. Switching sets a `data-billing` attribute on the wrapper (server-rendered to the default, updated client-side) which selects, via CSS, exactly one price per plan — so assistive tech only encounters the active price. The change is announced through a polite live region without moving focus. The recommended plan is marked with a visible **text badge** (plus a highlight), so the recommendation is never conveyed by color alone.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): "Subscription plans, grouping" → "Billing period, grouping" → "Monthly, radio button, checked, 1 of 2"; arrow key switches and the live region announces "Showing annual prices" without moving focus; **only the active price is read** ($9 / mo, then $190 / yr — the hidden one is out of the accessibility tree); "MOST POPULAR" is announced (1.4.1 satisfied); CTA links read by their visible text. · ☐ VoiceOver + Safari (macOS) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): radio group arrow-key operable; switching updates prices · ☐ Manual Tab sweep |
| Automated | ☑ axe-core (scoped, 0 violations) · ☑ Plugin Check (0 errors, 0 warnings) |
| SSR correctness | ☑ `role="group"` + label, `fieldset`/`legend`/2 radios, default radio `checked`, both price variants per plan, `data-billing` default, text badge on the featured plan |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Radio group in a `<fieldset>`/`<legend>`; plan names are headings; CTA is a real link. |
| 1.4.1 Use of Color | A | Supports | The recommended plan carries a visible text badge ("Most popular"), not color alone. |
| 2.1.1 Keyboard | A | Supports | Native radios: Tab to the group, arrow keys switch, which triggers the price change. |
| 2.4.7 Focus Visible | AA | Supports | Focus indicator shown on the selected segment via the radio's `:focus-visible`, and on the CTA. |
| 2.5.3 Label in Name | A | Supports | Each radio's accessible name is its visible label (Monthly/Annual); CTA name is its visible text. |
| 4.1.2 Name, Role, Value | A | Supports | Real radio group with a group name (legend); selected state native. |
| 4.1.3 Status Messages | AA | Supports | Billing switch announced via a polite live region ("Showing annual prices"), without moving focus. |

## Known limitations (v0.1, tracked)

- Prices are author-entered strings (full display, e.g. "$9 / mo"); there's no currency/period computation. A "save X%" helper is a deferred candidate.
- Plan features come from inner blocks (a list by default); their content accessibility (link text, etc.) is the author's responsibility and covered by general content checkers.
- Per-plan color highlighting relies on the theme/global styles; the text badge — not color — is what conveys the recommendation.

"Supports" rows above are verified by automated + keyboard testing; the screen-reader pass (gate 7) is still outstanding. The checker adds `pricingtable-empty` (error), `pricingplan-no-name`, and `pricingplan-no-price` (warnings) to guide authors while building.
