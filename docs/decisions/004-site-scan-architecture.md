# ADR-004: Site scan architecture — axe-core in the browser, our checks alongside

**Status:** Accepted · **Date:** 2026-07-17 · **Unblocks:** the Checker Dashboard ([plan](../plans/free-tier-expansion.md) §1) · **Amends:** tenet 3 (see "The tenet-3 exception")

## Context

Today the checker is 16 pure functions over block *attributes*, shown in the Accessibility panel of whichever block you happen to be looking at. It answers "is this modal configured correctly?" It cannot answer "where are my problems?", which is the only question a site owner with 200 pages actually has.

The owner's decision (2026-07-17) is to build a **full site scan**: every public post type including WooCommerce products and custom types, a centralised issues dashboard, ignore/dismiss with an audit trail, and a per-item status column in the admin lists.

That is a different product from the block checker, and it needs its decisions written down before any of it is built.

## Decisions

### 1. axe-core is the content rule engine. We do not write our own.

Content rules — alt text, heading order, contrast, form labels, ARIA validity — are a decade of accumulated edge cases. Reimplementing them would produce a worse engine that disagrees with every other tool a user runs, and **an accessibility tool nobody can reconcile with axe is worse than no tool**. axe-core is the de-facto standard: it is what Lighthouse, WAVE's engine peers, and our own e2e suite already use.

Licence checked before committing, not after: axe-core 4.12.1 is **MPL-2.0**, no source file carries the "Incompatible With Secondary Licenses" notice, and MPL §3.3 permits combining with a Secondary License (GPL) in a Larger Work. It is therefore distributable on WordPress.org. We keep the MPL attribution intact.

### 2. Our 16 block checks stay, alongside — they see what axe cannot.

axe reads rendered HTML. It cannot know that a dialog's *close button is switched off in the block settings*, or that *auto-advance is set to 2 seconds*, or that a mega panel *has no content behind a label*. Those are configuration and intent, visible only in block attributes. The two engines answer different questions and both belong in the dashboard, labelled by source.

This also preserves the single-source-of-truth rule that made ADR-004 necessary in the first place: our checks stay in JavaScript, unported, and the editor panel and the dashboard run the *same* `runChecks`. Two engines that disagree about your compliance would be worse than one that's slow.

### 3. Scanning happens in the browser, against a real rendered page in an iframe.

axe needs layout and computed styles — colour-contrast is meaningless without them. A detached DOM built from fetched HTML has no layout, so contrast checks would silently not run, which is the single most common real failure. So the scanner loads each URL into a same-origin hidden iframe and runs axe against that document.

Consequences accepted deliberately:

- The scan runs **only while the tab is open**, at roughly one page per second or two. Batched, resumable, cached, with honest progress ("Scanned 120 of 340") rather than a spinner. A scan is real work; saying so is better than pretending.
- It needs the front end to be **iframeable**. WordPress sets no `X-Frame-Options` on the front end, but security plugins do. When framing is blocked we must say exactly that, not report zero issues — **a scanner that reports "no problems" because it couldn't look is the most dangerous thing we could build.**

### 4. The scan sees the page as the logged-in admin. This is a known lie, and it must be labelled.

An iframe carries the admin's cookies, so the scanned page is the *admin's* view: the admin bar is in the DOM, and — our own doing — **Conditional Display shows logged-in-only content that a visitor would never receive**. We exclude `#wpadminbar`, and we state in the UI that results reflect the page as an administrator sees it. Scanning as an anonymous visitor is deferred, not solved; it needs a request path that carries no session, which the iframe cannot give us.

### 5. An issue's identity is a hash of its rule and its element — and an ignore dies when the content changes.

Ignore/dismiss needs to survive re-scans, so an issue needs a stable id. A CSS selector isn't one: it moves the moment anything above it changes. We fingerprint `rule_id + normalised element HTML`.

This means **editing the element re-raises the issue**, and that is correct rather than a limitation. An ignore is a human judgement about a specific piece of content ("this image is decorative, alt is intentionally empty"). Change the content and the judgement has to be made again. An ignore that silently carries over to different content is how a dismissed finding becomes a permanent blind spot.

### 6. Storage: a custom table for issues, post meta for the at-a-glance status.

