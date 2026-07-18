/**
 * Mega Menu — category rail (APG Tabs) on live WordPress.
 *
 * Seed a nav with a rail-layout mega menu, then:
 *   WP_RAIL_TEST_PATH=http://inclusio-dev.local/rail-e2e/
 * See e2e/LOCAL.md.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PATH = process.env.WP_RAIL_TEST_PATH || '/rail-e2e/';
const OUR_NAV = 'nav[aria-label="Rail"]';

/**
 * Open the mega panel. Every rail test needs the panel open first.
 *
 * @param {import('@playwright/test').Page} page Page.
 */
async function openPanel( page ) {
	await page.locator( '.ableblocks-mega-menu__toggle' ).first().click();
	await expect(
		page.locator( '.ableblocks-mega-menu__panel' )
	).toBeVisible();
}

test.describe( 'Mega Menu — category rail', () => {
	test.beforeEach( async ( { page } ) => {
		await page.goto( PATH );
	} );

	test( 'axe: no violations, closed and open', async ( { page } ) => {
		let results = await new AxeBuilder( { page } )
			.include( OUR_NAV )
			.analyze();
		expect( results.violations ).toEqual( [] );

		await openPanel( page );
		results = await new AxeBuilder( { page } ).include( OUR_NAV ).analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'the rail is a named, vertical tablist', async ( { page } ) => {
		await openPanel( page );
		const rail = page.locator( '[role="tablist"]' );
		await expect( rail ).toHaveAttribute( 'aria-orientation', 'vertical' );
		// Named, so several mega items in one nav aren't three anonymous
		// "tab list"s to a screen-reader user.
		await expect( rail ).toHaveAccessibleName( 'Directions' );
	} );

	test( 'exactly one tab is selected, with a roving tabindex', async ( {
		page,
	} ) => {
		await openPanel( page );
		await expect(
			page.locator( '[role="tab"][aria-selected="true"]' )
		).toHaveCount( 1 );
		// One tab stop for the whole rail — not one per category.
		await expect(
			page.locator( '[role="tab"][tabindex="0"]' )
		).toHaveCount( 1 );
		await expect(
			page.locator( '[role="tab"][tabindex="-1"]' )
		).toHaveCount( 2 );
	} );

	test( 'only the selected pane is visible', async ( { page } ) => {
		await openPanel( page );
		const panes = page.locator( '[role="tabpanel"]' );
		await expect( panes ).toHaveCount( 3 );
		await expect( panes.nth( 0 ) ).toBeVisible();
		await expect( panes.nth( 1 ) ).toBeHidden();
		await expect( panes.nth( 2 ) ).toBeHidden();
	} );

	test( 'clicking a category swaps the pane and the selected state', async ( {
		page,
	} ) => {
		await openPanel( page );
		await page.locator( '[role="tab"]', { hasText: 'Collect' } ).click();

		await expect(
			page.locator( '[role="tab"]', { hasText: 'Collect' } )
		).toHaveAttribute( 'aria-selected', 'true' );
		await expect(
			page.locator( '[role="tab"]', { hasText: 'Banking' } )
		).toHaveAttribute( 'aria-selected', 'false' );
		await expect(
			page.locator( '[role="tabpanel"]', { hasText: 'Ways to collect' } )
		).toBeVisible();
		await expect(
			page.locator( '[role="tabpanel"]', {
				hasText: 'Solutions for banking',
			} )
		).toBeHidden();
	} );

	test( 'arrow keys move between categories and the pane follows', async ( {
		page,
	} ) => {
		await openPanel( page );
		const tabs = page.locator( '[role="tab"]' );
		await tabs.first().focus();

		// Automatic activation: the keyboard gets what hover gets, without
		// having to press Enter for it.
		await page.keyboard.press( 'ArrowDown' );
		await expect( tabs.nth( 1 ) ).toBeFocused();
		await expect( tabs.nth( 1 ) ).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await expect(
			page.locator( '[role="tabpanel"]', { hasText: 'Ways to collect' } )
		).toBeVisible();

		await page.keyboard.press( 'ArrowUp' );
		await expect( tabs.nth( 0 ) ).toBeFocused();
		await expect( tabs.nth( 0 ) ).toHaveAttribute(
			'aria-selected',
			'true'
		);

		// Wraps, per APG.
		await page.keyboard.press( 'ArrowUp' );
		await expect( tabs.nth( 2 ) ).toBeFocused();
	} );

	test( 'an arrow press activates the tab exactly once', async ( {
		page,
	} ) => {
		/*
		 * Regression from a screen-reader pass: arrowing announced each tab
		 * TWICE. The keydown handler both focused the tab AND called activateTab
		 * explicitly, but focusing already fires the focus handler that
		 * activates it — so selection ran twice and NVDA spoke twice. A
		 * Tab-focused tab (no keydown handler) was spoken once; that mismatch
		 * was the tell. We count activations by patching setAttribute.
		 */
		await openPanel( page );
		await page.locator( '[role="tab"]' ).first().focus();

		await page.evaluate( () => {
			window.__ariaSelectedWrites = 0;
			const proto = window.Element.prototype;
			const original = proto.setAttribute;
			proto.setAttribute = function ( name, value ) {
				if (
					'aria-selected' === name &&
					'true' === value &&
					this.getAttribute( 'role' ) === 'tab'
				) {
					window.__ariaSelectedWrites++;
				}
				return original.call( this, name, value );
			};
		} );

		await page.keyboard.press( 'ArrowDown' );
		await expect( page.locator( '[role="tab"]' ).nth( 1 ) ).toBeFocused();

		// Exactly one tab set to selected=true for the single press — not two.
		expect( await page.evaluate( () => window.__ariaSelectedWrites ) ).toBe(
			1
		);
	} );

	test( 'Home and End jump to the first and last category', async ( {
		page,
	} ) => {
		await openPanel( page );
		const tabs = page.locator( '[role="tab"]' );
		await tabs.first().focus();

		await page.keyboard.press( 'End' );
		await expect( tabs.nth( 2 ) ).toBeFocused();
		await expect( tabs.nth( 2 ) ).toHaveAttribute(
			'aria-selected',
			'true'
		);

		await page.keyboard.press( 'Home' );
		await expect( tabs.nth( 0 ) ).toBeFocused();
	} );

	test( 'focus alone selects — keyboard parity with hover', async ( {
		page,
	} ) => {
		// The bug in every commercial mega menu we looked at: the pane swaps on
		// hover but not on focus, so a keyboard user arrows through categories
		// and the content never changes.
		await openPanel( page );
		const collect = page.locator( '[role="tab"]', { hasText: 'Collect' } );
		await collect.focus();
		await expect( collect ).toHaveAttribute( 'aria-selected', 'true' );
		await expect(
			page.locator( '[role="tabpanel"]', { hasText: 'Ways to collect' } )
		).toBeVisible();
	} );

	test( 'hovering a category selects it too', async ( { page } ) => {
		await openPanel( page );
		await page.locator( '[role="tab"]', { hasText: 'Spend' } ).hover();
		await expect(
			page.locator( '[role="tab"]', { hasText: 'Spend' } )
		).toHaveAttribute( 'aria-selected', 'true' );
	} );

	test( 'an idle mouse cannot steal the selection from the keyboard', async ( {
		page,
	} ) => {
		/*
		 * Regression. Swapping panes reflows the rail, and the browser fires
		 * mouseenter on whatever slides under a cursor that never moved — so
		 * hover overrode the keyboard and the pane snapped back to wherever the
		 * mouse was resting. Park the cursor on one category, then drive the
		 * rail from the keyboard and check the mouse stays out of it.
		 */
		await openPanel( page );
		const tabs = page.locator( '[role="tab"]' );

		await tabs.nth( 1 ).hover();
		await expect( tabs.nth( 1 ) ).toHaveAttribute(
			'aria-selected',
			'true'
		);

		// Cursor stays exactly where it is from here on.
		await tabs.first().focus();
		await page.keyboard.press( 'End' );

		await expect( tabs.nth( 2 ) ).toBeFocused();
		await expect( tabs.nth( 2 ) ).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await expect( tabs.nth( 1 ) ).toHaveAttribute(
			'aria-selected',
			'false'
		);
	} );

	test( 'clicking to close a hovered panel keeps it closed', async ( {
		page,
	} ) => {
		/*
		 * Regression. Hover opened the panel on a timer keyed to the <li>, but
		 * the toggle cleared timers keyed to the BUTTON — so it cleared
		 * nothing, and a click that closed the panel let the pending hover
		 * timer reopen it a moment later. Only reproducible with the cursor
		 * resting on the toggle, which is exactly where a click leaves it.
		 */
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' ).first();
		await toggle.hover();
		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );

		// Outlast both hover timers (120ms open / 240ms close) before believing it.
		await page.waitForTimeout( 600 );
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
		await expect(
			page.locator( '.ableblocks-mega-menu__panel' )
		).toBeHidden();
	} );

	test( 'the rail is tabs, never an ARIA menu', async ( { page } ) => {
		await openPanel( page );
		const panel = page.locator( '.ableblocks-mega-menu__panel' );
		await expect(
			panel.locator( '[role="menu"], [role="menuitem"]' )
		).toHaveCount( 0 );
	} );

	test( 'Escape from inside a pane closes the whole panel', async ( {
		page,
	} ) => {
		await openPanel( page );
		const toggle = page.locator( '.ableblocks-mega-menu__toggle' ).first();

		await page
			.locator( '[role="tabpanel"]:not([hidden]) a' )
			.first()
			.focus();
		await page.keyboard.press( 'Escape' );

		await expect(
			page.locator( '.ableblocks-mega-menu__panel' )
		).toBeHidden();
		await expect( toggle ).toBeFocused();
	} );

	test( 'the category badge is real text, not colour alone', async ( {
		page,
	} ) => {
		await openPanel( page );
		await expect(
			page.locator( '[role="tab"] .ableblocks-mega-menu__badge' )
		).toHaveText( 'New' );
	} );

	test( 'the server sends one tab selected and the rest hidden', async ( {
		page,
	} ) => {
		// Before any JS: the static state must already be correct, or the page
		// arrives with every pane open to a screen reader.
		const html = await ( await page.request.get( PATH ) ).text();
		expect( ( html.match( /aria-selected="true"/g ) || [] ).length ).toBe(
			1
		);
		expect( ( html.match( /role="tabpanel"/g ) || [] ).length ).toBe( 3 );
	} );
} );
