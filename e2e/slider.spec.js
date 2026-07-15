/**
 * Slider block — gate 5 e2e (development-workflow.md §3).
 *
 * Requires a wp-env / LocalWP page at WP_SLIDER_TEST_PATH (default
 * /slider-test/) containing an ableblocks/slider with 3 slides, arrows,
 * dots, and autoplay on (with a long interval so it doesn't advance mid-test).
 * Specs skip when the page 404s rather than fail.
 */
const { test, expect } = require( '@playwright/test' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const PAGE_PATH = process.env.WP_SLIDER_TEST_PATH || '/slider-test/';

test.describe( 'Slider block', () => {
	test.beforeEach( async ( { page } ) => {
		const response = await page.goto( PAGE_PATH );
		test.skip(
			! response || response.status() === 404,
			`Seed a page at ${ PAGE_PATH } containing the slider block first.`
		);
	} );

	test( 'axe: no violations', async ( { page } ) => {
		const results = await new AxeBuilder( { page } )
			.include( '.wp-block-ableblocks-slider' )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	test( 'only the first slide is visible on load', async ( { page } ) => {
		const slides = page.locator( '.ableblocks-slider__slide' );
		await expect( slides ).toHaveCount( 3 );
		await expect( slides.nth( 0 ) ).toBeVisible();
		await expect( slides.nth( 1 ) ).toBeHidden();
		await expect( slides.nth( 2 ) ).toBeHidden();
	} );

	test( 'Next / Previous advance and loop', async ( { page } ) => {
		const slides = page.locator( '.ableblocks-slider__slide' );

		await page.getByRole( 'button', { name: 'Next slide' } ).click();
		await expect( slides.nth( 1 ) ).toBeVisible();
		await expect( slides.nth( 0 ) ).toBeHidden();

		// Previous from slide 1 wraps to the last slide (loop on).
		await page.getByRole( 'button', { name: 'Previous slide' } ).click();
		await expect( slides.nth( 0 ) ).toBeVisible();
		await page.getByRole( 'button', { name: 'Previous slide' } ).click();
		await expect( slides.nth( 2 ) ).toBeVisible();
	} );

	test( 'dots reflect and control the current slide', async ( { page } ) => {
		const dots = page.locator( '.ableblocks-slider__dot' );
		await expect( dots.nth( 0 ) ).toHaveAttribute( 'aria-current', 'true' );

		await dots.nth( 2 ).click();
		await expect(
			page.locator( '.ableblocks-slider__slide' ).nth( 2 )
		).toBeVisible();
		await expect( dots.nth( 2 ) ).toHaveAttribute( 'aria-current', 'true' );
		await expect( dots.nth( 0 ) ).not.toHaveAttribute( 'aria-current' );
	} );

	test( 'live region announces the current slide as a full phrase', async ( {
		page,
	} ) => {
		const live = page.locator( '.ableblocks-slider__live' );
		await page.getByRole( 'button', { name: 'Next slide' } ).click();
		await expect( live ).toHaveText( 'Slide 2 of 3' );
	} );

	test( 'pause button toggles play state and accessible name', async ( {
		page,
	} ) => {
		const toggle = page.locator( '.ableblocks-slider__toggle' );
		await expect( toggle ).toHaveAttribute( 'data-playing', 'true' );
		await expect( toggle ).toHaveAttribute( 'aria-label', /pause/i );

		await toggle.click();
		await expect( toggle ).toHaveAttribute( 'data-playing', 'false' );
		await expect( toggle ).toHaveAttribute( 'aria-label', /start/i );
	} );

	test( 'control icon stays legible against its own button background', async ( {
		page,
	} ) => {
		// Guards the "white icon on white button" regression: the control's
		// foreground (which the icon inherits via currentColor) must differ
		// from its own background regardless of the slider's text/background.
		const colors = await page
			.locator( '.ableblocks-slider__toggle' )
			.evaluate( ( el ) => {
				const s = window.getComputedStyle( el );
				return { bg: s.backgroundColor, fg: s.color };
			} );
		expect( colors.fg ).not.toBe( colors.bg );
	} );

	test( 'carousel and slides expose APG roles', async ( { page } ) => {
		const carousel = page.locator( '.wp-block-ableblocks-slider' );
		await expect( carousel ).toHaveAttribute(
			'aria-roledescription',
			'carousel'
		);
		await expect(
			page.locator( '.ableblocks-slider__slide' ).first()
		).toHaveAttribute( 'aria-roledescription', 'slide' );
	} );

	// Keyboard operation — exercised with real key events, not synthetic
	// clicks, so activation and arrow-key navigation are both covered.
	const slides = ( page ) => page.locator( '.ableblocks-slider__slide' );

	test( 'Enter and Space activate the Next control', async ( { page } ) => {
		const next = page.getByRole( 'button', { name: 'Next slide' } );
		await next.focus();
		await expect( next ).toBeFocused();

		await page.keyboard.press( 'Enter' );
		await expect( slides( page ).nth( 1 ) ).toBeVisible();

		await page.keyboard.press( 'Space' );
		await expect( slides( page ).nth( 2 ) ).toBeVisible();
	} );

	test( 'Arrow keys navigate when a control is focused', async ( {
		page,
	} ) => {
		await page.getByRole( 'button', { name: 'Next slide' } ).focus();

		await page.keyboard.press( 'ArrowRight' );
		await expect( slides( page ).nth( 1 ) ).toBeVisible();

		await page.keyboard.press( 'ArrowLeft' );
		await expect( slides( page ).nth( 0 ) ).toBeVisible();

		await page.keyboard.press( 'End' );
		await expect( slides( page ).nth( 2 ) ).toBeVisible();

		await page.keyboard.press( 'Home' );
		await expect( slides( page ).nth( 0 ) ).toBeVisible();
	} );

	test( 'arrow keys are ignored when focus is in slide content', async ( {
		page,
	} ) => {
		// Pressing an arrow while a slide link has focus must NOT change slide
		// (the handler is scoped to the controls, not slide content).
		await page.locator( '.ableblocks-slider__slide a' ).first().focus();
		await page.keyboard.press( 'ArrowRight' );
		await expect( slides( page ).nth( 0 ) ).toBeVisible();
	} );
} );
