/**
 * Readability engine tests.
 *
 * Flesch–Kincaid grades are floats off a heuristic, so exact assertions would be
 * brittle and would test the arithmetic rather than the behaviour. These pin the
 * things that must hold: syllable counts on known words, the "not enough text"
 * floor, and — the property that actually matters — that plainer prose scores a
 * lower grade than denser prose.
 */

import {
	countSyllables,
	countText,
	extractProse,
	readingBand,
	analyzeReadability,
	MIN_WORDS,
} from './readability';

/**
 * Build a paragraph block with the given text.
 *
 * @param {string} content RichText content.
 * @return {Object} A core/paragraph block.
 */
const para = ( content ) => ( {
	name: 'core/paragraph',
	attributes: { content },
	innerBlocks: [],
} );

describe( 'countSyllables', () => {
	it( 'counts short words as one', () => {
		expect( countSyllables( 'cat' ) ).toBe( 1 );
		expect( countSyllables( 'the' ) ).toBe( 1 );
		expect( countSyllables( 'a' ) ).toBe( 1 );
	} );

	it( 'counts common multi-syllable words about right', () => {
		expect( countSyllables( 'hello' ) ).toBe( 2 );
		expect( countSyllables( 'reading' ) ).toBe( 2 );
		expect( countSyllables( 'accessible' ) ).toBeGreaterThanOrEqual( 3 );
		expect( countSyllables( 'community' ) ).toBeGreaterThanOrEqual( 3 );
	} );

	it( 'drops a trailing silent e', () => {
		// "make" is one syllable, not two (ma-ke).
		expect( countSyllables( 'make' ) ).toBe( 1 );
		expect( countSyllables( 'code' ) ).toBe( 1 );
	} );

	it( 'never returns zero for a word with a letter, and zero for none', () => {
		expect( countSyllables( 'rhythm' ) ).toBeGreaterThanOrEqual( 1 );
		expect( countSyllables( '123' ) ).toBe( 0 );
		expect( countSyllables( '' ) ).toBe( 0 );
	} );
} );

describe( 'countText', () => {
	it( 'counts words and sentences', () => {
		const { words, sentences } = countText(
			'This is one. And this is two!'
		);
		expect( words ).toBe( 7 );
		expect( sentences ).toBe( 2 );
	} );

	it( 'floors sentences at one when there is no terminal punctuation', () => {
		expect( countText( 'no full stop here' ).sentences ).toBe( 1 );
	} );

	it( 'is empty for empty input', () => {
		expect( countText( '' ) ).toEqual( {
			words: 0,
			sentences: 0,
			syllables: 0,
		} );
	} );
} );

describe( 'extractProse', () => {
	it( 'pulls prose blocks and strips tags', () => {
		const blocks = [
			para( 'Hello <strong>there</strong> world.' ),
			{
				name: 'core/heading',
				attributes: { content: 'A heading' },
				innerBlocks: [],
			},
		];
		expect( extractProse( blocks ) ).toBe( 'Hello there world. A heading' );
	} );

	it( 'ignores non-prose blocks (images, buttons)', () => {
		const blocks = [
			{
				name: 'core/image',
				attributes: { url: 'x.png', alt: 'ignored' },
				innerBlocks: [],
			},
			para( 'Kept.' ),
		];
		expect( extractProse( blocks ) ).toBe( 'Kept.' );
	} );

	it( 'walks nested innerBlocks', () => {
		const blocks = [
			{
				name: 'core/quote',
				attributes: {},
				innerBlocks: [ para( 'Nested prose.' ) ],
			},
		];
		expect( extractProse( blocks ) ).toBe( 'Nested prose.' );
	} );
} );

describe( 'readingBand', () => {
	it( 'bands by grade, flagging the demanding end', () => {
		expect( readingBand( 4 ).id ).toBe( 'easy' );
		expect( readingBand( 7 ).id ).toBe( 'plain' );
		expect( readingBand( 7 ).hint ).toBe( false );
		expect( readingBand( 11 ).id ).toBe( 'demanding' );
		expect( readingBand( 11 ).hint ).toBe( true );
		expect( readingBand( 16 ).id ).toBe( 'complex' );
		expect( readingBand( 16 ).hint ).toBe( true );
	} );
} );

describe( 'analyzeReadability', () => {
	it( 'reports "not enough text" below the floor', () => {
		const result = analyzeReadability( [ para( 'Too short to judge.' ) ] );
		expect( result.enough ).toBe( false );
		expect( result.words ).toBeLessThan( MIN_WORDS );
	} );

	it( 'produces a grade once there is enough prose', () => {
		const simple = Array.from( { length: 8 }, () =>
			para( 'The cat sat on the mat. It was a good day.' )
		);
		const result = analyzeReadability( simple );
		expect( result.enough ).toBe( true );
		expect( result.words ).toBeGreaterThanOrEqual( MIN_WORDS );
		expect( typeof result.grade ).toBe( 'number' );
		expect( result.grade ).toBeGreaterThanOrEqual( 0 );
		expect( result.ease ).toBeGreaterThanOrEqual( 0 );
		expect( result.ease ).toBeLessThanOrEqual( 100 );
	} );

	it( 'grades dense academic prose harder than plain prose', () => {
		const plain = Array.from( { length: 6 }, () =>
			para( 'We help people. It is good to help. Help is free for all.' )
		);
		const dense = Array.from( { length: 4 }, () =>
			para(
				'The comprehensive accessibility implementation necessitates ' +
					'considerable methodological deliberation regarding ' +
					'conformance verification procedures and remediation.'
			)
		);
		const plainGrade = analyzeReadability( plain ).grade;
		const denseGrade = analyzeReadability( dense ).grade;
		expect( denseGrade ).toBeGreaterThan( plainGrade );
	} );
} );
