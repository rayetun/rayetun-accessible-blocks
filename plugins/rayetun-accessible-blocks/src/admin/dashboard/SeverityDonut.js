/**
 * A donut of the issue mix by severity.
 *
 * Deliberately a DISTRIBUTION, not a score. The SaaS shells this dashboard
 * echoes put a graded "91 / A+" in the ring; we refuse that (ADR-004 §7) — a
 * grade implies conformance we can't certify. This shows how many findings of
 * each kind exist, which is true, and it's paired with a plain-language caveat.
 */

import { __ } from '@wordpress/i18n';

const SEGMENTS = [
	{
		key: 'error',
		color: '#9a1b20',
		label: __( 'Errors', 'rayetun-accessible-blocks' ),
	},
	{
		key: 'warning',
		color: '#8a6100',
		label: __( 'Warnings', 'rayetun-accessible-blocks' ),
	},
	{
		key: 'notice',
		color: '#4a5568',
		label: __( 'Notices', 'rayetun-accessible-blocks' ),
	},
	{
		key: 'ignored',
		color: '#c3bdd4',
		label: __( 'Dismissed', 'rayetun-accessible-blocks' ),
	},
];

/**
 * @param {Object} props        Props.
 * @param {Object} props.totals { error, warning, notice, ignored }.
 * @return {Element} The donut with a legend.
 */
export default function SeverityDonut( { totals } ) {
	const values = SEGMENTS.map( ( s ) => ( {
		...s,
		n: Math.max( 0, Number( totals?.[ s.key ] || 0 ) ),
	} ) );
	const total = values.reduce( ( sum, s ) => sum + s.n, 0 );

	const size = 132;
	const stroke = 18;
	const radius = ( size - stroke ) / 2;
	const circ = 2 * Math.PI * radius;

	let offset = 0;
	const arcs = values
		.filter( ( s ) => s.n > 0 )
		.map( ( s ) => {
			const frac = s.n / total;
			const arc = {
				...s,
				dash: frac * circ,
				gap: circ - frac * circ,
				offset: -offset * circ,
			};
			offset += frac;
			return arc;
		} );

	return (
		<div className="ableblocks-dash__donut-wrap">
			<svg
				className="ableblocks-dash__donut"
				width={ size }
				height={ size }
				viewBox={ `0 0 ${ size } ${ size }` }
				role="img"
				aria-label={
					total === 0
						? __(
								'No issues found yet.',
								'rayetun-accessible-blocks'
						  )
						: __(
								'Issue breakdown by severity.',
								'rayetun-accessible-blocks'
						  )
				}
			>
				<circle
					cx={ size / 2 }
					cy={ size / 2 }
					r={ radius }
					fill="none"
					stroke="#ece9f3"
					strokeWidth={ stroke }
				/>
				{ arcs.map( ( a ) => (
					<circle
						key={ a.key }
						cx={ size / 2 }
						cy={ size / 2 }
						r={ radius }
						fill="none"
						stroke={ a.color }
						strokeWidth={ stroke }
						strokeDasharray={ `${ a.dash } ${ a.gap }` }
						strokeDashoffset={ a.offset }
						transform={ `rotate(-90 ${ size / 2 } ${ size / 2 })` }
					/>
				) ) }
				<text
					x="50%"
					y="47%"
					textAnchor="middle"
					fontSize="26"
					fontWeight="700"
					className="ableblocks-dash__donut-total"
				>
					{ total }
				</text>
				<text
					x="50%"
					y="63%"
					textAnchor="middle"
					fontSize="11"
					className="ableblocks-dash__donut-label"
				>
					{ total === 1
						? __( 'finding', 'rayetun-accessible-blocks' )
						: __( 'findings', 'rayetun-accessible-blocks' ) }
				</text>
			</svg>

			<div className="ableblocks-dash__legend">
				{ values.map( ( s ) => (
					<div className="ableblocks-dash__legend-row" key={ s.key }>
						<span
							className="ableblocks-dash__legend-dot"
							style={ { background: s.color } }
						/>
						<span>{ s.label }</span>
						<span className="ableblocks-dash__legend-n">
							{ s.n }
						</span>
					</div>
				) ) }
			</div>
		</div>
	);
}
