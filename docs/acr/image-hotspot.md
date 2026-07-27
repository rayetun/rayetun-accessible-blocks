# Accessibility Conformance Report — Image Hotspot block

**Block:** `ableblocks/image-hotspot` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated (axe, 0 violations), keyboard/behaviour, and NVDA + Firefox screen-reader passes complete (WP 7.0). Optional follow-up: VoiceOver (macOS).

> Image hotspots are one of the least accessible widgets on the web: mouse-only pins whose meaning lives entirely in where they sit on a picture. This block is built the opposite way — every pin is a real button, and every hotspot's content is also plain text — so nothing depends on a mouse or on seeing the image. Site-level conformance still depends on the content authored into each hotspot (image alt text, titles, link quality).

## Design pattern

A **disclosure**, not a tooltip-on-hover-only rotator.

- The image carries author-provided **alt text** (the editor checker warns when it is blank).
- Each pin is a real **`<button>`** absolutely positioned over the image, with an **accessible name** (the hotspot's title; the checker warns on any pin with no title, which would otherwise announce only as "Hotspot N"). It exposes **`aria-expanded`** and **`aria-controls`** for its tooltip. The marker's glyph (a number, +, i, ?) is drawn in **CSS**, not as a text node, so the visible marker never conflicts with the button's accessible name (WCAG 2.5.3, Label in Name) — the pin behaves like any icon-only button.
- A hotspot image can open in an **accessible lightbox**: `role="dialog"` + `aria-modal`, focus moves to the close button on open, **Escape closes and returns focus** to the image that opened it, and the backdrop dismisses it.
- The **tooltip is a named region** (`role="group"` + `aria-labelledby` its title) that **follows the button in the DOM**, so a screen reader reads it in place. Only **one is open per block** at a time.
- **Escape closes the open tooltip and returns focus to its pin** (dismissible without losing your place).
- **Click is the default trigger** (the robust path). Optional **hover** also opens on **keyboard focus** (`focusin`), stays open long enough to move the pointer into the tooltip (a 300 ms grace period), and is still dismissible with Escape — the three requirements of WCAG 1.4.13.
- Markers meet the **2.5.8 target-size minimum** (≥24 px) at every size, including "small" and the "dot" style (which pads its hit area).
- The optional **pulse animation runs only when the visitor has not requested reduced motion** — the `prefers-reduced-motion` media query is the gate, and no setting can override it.
- **On by default: a plain, readable list** of every hotspot below the image (title, description, link), so keyboard and screen-reader users get the full content linearly, without hunting for pins. Deep links (`#ab-hotspot-<id>`) open and scroll to a specific hotspot.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: each pin announced as a button by its title with collapsed/expanded state (no glyph in the name — 2.5.3 confirmed); the tooltip read as a named "grouping"; the lightbox as "Enlarged image, dialog" with focus on Close and focus returned on close; the list read as a 3-item list of the same content. · ☐ VoiceOver (optional). |
| Keyboard / behaviour | ☑ Desktop (Playwright, WP 7.0): pins are tabbable buttons; click opens (`aria-expanded` → true); opening another closes the first (one at a time); Escape closes and focus returns to a pin; the accessible list renders every hotspot. |
| Automated | ☑ axe-core (scoped to `.ableblocks-hotspot`, **0 violations**); tooltips start `hidden`; each pin carries `aria-label` + `aria-controls`. No console errors. · ☑ Plugin Check (0 errors). |
| Editor | ☑ Click-to-place, drag-to-reposition, and arrow-key nudge; pins are real buttons in the editor too; block valid, no console errors. |
| Motion | ☑ Pulse gated by `prefers-reduced-motion`. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | Base image takes real alt text; a tooltip image takes its own (decorative by default, with an alt field). |
| 1.3.1 Info and Relationships | A | Supports | Pins are buttons; each tooltip is a named group following its button; the fallback is an ordered list. |
| 1.4.13 Content on Hover or Focus | AA | Supports | Hover mode opens on focus, is hoverable (grace period), and dismissible (Escape). Click mode avoids the criterion entirely. |
| 2.1.1 Keyboard | A | Supports | Every pin and link is keyboard-operable; nothing is mouse-only. |
| 2.4.3 Focus Order | A | Supports | Escape returns focus to the pin that was open; tooltip content is in source order. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring on pins, links, and the CTA. |
| 2.5.7 Dragging Movements | AA (2.2) | Supports | No drag interaction on the front end; pins open by click/keyboard. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Markers ≥24 px at every size; the dot style pads its hit area. |
| 2.5.3 Label in Name | A | Supports | The marker glyph is drawn in CSS, not as text, so a pin has no visible text to conflict with its aria-label — the same pattern as any icon button. |
| 2.3.3 Animation from Interactions | AAA (our default) | Supports | The pulse never runs under `prefers-reduced-motion`. |
| 4.1.2 Name, Role, Value | A | Supports | Pins are named buttons exposing `aria-expanded`; the tooltip is a named group; the lightbox is a named `role="dialog"` (`aria-modal`). |

## Known limitations (v0.1, tracked)

- Zoom / pan and video-in-tooltip are deliberately out of scope for v0.1 (the plugin's Video Popup block covers accessible video). Zoom with a keyboard story is a candidate follow-up.
- Tooltip placement flips top/bottom and clamps horizontally; a full collision solver against arbitrary siblings is a possible enhancement.

All rows above are verified — automated (axe 0) + keyboard/behaviour + an NVDA + Firefox screen-reader pass on WP 7.0. Any deviation found in later testing (e.g. VoiceOver) will be recorded here as "Partially supports" with a linked remediation issue.
