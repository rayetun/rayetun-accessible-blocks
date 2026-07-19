import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	RichText,
	MediaUpload,
	MediaUploadCheck,
	useSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	SelectControl,
	RangeControl,
	BaseControl,
	ColorPalette,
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
			className={ `ableblocks-testimonial__star ${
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
 * The Testimonial editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		quote,
		authorName,
		authorRole,
		avatarUrl,
		avatarId,
		rating,
		date,
		preset,
		accentColor,
	} = attributes;

	const [ palette ] = useSettings( 'color.palette' );
	const blockProps = useBlockProps( {
		className: `ableblocks-testimonial is-preset-${ preset }`,
		style: accentColor
			? { '--ableblocks-testimonial-accent': accentColor }
			: undefined,
	} );

	const ratingImg =
		rating > 0 ? (
			<span
				className="ableblocks-testimonial__rating"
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
		) : null;

	const avatar = avatarUrl ? (
		<img
			className="ableblocks-testimonial__avatar"
			src={ avatarUrl }
			alt=""
		/>
	) : null;

	const quoteField = (
		<RichText
			tagName="blockquote"
			className="ableblocks-testimonial__quote"
			value={ quote }
			onChange={ ( value ) => setAttributes( { quote: value } ) }
			placeholder={ __( 'Write the testimonial…', 'ableblocks' ) }
			allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
		/>
	);

	const person = (
		<span className="ableblocks-testimonial__person">
			<span className="ableblocks-testimonial__name">
				{ authorName || __( 'Name', 'ableblocks' ) }
			</span>
			{ preset === 'review'
				? date && (
						<span className="ableblocks-testimonial__date">
							{ date }
						</span>
				  )
				: authorRole && (
						<span className="ableblocks-testimonial__role">
							{ authorRole }
						</span>
				  ) }
		</span>
	);

	const cite = (
		<figcaption className="ableblocks-testimonial__cite">
			{ avatar }
			{ person }
		</figcaption>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Testimonial', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Preset', 'ableblocks' ) }
						value={ preset }
						options={ [
							{
								label: __( 'Card', 'ableblocks' ),
								value: 'card',
							},
							{
								label: __(
									'Review (Google style)',
									'ableblocks'
								),
								value: 'review',
							},
							{
								label: __( 'Quote', 'ableblocks' ),
								value: 'quote',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { preset: value } )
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

				<PanelBody title={ __( 'Author', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Name', 'ableblocks' ) }
						value={ authorName }
						onChange={ ( value ) =>
							setAttributes( { authorName: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Role or company', 'ableblocks' ) }
						value={ authorRole }
						onChange={ ( value ) =>
							setAttributes( { authorRole: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Date', 'ableblocks' ) }
						help={ __(
							'Free text, e.g. “2 weeks ago”. Shown in the Review preset.',
							'ableblocks'
						) }
						value={ date }
						onChange={ ( value ) =>
							setAttributes( { date: value } )
						}
					/>
					<BaseControl __nextHasNoMarginBottom>
						<BaseControl.VisualLabel>
							{ __( 'Photo', 'ableblocks' ) }
						</BaseControl.VisualLabel>
						<div className="ableblocks-testimonial__media-actions">
							<MediaUploadCheck>
								<MediaUpload
									onSelect={ ( media ) =>
										setAttributes( {
											avatarId: media.id,
											avatarUrl: media.url,
										} )
									}
									allowedTypes={ [ 'image' ] }
									value={ avatarId }
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											onClick={ open }
											__next40pxDefaultSize
										>
											{ avatarUrl
												? __(
														'Replace photo',
														'ableblocks'
												  )
												: __(
														'Add photo',
														'ableblocks'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
							{ avatarUrl && (
								<Button
									variant="link"
									isDestructive
									onClick={ () =>
										setAttributes( {
											avatarId: undefined,
											avatarUrl: '',
										} )
									}
								>
									{ __( 'Remove', 'ableblocks' ) }
								</Button>
							) }
						</div>
					</BaseControl>
				</PanelBody>

				<PanelBody
					title={ __( 'Style', 'ableblocks' ) }
					initialOpen={ false }
				>
					<BaseControl
						__nextHasNoMarginBottom
						help={ __(
							'Colours the stars and the quote mark.',
							'ableblocks'
						) }
					>
						<BaseControl.VisualLabel>
							{ __( 'Accent color', 'ableblocks' ) }
						</BaseControl.VisualLabel>
						<ColorPalette
							colors={ palette || [] }
							value={ accentColor }
							onChange={ ( value ) =>
								setAttributes( { accentColor: value || '' } )
							}
							enableAlpha={ false }
						/>
					</BaseControl>
				</PanelBody>
			</InspectorControls>

			<figure { ...blockProps }>
				{ preset === 'review' ? (
					<>
						{ cite }
						{ ratingImg }
						{ quoteField }
					</>
				) : (
					<>
						{ ratingImg }
						{ quoteField }
						{ cite }
					</>
				) }
			</figure>
		</>
	);
}
