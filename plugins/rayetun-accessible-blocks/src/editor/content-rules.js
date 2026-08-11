/**
 * In-editor content checks, over the block tree.
 *
 * Not axe. axe is built to read a rendered page, and the block editor's live
 * canvas is a hostile target for it: the editor injects role/aria/contenteditable
 * onto every editable element (so the only violations that fire are the editor's
 * own), contrast comes back "incomplete" because of how the canvas renders, and
 * heading-order doesn't fire at all. Proven by trying it. So the site scan keeps
 * axe against the real front end, and the editor checks the one clean,
 * deterministic thing available while writing: the block tree.
 *
 * These catch the most common authoring mistakes — a missing alt text, a skipped
 * heading level, an empty or vague link — at the moment they're made, each tied
 * to the block that owns it so the panel can jump straight there. Contrast and
 * everything else that needs a rendered page stay with the site scan.
 *
 * Pure functions of the block list; unit tested without an editor.
 */

import { __, sprintf } from '@wordpress/i18n';

/** Link text so generic it tells a screen-reader user nothing on its own. */
const VAGUE_LINK_TEXT = [
	'click here',
	'click',
	'here',
	'read more',
	'more',
	'learn more',
	'link',
	'this',
	'this page',
	'details',
];

/**
 * Flatten the block tree into document order, remembering each block's ancestry
 * isn't needed — only its own node and clientId.
 *
 * @param {Array} blocks Block list from getBlocks().
 * @return {Array} Flat list, document order.
 */
export function flatten( blocks ) {
	const out = [];
	const walk = ( list ) => {
		for ( const block of list || [] ) {
			out.push( block );
			walk( block.innerBlocks );
		}
	};
	walk( blocks );
	return out;
}

/**
 * The visible text of an HTML string (RichText content), collapsed.
 *
 * @param {string} html RichText HTML.
 * @return {string} Plain text.
 */
function textOf( html ) {
	if ( ! html ) {
		return '';
	}
	if ( typeof document === 'undefined' ) {
		// Node/test fallback: strip tags crudely.
		return String( html )
			.replace( /<[^>]*>/g, '' )
			.replace( /\s+/g, ' ' )
			.trim();
	}
	const el = document.createElement( 'div' );
	el.innerHTML = html;
	return ( el.textContent || '' ).replace( /\s+/g, ' ' ).trim();
}

/**
 * Anchor elements parsed out of a RichText HTML string.
 *
 * @param {string} html RichText HTML.
 * @return {Array<{ text: string, href: string }>} Links.
 */
function linksIn( html ) {
	if ( ! html || html.indexOf( '<a' ) === -1 ) {
		return [];
	}
	if ( typeof document === 'undefined' ) {
		return [];
	}
	const el = document.createElement( 'div' );
	el.innerHTML = html;
	return Array.from( el.querySelectorAll( 'a' ) ).map( ( a ) => ( {
		text: ( a.textContent || '' ).replace( /\s+/g, ' ' ).trim(),
		href: a.getAttribute( 'href' ) || '',
	} ) );
}

/**
 * Heading level for a heading-bearing block, or null.
 *
 * @param {Object} block A block.
 * @return {number|null} 1–6, or null when the block isn't a heading.
 */
function headingLevel( block ) {
	if ( 'core/heading' === block.name ) {
		return Number( block.attributes?.level ) || 2;
	}
	if (
		'core/post-title' === block.name ||
		'core/site-title' === block.name
	) {
		return Number( block.attributes?.level ) || 1;
	}
	return null;
}

/**
 * Run every content rule over a block tree.
 *
 * @param {Array} blocks Block list from getBlocks().
 * @return {Array<Object>} Findings: { id, clientId, ruleId, severity, wcag, message }.
 */
