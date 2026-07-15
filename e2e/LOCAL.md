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

```bash
export MSYS_NO_PATHCONV=1   # stop Git Bash mangling the leading-slash URL paths
export WP_BASE_URL=http://inclusio-dev.local
export WP_MENU_TEST_PATH=http://inclusio-dev.local/<page>/
export WP_MODAL_TEST_PATH=http://inclusio-dev.local/<page>/
npx playwright test --config e2e/playwright.config.js --reporter=line
```

## What this covers / doesn't

Covered headlessly: server render correctness, Plugin Check, axe (scoped to our
blocks), keyboard operation (Enter/Escape/focus-return), aria-expanded state,
mobile toggle. **Not** covered — still needs a human: real screen-reader output
(NVDA/VoiceOver announcements), 200%/320px manual sweep, RTL.
