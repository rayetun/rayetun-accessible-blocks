/**
 * Sidebar inspector for the selected hotspot.
 *
 * Title is emphasised because it becomes the pin's accessible name — a pin with
 * no title falls back to "Hotspot N", which the editor checker flags.
 */
import { __, sprintf } from '@wordpress/i18n';
import {
	MediaUpload,
	MediaUploadCheck,
	useSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	SelectControl,
	ToggleControl,
	Button,
	BaseControl,
	ColorPalette,
	Notice,
} from '@wordpress/components';

const STYLE_OPTIONS = [
	{ label: __( 'Numbered', 'rayetun-accessible-blocks' ), value: 'number' },
	{ label: __( 'Dot', 'rayetun-accessible-blocks' ), value: 'dot' },
	{ label: __( 'Plus', 'rayetun-accessible-blocks' ), value: 'plus' },
	{ label: __( 'Info', 'rayetun-accessible-blocks' ), value: 'info' },
	{ label: __( 'Question', 'rayetun-accessible-blocks' ), value: 'question' },
];
const SIZE_OPTIONS = [
	{ label: __( 'Small', 'rayetun-accessible-blocks' ), value: 'small' },
	{ label: __( 'Medium', 'rayetun-accessible-blocks' ), value: 'medium' },
	{ label: __( 'Large', 'rayetun-accessible-blocks' ), value: 'large' },
];
const TRIGGER_OPTIONS = [
	{
		label: __( 'Inherit from block', 'rayetun-accessible-blocks' ),
		value: '',
	},
	{ label: __( 'Click', 'rayetun-accessible-blocks' ), value: 'click' },
	{
		label: __( 'Hover / focus', 'rayetun-accessible-blocks' ),
		value: 'hover',
	},
];
const PLACEMENT_OPTIONS = [
	{ label: __( 'Auto', 'rayetun-accessible-blocks' ), value: 'auto' },
	{ label: __( 'Top', 'rayetun-accessible-blocks' ), value: 'top' },
	{ label: __( 'Bottom', 'rayetun-accessible-blocks' ), value: 'bottom' },
	{ label: __( 'Left', 'rayetun-accessible-blocks' ), value: 'left' },
	{ label: __( 'Right', 'rayetun-accessible-blocks' ), value: 'right' },
];

/**
 * @param {Object}   props          Props.
 * @param {Object}   props.hotspot  The selected hotspot object.
 * @param {number}   props.number   Its 1-based position.
 * @param {Function} props.onChange Merge changes into the hotspot.
 * @param {Function} props.onRemove Remove the hotspot.
 * @return {Element} The inspector panels.
 */
