/**
 * Show every Motion entrance that hasn't played yet, before axe runs.
 *
 * An armed entrance sits at opacity 0 until it scrolls into view. axe checks
 * the whole page at once, so text below the fold was reported as failing
 * contrast even though every reader sees it at full strength. Taking off
 * `is-armed` drops the hidden start state at once (the transition hangs off
 * that class too), so the check sees what a reader sees.
 *
 * @param {Document} doc The document about to be checked.
 * @return {number} How many blocks were revealed.
 */
export function revealMotion( doc ) {
	const armed = doc.querySelectorAll( '.ableblocks-motion.is-armed' );
	armed.forEach( ( el ) => {
		el.classList.remove( 'is-armed' );
		el.classList.add( 'is-revealed' );
	} );
	return armed.length;
}
