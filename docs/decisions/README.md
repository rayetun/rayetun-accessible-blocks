# Architecture Decision Records

One file per decision, numbered, never deleted (superseded ADRs get a note pointing forward).

| # | Decision | Status |
|---|---|---|
| [001](001-conditional-display-caching.md) | Conditional Display × page caching strategy | **Accepted 2026-07-16** — classifies conditions as privacy vs presentational; privacy renders are made uncacheable only when privileged, so anonymous caching survives. Corrects pitch §7(b): the proposed client re-check can't reveal, only hide, so it's dropped. Unblocks the extension. |
| 002 | Commerce/licensing platform for Pro | **Closed 2026-07-16 — not needed.** The plugin is free in full with no Pro tier (pitch §2 v3.0), so there is no cart, licence server, update server or VAT handling to build. Kept in the log because the decision to *not* need commerce is itself the decision. |
| 003 | Modal uses native `<dialog>`; markup/attribute schema is public API from 0.1.0 | Accepted 2026-07 — recorded in `src/blocks/modal/render.php` header and the deprecation policy (pitch §7) |
| [004](004-site-scan-architecture.md) | Site scan architecture — axe-core in the browser, our block checks alongside | **Accepted 2026-07-17** — full site scan of every public post type. axe-core (MPL-2.0, GPL-compatible; licence verified) is the content engine; our 16 block checks stay in JS and cover configuration axe can't see. Scans run in a same-origin iframe because contrast needs real layout. No compliance claims: "EAA-aligned", never "EAA compliant". Records a deliberate tenet-3 exception — Equalize Digital occupies this space. |
| [005](005-query-filtering-server-side.md) | Query filtering moves server-side, driven by the URL | **Accepted 2026-07-17** — facet state lives in query args; the facet UI is a real GET form, so filtering works with no JS; `render.php` is the single rendering path; core's interactivity-router swaps the results. No custom REST endpoint — the URL is the API. The router doesn't touch focus, so focus and the count announcement stay ours. |
| [006](006-menu-extends-core-navigation.md) | The mega menu extends core Navigation; the standalone Menu block is dropped | **Accepted 2026-07-16** — our Menu duplicated `core/navigation`, couldn’t be a main menu in classic themes, and violated tenet 3 (the rule that killed Tabs/Accordion). Removed outright: nothing shipped, so nothing to migrate. |

## Template

```md
# ADR-NNN: Title
Status: Proposed | Accepted | Superseded by ADR-MMM · Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```
