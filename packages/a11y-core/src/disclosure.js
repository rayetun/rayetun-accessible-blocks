/**
 * Disclosure primitive (APG): a button that toggles a panel's visibility.
 * Block-agnostic on purpose — the mega-menu panel is its next consumer (ADR-006).
 *
 * Guarantees: aria-expanded stays in sync, Escape inside the panel closes it
 * and returns focus to the button (WCAG 1.4.13 dismissible), and the panel
 * is hidden with the `hidden` attribute so assistive tech agrees with the
 * visual state.
 */

/**
 * Wire a disclosure button to its panel.
 *
 * @param {HTMLElement} button  Toggle button.
 * @param {HTMLElement} panel   Controlled panel.
 * @param {Object}      options { onToggle, closeOnFocusout }.
 * @return {{ open: Function, close: Function, toggle: Function, isOpen: Function, destroy: Function }} Controller.
 */
export function createDisclosure( button, panel, options = {} ) {
	if ( ! panel.id ) {
		panel.id =
			'ableblocks-disclosure-' +
			Math.random().toString( 36 ).slice( 2, 10 );
	}
	button.setAttribute( 'aria-controls', panel.id );
	button.setAttribute( 'aria-expanded', 'false' );
	panel.hidden = true;

	function setState( expanded ) {
		button.setAttribute( 'aria-expanded', expanded ? 'true' : 'false' );
		panel.hidden = ! expanded;
		if ( options.onToggle ) {
			options.onToggle( expanded );
		}
	}

	function open() {
		setState( true );
	}

	function close() {
		setState( false );
	}

	function toggle() {
		setState( panel.hidden );
	}

	function isOpen() {
		return ! panel.hidden;
	}

	function onButtonClick() {
		toggle();
	}

	function onKeydown( event ) {
		if ( event.key === 'Escape' && isOpen() ) {
			close();
			button.focus();
			event.stopPropagation();
		}
	}

	function onFocusout( event ) {
		if (
			options.closeOnFocusout &&
			isOpen() &&
			! panel.contains( event.relatedTarget ) &&
			event.relatedTarget !== button
		) {
			close();
		}
	}

	button.addEventListener( 'click', onButtonClick );
	button.addEventListener( 'keydown', onKeydown );
	panel.addEventListener( 'keydown', onKeydown );
	panel.addEventListener( 'focusout', onFocusout );

	return {
		open,
		close,
		toggle,
		isOpen,
		destroy() {
			button.removeEventListener( 'click', onButtonClick );
			button.removeEventListener( 'keydown', onKeydown );
			panel.removeEventListener( 'keydown', onKeydown );
			panel.removeEventListener( 'focusout', onFocusout );
		},
	};
}
