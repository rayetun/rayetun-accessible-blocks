# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: _dot.spec.js >> dot uses control-bg
- Location: e2e\_dot.spec.js:2:1

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "rgb(30, 30, 30)"
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#wp--skip-link--target"
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e7]:
        - paragraph [ref=e8]:
          - link "inclusio-dev" [ref=e9] [cursor=pointer]:
            - /url: http://inclusio-dev.local
        - navigation [ref=e11]:
          - list [ref=e16]:
            - list [ref=e17]:
              - listitem [ref=e18]:
                - link "AbleBlocks Slider Test" [ref=e19] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/ableblocks-slider-test/
              - listitem [ref=e20]:
                - link "AbleBlocks Test" [ref=e21] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/ableblocks-test/
              - listitem [ref=e22]:
                - link "Inclusio Accordion Test" [ref=e23] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/inclusio-accordion-test/
              - listitem [ref=e24]:
                - link "Inclusio Phase 3 Test" [ref=e25] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/inclusio-phase3-test/
              - listitem [ref=e26]:
                - link "Inclusio Tabs Test" [ref=e27] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/inclusio-tabs-test/
              - listitem [ref=e28]:
                - link "Sample Page" [ref=e29] [cursor=pointer]:
                  - /url: http://inclusio-dev.local/sample-page/
    - main [ref=e30]:
      - generic [ref=e31]:
        - heading "AbleBlocks Slider Test" [level=1] [ref=e32]
        - generic [ref=e33]:
          - heading "AbleBlocks — Slider" [level=2] [ref=e34]
          - group "Featured projects" [ref=e35]:
            - group "1 of 3" [ref=e39]:
              - generic [ref=e40]:
                - heading "First slide" [level=3] [ref=e41]
                - paragraph [ref=e42]:
                  - text: Content of the first slide, with
                  - link "a link" [ref=e43] [cursor=pointer]:
                    - /url: https://example.com
                  - text: .
                - figure [ref=e44]
            - generic:
              - button "Previous slide" [ref=e45] [cursor=pointer]
              - button "Next slide" [ref=e47] [cursor=pointer]
            - button "Pause automatic slide rotation" [ref=e49] [cursor=pointer]
            - group "Choose slide to display" [ref=e51]:
              - button "Go to slide 1" [ref=e52] [cursor=pointer]
              - button "Go to slide 2" [ref=e53] [cursor=pointer]
              - button "Go to slide 3" [ref=e54] [cursor=pointer]
    - contentinfo [ref=e55]:
      - generic [ref=e57]:
        - generic [ref=e58]:
          - heading "inclusio-dev" [level=2] [ref=e61]:
            - link "inclusio-dev" [ref=e62] [cursor=pointer]:
              - /url: http://inclusio-dev.local
          - generic [ref=e63]:
            - navigation "2" [ref=e64]:
              - list [ref=e65]:
                - listitem [ref=e66]:
                  - link "Blog" [ref=e67] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e68]:
                  - link "About" [ref=e69] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e70]:
                  - link "FAQs" [ref=e71] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e72]:
                  - link "Authors" [ref=e73] [cursor=pointer]:
                    - /url: "#"
            - navigation "3" [ref=e74]:
              - list [ref=e75]:
                - listitem [ref=e76]:
                  - link "Events" [ref=e77] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e78]:
                  - link "Shop" [ref=e79] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e80]:
                  - link "Patterns" [ref=e81] [cursor=pointer]:
                    - /url: "#"
                - listitem [ref=e82]:
                  - link "Themes" [ref=e83] [cursor=pointer]:
                    - /url: "#"
        - generic [ref=e85]:
          - paragraph [ref=e86]: Twenty Twenty-Five
          - paragraph [ref=e87]:
            - text: Designed with
            - link "WordPress" [ref=e88] [cursor=pointer]:
              - /url: https://wordpress.org
```

# Test source

```ts
  1  | const { test, expect } = require( '@playwright/test' );
  2  | test( 'dot uses control-bg', async ( { page } ) => {
  3  | 	await page.goto( process.env.WP_SLIDER_TEST_PATH );
  4  | 	const c = await page.locator( '.ableblocks-slider__dot' ).first().evaluate( ( el ) => {
  5  | 		const before = window.getComputedStyle( el, '::before' );
  6  | 		const root = window.getComputedStyle( el.closest( '.ableblocks-slider' ) );
  7  | 		return { dotBorder: before.borderTopColor, controlBg: root.getPropertyValue( '--ableblocks-slider-control-bg' ).trim() };
  8  | 	} );
  9  | 	console.log( 'DOT:', JSON.stringify( c ) );
> 10 | 	expect( c.dotBorder ).not.toBe( 'rgb(255, 255, 255)' === c.dotBorder ? 'x' : c.dotBorder ); // always true; just log
     |                            ^ Error: expect(received).not.toBe(expected) // Object.is equality
  11 | } );
  12 | 
```