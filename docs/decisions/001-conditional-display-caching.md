# ADR-001: Conditional Display × full-page caching

**Status:** Accepted · **Date:** 2026-07-16 · **Decides:** the ship-blocker named in [accessible-blocks-pitch.md](../../accessible-blocks-pitch.md) §7 · **Blocks:** the Conditional Display extension (pitch §5A)

---

## Context

Conditional Display lets an author show or hide **any** block by login state, user
role, a date/time window, or a URL parameter. The plan says these are
*server-rendered*, so assistive tech and crawlers see the same final state a
sighted visitor does — no CSS-hidden content lying around in the DOM.

Server-rendering means **the HTML for a URL is no longer a pure function of that
URL**. Full-page caching assumes it is: it stores one HTML document per URL and
replays it. Every real WordPress site of any size runs one (WP Super Cache, W3TC,
WP Rocket, LiteSpeed, Batcache, a host cache, Cloudflare). So the extension and
the caching layer are in direct conflict, and the conflict has two failure
directions that are *not* equally bad:

| Direction | Example | Severity |
|---|---|---|
| **Stale** | A page cached at 09:00 keeps serving the 09:00 state all day; a scheduled block never appears | Annoying, visible, self-correcting on purge |
| **Leak** | A page rendered for a logged-in member gets cached and replayed to anonymous visitors | **Serious** — private content disclosed |

A third, quieter failure matters too: hidden content still exists in
`post_content`, so it can surface through side doors (REST, feeds, search,
exports) even when the rendered page is correct.

### What real caches actually do

This shapes everything, so it's worth stating plainly rather than assuming:

- Mainstream page caches **bypass the cache for logged-in users** (they detect
  `wordpress_logged_in_*` cookies) and **only fill the cache from anonymous
  requests**. Under that default, a privileged render is never stored.
- That default is a *convention*, not a guarantee. A misconfigured CDN rule
  ("Cache Everything", ignore cookies) will happily cache a logged-in response
  and serve it to the world. This is the leak scenario, and it's the one we must
  design against.
- Caches frequently **strip or normalise query strings**, so URL-parameter
  conditions can't be relied on to survive.
- Almost no cache will invalidate itself at an arbitrary future timestamp
  because a block wanted it to.

---

## Options considered

**A. Server-render everything; mark any page using a condition uncacheable.**
Correct and simple. Also guts the plugin's performance-first tenet — one
scheduled banner would make an entire high-traffic page uncacheable for
everyone, including the ~95% anonymous majority. Rejected.

**B. Server-render everything; rely on the cache-bypasses-logged-in convention.**
Fast, and correct on a well-configured site. Silently catastrophic on a
misconfigured CDN — and "silently" is the problem: the failure is a content leak
nobody notices. Rejected as the *whole* answer, kept as part of the mechanism.

**C. Evaluate conditions client-side.**
Cache-proof, and wrong for our purposes: every hidden block's content ships in
the HTML. That defeats the plan's own promise (AT and crawlers see the true
state), reintroduces flash-of-hidden-content, and turns a privacy condition into
security theatre. Rejected.

**D. Fragment hydration (ESI / an AJAX or REST call per conditional region).**
The textbook answer for personalising cached pages. Costs a request per region,
a visible flash, and a REST endpoint that itself needs cache rules. Too much
surface for v1. Deferred, not rejected.

**E. Classify conditions by what they protect, and treat the classes
differently.** Chosen — below.

---

## Decision

### 1. Conditions are split into two classes

The insight that unlocks this: **not all conditions are protecting the same
thing.** Hiding a members-only paragraph is a privacy act. Scheduling a Black
Friday banner is a presentation act. Treating them identically forces us to
choose between "slow" and "leaky" for both.

| Class | Conditions | What it protects | Content in HTML for non-matching visitors? |
|---|---|---|---|
| **Privacy** | Login state, user role, capability | Who may *see* something | **Never** |
| **Presentational** | Date/time window, URL parameter | *When*/in what context something shows | Never (still server-rendered) |

Both classes are server-rendered. The class decides the **caching contract**, not
the rendering strategy.

### 2. Privacy conditions: SSR, plus refuse to cache the privileged render

- Evaluated server-side at `render_block`. Non-matching content is **never
  emitted** — not hidden with CSS, not `aria-hidden`, simply absent.
- When a privacy condition is evaluated during a request **and the visitor is
  logged in**, we mark the response uncacheable: define `DONOTCACHEPAGE` (the
  de-facto standard honoured by WP Super Cache, W3TC, WP Rocket, LiteSpeed and
  Batcache) and send `nocache_headers()` for CDNs.
