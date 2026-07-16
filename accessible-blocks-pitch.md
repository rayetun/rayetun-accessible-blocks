# AbleBlocks — Accessible-First Block Library
### Product plan & WCAG 2.2 AA build spec — v3.0 (July 2026)
**Working name:** AbleBlocks – Accessible Blocks for the Block Editor · **Standard:** WCAG 2.2 Level AA · **Audience:** internal dev team · **Model:** **Free. All of it. No Pro tier, no paywall, no upsell.** · **Companion doc:** [development-workflow.md](development-workflow.md)

---

## 0. What changed (read this first)

**v3.0 (Jul 2026) — the model is settled: everything is free.** There is no Pro tier and no paid features. v2.0's freemium pivot is reverted; v1.0's original instinct — *"WordPress.org, free, no paywall… a brand investment, not a revenue play"* — was right, and this is a contribution to the WordPress community rather than a product to sell. Everything already shipped stays; nothing gets gated retroactively or otherwise. §2 replaces the old free/Pro split. The practical consequences (what funds the maintenance, what "winning" means now) are stated honestly there and in §9 rather than left implied.

The v2.0 revision notes below are kept because their **technical** findings still hold — only the business model changed:

1. **Core absorbed part of our Tier 1.** WordPress 6.9 shipped a core Accordion block (now stabilizing), WordPress 7.0 (May 2026) shipped Breadcrumbs, Icon, and **viewport-based show/hide controls**, and a core Tabs block is on the 7.1 roadmap (~Dec 2026). We no longer build standalone Tabs or Accordion blocks — we **harden the core ones** instead. We also drop "device" from Conditional Display; core owns it now.
2. **Our "signature differentiator" already exists.** The *Block Accessibility Checks* plugin (v3.0, Jan 2026) does in-editor WCAG validation with publish-blocking severity levels. We integrate with it rather than compete, and our checker scope narrows to checks only we can do: our own blocks' interactive states.
3. **The compliance market matured into real demand.** EAA enforcement is live (first lawsuits filed in France, Nov 2025; monitoring intensifying through 2026). US ADA Title II hit its first hard deadline April 2026 (WCAG 2.1 AA for larger public entities; smaller ones follow April 2027). WCAG 2.2 is now ISO/IEC 40500:2025, and EN 301 549 v4.1.1 (expected 2026) folds WCAG 2.2 into the EAA's harmonized standard. Buyers now *ask for conformance documentation* — which makes our per-block ACRs (§5D) the most valuable thing we publish, and they're free too.
4. ~~The goal is now revenue.~~ **Superseded by v3.0 — see above.** The premium pivot is reverted; the plugin is free in full.

---

## 1. The pitch, in one line

> We build the interactive blocks that page builders get wrong — accessible where they fail, honest where they nag, and free where they charge. All of it, for everyone.

We are **not** building another 40-block layout library. Spectra, Kadence, and GutenKit own that war. We claim a narrower, defensible territory: **the interactive components** — mega menus, modals, sliders, filters — that every builder ships and almost none build accessibly. The intersection of *interactive* + *accessibility win* + *not owned by core* is the filter for everything. If a proposed block fails any of the three, the answer is no.

---

## 2. The model — free, in full, forever

**Everything ships free on WordPress.org.** No Pro tier, no paid add-on, no feature gating, no locked panels, no "upgrade to unlock", no upsell nag anywhere in the product. This is a contribution to the WordPress community, not a funnel into something.

That makes the pitch simpler and, frankly, stronger. The old rule — *accessibility is never the paywall* — is now trivially true, because **there is no paywall**. The awkward question every freemium accessibility plugin has to answer ("so which accessibility did you keep behind the till?") doesn't exist here. Everything the plugin knows how to do, every visitor of every site benefits from.

**Why this is coherent, not charity:**

- **It's the honest version of the positioning.** "Free where they charge, accessible where they fail" was v1's line. Any paid tier put an asterisk on the first half. Now there isn't one.
- **The competitors' moat is their paywall.** Mega menus, motion, visibility logic, facets — all paid elsewhere. Giving them away *accessible* is the sharpest thing we can do to that market, and it's not something they can respond to without abandoning their revenue.
- **Credibility compounds where money can't buy it.** The accessibility community is small, expert, and allergic to being sold to. A genuinely free, genuinely correct plugin earns standing there that no marketing spend replicates.
- **The work is reusable.** `packages/a11y-core` and the checker hardens everything else in the portfolio. The investment doesn't end with this plugin.

