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
		showArrows,
		showDots,
		showScrollbar,
		autoplay,
		autoplaySeconds,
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
				<PanelBody
					title={ __( 'Layout', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Display as',
							'rayetun-accessible-blocks'
						) }
						value={ layout }
						options={ [
							{
								label: __(
									'Grid',
									'rayetun-accessible-blocks'
								),
								value: 'grid',
							},
							{
								label: __(
									'Carousel',
									'rayetun-accessible-blocks'
								),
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
						label={ __(
							'Per view — desktop',
							'rayetun-accessible-blocks'
						) }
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
						label={ __(
							'Per view — tablet',
							'rayetun-accessible-blocks'
						) }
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
						label={ __(
							'Per view — mobile',
							'rayetun-accessible-blocks'
						) }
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
						label={ __(
							'Space between items',
							'rayetun-accessible-blocks'
						) }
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
					<PanelBody
						title={ __( 'Carousel', 'rayetun-accessible-blocks' ) }
					>
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Accessible label',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Names the carousel for screen readers, e.g. “What our customers say”.',
								'rayetun-accessible-blocks'
							) }
							value={ label }
							placeholder={ __(
								'Testimonials',
								'rayetun-accessible-blocks'
							) }
							onChange={ ( value ) =>
								setAttributes( { label: value } )
							}
						/>
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Arrow position',
								'rayetun-accessible-blocks'
							) }
							value={ navPosition }
							options={ [
								{
									label: __(
										'Below',
										'rayetun-accessible-blocks'
									),
									value: 'bottom',
								},
								{
									label: __(
										'On the sides',
										'rayetun-accessible-blocks'
									),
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
							label={ __(
								'Arrow size',
								'rayetun-accessible-blocks'
							) }
							value={ navSize }
							options={ [
								{
									label: __(
										'Small',
										'rayetun-accessible-blocks'
									),
									value: 'small',
								},
								{
									label: __(
										'Medium',
										'rayetun-accessible-blocks'
									),
									value: 'medium',
								},
								{
									label: __(
										'Large',
										'rayetun-accessible-blocks'
									),
									value: 'large',
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { navSize: value } )
							}
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Show arrows',
								'rayetun-accessible-blocks'
							) }
							checked={ showArrows }
							onChange={ ( value ) =>
								setAttributes( { showArrows: value } )
							}
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Show dots',
								'rayetun-accessible-blocks'
							) }
							checked={ showDots }
							onChange={ ( value ) =>
								setAttributes( { showDots: value } )
							}
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Autoplay',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Auto-advances, with a pause button; stops on hover, on focus, and under reduced motion.',
								'rayetun-accessible-blocks'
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
									'Seconds per slide',
									'rayetun-accessible-blocks'
								) }
								value={ autoplaySeconds }
								onChange={ ( value ) =>
									setAttributes( {
										autoplaySeconds: value ?? 5,
									} )
								}
								min={ 2 }
								max={ 15 }
							/>
						) }
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Show scrollbar',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'The arrows and keyboard still scroll when this is off.',
								'rayetun-accessible-blocks'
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
				{ isCarousel && ( showArrows || showDots || autoplay ) && (
					<div
						className="ableblocks-collection__controls"
						aria-hidden="true"
					>
						{ autoplay && (
							<span className="ableblocks-collection__nav ableblocks-collection__playpause">
								<svg
									viewBox="0 0 24 24"
									width="16"
									height="16"
									fill="currentColor"
								>
									<rect x="6" y="5" width="4" height="14" />
									<rect x="14" y="5" width="4" height="14" />
								</svg>
							</span>
						) }
						{ showArrows && (
							<span className="ableblocks-collection__nav ableblocks-collection__nav--prev">
								&#8249;
							</span>
						) }
						{ showDots && (
							<div className="ableblocks-collection__dots">
								<span className="ableblocks-collection__dot is-current" />
								<span className="ableblocks-collection__dot" />
							</div>
						) }
						{ showArrows && (
							<span className="ableblocks-collection__nav ableblocks-collection__nav--next">
								&#8250;
							</span>
						) }
					</div>
				) }
			</div>
		</>
	);
}