- **Anonymous requests cache normally.** This is the whole point: the anonymous
  render *is* the logged-out state, which is exactly what should be cached and
  replayed to anonymous visitors. The ~95% of traffic that is anonymous keeps
  full page caching.

This inverts the naive approach. Rather than making conditional pages
uncacheable, we make only the **privileged render** uncacheable — which is the
only render that can leak. Performance for the majority is untouched, and the
leak scenario is closed even on a CDN that ignores cookies, because we refuse to
let that response be stored in the first place.

### 3. Presentational conditions: SSR is authoritative; cache staleness is managed, not hidden

Time and URL-param conditions are also server-rendered (content absent when the
condition doesn't match). Under a full-page cache the rendered state can go
stale. We handle that by **exposing the transition, not by faking it**:

- On render, compute the **next transition timestamp** for any time window on the
  page and expose it via a filter/action so cache integrations and site owners
  can align a TTL or schedule a purge.
- Ship documented recipes per major cache plugin, plus the honest statement of
  the limitation.

**The pitch's original plan doesn't survive scrutiny, and this ADR corrects it.**
Pitch §7(b) proposed "SSR + a tiny Interactivity-API re-check on the client so
cached pages self-correct." That only works in one direction. A client re-check
can *hide* content that's already in the HTML, but it cannot *reveal* content
that server-rendering correctly left out — so a scheduled block on a stale cached
page still won't appear. Making reveal work would mean shipping the hidden
content to everyone and hiding it with JS, which is option C, which we rejected
for good reasons. **We are not doing the client re-check.** The trade is: a
scheduled reveal appears when the cache next refreshes, and we say so plainly
rather than pretending otherwise.

### 4. Conditional Display is not a security boundary — and we will say so

Conditions remove content from the *rendered page*. The content still lives in
`post_content`, which means it remains reachable through:

- **Search** — WordPress matches the raw `post_content` in SQL, so a post can
  surface in results *because of* text inside a hidden block, even though the
  rendered excerpt won't show that text. Existence leaks; content doesn't.
- **Exports, revisions, and the editor** — anyone who can edit the post sees
  everything.

Because conditions evaluate inside the render pipeline, **REST `content.rendered`,
feeds, and excerpts respect them automatically** — those all run `render_block`
and get the same treatment. Search is the known gap.

Position, stated in the UI and the docs: *stronger than CSS-hiding, weaker than a
membership plugin.* If content must be private, it should not be in the post. We
market this as presentation control, never as access control — consistent with
the "never overclaim" guardrail in pitch §2.

### 5. Scope

**Shipped (v1):** login state, user role — both *privacy* conditions.
**Planned:** date/time windows, URL params, condition groups (AND/OR), meta,
WooCommerce state. All free; the ordering is about the caching contract, not a
tier. (Amended 2026-07-16: this ADR originally split these free/Pro. There is
no Pro — pitch §2 v3.0 — but the split still names the right *build order*,
since every planned condition above is **presentational** and inherits §3's
harder problem, while the shipped ones are **privacy** and were the ones worth
getting right first.)

**Deferred:** fragment/ESI hydration (option D) — the only real answer for
personalised content on cached pages, revisited if demand justifies the surface;
automatic cache-plugin TTL manipulation (we expose the hook, we don't fight the
cache layer).

---

## Consequences

**Good**

- No privacy leak, even on a CDN configured to ignore cookies, because the
  privileged render is never storable.
- Full page caching preserved for anonymous traffic — the performance-first
  tenet survives contact with the feature.
- Hidden content is genuinely absent from the HTML, so AT, crawlers, REST and
  feeds all agree with what a sighted visitor sees. This is the accessibility
  promise the extension exists to make.

**Bad / accepted**

- A logged-in visitor's pages are uncached when privacy conditions are in play.
  Accepted: that's already how mainstream cache plugins behave for logged-in
  users; we're enforcing it rather than hoping for it.
- Scheduled reveals lag a stale cache. Accepted and documented, with the next-
  transition hook offered as the escape hatch. Hard deadlines should use
  scheduled publishing, which caches understand.
- URL-param conditions are unreliable behind caches that normalise query
  strings. Documented; Pro-tier feature where the audience is likelier to have a
  tuned cache.
- Search can still match text inside hidden blocks. Documented as a known limit,
  and the reason we never call this a security feature.

**Follow-ups this creates**

- The uncacheable-when-privileged behaviour needs a real test against at least
  one file-based cache plugin (per the QA matrix in
  [development-workflow.md](../../development-workflow.md) §7).
- The in-editor checker should warn when a *privacy* condition is used on a block
  whose content looks sensitive — or at minimum, surface the "not a security
  boundary" note at authoring time, where the misunderstanding actually happens.
- Docs need the per-cache-plugin recipes before the extension ships.
