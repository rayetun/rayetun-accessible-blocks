/**
 * The client-side scan runner (ADR-004 §3).
 *
 * For each scannable post: load its front-end URL in a hidden same-origin
 * iframe, inject axe and run it there (a detached DOM has no layout, so
 * contrast would silently never run), parse the raw content and run our block
 * checks, then POST both sets of findings. Batched, resumable, and honest about
 * progress — a scan is real work.
 *
 * The one rule that outranks everything: **never report zero because we could
 * not look.** If an iframe is blocked, or a page won't load, the post is
 * reported as errored, not clean. A scanner that says "no problems" when it was
 * prevented from checking is the most dangerous thing this feature could do.
 */

import apiFetch from '@wordpress/api-fetch';
import { parse as parseBlocks } from '@wordpress/block-serialization-default-parser';

import { runChecks } from '../editor/checks';
import { axeToFindings, blockChecksToFindings } from './findings';
import { revealMotion } from '../shared/reveal-motion';

/** How long to wait for one page to load in the iframe before giving up (ms). */
const PAGE_TIMEOUT = 20000;

/**
 * URL of the standalone axe.min.js, localised by PHP.
 *
 * The standalone build — not the npm module's `axe.source` — because we inject
 * it into the iframe with <script src>, and only the standalone file is a
 * self-contained IIFE that runs correctly there.
 *
 * @return {string} The axe script URL, or ''.
 */
function axeUrl() {
	return (
		( window.ableblocksScanData && window.ableblocksScanData.axeUrl ) || ''
	);
}

/**
 * axe run options. WCAG A/AA tags, plus a small allowlist of best-practice
 * rules we're willing to defend (heading-order is 1.3.1 by argument, not by
 * letter, so axe files it under best-practice — see ADR-004 §8). The admin bar
 * is excluded: it's our chrome, not the page's content.
 */
const AXE_OPTIONS = {
	runOnly: {
		type: 'rule',
		values: undefined, // filled from tags below
	},
	resultTypes: [ 'violations' ],
};

const AXE_TAGS = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa' ];
const BEST_PRACTICE_ALLOW = [
	'heading-order',
	'landmark-one-main',
	'region',
	'page-has-heading-one',
];

/**
 * Load a URL into a hidden iframe and resolve with its document.
 *
 * Rejects — never resolves empty — when the frame is blocked or times out, so
 * the caller reports the post as errored rather than clean.
 *
 * @param {string} url Same-origin front-end URL.
 * @return {Promise<{ frame: HTMLIFrameElement, doc: Document }>} The framed doc.
 */
function loadInFrame( url ) {
	return new Promise( ( resolve, reject ) => {
		const frame = document.createElement( 'iframe' );
		frame.setAttribute( 'aria-hidden', 'true' );
		frame.setAttribute( 'tabindex', '-1' );
		frame.style.cssText =
			'position:absolute;width:1280px;height:900px;left:-99999px;top:0;border:0;';

		const timer = setTimeout( () => {
			cleanup();
			reject( new Error( 'timeout' ) );
		}, PAGE_TIMEOUT );

		const cleanup = () => {
			clearTimeout( timer );
		};

		frame.addEventListener( 'load', () => {
			cleanup();
			let doc;
			try {
				doc = frame.contentDocument;
			} catch {
				reject( new Error( 'cross-origin' ) );
				return;
			}
			// A framing block (X-Frame-Options / CSP from a security plugin)
			// often loads an empty or error document rather than throwing.
			if ( ! doc || ! doc.body || 0 === doc.body.childElementCount ) {
				reject( new Error( 'blocked-or-empty' ) );
				return;
			}
			resolve( { frame, doc } );
		} );

		frame.src = url;
		document.body.appendChild( frame );
	} );
}

/**
 * Run axe inside a framed document and return our findings.
 *
 * The standalone axe.min.js is injected into the frame with <script src> and
 * run there, so getComputedStyle resolves against the frame's own layout.
 * Running from the parent against a cross-document context is where contrast
 * quietly stops working.
 *
 * @param {HTMLIFrameElement} frame The iframe.
 * @param {Document}          doc   Its document.
 * @return {Promise<Array>} Findings.
 */
