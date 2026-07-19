=== AbleBlocks – Accessible Blocks for the Block Editor ===
Contributors:      rayetun
Tags:              accessibility, table, slider, motion, wcag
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

No Pro version. No paid add-on. No locked panels, no "upgrade to unlock", no upsell notices, no nag screens. The motion effects, the visibility logic, the accessibility checker — features other block plugins charge for — are simply included, because an accessible web shouldn't be a paid extra. This is a contribution to the WordPress community, not a funnel.

**Blocks:**

* 🪟 **Modal** — built on the native `<dialog>` element: focus handled correctly, Escape always closes, focus returns to the trigger, background made inert. No focus-trap hacks.
* 🎠 **Slider** — an accessible carousel: real prev/next and dot controls, a genuine pause button, auto-advance that pauses on hover and on focus and never runs under reduced motion, and slide changes announced to screen readers without stealing focus.
* 📊 **Data Table** — a real, optionally sortable table with a caption, proper column and row header scopes, sort changes announced to screen readers, and a focusable scroll region for narrow screens. Tables done right, not layout divs.
* 💳 **Pricing Table** — plans with a real monthly/annual toggle (a keyboard-operable radio group, not a fake switch), the price change announced to screen readers, and the recommended plan marked with a text badge — never color alone.
* 🗂️ **Query Grid** — a post grid with accessible filters: real labelled filter buttons (not clickable spans), the result count announced to screen readers, and a semantic list. Fills the gap core leaves — front-end filtering, done accessibly.
* 🎬 **Video Popup** — a video lightbox in a native `<dialog>`: the player loads **only when the visitor opens it** — no third-party requests, cookies, or autoplay on page load — and closing actually stops playback. Focus is moved in and returned, and the play button and player are properly labelled. YouTube (via the no-cookie domain), Vimeo, or a self-hosted file.
* ⏳ **Countdown** — a countdown timer with three modern presets (Cards, Solid, Minimal). The ticking digits are **hidden from screen readers** — so a screen-reader user isn't read a new number every second — while a text alternative gives the real deadline, and the end is announced once. Counts to the same instant for everyone (resolved in your site's timezone).
* 💬 **Testimonial** — a testimonial or review in three presets (Card, Review, Quote). Built on a real `<figure>`/`<blockquote>`/`<figcaption>`, with the star rating exposed to screen readers as **"Rated 5 out of 5"** rather than five unlabelled symbols. The Review preset gives you the familiar review-card look, accessibly.
* 🗣️ **Testimonials** — lay out Testimonial items as a grid or carousel (same engine as Products): choose how many show per view, with prev/next, dot pagination, and arrows below or on the sides. Accessible, not a content-hiding rotator.
* 🛍️ **Product Card** — a product card in three presets (Standard, Horizontal, Overlay). The title is a real heading, the image has proper alt text, a sale is announced as "Original price … Sale price …", and each button's name includes its product so identical "View product" links are still distinct. Author-populated — no WooCommerce needed.
* 🎠 **Products** — lay out Product Cards as a **grid** or a **carousel**. Grid wraps into rows (choose how many per view, per breakpoint). Carousel is a genuine scroll region — labelled, keyboard-scrollable, nothing hidden — with prev/next buttons, dot pagination, and arrows below or on the sides. Not a rotator that hides content from screen readers. Respects reduced motion.

That's the launch line-up of interactive and content blocks.

**Works on every block:**

