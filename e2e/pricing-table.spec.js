/**
 * Pricing Table block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a page at WP_PRICING_TEST_PATH (default /pricing-test/) containing
 * an ableblocks/pricing-table labelled "Subscription plans" with a Starter
 * plan ($9 / mo, $90 / yr) and a featured Pro plan. Skips when the page 404s.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_PRICING_TEST_PATH || '/pricing-test/';

test.describe( 'Pricing Table block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the pricing table block first.`
		);
	} );

	test( 'axe: no violations', async ( { page } ) => {
		const results = await new AxeBuilder( { page } )
			.include( '.wp-block-ableblocks-pricing-table' )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'exposes a labelled group and a monthly/annual radio group', async ( {
		page,
	} ) => {
		const group = page.locator( '.wp-block-ableblocks-pricing-table' );
		await expect( group ).toHaveAttribute( 'role', 'group' );
		await expect( group ).toHaveAttribute(
			'aria-label',
			'Subscription plans'
		);
		await expect( page.getByRole( 'radio', { name: 'Monthly' } ) ).toBeChecked();
		await expect(
			page.getByRole( 'radio', { name: 'Annual' } )
		).not.toBeChecked();
	} );

	test( 'shows monthly prices by default, annual hidden', async ( {
		page,
	} ) => {
		await expect(
			page.locator( '.ableblocks-pricing-plan__price--monthly' ).first()
		).toBeVisible();
		await expect(
			page.locator( '.ableblocks-pricing-plan__price--annual' ).first()
		).toBeHidden();
	} );

	test( 'switching to annual swaps prices and announces the change', async ( {
		page,
	} ) => {
		// Click the label (as a mouse user does) — the native radio is
		// visually hidden and the label carries the visible target.
		await page
			.locator( 'label.ableblocks-pricing-table__option', {
				hasText: 'Annual',
			} )
			.click();

		await expect(
			page.locator( '.wp-block-ableblocks-pricing-table' )
		).toHaveAttribute( 'data-billing', 'annual' );
		await expect(
			page.locator( '.ableblocks-pricing-plan__price--annual' ).first()
		).toBeVisible();
		await expect(
			page.locator( '.ableblocks-pricing-plan__price--monthly' ).first()
		).toBeHidden();
		await expect(
			page.locator( '.ableblocks-pricing-table__live' )
		).toHaveText( 'Showing annual prices' );
	} );

	test( 'the billing choice is keyboard-operable via arrow keys', async ( {
		page,
	} ) => {
		// Focus the checked (Monthly) radio, then arrow to Annual — native
		// radio-group keyboard behavior.
		await page
			.getByRole( 'radio', { name: 'Monthly' } )
			.focus();
		await page.keyboard.press( 'ArrowRight' );
		await expect(
			page.getByRole( 'radio', { name: 'Annual' } )
		).toBeChecked();
		await expect(
			page.locator( '.wp-block-ableblocks-pricing-table' )
		).toHaveAttribute( 'data-billing', 'annual' );
	} );

	test( 'the recommended plan is marked with a text badge', async ( {
		page,
	} ) => {
		await expect(
			page.locator( '.ableblocks-pricing-plan__badge' )
		).toHaveText( 'Most popular' );
	} );

	test( 'the badge and selected toggle segment are legible (fill ≠ text)', async ( {
		page,
	} ) => {
		// Guards the white-on-white regression: a filled surface must not paint
		// its text the same color as its background.
		const badge = await page
			.locator( '.ableblocks-pricing-plan__badge' )
			.evaluate( ( el ) => {
				const s = window.getComputedStyle( el );
				return { bg: s.backgroundColor, fg: s.color };
			} );
		expect( badge.fg ).not.toBe( badge.bg );

		const segment = await page
			.locator(
				'.ableblocks-pricing-table__option input:checked + span'
			)
			.evaluate( ( el ) => {
				const s = window.getComputedStyle( el );
				return { bg: s.backgroundColor, fg: s.color };
			} );
		expect( segment.fg ).not.toBe( segment.bg );
	} );
} );
