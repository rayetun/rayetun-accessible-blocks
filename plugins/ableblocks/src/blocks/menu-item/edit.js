import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

const ALLOWED_BLOCKS = [ 'ableblocks/menu-item' ];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { label, url, opensInNewTab } = attributes;

	// A menu-item becomes a submenu parent once it has child menu-items.
	const hasChildren = useSelect(
		( select ) =>
			select( 'core/block-editor' ).getBlockCount( clientId ) > 0,
		[ clientId ]
	);

	const blockProps = useBlockProps( { className: 'ableblocks-menu__item' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-menu__submenu' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			templateInsertUpdatesSelection: false,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Link', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						type="url"
						label={ __( 'URL', 'ableblocks' ) }
						help={ __(
							'Leave empty to make this a submenu heading with no destination.',
							'ableblocks'
						) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Open in new tab', 'ableblocks' ) }
						checked={ opensInNewTab }
						onChange={ ( value ) =>
							setAttributes( { opensInNewTab: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<li { ...blockProps }>
				<span className="ableblocks-menu__item-row">
					<RichText
						identifier="label"
						tagName="span"
						className="ableblocks-menu__link"
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						placeholder={ __( 'Menu item…', 'ableblocks' ) }
						allowedFormats={ [] }
						withoutInteractiveFormatting
					/>
					{ hasChildren && (
						<span
							className="ableblocks-menu__submenu-indicator"
							aria-hidden="true"
						/>
					) }
				</span>

				<ul { ...innerBlocksProps } />
			</li>
		</>
	);
}
