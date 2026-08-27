/**
 * Blocks — turn individual AbleBlocks blocks on or off in the inserter.
 *
 * "Off" is the safe kind of off: the block stays registered, so any page that
 * already uses it keeps rendering exactly as before — it just won't appear in
 * the inserter, so no new ones get added. That's why each card that's in use
 * says so, in plain numbers, before you switch it off. Saved on toggle (with
 * rollback on failure), matching the Site helpers tab.
 */

import { __, _n, sprintf } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { ToggleControl } from '@wordpress/components';

import { fetchBlocks, saveBlocks } from './api';

/**
 * @return {Element} The blocks settings view.
 */
export default function Blocks() {
	const [ blocks, setBlocks ] = useState( null );

	useEffect( () => {
		fetchBlocks().then( ( data ) => setBlocks( data.blocks || [] ) );
	}, [] );

	const toggle = ( name ) => {
		const prev = blocks;
		const next = blocks.map( ( b ) =>
			b.name === name ? { ...b, enabled: ! b.enabled } : b
		);
		setBlocks( next );

		const disabled = next
			.filter( ( b ) => ! b.enabled )
			.map( ( b ) => b.name );

		// Roll back on failure so a toggle never lies about what's saved.
		saveBlocks( disabled ).catch( () => setBlocks( prev ) );
	};

	if ( ! blocks ) {
		return (
			<div className="ableblocks-dash__card">
				{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
			</div>
		);
	}

	const enabledCount = blocks.filter( ( b ) => b.enabled ).length;

	return (
		<>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __( 'Blocks', 'rayetun-accessible-blocks' ) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ sprintf(
							/* translators: 1: enabled count, 2: total count. */
							__(
								'Choose which of the plugin’s blocks appear in the editor. %1$d of %2$d on.',
								'rayetun-accessible-blocks'
							),
							enabledCount,
							blocks.length
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__helpers">
				{ blocks.map( ( block ) => (
					<div
						key={ block.name }
						className={ `ableblocks-dash__card ableblocks-dash__helper${
							block.enabled ? '' : ' is-off'
						}` }
					>
						<div className="ableblocks-dash__helper-top">
							<div>
								<div className="ableblocks-dash__helper-title">
									{ block.title }
								</div>
								{ block.usage > 0 && (
									<span className="ableblocks-dash__block-usage">
										{ sprintf(
											/* translators: %d: number of published pages. */
											_n(
												'In use on %d page',
												'In use on %d pages',
												block.usage,
												'rayetun-accessible-blocks'
											),
											block.usage
										) }
									</span>
								) }
							</div>
							<ToggleControl
								__nextHasNoMarginBottom
								checked={ block.enabled }
								onChange={ () => toggle( block.name ) }
								label=""
								aria-label={ sprintf(
									/* translators: %s: block title. */
									__(
										'Enable the %s block',
										'rayetun-accessible-blocks'
									),
									block.title
								) }
							/>
						</div>
						{ block.description && (
							<p className="ableblocks-dash__helper-desc">
								{ block.description }
							</p>
						) }
						{ ! block.enabled && block.usage > 0 && (
							<p className="ableblocks-dash__helper-note">
								{ __(
									'Hidden from the inserter. The pages that already use it keep working — this only stops new ones being added.',
									'rayetun-accessible-blocks'
								) }
							</p>
						) }
					</div>
				) ) }
			</div>

			<div className="ableblocks-dash__caveat">
				<span aria-hidden="true">ⓘ</span>
				<span>
					{ __(
						'Turning a block off removes it from the inserter only. It stays registered, so nothing you’ve already published changes or breaks.',
						'rayetun-accessible-blocks'
					) }
				</span>
			</div>
		</>
	);
}
