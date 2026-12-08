import { revealMotion } from './reveal-motion';

describe( 'revealMotion', () => {
	it( 'shows armed entrances and leaves everything else alone', () => {
		document.body.innerHTML = `
			<div id="a" class="ableblocks-motion is-armed"></div>
			<div id="b" class="ableblocks-motion is-armed is-revealed"></div>
			<div id="c" class="ableblocks-motion"></div>
			<div id="d" class="is-armed"></div>
		`;

		expect( revealMotion( document ) ).toBe( 2 );

		const a = document.getElementById( 'a' );
		expect( a.classList.contains( 'is-armed' ) ).toBe( false );
		expect( a.classList.contains( 'is-revealed' ) ).toBe( true );
		expect(
			document.getElementById( 'b' ).classList.contains( 'is-armed' )
		).toBe( false );
		expect( document.getElementById( 'c' ).className ).toBe(
			'ableblocks-motion'
		);
		// Not ours: untouched.
		expect( document.getElementById( 'd' ).className ).toBe( 'is-armed' );
	} );

	it( 'returns 0 when nothing is armed', () => {
		document.body.innerHTML = '<p>Plain page</p>';
		expect( revealMotion( document ) ).toBe( 0 );
	} );
} );
