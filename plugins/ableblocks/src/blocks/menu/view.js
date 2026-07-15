import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Menu interactivity (APG Disclosure Navigation).
 *
 * Submenu open state lives in each parent <li>'s context (`isSubmenuOpen`);
 * the mobile-panel state lives in the <nav> root context (`isMobileOpen`).
 * The `trigger` value ('click' | 'hover') cascades from the root to every item.
 */
store( 'ableblocks/menu', {
	state: {
		get isSubmenuOpen() {
			return getContext().isSubmenuOpen;
		},
		get isSubmenuHidden() {
			return ! getContext().isSubmenuOpen;
		},
	},

	actions: {
		toggleMobile() {
			const context = getContext();
			context.isMobileOpen = ! context.isMobileOpen;
		},

		toggleSubmenu() {
			const context = getContext();
			context.isSubmenuOpen = ! context.isSubmenuOpen;
		},

		openOnHover() {
			const context = getContext();
			if ( 'hover' === context.trigger ) {
				context.isSubmenuOpen = true;
			}
		},

		closeOnHover() {
			const context = getContext();
			if ( 'hover' === context.trigger ) {
				context.isSubmenuOpen = false;
			}
		},

		// Escape closes this submenu and returns focus to its toggle button
		// (WCAG 1.4.13 dismissible, 2.4.3 focus order).
		onItemKeydown( event ) {
			if ( 'Escape' !== event.key ) {
				return;
			}
			const context = getContext();
			if ( ! context.isSubmenuOpen ) {
				return;
			}
			context.isSubmenuOpen = false;
			const { ref } = getElement();
			const toggle = ref.querySelector(
				'.ableblocks-menu__submenu-toggle'
			);
			if ( toggle ) {
				toggle.focus();
			}
			// Stop the root document handler from also acting on this Escape.
			event.stopPropagation();
		},

		// Close when focus leaves the item entirely (keyboard tab-away).
		onItemFocusout( event ) {
			const context = getContext();
			if ( ! context.isSubmenuOpen ) {
				return;
			}
			const { ref } = getElement();
			if ( ! ref.contains( event.relatedTarget ) ) {
				context.isSubmenuOpen = false;
			}
		},

		// Root-level Escape closes the mobile panel when no submenu handled it.
		onDocumentKeydown( event ) {
			if ( 'Escape' !== event.key ) {
				return;
			}
			const context = getContext();
			if ( context.isMobileOpen ) {
				context.isMobileOpen = false;
			}
		},
	},
} );
