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
	{ label: __( 'Numbered', 'ableblocks' ), value: 'number' },
	{ label: __( 'Dot', 'ableblocks' ), value: 'dot' },
	{ label: __( 'Plus', 'ableblocks' ), value: 'plus' },
	{ label: __( 'Info', 'ableblocks' ), value: 'info' },
	{ label: __( 'Question', 'ableblocks' ), value: 'question' },
];
const SIZE_OPTIONS = [
	{ label: __( 'Small', 'ableblocks' ), value: 'small' },
	{ label: __( 'Medium', 'ableblocks' ), value: 'medium' },
	{ label: __( 'Large', 'ableblocks' ), value: 'large' },
];
const TRIGGER_OPTIONS = [
	{ label: __( 'Inherit from block', 'ableblocks' ), value: '' },
	{ label: __( 'Click', 'ableblocks' ), value: 'click' },
	{ label: __( 'Hover / focus', 'ableblocks' ), value: 'hover' },
];
const PLACEMENT_OPTIONS = [
	{ label: __( 'Auto', 'ableblocks' ), value: 'auto' },
	{ label: __( 'Top', 'ableblocks' ), value: 'top' },
	{ label: __( 'Bottom', 'ableblocks' ), value: 'bottom' },
	{ label: __( 'Left', 'ableblocks' ), value: 'left' },
	{ label: __( 'Right', 'ableblocks' ), value: 'right' },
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
					__( 'Hotspot %d', 'ableblocks' ),
					number
				) }
			>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Title', 'ableblocks' ) }
					value={ hotspot.title || '' }
					onChange={ ( title ) => onChange( { title } ) }
					help={ __(
						'Also the pin’s accessible name for screen readers. Give every hotspot one.',
						'ableblocks'
					) }
				/>
				{ ! ( hotspot.title || '' ).trim() && (
					<Notice status="warning" isDismissible={ false }>
						{ sprintf(
							/* translators: %d: hotspot number. */
							__(
								'No title — this pin will announce only as “Hotspot %d”.',
								'ableblocks'
							),
							number
						) }
					</Notice>
				) }
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Description', 'ableblocks' ) }
					value={ hotspot.description || '' }
					onChange={ ( description ) => onChange( { description } ) }
					help={ __(
						'Line breaks kept. Basic HTML allowed: <strong>, <em>, <a>.',
						'ableblocks'
					) }
				/>
				<Button
					variant="secondary"
					isDestructive
					onClick={ onRemove }
					className="ableblocks-hotspot__remove"
				>
					{ __( 'Remove hotspot', 'ableblocks' ) }
				</Button>
			</PanelBody>

			<PanelBody
				title={ __( 'Image', 'ableblocks' ) }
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
										? __( 'Replace image', 'ableblocks' )
										: __( 'Add image', 'ableblocks' ) }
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
										{ __( 'Clear', 'ableblocks' ) }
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
							label={ __( 'Image alt text', 'ableblocks' ) }
							value={ hotspot.mediaAlt || '' }
							onChange={ ( mediaAlt ) =>
								onChange( { mediaAlt } )
							}
							help={ __(
								'Leave blank only if the image is decorative and the title/description already say everything.',
								'ableblocks'
							) }
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Open in a lightbox', 'ableblocks' ) }
							checked={ !! hotspot.lightbox }
							onChange={ ( lightbox ) =>
								onChange( { lightbox } )
							}
							help={ __(
								'Clicking the tooltip image opens it full-size in an accessible dialog (Escape closes and returns focus).',
								'ableblocks'
							) }
						/>
					</>
				) }
			</PanelBody>

			<PanelBody
				title={ __( 'Call to action', 'ableblocks' ) }
				initialOpen={ false }
			>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Link text', 'ableblocks' ) }
					value={ hotspot.linkText || '' }
					onChange={ ( linkText ) => onChange( { linkText } ) }
				/>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Link URL', 'ableblocks' ) }
					type="url"
					value={ hotspot.linkUrl || '' }
					onChange={ ( linkUrl ) => onChange( { linkUrl } ) }
				/>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Open in new tab', 'ableblocks' ) }
					checked={ !! hotspot.linkNewTab }
					onChange={ ( linkNewTab ) => onChange( { linkNewTab } ) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Marker', 'ableblocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Style', 'ableblocks' ) }
					value={ hotspot.markerStyle || 'number' }
					options={ STYLE_OPTIONS }
					onChange={ ( markerStyle ) => onChange( { markerStyle } ) }
				/>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Size', 'ableblocks' ) }
					value={ hotspot.markerSize || 'medium' }
					options={ SIZE_OPTIONS }
					onChange={ ( markerSize ) => onChange( { markerSize } ) }
				/>
				<BaseControl
					__nextHasNoMarginBottom
					label={ __( 'Color', 'ableblocks' ) }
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
					label={ __( 'Pulse animation', 'ableblocks' ) }
					checked={ !! hotspot.pulse }
					onChange={ ( pulse ) => onChange( { pulse } ) }
					help={ __(
						'A soft attention ring. Automatically off for visitors who prefer reduced motion.',
						'ableblocks'
					) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Behavior', 'ableblocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Open on', 'ableblocks' ) }
					value={ hotspot.trigger || '' }
					options={ TRIGGER_OPTIONS }
					onChange={ ( trigger ) => onChange( { trigger } ) }
				/>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Tooltip placement', 'ableblocks' ) }
					value={ hotspot.placement || 'auto' }
					options={ PLACEMENT_OPTIONS }
					onChange={ ( placement ) => onChange( { placement } ) }
				/>
			</PanelBody>
		</>
	);
}
