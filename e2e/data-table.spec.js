/**
 * Data Table block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a page at WP_TABLE_TEST_PATH (default /table-test/) containing an
 * ableblocks/data-table with caption "Quarterly revenue", columns
 * [Quarter, Revenue, Region], row headers on, sortable on, and rows:
 *   Q2/200/East, Q1/100/West, Q3/150/North
 * Skips when the page 404s rather than fail.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_TABLE_TEST_PATH || '/table-test/';

test.describe( 'Data Table block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the data table block first.`
		);
	} );

	test( 'axe: no violations', async ( { page } ) => {
		const results = await new AxeBuilder( { page } )
			.include( '.wp-block-ableblocks-data-table' )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'exposes a caption, a labelled scroll region, and header scopes', async ( {
		page,
	} ) => {
		await expect( page.locator( 'caption' ) ).toHaveText(
			/Quarterly revenue/
		);
		const region = page.locator( '.ableblocks-data-table__scroll' );
		await expect( region ).toHaveAttribute( 'role', 'region' );
		await expect( region ).toHaveAttribute(
			'aria-label',
			'Quarterly revenue'
		);
		await expect( region ).toHaveAttribute( 'tabindex', '0' );

		await expect(
			page.locator( 'thead th[scope="col"]' )
		).toHaveCount( 3 );
		await expect(
			page.locator( 'tbody th[scope="row"]' )
		).toHaveCount( 3 );
	} );

	test( 'sorting a numeric column reorders rows, sets aria-sort, and announces', async ( {
		page,
	} ) => {
		const revenueHeader = page.locator( 'th', { hasText: 'Revenue' } );
		const firstRowHeader = () =>
			page.locator( 'tbody tr' ).first().locator( 'th[scope="row"]' );
		const live = page.locator( '.ableblocks-data-table__live' );

		await page.getByRole( 'button', { name: 'Revenue' } ).click();
		await expect( revenueHeader ).toHaveAttribute(
			'aria-sort',
			'ascending'
		);
		// Lowest revenue (100 → Q1) is first.
		await expect( firstRowHeader() ).toHaveText( 'Q1' );
		await expect( live ).toHaveText( 'Sorted by Revenue, ascending' );

		await page.getByRole( 'button', { name: 'Revenue' } ).click();
		await expect( revenueHeader ).toHaveAttribute(
			'aria-sort',
			'descending'
		);
		// Highest revenue (200 → Q2) is first.
		await expect( firstRowHeader() ).toHaveText( 'Q2' );
		await expect( live ).toHaveText( 'Sorted by Revenue, descending' );
	} );

	test( 'only the active column carries aria-sort', async ( { page } ) => {
		await page.getByRole( 'button', { name: 'Quarter' } ).click();
		await expect(
			page.locator( 'thead th[aria-sort="ascending"]' )
		).toHaveCount( 1 );
		await expect(
			page.locator( 'thead th[aria-sort="none"]' )
		).toHaveCount( 2 );
		// Quarter ascending → Q1 first.
		await expect(
			page.locator( 'tbody tr' ).first().locator( 'th[scope="row"]' )
		).toHaveText( 'Q1' );
	} );
} );
