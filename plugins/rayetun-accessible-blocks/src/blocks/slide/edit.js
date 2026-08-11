import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

const TEMPLATE = [ [ 'core/paragraph', { placeholder: 'Slide content…' } ] ];

/**
 * A single slide — an InnerBlocks wrapper that can hold any blocks. In the
 * editor it shows a "Slide N" label so the stacked slides are easy to tell
 * apart; the label is editor-only and never renders on the front end.
 *
 * @param {Object} props          Block props.
 * @param {string} props.clientId Block client id.
 * @return {Element} The edit UI.
 */
export default function Edit( { clientId } ) {
	const index = useSelect(
		( select ) => select( blockEditorStore ).getBlockIndex( clientId ),
		[ clientId ]
	);

	const blockProps = useBlockProps( {
		className: 'ableblocks-slider__editor-slide',
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-slider__slide-inner' },
		{ template: TEMPLATE }
	);

	return (
		<div { ...blockProps }>
			<span className="ableblocks-slider__slide-label">
				{ sprintf(
					/* translators: %d: the slide's position, starting at 1. */
					__( 'Slide %d', 'rayetun-accessible-blocks' ),
					index + 1
				) }
			</span>
			<div { ...innerBlocksProps } />
		</div>
	);
}
