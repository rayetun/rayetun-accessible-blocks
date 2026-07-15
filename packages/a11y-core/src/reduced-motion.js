const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Whether the user has requested reduced motion (WCAG 2.3.3 as our default).
 *
 * @return {boolean} True when motion should be reduced or disabled.
 */
export function prefersReducedMotion() {
	if ( typeof window === 'undefined' || ! window.matchMedia ) {
		return false;
	}
	return window.matchMedia( QUERY ).matches;
}

/**
 * Subscribe to reduced-motion preference changes.
 *
 * @param {Function} callback Receives the new boolean preference.
 * @return {Function} Unsubscribe.
 */
export function onReducedMotionChange( callback ) {
	if ( typeof window === 'undefined' || ! window.matchMedia ) {
		return () => {};
	}

	const mq = window.matchMedia( QUERY );
	const handler = ( event ) => callback( event.matches );

	mq.addEventListener( 'change', handler );
	return () => mq.removeEventListener( 'change', handler );
}
