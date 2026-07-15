import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Slider interactivity (APG Carousel).
 *
 * Slide visibility, the live-region announcement, and the dots' current state
 * are updated imperatively against DOM refs rather than through declarative
 * bindings. This is deliberate: the "which slide is current" comparison can't
 * be expressed as a server-resolvable directive, and binding it to a JS-only
 * derived getter would make WordPress strip the server-rendered `hidden` state
 * (submenus hit exactly that). Keeping visibility imperative means the initial
 * server render is correct with zero flash.
 */

// Per-root auto-advance timers (never leaks state between multiple sliders).
const timers = new WeakMap();

function rootOf( ref ) {
	return ref.closest( '.ableblocks-slider' );
}

function prefersReducedMotion() {
	return (
		window.matchMedia &&
		window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	);
}

function showSlide( root, context, index ) {
	const slides = root.querySelectorAll( '.ableblocks-slider__slide' );
	const count = slides.length;
	if ( ! count ) {
		return;
	}

	let next = index;
	if ( context.loop ) {
		next = ( ( index % count ) + count ) % count;
	} else {
		next = Math.max( 0, Math.min( index, count - 1 ) );
	}

	slides.forEach( ( slide, i ) => {
		slide.hidden = i !== next;
	} );

	root.querySelectorAll( '.ableblocks-slider__dot' ).forEach( ( dot, i ) => {
		if ( i === next ) {
			dot.setAttribute( 'aria-current', 'true' );
		} else {
			dot.removeAttribute( 'aria-current' );
		}
	} );

	// Announce politely without moving focus (WCAG 4.1.3, 2.5.7). The
	// phrasing is pre-translated server-side (context.announceLabels); fall
	// back to a bare position only if that is somehow unavailable.
	const live = root.querySelector( '.ableblocks-slider__live' );
	if ( live ) {
		const labels = context.announceLabels;
		live.textContent =
			Array.isArray( labels ) && labels[ next ]
				? labels[ next ]
				: `${ next + 1 } / ${ count }`;
	}

	context.current = next;
}

function stopTimer( root ) {
	const id = timers.get( root );
	if ( id ) {
		window.clearInterval( id );
		timers.delete( root );
	}
}

function startTimer( root, context ) {
	stopTimer( root );
	// Auto-advance never runs under reduced-motion, or when paused.
	if ( ! context.playing || prefersReducedMotion() ) {
		return;
	}
	const id = window.setInterval( () => {
		showSlide( root, context, context.current + 1 );
	}, context.intervalMs );
	timers.set( root, id );
}

function maybeResume( root, context ) {
	if ( context.playing && ! context.hovered && ! context.focused ) {
		startTimer( root, context );
	}
}

function updateToggle( root, context ) {
	const button = root.querySelector( '.ableblocks-slider__toggle' );
	if ( ! button ) {
		return;
	}
	const playing = context.playing && ! prefersReducedMotion();
	button.setAttribute( 'data-playing', playing ? 'true' : 'false' );
	button.setAttribute(
		'aria-label',
		playing
			? 'Pause automatic slide rotation'
			: 'Start automatic slide rotation'
	);
}

store( 'ableblocks/slider', {
	actions: {
		prev() {
			const context = getContext();
			const root = rootOf( getElement().ref );
			showSlide( root, context, context.current - 1 );
		},

		next() {
			const context = getContext();
			const root = rootOf( getElement().ref );
			showSlide( root, context, context.current + 1 );
		},

		goTo() {
			const context = getContext();
			const { ref } = getElement();
			const index = parseInt( ref.dataset.index || '0', 10 );
			showSlide( rootOf( ref ), context, index );
		},

		// Arrow-key navigation, scoped to the slider's own controls so it
		// never hijacks arrow keys used for scrolling or caret movement in
		// slide content. Left/Right = prev/next (mirrored in RTL), Home/End =
		// first/last.
		onKeydown( event ) {
			const controls =
				'.ableblocks-slider__arrow, .ableblocks-slider__dot, .ableblocks-slider__toggle';
			if ( ! event.target.closest( controls ) ) {
				return;
			}

			const context = getContext();
			const root = rootOf( event.target );
			const rtl = window.getComputedStyle( root ).direction === 'rtl';
			const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
			const backward = rtl ? 'ArrowRight' : 'ArrowLeft';

			switch ( event.key ) {
				case forward:
					showSlide( root, context, context.current + 1 );
					break;
				case backward:
					showSlide( root, context, context.current - 1 );
					break;
				case 'Home':
					showSlide( root, context, 0 );
					break;
				case 'End':
					showSlide( root, context, context.count - 1 );
					break;
				default:
					return;
			}
			event.preventDefault();
		},

		togglePlay() {
			const context = getContext();
			const root = rootOf( getElement().ref );
			context.playing = ! context.playing;
			updateToggle( root, context );
			if ( context.playing ) {
				startTimer( root, context );
			} else {
				stopTimer( root );
			}
		},

		// Auto-pause on hover and on focus (WCAG 2.2.2). The play state is
		// preserved so leaving resumes only if the user hadn't pressed pause.
		pause( event ) {
			const context = getContext();
			const root = rootOf( getElement().ref );
			if ( 'focusin' === event.type ) {
				context.focused = true;
			} else {
				context.hovered = true;
			}
			stopTimer( root );
		},

		resume( event ) {
			const { ref } = getElement();
			const root = rootOf( ref );
			// Ignore focus/pointer moving between controls inside the slider.
			if ( event.relatedTarget && root.contains( event.relatedTarget ) ) {
				return;
			}
			const context = getContext();
			if ( 'focusout' === event.type ) {
				context.focused = false;
			} else {
				context.hovered = false;
			}
			maybeResume( root, context );
		},
	},

	callbacks: {
		init() {
			const context = getContext();
			const { ref } = getElement(); // data-wp-init lives on the root.
			if ( prefersReducedMotion() ) {
				context.playing = false;
			}
			updateToggle( ref, context );
			if ( context.playing ) {
				startTimer( ref, context );
			}
		},
	},
} );
