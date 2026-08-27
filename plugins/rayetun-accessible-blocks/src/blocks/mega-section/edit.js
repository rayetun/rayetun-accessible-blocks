/**
 * Mega Menu Section — editor.
 *
 * In the canvas a section is just its pane: the rail button is drawn by the
 * parent, so selecting a section here shows the content you're editing rather
 * than a miniature of the front-end chrome.
 */

import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, Button, Notice } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import './editor.scss';

const TEMPLATE = [
	[ 'core/heading', { level: 3, content: '' } ],
	[ 'core/paragraph', {} ],
];

export default function Edit( { attributes, setAttributes } ) {
	const { label, description, badgeText, iconUrl, iconId } = attributes;

	const blockProps = useBlockProps( {
		className: 'ableblocks-mega-menu__pane',
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		template: TEMPLATE,
		templateLock: false,
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Category', 'rayetun-accessible-blocks' ) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Label', 'rayetun-accessible-blocks' ) }
						help={ __(
							'The category name shown in the rail.',
							'rayetun-accessible-blocks'
						) }
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Description',
							'rayetun-accessible-blocks'
						) }
						value={ description }
						onChange={ ( value ) =>
							setAttributes( { description: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Badge', 'rayetun-accessible-blocks' ) }
						help={ __(
							'Short text such as “New”. Announced by screen readers, so it is never colour-only.',
							'rayetun-accessible-blocks'
						) }
						value={ badgeText }
						onChange={ ( value ) =>
							setAttributes( { badgeText: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Icon', 'rayetun-accessible-blocks' ) }>
					<Notice status="info" isDismissible={ false }>
						{ __(
							'The icon is decorative — the label carries the meaning, so screen readers skip the image rather than reading it twice.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ ( media ) =>
								setAttributes( {
									iconUrl: media.url,
									iconId: media.id,
								} )
							}
							allowedTypes={ [ 'image' ] }
							value={ iconId }
							render={ ( { open } ) => (
								<Button
									variant="secondary"
									onClick={ open }
									__next40pxDefaultSize
								>
									{ iconUrl
										? __(
												'Replace icon',
												'rayetun-accessible-blocks'
										  )
										: __(
												'Choose icon',
												'rayetun-accessible-blocks'
										  ) }
								</Button>
							) }
						/>
					</MediaUploadCheck>
					{ !! iconUrl && (
						<Button
							variant="link"
							isDestructive
							onClick={ () =>
								setAttributes( {
									iconUrl: '',
									iconId: undefined,
								} )
							}
						>
							{ __( 'Remove icon', 'rayetun-accessible-blocks' ) }
						</Button>
					) }
				</PanelBody>
			</InspectorControls>

			<div { ...innerBlocksProps } />
		</>
	);
}
