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
					__( 'Could not import the thumbnail.', 'ableblocks' )
			);
		}
		setImporting( false );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Video', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Video URL', 'ableblocks' ) }
						help={ __(
							'A YouTube, Vimeo, or direct video-file (.mp4/.webm) link.',
							'ableblocks'
						) }
						value={ videoUrl }
						onChange={ ( value ) =>
							setAttributes( { videoUrl: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Video title', 'ableblocks' ) }
						help={ __(
							'Names the video for screen readers — on the play button and the player itself. Describe the video, e.g. “Product demo”.',
							'ableblocks'
						) }
						value={ videoTitle }
						onChange={ ( value ) =>
							setAttributes( { videoTitle: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Poster', 'ableblocks' ) }>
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
													'ableblocks'
											  )
											: __(
													'Select poster',
													'ableblocks'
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
								{ __( 'Use video thumbnail', 'ableblocks' ) }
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
								{ __( 'Remove poster', 'ableblocks' ) }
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
							label={ __( 'Play button text', 'ableblocks' ) }
							help={ __(
								'Used when there is no poster image.',
								'ableblocks'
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
						label={ __( 'Poster tint', 'ableblocks' ) }
						help={ __(
							'Darkens the poster behind the play button.',
							'ableblocks'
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

				<PanelBody title={ __( 'Play button', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Style', 'ableblocks' ) }
						value={ playStyle }
						options={ [
							{
								label: __( 'Dark', 'ableblocks' ),
								value: 'dark',
							},
							{
								label: __( 'Light', 'ableblocks' ),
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
						label={ __( 'Size', 'ableblocks' ) }
						value={ playSize }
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
							setAttributes( { playSize: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Player', 'ableblocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Aspect ratio', 'ableblocks' ) }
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
							'ableblocks'
						) }
						help={ __(
							'The visitor still has to open the popup first, so playback is never a surprise.',
							'ableblocks'
						) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Captions on by default', 'ableblocks' ) }
						help={ __(
							'Turns on the caption track for YouTube videos that have one. No effect on videos without captions.',
							'ableblocks'
						) }
						checked={ captions }
						onChange={ ( value ) =>
							setAttributes( { captions: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show close button', 'ableblocks' ) }
						help={ __(
							'Escape always closes the popup regardless of this setting.',
							'ableblocks'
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
							'ableblocks'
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
							{ triggerText || __( 'Play video', 'ableblocks' ) }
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
							'ableblocks'
						) }
					</Notice>
				) }
				{ videoUrl && ! provider && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'This link isn’t a recognised YouTube, Vimeo, or video-file URL, so the popup won’t play. Check the address.',
							'ableblocks'
						) }
					</Notice>
				) }
				{ videoUrl && provider && ! videoTitle && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Add a video title so screen readers can announce this video.',
							'ableblocks'
						) }
					</Notice>
				) }
			</div>
		</>
	);
}
