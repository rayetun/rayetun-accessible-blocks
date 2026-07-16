/**
 * Query Grid block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a page at WP_QG_TEST_PATH (default /qg-test/) containing an
 * ableblocks/query-grid filtering by category, with two posts in the "AB News"
 * category. Skips when the page 404s.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_QG_TEST_PATH || '/qg-test/';

test.describe( 'Query Grid block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the query grid block first.`
		);
	} );

	test( 'axe: no violations', async ( { page } ) => {
		const results = await new AxeBuilder( { page } )
			.include( '.wp-block-ableblocks-query-grid' )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'renders a labelled filter group and a semantic list', async ( {
		page,
	} ) => {
		const group = page.locator( '.ableblocks-query-grid__filters' );
		await expect( group ).toHaveAttribute( 'role', 'group' );
		await expect( group ).toHaveAttribute( 'aria-label', /categor/i );
		await expect(
			page.getByRole( 'button', { name: 'All' } )
		).toHaveAttribute( 'aria-pressed', 'true' );
		await expect(
			page.locator( '.ableblocks-query-grid__list' )
		).toHaveAttribute( 'role', 'list' );
	} );

	test( 'filtering shows only matching items, updates pressed state, and announces the count', async ( {
		page,
	} ) => {
		await page.getByRole( 'button', { name: 'AB News' } ).click();

		// Only "AB News" items remain visible.
		const visible = page.locator(
			'.ableblocks-query-grid__item:not([hidden])'
		);
		await expect( visible ).toHaveCount( 2 );
		for ( const item of await visible.all() ) {
			await expect( item ).toHaveAttribute( 'data-terms', /ab-news/ );
		}

		// Pressed state moves to the active filter.
		await expect(
			page.getByRole( 'button', { name: 'AB News' } )
		).toHaveAttribute( 'aria-pressed', 'true' );
		await expect(
			page.getByRole( 'button', { name: 'All' } )
		).toHaveAttribute( 'aria-pressed', 'false' );

		// Count announced.
		await expect(
			page.locator( '.ableblocks-query-grid__live' )
		).toHaveText( '2 results' );
	} );

	test( 'featured images are cropped to a uniform size', async ( {
		page,
	} ) => {
		const images = await page
			.locator( '.ableblocks-query-grid__image' )
			.all();
		test.skip( images.length < 2, 'Needs at least two featured images.' );

		const heights = [];
		for ( const image of images ) {
			const box = await image.boundingBox();
			heights.push( Math.round( box.height ) );
		}
		// Every card's image box is the same height (uniform aspect-ratio crop).
		expect( new Set( heights ).size ).toBe( 1 );
	} );

	test( 'the All filter restores every item', async ( { page } ) => {
		const total = await page
			.locator( '.ableblocks-query-grid__item' )
			.count();

		await page.getByRole( 'button', { name: 'AB News' } ).click();
		await page.getByRole( 'button', { name: 'All' } ).click();

		await expect(
			page.locator( '.ableblocks-query-grid__item:not([hidden])' )
		).toHaveCount( total );
	} );
} );
