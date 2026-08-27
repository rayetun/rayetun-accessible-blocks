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
					__( 'Rated %d out of 5', 'rayetun-accessible-blocks' ),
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
			placeholder={ __(
				'Write the testimonial…',
				'rayetun-accessible-blocks'
			) }
			allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
		/>
	);

	const person = (
		<span className="ableblocks-testimonial__person">
			<span className="ableblocks-testimonial__name">
				{ authorName || __( 'Name', 'rayetun-accessible-blocks' ) }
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
				<PanelBody
					title={ __( 'Testimonial', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Preset', 'rayetun-accessible-blocks' ) }
						value={ preset }
						options={ [
							{
								label: __(
									'Card',
									'rayetun-accessible-blocks'
								),
								value: 'card',
							},
							{
								label: __(
									'Review (Google style)',
									'rayetun-accessible-blocks'
								),
								value: 'review',
							},
							{
								label: __(
									'Quote',
									'rayetun-accessible-blocks'
								),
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

				<PanelBody
					title={ __( 'Author', 'rayetun-accessible-blocks' ) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Name', 'rayetun-accessible-blocks' ) }
						value={ authorName }
						onChange={ ( value ) =>
							setAttributes( { authorName: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Role or company',
							'rayetun-accessible-blocks'
						) }
						value={ authorRole }
						onChange={ ( value ) =>
							setAttributes( { authorRole: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Date', 'rayetun-accessible-blocks' ) }
						help={ __(
							'Free text, e.g. “2 weeks ago”. Shown in the Review preset.',
							'rayetun-accessible-blocks'
						) }
						value={ date }
						onChange={ ( value ) =>
							setAttributes( { date: value } )
						}
					/>
					<BaseControl __nextHasNoMarginBottom>
						<BaseControl.VisualLabel>
							{ __( 'Photo', 'rayetun-accessible-blocks' ) }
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
														'rayetun-accessible-blocks'
												  )
												: __(
														'Add photo',
														'rayetun-accessible-blocks'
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
									{ __(
										'Remove',
										'rayetun-accessible-blocks'
									) }
								</Button>
							) }
						</div>
					</BaseControl>
				</PanelBody>

				<PanelBody
					title={ __( 'Style', 'rayetun-accessible-blocks' ) }
					initialOpen={ false }
				>
					<BaseControl
						__nextHasNoMarginBottom
						help={ __(
							'Colours the stars and the quote mark.',
							'rayetun-accessible-blocks'
						) }
					>
						<BaseControl.VisualLabel>
							{ __(
								'Accent color',
								'rayetun-accessible-blocks'
							) }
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
