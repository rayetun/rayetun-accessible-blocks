# Releasing to WordPress.org

Deployment to the WordPress.org SVN is automated with two GitHub Actions
workflows in `.github/workflows/`:

- **`deploy.yml`** — publishes a full release (plugin code) to SVN trunk + a
  version tag. Runs when you publish a GitHub Release.
- **`assets.yml`** — syncs the plugin-page art (`.wordpress-org/` banner, icon,
  screenshots) and the readme. Runs automatically when those files change on the
  default branch, or on demand.

## One-time setup

Add two repository secrets (**Settings → Secrets and variables → Actions → New
repository secret**):

| Secret | Value |
|---|---|
| `SVN_USERNAME` | Your WordPress.org account username (`rayetun`) |
| `SVN_PASSWORD` | Your WordPress.org password, or an [application password](https://wordpress.org/support/article/application-passwords/) |

## Cutting a release

1. Bump the version everywhere it appears (see
   `docs`/memory `ableblocks-versioning`): plugin header + `ABLEBLOCKS_VERSION`,
   `readme.txt` `Stable tag` + changelog, each block's `block.json`, the
   `package.json` files. Commit and push.
2. On GitHub, **Releases → Draft a new release**. Create a tag equal to the
   version number, e.g. `1.0.0` (no `v` prefix needed). Use the readme changelog
   entry as the notes. **Publish**.
3. `deploy.yml` runs: it installs, `npm run build`, packages the exact tested zip
   (via `npm run plugin-zip`), and commits it to SVN as version `1.0.0`. The
   deployed version is read from the readme `Stable tag`, so it always matches
   what the plugin advertises.

## Testing without deploying

Run **deploy.yml** manually (**Actions → Deploy to WordPress.org → Run
workflow**) with **dry-run** left on. It builds and packages but skips the SVN
commit, so you can confirm the build succeeds before a real release.

## Notes

- This is a monorepo: the plugin lives in `plugins/rayetun-accessible-blocks/`.
  The deploy workflow points `BUILD_DIR` at the unpacked, `files`-filtered zip so
  SVN receives only shippable files (never `node_modules`, tests, or config).
- `build/` is git-ignored and regenerated in CI, so it never needs committing.
