import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	PanelColorSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	RangeControl,
	RadioControl,
} from '@wordpress/components';

const ALLOWED_BLOCKS = [ 'ableblocks/slide' ];
const TEMPLATE = [
	[ 'ableblocks/slide', {} ],
	[ 'ableblocks/slide', {} ],
];

export default function Edit( { attributes, setAttributes } ) {
	const {
		ariaLabel,
		autoplay,
		intervalMs,
		showArrows,
		showDots,
		loop,
		controlStyle,
		controlBackground,
		controlColor,
	} = attributes;

	const blockProps = useBlockProps( { className: 'ableblocks-slider' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-slider__editor-slides' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			orientation: 'vertical',
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Slider settings', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Accessible label', 'ableblocks' ) }
						help={ __(
							'Names the carousel for screen readers, e.g. "Featured projects".',
							'ableblocks'
						) }
						value={ ariaLabel }
						onChange={ ( value ) =>
							setAttributes( { ariaLabel: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Auto-advance slides', 'ableblocks' ) }
						help={ __(
							'A visible pause button is always shown while auto-advancing. Auto-advance never runs for visitors who prefer reduced motion.',
							'ableblocks'
						) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					{ autoplay && (
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Seconds between slides',
								'ableblocks'
							) }
							min={ 2 }
							max={ 15 }
							value={ Math.round( intervalMs / 1000 ) }
							onChange={ ( value ) =>
								setAttributes( {
									intervalMs: ( value || 5 ) * 1000,
								} )
							}
						/>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show previous / next arrows',
							'ableblocks'
						) }
						checked={ showArrows }
						onChange={ ( value ) =>
							setAttributes( { showArrows: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show slide dots', 'ableblocks' ) }
						checked={ showDots }
						onChange={ ( value ) =>
							setAttributes( { showDots: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Loop back to start', 'ableblocks' ) }
						checked={ loop }
						onChange={ ( value ) =>
							setAttributes( { loop: value } )
						}
					/>
					<RadioControl
						label={ __( 'Control buttons', 'ableblocks' ) }
						help={ __(
							'Arrows and the pause button. Both options keep a contrast-safe icon — pick whichever suits your slide colors.',
							'ableblocks'
						) }
						selected={ controlStyle }
						options={ [
							{
								label: __( 'Light', 'ableblocks' ),
								value: 'light',
							},
							{
								label: __( 'Dark', 'ableblocks' ),
								value: 'dark',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { controlStyle: value } )
						}
					/>
				</PanelBody>
				<PanelColorSettings
					title={ __( 'Control colors (optional)', 'ableblocks' ) }
					initialOpen={ false }
					colorSettings={ [
						{
							value: controlBackground,
							onChange: ( value ) =>
								setAttributes( {
									controlBackground: value || '',
								} ),
							label: __( 'Button background', 'ableblocks' ),
						},
						{
							value: controlColor,
							onChange: ( value ) =>
								setAttributes( { controlColor: value || '' } ),
							label: __( 'Icon color', 'ableblocks' ),
						},
					] }
				>
					<p className="ableblocks-slider__color-help">
						{ __(
							'Overrides the Light/Dark preset for the arrows, pause button, and dots. Leave empty to keep the preset. The Accessibility panel flags a pairing that falls below the 3:1 contrast minimum.',
							'ableblocks'
						) }
					</p>
				</PanelColorSettings>
			</InspectorControls>

			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
