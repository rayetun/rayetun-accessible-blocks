# Accessibility Conformance Report — Data Table block
**Block:** `ableblocks/data-table` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Remaining manual spot-checks (not blockers): 320px reflow, 200% zoom, VoiceOver.

> Covers the block's generated markup and behavior. Site-level conformance also depends on the data the author enters (meaningful headers, sensible cell content).

## Design pattern

A real HTML `<table>`: `<caption>`, `<th scope="col">` column headers, and optional `<th scope="row">` first cells. Sortable columns use a `<button>` inside the header with `aria-sort` on the column; sorting reorders the rows client-side and announces the change via a polite live region without moving focus. The table lives in a focusable, labelled `role="region"` so it stays keyboard-operable when it must scroll horizontally.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): headers announced with column position + sort-button role; `aria-sort` read as "sorted ascending"; live region announces "Sorted by {column}, ascending" on each sort. · ☐ VoiceOver + Safari (macOS) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): sort buttons operable; sort state + row order update · ☐ Manual Tab/scroll-region sweep |
| Automated | ☑ axe-core (scoped, 0 violations) · ☑ Plugin Check (0 errors, 0 warnings) |
| SSR correctness | ☑ real table, `<caption>`, 3 `<th scope="col">`, 3 `<th scope="row">`, `aria-sort="none"` on sortable columns, labelled `role="region"` |
| Responsive | ☑ focusable scroll region present · ☐ 320px reflow · ☐ 200% zoom |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Real `<table>`/`<caption>`/`<th scope>`; never layout divs. Row headers optional via `scope="row"`. |
| 1.4.10 Reflow | AA | Supports (design) | Table is wrapped in a focusable, labelled horizontal scroll region so no content is lost when it can't fit; a card-style reflow is a candidate enhancement. |
| 2.1.1 Keyboard | A | Supports | Sort controls are native buttons; the scroll region is tabbable so keyboard users can scroll it. |
| 2.4.7 Focus Visible | AA | Supports | Focus outline on sort buttons and on the scroll region. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Sort button fills the header cell (≥24px). |
| 4.1.2 Name, Role, Value | A | Supports | Sortable columns expose `aria-sort` (none/ascending/descending), kept in sync client-side; only the active column is marked. |
| 4.1.3 Status Messages | AA | Supports | Sort changes announced via a polite live region ("Sorted by {column}, ascending"), translatable, without moving focus. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | The sort-arrow transition is removed under `prefers-reduced-motion`. |

## Known limitations (v0.1, tracked)

- Responsive strategy is a focusable horizontal scroll region; a card/stacked reflow that keeps header/cell association is a candidate enhancement.
- Sortable is a table-level toggle (all columns or none); per-column control and filtering are candidates / Pro items.
- Sort compares cell text (numeric-aware); it does not parse dates or currency formatting yet.

Rows above are verified (automated + keyboard + NVDA/Firefox screen-reader pass). 1.4.10 Reflow stays "Supports (design)" until the 320px/200%-zoom manual spot-check runs. The checker adds `datatable-empty`, `datatable-no-caption`, and `datatable-empty-header` to guide authors toward accessible tables while building.
