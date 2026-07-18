# Accessibility Conformance Report — Mega Menu block

**Block:** `ableblocks/mega-menu` (+ child `ableblocks/mega-section`) · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete, both layouts. Optional follow-up: VoiceOver.

> Covers the block's generated markup and behaviour. The block is inserted **inside `core/navigation`** (ADR-006), alongside core's links; it does not ship its own navigation block.

## Scope note

Core has no mega menu as of WP 7.0 ([#61021](https://github.com/WordPress/gutenberg/issues/61021) is open), so this fills a real gap without duplicating core — the earlier standalone Menu block was dropped for exactly that reason (ADR-006). The block adds a nav item plus a disclosure-controlled panel of arbitrary blocks, in one of two layouts.

## Design pattern

**The panel is content, not a menu.** No `role="menu"`/`menuitem`: those promise application-menu keyboard semantics (arrow roving, type-ahead) that a panel of links and images cannot honour, and a screen reader would announce behaviour that isn't there. So:

- **Single panel** — an APG **Disclosure**: a real `<button>` with `aria-expanded` + `aria-controls`; the panel is `hidden` until opened; Escape closes and returns focus to the toggle. Tab moves through the panel's content naturally.
- **Category rail** — an APG **Tabs** widget, and that is a narrow, deliberate claim: `role="tablist"` (named, vertical) of `role="tab"` buttons with a roving `tabindex`, each controlling a `role="tabpanel"`. Arrow keys move between categories with **automatic activation** (the focused tab is selected and its pane shows immediately — keyboard parity with hover); the panes are the `mega-section` children. We claim the tabs role only because we implement its semantics.

Both bind interactivity to `context.*`, never `state.*`, so server-side directive processing can't strip a static attribute (the failure that once shipped a submenu open to screen readers on load). Markup mirrors `core/navigation-submenu`'s classes so the theme's own nav styles apply.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers — single panel | ☑ NVDA + Firefox (Windows): "Products, **New**, collapsed, button" (badge spoken, not colour-only) → "expanded" → panel content by heading + link → "collapsed" on Escape. No menu roles. **No defects.** · ☐ VoiceOver |
| Screen readers — category rail | ☑ NVDA + Firefox (Windows): tablist named "Solutions for"; "Banking, selected, tab, 1 of 3"; arrow keys move + select + swap the pane; Tab enters the pane. **One defect found & fixed:** arrowing announced each tab twice (redundant activation) — removed, regression-tested. NVDA's "property page" for a `tabpanel` and "selected" on arrow (automatic activation) are correct, not defects. · ☐ VoiceOver |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): disclosure open/close + Escape; rail arrows/Home/End/focus/hover; an idle mouse can't steal the keyboard's selection · ☐ Manual Tab sweep |
| Automated | ☑ axe-core (scoped, 0 violations, closed and open, both layouts) · ☑ Plugin Check (0 errors) |
| SSR correctness | ☑ toggle `aria-expanded` + `aria-controls` static and correct on load; rail ships exactly one `aria-selected="true"` with the rest `hidden`, so the initial state is right before any JS |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Disclosure button + panel, or tablist/tab/tabpanel, exposed with correct roles and relationships. The panel is a container, deliberately not a menu. |
| 1.4.1 Use of Color | A | Supports | The "New" badge is real text, announced by the screen reader — never colour alone. The rail's selected tab carries an inset border as well as a background. |
| 2.1.1 Keyboard | A | Supports | Toggle is a real button (click/Enter/Space). Rail: arrow keys between tabs, Home/End, Right into the pane. Hover is enhancement only; the keyboard never depends on it. |
| 2.4.3 Focus Order | A | Supports | Escape returns focus to the toggle. Tab from a rail tab enters that tab's pane. |
| 2.4.7 Focus Visible | AA | Supports | Focus outline on the toggle, tabs, and panel controls. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Toggle ≥24px; rail items ≥44px. |
| 4.1.2 Name, Role, Value | A | Supports | Disclosure exposes `aria-expanded`; tabs expose `aria-selected` + position; the tablist is named. |
| 1.4.13 Content on Hover or Focus | AA | Supports | The panel is dismissible (Escape) and does not disappear on a hover path from item to panel. |

## Known limitations (tracked)

- Multi-column presets, per-item panel width and hover-intent tuning are deferred — see docs/plans/free-tier-expansion.md §3.
- Depends on the theme's `core/navigation` rendering; on a block theme core provides the surrounding nav landmark and mobile overlay.

All rows above are verified by automated + keyboard testing **and the gate-7 screen-reader pass** (NVDA + Firefox), for both the single-panel and category-rail layouts.
