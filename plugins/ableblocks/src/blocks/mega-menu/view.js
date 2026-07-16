/**
 * Mega Menu interactivity — an APG disclosure containing content.
 *
 * Open state lives in each item's own context (`isOpen`), so two mega items on
 * one nav never fight over a shared store value.
 *
 * Hover is an enhancement only. The toggle is a real <button>: click, Enter and
 * Space always work regardless of `trigger`, and hover never becomes the only
 * way in. Hover-only navigation is the failure this plugin exists to fix.
 */
import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Hover-intent delay (ms) — long enough that a cursor crossing the item on its
 * way somewhere else doesn't fling a full-width panel open.
 */
const HOVER_INTENT_MS = 120;

/**
 * Grace period (ms) before a hover-opened panel closes, so a diagonal mouse
 * path from the item to the panel doesn't lose it mid-travel.
 */
const HOVER_CLOSE_MS = 240;

const timers = new WeakMap();

/**
 * Cancel any pending open/close timer for an element.
 *
 * @param {HTMLElement} ref Item root.
 */
function clearTimer( ref ) {
	const id = timers.get( ref );
	if ( id ) {
		clearTimeout( id );
		timers.delete( ref );
	}
}

store( 'ableblocks/mega-menu', {
	actions: {
		toggle() {
			const context = getContext();
			const { ref } = getElement();
			clearTimer( ref );
			context.isOpen = ! context.isOpen;
		},

		onMouseenter() {
			const context = getContext();
			if ( 'hover' !== context.trigger ) {
				return;
			}
			const { ref } = getElement();
			clearTimer( ref );
			timers.set(
				ref,
				setTimeout( () => {
					context.isOpen = true;
				}, HOVER_INTENT_MS )
			);
		},

		onMouseleave() {
			const context = getContext();
			if ( 'hover' !== context.trigger ) {
				return;
			}
			const { ref } = getElement();
			clearTimer( ref );
			timers.set(
				ref,
				setTimeout( () => {
					// Never yank the panel out from under a keyboard user whose
					// focus is inside it just because the mouse wandered off.
					if ( ref.contains( ref.ownerDocument.activeElement ) ) {
						return;
					}
					context.isOpen = false;
				}, HOVER_CLOSE_MS )
			);
		},

		// Escape closes and returns focus to the toggle (WCAG 1.4.13, 2.4.3).
		onKeydown( event ) {
			if ( 'Escape' !== event.key ) {
				return;
			}
			const context = getContext();
			if ( ! context.isOpen ) {
				return;
			}
			const { ref } = getElement();
			clearTimer( ref );
			context.isOpen = false;

			const toggle = ref.querySelector( '.ableblocks-mega-menu__toggle' );
			if ( toggle ) {
				toggle.focus();
			}
			// Don't let an ancestor (core's nav overlay) also act on this Escape.
			event.stopPropagation();
		},

		// Close once focus has left the item entirely (keyboard tab-away).
		onFocusout( event ) {
			const context = getContext();
			if ( ! context.isOpen ) {
				return;
			}
			const next = event.relatedTarget;

			// relatedTarget is null when focus leaves the document (devtools,
			// another window). Keep the panel open — the user hasn't gone
			// anywhere on the page, and closing would lose their place.
			if ( null === next ) {
				return;
			}

			const { ref } = getElement();
			if ( ref.contains( next ) ) {
				return;
			}
			clearTimer( ref );
			context.isOpen = false;
		},
	},
} );
