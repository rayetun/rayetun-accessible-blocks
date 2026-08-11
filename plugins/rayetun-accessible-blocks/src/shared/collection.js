/**
 * Shared carousel behaviour for "collection" containers (Products,
 * Testimonials). Each block calls makeCollectionStore() with its own
 * Interactivity namespace; the DOM shape (`.ableblocks-collection__*`) is
 * identical, so the logic is written once here.
 *
 * A "page" is `items per view` whole cards. Paging is computed from the card
 * width and the per-view count (read from the --ab-col-per custom property),
 * NOT from the viewport width — using viewport width invents a phantom trailing
 * page from the inter-page gap. Prev/next move one page; the dots (one per page)
 * are built here so they always match the current breakpoint, and each is a real
 * button that jumps to its page and exposes aria-current.
 */

import { store, getContext, getElement } from '@wordpress/interactivity';

/** Live reduced-motion check (not cached, so a mid-session change is honoured). */
const reducedMotion = () =>
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Items shown per view, from the responsive custom property (with a fallback).
 *
 * @param {HTMLElement} root     The block root.
 * @param {HTMLElement} viewport The scroller.
 * @return {number} Items per view.
 */
function perViewOf( root, viewport ) {
	const value = parseInt(
		window.getComputedStyle( root ).getPropertyValue( '--ab-col-per' ),
		10
	);
	if ( value > 0 ) {
		return value;
	}
	const card = viewport.firstElementChild;
	return card
		? Math.max(
				1,
				Math.round(
					viewport.clientWidth / card.getBoundingClientRect().width
				)
		  )
		: 1;
}

/**
 * One card's width plus the gap after it.
 *
 * @param {HTMLElement} viewport The scroller.
 * @return {number} Pixels.
 */
function cardStride( viewport ) {
	const card = viewport.firstElementChild;
	const gap =
		parseFloat( window.getComputedStyle( viewport ).columnGap ) || 0;
	return card
		? card.getBoundingClientRect().width + gap
		: viewport.clientWidth;
}

const pageStride = ( root, viewport ) =>
	perViewOf( root, viewport ) * cardStride( viewport );

const pageCount = ( root, viewport ) =>
	Math.max(
		1,
		Math.ceil( viewport.children.length / perViewOf( root, viewport ) )
	);

const currentPage = ( root, viewport ) =>
	Math.round( viewport.scrollLeft / pageStride( root, viewport ) );

/**
 * Register the collection store for one block namespace.
 *
 * @param {string} namespace The block's Interactivity namespace.
 */
