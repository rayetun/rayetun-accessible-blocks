/**
 * Live-region announcer (WCAG 4.1.3 — status messages).
 *
 * Front-end equivalent of @wordpress/a11y's speak(): that package is a
 * classic script, unavailable to Interactivity API view modules, so we
 * maintain our own pair of persistent live regions.
 */

const REGION_ID_PREFIX = 'ableblocks-a11y-live-';

function getRegion( priority ) {
	const id = REGION_ID_PREFIX + priority;
	let region = document.getElementById( id );

	if ( ! region ) {
		region = document.createElement( 'div' );
		region.id = id;
		region.setAttribute( 'role', 'status' );
		region.setAttribute( 'aria-live', priority );
		region.setAttribute( 'aria-relevant', 'additions text' );
		region.setAttribute( 'aria-atomic', 'true' );
		// Visually hidden without display:none (which silences live regions).
		Object.assign( region.style, {
			position: 'absolute',
			width: '1px',
			height: '1px',
			margin: '-1px',
			padding: '0',
			border: '0',
			clipPath: 'inset(50%)',
			overflow: 'hidden',
			whiteSpace: 'nowrap',
		} );
		document.body.appendChild( region );
	}

	return region;
}

/**
 * Announce a message to screen readers without moving focus.
 *
 * @param {string} message  Text to announce.
 * @param {string} priority 'polite' (default) or 'assertive'.
 */
export function announce( message, priority = 'polite' ) {
	if ( typeof document === 'undefined' || ! message ) {
		return;
	}

	const region = getRegion(
		priority === 'assertive' ? 'assertive' : 'polite'
	);

	// Clear first so repeating the same message is re-announced.
	region.textContent = '';
	window.requestAnimationFrame( () => {
		region.textContent = message;
	} );
}
