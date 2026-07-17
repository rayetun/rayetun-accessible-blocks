# ADR-005: Query filtering moves server-side, driven by the URL

**Status:** Accepted · **Date:** 2026-07-17 · **Unblocks:** Query Facets ([plan](../plans/free-tier-expansion.md) §2)

## Context

Today's Query Grid filters **client-side**: `render.php` runs one `WP_Query`, renders every item with `data-terms`, and `view.js` shows/hides them, updates `aria-pressed`, and announces the count. It is simple, instant, and correct — precisely because the result set is small and fully rendered.

Facets break that model, and not incrementally:

- **Multi-select across several taxonomies** multiplies combinations, but the real problem is that the browser can only filter what the server already sent.
- **Text search over an archive** must match content that was never rendered. There is no client-side version of this that isn't a lie — it would search the visible page, not the archive, and quietly return "no results" for posts that exist.
- **Real archives** are hundreds of posts. Rendering all of them to hide most is a performance and payload disaster, and it makes the "fast where they bloat" claim in the pitch false.

So the results must come from the server. That means the grid re-renders, which means everything interesting is about **what happens to the person using it when the content is replaced underneath them**.

### What core already gives us

WP 7.0 ships `@wordpress/interactivity-router` as a script module, and `core/query` drives its enhanced pagination through it (`data-wp-router-region`, `wp_interactivity_config( 'core/router', … )`). Read rather than assumed — the module is at `wp-includes/js/dist/script-modules/interactivity-router/`, and it:

- fetches the target URL and swaps every `data-wp-router-region` in place,
- updates history and `document.title`,
- announces navigation through `wp.a11y.speak` ("Loading page, please wait." / "Page Loaded."), with a `screenReaderAnnouncement` option.

And, decisively: **it does not touch focus.** There is no `focus()`, no `activeElement`, nothing in the module. That is not an oversight to route around — it is the seam, and core's own code confirms it is meant to be. `core/query`'s view module re-focuses by hand immediately after navigating:

```js
yield actions.navigate( ref.href );
queryRef.querySelector( '.wp-block-post-template a[href]' )?.focus();
```

Core moves the content; the consuming block decides who is left holding the keyboard. That is exactly the decision this plugin exists to get right — and note that core's answer there (focus the first result) is correct for *pagination* and would be wrong for *filtering*, where the person is still working the controls. Inheriting core's plumbing does not mean inheriting its focus policy.

## Decision

**Facet state lives in the URL, the server renders the results, and core's router swaps them. We own focus and the count announcement, because core doesn't.**

1. **The facet UI is a real `<form method="get">`.** Term checkboxes are real checkboxes in a labelled `<fieldset>`; search is a real `<input type="search">`; there is a real submit button. With no JavaScript at all, filtering is an ordinary form submission that reloads the page and works. This is the same principle as Motion arming entrances in JS: **if our script never runs, the feature degrades to plain HTML rather than to nothing.**

2. **`render.php` reads facet state from the query args**, allowlisted and sanitised, and builds its `WP_Query` from it. One rendering path serves the no-JS submit, the JS-driven swap, a shared link, and a search-engine crawl. There is no second implementation to drift.

3. **With JS, we intercept and call the router's `actions.navigate()`** instead of reloading. No custom REST endpoint: the URL *is* the API. We mark the grid `data-wp-router-region` and let core fetch, swap and push history.

4. **We suppress the router's generic announcement and make our own.** "Page Loaded" is wrong for a filter — nothing navigated, and the useful fact is the count. We pass `screenReaderAnnouncement: false` and announce "12 results" through our existing `a11y-core` announcer, the same phrase the client-side filter already speaks today.

5. **Focus is ours, and it is the whole point.** On a facet change, focus **stays where it is** — the control the person just used, which the region swap must not destroy. On "load more", focus moves to **the first newly added item**, because otherwise the new content is unreachable without tabbing back through everything. Both are asserted in e2e; neither is left to the router.

6. **Allowlisting: taxonomies and meta keys come from the block's own attributes, never from the request.** The request supplies *values* only, and those are sanitised per type. An arbitrary meta key from a query arg is an injection surface, and "the block said so" is the only trustworthy source for which fields may be queried at all.

7. **Query args are namespaced per grid instance** (`ab-{id}-cat=news`), following core's `query-{id}-page` convention, so two grids on one page don't filter each other.

## Alternatives rejected

**Keep filtering client-side.** Cannot search an archive it never received; collapses on real content volumes. This is the thing being replaced, and it stays for the simple single-taxonomy case only because it is genuinely better there — instant, no request.

**A custom REST endpoint returning rendered items.** The obvious design, and worse in every dimension that matters here. It needs a second rendering path (drift), bespoke cache headers, hand-rolled History API state, and hand-rolled announcements — reimplementing, less well, what the router already does. Worst of all, it has **no no-JS story**: the filters become buttons that do nothing. We would be shipping the "silent JS repaint" the pitch calls out in competitors.

**Core's router, but leaning on it for focus too.** It has no focus handling to lean on. Discovering that is what made this ADR worth writing.

## Consequences

- **Every facet change is a full server render.** Heavier per interaction than a JSON endpoint returning items — accepted deliberately, because filtered URLs are *ordinary URLs* and a page cache serves them like any other. The client-side model needed no request at all; this one trades that for correctness at scale.
- **Cache-key growth is real.** Each facet combination is its own cache entry. That is inherent to putting state in the URL and is the price of the same property that makes the results shareable, bookmarkable and back-button-correct. Measure before mitigating; do not pre-optimise into a bespoke scheme.
- **We couple to `@wordpress/interactivity-router`.** ADR-006 kept us off core's *navigation store* because it's an internal that shifts. The router is different in kind: a shipped module core's own blocks depend on. And the coupling is cheap to be wrong about — **if the router changes or fails to load, the form still submits and filtering still works, just with a page reload.** Progressive enhancement means our fallback for "core changed" is the same as our fallback for "JS is off": the thing still works.
- **`aria-pressed` toggle buttons give way to checkboxes.** Multi-select within a facet is a checkbox group; that is what checkboxes are. The current single-select button row is a different control for a different job and stays where it fits.
- **The Query Grid's markup changes.** Nothing is released (0.1.0 unpublished), so there is nothing to migrate — unlike ADR-003's modal contract, this markup is not yet public API.

## Follow-ups

- Scope, v1 vs deferred: [plan](../plans/free-tier-expansion.md) §2. Facet counts and meta facets stay deferred — counts need an aggregate query per facet and are a performance trap; measure first.
- The no-JS path needs a real test, not an assertion of principle: an e2e with JavaScript disabled that submits the form and gets filtered results.
- Focus preservation across a region swap is the risk to prove early. Preact diffing *may* keep the control's DOM node alive, which would preserve focus for free — verify it, don't hope. Plan to restore focus explicitly by control id after the swap regardless: deterministic beats depending on a diffing implementation detail we don't control, and core/query re-focusing by hand suggests it isn't free.
- The implementation idiom comes from `core/query`'s view module: `withSyncEvent` for `preventDefault`, a generator action, and `yield import( '@wordpress/interactivity-router' )` so the router is lazy-loaded only when someone actually filters. Copy it rather than invent one.
