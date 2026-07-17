import { runContentRules, flatten } from './content-rules';

/**
 * Convenience: rule ids fired for a block list.
 *
 * @param {Array} blocks Block list.
 * @return {string[]} Rule ids.
 */
function rules( blocks ) {
	return runContentRules( blocks ).map( ( f ) => f.ruleId );
}

/**
 * Minimal block factory.
 *
 * @param {string} name        Block name.
 * @param {Object} attributes  Attributes.
 * @param {Array}  innerBlocks Inner blocks.
 * @return {Object} A block.
 */
function block( name, attributes = {}, innerBlocks = [] ) {
	return {
		name,
		attributes,
		innerBlocks,
		clientId: `${ name }-${ Math.random().toString( 36 ).slice( 2, 7 ) }`,
	};
}

describe( 'flatten', () => {
	it( 'walks the tree in document order', () => {
		const tree = [
			block( 'core/group', {}, [
				block( 'core/heading', { level: 2, content: 'A' } ),
				block( 'core/paragraph', { content: 'B' } ),
			] ),
			block( 'core/paragraph', { content: 'C' } ),
		];
		expect( flatten( tree ).map( ( b ) => b.name ) ).toEqual( [
			'core/group',
			'core/heading',
			'core/paragraph',
			'core/paragraph',
		] );
	} );
} );

describe( 'heading rules', () => {
	it( 'flags a skipped heading level', () => {
		const found = runContentRules( [
			block( 'core/heading', { level: 2, content: 'Section' } ),
			block( 'core/heading', { level: 4, content: 'Skipped' } ),
		] );
		expect( found.map( ( f ) => f.ruleId ) ).toContain( 'heading-order' );
		// It points at the offending (h4) block.
		const skip = found.find( ( f ) => 'heading-order' === f.ruleId );
		expect( skip.severity ).toBe( 'warning' );
	} );

	it( 'accepts stepping down one level at a time', () => {
		expect(
			rules( [
				block( 'core/heading', { level: 2, content: 'A' } ),
				block( 'core/heading', { level: 3, content: 'B' } ),
				block( 'core/heading', { level: 4, content: 'C' } ),
			] )
		).not.toContain( 'heading-order' );
	} );

	it( 'allows jumping back up to any higher level', () => {
		// h2 -> h3 -> h2 is fine; only downward skips break the outline.
		expect(
			rules( [
				block( 'core/heading', { level: 2, content: 'A' } ),
				block( 'core/heading', { level: 3, content: 'B' } ),
				block( 'core/heading', { level: 2, content: 'C' } ),
			] )
		).not.toContain( 'heading-order' );
	} );

	it( 'flags an empty heading', () => {
		expect(
			rules( [ block( 'core/heading', { level: 2, content: '' } ) ] )
		).toContain( 'empty-heading' );
		// Whitespace-only counts as empty.
		expect(
			rules( [
				block( 'core/heading', { level: 2, content: '  <br> ' } ),
			] )
		).toContain( 'empty-heading' );
	} );

	it( 'tracks heading order across nested blocks', () => {
		// h2 in a group, then h4 in a column — the skip still counts.
		expect(
			rules( [
				block( 'core/group', {}, [
					block( 'core/heading', { level: 2, content: 'A' } ),
				] ),
				block( 'core/columns', {}, [
					block( 'core/column', {}, [
						block( 'core/heading', { level: 4, content: 'B' } ),
					] ),
				] ),
			] )
		).toContain( 'heading-order' );
	} );
} );

describe( 'image rules', () => {
	it( 'warns on an image with no alt text', () => {
		expect(
			rules( [
				block( 'core/image', { id: 12, url: '/x.png', alt: '' } ),
			] )
		).toContain( 'image-alt' );
	} );

	it( 'passes an image with alt text', () => {
		expect(
			rules( [
				block( 'core/image', {
					id: 12,
					url: '/x.png',
					alt: 'A tent by a lake',
				} ),
			] )
		).not.toContain( 'image-alt' );
	} );

	it( 'ignores an image block with no image chosen yet', () => {
		expect( rules( [ block( 'core/image', { alt: '' } ) ] ) ).not.toContain(
			'image-alt'
		);
	} );
} );

describe( 'button and link rules', () => {
	it( 'errors on a button with no text', () => {
		expect( rules( [ block( 'core/button', { text: '' } ) ] ) ).toContain(
			'button-name'
		);
	} );

	it( 'warns on a vague button label', () => {
		const found = runContentRules( [
			block( 'core/button', { text: 'Read more' } ),
		] );
		expect( found[ 0 ].ruleId ).toBe( 'link-name' );
		expect( found[ 0 ].severity ).toBe( 'warning' );
	} );

	it( 'passes a descriptive button', () => {
		expect(
			rules( [ block( 'core/button', { text: 'Download the guide' } ) ] )
		).toEqual( [] );
	} );

	it( 'errors on an empty link inside a paragraph', () => {
		expect(
			rules( [
				block( 'core/paragraph', {
					content: 'See <a href="/x"></a> for details.',
				} ),
			] )
		).toContain( 'link-name' );
	} );

	it( 'warns on vague link text inside a paragraph', () => {
		const found = runContentRules( [
			block( 'core/paragraph', {
				content: 'For the full guide, <a href="/g">click here</a>.',
			} ),
		] );
		const link = found.find( ( f ) => 'link-name' === f.ruleId );
		expect( link.severity ).toBe( 'warning' );
		expect( link.message ).toContain( 'click here' );
	} );

	it( 'passes a descriptive link', () => {
		expect(
			rules( [
				block( 'core/paragraph', {
					content: 'Read the <a href="/g">full camping guide</a>.',
				} ),
			] )
		).toEqual( [] );
	} );
} );

describe( 'clean content', () => {
	it( 'returns nothing for well-formed content', () => {
		expect(
			runContentRules( [
				block( 'core/heading', { level: 2, content: 'Camping guide' } ),
				block( 'core/paragraph', {
					content: 'Read the <a href="/g">full guide</a>.',
				} ),
				block( 'core/image', {
					id: 3,
					url: '/tent.png',
					alt: 'A tent by a lake',
				} ),
				block( 'core/button', { text: 'Book a pitch' } ),
			] )
		).toEqual( [] );
	} );
} );
