import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Query Grid interactivity — accessible client-side taxonomy filtering.
 *
 * Filtering shows/hides the already-rendered items (imperative, like the other
 * AbleBlocks interactive blocks), updates aria-pressed on the filter buttons,
 * and announces the new result count via a live region without moving focus.
 */
store( 'ableblocks/query-grid', {
	actions: {
		filter() {
			const { ref } = getElement();
			const root = ref.closest( '.ableblocks-query-grid' );
			if ( ! root ) {
				return;
			}

			const term = ref.dataset.term || '';
			const context = getContext();
			context.active = term;

			// Show only items in the selected term (or all when term is empty).
			let count = 0;
			root.querySelectorAll( '.ableblocks-query-grid__item' ).forEach(
				( item ) => {
					const terms = ( item.dataset.terms || '' )
						.split( ' ' )
						.filter( Boolean );
					const show = '' === term || terms.includes( term );
					item.hidden = ! show;
					if ( show ) {
						count++;
					}
				}
			);

			// Reflect the active filter on the button group (4.1.2).
			root.querySelectorAll( '.ableblocks-query-grid__filter' ).forEach(
				( button ) => {
					button.setAttribute(
						'aria-pressed',
						( button.dataset.term || '' ) === term
							? 'true'
							: 'false'
					);
				}
			);

			// Announce the count politely, without moving focus (4.1.3).
			const live = root.querySelector( '.ableblocks-query-grid__live' );
			if ( live ) {
				live.textContent = context.resultsTemplate.replace(
					'%d',
					String( count )
				);
			}
		},
	},
} );
