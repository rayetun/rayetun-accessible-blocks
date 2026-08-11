/**
 * Page-structure analysis for the inspector — pure DOM read, no UI.
 *
 * Two outlines a sighted author can't see but a screen-reader user navigates by:
 *
 *   - **Headings** (`h1`–`h6` and `role="heading"`), in document order, with the
 *     level jumps that break the outline flagged: a heading that isn't an `h1`
 *     first, or a level that skips one or more (h2 → h4). WCAG 1.3.1 / 2.4.10.
 *   - **Landmarks** (`main`, `nav`, `header`/banner, …), with a missing or
 *     duplicated `main` flagged.
 *
 * This overlaps a little with axe's `heading-order`, `page-has-heading-one`, and
 * `landmark-one-main` — but those report *findings*; this renders the whole
 * *outline*, which is the thing you actually navigate and which axe never draws.
 *
 * Kept separate from index.js so the level-skip and landmark rules are
 * unit-testable without a browser chrome around it.
 */

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6, [role="heading"]';

const LANDMARK_SELECTOR = [
	'main, [role="main"]',
	'nav, [role="navigation"]',
	'aside, [role="complementary"]',
	'header, [role="banner"]',
	'footer, [role="contentinfo"]',
	'form[aria-label], form[aria-labelledby], [role="form"]',
	'[role="search"]',
	'section[aria-label], section[aria-labelledby], [role="region"]',
].join( ', ' );

const EXPLICIT_LANDMARK_ROLES = [
	'banner',
	'navigation',
	'main',
	'complementary',
	'contentinfo',
	'form',
	'search',
	'region',
];

/**
 * The heading level of a node: its tag's number, or `aria-level` for a
 * `role="heading"`. Returns 0 when no level can be determined.
 *
 * @param {Element} node The heading element.
 * @return {number} 1–6, or 0.
 */
export function headingLevel( node ) {
	const tag = node.tagName.toLowerCase();
	const match = /^h([1-6])$/.exec( tag );
	if ( match ) {
		return parseInt( match[ 1 ], 10 );
	}
	const aria = parseInt( node.getAttribute( 'aria-level' ) || '', 10 );
	if ( ! Number.isNaN( aria ) && aria >= 1 ) {
		return aria;
	}
	return 0;
}

/**
 * Does this node carry an accessible name via ARIA? (Enough to make a `section`
 * a region, or a `form` a landmark.)
 *
 * @param {Element} node The element.
 * @return {boolean} True if aria-label/labelledby is present and non-empty.
 */
function hasAriaName( node ) {
	const label = ( node.getAttribute( 'aria-label' ) || '' ).trim();
	if ( label ) {
		return true;
	}
	const labelledby = ( node.getAttribute( 'aria-labelledby' ) || '' ).trim();
	if ( ! labelledby ) {
		return false;
	}
	return labelledby.split( /\s+/ ).some( ( id ) => {
		const t = node.ownerDocument.getElementById( id );
		return t && t.textContent.trim();
	} );
}

/**
 * The accessible name of a landmark, for display in the outline.
 *
 * @param {Element} node The landmark element.
 * @return {string} The name, or ''.
 */
export function landmarkLabel( node ) {
	const label = ( node.getAttribute( 'aria-label' ) || '' ).trim();
	if ( label ) {
		return label;
	}
	const labelledby = node.getAttribute( 'aria-labelledby' );
	if ( labelledby ) {
		return labelledby
			.split( /\s+/ )
			.map( ( id ) => {
				const t = node.ownerDocument.getElementById( id );
				return t ? t.textContent.trim() : '';
			} )
			.filter( Boolean )
			.join( ' ' );
	}
	return '';
}

/**
 * Is a `header`/`footer` a page landmark? It only maps to banner/contentinfo
 * when it is NOT scoped inside sectioning content (article, aside, main, nav,
 * section) — the HTML-AAM rule.
 *
 * @param {Element} node The header/footer element.
 * @return {boolean} True if top-level.
 */
