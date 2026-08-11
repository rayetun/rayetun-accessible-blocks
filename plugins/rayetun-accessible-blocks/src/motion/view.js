/**
 * Motion extension — front end.
 *
 * Three effects, each with an accessibility constraint that shapes it:
 *
 * 1. Entrance animations are **armed by JavaScript**, never by CSS alone. The
 *    hidden start state is added here, at runtime — so if this script fails,
 *    is blocked, or never loads, the content is simply visible. The usual
 *    approach (opacity:0 in the stylesheet, revealed by JS) strands content
 *    invisible forever when JS doesn't run. That's a content-loss bug wearing
 *    an animation costume.
 * 2. Nothing animates under prefers-reduced-motion: we don't arm, and we don't
 *    parallax. The visitor gets the finished state immediately (2.3.3).
 * 3. Sticky reserves its own height as scroll-padding, so a keyboard user
 *    tabbing down the page never lands behind it (2.4.11 Focus Not Obscured) —
 *    the failure sticky headers are famous for.
 *
 * Entrance uses `transform`; parallax uses the independent `translate`
 * property, so a block can do both without the two fighting over one value.
 */

import './style.scss';

const prefersReducedMotion = () =>
	window.matchMedia &&
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Entrance animations: arm, then reveal on first intersection.
 *
 * @param {Element[]} elements Blocks with an entrance animation.
 */
function initEntrance( elements ) {
	if ( ! elements.length || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	elements.forEach( ( el ) => {
		el.style.setProperty(
			'--ableblocks-motion-duration',
			`${ el.dataset.ableblocksDuration || 600 }ms`
		);
		el.style.setProperty(
			'--ableblocks-motion-delay',
			`${ el.dataset.ableblocksDelay || 0 }ms`
		);
		// Only hide it now that we know we're able to bring it back.
		el.classList.add( 'is-armed' );
	} );

	const observer = new window.IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					entry.target.classList.add( 'is-revealed' );
					observer.unobserve( entry.target );
				}
			} );
		},
		{ rootMargin: '0px 0px -10% 0px' }
	);

	elements.forEach( ( el ) => observer.observe( el ) );
}

/**
 * Parallax: only elements currently in view are moved, and only on a frame.
 *
 * @param {Element[]} elements Blocks with a parallax speed.
 */
function initParallax( elements ) {
	if ( ! elements.length || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	const active = new Set();
	let ticking = false;

	const update = () => {
		ticking = false;
		const viewport = window.innerHeight;
		active.forEach( ( el ) => {
			const speed = parseFloat( el.dataset.ableblocksParallax ) || 0;
			const rect = el.getBoundingClientRect();
			// 0 when the element is entering, 1 when it has fully passed.
			const progress =
				( viewport - rect.top ) / ( viewport + rect.height );
			const offset = ( progress - 0.5 ) * speed;
			// `translate` (not `transform`) so entrance animations still work.
			el.style.translate = `0 ${ offset.toFixed( 2 ) }px`;
		} );
	};

	const schedule = () => {
		if ( ! ticking ) {
			ticking = true;
			window.requestAnimationFrame( update );
		}
	};

	const observer = new window.IntersectionObserver( ( entries ) => {
		entries.forEach( ( entry ) => {
			if ( entry.isIntersecting ) {
				active.add( entry.target );
			} else {
				active.delete( entry.target );
				entry.target.style.removeProperty( 'translate' );
			}
		} );
		schedule();
	} );

	elements.forEach( ( el ) => observer.observe( el ) );
	window.addEventListener( 'scroll', schedule, { passive: true } );
	window.addEventListener( 'resize', schedule, { passive: true } );
	schedule();
}

/**
 * Sticky: apply the offset, and keep focus from hiding behind it.
 *
 * Not gated on reduced motion — sticky positioning isn't animation, and a
 * visitor who dislikes movement still wants their sticky nav.
 *
 * @param {Element[]} elements Sticky blocks.
 */
function initSticky( elements ) {
	if ( ! elements.length ) {
		return;
	}

	elements.forEach( ( el ) => {
		const offset = parseInt( el.dataset.ableblocksStickyOffset || '0', 10 );
		el.style.setProperty( '--ableblocks-sticky-offset', `${ offset }px` );
	} );

	// WCAG 2.4.11: reserve the sticky element's height so the browser scrolls
	// focused elements clear of it instead of underneath it.
	const reserveSpaceForFocus = () => {
		let tallest = 0;
		elements.forEach( ( el ) => {
			const offset = parseInt(
				el.dataset.ableblocksStickyOffset || '0',
				10
			);
			tallest = Math.max( tallest, el.offsetHeight + offset );
		} );
		document.documentElement.style.scrollPaddingBlockStart = tallest
			? `${ tallest }px`
			: '';
	};

	reserveSpaceForFocus();
	window.addEventListener( 'resize', reserveSpaceForFocus, {
		passive: true,
	} );
}

function init() {
	const reduced = prefersReducedMotion();

	if ( ! reduced ) {
		initEntrance(
			Array.from(
				document.querySelectorAll( '[data-ableblocks-animation]' )
			)
		);
		initParallax(
			Array.from(
				document.querySelectorAll( '[data-ableblocks-parallax]' )
			)
		);
	}

	initSticky(
		Array.from( document.querySelectorAll( '[data-ableblocks-sticky]' ) )
	);
}

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
