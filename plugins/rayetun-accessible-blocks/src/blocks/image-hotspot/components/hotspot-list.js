/**
 * "All hotspots" panel — select, reorder, and see every hotspot at a glance.
 * Reordering here also renumbers the numbered markers and the accessible list.
 */
import { __, sprintf } from '@wordpress/i18n';
import { PanelBody, Button } from '@wordpress/components';
import { chevronUp, chevronDown } from '@wordpress/icons';

/**
 * @param {Object}   props            Props.
 * @param {Object[]} props.hotspots   All hotspots.
 * @param {?string}  props.selectedId Currently selected id.
 * @param {Function} props.onSelect   Select a hotspot by id.
 * @param {Function} props.onChange   Replace the hotspots array.
 * @return {Element} The panel.
 */
export default function HotspotList( {
	hotspots,
	selectedId,
	onSelect,
	onChange,
} ) {
	const move = ( from, to ) => {
		if ( to < 0 || to >= hotspots.length ) {
			return;
		}
		const next = [ ...hotspots ];
		const [ moved ] = next.splice( from, 1 );
		next.splice( to, 0, moved );
		onChange( next );
	};

	return (
		<PanelBody
			title={ __( 'All hotspots', 'rayetun-accessible-blocks' ) }
			initialOpen={ ! selectedId }
		>
			{ ! hotspots.length && (
				<p className="ableblocks-hotspot__empty">
					{ __(
						'No hotspots yet. Use “Add hotspot” in the toolbar, then click the image to place one.',
						'rayetun-accessible-blocks'
					) }
				</p>
			) }
			<ul className="ableblocks-hotspot__panel-list">
				{ hotspots.map( ( hotspot, index ) => (
					<li
						key={ hotspot.id }
						className={ `ableblocks-hotspot__panel-item${
							hotspot.id === selectedId ? ' is-selected' : ''
						}` }
					>
						<span
							className="ableblocks-hotspot__panel-num"
							aria-hidden="true"
						>
							{ index + 1 }
						</span>
						<Button
							variant="tertiary"
							className="ableblocks-hotspot__panel-title"
							onClick={ () => onSelect( hotspot.id ) }
						>
							{ ( hotspot.title || '' ).trim() ||
								sprintf(
									/* translators: %d: hotspot number. */
									__(
										'Hotspot %d (no title)',
										'rayetun-accessible-blocks'
									),
									index + 1
								) }
						</Button>
						<Button
							size="small"
							icon={ chevronUp }
							label={ __(
								'Move up',
								'rayetun-accessible-blocks'
							) }
							disabled={ 0 === index }
							onClick={ () => move( index, index - 1 ) }
						/>
						<Button
							size="small"
							icon={ chevronDown }
							label={ __(
								'Move down',
								'rayetun-accessible-blocks'
							) }
							disabled={ index === hotspots.length - 1 }
							onClick={ () => move( index, index + 1 ) }
						/>
					</li>
				) ) }
			</ul>
		</PanelBody>
	);
}
