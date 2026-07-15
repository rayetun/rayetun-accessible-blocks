/**
 * Roving tabindex (APG pattern) for composite widgets: tabs, menus, toolbars.
 *
 * One item is in the tab sequence at a time; arrow keys move the active item.
 * Horizontal arrows invert automatically in RTL contexts.
 */

const DEFAULTS = {
	selector: '[role="menuitem"], [role="tab"], button, a[href]',
	orientation: 'horizontal', // 'horizontal' | 'vertical' | 'both'
	wrap: true,
};

function isRTL( element ) {
	return window.getComputedStyle( element ).direction === 'rtl';
}

/**
 * Manage a roving tabindex within a container.
 *
 * @param {Element} container Composite widget root.
 * @param {Object}  options   { selector, orientation, wrap, onFocusChange }.
 * @return {{ destroy: Function, focusItem: Function, refresh: Function }} Controller.
 */
export function createRovingTabindex( container, options = {} ) {
	const config = { ...DEFAULTS, ...options };
	let items = [];
	let activeIndex = 0;

	function refresh() {
		items = Array.from( container.querySelectorAll( config.selector ) );
		if ( ! items.length ) {
			return;
		}
		activeIndex = Math.min( activeIndex, items.length - 1 );
		items.forEach( ( item, i ) => {
			item.setAttribute( 'tabindex', i === activeIndex ? '0' : '-1' );
		} );
	}

	function focusItem( index ) {
		if ( ! items.length ) {
			return;
		}
		let next = index;
		if ( config.wrap ) {
			next = ( index + items.length ) % items.length;
		} else {
			next = Math.max( 0, Math.min( index, items.length - 1 ) );
		}
		activeIndex = next;
		items.forEach( ( item, i ) => {
			item.setAttribute( 'tabindex', i === next ? '0' : '-1' );
		} );
		items[ next ].focus();
		if ( config.onFocusChange ) {
			config.onFocusChange( items[ next ], next );
		}
	}

	function onKeydown( event ) {
		const index = items.indexOf( event.target );
		if ( index === -1 ) {
			return;
		}

		const horizontal = config.orientation !== 'vertical';
		const vertical = config.orientation !== 'horizontal';
		const rtl = horizontal && isRTL( container );
		const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
		const backKey = rtl ? 'ArrowRight' : 'ArrowLeft';
		let handled = true;

		switch ( event.key ) {
			case forwardKey:
				if ( horizontal ) {
					focusItem( index + 1 );
				}
				break;
			case backKey:
				if ( horizontal ) {
					focusItem( index - 1 );
				}
				break;
			case 'ArrowDown':
				if ( vertical ) {
					focusItem( index + 1 );
				} else {
					handled = false;
				}
				break;
			case 'ArrowUp':
				if ( vertical ) {
					focusItem( index - 1 );
				} else {
					handled = false;
				}
				break;
			case 'Home':
				focusItem( 0 );
				break;
			case 'End':
				focusItem( items.length - 1 );
				break;
			default:
				handled = false;
		}

		if ( handled ) {
			event.preventDefault();
		}
	}

	function onFocusIn( event ) {
		const index = items.indexOf( event.target );
		if ( index !== -1 && index !== activeIndex ) {
			activeIndex = index;
			items.forEach( ( item, i ) => {
				item.setAttribute( 'tabindex', i === index ? '0' : '-1' );
			} );
		}
	}

	container.addEventListener( 'keydown', onKeydown );
	container.addEventListener( 'focusin', onFocusIn );
	refresh();

	return {
		refresh,
		focusItem,
		destroy() {
			container.removeEventListener( 'keydown', onKeydown );
			container.removeEventListener( 'focusin', onFocusIn );
			items.forEach( ( item ) => item.removeAttribute( 'tabindex' ) );
		},
	};
}
