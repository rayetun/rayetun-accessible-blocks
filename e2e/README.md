# E2E tests (Playwright + axe)

Runs against a local `wp-env` instance (requires Docker):

```bash
npx wp-env start
npm run build
npx playwright test --config e2e/playwright.config.js
```

Every block gets a spec covering, at minimum: keyboard-only operation of every
control, axe scan with zero violations on a page containing the block, and the
block's specific WCAG behaviors (for the modal: Escape closes, focus returns to
trigger, backdrop toggle honored). Specs are gate 5 of the block lifecycle
(development-workflow.md §3).
