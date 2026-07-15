/**
 * Menu block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a wp-env page at WP_MENU_TEST_PATH (default /menu-test/) containing
 * an ableblocks/menu with at least one submenu-bearing item. Specs skip when
 * the page 404s rather than fail.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_MENU_TEST_PATH || '/menu-test/';

test.describe( 'Menu block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the menu block first.`
		);
	} );

	test( 'axe: no violations with a submenu closed and open', async ( {
		page,
	} ) => {
		// Scope to our block so the scan isn't polluted by theme/other-plugin
		// markup elsewhere on the page.
		const scan = () =>
			new AxeBuilder( { page } )
				.include( '.wp-block-ableblocks-menu' )
				.analyze();

		let results = await scan();
		expect( results.violations ).toEqual( [] );

		await page
			.locator( '.ableblocks-menu__submenu-toggle' )
			.first()
			.click();
		results = await scan();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'submenu toggle exposes and updates aria-expanded', async ( {
		page,
	} ) => {
		const toggle = page
			.locator( '.ableblocks-menu__submenu-toggle' )
			.first();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );

		const submenuId = await toggle.getAttribute( 'aria-controls' );
		const submenu = page.locator( `#${ submenuId }` );
		await expect( submenu ).toBeHidden();

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
		await expect( submenu ).toBeVisible();
	} );

	test( 'Escape closes the submenu and returns focus to its toggle', async ( {
		page,
	} ) => {
		const toggle = page
			.locator( '.ableblocks-menu__submenu-toggle' )
			.first();
		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );

		await page.keyboard.press( 'Escape' );
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
		await expect( toggle ).toBeFocused();
	} );

	test( 'mobile toggle is a real button controlling the list', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 480, height: 900 } );
		const toggle = page.locator( '.ableblocks-menu__toggle' );
		await expect( toggle ).toBeVisible();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );

		const listId = await toggle.getAttribute( 'aria-controls' );
		const list = page.locator( `#${ listId }` );
		await expect( list ).toBeHidden();

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
		await expect( list ).toBeVisible();
	} );
} );
