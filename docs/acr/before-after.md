# Accessibility Conformance Report — Before / After block

**Block:** `ableblocks/before-after` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** PARTIALLY VERIFIED — automated (axe, 0 violations) and keyboard passes complete, both orientations; a manual screen-reader pass (NVDA + Firefox) is still pending before this flips to VERIFIED.

> Covers the block's generated markup and behaviour: two images, a divider, and the native range slider that drives the reveal.

## Scope note

Image-comparison ("before/after") widgets are one of the most reliably
inaccessible components on the web: almost every one is a **mouse-drag-only**
handle with no keyboard operation and nothing for a screen reader. This block
exists to be the accessible one. Core has no comparison block, so it fills a real
gap rather than duplicating one.

## Design pattern

**The control is a real `<input type="range">`.** Everything the comparison does
— drag, click-to-position, keyboard (arrows, Home/End, Page keys), and the
screen-reader announcement as a slider — comes from the native range element. We
do not reimplement a slider; we style an invisible full-frame range on top of the
images and translate its 0–100 value into one CSS custom property (`--ab-ba-pos`)
that positions the clip and the divider. That is the whole interaction model, and
it is why the block is operable where the drag-only widgets are not.

- **Both images are described.** The "before" and "after" each carry their own
  author-written alt text. A screen-reader user does not perceive the visual wipe;
  they read the two descriptions, which is how they get the comparison. The
  editor's checker warns when either alt is missing.
- **The divider, handle, and Before/After badges are decorative** (`aria-hidden`):
  they orient a sighted user. Meaning lives in the alt text.
- **`aria-valuetext`** states the position in words ("Showing 40% of the before
  image"), seeded server-side and updated by the view module, so the slider
  announces something meaningful rather than a bare number.
- **No motion.** The wipe is a static clip driven by the slider value — there is
  nothing animating, so nothing to suppress under `prefers-reduced-motion`.
- **Focus is visible** on the handle (`:focus-within` on the frame), since the
  range itself is intentionally invisible.
- **SSR then hydrate.** `render.php` sets the initial position and
  `aria-valuetext` server-side; the Interactivity module only takes over the
  moving parts, so there is no flash before hydration and the block is usable if
  the module is slow.

Both images require alt and both images must be set — with only one there is
nothing to compare, so the block renders nothing (the checker flags it).

## Testing environment

| Layer | Tested with |
|---|---|
| Automated | ☑ axe-core (scoped to the block, **0 violations**), horizontal and vertical, on WP 7.0 · ☑ Plugin Check (0 errors) |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): the range takes focus; ArrowRight moves the divider and updates `aria-valuetext` (50→53% horizontal, 40→42% vertical); click-to-position and pointer drag both move it (drag → 82%). · ☐ Manual Tab sweep |
| Screen readers | ☐ **Pending** — NVDA + Firefox: confirm the slider is announced with its label and worded value, and that both image descriptions are reachable. Until done, status stays PARTIALLY VERIFIED. |
| SSR correctness | ☑ Initial `--ab-ba-pos`, `value`, and `aria-valuetext` are correct on load before the view module hydrates |
| Editor | ☑ Live interactive preview renders (not the placeholder) for both orientations; no console errors |

## Conformance table

| Success criterion | Level | Status | How |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | Both images take author-written alt text; the divider/handle/badges are `aria-hidden` decorative. |
| 1.3.1 Info and Relationships | A | Supports | The control is a native slider with `aria-label` and `aria-valuetext`; images are real `<img>` with alt. |
| 1.4.3 Contrast (Minimum) | AA | Supports | The divider line and handle carry a shadow/outline against any image; badges use a 0.72-opacity dark pill with white text. |
| 2.1.1 Keyboard | A | Supports | Full operation via the native range: arrows, Home/End, Page keys. No drag required. |
| 2.4.7 Focus Visible | AA | Supports | Focus ring shown on the handle via `:focus-within`. |
| 2.5.7 Dragging Movements | AA | Supports | The core reason for the block: every drag action has a keyboard and click-to-position equivalent through the range. |
| 4.1.2 Name, Role, Value | A | Supports (SR pass pending) | Native `input[type=range]` provides role and value; `aria-label` names it; `aria-valuetext` words the value. To be confirmed with NVDA. |
| 2.3.1 / 2.2.2 Motion | A | Supports | No animation; the wipe is a static clip. |

## Known limitations

- The two images are assumed to share an aspect ratio (the norm for a
  comparison); the overlay uses `object-fit: cover` to keep them aligned if they
  differ slightly.
- Vertical orientation relies on `writing-mode` for the range; verified operable
  by keyboard and pointer in current Chromium/Firefox.
