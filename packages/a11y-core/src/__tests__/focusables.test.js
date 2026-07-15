import { getFocusables, getFirstFocusable } from '../focusables.js';

// jsdom has no layout; give elements a fake rendered box.
function makeRendered( element ) {
	element.getClientRects = () => [ { width: 10, height: 10 } ];
}

describe( 'getFocusables', () => {
	let container;

	beforeEach( () => {
		container = document.createElement( 'div' );
		document.body.appendChild( container );
	} );

	afterEach( () => {
		container.remove();
	} );

	it( 'returns focusable elements in DOM order', () => {
		container.innerHTML = `
			<a href="#one">one</a>
			<span>not focusable</span>
			<button>two</button>
			<input type="text" />
		`;
		container
			.querySelectorAll( 'a, button, input' )
			.forEach( makeRendered );

		const result = getFocusables( container );
		expect( result.map( ( el ) => el.tagName ) ).toEqual( [
			'A',
			'BUTTON',
			'INPUT',
		] );
	} );

	it( 'excludes disabled, negative-tabindex, and hidden-input elements', () => {
		container.innerHTML = `
			<button disabled>disabled</button>
			<button tabindex="-1">skipped</button>
			<input type="hidden" />
			<button>ok</button>
		`;
		container.querySelectorAll( 'button, input' ).forEach( makeRendered );

		const result = getFocusables( container );
		expect( result ).toHaveLength( 1 );
		expect( result[ 0 ].textContent ).toBe( 'ok' );
	} );

	it( 'excludes elements inside inert or aria-hidden subtrees', () => {
		container.innerHTML = `
			<div inert><button>trapped</button></div>
			<div aria-hidden="true"><button>invisible to AT</button></div>
			<button>reachable</button>
		`;
		container.querySelectorAll( 'button' ).forEach( makeRendered );

		const result = getFocusables( container );
		expect( result ).toHaveLength( 1 );
		expect( result[ 0 ].textContent ).toBe( 'reachable' );
	} );

	it( 'getFirstFocusable returns null for an empty container', () => {
		expect( getFirstFocusable( container ) ).toBeNull();
		expect( getFirstFocusable( null ) ).toBeNull();
	} );
} );
