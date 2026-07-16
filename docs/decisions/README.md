# Architecture Decision Records

One file per decision, numbered, never deleted (superseded ADRs get a note pointing forward).

| # | Decision | Status |
|---|---|---|
| [001](001-conditional-display-caching.md) | Conditional Display × page caching strategy | **Accepted 2026-07-16** — classifies conditions as privacy vs presentational; privacy renders are made uncacheable only when privileged, so anonymous caching survives. Corrects pitch §7(b): the proposed client re-check can't reveal, only hide, so it's dropped. Unblocks the extension. |
| [002](002-commerce-platform.md) | Commerce/licensing platform for Pro | **TODO — Freemius is the default unless argued otherwise** (pitch §2) |
| 003 | Modal uses native `<dialog>`; markup/attribute schema is public API from 0.1.0 | Accepted 2026-07 — recorded in `src/blocks/modal/render.php` header and the deprecation policy (pitch §7) |
| 004 | Checker scan architecture — one source of truth for the rules (JS) vs. a PHP port for server-side scanning | **TODO — write before the Checker Dashboard** ([plan](../plans/free-tier-expansion.md) §1) |
| 005 | Query filtering moves server-side — REST contract, meta allowlisting, caching, focus/announcement on result replacement, URL state | **TODO — write before Query Facets** ([plan](../plans/free-tier-expansion.md) §2) |

## Template

```md
# ADR-NNN: Title
Status: Proposed | Accepted | Superseded by ADR-MMM · Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```
