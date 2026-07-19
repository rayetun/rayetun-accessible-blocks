# Competitive landscape & the "give back more" roadmap

**Status:** Analysis · **Date:** 2026-07-18 · **Prompted by:** the owner's goal — keep AbleBlocks free, grow installs and community goodwill, sustain via donations, and let the plugin's reputation bring freelance work. The instruction was "add other plugins' Pro features as free." This document is the honest answer to that, grounded in research rather than assumption.

## The counterintuitive core: in accessibility, popularity ≠ trust

The **most-installed** accessibility plugins are overlay widgets (accessiBe, UserWay, and WordPress's own One Click Accessibility widget mode). They are also the **most reviled by the exact community whose word-of-mouth brings accessibility work**:

- The **FTC fined accessiBe $1,000,000** (April 2025) for misrepresenting that its tool could make a site WCAG-compliant. ([FTC via lflegal](https://www.lflegal.com/2025/02/userway-overlay-lawsuit/))
- **25% of all digital-accessibility lawsuits in 2024 targeted sites *using* overlays** — cited as barriers, not defences. ([Accessibility.Works](https://www.accessibility.works/blog/avoid-accessibility-overlay-tools-toolbar-plugins/))
- In a WebAIM survey, **72% of disabled users said overlays were "not at all" or "not very" effective**; some screen-reader users install tools to *block* them. ([Search Engine Land](https://searchengineland.com/accessibility-overlay-disabled-users-389394))
- The **Overlay Fact Sheet**, signed by 800+ accessibility professionals, states plainly that overlays are not effective.

**Why this matters to the owner's actual goal.** Freelance accessibility work is referred by consultants, agencies, and disabled users on forums — the same people who publicly warn against overlays and *reward* honest tools. AbleBlocks's entire identity (real fixes, "a floor, not a certificate", no compliance claims) is the asset that earns that trust. Chasing "popular features" toward an overlay would destroy the one thing that serves the goal. **This is the single firmest recommendation in this document: never build an overlay/widget.**

## What "add their Pro features" runs into

The plugin is free in full with no revenue (pitch v3.0). Our own documents already name the constraint: the *cost of free* is that every feature is a permanent, unpaid maintenance commitment, so **scope discipline is the budget** (plan §0). "Add all their Pro features" is unbounded scope — the thing most likely to collapse a free plugin under its own weight. The honest move is not breadth; it is **depth in the position that already differentiates us**: the honest, correct, developer-respected accessibility tool.

## Where we actually stand vs. the field

| Plugin | What it is | Respected? | Overlap with us |
|---|---|---|---|
| **accessiBe / UserWay / One-Click widget** | Overlay widgets | **No — actively opposed** | None, and we must keep it that way |
| **[Equalize Digital Accessibility Checker](https://equalizedigital.com/accessibility-checker/)** | The serious scanner. 45+ checks, real-time in-editor scanning, admin columns, ignore-with-reason, an **accessibility statement generator**, some automated fixes, everything stays on-server | **Yes — the leader** | High: our site-scan dashboard now competes here (ADR-004) |
| **[WP Accessibility (Joe Dolson)](https://www.joedolson.com/wp-accessibility/)** | Free remediation toolbox: skip links, focus outlines, enforced alt text, lang attributes, remove tabindex/title | **Yes — respected, free** | Low: we don't do site-wide remediation helpers |
| **[Editoria11y](https://wordpress.org/plugins/editoria11y-accessibility-checker/)** | In-context checking *while editing*, tooltips explaining each issue | **Yes — respected, free** | Medium: we check blocks in-editor but not full content in-context |

**The honest read:** on raw check coverage we are *already* competitive — we run axe-core (≈90 rules) plus our 16 block checks, which is comparable to Equalize's 45+. Our real gaps versus the respected tools are three specific, bounded things — not a long feature list.

## The three gaps worth closing (on-brand, bounded, honest)

1. **In-editor, in-context content checking (the Editoria11y gap).** We flag *block configuration* in the editor and *content* only in the dashboard. Catching content issues *where the author works, before publish* is the highest-impact addition — it prevents issues instead of listing them after. Reuses our axe integration and `a11y-core`. **Effort: large. Value: highest.**

2. **Accessibility Statement generator (the Equalize gap).** EAA/ADA practice expects a published accessibility statement; almost no free tool offers a good one. A small, self-contained generator that drafts an honest statement (what the site does, known limitations, a contact route) — never a false "we are compliant" claim. **Effort: small. Value: high, and uniquely on-brand for an honesty-first plugin.**

3. **A small, honest "site helpers" set (the WP Accessibility gap).** Only the remediations that genuinely *fix* rather than *mask*: a skip-to-content link, an always-visible focus outline option, and alt-text *warnings* (never AI-guessed alt text). **Effort: small–medium. Value: solid.** Strict inclusion test: does it fix the real thing, or hide it? If it hides, it doesn't ship.

## Contrast fix suggestions

Already planned and deferred (ADR-004 follow-up). Genuinely useful, on-brand, bounded. A natural early win once we capture axe's colour data at scan time.

## What we will *not* build, and why (so the line is on record)

- **Overlays / accessibility widgets** — harmful, FTC-sanctioned, lawsuit magnets, community-rejected. The opposite of our identity.
- **Automated fixes that require human judgement** — above all AI-guessed alt text. Mechanical, unambiguous fixes (add `lang`, add a skip link) are fine; anything that *fakes a human decision* creates false confidence, which is the overlay sin in miniature.
- **A compliance score or "you are accessible" badge** — already refused (ADR-004 §7).

## The donate button

Aligned with the model and honest. Follows the same pattern as the owner's other plugins (PixelVault, AgentGarrison). It is a *support* ask, not a paywall — no feature is gated behind it, consistent with tenet 2 ("everything is free"). Belongs in the dashboard footer and the readme, framed as "help maintain the plugin," never as "unlock."

## Recommended sequence

Depth over breadth, each shipped to the same gates as everything else (axe clean, keyboard, human SR pass):

1. **Donate button + accessibility-statement generator** — both small, both immediately useful, both pure "give back". Fastest visible value.
2. **Contrast fix suggestions** — finishes the dashboard's v1 promise.
3. **In-editor content checking** — the big one; the highest-impact deepening of our actual differentiator.
4. **Site helpers** (skip link, focus outline, alt-text warnings) — as bounded additions, each passing the fix-not-mask test.

The outstanding **screen-reader passes** (mega-menu, facets, dashboard) still gate anything shipping — they come before, not after, new surface.

## Addendum (2026-07-19): a closer read of two WordPress.org listings

The owner asked for a direct read of [Equalize Digital Accessibility Checker](https://wordpress.org/plugins/accessibility-checker/) and [Accessibility OneTap](https://wordpress.org/plugins/accessibility-onetap/). Two findings, both of which sharpen the strategy above rather than change it.

**OneTap is the thesis of this document, in install counts.** It is an overlay widget (font-resize/contrast toolbar, "vision-impaired / seizure-safe / ADHD" profiles, TTS) with **50,000+ installs at 4.9★ — roughly five times Equalize's 10,000+**. The single most-installed pattern in our field is the exact one §"popularity ≠ trust" says never to build. Its own copy hedges: it claims only to *"help align"* a site with WCAG/EAA, never "comply." This is empirical backing for the firmest recommendation here: **install count is not a target; it is a trap.** Recorded so a future "but the popular ones do X" is answered before it's asked.

**Equalize's *paid* tier is largely our *free* baseline.** Their Pro sells bulk site-wide scanning, custom-post-type scanning, admin status columns, and a dismissed-issues log with user + timestamp. AbleBlocks ships all four free (ADR-004). That is a real, statable differentiator for the readme and the eventual submission — not "cheaper Pro," but "the respected tool's Pro tier, given away, honestly." Their genuine remaining edges worth tracking: **readability analysis** (Flesch-Kincaid, a bounded, on-brand candidate — WCAG 3.1.5) and **scheduled email summaries** of stored results (doable without a browser scan, since the email reads the stored table).

### Shipped since the sequence above

- ✅ **Donate button** and **accessibility-statement generator** (sequence 1).
- ✅ **Site helpers** — skip link, focus outline, link underlines (sequence 4), each passing the fix-not-mask test.
- ✅ **In-editor content checking** (sequence 3) — the Editoria11y gap, as a PluginSidebar panel.
- ✅ **Front-end in-context highlighter** (`AbleBlocks_Inspector`, `src/inspector/`) — extends the in-context idea from the editor onto the **live rendered page**. For logged-in editors only, a launcher runs axe against `document` and outlines each flagged element in place, with a popover explaining it. It is the front-end sibling of both respected tools' standout feature (Equalize's front-end highlighter, Editoria11y's in-context tooltips) — and it is explicitly *not* an overlay: admin-only, highlights problems for the person who can fix them, and changes nothing a visitor sees. That distinction is enforced by the capability gate in the PHP, not just asserted. Page-level structural findings (region, missing landmark, missing `<h1>`) are shown in the panel list only, never boxed — "the whole page" is not a useful outline. Verified end-to-end on the live site (editor-only load, correct boxes over elements, popover + Escape, no console errors).
- ✅ **Readability analysis** (`src/editor/readability.js` + a readout in the "Accessibility check" sidebar) — the Equalize-read candidate, shipped. A Flesch–Kincaid grade + reading-ease estimate over the post's prose, live as the author writes. Framed strictly as advisory: WCAG 3.1.5 is AAA and a *guide*, the estimate is English-only and approximate, and it never gates or fails anything — the copy says all three out loud. Below a 30-word floor it says "add more text" rather than show a wild number. Pure engine, 14 unit tests; verified rendering in the real editor (screenshot).

- ✅ **Contrast-fix suggestions** (`suggestAccessibleColor` in `src/editor/contrast.js`, surfaced in the front-end inspector's popover). For a colour-contrast failure axe hands over the exact foreground/background; we compute the nearest passing colour (nudged toward black/white, whichever changes it least) and offer it as a suggestion with a swatch — e.g. "Contrast 2.0:1, needs 4.5:1. Try #767676". A suggestion, never an auto-fix. 4 unit tests; verified live in the inspector.

- ✅ **Scheduled email summary** (`AbleBlocks_Email_Report`, "Email reports" on the dashboard) — the second Equalize-read candidate, shipped. Off by default; weekly or monthly WP-Cron (core has no monthly recurrence, so we register one) mails a plain-text rollup to an address the owner picks. Saving re-arms the schedule; disabling and deactivating both clear the event. The honesty work is the interesting part: the email says outright that it reports the **last stored scan and does not run a new one** (scanning needs a browser), the per-page list omits rows with no findings rather than printing "0 errors, 0 warnings" under a heading that says "needing attention", and the settings screen distinguishes "never scanned" from "scanned before we recorded a date". Verified against LocalWP with `pre_wp_mail` capture — no mail sent; axe over the settings screen is clean.

### Still open, in priority order

1. Contrast suggestions in the **dashboard** too (currently inspector-only) — would need the scan store to persist the colour data.
