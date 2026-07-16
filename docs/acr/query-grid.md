# Accessibility Conformance Report — Query Grid block
**Block:** `ableblocks/query-grid` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Optional follow-up: VoiceOver.

> Covers the block's generated markup and behavior. Site-level conformance also depends on the queried content (post titles, excerpt quality, featured-image alt text set on the media itself).

## Scope note

Core's Query Loop does front-end *pagination* on the Interactivity API but not user-facing *filtering* (that remains the plugin ecosystem's job as of WP 7.0). This block occupies the accessibility niche: **filters as real labelled controls with announced results** — it does not reimplement core's query editor. v0.1 filters client-side (all queried items rendered, shown/hidden by term); server-side filtering + load-more is planned (see docs/plans/free-tier-expansion.md §2).

## Design pattern

Filters are a labelled `role="group"` of real `<button>`s, one per term that appears in the results, plus "All". The active filter carries `aria-pressed="true"`. Selecting a filter shows/hides items client-side and announces the new count ("N results") via a polite live region without moving focus. Results are a semantic `<ul>`; each item's title is a real link. Featured images are marked decorative (`alt=""`, `aria-hidden`, not tabbable) since the title link is the accessible name — so screen-reader users don't hit a duplicate image link per item.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): "Categories, grouping" → "AB Tutorials, **toggle button, not pressed**" → activating announces "**2 results**" with focus unmoved → pressed state moves; "All" restores "5 results". Decorative images confirmed silent — no stray "graphic"/"link" per card, and the **placeholder for image-less posts is announced not at all**. · ☐ VoiceOver + Safari (macOS) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): filter buttons operable; results + pressed state update · ☐ Manual Tab sweep |
| Automated | ☑ axe-core (scoped, 0 violations) · ☑ Plugin Check (0 errors, 0 warnings) |
| SSR correctness | ☑ labelled filter group, "All" `aria-pressed="true"`, one button per present term, semantic `role="list"`, per-item `data-terms`, live region |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Semantic list of items; filter group is a labelled `role="group"`; titles are headings with links. The card title's heading level is author-selectable (h2–h6, clamped) so the grid slots into the page's heading order instead of hardcoding a level. |
| 2.4.10 Section Headings | AAA | Supports | Selectable title level keeps heading order unbroken wherever the grid is placed; a hardcoded level would skip a level depending on what precedes it. |
| 2.1.1 Keyboard | A | Supports | Filters are native buttons, fully keyboard-operable. |
| 2.4.4 Link Purpose | A | Supports | Item link text is the post title; the decorative image link is removed from the tab order and AT tree. |
| 2.4.7 Focus Visible | AA | Supports | Focus indicator on filter buttons and title links. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Filter buttons ≥24px. |
| 3.3.2 Labels or Instructions | A | Supports | Filters are labelled buttons in a named group — never bare clickable spans. |
| 4.1.2 Name, Role, Value | A | Supports | Buttons expose `aria-pressed`; only the active filter is pressed. |
| 4.1.3 Status Messages | AA | Supports | Result count announced via a polite live region on each filter, without moving focus. |

## Known limitations (v0.1, tracked)

- Client-side filtering renders all queried items up front; server-side filtering, pagination, and "load more" (with focus moved to the first new item) are planned — see docs/plans/free-tier-expansion.md §2.
- Single-taxonomy, single-select filtering; multi-facet and search are planned — see docs/plans/free-tier-expansion.md §2.
- Featured-image alt is emptied deliberately (decorative, title carries the link); a "use the image's own alt" option is a candidate for image-led layouts.

"Supports" rows above are verified by automated + keyboard testing; the screen-reader pass (gate 7) is still outstanding.
