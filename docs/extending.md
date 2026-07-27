# Extending AbleBlocks (add-on / Pro blueprint)

The free plugin ships on WordPress.org and must stay fully functional (Guideline
5 — no trialware). Any paid tier is a **separate add-on plugin**, sold off-site,
that *adds* to the free plugin through the seams below. Nothing in the free
plugin is ever locked behind a paywall.

This doc is the map: the extension points that exist today, and the ones a
future add-on will want. It is **not** a promise to build Pro — it's so that
when we do, it's a clean plugin that hooks in, not a fork.

## How an add-on attaches

- Detect the free plugin: `defined( 'ABLEBLOCKS_VERSION' )` and version-gate.
- Load after it (`plugins_loaded`, later priority) so its hooks are registered.
- Register its own blocks / REST routes / scripts as usual; hook the seams below.

## Seams that exist now

| Seam | Type | Enables | Where |
|---|---|---|---|
| `ableblocks_manage_capability` | PHP filter | **Role-based permissions** — who can run scans and dismiss issues (default `manage_options`). | `class-ableblocks-scan-rest.php::can_scan()` |
| `ableblocks.editorChecks` | JS filter (`@wordpress/hooks`) | **Extra editor checks** — e.g. WooCommerce-specific rules. Return `[ ...checks, myRule ]`; each rule is `{ id, block, level, title, message, run }`. Applied per-call and reflected in `getCheckedBlocks()`, so add-on blocks get the checker HOC automatically. | `src/editor/checks.js` |

Example (add-on JS):

```js
wp.hooks.addFilter( 'ableblocks.editorChecks', 'my-addon/woo', ( checks ) => [
	...checks,
	{
		id: 'woo-swatch-label',
		block: 'woocommerce/product-collection',
		level: 'warning',
		title: 'Variation swatches need labels',
		message: '…',
		run: ( { attributes } ) => /* … */ false,
	},
] );
```

## Seams to add when Pro work starts (planned, not built)

Each maps to a feature from the Pro plan (see the `ableblocks-pro-plan` memory).
Add them **in the free plugin** as no-op extension points when that Pro feature
is built — keep the free behaviour identical.

- **Dashboard tabs** (multisite dashboard, branded-report tab): refactor the
  hardcoded nav in `src/admin/dashboard/App.js` to a data-driven list run
  through a JS filter, e.g. `applyFilters( 'ableblocks.dashboard.tabs', tabs )`,
  each `{ key, label, render }`. (Deferred now to avoid a risky refactor.)
- **Report export formats** (branded PDF, VPAT scaffold): the report reads the
  stored scan (`AbleBlocks_Scan_Store`) which an add-on can already query. Add
  `do_action( 'ableblocks_report_formats', $data )` / a `admin-post` hook so an
  add-on can register additional export buttons/endpoints alongside HTML + CSV.
- **Server-side scan rules** (Woo cart/checkout flow scanning): the scan runs
  axe in the browser; a PHP filter on the page list / a JS filter on the axe run
  config would let an add-on target specific flows.
- **Regression alerts / Slack**: the scan-history store
  (`class-ableblocks-scan-history.php`) already snapshots per scan. Add
  `do_action( 'ableblocks_scan_recorded', $snapshot, $previous )` so an add-on
  can diff and notify (email/Slack/webhook). The free plugin keeps its email
  summary; the add-on adds the regression/diff + channels.
- **VPAT generation**: distinct from the free *coverage report* (which states in
  bold it is **not** a VPAT). A Pro generator would build a VPAT/ACR-format
  draft from the stored findings for a human to complete — never auto-issued.

## Non-negotiables for any add-on

- **Never** move a free feature behind the paywall.
- **No AI-generated alt text.** The plugin's credibility rests on *not* guessing
  what an image means. AI may only ever produce clearly-labelled *drafts a human
  must edit*, and never for alt text. (See the `ableblocks-pro-plan` memory.)
- The free plugin may show at most **one** dismissible link to the add-on
  (Guideline 11) — no nags, no locked UI.
