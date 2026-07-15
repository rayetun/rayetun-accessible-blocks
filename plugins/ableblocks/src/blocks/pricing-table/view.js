import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Pricing Table interactivity — the monthly/annual billing switch.
 *
 * The wrapper's `data-billing` attribute drives which price each plan shows
 * (via CSS). It's server-rendered to the default and updated imperatively here
 * on change — the same server-authoritative approach used by the slider and
 * table, so there's no reliance on a JS-only derived state that server-side
 * directive processing would strip.
 */
store( 'ableblocks/pricing-table', {
	actions: {
		setBilling( event ) {
			const value =
				'annual' === event.target.value ? 'annual' : 'monthly';
			const { ref } = getElement();
			const root = ref.closest( '.ableblocks-pricing-table' );
			if ( ! root ) {
				return;
			}

			root.dataset.billing = value;

			const context = getContext();
			context.billing = value;

			// Announce the switch politely, without moving focus (WCAG 4.1.3).
			const live = root.querySelector(
				'.ableblocks-pricing-table__live'
			);
			if ( live ) {
				live.textContent =
					'annual' === value
						? context.i18n.annual
						: context.i18n.monthly;
			}
		},
	},
} );
