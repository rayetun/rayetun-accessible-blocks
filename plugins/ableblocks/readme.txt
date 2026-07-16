=== AbleBlocks – Accessible Blocks for the Block Editor ===
Contributors:      rayetun
Tags:              accessibility, table, slider, menu, wcag
Requires at least: 6.7
Tested up to:      7.0
Requires PHP:      7.4
Stable tag:        0.1.0
License:           GPL-2.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html

Interactive blocks built accessible-by-default to WCAG 2.2 AA — keyboard-operable, screen-reader-correct, and fast.

== Description ==

AbleBlocks builds the interactive blocks that page builders get wrong — accessible where they fail, fast where they bloat.

Every block ships keyboard-operable and screen-reader-correct, built against WCAG 2.2 Level AA, with a published Accessibility Conformance Report per block.

**Everything is free. All of it. Always.**

No Pro version. No paid add-on. No locked panels, no "upgrade to unlock", no upsell notices, no nag screens. The mega menu, the motion effects, the visibility logic, the accessibility checker — features other block plugins charge for — are simply included, because an accessible web shouldn't be a paid extra. This is a contribution to the WordPress community, not a funnel.

**Blocks:**

* 🧭 **Menu** — a keyboard-operable navigation menu with dropdown submenus (APG Disclosure Navigation pattern) and a real mobile toggle. Never hover-only: submenus open with Enter or Space, close with Escape, and the current page is marked with `aria-current`.
* 🪟 **Modal** — built on the native `<dialog>` element: focus handled correctly, Escape always closes, focus returns to the trigger, background made inert. No focus-trap hacks.
* 🎠 **Slider** — an accessible carousel: real prev/next and dot controls, a genuine pause button, auto-advance that pauses on hover and on focus and never runs under reduced motion, and slide changes announced to screen readers without stealing focus.
* 📊 **Data Table** — a real, optionally sortable table with a caption, proper column and row header scopes, sort changes announced to screen readers, and a focusable scroll region for narrow screens. Tables done right, not layout divs.
* 💳 **Pricing Table** — plans with a real monthly/annual toggle (a keyboard-operable radio group, not a fake switch), the price change announced to screen readers, and the recommended plan marked with a text badge — never color alone.
* 🗂️ **Query Grid** — a post grid with accessible filters: real labelled filter buttons (not clickable spans), the result count announced to screen readers, and a semantic list. Fills the gap core leaves — front-end filtering, done accessibly.

That's the full launch line-up of interactive and content blocks.

**Works on every block:**

* 👁️ **Conditional Display** — show or hide *any* block (ours or WordPress's own) by login state or user role. Hidden blocks are removed **on the server**, so screen readers, search engines and feeds all see the same page a visitor does — not content hidden with CSS that assistive tech still reads out.

* ✨ **Motion** — entrance animations, parallax and sticky on any block. Every effect is skipped entirely for visitors who ask their system for reduced motion, and the code only loads on pages that actually use it.

*A note on Conditional Display:* it controls **presentation, not access**. Hidden text still exists in the post, so it can surface in site search or an export. It's stronger than CSS-hiding and weaker than a membership plugin — please don't use it to protect genuinely private content.

**Built in — the in-editor accessibility checker:**

Every AbleBlocks block gets an "Accessibility" panel that checks its setup *as you build* and shows a clear all-clear when it's right. It flags the interactive pitfalls only the block author can fix — an empty menu, a dialog that only the Escape key can close, a menu item that links nowhere, a slide with no content, auto-advance set too fast. It deliberately stays in its lane (interactive configuration), so it complements full-content checkers like Block Accessibility Checks rather than duplicating them.

**Why AbleBlocks:**

* ♿ **Accessible-by-default** — WCAG 2.2 AA is the definition of done, not an add-on. `prefers-reduced-motion` respected everywhere.
* ⚡ **Performance-first** — built on the WordPress Interactivity API. No jQuery, no framework runtime; scripts load only on pages that use the blocks.
* 📋 **Provable** — each block has a published conformance report you can hand to your compliance team.
* 🧭 **Honest** — accessible blocks help your site *toward* WCAG conformance; no plugin can make a site "compliant" by itself.

== Frequently Asked Questions ==

= Does this plugin make my site ADA / EAA compliant? =

No plugin can. Most of WCAG conformance comes from your content and design decisions (alt text, contrast choices, headings). AbleBlocks handles the part a plugin *can* own: correct markup, keyboard operability, focus management, and accessible defaults for the interactive components on your pages.

= Which WCAG version do you target? =

WCAG 2.2 Level AA — the version cited by EN 301 549 (European Accessibility Act) as it converges on 2.2, and a superset of the WCAG 2.1 AA cited by ADA Title II rules.

= Does it work with my theme? =

Yes. Blocks inherit your theme's colors, spacing, and typography via theme.json/global styles before adding their own controls. Block themes and classic themes are both supported.

== External Services ==

This plugin does not connect to any external services. No data is sent anywhere.

== Changelog ==

= 0.1.0 =
* New: Motion — entrance animations, parallax and sticky on any block; all skipped under prefers-reduced-motion, assets loaded only where used.
* New: Conditional Display — show/hide any block by login state or user role, removed server-side so assistive tech and crawlers see the true page.
* New: Query Grid block — post grid with accessible filter buttons (aria-pressed), result counts announced to screen readers, and a semantic list.
* New: Pricing Table block (with Pricing Plan) — accessible monthly/annual radio toggle, announced price switching, and recommended plan marked with a text badge.
* New: Data Table block — accessible sortable table with caption, header scopes, aria-sort announcements, row headers, and a focusable responsive scroll region.
* New: In-editor accessibility checker — an "Accessibility" panel on every AbleBlocks block that flags interactive-setup issues as you build (now including data-table caption/header checks and slider control-colour contrast).
* New: Slider block (with Slide) — accessible carousel, keyboard + arrow-key controls, pause button, hover/focus auto-pause, reduced-motion, live-region announcements.
* New: Menu block (with Menu Item) — accessible dropdown navigation, keyboard-operable submenus, mobile toggle, aria-current, click or hover to open.
* New: Modal block — native dialog semantics, Escape to close, focus return, backdrop dismiss (optional), reduced-motion support.
* New: Slider block (with Slide) — accessible carousel, prev/next and dot controls, pause button, auto-advance that pauses on hover/focus and respects reduced motion, slide changes announced politely.