**What we're honest about (the cost of free):**

A free plugin is not a free plugin *to maintain*. At 10k installs there will be support threads, WordPress majors to track, and bug reports forever — and no revenue line to fund any of it. Rather than pretend otherwise, we bound it deliberately:

- **Scope discipline is the budget.** The three-part filter in §5 (interactive · accessibility win · not owned by core) isn't just strategy now — it's what keeps the maintenance surface survivable. Every "just one more block" is a permanent cost.
- **Support is community, not contractual.** WordPress.org forums, best-effort, no SLA. Say so plainly rather than implying one.
- **Automation carries the load.** The CI gates, 51 unit tests, e2e suite and Plugin Check exist so maintenance is cheap and regressions don't eat evenings. This is why the workflow rigour was worth it.
- **If funding is ever wanted**, the routes that *don't* touch the plugin stay open: sponsorship, or accessibility consulting/audit work as a separate service. Not needed to ship, not decided, and explicitly **not** a reason to hold a feature back.

**No commerce infrastructure is needed** — no Freemius, no EDD, no licence server, no update server. [ADR-002](docs/decisions/README.md) is closed as *not needed*. That's a meaningful amount of work and ongoing liability we simply don't have to carry.

---

## 3. Why we're building this (updated for 2026)

**The incumbents are structurally weak on accessibility.** Unchanged and still true: hover-only menus, broken focus traps, auto-advancing carousels. Retrofitting correct ARIA and focus management into design-flexibility-first architecture is expensive for them. That gap is the moat.

**The legal pressure is no longer "rising" — it's here.** 2026 is the first full enforcement year of the EAA; national authorities are actively supervising and the first lawsuits exist. ADA Title II's April 2026 deadline put every larger US public entity (governments, public universities) under WCAG 2.1 AA *now* — and those organizations procure with conformance paperwork. WCAG 2.2 AA (our bar) is ISO-standardized and entering EN 301 549 v4.1.1. We built for the standard the regulations are converging on.

**The AI-builder wave creates a new failure mode.** AI site generators produce visually plausible, semantically broken markup at scale. "Blocks that stay accessible no matter who — or what — assembles the page" is a positioning line none of the incumbents can claim.

**The honest limit (unchanged — say it to the team so nobody overpromises):** ~80% of WCAG AA conformance is content and design decisions no plugin controls. We own the ~20% that's code: markup, keyboard operability, focus, ARIA, accessible defaults. We market "accessible-by-default blocks, built to WCAG 2.2 AA" and we **never** claim we make a site "ADA/EAA compliant." Overclaiming is a legal risk and a fast way to lose this exact audience.

---

## 4. Product tenets (the non-negotiables)

1. **Accessible-by-default.** WCAG 2.2 AA is the definition of done, not a follow-up ticket. A block that isn't keyboard-operable and screen-reader-correct is not shippable. There is no tier where that slides.
2. **Everything is free.** No tier, no gate, no upsell, no "upgrade to unlock" anywhere in the product. If we build it, every site gets it. (See §2.)
3. **Don't compete with core — complete it.** If core ships or roadmaps a block (Accordion, Tabs, Breadcrumbs, viewport visibility), we extend/harden it instead of duplicating it. Re-check the Gutenberg roadmap every release cycle (workflow doc §8).
4. **Performance-first.** Interactivity API, no jQuery, no framework runtime on the front end. "Faster than the paid incumbents" is a checkable claim — keep it checkable (perf budgets in CI).
5. **One block, many variations — never N templates.** A single flexible block with deep controls plus block variations/styles as presets. Never three parallel render paths.
6. **Prefer platform primitives over invented ones.** Native `<dialog>`, `popover`, `inert` (all baseline in 2026 browsers), `@wordpress/a11y` `speak()`, `@wordpress/compose` focus utilities. Our a11y layer is thin wrappers with fallbacks, not a framework.

---

## 5. What we're building — the block list (revised)

Filter for inclusion: **interactive + accessibility win + not owned or roadmapped by core.** Each item notes what it undercuts and what it fixes.

### Tier 1 — Flagship blocks (the launch identity)

