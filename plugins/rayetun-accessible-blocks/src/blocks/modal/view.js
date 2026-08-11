import { store, getContext, getElement } from '@wordpress/interactivity';

function getDialog( ref ) {
	const root = ref.closest( '[data-wp-interactive="ableblocks/modal"]' );
	return root ? root.querySelector( 'dialog' ) : null;
}

store( 'ableblocks/modal', {
	actions: {
		open() {
			const context = getContext();
			const { ref } = getElement();
			const dialog = getDialog( ref );

			if ( dialog && ! dialog.open ) {
				// showModal() = modality, focus containment, Escape handling,
				// background inert, and focus restore — all native (2.1.2, 2.4.3).
				dialog.showModal();
				context.isOpen = true;
			}
		},

		close() {
			const { ref } = getElement();
			const dialog = getDialog( ref );

			if ( dialog && dialog.open ) {
				dialog.close();
			}
		},

		onDialogClick( event ) {
			const context = getContext();

			// Clicks on the backdrop target the <dialog> itself; clicks on
			// content target descendants of the inner frame.
			if (
				context.closeOnBackdrop &&
				event.target === event.currentTarget
			) {
				event.currentTarget.close();
			}
		},

		onNativeClose() {
			// Fires for every close path: Escape, close button, backdrop.
			const context = getContext();
			context.isOpen = false;
		},
	},
} );
