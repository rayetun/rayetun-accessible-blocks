# Accessibility Conformance Report — Table of Contents block

**Block:** `ableblocks/table-of-contents` · **Plugin version:** 1.0.2 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated (axe, 0 violations), keyboard/focus, and NVDA + Firefox screen-reader passes complete. Optional follow-up: VoiceOver (macOS).

> Covers the block's generated markup and behaviour: the navigation landmark, the links, the server-assigned heading anchors, and the click/scroll/active-section behaviour.

## Scope note

Core has no stable Table of Contents block (the `core/table-of-contents` block is
still experimental and not exposed by default as of WP 7.0), so this fills a real
gap. The value is the accessibility work: a real landmark, reliable anchors, and
focus that actually moves to the section you pick.

## Design pattern

- **It is a navigation landmark.** A real `<nav>`, named by its visible title via
  `aria-labelledby`, or — with no title — by an `aria-label`. So a screen-reader
  user can jump straight to it and knows what it is.
- **Every link resolves.** Most content headings have no `id`. `AbleBlocks_TOC`
  walks the post's heading blocks once and assigns a stable slug id to every
  heading that lacks one, injecting it as the heading renders — matched to the
  heading by level + text, so a template's or another plugin's headings can't
  knock the mapping out of alignment. An author's own anchor is always kept.
- **Focus follows the choice.** On click the view module scrolls to the heading
  *and moves focus to it* (making it focusable if needed), so a keyboard user's
  next Tab continues from inside the section they chose — not from the link they
  left. The scroll honours `prefers-reduced-motion`.
- **"You are here" is conveyed, not just coloured.** The link for the section in
  view is marked `aria-current="true"` (via an IntersectionObserver) and styled
  with weight + underline, never colour alone.
- **A flat list, indented by depth.** Rather than deeply nested `<ul>`s, the list
  is flat with visual indentation per heading level. A flat list of N links is
  quicker to move through with a screen reader, the indent carries the hierarchy
  visually, and the heading levels already convey structure to assistive tech.
- **Progressive enhancement.** The links work as plain anchors with no JavaScript;
  the view module only adds focus-move and active marking on top.
- **Presentation presets don't cost accessibility.** Card, Bordered, and Plain
  styles, an author accent colour, custom markers, a native `<details>` collapse,
  and a sticky option are all presentation — the landmark, list, anchors, focus
  move, and `aria-current` are the same underneath. The active link is carried by
  weight **and** a background tint, not the accent colour alone, and the collapse
  is a real `<summary>` disclosure with no bespoke ARIA. Whatever accent an author
  picks, contrast of their own text/background remains their choice (as everywhere
  in the plugin).

With no headings in the chosen level range there's nothing to list, so it renders
nothing on the front end (the editor preview prompts the author instead).

## Testing environment

| Layer | Tested with |
|---|---|
| Automated | ☑ axe-core (scoped to the `nav`, **0 violations**) on WP 7.0 · ☑ Plugin Check (0 errors) |
| Keyboard / focus | ☑ Desktop (Playwright, WP 7.0): activating a link moves focus to the target heading (`document.activeElement` is the `h2`), and that link becomes `aria-current`. Every link's target id resolves on the page — including a heading whose author anchor was kept, and headings the block assigned ids to. · ☐ Manual Tab sweep |
| Anchor mapping | ☑ Verified robust against foreign headings: with a template/other-plugin heading rendering before the content, the level+text match still assigns each content heading its correct id (a positional counter did not — a defect found and fixed in testing). |
| Screen readers | ☑ NVDA + Firefox: announced as "On this page, navigation landmark" holding a "list with 3 items"; the links are navigable; activating one moves focus to the target heading ("Introduction, heading level 2"). `aria-current` on the active link is verified present (keyboard pass) and NVDA conveys it natively. · ☐ VoiceOver (optional). |
| SSR correctness | ☑ Links + ids are present in the server-rendered HTML before the view module loads. |
| Editor | ☑ Live preview lists the current headings; an empty state prompts for headings; no console errors. |

## Conformance table

| Success criterion | Level | Status | How |
|---|---|---|---|
| 1.3.1 Info and Relationships | A | Supports | Real `<nav>` landmark, real list, real links to real ids. |
| 2.4.1 Bypass Blocks | A | Supports | The ToC is itself a skip mechanism into the page's sections. |
| 2.4.4 Link Purpose (In Context) | A | Supports | Each link's text is the heading text it targets. |
| 2.4.7 Focus Visible | AA | Supports | Links show a focus outline; the target heading, once focused, is visible. |
| 2.4.3 Focus Order | A | Supports | Focus moves to the chosen heading, so onward Tabbing continues in place. |
| 4.1.2 Name, Role, Value | A | Supports | `nav` + `aria-labelledby`/`aria-label`; the current link exposes `aria-current`. |
| 2.3.3 / 2.2.2 Motion | AAA/A | Supports | Smooth scroll only under `prefers-reduced-motion: no-preference`. |

## Known limitations

- Discovers headings in the post content (including nested blocks). Headings that
  live only inside a reusable block / synced pattern, or are added entirely by
  another plugin, are not listed.
- A sticky header can overlap a heading scrolled to the top; a future
  `scroll-margin` control could address it.
