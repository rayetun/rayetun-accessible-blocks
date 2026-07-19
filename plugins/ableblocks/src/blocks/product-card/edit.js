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
				<PanelBody title={ __( 'Product', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Preset', 'ableblocks' ) }
						value={ preset }
						options={ [
							{
								label: __( 'Standard', 'ableblocks' ),
								value: 'standard',
							},
							{
								label: __( 'Horizontal', 'ableblocks' ),
								value: 'horizontal',
							},
							{
								label: __( 'Overlay', 'ableblocks' ),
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
						label={ __( 'Title', 'ableblocks' ) }
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Title heading level', 'ableblocks' ) }
						help={ __(
							'Keeps the card in your page’s heading order.',
							'ableblocks'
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
						label={ __( 'Link (product URL)', 'ableblocks' ) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Star rating', 'ableblocks' ) }
						help={ __( '0 hides the rating.', 'ableblocks' ) }
						value={ rating }
						onChange={ ( value ) =>
							setAttributes( { rating: value ?? 0 } )
						}
						min={ 0 }
						max={ 5 }
						step={ 1 }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Image', 'ableblocks' ) }>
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
														'ableblocks'
												  )
												: __(
														'Add image',
														'ableblocks'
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
									{ __( 'Remove', 'ableblocks' ) }
								</Button>
							) }
						</div>
					</BaseControl>
					{ imageUrl && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Image alt text', 'ableblocks' ) }
							help={ __(
								'Describe the product image for screen readers.',
								'ableblocks'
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
						label={ __( 'Badge (optional)', 'ableblocks' ) }
						help={ __( 'e.g. “Sale” or “New”.', 'ableblocks' ) }
						value={ badge }
						onChange={ ( value ) =>
							setAttributes( { badge: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Price & button', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Price', 'ableblocks' ) }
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
							'ableblocks'
						) }
						help={ __(
							'Shown struck through, as a sale.',
							'ableblocks'
						) }
						value={ originalPrice }
						onChange={ ( value ) =>
							setAttributes( { originalPrice: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Button text', 'ableblocks' ) }
						help={ __(
							'Shown only when a link is set. The product name is added for screen readers.',
							'ableblocks'
						) }
						value={ buttonText }
						placeholder={ __( 'View product', 'ableblocks' ) }
						onChange={ ( value ) =>
							setAttributes( { buttonText: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Button size', 'ableblocks' ) }
						value={ buttonSize }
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
							setAttributes( { buttonSize: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Description', 'ableblocks' ) }
					initialOpen={ false }
				>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __( 'Short description', 'ableblocks' ) }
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
								__( 'Rated %d out of 5', 'ableblocks' ),
								rating
							) }
						>
							{ [ 1, 2, 3, 4, 5 ].map( ( i ) => (
								<Star key={ i } filled={ i <= rating } />
							) ) }
						</span>
					) }
					<TitleTag className="ableblocks-product-card__title">
						{ title || __( 'Product title', 'ableblocks' ) }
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
							{ buttonText || __( 'View product', 'ableblocks' ) }
						</span>
					) }
				</div>
			</div>
		</>
	);
}
