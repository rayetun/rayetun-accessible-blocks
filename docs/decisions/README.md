# Architecture Decision Records

One file per decision, numbered, never deleted (superseded ADRs get a note pointing forward).

| # | Decision | Status |
|---|---|---|
| [001](001-conditional-display-caching.md) | Conditional Display × page caching strategy | **Accepted 2026-07-16** — classifies conditions as privacy vs presentational; privacy renders are made uncacheable only when privileged, so anonymous caching survives. Corrects pitch §7(b): the proposed client re-check can't reveal, only hide, so it's dropped. Unblocks the extension. |
| 002 | Commerce/licensing platform for Pro | **Closed 2026-07-16 — not needed.** The plugin is free in full with no Pro tier (pitch §2 v3.0), so there is no cart, licence server, update server or VAT handling to build. Kept in the log because the decision to *not* need commerce is itself the decision. |
| 003 | Modal uses native `<dialog>`; markup/attribute schema is public API from 0.1.0 | Accepted 2026-07 — recorded in `src/blocks/modal/render.php` header and the deprecation policy (pitch §7) |
| 004 | Checker scan architecture — one source of truth for the rules (JS) vs. a PHP port for server-side scanning | **TODO — write before the Checker Dashboard** ([plan](../plans/free-tier-expansion.md) §1) |
| 005 | Query filtering moves server-side — REST contract, meta allowlisting, caching, focus/announcement on result replacement, URL state | **TODO — write before Query Facets** ([plan](../plans/free-tier-expansion.md) §2) |
| [006](006-menu-extends-core-navigation.md) | The mega menu extends core Navigation; the standalone Menu block is dropped | **Accepted 2026-07-16** — our Menu duplicated `core/navigation`, couldn’t be a main menu in classic themes, and violated tenet 3 (the rule that killed Tabs/Accordion). Removed outright: nothing shipped, so nothing to migrate. |

## Template

```md
# ADR-NNN: Title
Status: Proposed | Accepted | Superseded by ADR-MMM · Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```
