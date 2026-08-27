/**
 * Accessibility report export.
 *
 * Two artifacts a team can hand around: a printable HTML report (View → Save as
 * PDF) and a CSV of the findings. Both are whole documents served through
 * admin-post, so these are plain nonced links (opened in a new tab / downloaded)
 * rather than REST calls.
 *
 * The copy here — like the report itself — is careful never to imply the export
 * is a certificate. It's a coverage report to prioritise work and to accompany
 * manual testing.
 */

import { __ } from '@wordpress/i18n';

/**
 * Links handed over by PHP (nonce-protected admin-post URLs).
 *
 * @return {{reportUrl: string, csvUrl: string}} The export URLs.
 */
function exportUrls() {
	const data = window.ableblocksScanData || {};
	return {
		reportUrl: data.reportUrl || '',
		csvUrl: data.csvUrl || '',
	};
}

/**
 * @return {Element} The reports view.
 */
export default function Reports() {
	const { reportUrl, csvUrl } = exportUrls();

	return (
		<div>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __( 'Report', 'rayetun-accessible-blocks' ) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ __(
							'Export your latest scan results to share with a team or attach to a review.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__card">
				<h2 className="ableblocks-dash__table-title">
					{ __(
						'Accessibility coverage report',
						'rayetun-accessible-blocks'
					) }
				</h2>
				<p className="ableblocks-dash__subtitle">
					{ __(
						'A printable report of what the scan found — an overview, the findings grouped by WCAG criterion, and a per-page breakdown. Open it and use your browser’s “Save as PDF”.',
						'rayetun-accessible-blocks'
					) }
				</p>
				<div className="ableblocks-dash__report-actions">
					<a
						className="ableblocks-dash__btn"
						href={ reportUrl }
						target="_blank"
						rel="noreferrer"
					>
						{ __(
							'View / print report',
							'rayetun-accessible-blocks'
						) }
					</a>
					<a
						className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
						href={ csvUrl }
					>
						{ __(
							'Download findings (CSV)',
							'rayetun-accessible-blocks'
						) }
					</a>
				</div>
			</div>

			<div className="ableblocks-dash__caveat">
				<span aria-hidden="true">ⓘ</span>
				<span>
					<strong>
						{ __(
							'A coverage report, not a certificate.',
							'rayetun-accessible-blocks'
						) }
					</strong>{ ' ' }
					{ __(
						'It reflects automated checks against WCAG 2.2 AA, which catch only part of what matters — and the report says so, up front. Use it to prioritise fixes and alongside manual testing, never as proof of conformance.',
						'rayetun-accessible-blocks'
					) }
				</span>
			</div>
		</div>
	);
}
