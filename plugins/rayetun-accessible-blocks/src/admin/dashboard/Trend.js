/**
 * Scan trend — errors and warnings over time.
 *
 * A line chart of the stored snapshots, so the dashboard shows a trajectory
 * ("errors 12 → 3"), not just today's count. It reads data we already record;
 * it makes no new claim.
 *
 * Being an accessibility tool, the chart isn't only a picture: it carries a
 * summarising label, a visible plain-language delta since the last scan, and a
 * visually-hidden data table with every point — so a screen-reader user gets the
 * actual numbers, not "line chart, image".
 */

import { __, sprintf, _n } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';

import { fetchScanHistory } from './api';

/**
 * Format an ISO timestamp as a short local date.
 *
 * @param {string} iso ISO 8601 timestamp.
 * @return {string} A short local date, or ''.
 */
function shortDate( iso ) {
	const d = new Date( iso );
	if ( Number.isNaN( d.getTime() ) ) {
		return '';
	}
	return d.toLocaleDateString( undefined, {
		month: 'short',
		day: 'numeric',
	} );
}

/**
 * A plain-language delta for one metric between the last two scans.
 *
 * @param {string} label Metric name (already translated).
 * @param {number} prev  Previous value.
 * @param {number} curr  Current value.
 * @return {string} e.g. "Errors 12 → 3 (down 9)".
 */
function deltaPhrase( label, prev, curr ) {
	const diff = curr - prev;
	let tail;
	if ( diff < 0 ) {
		tail = sprintf(
			/* translators: %d: how many fewer. */
			__( 'down %d', 'rayetun-accessible-blocks' ),
			Math.abs( diff )
		);
	} else if ( diff > 0 ) {
		tail = sprintf(
			/* translators: %d: how many more. */
			__( 'up %d', 'rayetun-accessible-blocks' ),
			diff
		);
	} else {
		tail = __( 'no change', 'rayetun-accessible-blocks' );
	}
	return `${ label } ${ prev } → ${ curr } (${ tail })`;
}

// Colours reference the dashboard's severity tokens so the chart adapts to
// light/dark along with everything else (dark uses lighter, still-visible reds
// and ambers).
const SERIES = [
	{
		key: 'error',
		color: 'var(--ab-error)',
		label: __( 'Errors', 'rayetun-accessible-blocks' ),
	},
	{
		key: 'warning',
		color: 'var(--ab-warning)',
		label: __( 'Warnings', 'rayetun-accessible-blocks' ),
	},
];

/**
 * @param {Object} props            Props.
 * @param {number} props.refreshKey Bump to re-fetch after a scan.
 * @return {Element} The trend card.
 */
