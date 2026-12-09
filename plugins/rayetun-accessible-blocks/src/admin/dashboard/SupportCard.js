/**
 * The support card — a review / donate / support ask.
 *
 * A *support* ask, never a paywall: nothing in AbleBlocks is gated behind it
 * (tenet 2, "everything is free"). The donate button only appears when the
 * author has set a donate URL, so it's never a dead link. Shown at the foot of
 * the dashboard, the way the owner's other plugins do it.
 */

import { __ } from '@wordpress/i18n';

/**
 * @return {Element} The support card.
 */
export default function SupportCard() {
	const data = window.ableblocksScanData || {};

	return (
		<div className="ableblocks-dash__support">
			<span className="ableblocks-dash__support-heart" aria-hidden="true">
				<svg width="26" height="26" viewBox="0 0 24 24" fill="none">
					<path
						d="M12 20.5S3.5 14.8 3.5 9.2a4.7 4.7 0 0 1 8.5-2.8 4.7 4.7 0 0 1 8.5 2.8c0 5.6-8.5 11.3-8.5 11.3Z"
						fill="currentColor"
					/>
				</svg>
			</span>
			<div className="ableblocks-dash__support-body">
				<div className="ableblocks-dash__support-title">
					{ __(
						'Enjoying RayEtun Accessibility Toolkit?',
						'rayetun-accessible-blocks'
					) }
				</div>
				<p className="ableblocks-dash__support-text">
					{ __(
						'RayEtun Accessibility Toolkit is free, in full, and always will be — built to give something back to the community. A quick review, or a small donation toward its upkeep, means a lot. Thank you.',
						'rayetun-accessible-blocks'
					) }
				</p>
			</div>
			<div className="ableblocks-dash__support-actions">
				{ data.reviewUrl && (
					<a
						className="ableblocks-dash__support-btn is-review"
						href={ data.reviewUrl }
						target="_blank"
						rel="noreferrer"
					>
						<span aria-hidden="true">★</span>{ ' ' }
						{ __( 'Leave a review', 'rayetun-accessible-blocks' ) }
					</a>
				) }
				{ data.donateUrl && (
					<a
						className="ableblocks-dash__support-btn is-donate"
						href={ data.donateUrl }
						target="_blank"
						rel="noreferrer"
					>
						<span aria-hidden="true">♥</span>{ ' ' }
						{ __( 'Donate', 'rayetun-accessible-blocks' ) }
					</a>
				) }
				{ data.supportUrl && (
					<a
						className="ableblocks-dash__support-btn is-support"
						href={ data.supportUrl }
						target="_blank"
						rel="noreferrer"
					>
						{ __( 'Get support', 'rayetun-accessible-blocks' ) }
					</a>
				) }
			</div>
		</div>
	);
}
