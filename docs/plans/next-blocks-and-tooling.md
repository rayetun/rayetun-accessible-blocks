# Plan: Next blocks & tooling (post-launch backlog)

**Status:** Accepted — build set selected 2026-07-23 · **Date:** 2026-07-23 · **Decision by:** project owner

## Selected for the next build (2026-07-23)

The owner picked these eight, in no fixed order (see sequencing at the foot):

- **A1** Before/After image comparison
- **A2** Table of Contents
- **B1** Focus-order & heading/landmark visualizer
- **B2** Scan trend / history
- **B3** Alt-text audit & bulk editor
- **B4** ACR / VPAT export
- **C** Schedule-based Conditional Display
- **C** More Motion presets

**Second wave — in scope, not cut:** Dismissible Notice/Alert, Accessible Search
(combobox), and **B5** dashboard contrast suggestions. These aren't in the first
eight, but they stay on the roadmap and the second wave picks them up. B5 also
remains the open item in [competitive-landscape.md](competitive-landscape.md).

---

A menu of candidate work for when AbleBlocks comes back off the back burner (two
other plugins are ahead of it in the queue). Nothing here is committed. Each item
is scored on the same three axes, because for a **free-in-full plugin with no
revenue** the scope call *is* the budget (see [free-tier-expansion.md](free-tier-expansion.md) §0):

- **Common** — how often the pattern actually appears on real sites.
- **Broken** — how badly page builders get it wrong today (our whole reason to exist: *accessible where they fail*).
- **Reuse** — how much SR-verified machinery already carries it, so we ship the hard part for free.

> **Trimmed 2026-07-23:** Accordion/FAQ, Tabs, and the Off-canvas drawer were
> dropped from this list by the owner. They are the most commodity of the set, and
> core already covers part of that ground (the native Details block), so they carry
> the weakest "accessible where they fail" story. The disclosure/tabs/focus
> machinery stays in the bank — it still powers shipped blocks (Mega Menu, Modal) —
> it just isn't being spent on new commodity blocks.

