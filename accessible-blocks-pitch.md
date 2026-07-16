# AbleBlocks — Accessible-First Block Library
### Product plan & WCAG 2.2 AA build spec — v2.0 (July 2026)
**Working name:** AbleBlocks – Accessible Blocks for the Block Editor · **Standard:** WCAG 2.2 Level AA · **Audience:** internal dev team · **Model:** Freemium — free plugin on WordPress.org + **AbleBlocks Pro** (paid) · **Companion doc:** [development-workflow.md](development-workflow.md)

---

## 0. What changed from v1 (read this first)

v1 was written before the July 2026 reality check. Four things forced this revision:

1. **Core absorbed part of our Tier 1.** WordPress 6.9 shipped a core Accordion block (now stabilizing), WordPress 7.0 (May 2026) shipped Breadcrumbs, Icon, and **viewport-based show/hide controls**, and a core Tabs block is on the 7.1 roadmap (~Dec 2026). We no longer build standalone Tabs or Accordion blocks — we **harden the core ones** instead. We also drop "device" from Conditional Display; core owns it now.
2. **Our "signature differentiator" already exists.** The *Block Accessibility Checks* plugin (v3.0, Jan 2026) does in-editor WCAG validation with publish-blocking severity levels. We integrate with it rather than compete, and our checker scope narrows to checks only we can do: our own blocks' interactive states.
3. **The compliance market matured into real demand.** EAA enforcement is live (first lawsuits filed in France, Nov 2025; monitoring intensifying through 2026). US ADA Title II hit its first hard deadline April 2026 (WCAG 2.1 AA for larger public entities; smaller ones follow April 2027). WCAG 2.2 is now ISO/IEC 40500:2025, and EN 301 549 v4.1.1 (expected 2026) folds WCAG 2.2 into the EAA's harmonized standard. Buyers now *ask for conformance documentation* — which becomes a headline Pro-adjacent asset (see §5, ACR).
4. **The goal is now revenue, not only brand.** v1 was a free funnel play. v2 is a **premium product**: free tier on WordPress.org for distribution and credibility, Pro tier for revenue. That forces one non-negotiable rule, stated in §2, that protects the identity: *accessibility is never the paywall.*

---

## 1. The pitch, in one line

> We build the interactive blocks that page builders get wrong — accessible where they fail, honest where they nag, and premium where it earns it.

We are **not** building another 40-block layout library. Spectra, Kadence, and GutenKit own that war. We claim a narrower, defensible territory: **the interactive components** — mega menus, modals, sliders, filters — that every builder ships and almost none build accessibly. The intersection of *interactive* + *accessibility win* + *not owned by core* is the filter for everything. If a proposed block fails any of the three, the answer is no.

---

## 2. Business model — Freemium

**Structure.** Free plugin on WordPress.org (the funnel: distribution, reviews, credibility, search presence) + **AbleBlocks Pro** sold from our own site as a separate plugin. WordPress.org prohibits paid plugins and trialware in the directory, so the free plugin must be genuinely complete and useful standalone — a crippled free tier kills reviews and violates the spirit of the guidelines.

**The one rule that protects the brand: accessibility is never the paywall.**
Every block in the free tier is 100% WCAG 2.2 AA conformant. We never ship a free block with a known accessibility gap that Pro fixes — that would destroy the exact credibility this product is built on, and the a11y community (our best marketing channel) would burn us for it, correctly. **Pro sells depth, power, and productivity — never correctness.**

**What Pro sells (the split logic):**

| Free (WordPress.org) | Pro (paid) |
|---|---|
| All Tier 1 blocks, fully accessible, full styling controls | Slider thumbnails/syncing, data-table CSV import + large-data mode, modal exit-intent/scheduling, pricing comparison mode |
| **Mega menu builder** (moved free, Jul 2026) | — |
| Conditional Display: login state, user role (basic) | Conditional Display: date/time windows, custom meta, URL params, WooCommerce conditions, condition groups (AND/OR) |
| Motion: **all of it** — entrance animations, scroll/parallax, sticky; reduced-motion always respected | Motion: timeline sequencing, per-breakpoint control |
| A11y checker **incl. site-wide dashboard + contrast fix suggestions** (moved free, Jul 2026) | Signed/versioned ACR + VPAT-style export, audit history, yearly specialist review — *proposed, pending the §0 decision in [the free-tier plan](docs/plans/free-tier-expansion.md)* |
| Query filters: **multi-facet, live search, custom taxonomy facets** (moved free, Jul 2026) | — |
| Community support (forums) | Priority support, early access |

