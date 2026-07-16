# Running verification against LocalWP (no Docker)

This repo was verified against a LocalWP site (**inclusio-dev**, WordPress 7.0,
PHP 8.2) instead of `wp-env`, because this machine has no Docker. The plugin is
linked into the site with a directory junction, so a `npm run build` is picked up
live.

## One-time wiring

```bash
# Junction the built plugin into the Local site (no admin needed for junctions):
#   src : C:\Users\Rayhan\Desktop\Plugins\AbleBlocks\plugins\ableblocks
#   dst : C:\Users\Rayhan\Local Sites\inclusio-dev\app\public\wp-content\plugins\ableblocks
# (PowerShell) New-Item -ItemType Junction -Path <dst> -Target <src>
```

## WP-CLI without Local's shell

Local runs MySQL on a per-site port (see `~/AppData/Roaming/Local/sites.json` →
`services.mysql.ports.MYSQL`; was **10005**). `wp-config.php` uses `DB_HOST=localhost`,
which only resolves inside Local's shell, so pass an override that defines
`DB_HOST` before wp-config loads, and enable mysqli on the bundled PHP CLI:

```
php.exe -d extension_dir=<php>\ext -d extension=mysqli \
  wp-cli.phar --path=<site> --require=db-override.php <command>
```

`db-override.php`:
```php
<?php
define( 'DB_HOST', '127.0.0.1:10005' );
set_error_handler( function ( $n, $s ) { return false !== strpos( $s, 'already defined' ); }, E_WARNING );
```

Useful commands: `plugin activate ableblocks`, `plugin check ableblocks --format=csv`
(Plugin Check is installed on the site), `post create ...` to seed a test page.

## Playwright against the live site

The in-app browser can't open `.local` domains, but Playwright can. Seed a page
containing the blocks, then:

Each spec reads its own page path from the environment and skips nothing — an
unset path falls back to the wp-env default (`localhost:8888`) and fails with
`ERR_CONNECTION_REFUSED`, so set them all:

```bash
export MSYS_NO_PATHCONV=1   # stop Git Bash mangling the leading-slash URL paths
export WP_BASE_URL=http://inclusio-dev.local
export WP_MODAL_TEST_PATH=http://inclusio-dev.local/ableblocks-test/
export WP_SLIDER_TEST_PATH=http://inclusio-dev.local/ableblocks-slider-test/
export WP_TABLE_TEST_PATH=http://inclusio-dev.local/table-test/
export WP_PRICING_TEST_PATH=http://inclusio-dev.local/pricing-test/
export WP_QG_TEST_PATH=http://inclusio-dev.local/qg-test/
export WP_VIS_TEST_PATH=http://inclusio-dev.local/vis-test/
export WP_MOTION_TEST_PATH=http://inclusio-dev.local/motion-e2e/
npx playwright test --config e2e/playwright.config.js --reporter=line
```

`checker.spec.js` additionally needs `WP_ADMIN_USER` / `WP_ADMIN_PASS` /
`WP_CHECKER_POST_ID`; without them it skips (the 1 skipped in a normal run).

**Seed pages are throwaways, and must stay that way.** A test page that someone
has since edited in the editor will fail the run for reasons that have nothing to
do with the code — that has now happened twice. Re-seed into a page created for
the purpose (`motion-e2e` is seeded by `scratchpad/motion-seed.php`, which
updates in place on re-run) rather than editing a page you didn't create.

## What this covers / doesn't

Covered headlessly: server render correctness, Plugin Check, axe (scoped to our
blocks), keyboard operation (Enter/Escape/focus-return), aria-expanded state,
mobile toggle. **Not** covered — still needs a human: real screen-reader output
(NVDA/VoiceOver announcements), 200%/320px manual sweep, RTL.

**Also not covered: the editor bundle.** Every spec here loads a *front end* page
rendered by PHP from already-saved post content, so the whole suite stays green
even if `build/index.js` is stale, broken, or never built — which is exactly what
happened (see the `index` entry in `webpack.config.js` and its guard test,
`src/editor/build-entries.test.js`). Editor-side regressions need either that
unit guard or a real editor e2e; assume nothing here protects them.
