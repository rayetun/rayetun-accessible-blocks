import {
	contrastRatio,
	suggestAccessibleColor,
	NON_TEXT_CONTRAST_MIN,
} from './contrast';

describe( 'contrastRatio', () => {
	it( 'returns 21 for black on white', () => {
		expect( contrastRatio( '#000000', '#ffffff' ) ).toBeCloseTo( 21, 0 );
	} );

	it( 'returns 1 for identical colors', () => {
		expect( contrastRatio( '#1e1e1e', '#1e1e1e' ) ).toBeCloseTo( 1, 5 );
	} );

	it( 'is order-independent', () => {
		expect( contrastRatio( '#fff', '#000' ) ).toBeCloseTo(
			contrastRatio( '#000', '#fff' ),
			5
		);
	} );

	it( 'expands 3- and 4-digit hex', () => {
		expect( contrastRatio( '#fff', '#000' ) ).toBeCloseTo( 21, 0 );
		// 4-digit (with alpha nibble) parses the rgb part.
		expect( contrastRatio( '#fff0', '#000f' ) ).toBeCloseTo( 21, 0 );
	} );

	it( 'parses rgb() and rgba() (ignoring alpha)', () => {
		expect( contrastRatio( 'rgb(0,0,0)', 'rgb(255,255,255)' ) ).toBeCloseTo(
			21,
			0
		);
		expect( contrastRatio( 'rgba(30,30,30,0.5)', '#1e1e1e' ) ).toBeCloseTo(
			1,
			5
		);
	} );

	it( 'returns null when a color cannot be parsed', () => {
		expect( contrastRatio( 'rebeccapurple', '#fff' ) ).toBeNull();
		expect( contrastRatio( '', '#fff' ) ).toBeNull();
		expect( contrastRatio( undefined, '#fff' ) ).toBeNull();
	} );

	it( 'flags a low-contrast UI pairing against the 3:1 minimum', () => {
		// Dark grey icon on a slightly darker grey button — a real footgun.
		const ratio = contrastRatio( '#555555', '#333333' );
		expect( ratio ).toBeLessThan( NON_TEXT_CONTRAST_MIN );

		// White on a mid indigo clears 3:1.
		expect( contrastRatio( '#ffffff', '#4b2e83' ) ).toBeGreaterThan(
			NON_TEXT_CONTRAST_MIN
		);
	} );
} );

describe( 'suggestAccessibleColor', () => {
	it( 'darkens light grey text on white until it passes 4.5:1', () => {
		const suggestion = suggestAccessibleColor( '#999999', '#ffffff', 4.5 );
		expect( suggestion ).toMatch( /^#[0-9a-f]{6}$/ );
		expect( contrastRatio( suggestion, '#ffffff' ) ).toBeGreaterThanOrEqual(
			4.5
		);
	} );

	it( 'lightens dark-ish text on a dark background', () => {
		const suggestion = suggestAccessibleColor( '#555555', '#222222', 4.5 );
		expect( contrastRatio( suggestion, '#222222' ) ).toBeGreaterThanOrEqual(
			4.5
		);
	} );

	it( 'keeps a pairing that already passes barely changed', () => {
		// Black on white already clears 4.5 — the suggestion should still pass.
		const suggestion = suggestAccessibleColor( '#000000', '#ffffff', 4.5 );
		expect( contrastRatio( suggestion, '#ffffff' ) ).toBeGreaterThanOrEqual(
			4.5
		);
	} );

	it( 'returns null for unparseable input', () => {
		expect( suggestAccessibleColor( 'nope', '#ffffff', 4.5 ) ).toBeNull();
		expect( suggestAccessibleColor( '#fff', '#fff', 0 ) ).toBeNull();
	} );
} );