function isTopLevel( node ) {
	return ! (
		node.parentElement &&
		node.parentElement.closest( 'article, aside, main, nav, section' )
	);
}

/**
 * Resolve a node's landmark role, or null if it isn't a landmark in context.
 *
 * @param {Element} node The candidate element.
 * @return {string|null} The landmark role, or null.
 */
export function landmarkRole( node ) {
	const explicit = ( node.getAttribute( 'role' ) || '' ).trim().toLowerCase();
	if ( EXPLICIT_LANDMARK_ROLES.includes( explicit ) ) {
		return explicit;
	}

	switch ( node.tagName.toLowerCase() ) {
		case 'main':
			return 'main';
		case 'nav':
			return 'navigation';
		case 'aside':
			return 'complementary';
		case 'header':
			return isTopLevel( node ) ? 'banner' : null;
		case 'footer':
			return isTopLevel( node ) ? 'contentinfo' : null;
		case 'form':
			return hasAriaName( node ) ? 'form' : null;
		case 'section':
			return hasAriaName( node ) ? 'region' : null;
		default:
			return null;
	}
}

/**
 * Build the heading and landmark outlines for a page.
 *
 * @param {Object}         [options]      Options.
 * @param {Element}        [options.root] Search root (default document.body).
 * @param {Array<Element>} [options.skip] Subtrees to ignore (our own UI, admin bar).
 * @return {{
 *   headings: Array<{node: Element, level: number, text: string, warning: (string|null)}>,
 *   landmarks: Array<{node: Element, role: string, label: string}>,
 *   issues: {noH1: boolean, multipleH1: boolean, skips: number, noMain: boolean, multipleMain: boolean}
 * }} The outlines and page-level issues.
 */
export function collectStructure( { root, skip = [] } = {} ) {
	const searchRoot =
		root || ( typeof document !== 'undefined' && document.body );
	if ( ! searchRoot ) {
		return {
			headings: [],
			landmarks: [],
			issues: {
				noH1: false,
				multipleH1: false,
				skips: 0,
				noMain: false,
				multipleMain: false,
			},
		};
	}

	const isSkipped = ( node ) =>
		skip.some( ( s ) => s && ( s === node || s.contains( node ) ) );

	// --- Headings ---------------------------------------------------------
	const headingNodes = Array.from(
		searchRoot.querySelectorAll( HEADING_SELECTOR )
	).filter( ( node ) => ! isSkipped( node ) );

	let h1Count = 0;
	let skips = 0;
	let previousLevel = 0;

	const headings = headingNodes.map( ( node ) => {
		const level = headingLevel( node );
		if ( 1 === level ) {
			h1Count += 1;
		}

		let warning = null;
		if ( 0 === previousLevel ) {
			// The first heading on the page should be the h1.
			if ( 1 !== level ) {
				warning = 'not-h1-first';
			}
		} else if ( level > previousLevel + 1 ) {
			warning = 'skipped';
			skips += 1;
		}
		if ( level > 0 ) {
			previousLevel = level;
		}

		return {
			node,
			level,
			text: ( node.textContent || '' ).trim(),
			warning,
		};
	} );

	// --- Landmarks --------------------------------------------------------
	const landmarkNodes = Array.from(
		searchRoot.querySelectorAll( LANDMARK_SELECTOR )
	).filter( ( node ) => ! isSkipped( node ) );

	const landmarks = [];
	let mainCount = 0;
	landmarkNodes.forEach( ( node ) => {
		const role = landmarkRole( node );
		if ( ! role ) {
			return;
		}
		if ( 'main' === role ) {
			mainCount += 1;
		}
		landmarks.push( { node, role, label: landmarkLabel( node ) } );
	} );

	return {
		headings,
		landmarks,
		issues: {
			noH1: 0 === h1Count,
			multipleH1: h1Count > 1,
			skips,
			noMain: 0 === mainCount,
			multipleMain: mainCount > 1,
		},
	};
}
