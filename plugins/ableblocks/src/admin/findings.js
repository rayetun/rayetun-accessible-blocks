/**
 * Normalising two very different engines into one finding shape.
 *
 * axe-core reads rendered HTML; our block checks read block attributes. The
 * dashboard and the storage layer only ever see the common shape produced here,
 * so everything downstream is source-agnostic:
 *
 *   { source, rule_id, severity, wcag, message, element }
 *
 * `element` is what the storage layer fingerprints (ADR-004 §5), so it must be
 * stable for the *same problem* and different for a *different* one. For axe
 * that's the node's HTML; for a block check it's the block name plus the
 * attributes the check actually looked at.
 *
 * Pure and DOM-free on purpose — unit tested without a browser.
 */

import { CHECKS } from '../editor/checks';

/**
 * axe impact → our severity.
 *
 * axe's four impacts collapse to our three levels. 'critical' and 'serious' are
 * both errors — the distinction axe draws there is about *how* wrong, not
 * whether it must be fixed. 'moderate' is a warning; 'minor' a notice.
 */
const IMPACT_TO_SEVERITY = {
	critical: 'error',
	serious: 'error',
	moderate: 'warning',
	minor: 'notice',
};

/**
 * Per-rule severity floor for structural best-practice rules.
 *
 * These fire on almost every WordPress page — most themes leave *something*
 * outside a landmark, and many lack an <h1> or a single <main>. At axe's
 * 'moderate' impact they'd each be a warning, so a 30-page site shows 30
 * identical "1 warning" rows and the one page that actually matters drowns.
 * They're legitimate, so we keep reporting them — but as notices, so they
 * inform without dominating the warning count or the "needs attention" view.
 * heading-order is deliberately NOT here: an out-of-order heading is a real
 * per-page content problem, not a site-wide structural one.
 */
const RULE_SEVERITY_OVERRIDE = {
	region: 'notice',
	'landmark-one-main': 'notice',
	'page-has-heading-one': 'notice',
};

/**
 * Pull a WCAG success-criterion number out of an axe rule's tags.
 *
 * axe tags a rule `wcag111`, `wcag143`, `wcag412`… We turn `wcag143` into
 * "1.4.3" so a finding can cite its criterion. Rules with no wcagNNN tag
 * (best-practice) return '' — they're still real, they just don't map to a
 * numbered criterion, and the UI shows "best practice" instead.
 *
 * @param {string[]} tags axe rule tags.
 * @return {string} Dotted criterion, or ''.
 */
export function wcagFromTags( tags = [] ) {
	for ( const tag of tags ) {
		const match = /^wcag(\d)(\d)(\d+)$/.exec( tag );
		if ( match ) {
			return `${ match[ 1 ] }.${ match[ 2 ] }.${ match[ 3 ] }`;
		}
	}
	return '';
}

/**
 * The colours axe measured for a colour-contrast violation, or null.
 *
 * axe records them on the node's failing check data
 * (`{ fgColor, bgColor, contrastRatio, expectedContrastRatio }`), which lets us
 * suggest a passing colour later. Only meaningful for `color-contrast`.
 *
 * @param {string} ruleId The rule id.
 * @param {Object} node   The axe node.
 * @return {?Object} { fg, bg, ratio, required } or null.
 */
function contrastData( ruleId, node ) {
	if ( 'color-contrast' !== ruleId ) {
		return null;
	}
	const checks = [
		...( node.any || [] ),
		...( node.all || [] ),
		...( node.none || [] ),
	];
	const hit = checks.find( ( c ) => c && c.data && c.data.fgColor );
	if ( ! hit ) {
		return null;
	}
	return {
		fg: hit.data.fgColor,
		bg: hit.data.bgColor,
		ratio: hit.data.contrastRatio,
		required: hit.data.expectedContrastRatio,
	};
}

