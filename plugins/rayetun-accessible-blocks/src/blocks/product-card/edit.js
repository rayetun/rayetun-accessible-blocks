import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	SelectControl,
	RangeControl,
	BaseControl,
	Button,
} from '@wordpress/components';

/**
 * A single star glyph for the preview.
 *
 * @param {Object}  props        Props.
 * @param {boolean} props.filled Whether the star is filled.
 * @return {Element} The star SVG.
 */
function Star( { filled } ) {
	return (
		<svg
			className={ `ableblocks-product-card__star ${
				filled ? 'is-filled' : 'is-empty'
			}` }
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M12 2l2.9 6.3 6.9.6-5.2 4.5 1.6 6.7L12 17l-6.1 3.6 1.6-6.7L2.3 8.9l6.9-.6z" />
		</svg>
	);
}

/**
 * The Product Card editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		imageUrl,
		imageId,
		imageAlt,
		title,
		titleLevel,
		url,
		price,
		originalPrice,
		description,
		buttonText,
		buttonSize,
		badge,
		rating,
		preset,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `ableblocks-product-card is-preset-${ preset }`,
	} );

	const TitleTag = `h${ titleLevel }`;

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Product', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Preset', 'rayetun-accessible-blocks' ) }
						value={ preset }
						options={ [
							{
								label: __(
									'Standard',
									'rayetun-accessible-blocks'
								),
								value: 'standard',
							},
							{
								label: __(
									'Horizontal',
									'rayetun-accessible-blocks'
								),
								value: 'horizontal',
							},
							{
								label: __(
									'Overlay',
									'rayetun-accessible-blocks'
								),
								value: 'overlay',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { preset: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Title', 'rayetun-accessible-blocks' ) }
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Title heading level',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Keeps the card in your page’s heading order.',
							'rayetun-accessible-blocks'
						) }
						value={ String( titleLevel ) }
						options={ [ 2, 3, 4, 5, 6 ].map( ( n ) => ( {
							label: `H${ n }`,
							value: String( n ),
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { titleLevel: Number( value ) } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Link (product URL)',
							'rayetun-accessible-blocks'
						) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Star rating',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'0 hides the rating.',
							'rayetun-accessible-blocks'
						) }
						value={ rating }
						onChange={ ( value ) =>
							setAttributes( { rating: value ?? 0 } )
						}
						min={ 0 }
						max={ 5 }
						step={ 1 }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Image', 'rayetun-accessible-blocks' ) }>
					<BaseControl __nextHasNoMarginBottom>
						<div className="ableblocks-product-card__media-actions">
							<MediaUploadCheck>
								<MediaUpload
									onSelect={ ( media ) =>
										setAttributes( {
											imageId: media.id,
											imageUrl: media.url,
											imageAlt:
												media.alt || imageAlt || '',
										} )
									}
									allowedTypes={ [ 'image' ] }
									value={ imageId }
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											onClick={ open }
											__next40pxDefaultSize
										>
											{ imageUrl
												? __(
														'Replace image',
														'rayetun-accessible-blocks'
												  )
												: __(
														'Add image',
														'rayetun-accessible-blocks'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
							{ imageUrl && (
								<Button
									variant="link"
									isDestructive
									onClick={ () =>
										setAttributes( {
											imageId: undefined,
											imageUrl: '',
										} )
									}
								>
									{ __(
										'Remove',
										'rayetun-accessible-blocks'
									) }
								</Button>
							) }
						</div>
					</BaseControl>
					{ imageUrl && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Image alt text',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Describe the product image for screen readers.',
								'rayetun-accessible-blocks'
							) }
							value={ imageAlt }
							onChange={ ( value ) =>
								setAttributes( { imageAlt: value } )
							}
						/>
					) }
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Badge (optional)',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'e.g. “Sale” or “New”.',
							'rayetun-accessible-blocks'
						) }
						value={ badge }
						onChange={ ( value ) =>
							setAttributes( { badge: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __(
						'Price & button',
						'rayetun-accessible-blocks'
					) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Price', 'rayetun-accessible-blocks' ) }
						value={ price }
						onChange={ ( value ) =>
							setAttributes( { price: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Original price (optional)',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Shown struck through, as a sale.',
							'rayetun-accessible-blocks'
						) }
						value={ originalPrice }
						onChange={ ( value ) =>
							setAttributes( { originalPrice: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Button text',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Shown only when a link is set. The product name is added for screen readers.',
							'rayetun-accessible-blocks'
						) }
						value={ buttonText }
						placeholder={ __(
							'View product',
							'rayetun-accessible-blocks'
						) }
						onChange={ ( value ) =>
							setAttributes( { buttonText: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Button size',
							'rayetun-accessible-blocks'
						) }
						value={ buttonSize }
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
							setAttributes( { buttonSize: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Description', 'rayetun-accessible-blocks' ) }
					initialOpen={ false }
				>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __(
							'Short description',
							'rayetun-accessible-blocks'
						) }
						value={ description }
						onChange={ ( value ) =>
							setAttributes( { description: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ imageUrl && (
					<div className="ableblocks-product-card__media">
						{ badge && (
							<span className="ableblocks-product-card__badge">
								{ badge }
							</span>
						) }
						<img
							className="ableblocks-product-card__image"
							src={ imageUrl }
							alt={ imageAlt }
						/>
					</div>
				) }
				<div className="ableblocks-product-card__body">
					{ rating > 0 && (
						<span
							className="ableblocks-product-card__rating"
							role="img"
							aria-label={ sprintf(
								/* translators: %d: star rating out of 5. */
								__(
									'Rated %d out of 5',
									'rayetun-accessible-blocks'
								),
								rating
							) }
						>
							{ [ 1, 2, 3, 4, 5 ].map( ( i ) => (
								<Star key={ i } filled={ i <= rating } />
							) ) }
						</span>
					) }
					<TitleTag className="ableblocks-product-card__title">
						{ title ||
							__( 'Product title', 'rayetun-accessible-blocks' ) }
					</TitleTag>
					{ ( price || originalPrice ) && (
						<div className="ableblocks-product-card__prices">
							{ originalPrice && (
								<span className="ableblocks-product-card__price-original">
									<del>{ originalPrice }</del>
								</span>
							) }
							{ price && (
								<span className="ableblocks-product-card__price">
									{ price }
								</span>
							) }
						</div>
					) }
					{ description && (
						<p className="ableblocks-product-card__desc">
							{ description }
						</p>
					) }
					{ url && (
						<span
							className={ `ableblocks-product-card__button wp-element-button is-btn-${ buttonSize }` }
						>
							{ buttonText ||
								__(
									'View product',
									'rayetun-accessible-blocks'
								) }
						</span>
					) }
				</div>
			</div>
		</>
	);
}