export function runContentRules( blocks ) {
	const flat = flatten( blocks );
	const findings = [];
	const push = ( f ) =>
		findings.push( { ...f, id: `${ f.ruleId }-${ findings.length }` } );

	// Heading order: track the level of the previous heading and flag a jump of
	// more than one. Also flag a heading with no text.
	let prevLevel = 0;
	for ( const block of flat ) {
		const level = headingLevel( block );
		if ( null === level ) {
			continue;
		}
		const text = textOf( block.attributes?.content );

		if ( '' === text ) {
			push( {
				clientId: block.clientId,
				ruleId: 'empty-heading',
				severity: 'error',
				wcag: '1.3.1',
				message: __(
					'This heading is empty. A heading with no text is announced as an empty heading by screen readers — add text, or use a paragraph.',
					'rayetun-accessible-blocks'
				),
			} );
		}

		if ( prevLevel > 0 && level > prevLevel + 1 ) {
			push( {
				clientId: block.clientId,
				ruleId: 'heading-order',
				severity: 'warning',
				wcag: '1.3.1',
				message: __(
					'This heading skips a level, which breaks the document outline for screen-reader users. Step heading levels down one at a time.',
					'rayetun-accessible-blocks'
				),
			} );
		}
		prevLevel = level;
	}

	// Per-block content checks.
	for ( const block of flat ) {
		// Images without alt text (core image, and the image inside cover /
		// media-text). Empty alt is *sometimes* correct — a decorative image —
		// so this is a warning that asks the author to confirm, not an error.
		if ( 'core/image' === block.name || 'core/media-text' === block.name ) {
			const alt = block.attributes?.alt;
			const hasImage =
				'core/image' === block.name
					? !! block.attributes?.id || !! block.attributes?.url
					: !! block.attributes?.mediaId ||
					  !! block.attributes?.mediaUrl;
			if ( hasImage && ( ! alt || '' === String( alt ).trim() ) ) {
				push( {
					clientId: block.clientId,
					ruleId: 'image-alt',
					severity: 'warning',
					wcag: '1.1.1',
					message: __(
						'This image has no alternative text. Add alt text describing it — or, if it’s purely decorative, mark it so on purpose.',
						'rayetun-accessible-blocks'
					),
				} );
			}
		}

		// Buttons with no text.
		if ( 'core/button' === block.name ) {
			if ( '' === textOf( block.attributes?.text ) ) {
				push( {
					clientId: block.clientId,
					ruleId: 'button-name',
					severity: 'error',
					wcag: '2.4.4',
					message: __(
						'This button has no text, so it has nothing to announce. Add a label describing what it does.',
						'rayetun-accessible-blocks'
					),
				} );
			} else if (
				VAGUE_LINK_TEXT.includes(
					textOf( block.attributes?.text ).toLowerCase()
				)
			) {
				push( {
					clientId: block.clientId,
					ruleId: 'link-name',
					severity: 'warning',
					wcag: '2.4.4',
					message: __(
						'This button’s text is vague out of context. Say where it goes or what it does, not just “read more”.',
						'rayetun-accessible-blocks'
					),
				} );
			}
		}

		// Links inside rich text: empty, or vague ("click here").
		const richText = block.attributes?.content;
		for ( const link of linksIn( richText ) ) {
			if ( '' === link.text ) {
				push( {
					clientId: block.clientId,
					ruleId: 'link-name',
					severity: 'error',
					wcag: '2.4.4',
					message: __(
						'A link here has no text, so screen readers announce only its address. Give it descriptive link text.',
						'rayetun-accessible-blocks'
					),
				} );
			} else if ( VAGUE_LINK_TEXT.includes( link.text.toLowerCase() ) ) {
				push( {
					clientId: block.clientId,
					ruleId: 'link-name',
					severity: 'warning',
					wcag: '2.4.4',
					message: sprintf(
						/* translators: %s: the link's current text, e.g. "click here". */
						__(
							'A link here reads as “%s”, which tells a screen-reader user nothing out of context. Use link text that describes the destination.',
							'rayetun-accessible-blocks'
						),
						link.text
					),
				} );
			}
		}
	}

	return findings;
}