/**
 * Map one axe results object to our findings.
 *
 * axe groups by rule, then lists the offending nodes; we flatten to one finding
 * per node, because that is the unit a person fixes and dismisses. The node's
 * own HTML is the `element`, so two separate low-contrast paragraphs are two
 * findings, and re-scanning the same one is idempotent.
 *
 * @param {Object} results An axe.run() result ({ violations: [...] }).
 * @return {Array<Object>} Findings.
 */
export function axeToFindings( results ) {
	const findings = [];
	const violations = results?.violations || [];

	for ( const rule of violations ) {
		const severity =
			RULE_SEVERITY_OVERRIDE[ rule.id ] ||
			IMPACT_TO_SEVERITY[ rule.impact ] ||
			'warning';
		const wcag = wcagFromTags( rule.tags );

		for ( const node of rule.nodes || [] ) {
			findings.push( {
				source: 'axe',
				rule_id: rule.id,
				severity,
				wcag,
				message: rule.help || rule.description || rule.id,
				// The rendered node, exactly as axe saw it — the fingerprint input.
				element: node.html || ( node.target || [] ).join( ' ' ),
				// The node's CSS selector, so the in-editor checker can re-query
				// the element and map it back to its block. Unused by the site
				// scan, which stores `element` only.
				target: ( node.target || [] )[ 0 ] || '',
				// For colour-contrast, the colours axe measured, so a fix can be
				// suggested. Undefined for every other rule.
				contrast: contrastData( rule.id, node ),
			} );
		}
	}

	return findings;
}

/**
 * The block name → check-title lookup, so a finding can name the rule.
 *
 * @param {string} id Check id.
 * @return {Object|undefined} The check definition.
 */
function checkById( id ) {
	return CHECKS.find( ( c ) => c.id === id );
}

/**
 * Run our block checks over a parsed-content tree and map hits to findings.
 *
 * `blocks` comes from @wordpress/block-serialization-default-parser, which needs
 * no block registration — it yields { blockName, attrs, innerBlocks }. We walk
 * it, run the same runChecks the editor panel uses (no second implementation),
 * and turn each triggered check into a finding.
 *
 * The `element` here is the block name plus a stable JSON of its attributes, so
 * the fingerprint changes when the author changes the block — same contract as
 * an axe node changing.
 *
 * @param {Array}    blocks    Parsed block tree.
 * @param {Function} runChecks The checks runner (injected for testability).
 * @return {Array<Object>} Findings.
 */
export function blockChecksToFindings( blocks, runChecks ) {
	const findings = [];

	const walk = ( list ) => {
		for ( const block of list || [] ) {
			if ( block.blockName ) {
				const attributes = block.attrs || {};
				const inner = block.innerBlocks || [];
				const hits = runChecks( block.blockName, {
					attributes,
					innerBlockCount: inner.length,
				} );

				for ( const hit of hits ) {
					const def = checkById( hit.id );
					findings.push( {
						source: 'ableblocks',
						rule_id: hit.id,
						severity: def?.level === 'error' ? 'error' : 'warning',
						wcag: '',
						message: hit.title || def?.title || hit.id,
						// block name + the attributes the check reads = stable id.
						element: `${ block.blockName }|${ stableStringify(
							attributes
						) }`,
					} );
				}
			}
			walk( block.innerBlocks );
		}
	};

	walk( blocks );
	return findings;
}

/**
 * JSON.stringify with sorted keys, so attribute order never changes the hash.
 *
 * @param {*} value Any JSON-able value.
 * @return {string} Deterministic JSON.
 */
export function stableStringify( value ) {
	if ( Array.isArray( value ) ) {
		return `[${ value.map( stableStringify ).join( ',' ) }]`;
	}
	if ( value && 'object' === typeof value ) {
		return `{${ Object.keys( value )
			.sort()
			.map(
				( k ) =>
					`${ JSON.stringify( k ) }:${ stableStringify(
						value[ k ]
					) }`
			)
			.join( ',' ) }}`;
	}
	return JSON.stringify( value );
}