> **⚠ The Pro tier needs a decision.** Three rounds of moves (Motion, then mega menu / checker dashboard / query facets) have left Pro as "advanced conditions plus support" — real, but no longer differentiated — while **[ADR-002](docs/decisions/README.md) (commerce platform) is still unwritten**, so nothing is sellable yet. The recommendation on the table is to rebuild Pro around the **compliance deliverable** (per-block ACRs, audit history, specialist review) rather than features: it sells to the buyer the EAA/ADA pressure actually creates, and it's *more* consistent with "accessibility is never the paywall" — selling assurance, not gating access. See [docs/plans/free-tier-expansion.md](docs/plans/free-tier-expansion.md) §0.

**Pricing anchor (validate before launch):** 1-site ≈ $59/yr · unlimited ≈ $149/yr · agency/lifetime tier optional. Kadence Pro tops out near $219/yr (bundle $499), GutenKit Pro starts ~$60/yr — we price mid-field and win on the compliance story, not on being cheapest.

**Licensing/commerce infrastructure:** Freemius (recommended: handles EU VAT/MOSS — critical since our EAA positioning targets EU buyers — plus licensing, updates, and cart in one) or self-hosted EDD + license server if we want to keep the ~10% fee. Decide in Phase 0; Freemius is the default unless someone makes the case otherwise.

**Upsell conduct (WordPress.org guideline compliance):** upsells live in *our* settings pages only — dismissible, never on the dashboard, never admin-wide notices, no locked-feature teasers scattered through the block inspector. One quiet "Pro" tab. The absence of nagging remains part of the pitch.

**Honest tension we accept:** v1's moat was partly "free where they charge." Premium softens that. The replacement moat is stronger: *provably accessible where they fail, documented for compliance buyers* — which is worth money to exactly the audience under EAA/ADA pressure.

---

## 3. Why we're building this (updated for 2026)

**The incumbents are structurally weak on accessibility.** Unchanged and still true: hover-only menus, broken focus traps, auto-advancing carousels. Retrofitting correct ARIA and focus management into design-flexibility-first architecture is expensive for them. That gap is the moat.

**The legal pressure is no longer "rising" — it's here.** 2026 is the first full enforcement year of the EAA; national authorities are actively supervising and the first lawsuits exist. ADA Title II's April 2026 deadline put every larger US public entity (governments, public universities) under WCAG 2.1 AA *now* — and those organizations procure with conformance paperwork. WCAG 2.2 AA (our bar) is ISO-standardized and entering EN 301 549 v4.1.1. We built for the standard the regulations are converging on.

**The AI-builder wave creates a new failure mode.** AI site generators produce visually plausible, semantically broken markup at scale. "Blocks that stay accessible no matter who — or what — assembles the page" is a positioning line none of the incumbents can claim.

**The honest limit (unchanged — say it to the team so nobody overpromises):** ~80% of WCAG AA conformance is content and design decisions no plugin controls. We own the ~20% that's code: markup, keyboard operability, focus, ARIA, accessible defaults. We market "accessible-by-default blocks, built to WCAG 2.2 AA" and we **never** claim we make a site "ADA/EAA compliant." Overclaiming is a legal risk and a fast way to lose this exact audience.

---

## 4. Product tenets (the non-negotiables)

1. **Accessible-by-default.** WCAG 2.2 AA is the definition of done, not a follow-up ticket. A block that isn't keyboard-operable and screen-reader-correct is not shippable — in free *or* Pro.
2. **Accessibility is never the paywall.** Pro sells depth and productivity; correctness is free. (See §2.)
3. **Don't compete with core — complete it.** If core ships or roadmaps a block (Accordion, Tabs, Breadcrumbs, viewport visibility), we extend/harden it instead of duplicating it. Re-check the Gutenberg roadmap every release cycle (workflow doc §8).
4. **Performance-first.** Interactivity API, no jQuery, no framework runtime on the front end. "Faster than the paid incumbents" is a checkable claim — keep it checkable (perf budgets in CI).
5. **One block, many variations — never N templates.** A single flexible block with deep controls plus block variations/styles as presets. Never three parallel render paths.
6. **Prefer platform primitives over invented ones.** Native `<dialog>`, `popover`, `inert` (all baseline in 2026 browsers), `@wordpress/a11y` `speak()`, `@wordpress/compose` focus utilities. Our a11y layer is thin wrappers with fallbacks, not a framework.

