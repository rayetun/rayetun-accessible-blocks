# Plan: Checker Dashboard, Query Facets, Mega-Menu Builder → free

**Status:** Proposed · **Date:** 2026-07-16 · **Decision by:** project owner · **Supersedes:** the Pro columns for these three in [accessible-blocks-pitch.md](../../accessible-blocks-pitch.md) §2

---

## 0. What this does to Pro — open question, not a blocker

Three features move from Pro to free. Combined with Motion (moved free earlier this session), the Pro column is now:

| Still Pro after this change |
|---|
| Conditional Display: date/time windows, custom meta, URL params, WooCommerce, AND/OR groups |
| Motion: timeline sequencing, per-breakpoint control |
| Per-block extras: slider thumbnails/syncing, data-table CSV import + large-data mode, modal exit-intent/scheduling, pricing comparison mode |
| Priority support, yearly accessibility review, early access |

That is a real tier, but it is no longer the *differentiated* one — it's "advanced conditions plus support." Meanwhile [ADR-002](../decisions/README.md) (commerce platform) is still unwritten, so nothing is currently sellable.

**Recommendation, for a separate decision:** pivot Pro from *features* to the **compliance deliverable**. The plan's own §5D already identified the highest-value asset nobody else offers: per-block **Accessibility Conformance Reports**. A Pro built on signed, versioned, exportable ACRs + audit history + a specialist's review of each release sells to the exact buyer the EAA/ADA pressure creates — and it's *more* consistent with "accessibility is never the paywall," because you're selling assurance and documentation, not gating accessibility itself.

This plan assumes the three features ship free regardless. It flags one boundary question inline: **report export** (§1) may belong to that compliance tier even if the dashboard is free.

---

## 1. Checker Dashboard

**What ships:** an admin screen listing every AbleBlocks accessibility issue across the site's content, grouped and filterable, with contrast fix suggestions and an export.

### The hard problem

Our checks live in JavaScript (`src/editor/checks.js`), because they were built for the editor. A site-wide scan is naturally a *server* job — iterate posts, parse blocks, evaluate.

Porting the checks to PHP would give us two implementations of the same rules, in two languages, drifting apart over time. **For an accessibility tool, two engines that disagree about your compliance is worse than one engine that's slow.** The editor says the block is fine; the dashboard says it isn't; which do you trust? That's a credibility problem, and credibility is the whole product.

**Proposed:** keep JavaScript as the single source of truth and scan **client-side**, in the admin page:
- Fetch content in batches over the REST API (`/wp/v2/posts?_fields=id,title,link,content`, paged).
- Parse each post with `@wordpress/blocks` `parse()` — the same parser the editor uses.
- Run the existing `runChecks()` per block. Zero new rule code, zero drift.
- Write results to an option/transient so the dashboard loads instantly next time; re-scan on demand or when content changes.
- Show real progress ("Scanned 120 of 340") — a scan is honest work, not a spinner.

**Trade:** a large site scans slowly, in the browser, and only while the tab is open. Mitigations: batching + resumable progress + cached results. If it proves too slow in practice, the escape hatch is a background scan via WP-Cron — which would *then* need PHP rules, and at that point the right move is to make the rule set declarative data consumed by both. **Deferred until measured, not guessed.**

→ **Needs [ADR-004]: scan architecture (single source of truth for rules).** Write before coding.

### Accessibility angle (ours, not a commodity)

The dashboard itself must be exemplary — a results table with real `<th scope>`, `aria-sort`, announced scan progress via a live region, and keyboard-operable filters. We already have all of that: the Data Table block's patterns and `a11y-core`'s announcer. **An inaccessible accessibility dashboard would be the single most embarrassing thing we could ship.**

### Scope

**v1:** scan posts + pages; results grouped by post with block name, check title, severity, and a deep link that opens the editor focused on the offending block; re-scan; cached results; contrast fix suggestions (below); CSV export.

**Contrast suggestions:** we already have `contrast.js`. Given a failing pair, binary-search the foreground's lightness until it clears the threshold, and offer the nearest passing colour — "#8a8a8a fails at 2.4:1; #767676 passes at 4.5:1." A suggestion beats a complaint.

