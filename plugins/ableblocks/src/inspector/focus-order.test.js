import { collectFocusOrder, controlName, controlType } from './focus-order';

// jsdom does no layout, so getClientRects() is empty for every element and
// getFocusables (which gates visibility on it) would return nothing. Stub it to
// a non-empty rect so we can exercise the *ordering* logic. Visibility itself is
// a11y-core's concern and is tested there.
beforeAll( () => {
	window.Element.prototype.getClientRects = function () {
		return [ { width: 10, height: 10 } ];
	};
} );

afterEach( () => {
	document.body.innerHTML = '';
} );

describe( 'collectFocusOrder', () => {
	it( 'returns focusables in DOM order when no positive tabindex', () => {
		document.body.innerHTML =
			'<a href="#a">A</a><button>B</button><input />';
		const { items, positiveCount } = collectFocusOrder();
		expect( items.map( ( i ) => i.node.tagName ) ).toEqual( [
			'A',
			'BUTTON',
			'INPUT',
		] );
		expect( positiveCount ).toBe( 0 );
	} );

	it( 'pulls positive tabindex to the front, by value then DOM order', () => {
		document.body.innerHTML =
			'<button id="natural">n</button>' +
			'<button id="t2" tabindex="2">t2</button>' +
			'<button id="t1" tabindex="1">t1</button>' +
			'<a id="zero" href="#" tabindex="0">z</a>';
		const { items, positiveCount } = collectFocusOrder();
		expect( items.map( ( i ) => i.node.id ) ).toEqual( [
			't1',
			't2',
			'natural',
			'zero',
		] );
		expect( positiveCount ).toBe( 2 );
		expect( items[ 0 ].positive ).toBe( true );
		expect( items[ 0 ].tabindex ).toBe( 1 );
		expect( items[ 2 ].positive ).toBe( false );
	} );

	it( 'skips a given subtree (our own UI)', () => {
		document.body.innerHTML =
			'<button id="keep">k</button>' +
			'<div id="ui"><button id="drop">d</button></div>';
		const ui = document.getElementById( 'ui' );
		const { items } = collectFocusOrder( { skip: [ ui ] } );
		expect( items.map( ( i ) => i.node.id ) ).toEqual( [ 'keep' ] );
	} );

	it( 'excludes aria-hidden subtrees (via getFocusables)', () => {
		document.body.innerHTML =
			'<button id="v">v</button>' +
			'<div aria-hidden="true"><button id="h">h</button></div>';
		const { items } = collectFocusOrder();
		expect( items.map( ( i ) => i.node.id ) ).toEqual( [ 'v' ] );
	} );
} );

describe( 'controlName', () => {
	it( 'prefers aria-label over text', () => {
		const b = document.createElement( 'button' );
		b.setAttribute( 'aria-label', 'Close' );
		b.textContent = 'x';
		expect( controlName( b ) ).toBe( 'Close' );
	} );

	it( 'falls back to text content', () => {
		const b = document.createElement( 'button' );
		b.textContent = 'Submit';
		expect( controlName( b ) ).toBe( 'Submit' );
	} );

	it( 'returns empty for a nameless control', () => {
		expect( controlName( document.createElement( 'button' ) ) ).toBe( '' );
	} );
} );

describe( 'controlType', () => {
	it( 'is the tag name', () => {
		expect( controlType( document.createElement( 'button' ) ) ).toBe(
			'button'
		);
	} );

	it( 'appends an explicit role', () => {
		const d = document.createElement( 'div' );
		d.setAttribute( 'role', 'tab' );
		expect( controlType( d ) ).toBe( 'div (tab)' );
	} );
} );
