# Screen-reader test pass — AbleBlocks
**Gate 7 of the block lifecycle** (development-workflow.md §3). This is the one
verification a machine can't do: a human listens to a real screen reader and
judges whether each announcement is correct and makes sense.

> Automated coverage (axe, Plugin Check, keyboard/focus via Playwright) is
> already green on live WP 7.0. This pass targets **what the screen reader
> speaks** — roles, names, states, and live announcements.

## Results summary

All passes below were run with **NVDA + Firefox on Windows**, against live
WP 7.0. Every human pass this project has run has found at least one real defect
that automated checks missed — the whole reason the gate exists.

| Surface | Status | Defects found & fixed |
|---|---|---|
| Modal | ✅ verified | — |
| Slider | ✅ verified | terse "2 / 3" → full "Slide 2 of 3" phrase |
| Data Table | ✅ verified | — |
| Pricing Table | ✅ verified | empty `By ` author line |
| Query Grid (instant filter) | ✅ verified | — |
| **Mega Menu — single panel** (disclosure) | ✅ verified | — |
| **Mega Menu — category rail** (tablist) | ✅ verified | each arrowed tab announced **twice** (redundant activation) |
| **Query Facets** | ✅ verified | none |
| **Admin: dashboard / helpers / statement** | ✅ verified | eyebrow-label contrast, opacity-dimmed disabled/dismissed text, duplicate `<main>` landmark, dismiss dialog didn't contain browse mode (→ `inert`) |
| **Admin: editor content sidebar** | ✅ verified | — |

Sections 2–5 are the original Tier-1 block protocols; 6–9 are the surfaces added
later, each with its recorded result.

---

## 1. Setup (≈10 minutes)

**Screen reader — NVDA (free, Windows):**
1. Install NVDA from https://www.nvaccess.org/download/ and launch it.
2. Open **NVDA menu → Tools → Speech Viewer** and tick it on. This shows a live
   transcript of everything NVDA says — you can copy it and paste results back,
   which makes recording findings trivial. **Keep it open the whole pass.**
3. Modifier key: NVDA uses **Insert** (desktop keyboard) as its key. In the steps
   below, `Tab`/`Shift+Tab`/`Enter`/`Space`/`Esc`/arrows are plain keys.

**Browsers:** test with **Firefox** first (NVDA + Firefox is the reference combo),
then repeat the quick version in **Chrome**. Note any difference between them.

**Optional second engine (if you have Apple hardware):** VoiceOver + Safari on
macOS, and VoiceOver on iOS for the touch interactions. Not required to pass, but
valuable — record separately if you do it.

**Test pages (already seeded in LocalWP):**
- Modal → http://inclusio-dev.local/ableblocks-test/
- Slider → http://inclusio-dev.local/ableblocks-slider-test/

**How to record:** for each step, mark ✓ (announced correctly) or ✗, and paste
the actual Speech Viewer line into Notes when it's ✗ or surprising. Exact wording
varies by SR/browser/version — judge *intent* (is the role/name/state conveyed?),
not literal text.

---

## 2. Modal — http://inclusio-dev.local/ableblocks-test/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| D1 | `Tab` to the trigger | "Open dialog, button" (may add a dialog/popup hint) | | |
| D2 | `Enter` to open | Focus moves into a **dialog** named **"Newsletter signup"**; NVDA enters focus mode and reads the dialog | | |
| D3 | `Tab` through the dialog | Cycles **only** between the inner link and Close — focus never lands on page content behind | | |
| D4 | Try to browse-read (arrow keys) past the dialog | Background content is **not** reachable while open (inert) | | |
| D5 | `Tab` to Close | "Close dialog, button" | | |
| D6 | `Esc` (or activate Close) | Dialog closes; focus returns to "Open dialog, button" | | |

**Listen especially for:** D2 (is the dialog's name spoken?) and D3–D4 (is the
background truly sealed off?).

---

## 3. Slider — http://inclusio-dev.local/ableblocks-slider-test/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| S1 | Navigate to the carousel (browse mode, or `Tab` toward it) | Announced as a **carousel** named **"Featured projects"** (aria-roledescription) | | |
| S2 | Read the visible slide | "**1 of 3**, slide" (slide group role + label) | | |
| S3 | `Tab` through controls | "Previous slide, button", "Next slide, button", "Pause automatic slide rotation, button", then "Go to slide 1/2/3, button" | | |
| S4 | Activate **Next** | The live region announces the new position **without moving focus** | | |
| S5 | On the dots, find the active one | The current dot announces "**current**" (aria-current) | | |
| S6 | Activate the **Pause** button | Its name flips to "**Start** automatic slide rotation" | | |
| S7 | (Optional) OS Settings → reduced motion ON, reload | Auto-advance does not start; pause button reads "Start…" | | |

