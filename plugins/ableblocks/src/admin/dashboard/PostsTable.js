/**
 * The worst-first table of scanned posts.
 *
 * A real <table> with <th scope="col"> and aria-sort — an accessibility
 * dashboard has to model the thing it checks for. Rows are keyboard-operable
 * (Enter opens the post), sortable by the columns that matter.
 */

import { __ } from '@wordpress/i18n';
import { useState, useMemo } from '@wordpress/element';

import Chips from './Chips';

/**
 * Weight a post so "worst" sorts to the top: errors dominate, then warnings.
 *
 * @param {Object} post A post row.
 * @return {number} Sort weight.
 */
function severityWeight( post ) {
	const c = post.counts || {};
	return (
		Number( c.error || 0 ) * 1000 +
		Number( c.warning || 0 ) * 10 +
		Number( c.notice || 0 )
	);
}

/**
 * @param {Object}   props        Props.
 * @param {Array}    props.posts  Scanned posts.
 * @param {Function} props.onOpen Called with a post when its row is chosen.
 * @return {Element} The table.
 */
export default function PostsTable( { posts, onOpen } ) {
	const [ sort, setSort ] = useState( { key: 'severity', dir: 'desc' } );

	const sorted = useMemo( () => {
		const list = [ ...posts ];
		const dir = 'asc' === sort.dir ? 1 : -1;
		list.sort( ( a, b ) => {
			let cmp = 0;
			if ( 'title' === sort.key ) {
				cmp = a.title.localeCompare( b.title );
			} else {
				cmp = severityWeight( a ) - severityWeight( b );
			}
			return cmp * dir;
		} );
		return list;
	}, [ posts, sort ] );

	const toggle = ( key ) => {
		setSort( ( prev ) => {
			if ( prev.key === key ) {
				// Same column: flip direction.
				return { key, dir: 'asc' === prev.dir ? 'desc' : 'asc' };
			}
			// New column: text goes A–Z, severity goes worst-first.
			return { key, dir: 'title' === key ? 'asc' : 'desc' };
		} );
	};

	const ariaSort = ( key ) => {
		if ( sort.key !== key ) {
			return 'none';
		}
		return 'asc' === sort.dir ? 'ascending' : 'descending';
	};

	const arrow = ( key ) => {
		if ( sort.key !== key ) {
			return '';
		}
		return 'asc' === sort.dir ? '↑' : '↓';
	};

	return (
		<div className="ableblocks-dash__card ableblocks-dash__table-card">
			<div className="ableblocks-dash__table-head">
				<h2 className="ableblocks-dash__table-title">
					{ __( 'Scanned pages', 'ableblocks' ) }
				</h2>
			</div>
			<div className="ableblocks-dash__table-scroll">
				<table>
					<thead>
						<tr>
							<th scope="col" aria-sort={ ariaSort( 'title' ) }>
								<button
									type="button"
									onClick={ () => toggle( 'title' ) }
								>
									{ __( 'Page', 'ableblocks' ) }{ ' ' }
									{ arrow( 'title' ) }
								</button>
							</th>
							<th scope="col">{ __( 'Type', 'ableblocks' ) }</th>
							<th
								scope="col"
								aria-sort={ ariaSort( 'severity' ) }
							>
								<button
									type="button"
									onClick={ () => toggle( 'severity' ) }
								>
									{ __( 'Issues', 'ableblocks' ) }{ ' ' }
									{ arrow( 'severity' ) }
								</button>
							</th>
						</tr>
					</thead>
					<tbody>
						{ sorted.map( ( post ) => {
							const c = post.counts || {};
							let rowClass = '';
							if ( Number( c.error || 0 ) > 0 ) {
								rowClass = 'ableblocks-dash__row--error';
							} else if ( Number( c.warning || 0 ) > 0 ) {
								rowClass = 'ableblocks-dash__row--warning';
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
		</div>
	);
}
