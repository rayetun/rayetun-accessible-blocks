/**
 * REST wrappers for the dashboard. Thin on purpose — the components stay
 * unaware of paths and shapes beyond what they render.
 */

import apiFetch from '@wordpress/api-fetch';

/**
 * The site-wide rollup: scanned posts, their counts, and totals.
 *
 * @return {Promise<Object>} { posts, totals, scannedCount }.
 */
export function fetchOverview() {
	return apiFetch( { path: '/ableblocks/v1/scan/overview' } );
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
