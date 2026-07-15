/**
 * Modal block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a wp-env site with a published page containing the modal block at
 * WP_MODAL_TEST_PATH (default /modal-test/). Seeding is manual until the
 * fixture setup lands; specs skip when the page 404s rather than fail.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_MODAL_TEST_PATH || '/modal-test/';

test.describe( 'Modal block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the modal block first.`
		);
	} );

	test( 'axe: no violations with the dialog closed and open', async ( {
		page,
	} ) => {
		// Scope to our block so the scan isn't polluted by theme/other-plugin
		// markup elsewhere on the page.
		const scan = () =>
			new AxeBuilder( { page } )
				.include( '.wp-block-ableblocks-modal' )
				.analyze();

		let results = await scan();
		expect( results.violations ).toEqual( [] );

		await page.getByRole( 'button', { name: /open/i } ).click();
		results = await scan();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'keyboard: open with Enter, close with Escape, focus returns to trigger', async ( {
		page,
	} ) => {
		const trigger = page.locator( '.ableblocks-modal__trigger' );
		await trigger.focus();
		await page.keyboard.press( 'Enter' );

		const dialog = page.locator( '.ableblocks-modal__dialog' );
		await expect( dialog ).toHaveAttribute( 'open', '' );

		// Focus must be inside the dialog while open (2.4.3).
		const focusInsideDialog = await dialog.evaluate( ( el ) =>
			el.contains( el.ownerDocument.activeElement )
		);
		expect( focusInsideDialog ).toBe( true );

		await page.keyboard.press( 'Escape' );
		await expect( dialog ).not.toHaveAttribute( 'open', '' );
		await expect( trigger ).toBeFocused();
	} );

	test( 'close button dismisses the dialog', async ( { page } ) => {
		await page.locator( '.ableblocks-modal__trigger' ).click();
		await page
			.getByRole( 'button', { name: /close dialog/i } )
			.click();
		await expect(
			page.locator( '.ableblocks-modal__dialog' )
		).not.toHaveAttribute( 'open', '' );
	} );
} );
