import { store, getContext, getElement } from '@wordpress/interactivity';

/** Whether the visitor prefers reduced motion (checked live, not cached). */
const reducedMotion = () =>
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * The scroll viewport for a given element inside the carousel.
 *
 * @param {HTMLElement} ref Any element within the block.
 * @return {HTMLElement|null} The scroller.
 */
function viewportOf( ref ) {
	const root = ref.closest(
		'[data-wp-interactive="ableblocks/product-carousel"]'
	);
	return root
		? root.querySelector( '.ableblocks-product-carousel__viewport' )
		: null;
}

/**
 * How far one prev/next press scrolls: one card plus the gap, falling back to
 * most of the viewport width.
 *
 * @param {HTMLElement} viewport The scroller.
 * @return {number} Pixels.
 */
function stepFor( viewport ) {
	const card = viewport.firstElementChild;
	const gap =
		parseFloat( window.getComputedStyle( viewport ).columnGap ) || 16;
	return card
		? card.getBoundingClientRect().width + gap
		: viewport.clientWidth * 0.8;
}

/**
 * Recompute the end/overflow flags from the scroll position.
 *
 * @param {Object}      context  The block context.
 * @param {HTMLElement} viewport The scroller.
 */
function syncState( context, viewport ) {
	// A couple of pixels of slack absorbs sub-pixel rounding and snap rest points.
	const max = viewport.scrollWidth - viewport.clientWidth;
	context.hasOverflow = max > 2;
	context.atStart = viewport.scrollLeft <= 2;
	context.atEnd = viewport.scrollLeft >= max - 2;
}

store( 'ableblocks/product-carousel', {
	state: {
		// Controls are pointless (and hidden) when everything already fits.
		get controlsHidden() {
			return ! getContext().hasOverflow;
		},
	},
	actions: {
		prev() {
			const viewport = viewportOf( getElement().ref );
			if ( viewport ) {
				viewport.scrollBy( {
					left: -stepFor( viewport ),
					behavior: reducedMotion() ? 'auto' : 'smooth',
				} );
			}
		},
		next() {
			const viewport = viewportOf( getElement().ref );
			if ( viewport ) {
				viewport.scrollBy( {
					left: stepFor( viewport ),
					behavior: reducedMotion() ? 'auto' : 'smooth',
				} );
			}
		},
	},
	callbacks: {
		init() {
			const viewport = viewportOf( getElement().ref );
			if ( viewport ) {
				syncState( getContext(), viewport );
			}
		},
		onScroll() {
			const viewport = viewportOf( getElement().ref );
			if ( viewport ) {
				syncState( getContext(), viewport );
			}
		},
	},
} );
