# ADR-006: The mega menu extends core Navigation; our standalone Menu block is dropped

**Status:** Accepted · **Date:** 2026-07-16 · **Supersedes:** the standalone `ableblocks/menu` + `ableblocks/menu-item` blocks and the Menu entry in [accessible-blocks-pitch.md](../../accessible-blocks-pitch.md) §5 Tier 1

---

## Context

The question that triggered this, from the project owner: *"Why are we building the mega menu as a block? How will a user use it as their main menu?"*

The honest answers were bad:

- **Block theme:** replace core Navigation inside the Header template part via the Site Editor. It works — but the user abandons core's reusable navigation entity (`wp_navigation`), so a menu placed in the header no longer shares anything with one in the footer. Each placement is a separate inline copy.
- **Classic theme:** *you can't.* The header is `wp_nav_menu()` in PHP. Our block only lives in post content, which is not a main menu.

So the block could not do the job its own pitch entry claimed ("this is our headline block; menus are where incumbents fail hardest").

Worse, the premise was shaky. The pitch justified the Menu with "hover-only navigation — the #1 keyboard failure on the web." That failure belongs to **page builders** (Elementor, Divi, GutenKit), **not to core**: `core/navigation-submenu` already ships a real `<button>` with `aria-expanded`. We were beating a villain core had already dealt with, while duplicating the thing core does well.

That makes the Menu block a direct violation of **our own tenet 3 — "Don't compete with core, complete it"** — the exact rule used to kill our Tabs and Accordion blocks (§0). It was applied there and not here, because the Menu was the headline. That was inconsistent, and the owner's question caught it.

Two facts make the correction urgent rather than academic:

1. **The plugin is free and unfunded** (§2, v3.0). Scope discipline is now literally the maintenance budget. Owning a parallel navigation system forever — item management, placement, mobile, RTL, every WP release — is the single most expensive thing we could keep for the least strategic return.
2. **We are at 0.1.0 and have never submitted.** No users, no deprecations, no migrations, no support threads. **This change will never be cheaper than it is today**, and it gets more expensive every day after release.

### What the ecosystem and core are doing

Mega menus remain plugin territory in 2026 — core's Navigation still has no native mega menu, so **the niche is real**. But every block-editor mega menu solves it by *extending* core Navigation, not replacing it: [Viget's Mega Menu Block](https://github.com/vigetlabs/mega-menu-block) ("allows any blocks to be added as children of Navigation items, similar to the core Submenu block"), [Getwid Mega Menu](https://wordpress.org/plugins/getwid-megamenu/), Gutenify. Core itself has an open proposal to absorb this: [Gutenberg #61021](https://github.com/WordPress/gutenberg/issues/61021), *"Enhancing the Navigation Block to Support Mega Menu Creation."*

We were entering a real niche through the wrong door.

## Decision

1. **Drop `ableblocks/menu` and `ableblocks/menu-item`.** Removed outright, not deprecated — nothing has shipped, so there is nothing to migrate.
2. **Ship `ableblocks/mega-menu`: a block that lives *inside* `core/navigation`**, alongside core's own navigation links. It renders a nav item plus a disclosure-controlled panel containing arbitrary blocks.
3. **Insertion:** filter `core/navigation`'s `allowedBlocks` (via `blocks.registerBlockType`) to admit ours. Core restricts its children by design; this is the standard way in.
4. **Interactivity is ours, not core's.** The panel uses our own Interactivity store and the disclosure logic already written and NVDA-verified for the Menu block. Hooking core's `core/navigation` store would couple us to internals that shift (the same reasoning that kept us off the experimental Tabs store, §0).
5. **The mega panel is content, not a menu** — carried forward from the [free-tier plan](../plans/free-tier-expansion.md) §3. No `role="menu"`/`menuitem`: those promise application-menu keyboard semantics a panel of links and images cannot honour.
6. **Where core Navigation is weak, patch core.** Upstream fixes are worth more to us than a competing implementation, and §9 already counts them as public proof-of-competence.

### Consequences

**Good**

- It can actually be the main menu: users add a mega panel to the Navigation block **already in their header**, keeping core's reusable menu entity and everything they've built.
- We stop owning a navigation system. Given an unfunded plugin, this is the difference between a maintainable scope and an unpaid second job.
- On-strategy at last: completing core instead of competing with it, consistent with how Tabs and Accordion were handled.
- If core adopts #61021, we're positioned as an enhancement to the thing that won — not roadkill.

**Bad / accepted**

- **Classic themes are still unserved.** Neither our block nor core Navigation can reach a `wp_nav_menu()` header; that needs a different architecture (hooking `wp_nav_menu`, as Max Mega Menu does). Out of scope — accepted, and honestly it was never solved by the block either.
- **We depend on core Navigation's markup and behaviour.** Mitigated by owning our panel's interactivity and by the nightly Gutenberg-trunk canary already in CI (workflow §5).
- **Work is discarded** — but not wasted. The disclosure pattern, `a11y-core`, the ACR and the screen-reader protocol all transfer directly; the mega panel reuses the exact logic NVDA already signed off.
- Core Navigation's own accessibility is now partly our surface. Where it falls short, we file upstream rather than fork.

## Follow-ups

- Remove the blocks, their ACR, e2e spec and checker rules; retarget the checker's menu rules at the mega-menu block.
- Rewrite pitch §5 Tier 1: the headline is no longer "our Menu block" but "the mega menu core doesn't have."
- New ACR for `ableblocks/mega-menu`, and a fresh gate-7 screen-reader pass — the disclosure logic is inherited and proven, but its new home inside core's markup is not.
