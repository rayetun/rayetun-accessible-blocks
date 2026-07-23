import { hasMotion, normalizeMotion, describeMotion, DEFAULTS } from './motion';

describe( 'hasMotion', () => {
	it( 'is false for nothing configured', () => {
		expect( hasMotion( undefined ) ).toBe( false );
		expect( hasMotion( {} ) ).toBe( false );
		expect( hasMotion( DEFAULTS ) ).toBe( false );
	} );

	it( 'is true for any single active effect', () => {
		expect( hasMotion( { animation: 'fade-up' } ) ).toBe( true );
		expect( hasMotion( { parallax: 20 } ) ).toBe( true );
		expect( hasMotion( { parallax: -20 } ) ).toBe( true );
		expect( hasMotion( { sticky: true } ) ).toBe( true );
	} );

	it( 'ignores an unknown animation name', () => {
		expect( hasMotion( { animation: 'backflip' } ) ).toBe( false );
	} );

	it( 'recognises the diagonal and zoom-out presets', () => {
		expect( hasMotion( { animation: 'fade-up-left' } ) ).toBe( true );
		expect( hasMotion( { animation: 'zoom-out' } ) ).toBe( true );
	} );
} );

describe( 'normalizeMotion', () => {
	it( 'fills defaults for an empty value', () => {
		expect( normalizeMotion( undefined ) ).toEqual( DEFAULTS );
	} );

	it( 'drops an unknown animation rather than passing it through', () => {
		expect( normalizeMotion( { animation: 'backflip' } ).animation ).toBe(
			''
		);
	} );

	it( 'clamps out-of-range values', () => {
		const motion = normalizeMotion( {
			duration: 99999,
			delay: -100,
			parallax: 900,
			stickyOffset: 9999,
		} );
		expect( motion.duration ).toBe( 2000 );
		expect( motion.delay ).toBe( 0 );
		expect( motion.parallax ).toBe( 50 );
		expect( motion.stickyOffset ).toBe( 400 );
	} );

	it( 'falls back rather than emitting NaN for junk', () => {
		const motion = normalizeMotion( {
			duration: 'soon',
			parallax: 'lots',
		} );
		expect( motion.duration ).toBe( DEFAULTS.duration );
		expect( motion.parallax ).toBe( DEFAULTS.parallax );
	} );

	it( 'coerces sticky strictly', () => {
		expect( normalizeMotion( { sticky: 'yes' } ).sticky ).toBe( false );
		expect( normalizeMotion( { sticky: true } ).sticky ).toBe( true );
	} );
} );

describe( 'describeMotion', () => {
	it( 'is empty when nothing is active', () => {
		expect( describeMotion( {} ) ).toBe( '' );
	} );

	it( 'lists each active effect', () => {
		const summary = describeMotion( {
			animation: 'fade-up',
			parallax: 20,
			sticky: true,
		} );
		expect( summary ).toContain( 'fade-up' );
		expect( summary ).toMatch( /parallax/i );
		expect( summary ).toMatch( /sticky/i );
	} );
} );
