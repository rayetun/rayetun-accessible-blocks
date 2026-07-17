# Plan: Checker Dashboard, Query Facets, Mega-Menu Builder → free

**Status:** Proposed · **Date:** 2026-07-16 · **Decision by:** project owner · **Supersedes:** the Pro columns for these three in [accessible-blocks-pitch.md](../../accessible-blocks-pitch.md) §2

---

## 0. Resolved: there is no Pro

**Decided 2026-07-16 — the plugin is free in full, with no paid tier at all** (pitch §2, v3.0). The open question this section originally raised ("what's left for Pro?") is closed by removing Pro entirely.

That simplifies this plan rather than complicating it:

- No free/Pro boundary to design, so no feature gets shaped around which side of a line it falls on. Each one ships as far as it usefully goes.
- **Report export (§1) ships free**, along with the dashboard. The boundary question this section used to flag no longer exists.
- No commerce work: [ADR-002](../decisions/README.md) is closed as *not needed*.
- The **[ACRs](../acr/) stay free and public** — they were the strongest Pro candidate, and they're worth more as a public artifact anyone can hand to a procurement team than as a gated one.

The one thing that carries forward from the old §0 is the **cost of free**: every feature here is a permanent maintenance commitment with no revenue behind it. That makes the scope calls below (what's v1 vs deferred) load-bearing rather than tidy-minded. See pitch §2, "What we're honest about."

---

## 1. Site Scan + Checker Dashboard

> **Rewritten 2026-07-17 — [ADR-004](../decisions/004-site-scan-architecture.md).** This section used to scope a narrow scan of *our* blocks' checks. The owner has since chosen a **full site scan**: every public post type, axe-core as the content engine, a centralised dashboard, an ignore audit trail and a per-item admin column. The old "which engine owns the rules" question is settled — axe owns content, our 16 checks own block configuration, neither is ported.

**What ships:** an admin screen that scans every public post type (posts, pages, WooCommerce products, custom types), lists every finding with its WCAG criterion, lets a human dismiss one with a reason, and shows each item's status at a glance in the admin lists.

### Architecture (settled in ADR-004)

- **axe-core** (MPL-2.0, GPL-compatible — verified before committing) is the content rule engine. We do not write our own alt-text or contrast rules.
- **Our 16 block checks** run alongside, unported, from the same `runChecks` the editor panel uses. They see configuration axe cannot: a dialog whose close button is switched off, auto-advance at 2 seconds, a labelled mega panel with nothing behind it.
- **Scanning happens in a hidden same-origin iframe**, because contrast needs real layout. Spiked and proven: five planted failures found, `color-contrast` among them.
- **Storage**: issues in a custom table (indexed, queryable by rule/severity/post); a summary in post meta so the admin column is cheap on every list screen.
- **Never a compliance claim.** "EAA-aligned", criteria cited, coverage stated — ADR-004 §7.

### Scope

**v1:** scan all public post types; dashboard grouped by post with rule, severity, source (axe or AbleBlocks) and WCAG criterion; deep link into the editor; ignore/dismiss with a note, user and timestamp, kept as an audit trail; per-post status column in the admin lists; re-scan; cached results; contrast fix suggestions; CSV export.

**Contrast suggestions:** we already have `contrast.js`. Given a failing pair, binary-search the foreground's lightness until it clears the threshold and offer the nearest passing colour — "#8a8a8a fails at 2.4:1; #767676 passes at 4.5:1." A suggestion beats a complaint.

**Deferred:** scanning as an anonymous visitor (the iframe carries the admin session, so results reflect an *admin's* view — including logged-in-only content our own Conditional Display reveals); template/FSE content that isn't in `post_content`; cron/background scanning (no browser, therefore no contrast); scheduled reports; PDF/VPAT-style export.

**Effort:** Large. Months, not sessions — and a permanent maintenance commitment with no revenue behind it (§0).

### Accessibility angle (ours, not a commodity)

The dashboard itself must be exemplary — a results table with real `<th scope>`, `aria-sort`, announced scan progress, and keyboard-operable filters. We already have all of it: the Data Table block's patterns and `a11y-core`'s announcer. **An inaccessible accessibility dashboard would be the single most embarrassing thing we could ship.**

---

## 2. Query Facets — **built 2026-07-17**

> **Revised — [ADR-005](../decisions/005-query-filtering-server-side.md), and shipped.** The plan below assumed a **REST endpoint** returning rendered items. Writing the ADR first killed that: WP 7.0 ships `@wordpress/interactivity-router`, and `core/query` already drives pagination through it. So facet state lives in the URL, `render.php` is the single rendering path, and there is no endpoint — the URL *is* the API. The facet UI is a real GET form, so filtering works with JavaScript off. Focus and the count announcement stayed ours: the router has no focus handling at all. Everything below about focus, announcement and URL state was right; the transport was wrong.

**What ships:** multiple filter groups (any taxonomy), multi-select within a group, live text search, and custom taxonomy/meta facets — replacing today's single-taxonomy, single-select filter.

### The hard problem

Today's filtering is **client-side**: `render.php` outputs every queried item and `view.js` shows/hides by term. That works precisely because the result set is small and fully rendered. **Facets break that model.** Multi-facet + search over a real archive means querying the database, which means the results must come from the server — which means pagination, which means the grid re-renders.

This is not an incremental change; it's a different architecture. Consequences worth deciding up front:
- **A REST endpoint** that accepts facet state and returns rendered items (or data). Needs `tax_query`/`meta_query`/`s` construction with strict sanitising — arbitrary meta keys from a request are an injection surface, and the allowlist has to come from the block's own settings, not the request.
- **Caching:** filtered responses shouldn't poison the page cache. A REST endpoint sidesteps full-page caching, but the endpoint itself needs sane cache headers. ADR-001's privacy/presentational split is a useful precedent, not a solution.
- **Focus and announcement on replacement** — the part competitors get wrong, and our whole reason for building this. When results swap: announce the count ("12 results"), never move focus unexpectedly, and on "load more" move focus to the first new item. A silent JS repaint is exactly the failure the pitch calls out.
- **URL state**: facets belong in the query string via the History API — shareable, bookmarkable, and the back button works. This is an accessibility and usability win most facet plugins skip.
- **Loading state announced**, not just a spinner.

→ **[ADR-005](../decisions/005-query-filtering-server-side.md) — accepted, and built.** It replaced the REST contract above with URL-driven server rendering; meta allowlisting, focus/announcement rules and URL state all survived into the implementation.

### Scope

**v1:** multiple taxonomy facets (checkbox groups, each a labelled `<fieldset>`); multi-select within a facet; text search (debounced, announced); URL state; announced counts; focus preserved; "Clear all"; server-side pagination or load-more with focus moved to the first new item.

**Deferred:** meta facets (needs a UI for choosing keys + an allowlist), price/range facets, facet counts ("News (12)") — counts require an extra aggregate query per facet and are a performance trap; measure first.

**Effort:** Large (~3–4 sessions), most of it in the REST layer and focus/announcement correctness. *Actual: one session — the REST layer evaporated once ADR-005 found core's router, and focus/announcement was indeed where the work went.*

---

## 3. Mega-Menu Builder

> **Revised 2026-07-16 — [ADR-006](../decisions/006-menu-extends-core-navigation.md).** This section originally added the panel to *our* Menu block. That block is gone: it duplicated `core/navigation` and couldn’t serve as a main menu. The panel now extends **core Navigation** instead — the user adds it to the Navigation block already in their header. The accessibility reasoning below is unchanged and still the point; only its host moved.

**What ships:** `ableblocks/mega-menu` — a block inserted *inside* `core/navigation`, alongside core’s links, rendering a nav item plus a disclosure-controlled panel of arbitrary blocks.

### The design

Still the cheapest of the three, because the hard part survived the block it was written for: the **disclosure** machinery in [`packages/a11y-core/src/disclosure.js`](../../packages/a11y-core/src/disclosure.js) (toggle with `aria-expanded`/`aria-controls`, Escape closes and returns focus, focus-out closes) is block-agnostic and already NVDA-verified. A mega panel is that same disclosure with richer content inside.

- New block `ableblocks/mega-menu`, added to `core/navigation`'s allowed blocks so it sits alongside core's links in the header the user already has.
- It renders its own `<li>` — nav item plus panel — rather than extending `core/navigation-submenu`, whose `<ul>` of links is the wrong container for arbitrary blocks.
- The panel is `InnerBlocks` with sensible defaults (a columns block), so authors build layouts with blocks they already know.
- Our own Interactivity store drives it, not core's ([ADR-006](../decisions/006-menu-extends-core-navigation.md) §4) — core's navigation store is an internal that shifts.

### The accessibility decision that matters

**A mega panel is content, not a menu.** The temptation is to reach for `role="menu"`/`menuitem` because it's called a menu. That would be wrong: those roles promise application-menu keyboard semantics (arrow-key roving, type-ahead) that a panel of links and images cannot honour, and screen-reader users would be told to expect behaviour that isn't there. It stays a plain container inside a disclosure — Tab moves through it naturally, Escape closes it. This is the same reasoning that made the dropped Menu block a Disclosure Navigation rather than a menubar, and the reasoning core itself follows in `core/navigation-submenu`; it's why our panel will behave where competitors' don't.

Also required:
- **Mobile:** a full-width flyout is nonsense on a phone. Below the breakpoint the panel becomes an in-flow expanding section — the disclosure semantics are unchanged, only the layout is.
- **Focus not obscured (2.4.11):** a full-width panel under a sticky header is exactly the trap the Menu ACR already flags. Test with the Motion extension's sticky enabled.
- **Positioning:** the panel must escape its `<li>` to span the nav — a CSS/containing-block problem, not a semantics one.

### Scope

**v1:** one mega panel per top-level item; full-width or nav-width; InnerBlocks content; mobile in-flow fallback; existing keyboard/Escape behaviour inherited.

**Deferred:** multi-column presets, per-item panel width, hover-intent delay.

**Effort:** Medium (~2–3 sessions).

---

## 4. Sequencing

1. **Mega-Menu Builder** — [ADR-006](../decisions/006-menu-extends-core-navigation.md) is written and accepted, it reuses proven and SR-verified machinery, and it ships visible value fastest.
2. **ADR-005** (query filtering → server-side), then **Query Facets**.
3. **ADR-004** (scan architecture), then **Checker Dashboard**.

Rationale: do the contained one first while the two genuinely architectural ones get their decisions written. Both ADRs exist because these features change *how the plugin works*, not just what it does — and ADR-001 already earned its keep by killing a proposal that didn't survive scrutiny.

Every feature ships against the same gates as the rest: [development-workflow.md](../../development-workflow.md) §3–4, an ACR where it renders anything, and a human screen-reader pass.

## 5. Risks

| Risk | Mitigation |
|---|---|
| Client-side scan too slow on large sites | Batch + cache + resumable; measure on a real archive before committing to cron/PHP rules |
| Rule logic drifts between editor and dashboard | ADR-004 makes JS the single source; PHP rules are explicitly rejected unless the scan moves server-side |
| Facet REST endpoint becomes an injection surface | Allowlist taxonomies/meta from block settings, never from the request |
| Mega panel tempts ARIA menu roles | Recorded above and in the ACR: it's a disclosure containing content |
| Core Navigation changes under us (markup, allowed-blocks API, or its own mega-menu lands) | ADR-006 §4 keeps us off core's internal store; watch [#61021](https://github.com/WordPress/gutenberg/issues/61021) — if core ships this, our block retires rather than competes (tenet 3) |
| Three permanent maintenance commitments, no revenue | §0 — the scope calls above (v1 vs deferred) *are* the budget; deferring is the only lever we have |
