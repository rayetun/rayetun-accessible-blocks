# Plan: Live Preview, public demo site, and new listing screenshots

**Status:** Proposed · **Date:** 2026-12-08 · **Plugin:** RayEtun Accessibility Toolkit – WCAG Checker & Accessible Blocks (slug `rayetun-accessible-blocks`; 1.0.0 live on WordPress.org)

**Playbook:** the `wp-plugin-directory-guidelines` skill — `references/live-preview-blueprints.md`,
`references/demo-site.md`, `references/listing-screenshots.md` and `scripts/listing-screenshots/`.
That workflow was used end to end on PixelVault (blueprint), Etu Blocks (demo site + 16 shots) and the
Accessible Events Calendar (screenshot kit). This plan applies it to this plugin.

---

## 0. Decisions (owner, 2026-12-08)

- **Demo subdomain:** `https://accessible-blocks.rayetun.com`
- **Live Preview `landingPage`:** the Accessibility dashboard (`/wp-admin/admin.php?page=ableblocks-accessibility`).
  The seed adds the labelled example page with real problems so one click on **Scan site** finds issues.
- **Testimonial faces:** AI-generated portraits with fictional names (prompt approved by the owner first).
- **Mega Menu:** yes. It goes in the demo site's real header navigation.
- **Screenshot order:** toolkit first (table in §3 Phase 4).
- **Rename (done on `release/1.0.1`, ships in 1.0.1):** display name
  **RayEtun Accessibility Toolkit – WCAG Checker & Accessible Blocks**, slug and URL unchanged.
  Tags: `accessibility, accessibility audit, accessibility checker, ada, web accessibility`.
  Short description: *Check and improve your whole site's accessibility: editor checks, a WCAG 2.2 site
  scan, a front-end inspector and reports. Plus 15 accessible blocks.* Description now leads with the toolkit.
  In the plugin, the whole product is "RayEtun Accessibility Toolkit"; the block inserter category, the
  pattern category and the finding-source label stay "RayEtun Accessible Blocks". Banner flipped to
  "Accessibility Toolkit + Accessible Blocks".
