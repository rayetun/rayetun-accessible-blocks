import {
	collectStructure,
	headingLevel,
	landmarkRole,
	landmarkLabel,
} from './structure';

afterEach( () => {
	document.body.innerHTML = '';
} );

describe( 'headingLevel', () => {
	it( 'reads an h-tag number', () => {
		expect( headingLevel( document.createElement( 'h3' ) ) ).toBe( 3 );
	} );

	it( 'reads aria-level on role="heading"', () => {
		const d = document.createElement( 'div' );
		d.setAttribute( 'role', 'heading' );
		d.setAttribute( 'aria-level', '2' );
		expect( headingLevel( d ) ).toBe( 2 );
	} );

	it( 'returns 0 when no level is knowable', () => {
		const d = document.createElement( 'div' );
		d.setAttribute( 'role', 'heading' );
		expect( headingLevel( d ) ).toBe( 0 );
	} );
} );

describe( 'landmarkRole', () => {
	it( 'maps native sectioning elements', () => {
		document.body.innerHTML = '<main></main><nav></nav><aside></aside>';
		expect( landmarkRole( document.querySelector( 'main' ) ) ).toBe(
			'main'
		);
		expect( landmarkRole( document.querySelector( 'nav' ) ) ).toBe(
			'navigation'
		);
		expect( landmarkRole( document.querySelector( 'aside' ) ) ).toBe(
			'complementary'
		);
	} );

	it( 'makes header a banner only at the top level', () => {
		document.body.innerHTML =
			'<header id="top"></header>' +
			'<section><header id="scoped"></header></section>';
		expect( landmarkRole( document.getElementById( 'top' ) ) ).toBe(
			'banner'
		);
		expect( landmarkRole( document.getElementById( 'scoped' ) ) ).toBe(
			null
		);
	} );

	it( 'makes section a region only when it is named', () => {
		document.body.innerHTML =
			'<section id="bare"></section>' +
			'<section id="named" aria-label="Docs"></section>';
		expect( landmarkRole( document.getElementById( 'bare' ) ) ).toBe(
			null
		);
		expect( landmarkRole( document.getElementById( 'named' ) ) ).toBe(
			'region'
		);
	} );

	it( 'honours an explicit landmark role', () => {
		const d = document.createElement( 'div' );
		d.setAttribute( 'role', 'search' );
		expect( landmarkRole( d ) ).toBe( 'search' );
	} );
} );

describe( 'landmarkLabel', () => {
	it( 'reads aria-label', () => {
		const n = document.createElement( 'nav' );
		n.setAttribute( 'aria-label', 'Primary' );
		expect( landmarkLabel( n ) ).toBe( 'Primary' );
	} );
} );

describe( 'collectStructure — headings', () => {
	it( 'flags a first heading that is not the h1', () => {
		document.body.innerHTML = '<h2>Sub</h2>';
		const { headings, issues } = collectStructure();
		expect( headings[ 0 ].warning ).toBe( 'not-h1-first' );
		expect( issues.noH1 ).toBe( true );
	} );

	it( 'flags a skipped level', () => {
		document.body.innerHTML = '<h1>T</h1><h2>A</h2><h4>B</h4>';
		const { headings, issues } = collectStructure();
		expect( headings[ 2 ].warning ).toBe( 'skipped' );
		expect( issues.skips ).toBe( 1 );
		expect( issues.noH1 ).toBe( false );
	} );

	it( 'leaves a clean outline unflagged', () => {
		document.body.innerHTML = '<h1>T</h1><h2>A</h2><h3>B</h3><h2>C</h2>';
		const { headings, issues } = collectStructure();
		expect( headings.every( ( h ) => ! h.warning ) ).toBe( true );
		expect( issues.skips ).toBe( 0 );
	} );

	it( 'flags more than one h1', () => {
		document.body.innerHTML = '<h1>A</h1><h1>B</h1>';
		expect( collectStructure().issues.multipleH1 ).toBe( true );
	} );
} );

describe( 'collectStructure — landmarks', () => {
	it( 'lists landmarks in document order and flags a missing main', () => {
		document.body.innerHTML = '<header></header><nav></nav>';
		const { landmarks, issues } = collectStructure();
		expect( landmarks.map( ( l ) => l.role ) ).toEqual( [
			'banner',
			'navigation',
		] );
		expect( issues.noMain ).toBe( true );
	} );

	it( 'flags more than one main', () => {
		document.body.innerHTML = '<main></main><main></main>';
		expect( collectStructure().issues.multipleMain ).toBe( true );
	} );

	it( 'skips a given subtree (our own UI)', () => {
		document.body.innerHTML = '<main></main><div id="ui"><nav></nav></div>';
		const ui = document.getElementById( 'ui' );
		const { landmarks } = collectStructure( { skip: [ ui ] } );
		expect( landmarks.map( ( l ) => l.role ) ).toEqual( [ 'main' ] );
	} );
} );
