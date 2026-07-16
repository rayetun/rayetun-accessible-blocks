/**
 * Mega Menu — front-end behaviour on live WordPress.
 *
 * Seed a page with a core/navigation containing an ableblocks/mega-menu, then:
 *   WP_MEGA_TEST_PATH=http://inclusio-dev.local/mega-e2e/
 * See e2e/LOCAL.md.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PATH = process.env.WP_MEGA_TEST_PATH || '/mega-e2e/';

// Our seeded nav, not the theme's. Scoping to `.wp-block-navigation` would sweep
// up the theme's header nav too, which renders a core Page List as a <ul> inside
// the container <ul> — a real axe failure, but core's, on markup we don't emit.
const OUR_NAV = 'nav[aria-label="Main"]';

test.describe( 'Mega Menu block', () => {
	test.beforeEach( async ( { page } ) => {
		await page.goto( PATH );
	} );

	test( 'axe: no violations', async ( { page } ) => {
		const results = await new AxeBuilder( { page } )
			.include( OUR_NAV )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'axe: no violations with the panel open', async ( { page } ) => {
		// The closed panel is `hidden`, so axe can't see any of the content
		// inside it. The open state is the one that needs checking.
		await page.locator( '.ableblocks-mega-menu__toggle' ).click();
		await expect(
			page.locator( '.ableblocks-mega-menu__panel' )
		).toBeVisible();
		const results = await new AxeBuilder( { page } )
			.include( OUR_NAV )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'renders a real toggle button, collapsed, with the panel hidden', async ( {
		page,
	} ) => {
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' );
		await expect( toggle ).toHaveCount( 1 );

		// A real button — not a div with a click handler.
		await expect( toggle ).toHaveRole( 'button' );
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );

		// aria-controls must actually point at the panel.
		const controls = await toggle.getAttribute( 'aria-controls' );
		const panel = page.locator( `#${ controls }` );
		await expect( panel ).toHaveCount( 1 );
		await expect( panel ).toBeHidden();
	} );

	test( 'the server sends it closed — no flash of an open panel', async ( {
		page,
	} ) => {
		// Directive-processed HTML, before any JS runs. This is the SSR-strip
		// trap that shipped an open-to-screen-readers submenu once before.
		const html = await ( await page.request.get( PATH ) ).text();
		const item = html.slice( html.indexOf( 'ableblocks-mega-menu__toggle' ) );
		expect( item ).toContain( 'aria-expanded="false"' );
		expect(
			html.indexOf( 'ableblocks-mega-menu__panel' ) > -1 &&
				html
					.slice( html.indexOf( 'ableblocks-mega-menu__panel' ) - 200 )
					.includes( 'hidden' )
		).toBe( true );
	} );

	test( 'click opens and closes, keeping aria-expanded in sync', async ( {
		page,
	} ) => {
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' );
		const panel = page.locator( '.ableblocks-mega-menu__panel' );

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
		await expect( panel ).toBeVisible();

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
		await expect( panel ).toBeHidden();
	} );

	test( 'Enter and Space open it — hover is never the only way in', async ( {
		page,
	} ) => {
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' );
		const panel = page.locator( '.ableblocks-mega-menu__panel' );

		await toggle.focus();
		await page.keyboard.press( 'Enter' );
		await expect( panel ).toBeVisible();
		await page.keyboard.press( 'Enter' );
		await expect( panel ).toBeHidden();

		await page.keyboard.press( 'Space' );
		await expect( panel ).toBeVisible();
	} );

	test( 'Escape closes the panel and returns focus to the toggle', async ( {
		page,
	} ) => {
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' );
		const panel = page.locator( '.ableblocks-mega-menu__panel' );

		await toggle.click();
		await expect( panel ).toBeVisible();

		// Move into the panel first — Escape must work from inside it.
		await page.locator( '.ableblocks-mega-menu__panel a' ).first().focus();
		await page.keyboard.press( 'Escape' );

		await expect( panel ).toBeHidden();
		await expect( toggle ).toBeFocused();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
	} );

	test( 'panel content is reachable by keyboard when open, and not when closed', async ( {
		page,
	} ) => {
		const link = page
			.locator( '.ableblocks-mega-menu__panel a', {
				hasText: 'Documentation',
			} )
			.first();

		// Closed: `hidden` keeps it out of the tab order and the a11y tree.
		await expect( link ).toBeHidden();

		await page.locator( '.ableblocks-mega-menu__toggle' ).click();
		await expect( link ).toBeVisible();
		await link.focus();
		await expect( link ).toBeFocused();
	} );

	test( 'the panel is a container, not an ARIA menu', async ( { page } ) => {
		// A mega panel promises no menubar keyboard semantics, so it must not
		// claim them. This is the decision ADR-006 turns on.
		await page.locator( '.ableblocks-mega-menu__toggle' ).click();
		const panel = page.locator( '.ableblocks-mega-menu__panel' );
		await expect( panel ).not.toHaveAttribute( 'role', 'menu' );
		await expect(
			panel.locator( '[role="menu"], [role="menuitem"]' )
		).toHaveCount( 0 );
	} );

	test( 'the badge is real text, not colour alone', async ( { page } ) => {
		// 1.4.1 — a "New" pill that only exists as a background colour is
		// invisible to a screen reader.
		await expect(
			page.locator( '.ableblocks-mega-menu__badge' )
		).toHaveText( 'New' );
	} );

	test( 'clicking away closes the panel', async ( { page } ) => {
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' );
		const panel = page.locator( '.ableblocks-mega-menu__panel' );

		await toggle.click();
		await expect( panel ).toBeVisible();

		// Focus something outside the item entirely.
		await page.locator( 'body' ).click( { position: { x: 5, y: 400 } } );
		await page.keyboard.press( 'Tab' );
		await expect( panel ).toBeHidden();
	} );
} );