**Listen especially for S4** — the live region should read a full phrase,
**"Slide 2 of 3"**. (It first read a terse "2 / 3"; the NVDA pass caught that and
it was changed to a translatable phrase. Confirm the new wording sounds right.)

**Result (NVDA + Firefox):** ✅ passed. Carousel roledescription + name, control
names, pause state flip, dots `aria-current`, and the per-change live region all
announced correctly.

---

## 4. Pricing Table — http://inclusio-dev.local/pricing-test/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| P1 | Navigate to the block | A **group** named **"Subscription plans"** | | |
| P2 | `Tab` to the billing control | A **radio group** named **"Billing period"**; "Monthly, radio button, checked" (1 of 2) | | |
| P3 | Press `↓` / `→` to move to Annual | "Annual, radio button, checked" — native radio behavior | | |
| P4 | Listen right after P3 | The live region announces **"Showing annual prices"**, and focus does **not** move | | |
| P5 | Browse-read a plan card | Plan name as a **heading**; only **one** price is read (the inactive one is not in the accessibility tree) | | |
| P6 | Read the Pro plan | The text **"Most popular"** is announced — the recommendation is not colour-only | | |
| P7 | `Tab` to a plan's button | "Choose Pro, link" (accessible name = visible text) | | |

**Listen especially for:** P4 (is the switch announced without stealing focus?)
and P5 (do you hear **only** the active price, never both?). P6 is the 1.4.1
"never colour alone" check — the badge must be spoken, not just seen.

---

## 5. Query Grid — http://inclusio-dev.local/qg-test/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| Q1 | Navigate to the filters | A **group** named **"Categories"** | | |
| Q2 | `Tab` across the filter buttons | "All, button, **pressed**", then "AB News, button, not pressed", etc. | | |
| Q3 | Activate a category filter | The live region announces **"N results"**, and focus stays on the button | | |
| Q4 | Re-read the filter buttons | The **pressed** state has moved to the one you chose; "All" is no longer pressed | | |
| Q5 | Browse-read the results | Announced as a **list with N items**; each card's title is a **heading** and a **link** | | |
| Q6 | Read the card with no featured image | The **placeholder is silent** — no "image", no "graphic", no link announced for it | | |
| Q7 | Read a card with an image | Same: the image is decorative, so you hear the **title link once**, not twice | | |

**Listen especially for Q3** (is the count announced without focus moving?) and
**Q6/Q7** — the image area is deliberately decorative (`aria-hidden`, empty alt)
so the title link carries the meaning. If you hear a stray "graphic", "link", or
"placeholder" per card, that's a defect worth flagging.

---

## 6. Mega Menu — single panel (disclosure) — http://inclusio-dev.local/mega-panel-sr/

A nav with ordinary links (Home, About) before the mega item, so you Tab past
normal links first, the way a visitor would.

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| M1 | `Tab` to the mega item | "Products, **New**, collapsed, button" — the badge text is spoken (not colour-only) | | |
| M2 | `Enter` / `Space` | State flips to "**expanded**" | | |
| M3 | `Tab` into the panel | Content read by structure — "heading level 3, For teams", then its links | | |
| M4 | `Esc` | Panel closes; focus returns to the toggle, re-announced "**collapsed**" | | |

**Result (NVDA + Firefox): ✅ passed, no defects.** Transcript confirmed
"Products NEW button collapsed" → "expanded" → headings + links → "collapsed"
on Escape. The badge is announced, and it's a plain disclosure (no menu roles).

---

## 7. Mega Menu — category rail (tablist) — http://inclusio-dev.local/mega-rail-sr/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| R1 | `Tab` to the mega item, `Enter` | "Solutions, New, collapsed, button" → "expanded" | | |
| R2 | `Tab` into the rail | A **tab list** named "Solutions for", then "Banking, **selected**, tab, 1 of 3" | | |
| R3 | `↓` / `↑` between categories | Each announced as "tab, N of 3" and **selected** (automatic activation), pane content follows | | |
| R4 | `Tab` from a tab | Focus moves into that category's pane (its links) | | |
| R5 | `Esc` | Closes; focus returns to the toggle | | |

