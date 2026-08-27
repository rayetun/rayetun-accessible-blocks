import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	TextControl,
	ToggleControl,
	SelectControl,
	RangeControl,
} from '@wordpress/components';
import { useState } from '@wordpress/element';

/**
 * One image picker (add / replace / remove) plus its alt field.
 *
 * @param {Object}   props             Props.
 * @param {string}   props.label       Field label ("Before image" / "After image").
 * @param {string}   props.url         Current image URL.
 * @param {number}   props.id          Current image id.
 * @param {string}   props.alt         Current alt text.
 * @param {Function} props.onSelect    Called with the picked media.
 * @param {Function} props.onRemove    Called to clear the image.
 * @param {Function} props.onAltChange Called with new alt text.
 * @return {Element} The picker.
 */
function ImageField( {
	label,
	url,
	id,
	alt,
	onSelect,
	onRemove,
	onAltChange,
} ) {
	return (
		<div className="ableblocks-before-after__image-field">
			<span className="ableblocks-before-after__field-label">
				{ label }
			</span>
			<div className="ableblocks-before-after__media-actions">
				<MediaUploadCheck>
					<MediaUpload
						onSelect={ onSelect }
						allowedTypes={ [ 'image' ] }
						value={ id }
						render={ ( { open } ) => (
							<Button
								variant="secondary"
								onClick={ open }
								__next40pxDefaultSize
							>
								{ url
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
				{ url && (
					<Button variant="link" isDestructive onClick={ onRemove }>
						{ __( 'Remove', 'rayetun-accessible-blocks' ) }
					</Button>
				) }
			</div>
			{ url && (
				<TextControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Alt text', 'rayetun-accessible-blocks' ) }
					help={ __(
						'Describe this image for screen readers — both images are read out, so this is how a blind user perceives the comparison.',
						'rayetun-accessible-blocks'
					) }
					value={ alt }
					onChange={ onAltChange }
				/>
			) }
		</div>
	);
}

/**
 * The Before / After editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		beforeUrl,
		beforeId,
		beforeAlt,
		afterUrl,
		afterId,
		afterAlt,
		beforeLabel,
		afterLabel,
		showLabels,
		orientation,
		startPosition,
		sliderLabel,
	} = attributes;

	// A live, draggable preview position for the editor (independent of the
	// saved start position, which the range control below also nudges).
	const [ pos, setPos ] = useState( startPosition );

	const blockProps = useBlockProps( {
		className: 'ableblocks-before-after',
	} );

	const hasBoth = beforeUrl && afterUrl;

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Images', 'rayetun-accessible-blocks' ) }
				>
					<ImageField
						label={ __(
							'Before image',
							'rayetun-accessible-blocks'
						) }
						url={ beforeUrl }
						id={ beforeId }
						alt={ beforeAlt }
						onSelect={ ( media ) =>
							setAttributes( {
								beforeId: media.id,
								beforeUrl: media.url,
								beforeAlt: media.alt || beforeAlt || '',
							} )
						}
						onRemove={ () =>
							setAttributes( {
								beforeId: undefined,
								beforeUrl: '',
							} )
						}
						onAltChange={ ( v ) =>
							setAttributes( { beforeAlt: v } )
						}
					/>
					<ImageField
						label={ __(
							'After image',
							'rayetun-accessible-blocks'
						) }
						url={ afterUrl }
						id={ afterId }
						alt={ afterAlt }
						onSelect={ ( media ) =>
							setAttributes( {
								afterId: media.id,
								afterUrl: media.url,
								afterAlt: media.alt || afterAlt || '',
							} )
						}
						onRemove={ () =>
							setAttributes( {
								afterId: undefined,
								afterUrl: '',
							} )
						}
						onAltChange={ ( v ) =>
							setAttributes( { afterAlt: v } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Layout', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Orientation',
							'rayetun-accessible-blocks'
						) }
						value={ orientation }
						options={ [
							{
								label: __(
									'Horizontal (slide left–right)',
									'rayetun-accessible-blocks'
								),
								value: 'horizontal',
							},
							{
								label: __(
									'Vertical (slide up–down)',
									'rayetun-accessible-blocks'
								),
								value: 'vertical',
							},
						] }
						onChange={ ( v ) =>
							setAttributes( { orientation: v } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Start position',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Where the divider sits when the page loads.',
							'rayetun-accessible-blocks'
						) }
						min={ 0 }
						max={ 100 }
						value={ startPosition }
						onChange={ ( v ) => {
							const next = v ?? 50;
							setAttributes( { startPosition: next } );
							setPos( next );
						} }
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show Before / After labels',
							'rayetun-accessible-blocks'
						) }
						checked={ !! showLabels }
						onChange={ ( v ) => setAttributes( { showLabels: v } ) }
					/>
					{ showLabels && (
						<>
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __(
									'Before label',
									'rayetun-accessible-blocks'
								) }
								value={ beforeLabel }
								onChange={ ( v ) =>
									setAttributes( { beforeLabel: v } )
								}
							/>
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __(
									'After label',
									'rayetun-accessible-blocks'
								) }
								value={ afterLabel }
								onChange={ ( v ) =>
									setAttributes( { afterLabel: v } )
								}
							/>
						</>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Accessibility', 'rayetun-accessible-blocks' ) }
					initialOpen={ false }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Slider label',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'The accessible name a screen reader gives the slider. Defaults to “Before and after comparison”.',
							'rayetun-accessible-blocks'
						) }
						value={ sliderLabel }
						onChange={ ( v ) =>
							setAttributes( { sliderLabel: v } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ hasBoth ? (
					<div
						className={ `ableblocks-before-after__frame is-${ orientation }` }
						style={ { '--ab-ba-pos': pos } }
					>
						<div className="ableblocks-before-after__layer ableblocks-before-after__layer--before">
							<img
								className="ableblocks-before-after__img"
								src={ beforeUrl }
								alt={ beforeAlt }
								draggable="false"
							/>
						</div>
						<img
							className="ableblocks-before-after__img ableblocks-before-after__base"
							src={ afterUrl }
							alt={ afterAlt }
							draggable="false"
						/>
						<div
							className="ableblocks-before-after__divider"
							aria-hidden="true"
						>
							<span className="ableblocks-before-after__handle" />
						</div>
						<input
							type="range"
							className="ableblocks-before-after__range"
							min="0"
							max="100"
							step="1"
							value={ pos }
							aria-label={
								sliderLabel ||
								__(
									'Before and after comparison',
									'rayetun-accessible-blocks'
								)
							}
							onChange={ ( e ) =>
								setPos( Number( e.target.value ) )
							}
						/>
						{ showLabels && (
							<>
								<span
									className="ableblocks-before-after__label ableblocks-before-after__label--before"
									aria-hidden="true"
								>
									{ beforeLabel }
								</span>
								<span
									className="ableblocks-before-after__label ableblocks-before-after__label--after"
									aria-hidden="true"
								>
									{ afterLabel }
								</span>
							</>
						) }
					</div>
				) : (
					<div className="ableblocks-before-after__placeholder">
						<span className="ableblocks-before-after__placeholder-title">
							{ __(
								'Before / After comparison',
								'rayetun-accessible-blocks'
							) }
						</span>
						<span className="ableblocks-before-after__placeholder-help">
							{ __(
								'Choose two images — the “before” and the “after”. Describe each one so screen-reader users get the comparison too.',
								'rayetun-accessible-blocks'
							) }
						</span>
						<div className="ableblocks-before-after__placeholder-actions">
							<MediaUploadCheck>
								<MediaUpload
									onSelect={ ( media ) =>
										setAttributes( {
											beforeId: media.id,
											beforeUrl: media.url,
											beforeAlt: media.alt || '',
										} )
									}
									allowedTypes={ [ 'image' ] }
									value={ beforeId }
									render={ ( { open } ) => (
										<Button
											variant={
												beforeUrl
													? 'secondary'
													: 'primary'
											}
											onClick={ open }
											__next40pxDefaultSize
										>
											{ beforeUrl
												? __(
														'Before image ✓',
														'rayetun-accessible-blocks'
												  )
												: __(
														'Add before image',
														'rayetun-accessible-blocks'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
							<MediaUploadCheck>
								<MediaUpload
									onSelect={ ( media ) =>
										setAttributes( {
											afterId: media.id,
											afterUrl: media.url,
											afterAlt: media.alt || '',
										} )
									}
									allowedTypes={ [ 'image' ] }
									value={ afterId }
									render={ ( { open } ) => (
										<Button
											variant={
												afterUrl
													? 'secondary'
													: 'primary'
											}
											onClick={ open }
											__next40pxDefaultSize
										>
											{ afterUrl
												? __(
														'After image ✓',
														'rayetun-accessible-blocks'
												  )
												: __(
														'Add after image',
														'rayetun-accessible-blocks'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
						</div>
					</div>
				) }
			</div>
		</>
	);
}
