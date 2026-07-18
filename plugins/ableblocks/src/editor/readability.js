/**
 * Reading-level estimate for the post's prose (WCAG 3.1.5, Reading Level).
 *
 * A companion to the content checks, not a pass/fail rule. WCAG 3.1.5 is a AAA
 * criterion — above our AA baseline — and it is a *guide*: content pitched above
 * a lower-secondary reading level should ideally offer a simpler alternative.
 * Plain language helps everyone, so we surface the estimate and leave the
 * judgement to the author. We never say "fail", and never gate anything on it.
 *
 * The honest caveats, stated wherever this is shown:
 *   - It is an **estimate**. Flesch–Kincaid counts syllables with a heuristic;
 *     English syllabification has no exact algorithm.
 *   - It is **English-specific**. The formula's constants are tuned to English;
 *     it is meaningless for other languages, so we don't pretend otherwise.
 *   - It needs **enough text**. On a sentence or two the numbers swing wildly, so
 *     below a floor we say "not enough text yet" instead of a misleading grade.
 *
 * Pure and DOM-light (a tiny tag-strip only), so it unit-tests without an editor.
 */

/** Block types whose `content` is reading prose we should include. */
const PROSE_BLOCKS = new Set( [
	'core/paragraph',
	'core/heading',
	'core/list-item',
	'core/quote',
	'core/verse',
] );

/**
 * Below this many words the estimate is too noisy to show honestly.
 *
 * Flesch–Kincaid was derived on running prose; on a handful of words a single
 * long word or missing full stop moves the grade by years. 30 is a pragmatic
 * floor — enough for a stable-ish number, low enough to cover a short post.
 */
export const MIN_WORDS = 30;

/**
 * Strip tags from a RichText HTML string and collapse whitespace.
 *
 * @param {string} html RichText HTML (or plain text).
 * @return {string} Plain text.
 */
function plainText( html ) {
	if ( ! html ) {
		return '';
	}
	if ( typeof document === 'undefined' ) {
		return String( html )
			.replace( /<[^>]*>/g, ' ' )
			.replace( /\s+/g, ' ' )
			.trim();
	}
	const el = document.createElement( 'div' );
	el.innerHTML = html;
	return ( el.textContent || '' ).replace( /\s+/g, ' ' ).trim();
}

/**
 * Concatenate the prose of a block tree into one string.
 *
 * @param {Array} blocks Block list from getBlocks().
 * @return {string} All prose, space-joined, in document order.
 */
export function extractProse( blocks ) {
	const parts = [];
	const walk = ( list ) => {
		for ( const block of list || [] ) {
			if ( PROSE_BLOCKS.has( block.name ) && block.attributes?.content ) {
				parts.push( plainText( block.attributes.content ) );
			}
			walk( block.innerBlocks );
		}
	};
	walk( blocks );
	return parts.filter( Boolean ).join( ' ' );
}

/**
 * Estimate the syllables in one English word.
 *
 * The standard heuristic: count vowel groups, drop a trailing silent 'e', and
 * floor at one. It is deliberately simple and occasionally wrong on a single
 * word (e.g. "queue") — across a paragraph the errors wash out, which is all the
 * Flesch–Kincaid formula needs.
 *
 * @param {string} word A single word.
 * @return {number} Syllable count (≥1 for any word with a letter).
 */
export function countSyllables( word ) {
	const w = String( word )
		.toLowerCase()
		.replace( /[^a-z]/g, '' );
	if ( ! w ) {
		return 0;
	}
	if ( w.length <= 3 ) {
		return 1;
	}
	const trimmed = w
		// Silent endings: "-es", "-ed", trailing "-e" — but not "-le" (candle).
		.replace( /(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '' )
		.replace( /^y/, '' );
	const groups = trimmed.match( /[aeiouy]{1,2}/g );
	return groups ? groups.length : 1;
}

/**
 * Count words, sentences and syllables in a run of text.
 *
 * @param {string} text Plain text.
 * @return {{ words: number, sentences: number, syllables: number }} Counts.
 */
export function countText( text ) {
	const clean = String( text || '' ).trim();
	if ( ! clean ) {
		return { words: 0, sentences: 0, syllables: 0 };
	}

	const words = clean
		.split( /\s+/ )
		.filter( ( token ) => /[a-z0-9]/i.test( token ) );

	// Sentences: runs ended by . ! ? (collapsing "!!!" or "?!"). Floor at 1 so a
	// full paragraph with no terminal punctuation still divides sanely.
	const sentences = Math.max(
		1,
		( clean.match( /[.!?]+(\s|$)/g ) || [] ).length
	);

	const syllables = words.reduce(
		( sum, word ) => sum + countSyllables( word ),
		0
	);

	return { words: words.length, sentences, syllables };
}

/**
 * A human-facing band for a Flesch–Kincaid grade, framed as guidance.
 *
 * The boundaries follow the common reading of the score: ~grade 8 and below is
 * broadly plain; the WCAG 3.1.5 reference point is "lower secondary" (~grade 9),
 * above which offering a simpler alternative is the AAA advice.
 *
 * @param {number} grade Flesch–Kincaid grade.
 * @return {{ id: string, label: string, hint: boolean }} Band.
 */
export function readingBand( grade ) {
	if ( grade < 6 ) {
		return { id: 'easy', label: 'Very easy to read', hint: false };
	}
	if ( grade < 9 ) {
		return { id: 'plain', label: 'Plain — widely readable', hint: false };
	}
	if ( grade < 13 ) {
		return {
			id: 'demanding',
			label: 'Fairly demanding',
			hint: true,
		};
	}
	return {
		id: 'complex',
		label: 'Complex — consider simplifying',
		hint: true,
	};
}

/**
 * Analyse a block tree's prose and return a reading-level estimate.
 *
 * Returns `{ enough: false, words }` when there isn't enough text for an honest
 * estimate — the caller shows a "keep writing" note rather than a wild number.
 *
 * @param {Array} blocks Block list from getBlocks().
 * @return {Object} { enough, words, sentences, grade, ease, band } or
 *                  { enough: false, words }.
 */
export function analyzeReadability( blocks ) {
	const text = extractProse( blocks );
	const { words, sentences, syllables } = countText( text );

	if ( words < MIN_WORDS ) {
		return { enough: false, words };
	}

	const wordsPerSentence = words / sentences;
	const syllablesPerWord = syllables / words;

	const grade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
	const ease = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;

	// Clamp to sane display ranges: the formula can go negative on very short,
	// simple sentences (a "grade -1.2" reads as a bug, not a result) and past 100
	// on ease.
	const gradeOut = Math.max( 0, Math.round( grade * 10 ) / 10 );
	const easeOut = Math.max( 0, Math.min( 100, Math.round( ease ) ) );

	return {
		enough: true,
		words,
		sentences,
		grade: gradeOut,
		ease: easeOut,
		band: readingBand( gradeOut ),
	};
}
