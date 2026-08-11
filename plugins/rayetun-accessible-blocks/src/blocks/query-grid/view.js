import {
	store,
	getContext,
	getElement,
	withSyncEvent,
} from '@wordpress/interactivity';
import { announce } from '@ableblocks/a11y-core';

/**
 * Query Grid interactivity.
 *
 * Two filtering modes, deliberately (ADR-005):
 *
 * - **instant** — the original client-side show/hide. One small taxonomy, every
 *   item already rendered, no request. Genuinely the better answer there.
 * - **facets** — state lives in the URL and the SERVER filters, because you
 *   cannot search or page an archive the browser was never sent. The form works
 *   without any of this JavaScript; the code below only upgrades a page reload
 *   into an in-place swap.
 */

/**
 * Read the visible result count the server rendered.
 *
 * @param {HTMLElement} root Grid root.
 * @return {number} Result count.
 */
function resultCount( root ) {
	// Inside the region, never on it — the router swaps content only.
	const el = root?.querySelector( '[data-result-count]' );
	const attr = el?.getAttribute( 'data-result-count' );
	return attr ? parseInt( attr, 10 ) || 0 : 0;
}

/**
 * Announce how many results the new URL produced.
 *
 * The router announces "Page Loaded", which is both wrong (nothing navigated)
 * and useless (the fact worth having is the count). We pass
 * screenReaderAnnouncement: false and say something true instead.
 *
 * The announcer's live regions live on document.body, outside the swapped
 * region — a live region that gets replaced mid-announcement says nothing.
 *
 * @param {HTMLElement} root     Grid root, after the swap.
 * @param {string}      template Translatable "%d results".
 */
function announceCount( root, template ) {
	announce(
		String( template ).replace( '%d', String( resultCount( root ) ) )
	);
}

/**
 * Navigate to a filtered URL and put things back where the visitor left them.
 *
 * @param {string}      url      Target URL.
 * @param {HTMLElement} root     Grid root.
 * @param {string}      focusId  Element id to restore focus to, if any.
 * @param {string}      template Announcement template.
 */
function* navigateAndRestore( url, root, focusId, template ) {
	/*
	 * Imported lazily, exactly as core/query does it: the router is only worth
	 * fetching once someone actually filters. Not an npm dependency — WordPress
	 * provides it as a script module and the build externalises it (see
	 * dependency-extraction-webpack-plugin), which is why eslint can't see it.
	 */
	// eslint-disable-next-line import/no-unresolved
	const { actions } = yield import( '@wordpress/interactivity-router' );
	yield actions.navigate( url, { screenReaderAnnouncement: false } );

	/*
	 * Focus is ours: the router has none, and core/query's answer (focus the
	 * first result) is right for pagination and wrong here — the visitor is
	 * still working the controls, and yanking them into the results would
	 * punish them for ticking a box.
	 *
	 * The region swap re-renders the control they were using, so restore by id
	 * rather than trusting the diff to keep the same DOM node alive. The name
	 * is shared across a checkbox group; only the id identifies one option.
	 */
	if ( focusId ) {
		const again = document.getElementById( focusId );
		if ( again ) {
			again.focus();
		}
	}

	// The region element itself survives the swap, so this handle is still good.
	announceCount( root, template );
}

store( 'ableblocks/query-grid', {
	actions: {
		// --- instant mode -------------------------------------------------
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

		// --- facets mode --------------------------------------------------
		submitFacets: withSyncEvent( function* ( event ) {
			const { ref } = getElement();
			const form = 'FORM' === ref.tagName ? ref : ref.form;
			const root = ref.closest( '.ableblocks-query-grid' );
			if ( ! form || ! root ) {
				return;
			}

			event.preventDefault();

			const context = getContext();
			// The control being used right now — captured before the swap
			// destroys it, so we can hand focus back to it afterwards.
			const focusId = ref.ownerDocument.activeElement?.id || '';

			/*
			 * Build the URL the form would have submitted anyway — same args,
			 * same server, same result; we're only skipping the page reload.
			 *
			 * Minus the empty ones. A GET form cheerfully submits `ab-1-s=`
			 * for an untouched search box, which is a uglier URL to share and,
			 * worse, a second cache key for a byte-identical page. Cache-key
			 * growth is the cost we accepted for putting state in the URL
			 * (ADR-005), so it's worth not manufacturing it for nothing.
			 */
			const url = new window.URL( form.action, window.location.href );
			const params = new window.URLSearchParams();
			for ( const [ key, value ] of new window.FormData( form ) ) {
				if ( '' !== String( value ).trim() ) {
					params.append( key, value );
				}
			}
			url.search = params.toString();

			yield* navigateAndRestore(
				url.href,
				root,
				focusId,
				context.resultsTemplate
			);
		} ),

		clearFacets: withSyncEvent( function* ( event ) {
			const { ref } = getElement();
			const root = ref.closest( '.ableblocks-query-grid' );
			if ( ! root || ! ref.href ) {
				return;
			}
			// Plain left-clicks only: let ctrl/cmd/middle-click open a tab, the
			// way the real link it is would.
			if (
				0 !== event.button ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey
			) {
				return;
			}

			event.preventDefault();
			const context = getContext();

			yield* navigateAndRestore(
				ref.href,
				root,
				'',
				context.resultsTemplate
			);
		} ),
	},
} );
