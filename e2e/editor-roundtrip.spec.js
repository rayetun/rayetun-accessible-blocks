/**
 * Editor round-trip: does authored content survive being saved?
 *
 * The gap this fills. Every other spec seeds post_content directly with PHP and
 * asserts on the FRONT END — so nothing ever went through the editor's save
 * path. That let ableblocks/mega-menu ship with `save: () => null`, which
 * serializes the block self-closing: attributes survive, every inner block is
 * destroyed. The front end looked perfect and the whole suite stayed green.
 * The owner found it by opening a page and pressing Update.
 *
 * Rendering correctly and persisting correctly are different claims, and we
 * were only testing the first.
 *
 * Runs against live WP with an admin who can edit the seeded page:
 *   WP_ADMIN_USER · WP_ADMIN_PASS · WP_ROUNDTRIP_POST_ID
 * Skipped without them, like checker.spec.js. See e2e/LOCAL.md.
 */
const { test, expect } = require( '@playwright/test' );

const USER = process.env.WP_ADMIN_USER;
const PASS = process.env.WP_ADMIN_PASS;
const POST_ID = process.env.WP_ROUNDTRIP_POST_ID;

test.describe( 'Editor round-trip', () => {
	test.skip(
		! USER || ! PASS || ! POST_ID,
		'Set WP_ADMIN_USER, WP_ADMIN_PASS, WP_ROUNDTRIP_POST_ID to run the editor round-trip test.'
	);

	test( 'saving a page keeps the mega menu’s categories', async ( {
		page,
	} ) => {
		await page.goto( '/wp-login.php' );
		await page.fill( '#user_login', USER );
		await page.fill( '#user_pass', PASS );
		await page.click( '#wp-submit' );

		await page.goto( `/wp-admin/post.php?post=${ POST_ID }&action=edit` );
		await page.waitForFunction(
			() =>
				window.wp?.data?.select( 'core/block-editor' )?.getBlocks?.()
					?.length > 0,
			null,
			{ timeout: 30000 }
		);

		const countSections = () =>
			page.evaluate( () => {
				const walk = ( blocks ) =>
					blocks.reduce(
						( n, b ) =>
							n +
							( 'ableblocks/mega-section' === b.name ? 1 : 0 ) +
							walk( b.innerBlocks || [] ),
						0
					);
				return walk(
					wp.data.select( 'core/block-editor' ).getBlocks()
				);
			} );

		// The editor parsed them...
		expect( await countSections() ).toBeGreaterThan( 0 );

		// ...and serializing (what a save writes) must keep them. A block that
		// serializes self-closing has thrown its children away.
		const serialized = await page.evaluate( () =>
			wp.blocks.serialize(
				wp.data.select( 'core/block-editor' ).getBlocks()
			)
		);
		expect( serialized ).not.toMatch(
			/wp:ableblocks\/mega-menu[^>]*\/-->/
		);
		expect( serialized ).toContain( 'wp:ableblocks/mega-section' );

		// Save for real, reload from the database, and count again.
		await page.evaluate( async () => {
			const b = wp.data.select( 'core/block-editor' ).getBlocks()[ 0 ];
			wp.data
				.dispatch( 'core/block-editor' )
				.updateBlockAttributes( b.clientId, {} );
			await wp.data.dispatch( 'core/editor' ).savePost();
		} );
		await page.waitForTimeout( 3000 );

		await page.reload();
		await page.waitForFunction(
			() =>
				window.wp?.data?.select( 'core/block-editor' )?.getBlocks?.()
					?.length > 0,
			null,
			{ timeout: 30000 }
		);
		expect( await countSections() ).toBeGreaterThan( 0 );
	} );
} );