export function makeCollectionStore( namespace ) {
	const rootSelector = `[data-wp-interactive="${ namespace }"]`;

	const rootOf = ( ref ) => ref.closest( rootSelector );
	const viewportOf = ( root ) =>
		root && root.querySelector( '.ableblocks-collection__viewport' );

	const syncState = ( context, viewport ) => {
		const max = viewport.scrollWidth - viewport.clientWidth;
		context.hasOverflow = max > 2;
		context.atStart = viewport.scrollLeft <= 2;
		context.atEnd = viewport.scrollLeft >= max - 2;
	};

	const scrollByPage = ( root, viewport, direction ) =>
		viewport.scrollBy( {
			left: direction * pageStride( root, viewport ),
			behavior: reducedMotion() ? 'auto' : 'smooth',
		} );

	const scrollToPage = ( root, viewport, index ) =>
		viewport.scrollTo( {
			left: index * pageStride( root, viewport ),
			behavior: reducedMotion() ? 'auto' : 'smooth',
		} );

	const updateDots = ( root, viewport ) => {
		const dots = root.querySelector( '.ableblocks-collection__dots' );
		if ( ! dots ) {
			return;
		}
		const current = currentPage( root, viewport );
		Array.from( dots.children ).forEach( ( dot, i ) => {
			const on = i === current;
			dot.classList.toggle( 'is-current', on );
			if ( on ) {
				dot.setAttribute( 'aria-current', 'true' );
			} else {
				dot.removeAttribute( 'aria-current' );
			}
		} );
	};

	const buildDots = ( root, viewport ) => {
		const dots = root.querySelector( '.ableblocks-collection__dots' );
		if ( ! dots ) {
			return;
		}
		const pages = pageCount( root, viewport );

		if ( dots.children.length !== pages ) {
			// The label template is translated server-side and handed over on
			// the dots container (script modules can't use @wordpress/i18n).
			const template = dots.dataset.dotLabel || 'Go to page %1$s of %2$s';
			dots.replaceChildren();
			if ( pages > 1 ) {
				for ( let i = 0; i < pages; i++ ) {
					const dot = document.createElement( 'button' );
					dot.type = 'button';
					dot.className = 'ableblocks-collection__dot';
					dot.setAttribute(
						'aria-label',
						template
							.replace( '%1$s', i + 1 )
							.replace( '%2$s', pages )
					);
					dot.addEventListener( 'click', () =>
						scrollToPage( root, viewport, i )
					);
					dots.appendChild( dot );
				}
			}
		}
		updateDots( root, viewport );
	};

	store( namespace, {
		state: {
			// The controls row is pointless (and hidden) when nothing overflows.
			get controlsHidden() {
				return ! getContext().hasOverflow;
			},
			// Play/pause button: accessible name flips, and the play icon shows
			// only while paused.
			get autoplayLabel() {
				const context = getContext();
				return context.paused ? context.labelPlay : context.labelPause;
			},
			get playing() {
				return ! getContext().paused;
			},
		},
		actions: {
			prev() {
				const root = rootOf( getElement().ref );
				const viewport = viewportOf( root );
				if ( viewport ) {
					scrollByPage( root, viewport, -1 );
				}
			},
			next() {
				const root = rootOf( getElement().ref );
				const viewport = viewportOf( root );
				if ( viewport ) {
					scrollByPage( root, viewport, 1 );
				}
			},
			toggleAutoplay() {
				const context = getContext();
				context.paused = ! context.paused;
			},
		},
		callbacks: {
			init() {
				const root = rootOf( getElement().ref );
				const viewport = viewportOf( root );
				if ( ! viewport ) {
					return;
				}
				const context = getContext();
				syncState( context, viewport );
				buildDots( root, viewport );

				// Page count changes with the breakpoint, so rebuild on resize.
				let raf;
				window.addEventListener( 'resize', () => {
					window.cancelAnimationFrame( raf );
					raf = window.requestAnimationFrame( () => {
						syncState( context, viewport );
						buildDots( root, viewport );
					} );
				} );

				// Autoplay. Never runs under reduced motion. Pauses on hover, on
				// focus within the carousel, when the tab is hidden, and when the
				// visitor presses the pause button (context.paused) — WCAG 2.2.2,
				// and then some.
				if ( context.autoplay && ! reducedMotion() ) {
					let hovered = false;
					const hold = () => {
						hovered = true;
					};
					const release = () => {
						hovered = false;
					};
					root.addEventListener( 'mouseenter', hold );
					root.addEventListener( 'mouseleave', release );
					root.addEventListener( 'focusin', hold );
					root.addEventListener( 'focusout', release );

					window.setInterval( () => {
						if (
							context.paused ||
							hovered ||
							document.hidden ||
							! context.hasOverflow
						) {
							return;
						}
						if ( context.atEnd ) {
							viewport.scrollTo( {
								left: 0,
								behavior: reducedMotion() ? 'auto' : 'smooth',
							} );
						} else {
							scrollByPage( root, viewport, 1 );
						}
					}, context.autoplayMs );
				}
			},
			onScroll() {
				const root = rootOf( getElement().ref );
				const viewport = viewportOf( root );
				if ( ! viewport ) {
					return;
				}
				syncState( getContext(), viewport );
				updateDots( root, viewport );
			},
		},
	} );
}