export default function Trend( { refreshKey } ) {
	const [ history, setHistory ] = useState( null );

	useEffect( () => {
		fetchScanHistory()
			.then( ( data ) => setHistory( data.history || [] ) )
			.catch( () => setHistory( [] ) );
	}, [ refreshKey ] );

	if ( ! history ) {
		return null; // First load; keep the layout quiet.
	}

	// Need at least two points to draw a trend.
	if ( history.length < 2 ) {
		return (
			<div className="ableblocks-dash__card ableblocks-dash__trend">
				<div className="ableblocks-dash__table-head">
					<h2 className="ableblocks-dash__table-title">
						{ __( 'Trend', 'rayetun-accessible-blocks' ) }
					</h2>
				</div>
				<p className="ableblocks-dash__subtitle">
					{ __(
						'Run the site scan more than once and this charts your errors and warnings over time, so you can see them come down.',
						'rayetun-accessible-blocks'
					) }
				</p>
			</div>
		);
	}

	const last = history[ history.length - 1 ];
	const prev = history[ history.length - 2 ];

	// --- Geometry ---
	const w = 640;
	const h = 180;
	const padX = 16;
	const padY = 20;
	const plotW = w - padX * 2;
	const plotH = h - padY * 2;
	const max = Math.max(
		1,
		...history.map( ( s ) => Math.max( s.error || 0, s.warning || 0 ) )
	);
	const x = ( i ) =>
		padX +
		( history.length === 1 ? 0 : ( i / ( history.length - 1 ) ) * plotW );
	const y = ( v ) => padY + plotH - ( v / max ) * plotH;

	const linePoints = ( key ) =>
		history
			.map( ( s, i ) => `${ x( i ) },${ y( s[ key ] || 0 ) }` )
			.join( ' ' );

	const summaryLabel = sprintf(
		/* translators: 1: number of scans, 2: first errors, 3: latest errors, 4: first warnings, 5: latest warnings. */
		__(
			'Errors and warnings across %1$d scans. Errors went from %2$d to %3$d, warnings from %4$d to %5$d.',
			'rayetun-accessible-blocks'
		),
		history.length,
		history[ 0 ].error || 0,
		last.error || 0,
		history[ 0 ].warning || 0,
		last.warning || 0
	);

	return (
		<div className="ableblocks-dash__card ableblocks-dash__trend">
			<div className="ableblocks-dash__table-head">
				<h2 className="ableblocks-dash__table-title">
					{ __( 'Trend', 'rayetun-accessible-blocks' ) }
				</h2>
				<div className="ableblocks-dash__legend ableblocks-dash__trend-legend">
					{ SERIES.map( ( s ) => (
						<div
							className="ableblocks-dash__legend-row"
							key={ s.key }
						>
							<span
								className="ableblocks-dash__legend-dot"
								style={ { background: s.color } }
							/>
							<span>{ s.label }</span>
						</div>
					) ) }
				</div>
			</div>

			<p className="ableblocks-dash__trend-delta">
				<span className="ableblocks-dash__trend-since">
					{ __(
						'Since your last scan:',
						'rayetun-accessible-blocks'
					) }
				</span>{ ' ' }
				{ deltaPhrase(
					__( 'errors', 'rayetun-accessible-blocks' ),
					prev.error || 0,
					last.error || 0
				) }
				{ ' · ' }
				{ deltaPhrase(
					__( 'warnings', 'rayetun-accessible-blocks' ),
					prev.warning || 0,
					last.warning || 0
				) }
			</p>

			<div className="ableblocks-dash__trend-chart">
				<svg
					viewBox={ `0 0 ${ w } ${ h }` }
					width="100%"
					role="img"
					aria-label={ summaryLabel }
					preserveAspectRatio="none"
				>
					{ /* baseline */ }
					<line
						x1={ padX }
						y1={ padY + plotH }
						x2={ w - padX }
						y2={ padY + plotH }
						stroke="var(--ab-border)"
						strokeWidth="1"
					/>
					{ SERIES.map( ( s ) => (
						<g key={ s.key }>
							<polyline
								points={ linePoints( s.key ) }
								fill="none"
								stroke={ s.color }
								strokeWidth="2"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
							{ history.map( ( snap, i ) => (
								<circle
									key={ i }
									cx={ x( i ) }
									cy={ y( snap[ s.key ] || 0 ) }
									r="2.5"
									fill={ s.color }
								/>
							) ) }
						</g>
					) ) }
					{ /* max label */ }
					<text
						x={ padX }
						y={ padY - 6 }
						fontSize="11"
						fill="var(--ab-text-dim)"
					>
						{ sprintf(
							/* translators: %d: highest count on the chart. */
							__( 'max %d', 'rayetun-accessible-blocks' ),
							max
						) }
					</text>
				</svg>
				<div className="ableblocks-dash__trend-axis">
					<span>{ shortDate( history[ 0 ].t ) }</span>
					<span>{ shortDate( last.t ) }</span>
				</div>
			</div>

			{ /* The real numbers, for assistive tech. The clipping lives on this
			     wrapping div — a <table> ignores width:1px (table layout sizes to
			     its content) and would otherwise extend the page's scroll area. */ }
			<div className="ableblocks-dash__sr-only">
				<table>
					<caption>
						{ __( 'Scan history', 'rayetun-accessible-blocks' ) }
					</caption>
					<thead>
						<tr>
							<th scope="col">
								{ __( 'Date', 'rayetun-accessible-blocks' ) }
							</th>
							<th scope="col">
								{ __( 'Errors', 'rayetun-accessible-blocks' ) }
							</th>
							<th scope="col">
								{ __(
									'Warnings',
									'rayetun-accessible-blocks'
								) }
							</th>
							<th scope="col">
								{ __(
									'Pages scanned',
									'rayetun-accessible-blocks'
								) }
							</th>
						</tr>
					</thead>
					<tbody>
						{ history.map( ( snap, i ) => (
							<tr key={ i }>
								<td>{ shortDate( snap.t ) }</td>
								<td>{ snap.error || 0 }</td>
								<td>{ snap.warning || 0 }</td>
								<td>{ snap.scanned || 0 }</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>

			<p className="ableblocks-dash__trend-count">
				{ sprintf(
					/* translators: %d: number of recorded scans. */
					_n(
						'%d recorded scan.',
						'%d recorded scans.',
						history.length,
						'rayetun-accessible-blocks'
					),
					history.length
				) }
			</p>
		</div>
	);
}
