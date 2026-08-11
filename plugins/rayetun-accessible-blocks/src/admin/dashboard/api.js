/**
 * REST wrappers for the dashboard. Thin on purpose — the components stay
 * unaware of paths and shapes beyond what they render.
 */

import apiFetch from '@wordpress/api-fetch';

/**
 * The site-wide rollup: totals and scanned count (both uncapped), plus one
 * filtered, paged slice of the post list.
 *
 * @param {Object} params        Query.
 * @param {string} params.filter 'attention' or 'all'.
 * @param {number} params.offset List offset.
 * @param {number} params.limit  Page size.
 * @return {Promise<Object>} { posts, totals, scannedCount, filteredTotal, offset, limit }.
 */
export function fetchOverview( {
	filter = 'attention',
	offset = 0,
	limit = 25,
} = {} ) {
	return apiFetch( {
		path: `/ableblocks/v1/scan/overview?filter=${ filter }&offset=${ offset }&limit=${ limit }`,
	} );
}

/**
 * The scan trend history — one snapshot of site totals per completed scan.
 *
 * @return {Promise<Object>} { history }.
 */
export function fetchScanHistory() {
	return apiFetch( { path: '/ableblocks/v1/scan/history' } );
}

/**
 * Append a snapshot of the current totals (called when a scan run finishes).
 * The server computes the totals; this just triggers the record.
 *
 * @return {Promise<Object>} { history }.
 */
export function recordScanSnapshot() {
	return apiFetch( {
		path: '/ableblocks/v1/scan/history',
		method: 'POST',
	} );
}

/**
 * One post's stored issues.
 *
 * @param {number} postId The post.
 * @return {Promise<Object>} { title, editUrl, viewUrl, issues }.
 */
export function fetchIssues( postId ) {
	return apiFetch( {
		path: `/ableblocks/v1/scan/issues?post_id=${ postId }`,
	} );
}

/**
 * The site-helper settings, plus whether this is a block theme.
 *
 * @return {Promise<Object>} { settings, isBlockTheme }.
 */
export function fetchHelpers() {
	return apiFetch( { path: '/ableblocks/v1/helpers' } );
}

/**
 * Save the site-helper settings.
 *
 * @param {Object} settings The toggles.
 * @return {Promise<Object>} { settings }.
 */
export function saveHelpers( settings ) {
	return apiFetch( {
		path: '/ableblocks/v1/helpers',
		method: 'POST',
		data: { settings },
	} );
}

/**
 * The email-report settings, when the next one is due, and the last scan date.
 *
 * @return {Promise<Object>} { settings, nextRun, lastScanned, scannedCount }.
 */
export function fetchEmailReport() {
	return apiFetch( { path: '/ableblocks/v1/email-report' } );
}

/**
 * Save the email-report settings (this re-arms the schedule server-side).
 *
 * @param {Object} settings { enabled, frequency, recipient }.
 * @return {Promise<Object>} { settings, nextRun }.
 */
export function saveEmailReport( settings ) {
	return apiFetch( {
		path: '/ableblocks/v1/email-report',
		method: 'POST',
		data: { settings },
	} );
}

/**
 * A page of images whose alt text is missing or empty.
 *
 * @param {number} page    1-based page.
 * @param {number} perPage Page size.
 * @return {Promise<Object>} { items, total, pages, page, per_page }.
 */
export function fetchMissingAlt( page = 1, perPage = 20 ) {
	return apiFetch( {
		path: `/ableblocks/v1/alt-text?page=${ page }&per_page=${ perPage }`,
	} );
}

/**
 * Save alt text for many attachments at once (human-typed only).
 *
 * @param {Array<{id: number, alt: string}>} updates The edits.
 * @return {Promise<Object>} { saved, errors }.
 */
export function saveAltText( updates ) {
	return apiFetch( {
		path: '/ableblocks/v1/alt-text',
		method: 'POST',
		data: { updates },
	} );
}

/**
 * The toggleable (top-level) AbleBlocks blocks: title, description, whether
 * they're enabled, and how many published posts already use each.
 *
 * @return {Promise<Object>} { blocks }.
 */
export function fetchBlocks() {
	return apiFetch( { path: '/ableblocks/v1/blocks' } );
}

/**
 * Save the list of blocks to hide from the inserter (by name). The server
 * validates each name against the registered top-level blocks.
 *
 * @param {string[]} disabled Block names to disable.
 * @return {Promise<Object>} { disabled }.
 */
export function saveBlocks( disabled ) {
	return apiFetch( {
		path: '/ableblocks/v1/blocks',
		method: 'POST',
		data: { disabled },
	} );
}

/**
 * The saved statement inputs, and the current page's links if any.
 *
 * @return {Promise<Object>} { inputs, url, editUrl }.
 */
export function fetchStatement() {
	return apiFetch( { path: '/ableblocks/v1/statement' } );
}

/**
 * Generate or update the statement page.
 *
 * @param {Object} inputs The form inputs.
 * @return {Promise<Object>} { pageId, url, editUrl }.
 */
export function saveStatement( inputs ) {
	return apiFetch( {
		path: '/ableblocks/v1/statement',
		method: 'POST',
		data: { inputs },
	} );
}

/**
 * Dismiss or restore an issue, with a note.
 *
 * @param {number}  issueId The issue row.
 * @param {boolean} ignore  True to dismiss.
 * @param {string}  note    The reason.
 * @return {Promise<Object>} The result.
 */
export function setIgnore( issueId, ignore, note ) {
	return apiFetch( {
		path: '/ableblocks/v1/scan/ignore',
		method: 'POST',
		data: { issue_id: issueId, ignore, note },
	} );
}
