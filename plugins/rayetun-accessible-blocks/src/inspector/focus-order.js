/**
 * Focus-order analysis for the inspector — pure DOM read, no UI.
 *
 * Returns the page's keyboard tab order and flags the one thing authors get
 * wrong often enough to be worth calling out: a **positive `tabindex`**. A
 * positive value yanks an element to the front of the tab sequence regardless of
 * where it sits in the source, so the reading order and the tabbing order
 * diverge — WCAG 2.4.3 (Focus Order). `tabindex="0"` and `-1` are fine and are
 * not flagged.
 *
 * We do NOT re-flag unlabelled controls here: axe's `button-name`/`link-name`
 * already own that, and the inspector's Issues view shows them. This view is
 * about *order*, so it stays about order.
 *
 * Kept separate from index.js so the ordering rule is unit-testable without a
 * browser chrome around it.
 */

import { getFocusables } from '@ableblocks/a11y-core';

/**
 * A short, human-facing name for a control — a best-effort echo of what a
 * screen reader would announce, enough to recognise the row on the page. Not a
 * full accessible-name computation (that's axe's job); just the common sources.
 *
 * @param {Element} node The focusable element.
 * @return {string} A trimmed name, or ''.
 */
export function controlName( node ) {
	const aria = ( node.getAttribute( 'aria-label' ) || '' ).trim();
	if ( aria ) {
		return aria;
	}

	const labelledby = node.getAttribute( 'aria-labelledby' );
	if ( labelledby ) {
		const text = labelledby
			.split( /\s+/ )
			.map( ( id ) => {
				const t = node.ownerDocument.getElementById( id );
				return t ? t.textContent.trim() : '';
			} )
			.filter( Boolean )
			.join( ' ' );
		if ( text ) {
			return text;
		}
	}

	// Associated <label> element(s) for form controls.
	if ( node.labels && node.labels.length ) {
		const text = Array.from( node.labels )
			.map( ( l ) => l.textContent.trim() )
			.filter( Boolean )
			.join( ' ' );
		if ( text ) {
			return text;
		}
	}

	const own = ( node.textContent || '' ).trim();
	if ( own ) {
		return own;
	}

	const img = node.querySelector && node.querySelector( 'img[alt]' );
	const alt = img && img.getAttribute( 'alt' ).trim();
	if ( alt ) {
		return alt;
	}

	return (
		node.getAttribute( 'title' ) ||
		node.getAttribute( 'placeholder' ) ||
		node.getAttribute( 'value' ) ||
		''
	).trim();
}

/**
 * A short type label for a control — tag plus an explicit role if one is set,
 * e.g. `a`, `button`, or `div (tab)`.
 *
 * @param {Element} node The element.
 * @return {string} The type label.
 */
export function controlType( node ) {
	const tag = node.tagName.toLowerCase();
	const role = ( node.getAttribute( 'role' ) || '' ).trim();
	return role ? `${ tag } (${ role })` : tag;
}

/**
 * Compute the page's keyboard tab order.
 *
 * The order browsers actually follow: every element with a **positive**
 * `tabindex` comes first, ordered by that value ascending (ties broken by DOM
 * order), then everything else — natural focusables and `tabindex="0"` — in DOM
 * order. `getFocusables` already excludes hidden, `inert`, `aria-hidden`, and
 * negative-tabindex nodes, so we only have to sort what it returns.
 *
 * @param {Object}         [options]      Options.
 * @param {Element}        [options.root] Search root (default document.body).
 * @param {Array<Element>} [options.skip] Subtrees to ignore (our own UI, admin bar).
 * @return {{ items: Array<{node: Element, tabindex: (number|null), positive: boolean, name: string, type: string}>, positiveCount: number }}
 *   The tab order and how many entries carry a positive tabindex.
 */
export function collectFocusOrder( { root, skip = [] } = {} ) {
	const searchRoot =
		root || ( typeof document !== 'undefined' && document.body );
	if ( ! searchRoot ) {
		return { items: [], positiveCount: 0 };
	}

	const isSkipped = ( node ) =>
		skip.some( ( s ) => s && ( s === node || s.contains( node ) ) );

	const focusables = getFocusables( searchRoot ).filter(
		( node ) => ! isSkipped( node )
	);

	const decorated = focusables.map( ( node, domOrder ) => {
		const raw = node.getAttribute( 'tabindex' );
		const tabindex = null === raw ? null : parseInt( raw, 10 );
		return { node, domOrder, tabindex };
	} );

	const isPositive = ( e ) =>
		null !== e.tabindex && ! Number.isNaN( e.tabindex ) && e.tabindex > 0;

	const positives = decorated
		.filter( isPositive )
		.sort( ( a, b ) => a.tabindex - b.tabindex || a.domOrder - b.domOrder );
	const naturals = decorated.filter( ( e ) => ! isPositive( e ) );

	const ordered = positives.concat( naturals );

	const items = ordered.map( ( e ) => ( {
		node: e.node,
		tabindex: e.tabindex,
		positive: isPositive( e ),
		name: controlName( e.node ),
		type: controlType( e.node ),
	} ) );

	return { items, positiveCount: positives.length };
}
