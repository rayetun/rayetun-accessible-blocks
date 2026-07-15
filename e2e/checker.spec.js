/**
 * In-editor accessibility checker — editor integration test (gate 5, editor).
 *
 * Drives wp-admin, so it needs admin credentials and a seeded page id (a page
 * containing a deliberately-misconfigured ableblocks/modal — empty title and
 * trigger). Skips when those aren't provided, since it's environment-specific
 * and can't run in CI without a WordPress install.
 *   WP_ADMIN_USER · WP_ADMIN_PASS · WP_CHECKER_POST_ID
 */
const { test, expect } = require( '@playwright/test' );

const BASE = process.env.WP_BASE_URL || 'http://inclusio-dev.local';
const USER = process.env.WP_ADMIN_USER;
const PASS = process.env.WP_ADMIN_PASS;
const POST_ID = process.env.WP_CHECKER_POST_ID;

test.describe( 'In-editor accessibility checker', () => {
	test.skip(
		! USER || ! PASS || ! POST_ID,
		'Set WP_ADMIN_USER, WP_ADMIN_PASS, WP_CHECKER_POST_ID to run the editor test.'
	);

	test( 'surfaces a warning for a misconfigured block, with no console errors', async ( {
		page,
	} ) => {
		test.setTimeout( 90000 );
		const errors = [];
		page.on(
			'console',
			( m ) => m.type() === 'error' && errors.push( m.text() )
		);

		await page.goto( `${ BASE }/wp-login.php` );
		await page.fill( '#user_login', USER );
		await page.fill( '#user_pass', PASS );
		await page.click( '#wp-submit' );
		await page.waitForURL( /wp-admin/, { timeout: 30000 } );

		await page.goto(
			`${ BASE }/wp-admin/post.php?post=${ POST_ID }&action=edit`
		);
		await page.waitForSelector( 'iframe[name="editor-canvas"]', {
			timeout: 45000,
		} );
		await page.keyboard.press( 'Escape' ); // dismiss the welcome guide

		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		await canvas
			.locator( '.wp-block-ableblocks-modal' )
			.first()
			.click( { timeout: 20000 } );

		const panel = page.getByRole( 'button', { name: 'Accessibility' } );
		await expect( panel ).toBeVisible( { timeout: 15000 } );
		if ( ( await panel.getAttribute( 'aria-expanded' ) ) === 'false' ) {
			await panel.click();
		}
		await expect(
			page.getByText( 'Dialog has only a generic name' ).first()
		).toBeVisible();
		expect( errors ).toEqual( [] );
	} );
} );
