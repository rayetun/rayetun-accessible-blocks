# AbleBlocks — Development Workflow
### Companion to [accessible-blocks-pitch.md](accessible-blocks-pitch.md) · v1.0 (July 2026)

This is the operational doc: how the team builds, tests, releases, and maintains AbleBlocks (free) and AbleBlocks Pro. The pitch defines *what* and *why*; this defines *how*.

---

## 1. Repository & project structure

One **monorepo** (private, GitHub) holding both products and shared packages:

```
ableblocks/
├── plugins/
│   ├── ableblocks/              ← free plugin (deployed to WordPress.org SVN)
│   │   ├── ableblocks.php
│   │   ├── readme.txt
│   │   ├── uninstall.php
│   │   ├── blueprint.json       ← Playground live-preview config
│   │   ├── src/blocks/          ← block.json (apiVersion 3) + edit/save/view per block
│   │   ├── src/extensions/      ← conditional-display, checker, motion (free scopes)
│   │   ├── includes/            ← PHP (prefix: ableblocks_ / AbleBlocks_)
│   │   └── languages/
│   └── ableblocks-pro/          ← paid plugin (requires free; sold via Freemius/EDD)
│       ├── ableblocks-pro.php
│       └── src/ · includes/ · languages/
├── packages/
│   ├── a11y-core/               ← shared foundation: dialog, disclosure, roving tabindex,
│   │                              announcer, reduced-motion, focus-return
│   └── controls/                ← shared inspector controls & variation system
├── docs/
│   ├── acr/                     ← Accessibility Conformance Report per block, versioned
│   └── decisions/               ← ADRs (e.g. 001-caching-strategy.md, 002-commerce-platform.md)
├── e2e/                         ← Playwright + axe suites (run against both plugins)
└── .github/workflows/           ← CI pipelines (§5)
```

**Rules:**
- Pro **requires** free as its base; Pro contains zero duplicated block code. Pro hooks into free via documented filters/actions (`ableblocks_register_conditions`, etc.) — which doubles as our public extensibility API.
- No Pro code, Pro references, or locked-feature UI inside the free plugin beyond the single dismissible Pro tab (WP.org guideline safety).
- Prefixes: `ableblocks_` (functions/hooks/options), `AbleBlocks_` (classes), `ABLEBLOCKS_` (constants). Minimum 4 chars — compliant.
- Every markup-affecting change to a block includes a `deprecations` entry + fixture test in the same PR (pitch §7 policy).

## 2. Tooling (Phase 0 setup)

| Concern | Tool |
|---|---|
| Local env | `wp-env` (WP latest + WP minimum 6.7, PHP 7.4 + 8.4 matrices) |
| Build | `@wordpress/scripts` (wp-scripts) |
| PHP standards | PHPCS + WordPress-Extra + PHPCompatibilityWP |
| JS/CSS standards | wp-scripts lint (ESLint + Stylelint, logical-properties rule on) |
| Static a11y | eslint-plugin-jsx-a11y (editor UI) |
| Runtime a11y | axe-core via Playwright + Pa11y CI |
| E2E | Playwright (`@wordpress/e2e-test-utils-playwright`) |
| Unit | PHPUnit (PHP), Jest (JS) |
| WP.org compliance | Plugin Check (PCP) in CI — release-blocking |
| Perf | Lighthouse CI with per-block JS/CSS budgets |

## 3. Block development lifecycle (per block/extension)

Every block moves through these gates in order. **No gate is skippable.**

1. **Spec** — one-page issue: APG pattern cited, WCAG criteria in scope, attribute schema, free/Pro split, keyboard interaction table (every key, every state). Reviewed by lead.
2. **Foundation check** — does `a11y-core` already provide the primitives? If a new primitive is needed, build it in the package first, with its own tests.
3. **Build** — edit component (editor parity required: keyboard + SR operable *in* the iframed editor), save/render (semantic HTML first), `view.js` on the Interactivity API. `theme.json` inheritance before custom controls.
4. **Self-review checklist** — Definition of Done (§4) filled in on the PR template by the author.
5. **Automated gates (CI)** — lint, unit, e2e + axe scan (zero violations), Plugin Check, perf budget, deprecation fixtures pass.
6. **Manual a11y pass (a second person, never the author)** — full keyboard-only walkthrough (front end *and* editor), 200% zoom + 320px reflow, RTL spot-check.
7. **Screen-reader pass** — NVDA + Chrome (Windows) and VoiceOver + Safari (macOS) minimum. Findings filed as blockers.
8. **ACR entry** — write/update the block's conformance report in `docs/acr/`. A block without an ACR is not done.
9. **Merge.** A11y regressions found later are treated as P1 bugs, same as security.

## 4. Definition of Done (PR template checklist)

