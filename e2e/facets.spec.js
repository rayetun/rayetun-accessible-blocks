/**
 * Query Facets (ADR-005) on live WordPress.
 *
 * Seed the page, then:
 *   WP_FACETS_TEST_PATH=http://inclusio-dev.local/facets-e2e/
 * See e2e/LOCAL.md.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PATH = process.env.WP_FACETS_TEST_PATH || '/facets-e2e/';
const GRID = '.ableblocks-query-grid';

/**
 * The server-rendered total for the current URL.
 *
 * @param {import('@playwright/test').Page} page Page.
 * @return {Promise<number>} Result count.
 */
async function count( page ) {
	const el = page.locator( '[data-result-count]' ).first();
	return parseInt( await el.getAttribute( 'data-result-count' ), 10 );
}

test.describe( 'Query Facets', () => {
	test( 'axe: no violations, unfiltered and filtered', async ( { page } ) => {
		await page.goto( PATH );
		let results = await new AxeBuilder( { page } )
			.include( GRID )
			.analyze();
		expect( results.violations ).toEqual( [] );

		await page.goto( PATH + '?ab-1-category%5B%5D=abf-news' );
		results = await new AxeBuilder( { page } ).include( GRID ).analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'each facet is a labelled fieldset of real checkboxes', async ( {
		page,
	} ) => {
		await page.goto( PATH );
		// A group of related checkboxes IS a fieldset; the legend is announced
		// with each option, so "News" is heard as "Categories, News".
		const group = page.getByRole( 'group', { name: /categor/i } );
		await expect( group ).toBeVisible();
		await expect(
			group.getByRole( 'checkbox', { name: 'Facet News' } )
		).toBeVisible();
		await expect(
			page.getByRole( 'searchbox', { name: /search/i } )
		).toBeVisible();
	} );

	test.describe( 'without JavaScript', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'the facet form still filters — it is a real GET form', async ( {
			page,
		} ) => {
			// The whole point of ADR-005's progressive enhancement: if our
			// script never runs, filtering degrades to a page load, not to a
			// row of buttons that do nothing.
			await page.goto( PATH );
			const all = await count( page );

			await page.getByRole( 'checkbox', { name: 'Facet News' } ).check();
			await page.getByRole( 'button', { name: /filter/i } ).click();
			await page.waitForLoadState( 'domcontentloaded' );

			expect( page.url() ).toContain( 'ab-1-category' );
			const filtered = await count( page );
			expect( filtered ).toBeLessThan( all );
			// And the form comes back reflecting what was asked for.
			await expect(
				page.getByRole( 'checkbox', { name: 'Facet News' } )
			).toBeChecked();
		} );
	} );

	test( 'filtering swaps results in place, without reloading', async ( {
		page,
	} ) => {
		await page.goto( PATH );
		await page.evaluate( () => {
			window.__noReload = true;
		} );
		const all = await count( page );

		await page.locator( '#ab-1-category-abf-news' ).check();
		await expect
			.poll( async () => await count( page ) )
			.toBeLessThan( all );

		expect( await page.evaluate( () => window.__noReload ) ).toBe( true );
		expect( decodeURIComponent( page.url() ) ).toContain(
			'ab-1-category[]=abf-news'
		);
	} );

	test( 'focus stays on the control the visitor just used', async ( {
		page,
	} ) => {
		/*
		 * The reason this block exists. The region swap re-renders the very
		 * checkbox being ticked; without restoring focus by id it falls to
		 * <body> and a keyboard user is dumped at the top of the document.
		 * Core's router has no focus handling, and core/query's own answer
		 * (focus the first result) is right for pagination and wrong here.
		 */
		await page.goto( PATH );
		const news = page.locator( '#ab-1-category-abf-news' );
		await news.focus();
		await news.check();

		await expect( news ).toBeFocused();
		await expect( news ).toBeChecked();
	} );

	test( 'the result count is announced, politely', async ( { page } ) => {
		await page.goto( PATH );
		await page.locator( '#ab-1-category-abf-news' ).check();

		const live = page.locator( '#ableblocks-a11y-live-polite' );
		await expect( live ).toHaveText( /\d+ results/ );
		// Polite, and outside the swapped region so it can't be replaced
		// mid-announcement.
		await expect( live ).toHaveAttribute( 'aria-live', 'polite' );
	} );

	test( 'facets combine: AND across taxonomies, OR within one', async ( {
		page,
	} ) => {
		await page.goto( PATH + '?ab-1-category%5B%5D=abf-guides' );
		const guides = await count( page );

		// Adding a tag narrows.
		await page.goto(
			PATH +
				'?ab-1-category%5B%5D=abf-guides&ab-1-post_tag%5B%5D=abf-advanced'
		);
		expect( await count( page ) ).toBeLessThan( guides );

		// Adding a second category within the same facet widens.
		await page.goto(
			PATH +
				'?ab-1-category%5B%5D=abf-guides&ab-1-category%5B%5D=abf-news'
		);
		expect( await count( page ) ).toBeGreaterThan( guides );
	} );

	test( 'search looks through the archive, not just the page', async ( {
		page,
	} ) => {
		await page.goto( PATH + '?ab-1-s=Quokka' );
		const n = await count( page );
		expect( n ).toBeGreaterThan( 0 );
		await expect(
			page.locator( `${ GRID } .ableblocks-query-grid__item` )
		).toHaveCount( n );
	} );

	test( 'no matches is an answer, not a disappearance', async ( {
		page,
	} ) => {
		await page.goto( PATH + '?ab-1-s=zzzznothingmatches' );
		// The block stays, the filters stay, and it says so — vanishing would
		// strand the visitor with no way back.
		await expect( page.locator( GRID ) ).toBeVisible();
		await expect(
			page.locator( '.ableblocks-query-grid__empty' )
		).toBeVisible();
		await expect(
			page.getByRole( 'checkbox', { name: 'Facet News' } )
		).toBeVisible();
	} );

	test( 'Clear all appears only when filtered, and clears', async ( {
		page,
	} ) => {
		await page.goto( PATH );
		await expect(
			page.getByRole( 'link', { name: /clear all/i } )
		).toHaveCount( 0 );

		await page.goto( PATH + '?ab-1-category%5B%5D=abf-news' );
		const filtered = await count( page );
		await page.getByRole( 'link', { name: /clear all/i } ).click();

		await expect
			.poll( async () => await count( page ) )
			.toBeGreaterThan( filtered );
		await expect(
			page.locator( '#ab-1-category-abf-news' )
		).not.toBeChecked();
	} );

	test( 'the URL carries the state: shareable and back-button correct', async ( {
		page,
	} ) => {
		await page.goto( PATH );
		const all = await count( page );

		await page.locator( '#ab-1-category-abf-news' ).check();
		await expect
			.poll( async () => await count( page ) )
			.toBeLessThan( all );

		await page.goBack();
		await expect.poll( async () => await count( page ) ).toBe( all );
		await expect(
			page.locator( '#ab-1-category-abf-news' )
		).not.toBeChecked();
	} );

	test( 'an unknown facet arg is ignored, not queried', async ( {
		page,
	} ) => {
		// The allowlist: which fields may be queried comes from the block's
		// attributes, never from the URL.
		await page.goto( PATH );
		const all = await count( page );

		await page.goto(
			PATH + '?ab-1-evil%5B%5D=x&ab-1-post_status%5B%5D=draft'
		);
		expect( await count( page ) ).toBe( all );
	} );
} );
