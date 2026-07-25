import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	SelectControl,
	RangeControl,
	ToggleControl,
	Button,
} from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import { plus } from '@wordpress/icons';

const ALLOWED_BLOCKS = [ 'ableblocks/slide' ];
const TEMPLATE = [
	[ 'ableblocks/slide', {} ],
	[ 'ableblocks/slide', {} ],
];

/**
 * The "Add slide" button shown under the stacked slides. Inserts a fresh slide
 * at the end of this slider's inner blocks.
 *
 * @param {Object} props          Props.
 * @param {string} props.clientId The slider's client id.
 * @return {Element} The button.
 */
function AddSlide( { clientId } ) {
	const { insertBlock } = useDispatch( blockEditorStore );
	const count = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ),
		[ clientId ]
	);
	return (
		<Button
			variant="primary"
			icon={ plus }
			className="ableblocks-slider__add-slide"
			onClick={ () =>
				insertBlock(
					createBlock( 'ableblocks/slide' ),
					count,
					clientId
				)
			}
		>
			{ __( 'Add slide', 'ableblocks' ) }
		</Button>
	);
}

/**
 * The Slider editor.
 *
 * The slides are edited stacked, one under another, because a slide is easier to
 * build at full width than crammed into a carousel column — the carousel itself
 * is on the front end. The inspector controls how it lays out there.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {string}   props.clientId      Block client id.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		perViewDesktop,
		perViewTablet,
		perViewMobile,
		gap,
		label,
		navPosition,
		navSize,
		showArrows,
		showDots,
		showScrollbar,
		autoplay,
		autoplaySeconds,
	} = attributes;

	const blockProps = useBlockProps( { className: 'ableblocks-slider' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-slider__editor-slides' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			orientation: 'vertical',
			renderAppender: () => <AddSlide clientId={ clientId } />,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'ableblocks' ) }>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Slides per view — desktop',
							'ableblocks'
						) }
						value={ perViewDesktop }
						onChange={ ( v ) =>
							setAttributes( { perViewDesktop: v ?? 1 } )
						}
						min={ 1 }
						max={ 6 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Slides per view — tablet', 'ableblocks' ) }
						value={ perViewTablet }
						onChange={ ( v ) =>
							setAttributes( { perViewTablet: v ?? 1 } )
						}
						min={ 1 }
						max={ 6 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Slides per view — mobile', 'ableblocks' ) }
						value={ perViewMobile }
						onChange={ ( v ) =>
							setAttributes( { perViewMobile: v ?? 1 } )
						}
						min={ 1 }
						max={ 3 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Space between slides', 'ableblocks' ) }
						value={ gap }
						onChange={ ( v ) => setAttributes( { gap: v ?? 16 } ) }
						min={ 0 }
						max={ 64 }
						step={ 2 }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Navigation', 'ableblocks' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show arrows', 'ableblocks' ) }
						checked={ showArrows }
						onChange={ ( v ) => setAttributes( { showArrows: v } ) }
					/>
					{ showArrows && (
						<>
							<SelectControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Arrow position', 'ableblocks' ) }
								value={ navPosition }
								options={ [
									{
										label: __( 'Below', 'ableblocks' ),
										value: 'bottom',
									},
									{
										label: __(
											'On the sides',
											'ableblocks'
										),
										value: 'sides',
									},
								] }
								onChange={ ( v ) =>
									setAttributes( { navPosition: v } )
								}
							/>
							<SelectControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Arrow size', 'ableblocks' ) }
								value={ navSize }
								options={ [
									{
										label: __( 'Small', 'ableblocks' ),
										value: 'small',
									},
									{
										label: __( 'Medium', 'ableblocks' ),
										value: 'medium',
									},
									{
										label: __( 'Large', 'ableblocks' ),
										value: 'large',
									},
								] }
								onChange={ ( v ) =>
									setAttributes( { navSize: v } )
								}
							/>
						</>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show dots', 'ableblocks' ) }
						checked={ showDots }
						onChange={ ( v ) => setAttributes( { showDots: v } ) }
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Accessible label', 'ableblocks' ) }
						help={ __(
							'Names the carousel for screen readers, e.g. “Featured projects”.',
							'ableblocks'
						) }
						value={ label }
						placeholder={ __( 'Carousel', 'ableblocks' ) }
						onChange={ ( v ) => setAttributes( { label: v } ) }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Autoplay', 'ableblocks' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Autoplay', 'ableblocks' ) }
						help={ __(
							'Auto-advances, with a pause button; stops on hover, on focus, and never runs under reduced motion.',
							'ableblocks'
						) }
						checked={ autoplay }
						onChange={ ( v ) => setAttributes( { autoplay: v } ) }
					/>
					{ autoplay && (
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Seconds per slide', 'ableblocks' ) }
							value={ autoplaySeconds }
							onChange={ ( v ) =>
								setAttributes( { autoplaySeconds: v ?? 5 } )
							}
							min={ 2 }
							max={ 15 }
						/>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show scrollbar', 'ableblocks' ) }
						help={ __(
							'The arrows and keyboard still scroll when this is off.',
							'ableblocks'
						) }
						checked={ showScrollbar }
						onChange={ ( v ) =>
							setAttributes( { showScrollbar: v } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<p className="ableblocks-slider__editor-note">
					{ __(
						'Carousel — each slide can hold any blocks. Preview the carousel on the front end.',
						'ableblocks'
					) }
				</p>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
