/**
 * Table of Contents — front-end behaviour.
 *
 * Two things beyond a plain anchor link, both for keyboard and screen-reader
 * users:
 *
 *   1. On click we move focus to the target heading, not just scroll to it — so
 *      a keyboard user's next Tab starts inside the section they chose, instead
 *      of continuing from the link they left. The scroll honours
 *      prefers-reduced-motion.
 *   2. The link for the section currently in view is marked `aria-current`, so
 *      the ToC reflects where you are.
 *
 * No Interactivity store — this is a small progressive enhancement over links
 * that already work without it.
 */

const reduceMotion =
	window.matchMedia &&
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Wire one ToC nav: focus-on-click and active-section marking.
 *
 * @param {HTMLElement} nav The `.ableblocks-toc` element.
 */
function initToc( nav ) {
	const links = Array.from(
		nav.querySelectorAll( '[data-ableblocks-toc-target]' )
	);
	const linkById = new Map();
	const targets = [];

	links.forEach( ( link ) => {
		const id = link.getAttribute( 'data-ableblocks-toc-target' );
		const target = document.getElementById( id );
		if ( target ) {
			linkById.set( id, link );
			targets.push( target );
		}

		link.addEventListener( 'click', ( event ) => {
			const el = document.getElementById( id );
			if ( ! el ) {
				return; // let the browser handle a stale link
			}
			event.preventDefault();
			el.scrollIntoView( {
				behavior: reduceMotion ? 'auto' : 'smooth',
				block: 'start',
			} );
			// Make the heading focusable if it isn't, then land the user in it.
			if ( null === el.getAttribute( 'tabindex' ) ) {
				el.setAttribute( 'tabindex', '-1' );
			}
			el.focus( { preventScroll: true } );
			if ( window.history && window.history.replaceState ) {
				window.history.replaceState( null, '', `#${ id }` );
			}
		} );
	} );

	if ( ! targets.length || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	let activeId = null;
	const setActive = ( id ) => {
		if ( id === activeId ) {
			return;
		}
		activeId = id;
		linkById.forEach( ( link, key ) => {
			if ( key === id ) {
				link.setAttribute( 'aria-current', 'true' );
			} else {
				link.removeAttribute( 'aria-current' );
			}
		} );
	};

	const observer = new window.IntersectionObserver(
		( entries ) => {
			const visible = entries
				.filter( ( e ) => e.isIntersecting )
				.sort(
					( a, b ) =>
						a.boundingClientRect.top - b.boundingClientRect.top
				);
			if ( visible.length ) {
				setActive( visible[ 0 ].target.id );
			}
		},
		// A heading counts as "current" while it's in the top slice of the
		// viewport; the topmost such heading wins.
		{ rootMargin: '0px 0px -70% 0px', threshold: 0 }
	);

	targets.forEach( ( target ) => observer.observe( target ) );
}

document.querySelectorAll( '.ableblocks-toc' ).forEach( initToc );