- [ ] Keyboard: every control reachable/operable; focus order logical; no traps; visible indicator ≥3:1
- [ ] SR: name/role/value correct; status changes announced; tested NVDA + VoiceOver
- [ ] Editor parity: block operable by keyboard/SR inside the editor (apiVersion 3, iframe)
- [ ] Targets ≥24px; drag/swipe has button alternative; no color-only meaning
- [ ] 200% zoom + 320px reflow OK; RTL OK; `prefers-reduced-motion` respected
- [ ] Contrast of defaults ≥4.5:1 / 3:1 (UI)
- [ ] Strings translatable; output escaped; inputs sanitized; nonce+capability on routes
- [ ] `deprecations` + fixtures for any markup change
- [ ] axe/Pa11y clean; Plugin Check clean; perf budget met
- [ ] ACR written/updated; user docs written/updated

## 5. CI pipelines (GitHub Actions)

**On every PR:** lint (PHPCS/ESLint/Stylelint) → unit (PHPUnit/Jest) → build → e2e + axe on wp-env (WP 6.7 & latest × PHP 7.4 & 8.4) → Plugin Check → Lighthouse budgets. Any failure blocks merge.

**Nightly (trunk):** full e2e matrix + **Gutenberg trunk canary** — run the suite against the Gutenberg plugin's latest to catch core changes (Tabs stabilization, Accordion changes) *before* they ship in a WP release.

**On release tag:** everything above + build artifacts → free: deploy to WordPress.org SVN via action (`10up/action-wordpress-plugin-deploy` or equivalent) → Pro: package + upload to Freemius/EDD → publish ACR updates + changelog.

## 6. Branching, versioning, releases

- `trunk` is always releasable; feature branches → PR → squash merge. No direct pushes.
- **SemVer** per plugin: breaking block markup or public filter changes = major; new blocks/features = minor; fixes = patch. Free and Pro version independently; Pro declares its minimum-required free version and free ships compat shims for one major back.
- **Cadence:** patch as needed; minor ~monthly; align a compatibility release with every WordPress major (within 2 weeks of RC, tested during beta).
- **Release checklist:** changelog + upgrade notice written → readme.txt validated → "Tested up to" bumped → Plugin Check clean → e2e green on new WP RC → ACRs current → tag.
- **Security releases:** fix privately, release immediately as patch, disclose in changelog after release. security@ contact published in readme.

## 7. QA matrix

| Layer | Coverage |
|---|---|
| WP | minimum (6.7) + latest stable + next RC during betas |
| PHP | 7.4 and 8.4 in CI; 8.1 spot-checks |
| Browsers | Chrome, Firefox, Safari, Edge — last 2 majors |
| AT (every release) | NVDA+Chrome, VoiceOver+Safari (macOS & iOS) |
| AT (major releases) | + JAWS+Chrome, TalkBack+Chrome (Android) |
| Themes | Twenty Twenty-Five/-Six (block) + one classic theme |
| Cache (Conditional Display) | WP Super Cache or W3TC + one host-level/CDN cache |
| Direction/locale | RTL (e.g. Arabic) walkthrough per minor release |
| Humans | Paid AT-user testing session per major release (budgeted, cited in marketing honestly) |

## 8. Standing cadences

- **Weekly:** triage (support forum, GitHub issues, Pro tickets). Free-forum SLA: first response ≤72h; Pro: ≤24h business days.
- **Per Gutenberg release (~2 weeks):** skim changelog for our territory (Tabs, Accordion, Navigation, Query, visibility controls); update pitch §10 risk register if anything moves.
- **Per WP major:** compatibility release (§6); re-verify core-hardening pack against core's current Accordion/Tabs markup.
- **Quarterly compliance watch (lead dev, 1–2h):** WP.org guideline diffs, Plugin Check new rules, EN 301 549 / WCAG / EAA-ADA enforcement news → update pitch §0/§10.
- **Quarterly business review:** installs, conversion rate, churn, support load per block → feeds Phase 2+ prioritization.

## 9. Phase 0 kickoff checklist (do these before the first block)

1. [x] Trademark/slug search for "AbleBlocks" — **cleared (July 2026)**
2. [ ] Reserve the name: wordpress.org slug via plugin submission draft, domain, socials
3. [ ] WordPress.org account with **2FA enabled** (mandatory for submission)
4. [ ] Monorepo scaffolded with tooling (§2) and CI (§5) green on a hello-world block
5. [ ] `a11y-core` package: dialog, disclosure, announcer, reduced-motion primitives + tests
6. [ ] ADR-001: Conditional Display caching strategy (pitch §7) written & approved — ship-blocker
7. [ ] ADR-002: commerce platform decision (Freemius default) executed end-to-end with a dummy product (checkout → license → update delivery)
8. [ ] ACR template designed; docs site + demo site skeleton up
9. [ ] `blueprint.json` proven in Playground
10. [ ] Team roles assigned: lead/reviewer, block devs, designated a11y reviewer (never the block's author), support owner