**Machinery already in the bank** that the *remaining* candidates lean on (the
reason they're cheap):

| Primitive | Location | Verified |
|---|---|---|
| Live-region announcer | `packages/a11y-core/src/announcer.js` | yes |
| Reduced-motion guard | `reduced-motion.js` + `src/editor/motion.js` | yes |
| Front-end inspector surface (editor-only overlays + popover) | `src/inspector/` | yes |
| Scan store (custom table, per-post meta, dashboard) | `class-ableblocks-scan-store.php` | yes |
| Contrast solver (`suggestAccessibleColor`) | `src/editor/contrast.js` | unit-tested |
| Per-block ACRs (public conformance artifacts) | `docs/acr/` | — |

Every item ships against the same gates as everything else:
[development-workflow.md](../../development-workflow.md) §3–4, an ACR where it renders
anything, axe-clean, keyboard, and a **human screen-reader pass** before its ACR
flips to VERIFIED.

---

## Part A — Blocks

Commodity by nature. We don't win by *having* them; we win by being the one whose
block a screen-reader or keyboard user can actually operate.

### A1. Before/After image comparison — ✅ **shipped 2026-07-24**

**What:** a two-image comparison with a draggable divider — built on a native
`<input type="range">` so it is keyboard-operable and announced, not drag-only.

**Shipped:** `ableblocks/before-after`, a dynamic Interactivity-API block. The
whole interaction is an invisible full-frame range input translated into one CSS
custom property (`--ab-ba-pos`) that drives the clip + divider — so drag,
click-to-position, keyboard (arrows/Home/End), and the slider announcement all come
from the platform. Both images described (alt), decorative divider/handle/badges,
`aria-valuetext` in words, horizontal + vertical, live editor preview, checker rules
(missing image / missing alt), ACR (PARTIALLY VERIFIED — SR pass pending). Verified
on LocalWP: axe over the block clean; keyboard moves the divider and updates
`aria-valuetext` (both orientations); drag works. Commit `A1`.

- **Common** ●● · **Broken** ●●● (nearly every existing one is mouse-drag only; an accessible free version essentially doesn't exist)
- **Reuse** ●● (range input + `announcer`; new slider styling)
- **On-brand test:** this is the archetype of "accessible where they fail." Passes hard.
- **Core-overlap:** none.
- **Effort:** Medium.

### A2. Table of Contents — ✅ **shipped 2026-07-24**

**What:** auto-built from the post's headings; a real `<nav>` landmark with
`aria-current`, smooth-scroll gated on reduced-motion.

**Shipped:** `ableblocks/table-of-contents`, dynamic. `AbleBlocks_TOC` walks the
post's heading blocks and injects a stable slug id into any heading lacking one —
matched by level+text so a template's or another plugin's headings can't misalign
the mapping (a positional counter did; fixed in testing). Real `<nav>` landmark
(`aria-labelledby`/`aria-label`), flat indented list, `aria-current` on the active
section (IntersectionObserver), focus moved into the section on click, reduced-motion
scroll. Live editor preview from the editor's headings. ACR (PARTIALLY VERIFIED — SR
pass pending). Verified on LocalWP: every link resolves, focus lands on the heading,
author anchors kept, axe clean. Commit `A2`.

**Also fixed:** every block's `block.json` was missing an `example`, so the inserter
showed "No preview available" (owner-reported). Added examples across all blocks
(rich ones for the self-contained content blocks); the child `slide` block is
`parent`-scoped and doesn't need one.

- **Common** ●● · **Broken** ●● · **Reuse** ●● (heading parse + `reduced-motion`)
- **On-brand test:** real landmark + nudges good heading structure. Passes.
- **Core-overlap:** none (core has no ToC block).
- **Effort:** Small–Medium.

### Second-wave blocks (in scope, after the first eight)

- **Dismissible Notice / Alert** — `role="status"`, announced, not colour-only, dismissal persisted. *Small.*
- **Accessible Search (combobox)** — the biggest moat (combobox is the hardest ARIA pattern, and almost universally broken) but **Large**. Second wave, and best after launch — the one to schedule deliberately, never as back-burner filler.

---

## Part B — Tooling (the moat)

More differentiated than any block: an honest, editor-side accessibility toolkit is
rare, while blocks are a commodity. This is where depth beats breadth.

### B1. Focus-order & heading/landmark visualizer — ✅ **shipped 2026-07-23**

**What:** extend the front-end inspector to overlay **tab-order numbers** and render
a **heading/landmark outline** that flags skipped levels and missing landmarks.

**Shipped:** three views behind an APG Tabs switcher (Issues / Focus order /
Structure) in the front-end inspector. Focus order numbers every focusable in true
tab order and flags positive tabindex (2.4.3); Structure draws the heading outline
(skipped levels, missing/duplicate h1) and the landmark list (missing/duplicate
main), click-to-highlight. Ordering + structure rules extracted to pure modules
(`focus-order.js`, `structure.js`, 24 unit tests); reuses `getFocusables` +
`createRovingTabindex` from a11y-core. Verified on LocalWP — axe over our own UI is
clean, arrow keys switch views. Commit `e796956`.

- **Reuse** ●●● (the inspector already outlines elements and draws popovers for editors — this is a new layer on an existing surface)
- **Why it matters:** people install dedicated extensions (HeadingsMap, the axe/WAVE panels) for exactly this. Folding it into the editor-only inspector sharpens the thing that already makes us different, and stays firmly non-overlay (visitors never see it).
- **Effort:** Medium.

### B2. Scan trend / history — ✅ **shipped 2026-07-24**

**What:** record each scan's totals over time; chart the trajectory ("errors 12 → 3").

**Shipped:** a **Trend** card on the dashboard Overview. Each *completed* scan run
appends one snapshot (site totals + pages scanned) to a capped option
(`class-ableblocks-scan-history.php`); a stopped run doesn't, so the trend stays
meaningful. Totals are read from the store on the server, not the client, so the
record is authoritative. The chart is a hand-built inline SVG (two lines,
errors + warnings) with a plain-language delta since the last scan, an accessible
summary label, and a visually-hidden data table so a screen-reader user gets the
real numbers. `AbleBlocks_Scan_Store::totals()` extracted for reuse. Verified on
LocalWP: `record()` appends the store's real totals; axe over the dashboard clean;
delta + SR table correct. Commit `B2`.

- **Reuse** ●● (the store already holds scans; the email already reads the last one — this adds a small history table + a chart)
- **Why it matters:** turns the dashboard from a snapshot into *progress*, which is motivating and makes the scheduled email more useful ("down 4 since last week").
- **Effort:** Small–Medium.

### B3. Alt-text audit **& bulk editor** — ✅ **shipped 2026-07-24**

**What:** a site-wide list of images missing alt text — and, from the same screen, a
grid where a human **types** the missing alt and saves it in bulk, without opening
each attachment. Not just a warning list; a fix-it-here tool.

**Shipped:** an "Alt text" dashboard screen listing every image with empty/missing
`_wp_attachment_image_alt` (paged), each with a labelled input and one bulk save.
Human-typed only — nothing generated or pre-filled. REST `GET`/`POST
/ableblocks/v1/alt-text` (`class-ableblocks-alt-text.php`), manage_options for the
list plus per-attachment `edit_post` + is-image checks on save. The screen states
both honesty notes (attachment-level default; blank = decorative is valid). Real
table with `<th scope>`, saves announced via `role="status"`. Verified on LocalWP —
axe over the dashboard clean, save round-trip writes through to the DB (7→6). Commit
`3107184`.

- **Reuse** ●● (scan/media data + an editable list view; the alt field is standard `_wp_attachment_image_alt` post meta, saved over REST)
- **The line, stated precisely:** the human writes every alt string. We provide the
  efficient surface; we never generate, guess, or pre-fill it from a model.
  **AI-guessed alt text stays permanently out** — that fakes a human judgement, which
  is the overlay sin in miniature ([competitive-landscape.md](competitive-landscape.md) §"What we will not build").
- **One honesty note for the UI:** it edits the **media-library (attachment-level)
  alt**, which is the correct site-wide *default*. The same image can legitimately
  need different alt in different contexts, so this is the high-value default, not a
  context-by-context fix — and the screen should say so rather than imply "done
  everywhere, forever."
- **Precedent:** PixelVault (same author) already ships a human bulk alt-text editor;
  the pattern is proven and can be leaned on.
- **Effort:** Small–Medium (a step up from the read-only audit, because of the editable, saveable grid).

### B4. ACR / VPAT export — ✅ **shipped 2026-07-24**

**What:** generate a per-page or site accessibility report from stored scan results —
the honest procurement artifact, with coverage and limitations stated, never a
"compliant" claim.

**Shipped:** a **Report** view on the dashboard exporting two artifacts via admin-post
(`class-ableblocks-report.php`): a printable, self-contained **HTML report**
(overview, findings grouped by WCAG criterion, per-page breakdown, methodology) and
a **CSV** of the live findings. Both gated on capability + nonce. The report leads
with a prominent disclaimer — *automated coverage report, not a conformance claim,
audit, or VPAT; a clean automated result is a floor, not a finish line* (ADR-004 §7)
— and its footer states AbleBlocks makes no compliance claim. Aggregation added to the
scan store (`criteria_breakdown`, `report_posts`, `all_findings`). The report document
is itself accessible: real `<th scope>` tables, heading hierarchy, `lang`, print styles.
Verified on LocalWP — axe over the report reports **zero violations**; CSV downloads
with the right headers; nonce/cap enforced. Commit `B4`.

- **Reuse** ●● (scan store + the ACR format we already author by hand)
- **On-brand test:** this is the honest inverse of the compliance badge we refuse to fake (ADR-004 §7). Passes — provided the copy never overstates coverage.
- **Effort:** Medium–Large — the biggest item in the selected set, so it realistically lands last (see sequencing).

### B5. Dashboard contrast suggestions — **already the one open item**

**What:** surface `suggestAccessibleColor` in the dashboard, not just the inspector.

- **Reuse** ●●● (solver exists; only blocker is persisting axe's colour data at scan time)
- Carried over from [competitive-landscape.md](competitive-landscape.md) "Still open". Finishes the dashboard's v1 promise. **Small**, once the store captures the colour pair.
- **Second wave** (not in the first eight, not cut) — and stays the open item in competitive-landscape so it isn't lost.

---

## Part C — Cross-cutting enhancements — ✅ **shipped 2026-07-24**

- ✅ **Schedule-based Conditional Display** — a start/end schedule in the Visibility
  panel (show from / show until / between), evaluated server-side in the site
  timezone and AND-combined with audience rules. A schedule doesn't leak between
  users, so it keeps the existing logged-in-only no-cache; the panel notes the
  page-cache TTL caveat. Verified against `filter_block`; 175 tests. Commit `92510e8`.
- ✅ **More Motion presets** — four diagonal fades (up-left/up-right/down-left/
  down-right) and zoom-out added to the entrance set (6 → 11), all transform-based
  and still skipped under `prefers-reduced-motion`, with RTL-aware x travel. Verified
  end-to-end on the front (armed + revealed). Commit `C`.

---

## What stays out (the line, restated)

Unchanged from [competitive-landscape.md](competitive-landscape.md), repeated so no
future item drifts across it:

- ❌ Overlays / accessibility widgets — the pattern we exist to be the opposite of.
- ❌ AI-guessed alt text, or any automated fix that fakes a human judgement.
- ❌ A compliance score or "you are accessible" badge.

Every candidate above was checked against the **fix-not-mask** test before it earned
a place on this list.

---

## Suggested sequencing (the selected eight)

A default order for the selected set if nothing else steers it:

1. **Focus-order/heading visualizer (B1)** — the tooling add that most sharpens the differentiator, on an inspector surface that already exists.
2. **Alt-text audit & bulk editor (B3)** — high, immediate, everyday value; proven pattern.
3. **Before/After (A1)** — the standout block; ship it when there's room for a Medium.
4. **Scan trend (B2)** — rounds out the dashboard on top of the existing store.
5. **Table of Contents (A2)** — self-contained Small–Medium block.
6. **Schedule-based Conditional Display + more Motion presets (C)** — small, self-contained; slot them in wherever there's a gap.
7. **ACR / VPAT export (B4)** — the largest of the first eight; lands last in the wave.

**Second wave** (in scope, after the eight): **Dashboard contrast (B5)** and
**Dismissible Notice/Alert** as they fit, and **Accessible Search (combobox)**
scheduled deliberately after launch — the biggest of the lot.

The outstanding **screen-reader passes** on the six PARTIALLY VERIFIED blocks
(Countdown, Video Popup, Testimonial, Testimonials, Product Card, Products) still
gate submission and come *before* any new surface here.
