# Accessibility Conformance Report — Video Popup block

**Block:** `ableblocks/video-popup` · **Plugin version:** 0.1.0 · **Standard:** WCAG 2.2 Level AA · **Status:** VERIFIED — automated + keyboard + NVDA + Firefox screen-reader passes complete (Playwright, WP 7.0). Optional follow-up: VoiceOver (macOS).

> Covers the block's generated markup and behaviour. The video content itself (captions, audio description, the provider's own player accessibility) is the video's responsibility, not the block's — the block's job is an accessible trigger, an accessible dialog, and a correctly named player frame.

## Scope note

Core has no video-lightbox block as of WP 7.0 (`core/video` plays inline; `core/image` gained a lightbox, video did not), so this fills a real gap without duplicating core. It is the interactive, privacy-respecting counterpart to the Modal block, specialised for embedded video.

## Design pattern

**A native `<dialog>` opened with `showModal()`**, exactly as the Modal block — so modality, focus containment, Escape-to-close, background inert, and focus restoration to the trigger are all browser-native (2.1.2, 2.4.3), not hand-rolled.

**The player is injected on open and removed on close.** The server markup contains no `<iframe>`/`<video>`; `view.js` builds it when the visitor opens the popup and removes it on every close path. Two things follow: (1) no third-party request, cookie, or autoplay occurs on page load — only when the visitor chooses to watch; (2) closing actually **stops playback and audio**, which a hidden-but-present iframe would not. The reason the block exists.

**The embed is rebuilt from an allowlist.** `render.php` parses the author's URL to a YouTube id, Vimeo id, or validated file URL and constructs a canonical embed (`youtube-nocookie.com`, or Vimeo with `dnt=1`). The raw URL is never used as a frame `src`, so a malformed or hostile link cannot become an arbitrary embed.

## Testing environment

| Layer | Tested with |
|---|---|
| Screen readers | ☑ NVDA + Firefox: trigger announces "Play video: Product demo, button, opens dialog"; on open, a dialog named "Product demo" with a "Close video" button; the player frame is named "Product demo" (not a bare "frame") and the youtube-nocookie embed is loaded on open; Escape returns focus to the trigger. · ☐ VoiceOver (optional). |
| Keyboard-only | ☑ Desktop (Playwright, WP 7.0): trigger opens; `showModal()` moves focus into the dialog; Escape closes and focus returns to the trigger. |
| Automated / behavioural | ☑ Lazy-load verified — **zero `<iframe>` in the server HTML and before open; exactly one after open, removed again after close**. Embed src is the canonical `youtube-nocookie.com/embed/…` with the frame `title` set. No console errors. ☑ provider parsing unit-tested (`provider.test.js`); the `videopopup-no-title` editor check unit-tested. |
| SSR correctness | ☑ Trigger button, dialog, and empty player container present on load; no player, no third-party request until opened. An unrecognised/empty URL renders nothing rather than a popup onto an empty dialog. |

## Conformance table

| Criterion | Level | Status | Notes |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Supports | The poster image is decorative (`alt=""`) because the button carries the name; the player frame is named by the video title. |
| 1.4.2 Audio Control | A | Supports | Playback is entirely visitor-initiated (nothing plays until they open the popup), and closing stops it. No autoplay on load. |
| 2.1.1 Keyboard | A | Supports | Trigger and close are real buttons; the dialog is fully keyboard-operable. |
| 2.1.2 No Keyboard Trap | A | Supports | Native `<dialog>` + `showModal()`; Escape always closes. |
| 2.4.3 Focus Order | A | Supports | Focus moves into the dialog on open and returns to the trigger on close (native). |
| 2.4.7 Focus Visible | AA | Supports | Focus outlines on the trigger and the close button. |
| 2.5.8 Target Size (Minimum) | AA (2.2) | Supports | Close button 40px; the poster trigger is large. |
| 4.1.2 Name, Role, Value | A | Supports | Trigger is a button named "Play video: {title}" with `aria-haspopup="dialog"`; the dialog and the player frame are both named by the title. |

## Privacy (called out because it's the point)

No request reaches YouTube or Vimeo until a visitor opens the popup — no player, cookie, or beacon on page load. YouTube is embedded via `youtube-nocookie.com`; Vimeo with `dnt=1`. Even the optional **"Use video thumbnail"** convenience preserves this: it imports the poster server-side and stores it as a *local* attachment (`/ableblocks/v1/video/thumbnail` → `media_sideload_image`), so the poster is served from the site — a hotlink to the provider's CDN would have re-introduced a page-load request. Disclosed in the readme's External Services section.

## Author controls (all constrained — no footguns)

- **Play button** style (Dark/Light) and size (S/M/L) are fixed pairings, so the disc and triangle always contrast — no free colour pickers to break it.
- **Poster tint** (0–90%) only ever darkens (fixed dark scrim), so it can't wash out contrast.
- **Captions on by default** adds `cc_load_policy=1` for YouTube — turns the caption track on where one exists; no effect otherwise.
- **Autoplay** is opt-out but only ever fires after the visitor opens the popup (never on load).

## Known limitations (tracked)

- The editor's title check is an error; a missing title still renders on the front end (the frame is then unnamed) — the check is the guard, not a hard block.
- Extreme aspect ratios on short viewports may letterbox within the player's black frame; 16:9 (the default) does not.
- The provider's own player accessibility (captions, its controls) is outside this block's control; authors should upload captions at the source.

All rows above are verified — automated + keyboard testing plus an NVDA + Firefox screen-reader pass. Any deviation found in later testing (e.g. VoiceOver) will be recorded here as "Partially supports" with a linked remediation issue.
