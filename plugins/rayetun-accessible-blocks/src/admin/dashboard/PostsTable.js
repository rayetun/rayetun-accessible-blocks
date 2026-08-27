/**
 * The scanned-pages list: a filter, a worst-first table, and "show more".
 *
 * The server orders worst-first and pages the results, so there's no
 * client-side sort here — sorting only the loaded slice would be a quiet lie
 * about where the worst pages are. Instead the filter defaults to "Needs
 * attention" (pages with an error or warning), because on any real site the
 * clean pages are noise and the region-style notices shouldn't crowd out the
 * handful that need work. "Show more" loads the next page.
 *
 * A real <table> with <th scope> — an accessibility dashboard has to model the
 * thing it checks for.
 */

import { __, sprintf, _n } from '@wordpress/i18n';

import Chips from './Chips';

/**
 * @param {Object}   props               Props.
 * @param {Array}    props.posts         The loaded page rows.
 * @param {Function} props.onOpen        Open a post's detail.
 * @param {string}   props.filter        'attention' | 'all'.
 * @param {Function} props.onFilter      Change the filter.
 * @param {number}   props.filteredTotal Total matching the filter.
 * @param {number}   props.scannedCount  Total scanned across the site.
 * @param {Function} props.onLoadMore    Load the next page.
 * @param {boolean}  props.loadingMore   Whether a page is loading.
 * @return {Element} The list.
 */
export default function PostsTable( {
	posts,
	onOpen,
	filter,
	onFilter,
	filteredTotal,
	scannedCount,
	onLoadMore,
	loadingMore,
} ) {
	const hasMore = posts.length < filteredTotal;

	return (
		<div className="ableblocks-dash__card ableblocks-dash__table-card">
			<div className="ableblocks-dash__table-head">
				<h2 className="ableblocks-dash__table-title">
					{ __( 'Scanned pages', 'rayetun-accessible-blocks' ) }
				</h2>
				<div
					className="ableblocks-dash__filter"
					role="group"
					aria-label={ __(
						'Filter pages',
						'rayetun-accessible-blocks'
					) }
				>
					<button
						type="button"
						className={ `ableblocks-dash__filter-btn${
							'attention' === filter ? ' is-active' : ''
						}` }
						aria-pressed={ 'attention' === filter }
						onClick={ () => onFilter( 'attention' ) }
					>
						{ __( 'Needs attention', 'rayetun-accessible-blocks' ) }
					</button>
					<button
						type="button"
						className={ `ableblocks-dash__filter-btn${
							'all' === filter ? ' is-active' : ''
						}` }
						aria-pressed={ 'all' === filter }
						onClick={ () => onFilter( 'all' ) }
					>
						{ __( 'All scanned', 'rayetun-accessible-blocks' ) }
					</button>
				</div>
			</div>

			{ posts.length === 0 ? (
				<div className="ableblocks-dash__empty">
					{ scannedCount === 0 ? (
						<>
							<div className="ableblocks-dash__empty-title">
								{ __(
									'Nothing scanned yet',
									'rayetun-accessible-blocks'
								) }
							</div>
							{ __(
								'Run a site scan to check your published pages.',
								'rayetun-accessible-blocks'
							) }
						</>
					) : (
						<>
							<div className="ableblocks-dash__empty-title">
								{ 'attention' === filter
									? __(
											'No pages need attention',
											'rayetun-accessible-blocks'
									  )
									: __(
											'No scanned pages',
											'rayetun-accessible-blocks'
									  ) }
							</div>
							{ 'attention' === filter
								? sprintf(
										/* translators: %d: scanned count. */
										__(
											'No errors or warnings across %d scanned pages. Switch to “All scanned” to see everything, including notices.',
											'rayetun-accessible-blocks'
										),
										scannedCount
								  )
								: __(
										'Run a scan to populate this list.',
										'rayetun-accessible-blocks'
								  ) }
						</>
					) }
				</div>
			) : (
				<>
					<div className="ableblocks-dash__table-scroll">
						<table>
							<thead>
								<tr>
									<th scope="col">
										{ __(
											'Page',
											'rayetun-accessible-blocks'
										) }
									</th>
									<th scope="col">
										{ __(
											'Type',
											'rayetun-accessible-blocks'
										) }
									</th>
									<th scope="col" aria-sort="descending">
										{ __(
											'Issues',
											'rayetun-accessible-blocks'
										) }{ ' ' }
										↓
									</th>
								</tr>
							</thead>
							<tbody>
								{ posts.map( ( post ) => {
									const c = post.counts || {};
									let rowClass = '';
									if ( Number( c.error || 0 ) > 0 ) {
										rowClass =
											'ableblocks-dash__row--error';
									} else if ( Number( c.warning || 0 ) > 0 ) {
										rowClass =
											'ableblocks-dash__row--warning';
									}
									return (
										<tr
											key={ post.id }
											className={ rowClass }
											onClick={ () => onOpen( post ) }
										>
											<td>
												<button
													type="button"
													className="ableblocks-dash__post-link"
													onClick={ ( e ) => {
														e.stopPropagation();
														onOpen( post );
													} }
												>
													{ post.title }
												</button>
											</td>
											<td>
												<span className="ableblocks-dash__type-tag">
													{ post.type }
												</span>
											</td>
											<td>
												<Chips counts={ c } />
											</td>
										</tr>
									);
								} ) }
							</tbody>
						</table>
					</div>

					<div className="ableblocks-dash__table-foot">
						<span className="ableblocks-dash__showing">
							{ sprintf(
								/* translators: 1: shown count, 2: total. */
								_n(
									'Showing %1$d of %2$d page',
									'Showing %1$d of %2$d pages',
									filteredTotal,
									'rayetun-accessible-blocks'
								),
								posts.length,
								filteredTotal
							) }
						</span>
						{ hasMore && (
							<button
								type="button"
								className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
								onClick={ onLoadMore }
								disabled={ loadingMore }
							>
								{ loadingMore
									? __(
											'Loading…',
											'rayetun-accessible-blocks'
									  )
									: __(
											'Show more',
											'rayetun-accessible-blocks'
									  ) }
							</button>
						) }
					</div>
				</>
			) }
		</div>
	);
}
