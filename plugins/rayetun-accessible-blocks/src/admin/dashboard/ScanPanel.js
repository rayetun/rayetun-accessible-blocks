/**
 * The scan control: start, watch honest progress, cancel.
 *
 * Progress is announced through an aria-live region, not just a bar — a scan is
 * a status message and screen-reader users need to hear it advance and finish
 * (WCAG 4.1.3). Cancel exists because a whole-site scan is long, and trapping
 * someone in it would be its own accessibility failure.
 */

import { __, sprintf } from '@wordpress/i18n';
import { useState, useRef } from '@wordpress/element';

import { runScan } from '../scan-runner';

/**
 * @param {Object}   props        Props.
 * @param {Function} props.onDone Called when a scan finishes (to refresh).
 * @return {Element} The panel.
 */
export default function ScanPanel( { onDone } ) {
	const [ state, setState ] = useState( 'idle' ); // idle | scanning | done
	const [ progress, setProgress ] = useState( {
		done: 0,
		total: 0,
		errored: 0,
	} );
	const [ live, setLive ] = useState( '' );
	const stopRef = useRef( false );

	const start = async () => {
		stopRef.current = false;
		setState( 'scanning' );
		setProgress( { done: 0, total: 0, errored: 0 } );
		setLive( __( 'Starting scan…', 'rayetun-accessible-blocks' ) );

		let errored = 0;
		const summary = await runScan( {
			shouldStop: () => stopRef.current,
			onProgress: ( { done, total, result } ) => {
				if ( result?.error ) {
					errored++;
				}
				setProgress( { done, total, errored } );
				// Announce every few items, not every one — enough to convey
				// motion without flooding the screen reader.
				if ( done === total || done % 5 === 0 ) {
					setLive(
						sprintf(
							/* translators: 1: scanned count, 2: total. */
							__(
								'Scanned %1$d of %2$d pages.',
								'rayetun-accessible-blocks'
							),
							done,
							total
						)
					);
				}
			},
		} );

		setState( 'done' );
		setLive(
			summary.stopped
				? sprintf(
						/* translators: %d: scanned count. */
						__(
							'Scan stopped after %d pages.',
							'rayetun-accessible-blocks'
						),
						summary.scanned
				  )
				: sprintf(
						/* translators: 1: scanned, 2: errored. */
						__(
							'Scan complete. %1$d pages scanned, %2$d could not be checked.',
							'rayetun-accessible-blocks'
						),
						summary.scanned,
						summary.errored
				  )
		);
		if ( onDone ) {
			onDone( summary );
		}
	};

	const stop = () => {
		stopRef.current = true;
		setLive( __( 'Stopping…', 'rayetun-accessible-blocks' ) );
	};

	const pct =
		progress.total > 0
			? Math.round( ( progress.done / progress.total ) * 100 )
			: 0;

	return (
		<div className="ableblocks-dash__card ableblocks-dash__scan">
			<div className="ableblocks-dash__scan-head">
				<div>
					<div className="ableblocks-dash__stat-label">
						{ __( 'Site scan', 'rayetun-accessible-blocks' ) }
					</div>
					<p
						className="ableblocks-dash__stat-sub"
						style={ { margin: '4px 0 0' } }
					>
						{ 'scanning' === state
							? __(
									'Loading each page and checking it with axe-core.',
									'rayetun-accessible-blocks'
							  )
							: __(
									'Check every published page against WCAG 2.2 AA.',
									'rayetun-accessible-blocks'
							  ) }
					</p>
				</div>

				{ 'scanning' === state ? (
					<button
						type="button"
						className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
						onClick={ stop }
					>
						{ __( 'Stop', 'rayetun-accessible-blocks' ) }
					</button>
				) : (
					<button
						type="button"
						className="ableblocks-dash__btn"
						onClick={ start }
					>
						{ 'done' === state
							? __( 'Scan again', 'rayetun-accessible-blocks' )
							: __( 'Scan site', 'rayetun-accessible-blocks' ) }
					</button>
				) }
			</div>

			{ ( 'scanning' === state || 'done' === state ) && (
				<>
					<div
						className="ableblocks-dash__progress"
						role="progressbar"
						aria-valuenow={ pct }
						aria-valuemin={ 0 }
						aria-valuemax={ 100 }
						aria-label={ __(
							'Scan progress',
							'rayetun-accessible-blocks'
						) }
					>
						<div
							className="ableblocks-dash__progress-bar"
							style={ { inlineSize: `${ pct }%` } }
						/>
					</div>
					<div className="ableblocks-dash__progress-label">
						{ progress.total > 0
							? sprintf(
									/* translators: 1: done, 2: total, 3: errored. */
									__(
										'%1$d of %2$d scanned · %3$d could not be checked',
										'rayetun-accessible-blocks'
									),
									progress.done,
									progress.total,
									progress.errored
							  )
							: __( 'Preparing…', 'rayetun-accessible-blocks' ) }
					</div>
				</>
			) }

			<div
				className="ableblocks-dash__sr"
				aria-live="polite"
				role="status"
			>
				{ live }
			</div>
		</div>
	);
}