- **Plugin Check on the renamed build:** one WARNING, `trademarked_term` "wc", which is a substring
  false positive from "WCAG" (the check's source marks `wc` as allowed with a warning). "Tested up to"
  raised to 7.2; confirm on 7.2 during the Playground tests (Phase 2).

---

## 1. The idea: one seed, two targets, one set of screenshots

```
tools/demo-setup/seed.php                      ← the whole demo, real PHP (php -l clean)
tools/demo-setup/rayetun-accessible-blocks-demo-setup.php
                                               ← one-off setup plugin for the subdomain (Tools → Build the demo)
tools/demo-assets/faces/*.jpg                  ← small AI-generated avatars, loaded from raw.githubusercontent
tools/build-blueprint.php                      ← embeds seed.php into the blueprint with json_encode
.wordpress-org/blueprints/blueprint.json       ← GENERATED → SVN assets/blueprints/ → Live Preview button
design/screenshots.html + tools/render.js      ← screenshot layouts in the banner's style → 1600×1000 PNGs
```

- **Live Preview** (WordPress Playground, logged-in admin in a sandbox) and the **public demo site**
  (anonymous visitors on the subdomain) run the same `seed.php`. An `ABLEBLOCKS_DEMO_PUBLIC` constant
  swaps admin-only buttons ("Edit this page", "Run a scan") for public ones ("Get it free", "Try it in
  the Live Preview"). No admin link ever appears on the public page.
- **Screenshots** come from those two places, so no local site, mu-plugin or password is needed:
  front-end shots from the demo site, admin/toolkit shots from Playground.
- `/tools` and `/design` go in `.distignore`; none of it ships in the plugin zip.

---

## 2. Found while planning (fix regardless)

1. **Dev files are public on SVN.** `assets/render-assets.js` and `assets/README.md` are served from
   `plugins.svn.wordpress.org/rayetun-accessible-blocks/assets/` (HTTP 200), because everything in
   `.wordpress-org/` is mirrored there. **Done on `release/1.0.1`:** both moved to `tools/`; only listing assets and `blueprints/blueprint.json` belong in that folder.
2. **Block CSS goes stale after updates (affects every user).** All 18 `block.json` files say
   `"version": "1.0.0"`, WordPress uses that as the stylesheet `?ver=`, and there is no
   `block_type_metadata` filter. After the next update, browsers and page caches keep the old block CSS.
   Fix once with a filter that sets our blocks' `version` to `ABLEBLOCKS_VERSION` (skill: demo-site.md §8).
   Needs a release → ship in **1.0.1**. **Done on `release/1.0.1`.**
3. **Found by scanning the demo in Playground (all fixed on `release/1.0.1`):**
   - **Muted text failed contrast on themes with lighter body text** (Ipsum, Playground's default).
     Nine rules dimmed real text with `opacity` (countdown labels, hotspot list heading, mega-menu rail
     title and descriptions, Query Grid date/meta, filter legend, search label, empty message). Removed;
     decorative icons keep theirs.
   - **Motion entrances were reported as contrast failures.** Text below the fold is still at opacity 0
     when axe runs. The site scan and the front-end inspector now reveal armed entrances first
     (`src/shared/reveal-motion.js`, unit-tested).
   - **A Products carousel made the whole page scroll sideways.** The cards' screen-reader text is
     absolutely positioned and escaped the scroller from off-screen cards (+511px at 1440px). The
     carousel viewport is now the containing block.

---

## 3. Phases

### Phase 1 — The seed (`tools/demo-setup/seed.php`) · no subdomain needed

**Status (2026-12-09): built and tested in Playground (WordPress 7.2, theme Ipsum).** 179 blocks on the
landing page, 0 invalid; menu, header, footer, example page and posts all valid. The scan runs inside
Playground and SQLite returns real totals. With the 1.0.1 build: 0 errors and 0 warnings on the demo
page and every post (one core skip-link notice); the example page shows its planned axe and block-check
findings. No sideways scroll at 1440px or 375px. Faces: generated and committed; they load once
pushed to main.

**Redesign (2026-12-09), after the owner found the first version too plain.** Typeface Atkinson
Hyperlegible Next (Braille Institute, OFL), downloaded once into the site's fonts folder. Deep-violet
ink and night bands, lavender tint, pass-green only for passes, a yellow-and-ink focus ring that the
hero's "Scan of this page" card also wears. Keycaps (`<kbd>`) wherever a key is named. Left-aligned
section heads, a sample dashboard window with a Data Table, blocks shown on stages with their keys,
a night band for the countdown. All styling lives in the theme's global styles (Additional CSS plus
button colours and the font), so it is editable and removable like any site style. The seed also
empties theme parts that are only an icon-only search (Ipsum's sticky search bar), whose WordPress 7.2
markup fails button-name and aria-hidden-focus on every page. Re-verified in a fresh Playground: 222
blocks, 0 invalid; header/footer valid; demo page and posts 0 errors, 0 warnings.

One landing page built from the plugin's own blocks (core blocks only for the hero, spacers and FAQ):

1. **Hero** — CC0 photo with a dark overlay, eyebrow, H1, one sentence, two CTAs.
2. **Proof row** — only true numbers: 15 blocks · WCAG 2.2 AA · 0 jQuery · free, plus our own
   **Table of Contents** block as the on-page index.
3. **Interactive** — Modal, Video Popup (no YouTube request until clicked), Before/After, Image Hotspot.
4. **Carousels** — Slider, Products, Testimonials.
5. **Content** — Data Table (sortable), Pricing Table, Countdown, Product Card, Testimonial.
6. **Query Grid** — with ~6 seeded posts and categories so the filters do something.
7. **Works on every block** — Motion and Conditional Display, explained in one line each.
8. **The toolkit** — what the editor panel, site scan, inspector, alt-text editor and report do.
   Live Preview: buttons straight to the dashboard and the scan. Public site: "Try it in the Live Preview".
9. **Every block at a glance** — our Data Table listing all 15 blocks and their ACR status.
10. **FAQ** (core Details) and a closing CTA band.

Plus, **Live Preview only:** a clearly labelled *"Example page with accessibility problems"* (an image
with no alt text, low-contrast text, a skipped heading level) so the first scan finds real issues instead
of an empty dashboard.

Rules from the skill: idempotent option guard, guard on our classes, never fatal; use the plugin's own API
(re-run `AbleBlocks_Scan_Store::install()` in case activation didn't fire); act as an admin before saving
markup; store **https** URLs; serialize with `serialize_block_attributes()` + `wp_slash()`; copy core block
HTML from `wp.blocks.serialize()`; `%PLACEHOLDER%`-style tokens; hide the page title; delete sample
content; flush caches; then open the page in the editor and confirm **0 invalid blocks**.

**Images, honestly sourced:** CC0 photos from the WordPress Photo Directory API (hero, carousel, products,
posts, hotspot map), a GD greyscale copy for Before/After, **AI-generated faces with fictional names** for
testimonials (committed under `tools/demo-assets/faces/`), every download with a local fallback, and a
footer line: *"The people and reviews shown are fictional samples."* No invented review counts or scores.

### Phase 2 — Blueprint + Live Preview · no subdomain needed

- `tools/build-blueprint.php` → `.wordpress-org/blueprints/blueprint.json`: `installPlugin` (slug
  `rayetun-accessible-blocks`, activate), `login`, `features.networking: true`, `runPHP` with the seed.
  **No `phpExtensionBundles`** (deprecated; the official example is outdated).
- Validate with ajv (`validateSchema:false`).
- Test locally through the redirector page (Playground; no push needed). Check on screen: the scan runs
  inside Playground, the dashboard shows real totals (SQLite, not MySQL — verify our scan-store queries),
  no empty states, no PHP notices.

### Phase 3 — Public demo site on the subdomain · needs your subdomain

**Status (2026-12-09): built.** WordPress 7.2, theme Ipsum (switched from Twenty Twenty-Five to match
the tested design), toolkit 1.0.0 from WordPress.org, site title "RayEtun Accessibility Toolkit". The setup
plugin was zipped in the browser from the pushed `release/1.0.1` branch, run once, and is now
**deactivated** (not deleted, see below). Checks: 220 blocks, 0 invalid; header and footer valid; fonts
load; the site scan finds only the core skip-link `region` notice on the six posts. Open until 1.0.1:
- the carousel overflow (page scrolls sideways at 1440 and 375) and one `color-contrast` error on the
  Image Hotspot list heading are both 1.0.0 bugs fixed in 1.0.1; re-check once the site updates;
- the testimonial faces load from `main`, so the demo shows the fallback avatars until `release/1.0.1`
  is merged. Then reactivate the setup plugin, **Run again** with "Rebuild" ticked, deactivate, and delete it;
- `static.cloudflareinsights.com` loads on every page (Cloudflare Web Analytics on the host), which a
  page saying "no tracking" should not have. The owner switches it off in Cloudflare.

The readme now links the demo; it goes public with the 1.0.1 release.

1. You: WordPress installed on the subdomain (default block theme is fine) and **you log in in the
   built-in browser pane** — I never type your password.
2. Install the plugin from WordPress.org via REST; upload and activate the setup plugin; **Build the demo**.
3. Finish the site: logo + title + section menu + "Download free" button in the header (option: show our
   **Mega Menu** in the real site navigation), a real footer (Get the plugin · Live Preview · Support ·
   GitHub · fictional-samples note), plugin icon as logo and favicon. Only replace theme parts that are
   still untouched.
4. Verify like a visitor: 375px with no horizontal scroll, no third-party requests before a click,
   contrast on every accent pairing, 0 invalid blocks.
5. Deactivate the setup plugin (you delete it). Add to the readme: *"👉 See the live demo — a complete
   landing page built only with this plugin."*

### Phase 4 — Listing screenshots · needs Phases 2 and 3

Use the skill's kit (`capture.js`, `tidy.js`, `screenshots.html`, `render.js`; puppeteer-core 24.43 and
Chrome are already here). All shots **1600×1000**, in the banner's palette (violet `#6d28d9 → #40157f`,
accents `#c4b5fd` / `#e9d5ff`), a headline plus one plain sentence each, the demo subdomain in the address
bar, alternating backgrounds with a dark one about every third shot. No comparisons, no Pro features.

Proposed set (toolkit-forward, since the toolkit is the differentiator):

| # | Shot | Source |
|---|---|---|
| 1 | Demo landing page hero + blocks | demo site |
| 2 | Accessibility dashboard after a real scan (totals, mix, trend, worst-first) | Playground |
| 3 | Front-end inspector outlining issues, with the contrast-fix suggestion | Playground |
| 4 | In-editor Accessibility panel on a block | Playground |
| 5 | Per-page findings | Playground |
| 6 | Alt-text audit and bulk editor | Playground |
| 7 | Exported accessibility report | Playground |
| 8 | Carousels — Slider, Products, Testimonials | demo site |
| 9 | Interactive — Modal, Video Popup, Before/After | demo site |
| 10 | Image Hotspot + Table of Contents | demo site |
| 11 | Data Table, Pricing Table, Countdown | demo site |
| 12 | Phones at 390px | demo site |

Rewrite `== Screenshots ==` to exactly one caption per file, in order. Look at every raw capture and every
final PNG before committing. Capture bugs get logged and fixed, not hidden.

### Phase 5 — Release 1.0.1 and switch the Live Preview on

- 1.0.1 = the `block_type_metadata` cache-busting fix + anything Phases 1–4 turn up.
- **Bundle the assets into this release.** The release deploy syncs `.wordpress-org/` (blueprint,
  screenshots, the cleanup) and the readme together. It also avoids the asset-update workflow refusing
  ("Other files have been modified") once trunk code is ahead of SVN.
- After it lands: `curl` SVN for `assets/blueprints/blueprint.json` and the new screenshots, and confirm
  `assets/render-assets.js` is gone.
- **Wait for indexing.** A valid blueprint shows "Missing or invalid blueprint.json file" for a while,
  then works. Don't re-commit; each commit restarts the wait. Every future release re-triggers it and the
  public button disappears until re-indexing finishes.
- You test with the committer-only **Test Preview**, then switch the preview to **public** in the
  plugin's Advanced view (your account setting).
- Update the demo site to 1.0.1 (upload → "Replace current with uploaded" if the update API lags).

---

## 4. Order and what can run in parallel

- **Now, while you set up the subdomain:** Phase 1 (seed), Phase 2 (blueprint + local Playground tests),
  and the two fixes in §2. The cache-busting fix touches plugin code only, so it can run alongside.
- **When the subdomain is ready:** Phase 3, then Phase 4.
- **Last:** Phase 5.

---

## 5. Risks

- **The scan inside Playground.** It scans pages in iframes with axe; if it can't run in the sandbox,
  the Live Preview lands on the demo page instead of the dashboard.
- **SQLite.** Our scan-store queries must work on Playground's SQLite; a broken query usually shows as
  zeros, not an error. Check on screen.
- **Indexing delays** after every commit to the blueprint and after every release (above).
- **CDN caching** on the demo host can serve stale block CSS until 1.0.1; captures can rewrite `?ver`.

---

## 6. Done when

- [ ] Live Preview button is public and lands somewhere useful with no empty states.
- [ ] Demo subdomain is live, linked from the readme, passes the 375px / requests / contrast / 0-invalid checks.
- [ ] 12 new screenshots at 1600×1000, captions in order, on SVN.
- [ ] 1.0.1 released with cache-busting block CSS; `render-assets.js` and `README.md` no longer public on SVN.
- [ ] Setup plugin deactivated and deleted from the subdomain.
