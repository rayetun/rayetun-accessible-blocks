# NVDA block-by-block test plan

The one gate every AbleBlocks block is waiting on before its ACR flips from
**PARTIALLY VERIFIED** to **VERIFIED**: a human screen-reader pass. This plan
drives it block by block against a set of isolated test pages (one block per
page, so NVDA reads only the block under test).

- **Pairing:** NVDA (latest) + **Firefox**. This is the reference pairing the
  ACRs claim against.
- **Hub page:** http://inclusio-dev.local/nvda/ — links to every block page.
  Each `/nvda-<block>/` page holds exactly one block in a representative config.

Mark each expectation ✅ / ❌ as you go. A ❌ is a finding — note what NVDA
actually said. When every row for a block passes, flip its `docs/acr/<block>.md`
status to VERIFIED and tick the NVDA row in its testing table.

## NVDA quick reference

| Key | Does |
|---|---|
| `NVDA+Space` | Toggle **browse mode** ↔ **focus mode** |
| `↓` / `↑` | Read next / previous line (browse mode) |
| `Tab` / `Shift+Tab` | Next / previous focusable control |
| `H` | Next heading · `K` next link · `B` next button · `G` next graphic |
| `T` | Next table · `D` next landmark/region · `F` next form field · `L` next list |
| `Enter` / `Space` | Activate the focused control |
| `Ctrl+Alt+↑↓←→` | Move cell-by-cell inside a table |
| `NVDA+F7` | Open the **Elements List** (headings / links / landmarks) |
| `Esc` | Close a dialog / return |

> Tip: start each page in **browse mode** and arrow down through it once to hear
> the whole block, then Tab through it to test the interactive parts.

---

## Priority — the 9 blocks awaiting sign-off

### 1. Before / After — `/nvda-before-after/`
- **Tab** to the comparison control.
  - Expect: announced as a **slider**, with a spoken value in words like
    *"Showing 50% of the before image"* (not a bare number). ⬜
- Press **→ / ←** a few times.
  - Expect: the spoken value updates each press (e.g. 50% → 53%). ⬜
- Press **G** to move by graphic.
  - Expect: two images, each described — *"Street corner before the redesign"*
    and *"…after the redesign"*. The divider, handle, and Before/After badges are
    **silent**. ⬜

### 2. Countdown — `/nvda-countdown/`
- Arrow down through the countdown.
  - Expect: the big ticking digits are **silent**; NVDA reads a single text
    alternative naming the deadline, e.g. *"Launch in — counting down to 15 June
    2030, 6:30 PM."* ⬜
- Wait ~10 seconds on the block.
  - Expect: **no** per-second chatter ("52, 51, 50…"). ⬜

### 3. Product Card — `/nvda-product-card/`
- Press **G**: image described — *"Wireless headphones"*. ⬜
- Press **H**: the title is a **heading level 3** — *"Wireless Headphones"*. ⬜
- Arrow over the price: hears which is which — *"Original price: $99"* then
  *"Sale price: $79"* (not two bare numbers). ⬜
- The rating reads as one label — *"Rated 4 out of 5, image"* (not five stars). ⬜
- **Tab** to the button — *"View product — Wireless Headphones"* (product named). ⬜

### 4. Products (carousel) — `/nvda-product-carousel/`
- **Tab** to the scroller — *"Featured products, group"*. ⬜
- Arrow keys scroll the region; each card's link is reachable by **Tab**. ⬜
- **Tab** to the arrows — *"Previous products"* / *"Next products"*, buttons. ⬜
- **Tab** to a dot — *"Go to page N of M"*; the current page's dot says
  *"current"*. ⬜

### 5. Slider — `/nvda-slider/`
- **Tab** to the scroller — *"Highlights carousel, group"*. ⬜
- Each slide's content (heading, text, "Learn more" link) is reachable **in
  order**. ⬜
- Arrows — *"Previous slides"* / *"Next slides"*; dots — *"Go to page N of M"*. ⬜

### 6. Table of Contents — `/nvda-table-of-contents/`
- Press **D** to the region — a **navigation** landmark named *"On this page"*. ⬜
- It's a **list** of links; move through with **↓** / **K**. ⬜
- Activate a link (**Enter**).
  - Expect: focus jumps to the target heading and NVDA reads it; that link is now
    announced as **current**. ⬜

### 7. Testimonial — `/nvda-testimonial/`
- Arrow through it.
  - Expect: the quote is read as a **quotation** with its source (name + role);
    the rating is *"Rated 5 out of 5, image"*; the avatar is **silent**. ⬜

### 8. Testimonials (carousel) — `/nvda-testimonials/`
- **Tab** to the scroller — *"What customers say, group"*. ⬜
- Each testimonial (quote + source) is read **in order**. ⬜
- Arrows — *"Previous testimonials"* / *"Next testimonials"*; dots —
  *"Go to page N of M"* with the current one marked. ⬜

### 9. Video Popup — `/nvda-video-popup/`
- **Tab** to the trigger — *"Play video: Product demo, button"* (has-popup dialog). ⬜
- Activate (**Enter**).
  - Expect: a **dialog** opens **named "Product demo"**; the player frame is named
    by the title (not a bare "frame"). ⬜
- Press **Esc**.
  - Expect: the dialog closes and focus **returns to the trigger**. ⬜

---

## Already VERIFIED — optional re-check

These passed an earlier NVDA pass; re-run only if you want fresh confirmation.

### Data Table — `/nvda-data-table/`
- **T** to the table — *"Quarterly revenue, table"*. ⬜
- **Ctrl+Alt+→/↓** across cells — each cell announces its column (and, if set,
  row) header. ⬜
- Activate a column header — the table **sorts** and the new sort state is
  announced. ⬜

### Mega Menu (navigation) — `/nvda-mega-menu/`
- **D** to the **navigation** landmark. ⬜
- The *"Products"* control announces as a button that **expands** a panel; its
  three columns of links are reachable when open. ⬜

### Modal — `/nvda-modal/`
- **Tab** to *"Open dialog"*, activate — a **dialog** named *"Newsletter signup"*
  opens and focus moves inside. ⬜
- **Esc** closes it and focus **returns to the trigger**. ⬜

### Pricing Table — `/nvda-pricing-table/`
- The Monthly/Annual control is a **radio group**; switching announces the price
  change. ⬜
- The recommended plan is marked with a **text badge** (heard, not colour-only). ⬜

### Query Grid — `/nvda-query-grid/`
- The filters are real **buttons**; activating one announces the **result count**. ⬜
- The posts are a semantic **list**. ⬜

---

## Recording results

For each block, when all its rows pass:
1. In `docs/acr/<block>.md`, change the Screen-readers row to
   `☑ NVDA + Firefox` and note anything improved.
2. Flip the **Status** line to `VERIFIED`.

For any ❌, capture exactly what NVDA said and open a remediation note before
changing the status.