**1. Mega Menu — an extension of core Navigation** *(rewritten Jul 2026, see [ADR-006](docs/decisions/006-menu-extends-core-navigation.md))*
*Undercuts:* GutenKit's paid Mega Menu Builder. *Fixes:* the thing core genuinely doesn't have — a navigation panel that can hold real content — built accessibly.

We do **not** ship our own navigation block. The earlier standalone Menu block was dropped: it duplicated `core/navigation`, couldn't be a main menu in a classic theme, and cost users core's reusable menu entity to adopt. Its stated justification — "hover-only navigation, the #1 keyboard failure" — was a **page-builder** failure, not core's; `core/navigation-submenu` already ships a real button with `aria-expanded`. Competing with that violated tenet 3, the same rule that killed our Tabs and Accordion blocks.

Instead: `ableblocks/mega-menu` inserts **inside the Navigation block already in the user's header**, alongside core's links, and adds a disclosure-controlled panel of arbitrary blocks. Core keeps owning navigation; we add the part it lacks. Mega menus remain plugin territory in 2026 ([core proposal #61021](https://github.com/WordPress/gutenberg/issues/61021) is still open), so the niche is real — we're just entering it through the right door. *(Planned — see [the plan](docs/plans/free-tier-expansion.md) §3.)*

**2. Modal / Popup**
*Undercuts:* Kadence's top-tier popups. *Fixes:* focus trapping — built on native `<dialog>` + `inert`, so the hardest problem is delegated to the platform. Escape closes, focus returns to trigger, background inert, timed popups user-adjustable. *(Shipped: full a11y, click trigger. Later candidates: exit-intent, scheduling, targeting, templates.)*

**3. Slider / Carousel**
*Undercuts:* premium sliders everywhere; still top-demand and still absent from core. *Fixes:* auto-advance with no pause, swipe with no button alternative, stolen focus. Pause/stop always visible, keyboard controls, drag alternative, reduced-motion = no auto-advance. *(Shipped: full a11y, core layouts. Later candidates: thumbnails, multi-slide-per-view, syncing.)*

### Tier 1.5 — Core-hardening pack (extensions, not blocks) — **new in v2**

**Accordion+ and Tabs+** — extension panels for the *core* Accordion (WP 6.9) and core Tabs (when 7.1 ships). We add what core lacks: heading-level controls, FAQ schema variant (off by default), deep styling, per-panel conditional display, and a11y checks in the editor. Zero markup ownership = zero deprecation burden = upgrade-proof. If core's implementations have a11y gaps, we file patches upstream — public, on-brand contribution.
**Decision rule:** do not build standalone Tabs/Accordion blocks unless core's are still unusable two releases after stabilization.

### Tier 2 — Content & data blocks (fast-follow)

**4. Query / Post Grid with filtering** — *Risk-flagged:* core and WooCommerce are moving toward Interactivity-API filters; re-validate scope each cycle. *Fixes:* filters as real labelled controls, results announced via `aria-live`, focus managed on load-more. *(Shipped: single-taxonomy filters. Planned: multi-facet + live search — see docs/plans/free-tier-expansion.md §2.)*

**5. Data Table (sortable/filterable)** — *Undercuts:* Tableberg/RioVizual premium. *Fixes:* real `<th scope>`, captions, `aria-sort`, responsive reflow that keeps header association. *(Shipped: full a11y, sorting. Later candidates: large-data mode, CSV import, search.)*

**6. Pricing Table with monthly/annual toggle** — *Fixes:* the toggle as a real announced control; "recommended" conveyed with text, not color alone. *(Shipped: the full block. Later candidates: Stripe/Woo deep-links, comparison mode.)*

### Tier 2.5 — Small wins (cheap, on-brand, free) — **new in v2**

**Skip-link block · Back-to-top block · Toggletip/accessible tooltip.** Each is a few days of work, squarely inside the filter, and pads the free tier's genuine usefulness. All free.

### Cross-cutting extensions (apply to every block)

**A. Conditional Display / Visibility logic** — *Revised:* device/viewport condition **dropped** (core 7.0 owns it). Conditions: login state, role (free); date/time windows, meta, URL params, Woo purchase state, AND/OR groups (Pro). Server-rendered — see the caching strategy in §7, which is a hard prerequisite before this ships. Hidden content must be absent from REST, feeds, and search too (§7 security).

**B. Motion / Animation controls** — entrance/scroll/parallax/sticky with `prefers-reduced-motion` respected by default, pause on anything looping, **plus a user-facing reduced-motion site toggle** (new in v2). **All of it is free** (revised Jul 2026, superseding the earlier "scroll/parallax/sticky = Pro" split): motion effects are commodity — every builder ships them — so charging for them buys little, while giving away *accessible* motion is directly on-message for "free where they charge," strengthens the funnel, and means more sites get parallax that actually honours reduced-motion. Pro keeps timeline sequencing and per-breakpoint control. Two accessibility wins competitors miss ship with it: entrance animations are **armed by JavaScript** (so a script failure leaves content *visible*, never stranded invisible), and sticky **reserves its own height as scroll-padding** so keyboard focus never lands behind it (2.4.11 — the classic sticky-header failure).

**C. In-editor Accessibility Check — reframed.** Not "nobody else does this" (Block Accessibility Checks does, well). Our scope: **checks only the block author can do** — validating *interactive state*, not static content. Does your menu have a keyboard path to every item? Does the modal have a focusable close control? Does the slider have a pause control while auto-advance is on? Contrast checks against our blocks' actual computed styles. Where possible, register into Block Accessibility Checks' developer API so users with both get one unified panel; our checker also runs standalone.

**D. Accessibility Conformance Report (ACR) per block — new in v2, the compliance buyer's hook.** A published, versioned, VPAT-style conformance statement per block (criterion-by-criterion, "supports / partially supports / N/A", tested-with AT matrix), maintained per release. No free block library offers this. It converts the gov/edu/EU procurement buyer instantly and it's the marketing artifact that makes "accessible-first" *provable*. Public and free (it markets Pro); the site-wide report generator lives in Pro's checker dashboard.

**E. Accessibility statement helper — new in v2.** EAA-scoped sites must publish an accessibility statement. Ship a docs template + optional statement block/pattern. Small effort, signals we understand the buyer's actual obligation.

---

## 6. The quality bar — WCAG 2.2 AA checklist

Definition of "done." QA every block against the universal baseline **and** its per-block section. SC = Success Criterion; **(2.2)** = new in WCAG 2.2.

### Universal baseline — every block, every time

- **Semantic HTML first, ARIA second.** Native elements before ARIA; no ARIA is better than wrong ARIA. *(1.3.1)*
- **Full keyboard operability.** Every control reachable/operable; logical focus order; no traps. *(2.1.1, 2.1.2, 2.4.3)*
- **Visible focus indicator**, ≥3:1 contrast; never `outline: none` without a stronger replacement. *(2.4.7, 1.4.11)*
- **Focus never hidden** by sticky/overlapping UI. **(2.4.11)**
- **Contrast:** 4.5:1 body, 3:1 large text, 3:1 UI components/graphics. *(1.4.3, 1.4.11)*
- **Never color alone** for state or meaning. *(1.4.1)*
- **Target size ≥ 24×24 CSS px** (or adequate spacing). **(2.5.8)**
- **Drag/swipe has a single-pointer alternative.** **(2.5.7)**
- **Text scales:** usable at 200% zoom; reflows at 320px. *(1.4.4, 1.4.10, 1.4.12)*
- **Name, Role, Value** exposed for every custom widget. *(4.1.2)*
- **Accessible name matches visible label.** *(2.5.3)*
- **Status messages announced** via `aria-live` (use `@wordpress/a11y` `speak()`). *(4.1.3)*
- **Hover/focus content dismissible, hoverable, persistent.** *(1.4.13)*
- **Reduced motion respected** on every animation. *(2.3.3 AAA as our default)*
- **Editor parity.** Operable by keyboard and screen reader **inside the editor** (iframed, apiVersion 3), not just front end.
- **RTL-correct.** Logical CSS properties throughout; arrow-key direction flips in RTL (menus, tabs, sliders). *(new in v2)*

### Per-block specifics

**Menu / Mega Menu** — *Disclosure navigation (APG):* `<nav>` landmark (labelled if multiple); operable without hover — Enter/Space opens, Escape closes, arrows move within *(2.1.1)*; submenus dismissible/hoverable/persistent *(1.4.13)*; `aria-current="page"`; mobile toggle a real `<button>` with `aria-expanded`; watch focus-not-obscured under sticky headers **(2.4.11)**.

**Modal / Popup** — *Modal Dialog (APG), native `<dialog>`:* `aria-modal`, labelled by title; focus moves in on open, returns to trigger on close *(2.4.3)*; Escape closes; background `inert`; timed popups adjustable *(2.2.1)*; no focus hijack on page load.

**Slider / Carousel** — *Carousel (APG):* visible pause/stop if auto-advancing, auto-pause on hover/focus *(2.2.2)*; prev/next keyboard-operable, swipe has button equivalent **(2.5.7)**; no focus steal on rotation; reduced motion disables auto-advance; controls ≥24px **(2.5.8)**.

**Core-hardening pack (Accordion+/Tabs+)** — verify core's implementation each WP release: buttons in headings, `aria-expanded`/`aria-controls` (Accordion); roving tabindex, `aria-selected`, manual activation option (Tabs). Our extensions must not break core's semantics; a11y gaps in core get upstream patches, not forks.

**Query / Post Grid + filtering** — filters are labelled controls, never clickable spans *(3.3.2, 4.1.2)*; announce result counts *(4.1.3)*; on load-more, move focus to first new item *(2.4.3)*; loading state announced; results a semantic list.

**Data Table** — real `<table>`, `<th scope>`, `<caption>` *(1.3.1)*; `aria-sort` + button-based sort controls, change announced *(4.1.3)*; responsive reflow keeps associations; scroll regions focusable and labelled *(1.4.10)*.

**Pricing Table** — toggle is a real switch/radio group; price change announced *(4.1.2, 4.1.3)*; "most popular" as text/badge, contrast-checked *(1.4.1, 1.4.3)*.

**Extensions** — *Conditional Display:* hidden = removed for AT **and** REST/feeds/search; server-rendered final state; no empty landmarks. *Motion:* reduced-motion tames every effect; nothing flashes >3×/sec; loops have pause *(2.3.1, 2.2.2)*. *Checker:* the checker UI is itself accessible.

---

## 7. Engineering appendix — **new in v2** (the "how")

**Platform targets.** WP 6.7+ (Interactivity API + script modules mature), PHP 7.4 minimum / tested through 8.4, `apiVersion: 3` in every `block.json` (required for WP 7.0's iframed editor; Plugin Check flags below-3). Browsers: last 2 majors + Safari 16.4+ (the `<dialog>`/`inert`/popover baseline).

**Block deprecation policy.** Every markup or attribute change ships with a `deprecations` entry and a migration test fixture — no exceptions. Markup changes are batched into minor releases at most; a block's save output is treated as a public API. This is the single most painful maintenance area of block plugins; the policy exists from commit one.

**Conditional Display × page caching (hard prerequisite) — RESOLVED, see [ADR-001](docs/decisions/001-conditional-display-caching.md).** Server-rendering role/login/date conditions breaks under full-page caching (a page cached logged-out serves logged-out content to members; a 9 a.m. cache serves 9 a.m. state all day). The ADR classifies conditions as **privacy** (login/role) vs **presentational** (time/URL param): privacy conditions are server-rendered and the response is made uncacheable **only when the visitor is logged in**, so the leak-capable render is never storable while anonymous traffic keeps full caching. It also **corrects proposal (b) above** — a client-side re-check can only *hide* content already in the HTML, never *reveal* what SSR correctly omitted, so it's dropped in favour of exposing the next-transition timestamp for TTL alignment. Side doors (REST, feeds, excerpts) respect conditions automatically because they run the render pipeline; **search remains a known gap** (it matches raw `post_content`), which is why this is positioned as presentation control, never access control.

**Security model.** Standard block-plugin surface: escape all render-callback output, KSES-sanitize saved markup, nonces + capability checks on every AJAX/REST route, `%i`/`prepare()` on any custom queries. Pro adds a licensing API client: license keys stored hashed-comparable, external calls documented in readme (External Services section — WP.org hard requirement). Conditional Display leakage rules above are part of security review, not just QA.

**Shared foundation (`packages/a11y-core`).** Thin wrappers over platform primitives: dialog manager (native `<dialog>` + `inert`), disclosure/roving-tabindex helpers, live-region announcer (wrapping `@wordpress/a11y`), reduced-motion helper, focus-return manager. In-editor: `useConstrainedTabbing`, `useFocusOnMount` from `@wordpress/compose`. Fix a keyboard bug once, fix it everywhere — and this layer hardens the rest of the portfolio later.

**Theme integration.** Every block inherits `theme.json`/global styles (spacing, typography, color presets) before exposing its own controls; test against Twenty Twenty-Five/-Six and one classic theme. No hardcoded design tokens.

**i18n/RTL.** All strings translatable from day one (free and Pro text domains), logical properties only in CSS, RTL included in the QA matrix.

**Distribution assets.** `blueprint.json` for the WordPress.org Playground live-preview button (high-converting, near-zero cost); readme.txt per the visibility patterns (FAQ, comparisons, privacy section); demo site with every block keyboard-walkable.

---

## 8. Sequencing

**Phase 0 — Foundation (before any block ships).** Monorepo + tooling + CI (see workflow doc), `a11y-core` package, commerce/licensing decision executed, Conditional Display caching design doc approved, ACR template designed. Trademark/slug check for "AbleBlocks": **cleared (July 2026)** — reserve the wordpress.org slug, domain, and socials next.

**Phase 1 — Launch identity.** Mega Menu, Modal, Slider + Core-hardening pack + Conditional Display (free conditions) + the reframed A11y Checker + ACRs published for all launch blocks. Free plugin submitted to WordPress.org (Plugin Check clean + 2FA on the account). Pro launches ~4–6 weeks after free (let reviews and installs accumulate first).

**Phase 2 — Depth & revenue.** Pro conditions, Motion extension, Query/Grid + filters, Data Table, Pricing Table, Tier 2.5 small wins, checker dashboard (Pro).

**Ongoing gate, every block, before merge:** automated checks (axe + Pa11y in CI) + manual keyboard-only pass + screen-reader pass (NVDA/Chrome and VoiceOver/Safari minimum; JAWS before major releases) + perf budget. Accessibility regressions block merge like a failing build. Full workflow: [development-workflow.md](development-workflow.md).

---

## 9. What winning looks like

There's no revenue line, so success has to be measured in what the plugin actually does for people. That's not a softer bar — it's a more honest one.

- **Reach:** 10,000 active installs in year one; ★4.8+ average review. Every install is a site whose menus, modals and carousels became keyboard-operable without anyone having to know why.
- **Impact:** the number of sites running *accessible* mega menus, parallax and visibility logic that were previously paying for inaccessible versions. That's the actual point.
- **Standing:** the accessibility community recommends it unprompted — WP Accessibility Day, the WP Accessibility team, Equalize Digital's ecosystem. Upstream Gutenberg patches as public proof-of-competence. This is the metric money can't buy and the one that compounds.
- **Acquisition:** WordPress.org search + the Playground preview button; "free alternative to \[paid feature]" search intent, now with no asterisk on the word *free*; ACRs as the artifact procurement teams can actually use.
- **Positioning:** accessible-by-default + provable (ACRs) + faster than the paid incumbents + genuinely free. Four honest, checkable claims.
- **Guardrails:** we help sites *toward* compliance; we never sell "compliance" as an outcome. No admin nags — ever. **No tier, no gate.**
- **Sustainability check (§2):** if maintenance stops being survivable, the answer is narrower scope — never a paywall retrofitted onto work people already depend on.

---

## 10. Standing risk register (review quarterly — owner: lead dev)

| Risk | Status (Jul 2026) | Mitigation |
|---|---|---|
| Core absorbs a block we ship | Accordion done (6.9); Tabs ~7.1; viewport visibility done (7.0) | Tenet 3: extend, don't duplicate; check Gutenberg roadmap each cycle |
| Core/Woo absorb Query filtering | In motion (Interactivity API filters) | Re-validate Tier 2 scope before Phase 2 starts |
| Block Accessibility Checks expands into our checker scope | v3.0 is content-focused, not interactive-state | Integrate via their API; keep our scope where they aren't |
| EN 301 549 v4.1.1 / regulation shifts the cited WCAG bar | 2.2 AA converging; WCAG 3.0 ≥2028 | We're already at 2.2 AA; quarterly rules check in workflow |
| Full-page caching breaks Conditional Display | **Resolved (ADR-001, Jul 2026)** | Privacy vs presentational split; privileged renders made uncacheable, anonymous caching preserved. Extension unblocked. |
| WP.org guideline changes (last revised Mar 2026) | Plugin Check + 2FA mandatory; apiVersion 3 enforced | Plugin Check runs in CI on every release |

---

*This plan trades breadth for a defensible, monetizable niche. The filter is unchanged and now three-part: if a block isn't interactive, isn't an accessibility win, or is owned by core — the answer is no. That discipline is the strategy.*
