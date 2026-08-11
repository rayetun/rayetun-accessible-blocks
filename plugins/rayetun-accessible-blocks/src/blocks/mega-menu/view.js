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

let lastPointerMoveAt = -Infinity;
let lastKeyAt = -Infinity;

if ( typeof document !== 'undefined' ) {
	document.addEventListener(
		'pointermove',
		() => {
			lastPointerMoveAt = performance.now();
		},
		{ passive: true, capture: true }
	);
	document.addEventListener(
		'keydown',
		() => {
			lastKeyAt = performance.now();
		},
		{ passive: true, capture: true }
	);
}

/**
 * Whether the pointer, rather than the keyboard, is currently driving.
 *
 * `mouseenter` does not mean "the user hovered here". It means "the cursor and
 * this element now overlap" — and the browser fires it when the LAYOUT moves
 * under a cursor that never budged. Selecting a category swaps in a pane of a
 * different height, which reflows the rail under the mouse, which fires
 * mouseenter on whatever slid beneath it.
 *
 * That let an idle mouse silently steal the selection from the keyboard: press
 * End, focus lands on the last category, and the pane snaps straight back to
 * whatever the cursor happened to be resting over. Caught by the End/Home e2e.
 *
 * Comparing the two timestamps asks the right question — which input moved
 * last? A first attempt asked "did the pointer move in the last 100ms", which
 * looked fine and wasn't: move the mouse, then press a key within that window,
 * and the ghost hover still wins.
 *
 * @return {boolean} True when the last real input was the pointer moving.
 */
function pointerIsDriving() {
	return lastPointerMoveAt > lastKeyAt;
}

/**
 * Select a rail tab, imperatively.
 *
 * The state is written to the DOM directly rather than bound to `state.*`
 * getters: server-side directive processing can't resolve JS-only getters and
 * strips the attributes it can't evaluate, so the page would arrive with no
 * aria-selected at all. render.php ships the correct initial state statically;
 * this takes over from there. Same approach as the slider and data table.
 *
 * @param {HTMLElement} tab The tab to select.
 */
function activateTab( tab ) {
	const rail = tab.closest( '[role="tablist"]' );
	const item = tab.closest( '.ableblocks-mega-menu' );
	if ( ! rail || ! item ) {
		return;
	}

	const tabs = Array.from( rail.querySelectorAll( '[role="tab"]' ) );
	tabs.forEach( ( t ) => {
		const isSelected = t === tab;
		t.setAttribute( 'aria-selected', isSelected ? 'true' : 'false' );
		// Roving tabindex: one stop for the whole rail, arrows move within it.
		t.setAttribute( 'tabindex', isSelected ? '0' : '-1' );
		t.classList.toggle( 'is-active', isSelected );

		const pane = item.querySelector(
			`#${ window.CSS.escape( t.getAttribute( 'aria-controls' ) ) }`
		);
		if ( pane ) {
			pane.hidden = ! isSelected;
		}
	} );
}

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
			/*
			 * Cancel any pending hover timer, keyed on the ITEM.
			 *
			 * This action is bound to the toggle button, so getElement() hands
			 * back the button — while onMouseenter/onMouseleave are bound to
			 * the <li> and key their timers on that. Clearing by the button
			 * cleared nothing, so a click that closed the panel left a hover
			 * timer running and the panel reopened itself 120ms later. Anyone
			 * clicking to dismiss a panel their cursor was already over would
			 * watch it spring back.
			 */
			clearTimer( ref.closest( '.ableblocks-mega-menu' ) || ref );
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

		/*
		 * Rail tabs use automatic activation: moving to a category selects it.
		 * APG allows this when the panel shows without noticeable latency, and
		 * every pane is already in the DOM — so a keyboard user gets exactly
		 * what a mouse user gets from hovering, instead of having to arrow and
		 * then press Enter for something the mouse gets for free.
		 *
		 * Bound to click and focus. The focus binding is the one that matters:
		 * hover-only category swapping is the bug in every commercial mega menu
		 * we looked at.
		 */
		selectTab() {
			const { ref } = getElement();
			activateTab( ref );
		},

		// Hover selects too — but only while the pointer is the thing driving.
		// See pointerIsDriving(): an idle cursor must never overrule the keyboard.
		selectTabOnHover() {
			if ( ! pointerIsDriving() ) {
				return;
			}
			const { ref } = getElement();
			activateTab( ref );
		},

		onRailKeydown( event ) {
			const keys = [
				'ArrowDown',
				'ArrowUp',
				'ArrowLeft',
				'ArrowRight',
				'Home',
				'End',
			];
			if ( ! keys.includes( event.key ) ) {
				return;
			}

			const { ref } = getElement();
			const tabs = Array.from( ref.querySelectorAll( '[role="tab"]' ) );
			if ( ! tabs.length ) {
				return;
			}

			const current = tabs.indexOf(
				event.target.closest( '[role="tab"]' )
			);
			if ( current < 0 ) {
				return;
			}

			// The rail is vertical, so Up/Down own it. Left/Right are accepted
			// too: the panes sit to the right, and reaching for Right to get
			// there is the obvious guess. Right moves INTO the pane; Left comes
			// back — that's what the visual layout promises.
			let next = current;
			if ( 'ArrowDown' === event.key ) {
				next = ( current + 1 ) % tabs.length;
			} else if ( 'ArrowUp' === event.key ) {
				next = ( current - 1 + tabs.length ) % tabs.length;
			} else if ( 'Home' === event.key ) {
				next = 0;
			} else if ( 'End' === event.key ) {
				next = tabs.length - 1;
			} else if ( 'ArrowRight' === event.key ) {
				const pane = ref
					.closest( '.ableblocks-mega-menu' )
					.querySelector(
						`#${ window.CSS.escape(
							tabs[ current ].getAttribute( 'aria-controls' )
						) }`
					);
				const target = pane?.querySelector(
					'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
				);
				if ( target ) {
					event.preventDefault();
					target.focus();
				}
				return;
			} else if ( 'ArrowLeft' === event.key ) {
				return;
			}

			event.preventDefault();
			/*
			 * Only move focus — do NOT also call activateTab here. Focusing the
			 * tab fires its data-wp-on--focus handler (selectTab), which already
			 * activates it. Calling activateTab again ran the whole selection a
			 * second time, and NVDA spoke each arrowed tab TWICE (a Tab-focused
			 * tab, with no keydown handler, was announced once — that mismatch
			 * is what a screen-reader pass caught).
			 */
			tabs[ next ].focus();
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