---

## 5. What we're building — the block list (revised)

Filter for inclusion: **interactive + accessibility win + not owned or roadmapped by core.** Each item notes what it undercuts and what it fixes.

### Tier 1 — Flagship blocks (the launch identity)

**1. Menu / Mega Menu**
*Undercuts:* GutenKit's paid Mega Menu Builder. *Fixes:* hover-only navigation — the #1 keyboard failure on the web. Fully keyboard-operable multi-level and mega layouts, disclosure pattern per APG, correct mobile pattern. **Positioning note:** built as an enhancement layer compatible with core Navigation where possible; where we must ship our own block, document *why* (mega layout canvas) — reviewers and users will ask. This is the headline block. *(Free: full a11y + standard layouts · Pro: mega-panel builder, multi-column, per-item visibility.)*

**2. Modal / Popup**
*Undercuts:* Kadence's top-tier popups. *Fixes:* focus trapping — built on native `<dialog>` + `inert`, so the hardest problem is delegated to the platform. Escape closes, focus returns to trigger, background inert, timed popups user-adjustable. *(Free: full a11y, click/scroll triggers · Pro: exit-intent, scheduling, targeting, templates.)*

**3. Slider / Carousel**
*Undercuts:* premium sliders everywhere; still top-demand and still absent from core. *Fixes:* auto-advance with no pause, swipe with no button alternative, stolen focus. Pause/stop always visible, keyboard controls, drag alternative, reduced-motion = no auto-advance. *(Free: full a11y, core layouts · Pro: advanced layouts, thumbnails, syncing.)*

### Tier 1.5 — Core-hardening pack (extensions, not blocks) — **new in v2**

**Accordion+ and Tabs+** — extension panels for the *core* Accordion (WP 6.9) and core Tabs (when 7.1 ships). We add what core lacks: heading-level controls, FAQ schema variant (off by default), deep styling, per-panel conditional display, and a11y checks in the editor. Zero markup ownership = zero deprecation burden = upgrade-proof. If core's implementations have a11y gaps, we file patches upstream — public, on-brand contribution.
**Decision rule:** do not build standalone Tabs/Accordion blocks unless core's are still unusable two releases after stabilization.

### Tier 2 — Content & data blocks (fast-follow)

**4. Query / Post Grid with filtering** — *Risk-flagged:* core and WooCommerce are moving toward Interactivity-API filters; re-validate scope each cycle. *Fixes:* filters as real labelled controls, results announced via `aria-live`, focus managed on load-more. *(Free: basic filters · Pro: multi-facet, live search.)*

**5. Data Table (sortable/filterable)** — *Undercuts:* Tableberg/RioVizual premium. *Fixes:* real `<th scope>`, captions, `aria-sort`, responsive reflow that keeps header association. *(Free: full a11y, sorting · Pro: large-data mode, CSV import, search.)*

**6. Pricing Table with monthly/annual toggle** — *Fixes:* the toggle as a real announced control; "recommended" conveyed with text, not color alone. *(Free: full block · Pro: Stripe/Woo deep-links, comparison mode.)*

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

- **Funnel:** 10,000 active installs of the free plugin in year one; ★4.8+ average review.
- **Revenue:** industry-typical free→paid conversion is 1–2%; at 10k installs and $59–149 price points, target **$15–30k ARR year one**, growing with install base. Pro exists to be a real business, not a tip jar.
- **Acquisition:** WordPress.org search + Playground preview button; "free alternative to [paid feature]" content; the a11y community (WP Accessibility Day, Equalize Digital's ecosystem, upstream Gutenberg patches as public proof-of-competence); ACRs as the procurement-buyer hook.
- **Positioning:** accessible-by-default + provable (ACRs) + faster than the paid incumbents. Three honest, checkable claims.
- **Guardrails:** we help sites *toward* compliance; we never sell "compliance" as an outcome. Accessibility is never the paywall. No admin nags — ever.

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