export default function HotspotInspector( {
	hotspot,
	number,
	onChange,
	onRemove,
} ) {
	const [ palette ] = useSettings( 'color.palette' );

	return (
		<>
			<PanelBody
				title={ sprintf(
					/* translators: %d: hotspot number. */
					__( 'Hotspot %d', 'rayetun-accessible-blocks' ),
					number
				) }
			>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Title', 'rayetun-accessible-blocks' ) }
					value={ hotspot.title || '' }
					onChange={ ( title ) => onChange( { title } ) }
					help={ __(
						'Also the pin’s accessible name for screen readers. Give every hotspot one.',
						'rayetun-accessible-blocks'
					) }
				/>
				{ ! ( hotspot.title || '' ).trim() && (
					<Notice status="warning" isDismissible={ false }>
						{ sprintf(
							/* translators: %d: hotspot number. */
							__(
								'No title — this pin will announce only as “Hotspot %d”.',
								'rayetun-accessible-blocks'
							),
							number
						) }
					</Notice>
				) }
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Description', 'rayetun-accessible-blocks' ) }
					value={ hotspot.description || '' }
					onChange={ ( description ) => onChange( { description } ) }
					help={ __(
						'Line breaks kept. Basic HTML allowed: <strong>, <em>, <a>.',
						'rayetun-accessible-blocks'
					) }
				/>
				<Button
					variant="secondary"
					isDestructive
					onClick={ onRemove }
					className="ableblocks-hotspot__remove"
				>
					{ __( 'Remove hotspot', 'rayetun-accessible-blocks' ) }
				</Button>
			</PanelBody>

			<PanelBody
				title={ __( 'Image', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				<MediaUploadCheck>
					<MediaUpload
						allowedTypes={ [ 'image' ] }
						value={ hotspot.mediaId || 0 }
						onSelect={ ( media ) =>
							onChange( {
								mediaId: media.id,
								mediaUrl: media.url,
								mediaAlt: media.alt || '',
							} )
						}
						render={ ( { open } ) => (
							<div className="ableblocks-hotspot__media-field">
								{ hotspot.mediaUrl && (
									<img
										className="ableblocks-hotspot__media-preview"
										src={ hotspot.mediaUrl }
										alt=""
									/>
								) }
								<Button variant="secondary" onClick={ open }>
									{ hotspot.mediaUrl
										? __(
												'Replace image',
												'rayetun-accessible-blocks'
										  )
										: __(
												'Add image',
												'rayetun-accessible-blocks'
										  ) }
								</Button>
								{ hotspot.mediaUrl && (
									<Button
										variant="tertiary"
										isDestructive
										onClick={ () =>
											onChange( {
												mediaId: 0,
												mediaUrl: '',
												mediaAlt: '',
											} )
										}
									>
										{ __(
											'Clear',
											'rayetun-accessible-blocks'
										) }
									</Button>
								) }
							</div>
						) }
					/>
				</MediaUploadCheck>
				{ hotspot.mediaUrl && (
					<>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Image alt text',
								'rayetun-accessible-blocks'
							) }
							value={ hotspot.mediaAlt || '' }
							onChange={ ( mediaAlt ) =>
								onChange( { mediaAlt } )
							}
							help={ __(
								'Leave blank only if the image is decorative and the title/description already say everything.',
								'rayetun-accessible-blocks'
							) }
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Open in a lightbox',
								'rayetun-accessible-blocks'
							) }
							checked={ !! hotspot.lightbox }
							onChange={ ( lightbox ) =>
								onChange( { lightbox } )
							}
							help={ __(
								'Clicking the tooltip image opens it full-size in an accessible dialog (Escape closes and returns focus).',
								'rayetun-accessible-blocks'
							) }
						/>
					</>
				) }
			</PanelBody>

			<PanelBody
				title={ __( 'Call to action', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Link text', 'rayetun-accessible-blocks' ) }
					value={ hotspot.linkText || '' }
					onChange={ ( linkText ) => onChange( { linkText } ) }
				/>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Link URL', 'rayetun-accessible-blocks' ) }
					type="url"
					value={ hotspot.linkUrl || '' }
					onChange={ ( linkUrl ) => onChange( { linkUrl } ) }
				/>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __(
						'Open in new tab',
						'rayetun-accessible-blocks'
					) }
					checked={ !! hotspot.linkNewTab }
					onChange={ ( linkNewTab ) => onChange( { linkNewTab } ) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Marker', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Style', 'rayetun-accessible-blocks' ) }
					value={ hotspot.markerStyle || 'number' }
					options={ STYLE_OPTIONS }
					onChange={ ( markerStyle ) => onChange( { markerStyle } ) }
				/>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Size', 'rayetun-accessible-blocks' ) }
					value={ hotspot.markerSize || 'medium' }
					options={ SIZE_OPTIONS }
					onChange={ ( markerSize ) => onChange( { markerSize } ) }
				/>
				<BaseControl
					__nextHasNoMarginBottom
					label={ __( 'Color', 'rayetun-accessible-blocks' ) }
					id="ableblocks-hotspot-marker-color"
				>
					<ColorPalette
						colors={ palette || [] }
						value={ hotspot.markerColor || undefined }
						onChange={ ( markerColor ) =>
							onChange( { markerColor: markerColor || '' } )
						}
						enableAlpha={ false }
					/>
				</BaseControl>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __(
						'Pulse animation',
						'rayetun-accessible-blocks'
					) }
					checked={ !! hotspot.pulse }
					onChange={ ( pulse ) => onChange( { pulse } ) }
					help={ __(
						'A soft attention ring. Automatically off for visitors who prefer reduced motion.',
						'rayetun-accessible-blocks'
					) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Behavior', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Open on', 'rayetun-accessible-blocks' ) }
					value={ hotspot.trigger || '' }
					options={ TRIGGER_OPTIONS }
					onChange={ ( trigger ) => onChange( { trigger } ) }
				/>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __(
						'Tooltip placement',
						'rayetun-accessible-blocks'
					) }
					value={ hotspot.placement || 'auto' }
					options={ PLACEMENT_OPTIONS }
					onChange={ ( placement ) => onChange( { placement } ) }
				/>
			</PanelBody>
		</>
	);
}
