/**
 * Front-end runtime for the Image Hotspot block — WordPress Interactivity API.
 *
 * `openId` lives on the block-level context; each pin's own context adds its
 * `id`, effective trigger, and placement. Writing to the inherited `openId`
 * propagates to the block context, so only one tooltip is open per block at a
 * time. Escape closes and returns focus to the pin (see onKeydown).
 */
import { store, getContext, getElement } from '@wordpress/interactivity';

// A grace period before a hover tooltip closes, so the pointer can travel from
// the pin into the tooltip (or vice-versa) without it vanishing — the
// "hoverable" half of WCAG 1.4.13.
const hoverTimers = new Map();
const HOVER_CLOSE_DELAY = 300;

store(
	'ableblocks/image-hotspot',
	{
		state: {
			get isOpen() {
				const { id, openId } = getContext();
				return openId === id;
			},
		},
		actions: {
			// Clicks inside a tooltip must not bubble to the document handler
			// that closes tooltips.
			stop( event ) {
				event.stopPropagation();
			},
			toggle( event ) {
				event.stopPropagation();
				const context = getContext();
				context.openId =
					context.openId === context.id ? '' : context.id;
			},
			hoverOpen() {
				const context = getContext();
				if ( 'hover' !== context.trigger ) {
					return;
				}
				clearTimeout( hoverTimers.get( context.id ) );
				hoverTimers.delete( context.id );
				context.openId = context.id;
			},
			hoverClose( event ) {
				const context = getContext();
				if ( 'hover' !== context.trigger ) {
					return;
				}
				const { ref } = getElement();
				// Moving between the pin and its own tooltip is not a close.
				if (
					event.relatedTarget &&
					ref.contains( event.relatedTarget )
				) {
					return;
				}
				const { id } = context;
				clearTimeout( hoverTimers.get( id ) );
				hoverTimers.set(
					id,
					setTimeout( () => {
						hoverTimers.delete( id );
						if ( context.openId === id ) {
							context.openId = '';
						}
					}, HOVER_CLOSE_DELAY )
				);
			},
			closeAll() {
				getContext().openId = '';
			},
			onKeydown( event ) {
				if ( 'Escape' !== event.key ) {
					return;
				}
				const context = getContext();
				if ( ! context.openId ) {
					return;
				}
				// Return focus to the pin whose tooltip was open (WCAG 2.4.3 /
				// 1.4.13 dismissible-without-losing-your-place).
				const { ref } = getElement();
				const marker = ref.querySelector(
					'.ableblocks-hotspot__marker[aria-expanded="true"]'
				);
				context.openId = '';
				if ( marker ) {
					marker.focus();
				}
			},
		},
		callbacks: {
			// Open a hotspot linked to by #ab-hotspot-<id> in the URL.
			initHotspot() {
				const context = getContext();
				if ( window.location.hash === `#ab-hotspot-${ context.id }` ) {
					context.openId = context.id;
					const { ref } = getElement();
					setTimeout(
						() => ref.scrollIntoView( { block: 'center' } ),
						0
					);
				}
			},
			// Flip an auto-placed tooltip below the pin when it would clip the
			// top of the viewport, and nudge it horizontally to stay on screen.
			autoPlace() {
				const context = getContext();
				if ( context.openId !== context.id ) {
					return;
				}
				const { ref } = getElement();
				const placement = context.placement;
				window.requestAnimationFrame( () => {
					if ( 'auto' === placement ) {
						const rect = ref.getBoundingClientRect();
						ref.setAttribute(
							'data-placement',
							rect.top < 8 ? 'bottom' : 'top'
						);
					}
					if (
						'auto' === placement ||
						'top' === placement ||
						'bottom' === placement
					) {
						ref.style.removeProperty( '--ab-hotspot-shift-x' );
						const rect = ref.getBoundingClientRect();
						const viewportWidth =
							document.documentElement.clientWidth;
						let shift = 0;
						if ( rect.left < 8 ) {
							shift = 8 - rect.left;
						} else if ( rect.right > viewportWidth - 8 ) {
							shift = viewportWidth - 8 - rect.right;
						}
						if ( shift ) {
							ref.style.setProperty(
								'--ab-hotspot-shift-x',
								`${ Math.round( shift ) }px`
							);
						}
					}
				} );
			},
		},
	},
	{ lock: true }
);
