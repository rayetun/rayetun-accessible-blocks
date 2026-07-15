import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, RadioControl } from '@wordpress/components';

const ALLOWED_BLOCKS = [ 'ableblocks/menu-item' ];
const TEMPLATE = [
	[ 'ableblocks/menu-item', { label: 'Home', url: '/' } ],
	[
		'ableblocks/menu-item',
		{ label: 'About', url: '/about' },
		[
			[
				'ableblocks/menu-item',
				{ label: 'Our team', url: '/about/team' },
			],
			[
				'ableblocks/menu-item',
				{ label: 'Careers', url: '/about/careers' },
			],
		],
	],
	[ 'ableblocks/menu-item', { label: 'Contact', url: '/contact' } ],
];

export default function Edit( { attributes, setAttributes } ) {
	const { ariaLabel, submenuTrigger } = attributes;

	const blockProps = useBlockProps( { className: 'ableblocks-menu' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-menu__list', role: 'list' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			orientation: 'horizontal',
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Menu settings', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Accessible label', 'ableblocks' ) }
						help={ __(
							'Names this navigation landmark for screen readers, e.g. "Main" or "Footer". Required when a page has more than one nav.',
							'ableblocks'
						) }
						value={ ariaLabel }
						onChange={ ( value ) =>
							setAttributes( { ariaLabel: value } )
						}
					/>
					<RadioControl
						label={ __( 'Open submenus on', 'ableblocks' ) }
						help={ __(
							'Keyboard users always toggle submenus with Enter or Space regardless of this setting.',
							'ableblocks'
						) }
						selected={ submenuTrigger }
						options={ [
							{
								label: __( 'Click', 'ableblocks' ),
								value: 'click',
							},
							{
								label: __( 'Hover', 'ableblocks' ),
								value: 'hover',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { submenuTrigger: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<nav { ...blockProps } aria-label={ ariaLabel }>
				<ul { ...innerBlocksProps } />
			</nav>
		</>
	);
}
