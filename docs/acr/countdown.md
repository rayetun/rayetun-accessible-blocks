# Accessibility Conformance Report — Countdown block

**Block:** `ableblocks/countdown` · **Plugin version:** 1.0.1 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + behavioural + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS).

> Covers the block's generated markup and behaviour. What the countdown counts *toward* (a sale, a launch) is the author's content.

## Scope note

Core has no countdown block, so this fills a real gap. It exists mainly to get the *accessibility* of a live timer right — the thing countdown plugins routinely get wrong.

## Design pattern — the one that matters

**The ticking digits are `aria-hidden`.** A countdown that updates a live region every second would announce "…52, …51, …50…" endlessly and render a screen reader unusable. So the visible digits are hidden from assistive tech, and in their place a **visually hidden text alternative states the real deadline once** — e.g. *"Launch in — counting down to 15 June 2027, 6:30 pm."* That is what a screen-reader user actually needs: the deadline, not a per-second stream. When the timer ends, a single `role="status"` message announces it politely.

Everyone counts to the **same instant**: the target is resolved in the site's timezone (`wp_timezone()`) to an absolute timestamp, so the result never depends on the visitor's own clock zone. Initial digits are rendered server-side, so there's no flash of zeros before hydration.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: the ticking digits are silent; the deadline is read once from the hidden alternative ("Launch in — counting down to June 15, 2030, 6:30 pm"); no per-second chatter. · ☐ VoiceOver (optional). |
| Automated / behavioural | ☑ Playwright, WP 7.0: the timer carries `aria-hidden="true"`; the SR alternative reads the correct deadline; the digits **tick** (seconds change); an expired countdown hides the timer and shows/announces the end message. No console errors. ☑ `countdown-no-date` editor check unit-tested. |
| Contrast (presets) | ☑ Cards (dark digits on white cards) and Solid (auto-picked black/white digits on the accent) are contrast-safe by construction; Minimal uses the block's own text colour (plain text on the page). |
| SSR correctness | ☑ Absolute target resolved in the site timezone; initial digits server-computed; a block with no date renders nothing rather than a timer to nowhere. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | The digit display is decorative to AT (`aria-hidden`); the deadline is conveyed as real text. |
| 1.3.1 Info and Relationships | A | Supports | Each unit pairs a number with a text label; the SR alternative is a plain sentence. |
| 1.4.1 Use of Color | A | Supports | Units are labelled with words (Days/Hours/…), never distinguished by colour alone. |
| 1.4.3 Contrast (Minimum) | AA | Supports | Cards/Solid presets are contrast-safe by construction (Solid auto-picks the digit colour); Minimal is plain text under the theme/text-colour control. |
| 4.1.3 Status Messages | AA | Supports | The end state is a single polite `role="status"` announcement — and the running timer is *not* a live region, deliberately. |

## Author controls (constrained — no footguns)

- **Presets** (Cards / Solid / Minimal) and **size** (S/M/L) are fixed, contrast-safe looks.
- **Accent colour** (Solid only) auto-selects black or white digits, so a light accent can't strand white-on-light.
- **Units** and their **labels** are toggle/translatable; a countdown with everything off falls back to minutes + seconds.
- **On end**: show a message (announced once) or hide the countdown.

## Known limitations (tracked)

- The visible digits assume left-to-right numerals; RTL layout of the row is handled, but numeral shaping is the locale's.
- A very long countdown (years) shows large day counts rather than a "years" unit — intentional, to keep the unit set predictable.

All rows above are verified — automated + behavioural testing plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver) will be recorded here as "Partially supports" with a linked remediation issue.
