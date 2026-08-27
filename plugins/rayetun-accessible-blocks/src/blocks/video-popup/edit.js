import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	SelectControl,
	ToggleControl,
	RangeControl,
	Button,
	Notice,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

import { detectProvider } from './provider';

const ASPECT_OPTIONS = [
	{ label: '16:9', value: '16:9' },
	{ label: '4:3', value: '4:3' },
	{ label: '1:1', value: '1:1' },
	{ label: '21:9', value: '21:9' },
];

const ASPECT_CSS = {
	'16:9': '16 / 9',
	'4:3': '4 / 3',
	'1:1': '1 / 1',
	'21:9': '21 / 9',
};

/**
 * The Video Popup editor.
 *
 * The canvas shows the poster (or a placeholder) with a play overlay — a
 * faithful preview of the trigger the visitor sees. It never embeds the player
 * in the editor; that only happens on the front end, on open.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		videoUrl,
		videoTitle,
		posterId,
		posterUrl,
		triggerText,
		aspectRatio,
		posterTint,
		playStyle,
		playSize,
		autoplay,
		captions,
		showCloseButton,
		closeOnBackdrop,
	} = attributes;

	const [ importing, setImporting ] = useState( false );
	const [ importError, setImportError ] = useState( '' );

	const blockProps = useBlockProps( { className: 'ableblocks-video-popup' } );
	const provider = detectProvider( videoUrl );
	const aspect = ASPECT_CSS[ aspectRatio ] || ASPECT_CSS[ '16:9' ];

	// Import the provider's thumbnail as a *local* attachment (never a hotlink),
	// so the poster is served from this site and the front end still makes no
	// third-party request on page load.
	const useVideoThumbnail = async () => {
		setImporting( true );
		setImportError( '' );
		try {
			const res = await apiFetch( {
				path: '/ableblocks/v1/video/thumbnail',
				method: 'POST',
				data: { url: videoUrl },
			} );
			setAttributes( { posterId: res.id, posterUrl: res.url } );
		} catch ( e ) {
			setImportError(
				e.message ||
					__(
						'Could not import the thumbnail.',
						'rayetun-accessible-blocks'
					)
			);
		}
		setImporting( false );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Video', 'rayetun-accessible-blocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Video URL', 'rayetun-accessible-blocks' ) }
						help={ __(
							'A YouTube, Vimeo, or direct video-file (.mp4/.webm) link.',
							'rayetun-accessible-blocks'
						) }
						value={ videoUrl }
						onChange={ ( value ) =>
							setAttributes( { videoUrl: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Video title',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Names the video for screen readers — on the play button and the player itself. Describe the video, e.g. “Product demo”.',
							'rayetun-accessible-blocks'
						) }
						value={ videoTitle }
						onChange={ ( value ) =>
							setAttributes( { videoTitle: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Poster', 'rayetun-accessible-blocks' ) }
				>
					<div className="ableblocks-video-popup__poster-actions">
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ ( media ) =>
									setAttributes( {
										posterId: media.id,
										posterUrl: media.url,
									} )
								}
								allowedTypes={ [ 'image' ] }
								value={ posterId }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
										__next40pxDefaultSize
									>
										{ posterUrl
											? __(
													'Replace poster',
													'rayetun-accessible-blocks'
											  )
											: __(
													'Select poster',
													'rayetun-accessible-blocks'
											  ) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ ! posterUrl && provider && provider !== 'file' && (
							<Button
								variant="secondary"
								onClick={ useVideoThumbnail }
								isBusy={ importing }
								disabled={ importing }
								__next40pxDefaultSize
							>
								{ __(
									'Use video thumbnail',
									'rayetun-accessible-blocks'
								) }
							</Button>
						) }
						{ posterUrl && (
							<Button
								variant="link"
								isDestructive
								onClick={ () =>
									setAttributes( {
										posterId: undefined,
										posterUrl: '',
									} )
								}
							>
								{ __(
									'Remove poster',
									'rayetun-accessible-blocks'
								) }
							</Button>
						) }
					</div>
					{ importError && (
						<Notice
							status="error"
							isDismissible={ false }
							className="ableblocks-video-popup__import-error"
						>
							{ importError }
						</Notice>
					) }
					{ ! posterUrl && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Play button text',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Used when there is no poster image.',
								'rayetun-accessible-blocks'
							) }
							value={ triggerText }
							onChange={ ( value ) =>
								setAttributes( { triggerText: value } )
							}
						/>
					) }
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Poster tint',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Darkens the poster behind the play button.',
							'rayetun-accessible-blocks'
						) }
						value={ posterTint }
						onChange={ ( value ) =>
							setAttributes( { posterTint: value ?? 0 } )
						}
						min={ 0 }
						max={ 90 }
						step={ 5 }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Play button', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Style', 'rayetun-accessible-blocks' ) }
						value={ playStyle }
						options={ [
							{
								label: __(
									'Dark',
									'rayetun-accessible-blocks'
								),
								value: 'dark',
							},
							{
								label: __(
									'Light',
									'rayetun-accessible-blocks'
								),
								value: 'light',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { playStyle: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Size', 'rayetun-accessible-blocks' ) }
						value={ playSize }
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
							setAttributes( { playSize: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Player', 'rayetun-accessible-blocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Aspect ratio',
							'rayetun-accessible-blocks'
						) }
						value={ aspectRatio }
						options={ ASPECT_OPTIONS }
						onChange={ ( value ) =>
							setAttributes( { aspectRatio: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Play automatically on open',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'The visitor still has to open the popup first, so playback is never a surprise.',
							'rayetun-accessible-blocks'
						) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Captions on by default',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Turns on the caption track for YouTube videos that have one. No effect on videos without captions.',
							'rayetun-accessible-blocks'
						) }
						checked={ captions }
						onChange={ ( value ) =>
							setAttributes( { captions: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show close button',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Escape always closes the popup regardless of this setting.',
							'rayetun-accessible-blocks'
						) }
						checked={ showCloseButton }
						onChange={ ( value ) =>
							setAttributes( { showCloseButton: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Close when clicking outside',
							'rayetun-accessible-blocks'
						) }
						checked={ closeOnBackdrop }
						onChange={ ( value ) =>
							setAttributes( { closeOnBackdrop: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div
					className="ableblocks-video-popup__poster"
					style={ { aspectRatio: aspect } }
				>
					{ posterUrl ? (
						<img src={ posterUrl } alt="" />
					) : (
						<span className="ableblocks-video-popup__poster-fallback">
							{ triggerText ||
								__(
									'Play video',
									'rayetun-accessible-blocks'
								) }
						</span>
					) }
					{ posterTint > 0 && (
						<span
							className="ableblocks-video-popup__tint"
							style={ { opacity: posterTint / 100 } }
							aria-hidden="true"
						/>
					) }
					<span
						className={ `ableblocks-video-popup__play is-${ playStyle } is-${ playSize }` }
						aria-hidden="true"
					>
						<svg viewBox="0 0 24 24">
							<path d="M8 5v14l11-7z" fill="currentColor" />
						</svg>
					</span>
				</div>

				{ ! videoUrl && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Add a video URL to make this play.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }
				{ videoUrl && ! provider && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'This link isn’t a recognised YouTube, Vimeo, or video-file URL, so the popup won’t play. Check the address.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }
				{ videoUrl && provider && ! videoTitle && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Add a video title so screen readers can announce this video.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }
			</div>
		</>
	);
}
