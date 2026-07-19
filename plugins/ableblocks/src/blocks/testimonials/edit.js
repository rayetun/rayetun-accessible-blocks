import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
} from '@wordpress/components';

const TEMPLATE = [
	[ 'ableblocks/testimonial', {} ],
	[ 'ableblocks/testimonial', {} ],
	[ 'ableblocks/testimonial', {} ],
];

/**
 * The Testimonials (grid/carousel) editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		layout,
		perViewDesktop,
		perViewTablet,
		perViewMobile,
		gap,
		label,
		navPosition,
		navSize,
		showDots,
		showScrollbar,
	} = attributes;

	const isCarousel = layout === 'carousel';

	const classes = [
		'ableblocks-collection',
		'ableblocks-testimonials',
		`is-layout-${ layout }`,
	];
	if ( isCarousel ) {
		classes.push( `is-nav-${ navPosition }`, `is-navsize-${ navSize }` );
		if ( ! showScrollbar ) {
			classes.push( 'is-no-scrollbar' );
		}
	}

	const blockProps = useBlockProps( {
		className: classes.join( ' ' ),
		style: {
			'--ab-col-per-d': perViewDesktop,
			'--ab-col-per-t': perViewTablet,
			'--ab-col-per-m': perViewMobile,
			'--ab-col-gap': `${ gap }px`,
		},
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-collection__viewport' },
		{
			allowedBlocks: [ 'ableblocks/testimonial' ],
			orientation: isCarousel ? 'horizontal' : undefined,
			template: TEMPLATE,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Display as', 'ableblocks' ) }
						value={ layout }
						options={ [
							{
								label: __( 'Grid', 'ableblocks' ),
								value: 'grid',
							},
							{
								label: __( 'Carousel', 'ableblocks' ),
								value: 'carousel',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Per view — desktop', 'ableblocks' ) }
						value={ perViewDesktop }
						onChange={ ( value ) =>
							setAttributes( { perViewDesktop: value ?? 3 } )
						}
						min={ 1 }
						max={ 6 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Per view — tablet', 'ableblocks' ) }
						value={ perViewTablet }
						onChange={ ( value ) =>
							setAttributes( { perViewTablet: value ?? 2 } )
						}
						min={ 1 }
						max={ 6 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Per view — mobile', 'ableblocks' ) }
						value={ perViewMobile }
						onChange={ ( value ) =>
							setAttributes( { perViewMobile: value ?? 1 } )
						}
						min={ 1 }
						max={ 3 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Space between items', 'ableblocks' ) }
						value={ gap }
						onChange={ ( value ) =>
							setAttributes( { gap: value ?? 24 } )
						}
						min={ 0 }
						max={ 64 }
						step={ 2 }
					/>
				</PanelBody>

				{ isCarousel && (
					<PanelBody title={ __( 'Carousel', 'ableblocks' ) }>
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Accessible label', 'ableblocks' ) }
							help={ __(
								'Names the carousel for screen readers, e.g. “What our customers say”.',
								'ableblocks'
							) }
							value={ label }
							placeholder={ __( 'Testimonials', 'ableblocks' ) }
							onChange={ ( value ) =>
								setAttributes( { label: value } )
							}
						/>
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
									label: __( 'On the sides', 'ableblocks' ),
									value: 'sides',
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { navPosition: value } )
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
							onChange={ ( value ) =>
								setAttributes( { navSize: value } )
							}
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Show dots', 'ableblocks' ) }
							checked={ showDots }
							onChange={ ( value ) =>
								setAttributes( { showDots: value } )
							}
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Show scrollbar', 'ableblocks' ) }
							help={ __(
								'The arrows and keyboard still scroll when this is off.',
								'ableblocks'
							) }
							checked={ showScrollbar }
							onChange={ ( value ) =>
								setAttributes( { showScrollbar: value } )
							}
						/>
					</PanelBody>
				) }
			</InspectorControls>

			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
				{ isCarousel && (
					<div
						className="ableblocks-collection__controls"
						aria-hidden="true"
					>
						<button
							type="button"
							className="ableblocks-collection__nav ableblocks-collection__nav--prev"
							tabIndex={ -1 }
						>
							<span>&#8249;</span>
						</button>
						{ showDots && (
							<div className="ableblocks-collection__dots">
								<span className="ableblocks-collection__dot is-current" />
								<span className="ableblocks-collection__dot" />
							</div>
						) }
						<button
							type="button"
							className="ableblocks-collection__nav ableblocks-collection__nav--next"
							tabIndex={ -1 }
						>
							<span>&#8250;</span>
						</button>
					</div>
				) }
			</div>
		</>
	);
}