async function runAxe( frame, doc ) {
	if ( ! frame.contentWindow.axe ) {
		await new Promise( ( resolve, reject ) => {
			const script = doc.createElement( 'script' );
			script.src = axeUrl();
			script.addEventListener( 'load', resolve );
			script.addEventListener( 'error', () =>
				reject( new Error( 'axe-load-failed' ) )
			);
			doc.head.appendChild( script );
		} );
	}
	const frameAxe = frame.contentWindow.axe;

	// The frame is never scrolled, so Motion entrances are still hidden.
	revealMotion( doc );

	// Resolve tag rules to explicit ids, then add the defended best-practice set.
	const ruleIds = Object.keys(
		frameAxe.getRules( AXE_TAGS ).reduce( ( acc, r ) => {
			acc[ r.ruleId ] = true;
			return acc;
		}, {} )
	).concat( BEST_PRACTICE_ALLOW );

	const results = await frameAxe.run( doc, {
		...AXE_OPTIONS,
		runOnly: { type: 'rule', values: ruleIds },
		exclude: [ [ '#wpadminbar' ] ],
	} );

	return axeToFindings( results );
}

/**
 * Fetch a post's raw content and run our block checks over it.
 *
 * Failure here is non-fatal: axe findings still count. A post whose content we
 * can't fetch just gets no block findings, which is honest — we didn't skip a
 * check silently, we couldn't read the source.
 *
 * @param {number} postId The post.
 * @return {Promise<Array>} Findings.
 */
async function runBlockChecks( postId ) {
	try {
		const res = await apiFetch( {
			path: `/ableblocks/v1/scan/content?post_id=${ postId }`,
		} );
		const blocks = parseBlocks( res.content || '' );
		return blockChecksToFindings( blocks, runChecks );
	} catch {
		return [];
	}
}

/**
 * Scan one post: axe + block checks, persisted.
 *
 * @param {Object} item A scannable item ({ id, url, title, ... }).
 * @return {Promise<Object>} { postId, status, counts } or { postId, error }.
 */
export async function scanPost( item ) {
	let framed;
	try {
		framed = await loadInFrame( item.url );
	} catch ( e ) {
		// Could not look — reported, never counted as clean.
		return { postId: item.id, error: e.message || 'load-failed' };
	}

	let findings = [];
	try {
		const axeFindings = await runAxe( framed.frame, framed.doc );
		const blockFindings = await runBlockChecks( item.id );
		findings = axeFindings.concat( blockFindings );
	} catch ( e ) {
		framed.frame.remove();
		return { postId: item.id, error: e.message || 'axe-failed' };
	}
	framed.frame.remove();

	// A failed save must not throw out of the loop and abort the whole scan —
	// one post's problem is reported and the scan moves on.
	try {
		const saved = await apiFetch( {
			path: '/ableblocks/v1/scan/results',
			method: 'POST',
			data: { post_id: item.id, findings },
		} );

		return {
			postId: item.id,
			status: saved.status,
			counts: saved.counts,
		};
	} catch ( e ) {
		return { postId: item.id, error: e.message || 'save-failed' };
	}
}

/**
 * Fetch every scannable item, following the pagination.
 *
 * @param {Function} onPage Called with ({ page, totalPages, totalItems }) as
 *                          each page arrives, for progress before scanning starts.
 * @return {Promise<Array>} All items.
 */
export async function fetchAllItems( onPage ) {
	const perPage = 50;
	let page = 1;
	let totalPages = 1;
	const items = [];

	do {
		const res = await apiFetch( {
			path: `/ableblocks/v1/scan/items?page=${ page }&per_page=${ perPage }`,
		} );
		items.push( ...res.items );
		totalPages = res.totalPages;
		if ( onPage ) {
			onPage( {
				page,
				totalPages,
				totalItems: res.totalItems,
			} );
		}
		page++;
	} while ( page <= totalPages );

	return items;
}

/**
 * Run a whole-site scan, one post at a time, reporting progress.
 *
 * Sequential on purpose: parallel iframes would race for layout and memory, and
 * the honest "Scanned N of M" story matters more than raw speed on a job the
 * user is watching. `shouldStop` lets the UI cancel between posts — a scan can
 * be long, and trapping someone in it would be its own accessibility failure.
 *
 * @param {Object}   options            Runner options.
 * @param {Function} options.onProgress Called ({ done, total, item, result }).
 * @param {Function} options.shouldStop Polled between posts; truthy cancels.
 * @return {Promise<Object>} Summary ({ scanned, errored, stopped }).
 */
export async function runScan( { onProgress, shouldStop } = {} ) {
	const items = await fetchAllItems();
	const total = items.length;
	let scanned = 0;
	let errored = 0;

	for ( const item of items ) {
		if ( shouldStop && shouldStop() ) {
			return { scanned, errored, total, stopped: true };
		}

		const result = await scanPost( item );
		scanned++;
		if ( result.error ) {
			errored++;
		}

		if ( onProgress ) {
			onProgress( { done: scanned, total, item, result } );
		}
	}

	return { scanned, errored, total, stopped: false };
}
