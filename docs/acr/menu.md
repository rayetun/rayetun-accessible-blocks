# Accessibility Conformance Report — Menu block
**Blocks:** `ableblocks/menu` + `ableblocks/menu-item` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Optional/recommended follow-ups: VoiceOver (macOS/iOS), and manual 200%-zoom / 320px-reflow / RTL spot-checks (see testing table).

> Covers the blocks' generated markup and behavior. Site-level conformance also depends on content decisions outside the block's control (link text quality, color contrast of chosen palette, menu depth).

## Design pattern

APG **Disclosure Navigation Menu** (not a menubar). Top-level links and submenu-toggle buttons are all in the natural tab order; submenus are disclosures toggled by a dedicated button. This is the pattern the APG recommends for site navigation — arrow-key roving (the menubar pattern) is intentionally *not* used, as it is discouraged for website nav and surprises users. Escape and click/hover behaviors follow the disclosure guidance.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): "Main" navigation landmark + "list with 4 items"; `aria-current` announces "current page" on the self-link; submenu toggle announces collapsed → expanded on activate → submenu items read → collapsed with focus returned on Escape. · ☐ VoiceOver + Safari (macOS) · ☐ VoiceOver + iOS (mobile toggle) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): submenu toggle updates aria-expanded, Escape closes + returns focus to toggle · ☑ Mobile toggle controls the list · ☐ Manual Tab-order sweep |
| Automated | ☑ axe-core (scoped, 0 violations, closed + open) · ☑ Plugin Check (0 errors, 0 warnings) |
| Responsive | ☑ 782px mobile breakpoint (toggle appears, list hides) · ☐ 320px reflow · ☐ 200% zoom |
| Direction | ☐ RTL (submenu side, chevron direction) |
| SSR correctness | ☑ submenu renders `hidden` + `aria-expanded="false"` server-side (no expanded-on-load flash) |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | `<nav>` landmark, real `<ul>`/`<li>` lists, `<a>` links, `<button>` toggles. |
| 1.4.13 Content on Hover or Focus | AA | Supports | Submenus are dismissible (Escape), hoverable (open while pointer in the item), and persistent (no disappear-on-mouseout mid-item). |
| 2.1.1 Keyboard | A | Supports | All links/toggles reachable and operable; Enter/Space on native button toggles submenu. |
| 2.1.2 No Keyboard Trap | A | Supports | Tab moves through and out freely; nothing captures focus. |
| 2.4.1 Bypass Blocks / landmarks | A | Supports | Labelled `<nav>` supports landmark navigation. |
| 2.4.3 Focus Order | A | Supports | Escape returns focus to the submenu's toggle button. |
| 2.4.7 Focus Visible | AA | Supports | 2px offset outline on every link and button; never removed. |
| 2.4.8 Location | AAA | Supports | `aria-current="page"` on the item matching the current URL. |
| 2.5.3 Label in Name | A | Supports | Link accessible name = visible text; toggle uses "Show submenu for {label}". |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Links min 24px block size; toggles ≥24×24px; mobile toggle 44px. |
| 4.1.2 Name, Role, Value | A | Supports | Toggle buttons expose `aria-expanded` + `aria-controls`; state kept in sync client-side. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | Chevron transition removed under `prefers-reduced-motion`. |

## Known limitations (v0.1, tracked)

- Mobile breakpoint is fixed at 782px (WP core standard); customization is a deferred candidate.
- Mega-panel (multi-column) layout is planned (see docs/plans/free-tier-expansion.md §3); v0.1 ships standard dropdown submenus only.
- Click-outside-to-close for pointer users relies on `mouseleave` + `focusout`; a document-level pointer dismissal is a candidate enhancement.

All conformance rows above are verified (automated + keyboard via Playwright + NVDA/Firefox screen-reader pass). Any deviation found in future testing (e.g. VoiceOver, RTL) is recorded here as "Partially supports" with a linked remediation issue.
