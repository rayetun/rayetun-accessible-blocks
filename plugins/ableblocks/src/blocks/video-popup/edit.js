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
	Button,
	Notice,
} from '@wordpress/components';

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
		autoplay,
		showCloseButton,
		closeOnBackdrop,
	} = attributes;

	const blockProps = useBlockProps( { className: 'ableblocks-video-popup' } );
	const provider = detectProvider( videoUrl );
	const aspect = ASPECT_CSS[ aspectRatio ] || ASPECT_CSS[ '16:9' ];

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
										? __( 'Replace poster', 'ableblocks' )
										: __( 'Select poster', 'ableblocks' ) }
								</Button>
							) }
						/>
					</MediaUploadCheck>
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
					<span
						className="ableblocks-video-popup__play"
						aria-hidden="true"
					>
						<svg viewBox="0 0 24 24" width="32" height="32">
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