The admin list column must be cheap on every list screen and ideally sortable, which means `post_meta` (`_ableblocks_a11y_status`, `_ableblocks_a11y_counts`). The issue rows themselves — potentially thousands, queried by rule, severity and post — are relational data and belong in a custom table with real indices, not in serialised meta.

That commits us to `dbDelta`, a schema version, an upgrade path, and honest uninstall cleanup. Recorded here so it is a decision rather than a discovery.

The ignore log (`who`, `when`, `why`) lives with the issue row. It is an audit trail: it is never overwritten, and dismissals record the user id, not just a flag.

### 7. Naming: no compliance claims. None.

The dashboard is **"EAA-aligned"**, never "EAA compliant". Findings cite their WCAG 2.2 / EN 301 549 criterion. The score is presented as *coverage of the automated checks*, never as a conformance grade, and the UI states plainly that automated testing catches only part of what matters.

This is not caution for its own sake. Automated tools catch a minority of real WCAG failures — our own five NVDA passes each found something no automated check did, and today's tests were green while the mega menu was destroying user content. **A dashboard that shows a green score to someone with a legal obligation, when we know the green means "the third we can automate", is the exact dishonesty this plugin exists to oppose.** Tenet 4 is Honest; this is where it costs us a nice-looking number.

## The tenet-3 exception

Tenet 3 — "don't compete with core, complete it" — killed our Tabs, Accordion, and standalone Menu blocks. It does not apply here, because core has no site-wide accessibility scan and shows no sign of building one.

But the honest version of the objection is not about core, it is about **Equalize Digital's Accessibility Checker**, which is mature, widely installed, and does very nearly this exact feature list. We are choosing to enter an occupied space with a free-in-full alternative. That is a deliberate exception to the *spirit* of tenet 3, made by the owner with the competitor named, and it is recorded here rather than left implicit — because quietly making an exception for the headline feature is precisely the inconsistency that ADR-006 caught us in with the Menu.

What we owe as a result: this only earns its place if it is *better on the axis we claim* — honest about coverage, exemplary in its own accessibility, and free. If it becomes a worse copy, tenet 3 says retire it.

## The dashboard must be exemplary

An inaccessible accessibility dashboard is the single most embarrassing thing we could ship. The results table gets real `<th scope>`, `aria-sort`, keyboard-operable filters and announced scan progress — patterns the Data Table block and `a11y-core`'s announcer already implement. It gets the same gates as every block: axe clean, keyboard pass, and a human screen-reader pass before it ships.

## Alternatives rejected

**Port the 16 checks to PHP and scan server-side.** Two implementations of the same rules, drifting. Rejected on credibility, and it doesn't help anyway — the content rules we actually need are axe's, and axe needs a browser.

**Fetch HTML and run axe against a detached DOM.** No layout, so contrast — the most common real failure — silently never runs. A scanner that quietly skips its most valuable check is worse than one that admits it can't run.

**Write our own HTML rules in PHP.** Same as above, plus a decade of edge cases we'd get wrong, and results nobody could reconcile with any other tool.

**WP-Cron background scanning.** Attractive (no open tab), but a cron job has no browser, so it lands back on one of the rejected options. Revisit only if a real headless option appears.

### 8. Which axe rule tags we run is itself a decision.

Spiked before writing this: running `runOnly: { type: 'tag', values: [ wcag2a, wcag2aa, wcag21aa, wcag22aa ] }` against a page with five planted failures found all five — including `color-contrast`, which proves layout is real. It did **not** flag a deliberate h2→h5 jump, because axe classes `heading-order` as *best-practice* rather than a WCAG tag.

That is the correct call by axe (heading order maps to 1.3.1 only by argument, not by letter) and the wrong outcome for a user. So we run the WCAG tags **plus a named allowlist of best-practice rules** we're willing to defend, each shown with its severity and its basis. What we will not do is run all of `best-practice` and present the noise as conformance findings.

## Consequences

- **560K of axe-core** ships in the plugin, loaded *only* on the dashboard screen — never on the front end, never on other admin pages.
- The scan's speed is bounded by page rendering, not by us. Large sites will take minutes. Cached results and resumable progress make that livable; nothing makes it fast.
- We now own a custom table, a schema version and an upgrade path.
- Every rule axe adds in a future version can raise new findings on unchanged content. That is correct — the standard moved — but the changelog has to say so, or it reads as our bug.
- Scope for v1 and what's deferred: [plan](../plans/free-tier-expansion.md) §1, to be rewritten against this ADR.