**Deferred:** custom post types and template/FSE content (block templates aren't in `post_content`); background/cron scanning; scheduled reports; **PDF/VPAT-style export — likely the Pro compliance artifact, see §0.**

**Effort:** Large (~4–5 sessions). The biggest of the three.

---

## 2. Query Facets

**What ships:** multiple filter groups (any taxonomy), multi-select within a group, live text search, and custom taxonomy/meta facets — replacing today's single-taxonomy, single-select filter.

### The hard problem

Today's filtering is **client-side**: `render.php` outputs every queried item and `view.js` shows/hides by term. That works precisely because the result set is small and fully rendered. **Facets break that model.** Multi-facet + search over a real archive means querying the database, which means the results must come from the server — which means pagination, which means the grid re-renders.

This is not an incremental change; it's a different architecture. Consequences worth deciding up front:
- **A REST endpoint** that accepts facet state and returns rendered items (or data). Needs `tax_query`/`meta_query`/`s` construction with strict sanitising — arbitrary meta keys from a request are an injection surface, and the allowlist has to come from the block's own settings, not the request.
- **Caching:** filtered responses shouldn't poison the page cache. A REST endpoint sidesteps full-page caching, but the endpoint itself needs sane cache headers. ADR-001's privacy/presentational split is a useful precedent, not a solution.
- **Focus and announcement on replacement** — the part competitors get wrong, and our whole reason for building this. When results swap: announce the count ("12 results"), never move focus unexpectedly, and on "load more" move focus to the first new item. A silent JS repaint is exactly the failure the pitch calls out.
- **URL state**: facets belong in the query string via the History API — shareable, bookmarkable, and the back button works. This is an accessibility and usability win most facet plugins skip.
- **Loading state announced**, not just a spinner.

→ **Needs [ADR-005]: query filtering moves server-side** (REST contract, meta allowlisting, caching, focus/announcement rules, URL state). Write before coding.

### Scope

**v1:** multiple taxonomy facets (checkbox groups, each a labelled `<fieldset>`); multi-select within a facet; text search (debounced, announced); URL state; announced counts; focus preserved; "Clear all"; server-side pagination or load-more with focus moved to the first new item.

**Deferred:** meta facets (needs a UI for choosing keys + an allowlist), price/range facets, facet counts ("News (12)") — counts require an extra aggregate query per facet and are a performance trap; measure first.

**Effort:** Large (~3–4 sessions), most of it in the REST layer and focus/announcement correctness.

---

## 3. Mega-Menu Builder

**What ships:** a menu item whose submenu is a full-width panel containing arbitrary blocks — columns, images, headings — instead of a plain list of links.

### The design

The cheapest of the three, because the hard part is already built and screen-reader verified: the Menu's **disclosure** machinery (toggle with `aria-expanded`/`aria-controls`, Escape closes and returns focus, focus-out closes). A mega panel is the same disclosure with richer content inside.

- New block `ableblocks/menu-mega-panel`, allowed inside `menu-item` as an alternative to nested `menu-item`s.
- `menu-item/render.php` already branches on "has children" — it gains a branch for "child is a mega panel": render the panel instead of a `<ul>`.
- The panel is `InnerBlocks` with sensible defaults (a columns block), so authors build layouts with blocks they already know.

### The accessibility decision that matters

**A mega panel is content, not a menu.** The temptation is to reach for `role="menu"`/`menuitem` because it's called a menu. That would be wrong: those roles promise application-menu keyboard semantics (arrow-key roving, type-ahead) that a panel of links and images cannot honour, and screen-reader users would be told to expect behaviour that isn't there. It stays a plain container inside a disclosure — Tab moves through it naturally, Escape closes it. This is the same reasoning that made the Menu a Disclosure Navigation rather than a menubar (see [docs/acr/menu.md](../acr/menu.md)), and it's why our menu will behave where competitors' don't.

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

1. **Mega-Menu Builder** — no ADR needed, reuses proven and SR-verified machinery, ships visible value fastest.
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
| Pro has no differentiated offer left | §0 — decide what Pro is before building more free surface |
