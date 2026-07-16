/**
 * Conditional Display — gate 5 e2e (development-workflow.md §3), ADR-001.
 *
 * Guards the core promise: content hidden by a privacy condition is **absent
 * from the HTML** for visitors who don't satisfy it — not CSS-hidden, not
 * aria-hidden. Playwright browses anonymously, which is exactly the visitor
 * that must never receive members-only markup.
 *
 * Requires a page at WP_VIS_TEST_PATH (default /vis-test/) whose paragraphs
 * carry ableblocksVisibility rules. Skips when the page 404s.
 */
const { test, expect } = require( '@playwright/test' );

const PAGE_PATH = process.env.WP_VIS_TEST_PATH || '/vis-test/';

test.describe( 'Conditional Display (anonymous visitor)', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } with visibility rules first.`
		);
	} );

	test( 'logged-in-only content is absent from the HTML, not merely hidden', async ( {
		page,
	} ) => {
		// Not toBeHidden() — the markup must not exist at all.
		const html = await page.content();
		expect( html ).not.toContain( 'MEMBERS-ONLY' );
		expect( html ).not.toContain( 'ADMINS-ONLY' );
		expect( html ).not.toContain( 'EDITORS-ONLY' );
	} );

	test( 'logged-out-only and unconditional content render', async ( {
		page,
	} ) => {
		await expect(
			page.getByText( 'ANONYMOUS-ONLY', { exact: false } )
		).toBeVisible();
		await expect(
			page.getByText( 'ALWAYS-VISIBLE', { exact: false } )
		).toBeVisible();
	} );

	test( 'a half-configured role rule fails open rather than hiding from everyone', async ( {
		page,
	} ) => {
		await expect(
			page.getByText( 'HALF-CONFIGURED', { exact: false } )
		).toBeVisible();
	} );
} );
