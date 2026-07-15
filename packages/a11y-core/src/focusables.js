const FOCUSABLE_SELECTOR = [
	'a[href]',
	'area[href]',
	'button:not([disabled])',
	'input:not([disabled]):not([type="hidden"])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'audio[controls]',
	'video[controls]',
	'iframe',
	'summary',
	'[contenteditable]:not([contenteditable="false"])',
	'[tabindex]:not([tabindex^="-"])',
].join( ',' );

function isKeyboardFocusable( element ) {
	// An explicit negative tabindex on a natively focusable element (e.g.
	// <button tabindex="-1">) passes the selector union but is not keyboard
	// reachable — this helper is about keyboard reachability specifically.
	const tabindex = element.getAttribute( 'tabindex' );
	if ( null !== tabindex && parseInt( tabindex, 10 ) < 0 ) {
		return false;
	}

	// getClientRects covers display:none and detached nodes; the inert and
	// aria-hidden checks cover content removed from the accessibility tree.
	return (
		element.getClientRects().length > 0 &&
		! element.closest( '[inert], [aria-hidden="true"]' )
	);
}

/**
 * All keyboard-focusable elements inside a container, in DOM order.
 *
 * @param {Element} container Root to search within.
 * @return {Element[]} Focusable elements.
 */
export function getFocusables( container ) {
	if ( ! container ) {
		return [];
	}
	return Array.from(
		container.querySelectorAll( FOCUSABLE_SELECTOR )
	).filter( isKeyboardFocusable );
}

/**
 * First keyboard-focusable element inside a container, if any.
 *
 * @param {Element} container Root to search within.
 * @return {Element|null} First focusable element.
 */
export function getFirstFocusable( container ) {
	return getFocusables( container )[ 0 ] || null;
}
