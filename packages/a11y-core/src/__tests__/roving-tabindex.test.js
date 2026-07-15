import { createRovingTabindex } from '../roving-tabindex.js';

function press( element, key ) {
	element.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key,
			bubbles: true,
			cancelable: true,
		} )
	);
}

describe( 'createRovingTabindex', () => {
	let container;
	let buttons;
	let controller;

	beforeEach( () => {
		container = document.createElement( 'div' );
		container.innerHTML = `
			<button>one</button>
			<button>two</button>
			<button>three</button>
		`;
		document.body.appendChild( container );
		buttons = Array.from( container.querySelectorAll( 'button' ) );
		controller = createRovingTabindex( container, { selector: 'button' } );
	} );

	afterEach( () => {
		controller.destroy();
		container.remove();
	} );

	it( 'puts only the first item in the tab sequence initially', () => {
		expect( buttons.map( ( b ) => b.getAttribute( 'tabindex' ) ) ).toEqual(
			[ '0', '-1', '-1' ]
		);
	} );

	it( 'moves focus forward with ArrowRight and wraps at the end', () => {
		buttons[ 0 ].focus();
		press( buttons[ 0 ], 'ArrowRight' );
		expect( document.activeElement ).toBe( buttons[ 1 ] );
		expect( buttons[ 1 ].getAttribute( 'tabindex' ) ).toBe( '0' );

		press( buttons[ 1 ], 'ArrowRight' );
		press( buttons[ 2 ], 'ArrowRight' );
		expect( document.activeElement ).toBe( buttons[ 0 ] );
	} );

	it( 'supports Home and End', () => {
		buttons[ 0 ].focus();
		press( buttons[ 0 ], 'End' );
		expect( document.activeElement ).toBe( buttons[ 2 ] );
		press( buttons[ 2 ], 'Home' );
		expect( document.activeElement ).toBe( buttons[ 0 ] );
	} );

	it( 'inverts horizontal arrows in RTL', () => {
		// jsdom: emulate computed direction.
		const original = window.getComputedStyle;
		window.getComputedStyle = () => ( { direction: 'rtl' } );

		buttons[ 0 ].focus();
		press( buttons[ 0 ], 'ArrowLeft' );
		expect( document.activeElement ).toBe( buttons[ 1 ] );

		window.getComputedStyle = original;
	} );

	it( 'removes tabindex management on destroy', () => {
		controller.destroy();
		expect( buttons[ 0 ].hasAttribute( 'tabindex' ) ).toBe( false );
		// Re-create so afterEach destroy() has a live controller.
		controller = createRovingTabindex( container, { selector: 'button' } );
	} );
} );
