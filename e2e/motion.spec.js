/**
 * Motion extension — gate 5 e2e (development-workflow.md §3).
 *
 * The two guards that matter:
 *  - Content is never stranded invisible. Entrance animations are armed by JS,
 *    so a reveal failure can only ever leave content *showing*.
 *  - Reduced-motion visitors get the finished state, not a hidden one.
 *
 * Requires a page at WP_MOTION_TEST_PATH (default /motion-test/) with an
 * animated, a parallax and a sticky block. Skips when the page 404s.
 */
const { test, expect } = require( '@playwright/test' );

const PAGE_PATH = process.env.WP_MOTION_TEST_PATH || '/motion-test/';

test.describe( 'Motion extension', () => {
	test( 'applies motion hooks and leaves other blocks alone', async ( {
		page,
	} ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip( ! response || response.status() === 404, 'Seed the page.' );

		await expect(
			page.locator( '[data-ableblocks-animation="fade-up"]' )
		).toHaveCount( 1 );
		await expect(
			page.locator( '[data-ableblocks-parallax="30"]' )
		).toHaveCount( 1 );
		await expect(
			page.locator( '.ableblocks-motion--sticky' )
		).toHaveCount( 1 );
		// A block with no motion must not gain the class.
		await expect(
			page.getByText( 'PLAIN paragraph', { exact: false } )
		).not.toHaveClass( /ableblocks-motion/ );
	} );

	test( 'animated content ends up visible, never stranded hidden', async ( {
		page,
	} ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip( ! response || response.status() === 404, 'Seed the page.' );

		const animated = page.getByText( 'ANIMATED fade-up', { exact: false } );
		await expect( animated ).toBeVisible();
		await expect( animated ).toHaveClass( /is-revealed/ );
	} );

	test( 'reduced motion: nothing is armed, content shows immediately', async ( {
		browser,
	} ) => {
		const context = await browser.newContext( {
			reducedMotion: 'reduce',
		} );
		const page = await context.newPage();
		const response = await page.goto( PAGE_PATH );
		test.skip( ! response || response.status() === 404, 'Seed the page.' );

		const animated = page.getByText( 'ANIMATED fade-up', { exact: false } );
		await expect( animated ).toBeVisible();
		// Never armed => never depended on a reveal to become visible.
		await expect( animated ).not.toHaveClass( /is-armed/ );

		// Parallax must not displace anything.
		const translate = await page
			.locator( '[data-ableblocks-parallax]' )
			.first()
			.evaluate( ( el ) => window.getComputedStyle( el ).translate );
		expect( [ 'none', '', '0px' ] ).toContain( translate );

		await context.close();
	} );

	test( 'sticky reserves scroll padding so focus is never obscured', async ( {
		page,
	} ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip( ! response || response.status() === 404, 'Seed the page.' );

		// WCAG 2.4.11: the sticky block's height + offset is reserved on <html>.
		const padding = await page.evaluate(
			() =>
				window.getComputedStyle( document.documentElement )
					.scrollPaddingBlockStart
		);
		expect( padding ).not.toBe( 'auto' );
		expect( parseInt( padding, 10 ) ).toBeGreaterThan( 0 );
	} );
} );
