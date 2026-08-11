import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Data Table interactivity — client-side column sort.
 *
 * Sorting reorders the actual <tr> elements (imperative, like the slider) so
 * the initial server-rendered order is authoritative and there's no reliance
 * on a JS-only derived state that server-side directive processing would strip.
 * aria-sort and the live-region announcement are updated alongside the reorder.
 */

function tableOf( ref ) {
	return ref.closest( '.ableblocks-data-table' );
}

function cellText( row, colIndex ) {
	const cell = row.children[ colIndex ];
	return cell ? cell.textContent.trim() : '';
}

function compareValues( a, b ) {
	const na = Number( a );
	const nb = Number( b );
	const bothNumeric =
		a !== '' && b !== '' && ! Number.isNaN( na ) && ! Number.isNaN( nb );
	if ( bothNumeric ) {
		return na - nb;
	}
	return a.localeCompare( b, undefined, {
		numeric: true,
		sensitivity: 'base',
	} );
}

store( 'ableblocks/data-table', {
	actions: {
		sort() {
			const { ref } = getElement();
			const table = tableOf( ref );
			if ( ! table ) {
				return;
			}

			const col = parseInt( ref.dataset.col || '0', 10 );
			const context = getContext();

			// Toggle: same column ascending → descending, otherwise ascending.
			const dir =
				context.sortCol === col && context.sortDir === 'ascending'
					? 'descending'
					: 'ascending';
			context.sortCol = col;
			context.sortDir = dir;

			const tbody = table.querySelector( 'tbody' );
			const rows = Array.from( tbody.querySelectorAll( ':scope > tr' ) );
			rows.sort( ( ra, rb ) => {
				const cmp = compareValues(
					cellText( ra, col ),
					cellText( rb, col )
				);
				return dir === 'ascending' ? cmp : -cmp;
			} );
			rows.forEach( ( row ) => tbody.appendChild( row ) );

			// Reflect the sort state on the headers (4.1.2).
			table.querySelectorAll( 'thead th' ).forEach( ( th, i ) => {
				th.setAttribute( 'aria-sort', i === col ? dir : 'none' );
			} );

			// Announce politely without moving focus (4.1.3). Templates come
			// pre-translated from the server (context.i18n).
			const live = table.querySelector( '.ableblocks-data-table__live' );
			if ( live ) {
				const label = ref
					.querySelector( '.ableblocks-data-table__sort-label' )
					.textContent.trim();
				const template =
					dir === 'ascending'
						? context.i18n.ascending
						: context.i18n.descending;
				live.textContent = template.replace( '%s', label );
			}
		},
	},
} );
