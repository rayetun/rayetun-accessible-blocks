# Screen-reader test pass — AbleBlocks Tier 1
**Gate 7 of the block lifecycle** (development-workflow.md §3). This is the one
verification a machine can't do: a human listens to a real screen reader and
judges whether each announcement is correct and makes sense. Passing this flips
the Menu, Modal, and Slider ACRs from *partially verified* to verified.

> Automated coverage (axe, Plugin Check, keyboard/focus via Playwright) is
> already green on live WP 7.0. This pass targets **what the screen reader
> speaks** — roles, names, states, and live announcements.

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
macOS, and VoiceOver on iOS for the mobile menu toggle. Not required to pass, but
valuable — record separately if you do it.

**Test pages (already seeded in LocalWP):**
- Menu + Modal → http://inclusio-dev.local/ableblocks-test/
- Slider → http://inclusio-dev.local/ableblocks-slider-test/

**How to record:** for each step, mark ✓ (announced correctly) or ✗, and paste
the actual Speech Viewer line into Notes when it's ✗ or surprising. Exact wording
varies by SR/browser/version — judge *intent* (is the role/name/state conveyed?),
not literal text.

---

## 2. Menu — http://inclusio-dev.local/ableblocks-test/

Reset: reload the page. Press `Tab` to move through controls.

| # | Action | Expected announcement (intent) | ✓/✗ | Notes |
|---|--------|-------------------------------|-----|-------|
| M1 | Bring up landmarks: `Insert+F7` → Landmarks (or Tab toward the menu) | A **navigation** landmark named **"Main"** | | |
| M2 | `Tab` to "Home" | "Home, link" | | |
| M3 | `Tab` to "This page" | "This page, link, **current page**" (aria-current) | | |
| M4 | `Tab` to the "About" link, then `Tab` again to its toggle | Toggle: "Show submenu for About, **collapsed**, button" | | |
| M5 | `Enter` (or `Space`) on the toggle | State changes to "**expanded**" | | |
| M6 | `Tab` into the submenu | "Our team, link" then "Careers, link" | | |
| M7 | `Esc` while focus is in the submenu | Submenu closes; focus returns to the toggle, re-announced "**collapsed**" | | |
| M8 | Narrow the window < 782px, reload, `Tab` to the toggle | "Menu, **collapsed**, button"; `Enter` → "expanded" and items reachable | | |

**Listen especially for:** does M3 say "current page"? Does the M4–M7 toggle
announce **collapsed/expanded** and stay in sync after Escape?

---

## 3. Modal — same page (http://inclusio-dev.local/ableblocks-test/)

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

## 4. Slider — http://inclusio-dev.local/ableblocks-slider-test/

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

## 5. Pricing Table — http://inclusio-dev.local/pricing-test/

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

## 6. Query Grid — http://inclusio-dev.local/qg-test/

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

## 7. Reporting back

For each block, tell me:
- Any ✗ rows, with the pasted Speech Viewer line.
- Which SR + browser combos you ran.

I'll then: (a) fix anything that announced wrong, re-verify, and (b) update the
`docs/acr/*.md` "Screen readers" rows and flip each block's status to verified
for the combos you tested. Anything that needs a code change becomes a tracked
fix before sign-off — same bar as a failing build.
