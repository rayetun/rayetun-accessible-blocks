# Accessibility Conformance Report — Modal block
**Block:** `ableblocks/modal` · **Plugin version:** 1.0.1 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED (NVDA + Firefox, WP 7.0) — automated, keyboard, and screen-reader passes complete. Background inertness during open is provided by native `<dialog>` `showModal()` (standard) and was not separately browse-tested. Optional follow-up: VoiceOver (macOS).

> This report covers the block's generated markup and behavior. Site-level conformance also depends on content and design decisions outside the block's control (e.g. the contrast of colors the site owner selects).

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox (Windows): dialog name + role announced on open, content read, "Close dialog" labelled, heading exposed, focus returned to trigger with the "opens dialog" hint. Background inertness relies on native `<dialog>` showModal (not separately browse-tested). · ☐ VoiceOver + Safari (macOS) |
| Keyboard-only | ☑ Front end (Playwright, WP 7.0): Enter opens, Escape closes, focus returns to trigger · ☐ Editor |
| Automated | ☑ axe-core (scoped, 0 violations, closed + open) · ☑ Plugin Check (0 errors, 0 warnings) |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Native `<dialog>`, real `<button>` trigger and close; inner content is author-provided blocks. |
| 2.1.1 Keyboard | A | Supports | Trigger, close, and all dialog paths keyboard-operable. |
| 2.1.2 No Keyboard Trap | A | Supports | `showModal()` scopes focus natively; Escape always exits. |
| 2.2.1 Timing Adjustable | A | Not applicable | v0.1 has no timed/auto-open behavior. |
| 2.4.3 Focus Order | A | Supports | Focus moves into dialog on open; native restore to trigger on close. |
| 2.4.7 Focus Visible | AA | Supports | 2px offset outline on trigger and close; never removed. |
| 2.4.11 Focus Not Obscured (Min.) | AA (2.2) | Supports | Modal is topmost layer; backdrop dims but never covers focused dialog content. |
| 2.5.3 Label in Name | A | Supports | Trigger's accessible name is its visible text. |
| 2.5.7 Dragging Movements | AA (2.2) | Not applicable | No drag interactions. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Close button 44×44px. |
| 4.1.2 Name, Role, Value | A | Supports | Dialog role native; `aria-label` from dialog title (fallback: trigger text); `aria-haspopup="dialog"` on trigger. |
| 4.1.3 Status Messages | AA | Not applicable | Open/close conveyed by focus movement, not status messages. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | Entry animation removed under `prefers-reduced-motion`. |

All conformance rows above are verified (automated + keyboard via Playwright + NVDA/Firefox screen-reader pass). Any deviation found in future testing (e.g. VoiceOver) is recorded here as "Partially supports" with a linked remediation issue.
