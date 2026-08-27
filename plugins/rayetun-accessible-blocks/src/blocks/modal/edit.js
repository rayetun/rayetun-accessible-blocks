import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';

const CONTENT_TEMPLATE = [
	[ 'core/heading', { level: 2, placeholder: 'Modal title…' } ],
	[ 'core/paragraph', { placeholder: 'Modal content…' } ],
];

export default function Edit( { attributes, setAttributes } ) {
	const { triggerText, dialogTitle, showCloseButton, closeOnBackdrop } =
		attributes;

	const blockProps = useBlockProps( { className: 'ableblocks-modal' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-modal__content' },
		{ template: CONTENT_TEMPLATE }
	);

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Modal settings',
						'rayetun-accessible-blocks'
					) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Accessible dialog title',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Announced by screen readers when the dialog opens. Falls back to the trigger label if empty.',
							'rayetun-accessible-blocks'
						) }
						value={ dialogTitle }
						onChange={ ( value ) =>
							setAttributes( { dialogTitle: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show close button',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'The Escape key always closes the dialog regardless of this setting.',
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
				<RichText
					tagName="button"
					className="ableblocks-modal__trigger wp-element-button"
					value={ triggerText }
					onChange={ ( value ) =>
						setAttributes( { triggerText: value } )
					}
					placeholder={ __(
						'Open dialog…',
						'rayetun-accessible-blocks'
					) }
					allowedFormats={ [] }
					withoutInteractiveFormatting
				/>
				<div className="ableblocks-modal__editor-frame">
					<span className="ableblocks-modal__editor-label">
						{ __( 'Modal content', 'rayetun-accessible-blocks' ) }
					</span>
					<div { ...innerBlocksProps } />
				</div>
			</div>
		</>
	);
}