* 👁️ **Conditional Display** — show or hide *any* block (ours or WordPress's own) by login state or user role. Hidden blocks are removed **on the server**, so screen readers, search engines and feeds all see the same page a visitor does — not content hidden with CSS that assistive tech still reads out.

* ✨ **Motion** — entrance animations, parallax and sticky on any block. Every effect is skipped entirely for visitors who ask their system for reduced motion, and the code only loads on pages that actually use it.

*A note on Conditional Display:* it controls **presentation, not access**. Hidden text still exists in the post, so it can surface in site search or an export. It's stronger than CSS-hiding and weaker than a membership plugin — please don't use it to protect genuinely private content.

**Built in — the in-editor accessibility checker:**

Every AbleBlocks block gets an "Accessibility" panel that checks its setup *as you build* and shows a clear all-clear when it's right. It flags the interactive pitfalls only the block author can fix — a dialog that only the Escape key can close, a table with no caption, a slide with no content, auto-advance set too fast, a control colour pairing below the contrast minimum. It deliberately stays in its lane (interactive configuration), so it complements full-content checkers like Block Accessibility Checks rather than duplicating them.

**Built in — the site-wide accessibility scan:**

An "Accessibility" screen in wp-admin scans your published pages with axe-core against WCAG 2.2 AA and keeps the results: totals, a worst-first list of pages, per-finding detail, and a dismissed-issues log with a reason and a timestamp. There is a front-end highlighter too — for logged-in editors only, it outlines each flagged element on the live page and explains it in place, and for a contrast failure it suggests the nearest passing colour. It is the opposite of an overlay: it changes nothing a visitor sees, and it shows problems to the person who can fix them. You can also have a summary of the stored results emailed to you weekly or monthly (off by default).

Scans run in your browser, because a real scan needs real layout. So the scheduled email reports your **last stored scan** rather than running a new one — it says so in the email. And automated checks are a floor, not a certificate: they catch part of WCAG, and a clean scan does not mean a page is accessible.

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

AbleBlocks itself sends no data anywhere. One block can embed third-party video — and only then, and only for a visitor who chooses to watch:

* **Video Popup** — when you set a YouTube or Vimeo URL, the player is requested from that provider **only when a visitor opens the popup**, never on page load. At that point the visitor's browser contacts YouTube (through the privacy-friendly youtube-nocookie.com domain) or Vimeo (with Do Not Track requested) to stream the video; this sends their IP address and playback interactions to that provider, governed by that provider's own terms. A self-hosted video file, or a popup no visitor opens, contacts no external service.
    * If you use the block's optional **"Use video thumbnail"** button in the editor, your site fetches the poster image from the provider once, server-side, and saves it to your Media Library — so the poster is then served from your own site and visitors' browsers do not contact the provider on page load.
    * YouTube (Google) — Terms: https://www.youtube.com/t/terms — Privacy: https://policies.google.com/privacy
    * Vimeo — Terms: https://vimeo.com/terms — Privacy: https://vimeo.com/privacy

== Changelog ==

= 0.1.0 =
* New: Scheduled email summary — have the results of your last stored scan emailed weekly or monthly. Off by default; the email states plainly that it reports the stored scan rather than running a new one.
* New: Contrast fix suggestions — for a colour-contrast failure, the front-end inspector suggests the nearest passing colour. A suggestion, never an automatic change.
* New: Testimonials container — lay out Testimonial items as a grid or carousel (per-view counts, dot pagination, side/below arrows), on the same accessible engine as Products.
* New: Products (formerly Product Carousel) — grid or carousel layout for Product Cards, with items-per-view (no partial cards), dot pagination and arrow-position controls.
* New: Product Card block — an accessible product card with three presets (Standard, Horizontal, Overlay). Real heading title, image alt text, sale prices spelled out for screen readers, product-named buttons, and a contrast-safe overlay. Author-populated (no WooCommerce required).
* New: Testimonial block — an accessible testimonial/review with three presets (Card, Review, Quote). Semantic figure/blockquote/figcaption; the star rating is announced as "Rated N out of 5"; the avatar is decorative.
* New: Countdown block — an accessible countdown with three presets (Cards, Solid, Minimal). The per-second digits are hidden from screen readers; a text alternative states the deadline and the end is announced once. Resolves the target in the site timezone so everyone counts to the same instant.
* New: Video Popup block — an accessible video lightbox on a native dialog; the player is lazy-loaded on open (no third-party requests, cookies, or autoplay until the visitor watches) and playback stops on close. Focus handled and returned; YouTube (no-cookie), Vimeo, or self-hosted.
* New: Reading-level readout in the editor's Accessibility check — an advisory Flesch–Kincaid estimate over your prose (WCAG 3.1.5); never a pass/fail.
* New: Front-end accessibility inspector — for logged-in editors, a launcher that outlines accessibility issues on the live page, in place. Never shown to visitors.
* New: Motion — entrance animations, parallax and sticky on any block; all skipped under prefers-reduced-motion, assets loaded only where used.
* New: Conditional Display — show/hide any block by login state or user role, removed server-side so assistive tech and crawlers see the true page.
* New: Query Grid block — post grid with accessible filter buttons (aria-pressed), result counts announced to screen readers, and a semantic list.
* New: Pricing Table block (with Pricing Plan) — accessible monthly/annual radio toggle, announced price switching, and recommended plan marked with a text badge.
* New: Data Table block — accessible sortable table with caption, header scopes, aria-sort announcements, row headers, and a focusable responsive scroll region.
* New: In-editor accessibility checker — an "Accessibility" panel on every AbleBlocks block that flags interactive-setup issues as you build (now including data-table caption/header checks and slider control-colour contrast).
* New: Slider block (with Slide) — accessible carousel, keyboard + arrow-key controls, pause button, hover/focus auto-pause, reduced-motion, live-region announcements.
* New: Modal block — native dialog semantics, Escape to close, focus return, backdrop dismiss (optional), reduced-motion support.
