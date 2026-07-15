# AbleBlocks (monorepo)

Accessible-first interactive blocks for the WordPress block editor, built to WCAG 2.2 AA.

- **Plan / spec:** [accessible-blocks-pitch.md](accessible-blocks-pitch.md)
- **Process:** [development-workflow.md](development-workflow.md)

## Layout

| Path | What |
|---|---|
| `plugins/ableblocks/` | Free plugin (WordPress.org) |
| `packages/a11y-core/` | Shared accessibility primitives (announcer, roving tabindex, disclosure, reduced-motion, focusables) |
| `docs/acr/` | Accessibility Conformance Reports, one per block |
| `docs/decisions/` | Architecture Decision Records |
| `e2e/` | Playwright + axe end-to-end tests (runs against wp-env) |

## Getting started

```bash
nvm use            # Node 24
npm install
npm run build      # builds plugins/ableblocks → build/
npm run start      # watch mode
npm run test:unit  # a11y-core unit tests
npx wp-env start   # local WP (requires Docker)
```

## Rules that block merge

Accessibility regressions are treated like failing builds. See the Definition of Done in [development-workflow.md](development-workflow.md) §4.