**Result (NVDA + Firefox): ✅ passed, one defect found & fixed.** Arrowing
announced **each tab twice** — the keydown handler focused the tab *and* called
`activateTab` again, but focusing already fires the handler that activates it.
Removed the redundant call; pinned with a regression test that counts activations
(`e2e/mega-rail.spec.js`). Two things confirmed **not** defects: NVDA says
"property page" for a `tabpanel` (its own word for the role, via the Windows
`ROLE_SYSTEM_PROPERTYPAGE` mapping); and "selected" as you arrow is correct —
the rail uses *automatic activation*, so the focused tab is the selected one.

---

## 8. Query Facets — http://inclusio-dev.local/facets-e2e/

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| F1 | Navigate to the search field | "Search, edit" — a real labelled search box | | |
| F2 | `Tab` to a category checkbox | "**Categories**, [term], checkbox, not checked" — the legend is spoken with each option | | |
| F3 | `Space` to tick it | It checks, **focus stays on the checkbox**, and "**N results**" is announced politely | | |
| F4 | Tick a second box / a Tag | Count re-announces as the set narrows/widens | | |
| F5 | Type in Search, `Enter` (or `Tab` to Filter) | Submits — "N results" | | |
| F6 | Filter to nothing | "No results match your filters"; the checkboxes stay put (block doesn't vanish) | | |
| F7 | "Clear all" | Announced as a link; restores everything and unchecks the boxes | | |

**Result (NVDA + Firefox): ✅ passed, no defects.** Transcript confirmed the
labelled search, "Categories, grouping", each checkbox, and "2 results" / "4
results" announced politely on every tick with focus staying put. One point of
confusion resolved as correct behaviour: the **Filter** button sits after all
the checkboxes (it's the no-JS submit), but you rarely need it — ticking a box
filters immediately and **Enter in the search box submits**.

---

## 9. Admin surfaces — quick sanity pass

Lower stakes than the visitor-facing blocks (the audience is site admins, not
the public), so this is a keyboard-plus-NVDA once-over, not a formal per-row
session — but an *accessibility* plugin's own tools must not fail a screen
reader. Screen: **Accessibility** in wp-admin, plus the editor's "Accessibility
check" sidebar.

**Automated + keyboard (axe scoped to our roots, done first): all clean.** That
pass alone found and fixed three real issues — eyebrow-label contrast (3.28 →
4.97:1), disabled/dismissed text dimmed below contrast by `opacity` (→ a
background tint instead), and a duplicate/nested `<main>` (→ a plain `<div>`;
wp-admin owns the page's main landmark).

| # | Action | Expected | ✓/✗ | Notes |
|---|--------|----------|-----|-------|
| A1 | `Tab` the rail | "Accessibility, navigation … Overview / Site helpers / Statement, button" | | |
| A2 | Run a scan | Progress **spoken**: "Scanned 5 of N pages… Scan complete" | | |
| A3 | The results table | "table, N rows, 3 columns", column headers, each page name a button | | |
| A4 | Open a finding, `Tab` to Dismiss, `Enter` | A **dialog** with focus **inside**, a labelled title; browse mode stays **inside** it | | |
| A5 | Escape / Cancel | Dialog closes; focus returns | | |
| A6 | Helpers toggles | Announced by name + state; the block-theme skip-link one reads **disabled** and its note is **readable** | | |
| A7 | Editor sidebar | The "N warnings" summary is spoken on change; each "Show the block" is a button that jumps to the block | | |

**Result (NVDA + Firefox): ✅ passed, one defect found & fixed.** The scan
progress, table semantics, filter toggles and dialog labelling all announced
correctly. The defect: the dismiss dialog trapped Tab focus but **not browse
mode** — NVDA read past it into wp-admin's menu and the page behind. Fixed by
marking everything except the modal `inert` while it's open (`PostDetail.js`), so
browse mode is sealed inside the dialog.

---

## 10. Reporting back

For each block, tell me:
- Any ✗ rows, with the pasted Speech Viewer line.
- Which SR + browser combos you ran.

I'll then: (a) fix anything that announced wrong, re-verify, and (b) update the
`docs/acr/*.md` "Screen readers" rows and flip each block's status to verified
for the combos you tested. Anything that needs a code change becomes a tracked
fix before sign-off — same bar as a failing build.
