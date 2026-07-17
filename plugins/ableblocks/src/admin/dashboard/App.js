/**
 * The accessibility dashboard shell.
 *
 * A tool, so the summary comes first: stat cards, the severity donut, and the
 * scan control sit above the worst-first list of pages. Opening a page swaps to
 * its findings. One honest caveat is always in view — coverage is not
 * conformance.
 */

import { __, sprintf } from '@wordpress/i18n';
import { useState, useEffect, useCallback } from '@wordpress/element';

import { fetchOverview } from './api';
import SeverityDonut from './SeverityDonut';
import ScanPanel from './ScanPanel';
import PostsTable from './PostsTable';
import PostDetail from './PostDetail';

/**
 * @return {Element} The dashboard.
 */
export default function App() {
	const [ overview, setOverview ] = useState( null );
	const [ openPost, setOpenPost ] = useState( null );

	const load = useCallback( () => {
		fetchOverview().then( setOverview );
	}, [] );

	useEffect( load, [ load ] );

	const totals = overview?.totals || {
		error: 0,
		warning: 0,
		notice: 0,
		ignored: 0,
	};
	const posts = overview?.posts || [];
	const withIssues = posts.filter( ( p ) => 'issues' === p.status ).length;

	return (
		<div className="ableblocks-dash">
			<nav
				className="ableblocks-dash__rail"
				aria-label={ __( 'Accessibility', 'ableblocks' ) }
			>
				<div className="ableblocks-dash__brand">
					<span
						className="ableblocks-dash__brand-mark"
						aria-hidden="true"
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
						>
							<circle cx="12" cy="4" r="2" fill="#fff" />
							<path
								d="M4 8h16M12 8v6m0 0l-3 6m3-6l3 6"
								stroke="#fff"
								strokeWidth="2"
								strokeLinecap="round"
							/>
						</svg>
					</span>
					AbleBlocks
				</div>
				<div className="ableblocks-dash__nav">
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							openPost ? '' : ' is-active'
						}` }
						onClick={ () => setOpenPost( null ) }
					>
						{ __( 'Overview', 'ableblocks' ) }
					</button>
				</div>
				<div className="ableblocks-dash__rail-foot">
					{ __( 'WCAG 2.2 AA · axe-core', 'ableblocks' ) }
				</div>
			</nav>

			<main className="ableblocks-dash__main">
				{ openPost ? (
					<PostDetail
						post={ openPost }
						onBack={ () => {
							setOpenPost( null );
							load();
						} }
						onChange={ load }
					/>
				) : (
					<>
						<div className="ableblocks-dash__head">
							<div>
								<h1 className="ableblocks-dash__title">
									{ __( 'Accessibility', 'ableblocks' ) }
								</h1>
								<p className="ableblocks-dash__subtitle">
									{ __(
										'Automated WCAG 2.2 AA findings across your pages, from axe-core and the AbleBlocks block checks.',
										'ableblocks'
									) }
								</p>
							</div>
						</div>

						<div className="ableblocks-dash__grid">
							<div className="ableblocks-dash__card ableblocks-dash__stat">
								<span className="ableblocks-dash__stat-label">
									{ __( 'Pages scanned', 'ableblocks' ) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ overview?.scannedCount ?? '—' }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat ableblocks-dash__stat--error">
								<span className="ableblocks-dash__stat-label">
									{ __( 'Errors', 'ableblocks' ) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ totals.error }
								</span>
								<span className="ableblocks-dash__stat-sub">
									{ sprintf(
										/* translators: %d: pages with issues. */
										__( 'across %d pages', 'ableblocks' ),
										withIssues
									) }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat ableblocks-dash__stat--warning">
								<span className="ableblocks-dash__stat-label">
									{ __( 'Warnings', 'ableblocks' ) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ totals.warning }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat">
								<span className="ableblocks-dash__stat-label">
									{ __( 'Dismissed', 'ableblocks' ) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ totals.ignored }
								</span>
							</div>
						</div>

						<div className="ableblocks-dash__summary">
							<div className="ableblocks-dash__card">
								<div
									className="ableblocks-dash__stat-label"
									style={ { marginBottom: '12px' } }
								>
									{ __( 'Finding mix', 'ableblocks' ) }
								</div>
								<SeverityDonut totals={ totals } />
							</div>
							<ScanPanel onDone={ load } />
						</div>

						{ posts.length > 0 ? (
							<PostsTable
								posts={ posts }
								onOpen={ setOpenPost }
							/>
						) : (
							<div className="ableblocks-dash__card ableblocks-dash__empty">
								<div className="ableblocks-dash__empty-title">
									{ __(
										'Nothing scanned yet',
										'ableblocks'
									) }
								</div>
								{ __(
									'Run a site scan to find accessibility issues across your published pages.',
									'ableblocks'
								) }
							</div>
						) }

						<div className="ableblocks-dash__caveat">
							<span aria-hidden="true">ⓘ</span>
							<span>
								<strong>
									{ __(
										'Automated checks are a floor, not a certificate.',
										'ableblocks'
									) }
								</strong>{ ' ' }
								{ __(
									'They catch a portion of WCAG failures — the rest needs a keyboard and a screen reader. A clean scan does not mean a page is accessible, and this tool makes no compliance claim.',
									'ableblocks'
								) }
							</span>
						</div>
					</>
				) }
			</main>
		</div>
	);
}
