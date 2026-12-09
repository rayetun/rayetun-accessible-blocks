/**
 * Alt-text audit & bulk editor.
 *
 * Every image on the site with no alt text, gathered onto one screen so a human
 * can write the descriptions without opening each attachment. The person types
 * every word — nothing here guesses or pre-fills alt text, because a machine
 * cannot know what an image means to its page, and a confident wrong guess is
 * worse than an honest gap.
 *
 * Two honest notes the screen carries, so it never overstates what it does:
 *   - it edits the media-library (attachment-level) alt, the site-wide default —
 *     the same image can need different alt in different contexts;
 *   - an image that is purely decorative correctly has empty alt, so a row left
 *     blank is a valid decision, not a failure.
 *
 * The screen has to be exemplary — it's an accessibility tool: a real table with
 * <th scope>, every field labelled, and saves announced politely.
 */

import { __, sprintf, _n } from '@wordpress/i18n';
import { useState, useEffect, useCallback } from '@wordpress/element';
import { TextControl, Button } from '@wordpress/components';

import { fetchMissingAlt, saveAltText } from './api';

const PER_PAGE = 20;

/**
 * @return {Element} The alt-text audit view.
 */
export default function AltText() {
	const [ data, setData ] = useState( null );
	const [ page, setPage ] = useState( 1 );
	const [ edits, setEdits ] = useState( {} ); // { [id]: typed alt }
	const [ loading, setLoading ] = useState( true );
	const [ saving, setSaving ] = useState( false );
	const [ status, setStatus ] = useState( '' );

	const load = useCallback( ( which ) => {
		setLoading( true );
		fetchMissingAlt( which, PER_PAGE )
			.then( ( res ) => setData( res ) )
			.finally( () => setLoading( false ) );
	}, [] );

	useEffect( () => {
		load( page );
	}, [ page, load ] );

	const onEdit = ( id, value ) => {
		setEdits( ( prev ) => ( { ...prev, [ id ]: value } ) );
		setStatus( '' );
	};

	// Rows the user has actually written something into (blank stays "missing",
	// which is a valid decorative choice, so it isn't a pending save).
	const pending = Object.entries( edits )
		.filter( ( [ , alt ] ) => alt.trim() !== '' )
		.map( ( [ id, alt ] ) => ( { id: Number( id ), alt } ) );

	const save = () => {
		if ( pending.length === 0 ) {
			return;
		}
		setSaving( true );
		saveAltText( pending )
			.then( ( res ) => {
				const savedCount = ( res.saved || [] ).length;
				// Drop the saved ids from the pending edits, then reload so the
				// now-described images fall off the list.
				setEdits( ( prev ) => {
					const next = { ...prev };
					( res.saved || [] ).forEach( ( s ) => delete next[ s.id ] );
					return next;
				} );
				setStatus(
					sprintf(
						/* translators: %d: number of images saved. */
						_n(
							'Saved alt text for %d image.',
							'Saved alt text for %d images.',
							savedCount,
							'rayetun-accessible-blocks'
						),
						savedCount
					)
				);
				load( page );
			} )
			.catch( () =>
				setStatus(
					__(
						'Could not save those descriptions.',
						'rayetun-accessible-blocks'
					)
				)
			)
			.finally( () => setSaving( false ) );
	};

	const items = data ? data.items : [];
	const total = data ? data.total : 0;
	const pages = data ? data.pages : 1;
	// Only the very first load shows a bare "Loading…"; a reload keeps the
	// table on screen so the ground doesn't shift under the user.
	const initialLoading = loading && ! data;

	return (
		<div>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __( 'Alt text', 'rayetun-accessible-blocks' ) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ __(
							'Images with no alt text. Describe the ones that carry meaning — a person writes every description, nothing is guessed.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__card ableblocks-dash__table-card">
				{ initialLoading && (
					<div className="ableblocks-dash__empty">
						{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
					</div>
				) }
				{ ! initialLoading && total === 0 && (
					<div className="ableblocks-dash__empty">
						<div className="ableblocks-dash__empty-title">
							{ __(
								'Every image has alt text',
								'rayetun-accessible-blocks'
							) }
						</div>
						{ __(
							'No images are missing alt text. Remember that decorative images are meant to have empty alt.',
							'rayetun-accessible-blocks'
						) }
					</div>
				) }
				{ ! initialLoading && total > 0 && (
					<>
						<div className="ableblocks-dash__table-head">
							<h2 className="ableblocks-dash__table-title">
								{ sprintf(
									/* translators: %d: number of images. */
									_n(
										'%d image needs a description',
										'%d images need a description',
										total,
										'rayetun-accessible-blocks'
									),
									total
								) }
							</h2>
						</div>

						<div className="ableblocks-dash__table-scroll">
							<table className="ableblocks-dash__alt-table">
								<thead>
									<tr>
										<th scope="col">
											{ __(
												'Preview',
												'rayetun-accessible-blocks'
											) }
										</th>
										<th scope="col">
											{ __(
												'Image',
												'rayetun-accessible-blocks'
											) }
										</th>
										<th scope="col">
											{ __(
												'Alt text',
												'rayetun-accessible-blocks'
											) }
										</th>
									</tr>
								</thead>
								<tbody>
									{ items.map( ( img ) => (
										<tr key={ img.id }>
											<td className="ableblocks-dash__alt-preview">
												{ img.thumbnail ? (
													<img
														src={ img.thumbnail }
														alt=""
														width="48"
														height="48"
														loading="lazy"
													/>
												) : (
													<span
														className="ableblocks-dash__alt-noimg"
														aria-hidden="true"
													>
														—
													</span>
												) }
											</td>
											<td className="ableblocks-dash__alt-file">
												<span className="ableblocks-dash__alt-filename">
													{ img.filename ||
														img.title ||
														`#${ img.id }` }
												</span>
												{ img.editLink && (
													<a
														href={ img.editLink }
														className="ableblocks-dash__alt-editlink"
													>
														{ __(
															'Open in media library',
															'rayetun-accessible-blocks'
														) }
													</a>
												) }
											</td>
											<td className="ableblocks-dash__alt-input">
												<TextControl
													__nextHasNoMarginBottom
													__next40pxDefaultSize
													hideLabelFromVision
													label={ sprintf(
														/* translators: %s: image filename. */
														__(
															'Alt text for %s',
															'rayetun-accessible-blocks'
														),
														img.filename ||
															img.title ||
															`#${ img.id }`
													) }
													placeholder={ __(
														'Describe the image…',
														'rayetun-accessible-blocks'
													) }
													value={
														edits[ img.id ] ?? ''
													}
													onChange={ ( v ) =>
														onEdit( img.id, v )
													}
												/>
											</td>
										</tr>
									) ) }
								</tbody>
							</table>
						</div>

						<div className="ableblocks-dash__table-foot">
							<span className="ableblocks-dash__showing">
								{ sprintf(
									/* translators: 1: current page, 2: total pages. */
									__(
										'Page %1$d of %2$d',
										'rayetun-accessible-blocks'
									),
									page,
									pages
								) }
							</span>
							<div className="ableblocks-dash__pager">
								<button
									type="button"
									className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
									onClick={ () =>
										setPage( ( p ) => Math.max( 1, p - 1 ) )
									}
									disabled={ page <= 1 || loading }
								>
									{ __(
										'← Previous',
										'rayetun-accessible-blocks'
									) }
								</button>
								<button
									type="button"
									className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
									onClick={ () =>
										setPage( ( p ) =>
											Math.min( pages, p + 1 )
										)
									}
									disabled={ page >= pages || loading }
								>
									{ __(
										'Next →',
										'rayetun-accessible-blocks'
									) }
								</button>
							</div>
						</div>

						<div className="ableblocks-dash__alt-actions">
							<Button
								variant="primary"
								onClick={ save }
								isBusy={ saving }
								disabled={ saving || pending.length === 0 }
								__next40pxDefaultSize
							>
								{ pending.length > 0
									? sprintf(
											/* translators: %d: number of descriptions ready to save. */
											_n(
												'Save %d description',
												'Save %d descriptions',
												pending.length,
												'rayetun-accessible-blocks'
											),
											pending.length
									  )
									: __(
											'Save descriptions',
											'rayetun-accessible-blocks'
									  ) }
							</Button>
							<span role="status" aria-live="polite">
								{ status }
							</span>
						</div>
					</>
				) }
			</div>

			<div className="ableblocks-dash__caveat">
				<span aria-hidden="true">ⓘ</span>
				<span>
					<strong>
						{ __(
							'You write every description — RayEtun Accessibility Toolkit never guesses alt text.',
							'rayetun-accessible-blocks'
						) }
					</strong>{ ' ' }
					{ __(
						'This sets the media-library alt, which is the site-wide default; the same image can need different wording in different places. Leave a row blank if the image is purely decorative — empty alt is the right answer there.',
						'rayetun-accessible-blocks'
					) }
				</span>
			</div>
		</div>
	);
}
