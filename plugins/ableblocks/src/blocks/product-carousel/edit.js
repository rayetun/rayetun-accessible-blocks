import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';

const TEMPLATE = [
	[ 'ableblocks/product-card', {} ],
	[ 'ableblocks/product-card', {} ],
	[ 'ableblocks/product-card', {} ],
];

/**
 * The Product Carousel editor.
 *
 * The cards are edited in a horizontal InnerBlocks row that scrolls just like
 * the front end; the prev/next buttons are shown for fidelity but don't need to
 * function in the editor (authors scroll the row directly).
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const { label, cardWidth, gap, navSize, showScrollbar } = attributes;

	const blockProps = useBlockProps( {
		className: `ableblocks-product-carousel is-nav-${ navSize }${
			showScrollbar ? '' : ' is-no-scrollbar'
		}`,
		style: {
			'--ab-pcar-card-width': `${ cardWidth }px`,
			'--ab-pcar-gap': `${ gap }px`,
		},
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-product-carousel__viewport' },
		{
			allowedBlocks: [ 'ableblocks/product-card' ],
			orientation: 'horizontal',
			template: TEMPLATE,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Carousel', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Accessible label', 'ableblocks' ) }
						help={ __(
							'Names this group of products for screen readers, e.g. “Featured products”.',
							'ableblocks'
						) }
						value={ label }
						placeholder={ __( 'Products', 'ableblocks' ) }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Card width', 'ableblocks' ) }
						help={ __(
							'Wider cards show fewer at once.',
							'ableblocks'
						) }
						value={ cardWidth }
						onChange={ ( value ) =>
							setAttributes( { cardWidth: value ?? 300 } )
						}
						min={ 160 }
						max={ 500 }
						step={ 10 }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Space between cards', 'ableblocks' ) }
						value={ gap }
						onChange={ ( value ) =>
							setAttributes( { gap: value ?? 20 } )
						}
						min={ 0 }
						max={ 64 }
						step={ 2 }
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Arrow button size', 'ableblocks' ) }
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
						label={ __( 'Show scrollbar', 'ableblocks' ) }
						help={ __(
							'The arrows and keyboard still scroll the row when this is off.',
							'ableblocks'
						) }
						checked={ showScrollbar }
						onChange={ ( value ) =>
							setAttributes( { showScrollbar: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
				<div
					className="ableblocks-product-carousel__controls"
					aria-hidden="true"
				>
					<button
						type="button"
						className="ableblocks-product-carousel__nav ableblocks-product-carousel__nav--prev"
						tabIndex={ -1 }
					>
						<span>&#8249;</span>
					</button>
					<button
						type="button"
						className="ableblocks-product-carousel__nav ableblocks-product-carousel__nav--next"
						tabIndex={ -1 }
					>
						<span>&#8250;</span>
					</button>
				</div>
			</div>
		</>
	);
}
