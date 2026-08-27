/**
 * Severity chips. State encoded in form as well as number — a chip's shape and
 * word carry the meaning, so severity never rests on colour alone (WCAG 1.4.1).
 */

import { __, sprintf, _n } from '@wordpress/i18n';

/**
 * A row of count chips for a post's issue mix.
 *
 * @param {Object} props        Props.
 * @param {Object} props.counts { error, warning, notice, ignored }.
 * @return {Element} The chips (or a "no issues" pass chip).
 */
export default function Chips( { counts } ) {
	const c = counts || {};
	const error = Number( c.error || 0 );
	const warning = Number( c.warning || 0 );
	const notice = Number( c.notice || 0 );
	const ignored = Number( c.ignored || 0 );
	const live = error + warning + notice;

	if ( live === 0 ) {
		return (
			<span className="ableblocks-dash__chips">
				<span className="ableblocks-dash__chip ableblocks-dash__chip--pass">
					{ __( 'No issues found', 'rayetun-accessible-blocks' ) }
				</span>
				{ ignored > 0 && (
					<span className="ableblocks-dash__chip ableblocks-dash__chip--ignored">
						{ sprintf(
							/* translators: %d: dismissed count. */
							_n(
								'%d dismissed',
								'%d dismissed',
								ignored,
								'rayetun-accessible-blocks'
							),
							ignored
						) }
					</span>
				) }
			</span>
		);
	}

	return (
		<span className="ableblocks-dash__chips">
			{ error > 0 && (
				<span className="ableblocks-dash__chip ableblocks-dash__chip--error">
					{ sprintf(
						/* translators: %d: error count. */
						_n(
							'%d error',
							'%d errors',
							error,
							'rayetun-accessible-blocks'
						),
						error
					) }
				</span>
			) }
			{ warning > 0 && (
				<span className="ableblocks-dash__chip ableblocks-dash__chip--warning">
					{ sprintf(
						/* translators: %d: warning count. */
						_n(
							'%d warning',
							'%d warnings',
							warning,
							'rayetun-accessible-blocks'
						),
						warning
					) }
				</span>
			) }
			{ notice > 0 && (
				<span className="ableblocks-dash__chip ableblocks-dash__chip--notice">
					{ sprintf(
						/* translators: %d: notice count. */
						_n(
							'%d notice',
							'%d notices',
							notice,
							'rayetun-accessible-blocks'
						),
						notice
					) }
				</span>
			) }
			{ ignored > 0 && (
				<span className="ableblocks-dash__chip ableblocks-dash__chip--ignored">
					{ sprintf(
						/* translators: %d: dismissed count. */
						_n(
							'%d dismissed',
							'%d dismissed',
							ignored,
							'rayetun-accessible-blocks'
						),
						ignored
					) }
				</span>
			) }
		</span>
	);
}
