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

import { fetchOverview, recordScanSnapshot } from './api';
import SeverityDonut from './SeverityDonut';
import ScanPanel from './ScanPanel';
import Trend from './Trend';
import PostsTable from './PostsTable';
import PostDetail from './PostDetail';
import Helpers from './Helpers';
import Statement from './Statement';
import AltText from './AltText';
import Blocks from './Blocks';
import Reports from './Reports';
import EmailReports from './EmailReports';
import SupportCard from './SupportCard';
import ThemeToggle from './ThemeToggle';

const PAGE_SIZE = 25;
const THEME_KEY = 'ableblocksDashTheme';

/**
 * Read the saved theme preference ('auto' | 'light' | 'dark').
 *
 * @return {string} The stored theme, or 'auto'.
 */
function readTheme() {
	try {
		return window.localStorage.getItem( THEME_KEY ) || 'auto';
	} catch {
		return 'auto';
	}
}

/**
 * @return {Element} The dashboard.
 */
export default function App() {
	const [ overview, setOverview ] = useState( null );
	const [ posts, setPosts ] = useState( [] );
	const [ filter, setFilter ] = useState( 'attention' );
	const [ loadingMore, setLoadingMore ] = useState( false );
	const [ openPost, setOpenPost ] = useState( null );
	const [ view, setView ] = useState( 'overview' ); // overview | helpers
	const [ trendKey, setTrendKey ] = useState( 0 );

	// Theme: 'auto' follows the OS; 'light'/'dark' force it. Stamped as
	// data-theme on the root so the stylesheet can override the OS default.
	const [ theme, setTheme ] = useState( readTheme );
	const prefersDark =
		typeof window !== 'undefined' &&
		window.matchMedia &&
		window.matchMedia( '(prefers-color-scheme: dark)' ).matches;
	const isDark = 'dark' === theme || ( 'auto' === theme && prefersDark );
	const toggleTheme = () => {
		const next = isDark ? 'light' : 'dark';
		setTheme( next );
		try {
			window.localStorage.setItem( THEME_KEY, next );
		} catch {
			// Storage unavailable (private mode etc.) — the choice just won't
			// persist across reloads; not worth surfacing.
		}
	};

	// Load the first page for a filter (or reload after a scan/dismiss). Totals
	// and scannedCount come back uncapped; posts is just this first slice.
	const load = useCallback(
		( which = filter ) => {
			fetchOverview( {
				filter: which,
				offset: 0,
				limit: PAGE_SIZE,
			} ).then( ( data ) => {
				setOverview( data );
				setPosts( data.posts );
			} );
		},
		[ filter ]
	);

	useEffect( () => {
		load( filter );
	}, [ filter, load ] );

	const loadMore = () => {
		setLoadingMore( true );
		fetchOverview( {
			filter,
			offset: posts.length,
			limit: PAGE_SIZE,
		} ).then( ( data ) => {
			setPosts( ( prev ) => [ ...prev, ...data.posts ] );
			setOverview( ( prev ) => ( { ...prev, ...data } ) );
			setLoadingMore( false );
		} );
	};

	// A finished scan refreshes the lists and, for a *complete* run (not one the
	// user stopped, which leaves a mix of old and new totals), records a trend
	// snapshot and nudges the chart to re-fetch.
	const onScanDone = useCallback(
		( summary ) => {
			load();
			if ( summary && ! summary.stopped ) {
				recordScanSnapshot()
					.then( () => setTrendKey( ( k ) => k + 1 ) )
					.catch( () => {} );
			}
		},
		[ load ]
	);

	const totals = overview?.totals || {
		error: 0,
		warning: 0,
		notice: 0,
		ignored: 0,
	};
	const filteredTotal = overview?.filteredTotal || 0;
	const withIssues = posts.filter( ( p ) => 'issues' === p.status ).length;

	return (
		<div
			className="ableblocks-dash"
			data-theme={ 'auto' === theme ? undefined : theme }
		>
			<nav
				className="ableblocks-dash__rail"
				aria-label={ __(
					'Accessibility',
					'rayetun-accessible-blocks'
				) }
			>
				<div className="ableblocks-dash__brand">
					<svg
						className="ableblocks-dash__brand-logo"
						viewBox="18 18 216 216"
						role="img"
						aria-label={ __(
							'RayEtun Accessibility Toolkit',
							'rayetun-accessible-blocks'
						) }
					>
						<defs>
							<linearGradient
								id="ab-logo-bg"
								x1="0"
								y1="0"
								x2="1"
								y2="1"
							>
								<stop offset="0" stopColor="#7c3aed" />
								<stop offset="1" stopColor="#5b21b6" />
							</linearGradient>
							<linearGradient
								id="ab-logo-sheen"
								x1="0"
								y1="0"
								x2="0"
								y2="1"
							>
								<stop
									offset="0"
									stopColor="#ffffff"
									stopOpacity="0.22"
								/>
								<stop
									offset="0.55"
									stopColor="#ffffff"
									stopOpacity="0"
								/>
							</linearGradient>
						</defs>
						<rect
							x="46"
							y="46"
							width="176"
							height="176"
							rx="42"
							fill="#4c1d95"
							opacity="0.5"
						/>
						<rect
							x="30"
							y="30"
							width="176"
							height="176"
							rx="42"
							fill="url(#ab-logo-bg)"
						/>
						<rect
							x="30"
							y="30"
							width="176"
							height="176"
							rx="42"
							fill="url(#ab-logo-sheen)"
						/>
						<g
							fill="none"
							stroke="#ffffff"
							strokeWidth="15"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M80 116 H156" />
							<path d="M118 106 V150" />
							<path d="M118 150 L98 194" />
							<path d="M118 150 L138 194" />
						</g>
						<circle cx="118" cy="82" r="16" fill="#ffffff" />
					</svg>
				</div>
				<div className="ableblocks-dash__nav">
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'overview' === view && ! openPost
								? ' is-active'
								: ''
						}` }
						onClick={ () => {
							setView( 'overview' );
							setOpenPost( null );
						} }
					>
						{ __( 'Overview', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'helpers' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'helpers' );
							setOpenPost( null );
						} }
					>
						{ __( 'Site helpers', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'alt-text' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'alt-text' );
							setOpenPost( null );
						} }
					>
						{ __( 'Alt text', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'blocks' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'blocks' );
							setOpenPost( null );
						} }
					>
						{ __( 'Blocks', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'report' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'report' );
							setOpenPost( null );
						} }
					>
						{ __( 'Report', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'statement' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'statement' );
							setOpenPost( null );
						} }
					>
						{ __( 'Statement', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__nav-item${
							'reports' === view ? ' is-active' : ''
						}` }
						onClick={ () => {
							setView( 'reports' );
							setOpenPost( null );
						} }
					>
						{ __( 'Email reports', 'rayetun-accessible-blocks' ) }
					</button>
				</div>
				<ThemeToggle isDark={ isDark } onToggle={ toggleTheme } />
				<div className="ableblocks-dash__rail-foot">
					{ __(
						'WCAG 2.2 AA · axe-core',
						'rayetun-accessible-blocks'
					) }
				</div>
			</nav>

			{ /* A plain div, not <main>: wp-admin already provides the page's
			     main landmark, and a second (nested) one is a landmark error.
			     The rail's <nav> stays a labelled landmark for jumping here. */ }
			<div className="ableblocks-dash__main">
				{ 'helpers' === view && ! openPost && <Helpers /> }
				{ 'statement' === view && ! openPost && <Statement /> }
				{ 'alt-text' === view && ! openPost && <AltText /> }
				{ 'blocks' === view && ! openPost && <Blocks /> }
				{ 'report' === view && ! openPost && <Reports /> }
				{ 'reports' === view && ! openPost && <EmailReports /> }
				{ openPost && (
					<PostDetail
						post={ openPost }
						onBack={ () => {
							setOpenPost( null );
							load();
						} }
						onChange={ load }
					/>
				) }
				{ 'overview' === view && ! openPost && (
					<>
						<div className="ableblocks-dash__head">
							<div>
								<h1 className="ableblocks-dash__title">
									{ __(
										'Accessibility',
										'rayetun-accessible-blocks'
									) }
								</h1>
								<p className="ableblocks-dash__subtitle">
									{ __(
										'Automated WCAG 2.2 AA findings across your pages, from axe-core and this plugin’s block checks.',
										'rayetun-accessible-blocks'
									) }
								</p>
							</div>
						</div>
						<div className="ableblocks-dash__grid">
							<div className="ableblocks-dash__card ableblocks-dash__stat">
								<span className="ableblocks-dash__stat-label">
									{ __(
										'Pages scanned',
										'rayetun-accessible-blocks'
									) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ overview?.scannedCount ?? '—' }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat ableblocks-dash__stat--error">
								<span className="ableblocks-dash__stat-label">
									{ __(
										'Errors',
										'rayetun-accessible-blocks'
									) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ totals.error }
								</span>
								<span className="ableblocks-dash__stat-sub">
									{ sprintf(
										/* translators: %d: pages with issues. */
										__(
											'across %d pages',
											'rayetun-accessible-blocks'
										),
										withIssues
									) }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat ableblocks-dash__stat--warning">
								<span className="ableblocks-dash__stat-label">
									{ __(
										'Warnings',
										'rayetun-accessible-blocks'
									) }
								</span>
								<span className="ableblocks-dash__stat-value">
									{ totals.warning }
								</span>
							</div>
							<div className="ableblocks-dash__card ableblocks-dash__stat">
								<span className="ableblocks-dash__stat-label">
									{ __(
										'Dismissed',
										'rayetun-accessible-blocks'
									) }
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
									{ __(
										'Finding mix',
										'rayetun-accessible-blocks'
									) }
								</div>
								<SeverityDonut totals={ totals } />
							</div>
							<ScanPanel onDone={ onScanDone } />
						</div>
						<Trend refreshKey={ trendKey } />
						<PostsTable
							posts={ posts }
							onOpen={ setOpenPost }
							filter={ filter }
							onFilter={ setFilter }
							filteredTotal={ filteredTotal }
							scannedCount={ overview?.scannedCount ?? 0 }
							onLoadMore={ loadMore }
							loadingMore={ loadingMore }
						/>{ ' ' }
						<div className="ableblocks-dash__caveat">
							<span aria-hidden="true">ⓘ</span>
							<span>
								<strong>
									{ __(
										'Automated checks are a floor, not a certificate.',
										'rayetun-accessible-blocks'
									) }
								</strong>{ ' ' }
								{ __(
									'They catch a portion of WCAG failures — the rest needs a keyboard and a screen reader. A clean scan does not mean a page is accessible, and this tool makes no compliance claim.',
									'rayetun-accessible-blocks'
								) }
							</span>
						</div>
					</>
				) }

				{ /* The support ask, at the foot of every main view (not the
				     per-post drill-down, which is a focused task). */ }
				{ ! openPost && <SupportCard /> }
			</div>
		</div>
	);
}
