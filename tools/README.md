# WordPress.org plugin assets (sources)

The **listing** assets in `.wordpress-org/` are for the plugin directory. They are **not** part
of the plugin zip — on WordPress.org they live in the SVN repo's top-level
`/assets/` folder (a sibling of `/trunk/` and `/tags/`), not inside `/trunk/`.

| File | Purpose |
|---|---|
| `icon-256x256.png` | Plugin icon (retina) — accessibility figure in a brand block |
| `icon-128x128.png` | Plugin icon (standard, shown in the plugin list) |
| `banner-1544x500.png` | Header banner (retina) |
| `banner-772x250.png` | Header banner (standard) |
| `icon.svg` / `banner.svg` | Vector sources, for future edits |

Brand: deep violet `#5b21b6` (AAA on white), gradient to `#7c3aed`.

**To deploy:** copy the PNGs into the SVN `/assets/` directory, or — if using
the `10up/action-wordpress-plugin-asset-update` GitHub Action — this
`.wordpress-org/` folder is synced automatically on release.

To regenerate: `ASSETDIR="$PWD/.wordpress-org" node tools/render-assets.js` (Playwright screenshots
the SVG at each exact pixel size).
