/**
 * Mega Menu — editor.
 *
 * The panel is only revealed while the item (or something inside it) is
 * selected. Authoring a nav where every mega panel is open at once is
 * unworkable, and auto-opening on hover in the canvas would fight the mouse.
 */

import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	SelectControl,
	RangeControl,
	Notice,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import { resolveTrigger } from './navigation-support';
import './editor.scss';

const PANEL_TEMPLATE = [
	[
		'core/columns',
		{},
		[
			[
				'core/column',
				{},
				[
					[
						'core/heading',
						{ level: 3, content: __( 'Column one', 'ableblocks' ) },
					],
					[ 'core/paragraph', {} ],
				],
			],
			[
				'core/column',
				{},
				[
					[
						'core/heading',
						{ level: 3, content: __( 'Column two', 'ableblocks' ) },
					],
					[ 'core/paragraph', {} ],
				],
			],
		],
	],
];

const RAIL_TEMPLATE = [
	[
		'ableblocks/mega-section',
		{ label: __( 'First category', 'ableblocks' ) },
	],
	[
		'ableblocks/mega-section',
		{ label: __( 'Second category', 'ableblocks' ) },
	],
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	context,
} ) {
	const {
		layout,
		railTitle,
		label,
		url,
		opensInNewTab,
		description,
		badgeText,
		panelWidth,
		panelAlign,
		panelMaxWidth,
		openAnimation,
		trigger,
		showIcon,
	} = attributes;

	const isRail = 'rail' === layout;

	const isOpen = useSelect(
		( select ) => {
			const { isBlockSelected, hasSelectedInnerBlock } =
				select( 'core/block-editor' );
			return (
				isBlockSelected( clientId ) ||
				hasSelectedInnerBlock( clientId, true )
			);
		},
		[ clientId ]
	);

	const blockProps = useBlockProps( {
		className: [
			'wp-block-navigation-item',
			'ableblocks-mega-menu',
			'has-child',
			`is-panel-${ panelWidth }`,
			`is-align-${ panelAlign }`,
			`is-layout-${ layout }`,
			isOpen ? 'is-open' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: isRail
				? 'ableblocks-mega-menu__panel-inner ableblocks-mega-menu__panes'
				: 'ableblocks-mega-menu__panel-inner',
		},
		{
			template: isRail ? RAIL_TEMPLATE : PANEL_TEMPLATE,
			templateLock: false,
			// In rail mode the panel's children ARE the categories; anything
			// else would have no rail button and never be reachable.
			allowedBlocks: isRail ? [ 'ableblocks/mega-section' ] : undefined,
			orientation: 'vertical',
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Menu item', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Link (optional)', 'ableblocks' ) }
						help={ __(
							'With a link, the label stays a link and the arrow becomes the toggle — the same as a core submenu.',
							'ableblocks'
						) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					{ !! url && (
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Open in new tab', 'ableblocks' ) }
							checked={ opensInNewTab }
							onChange={ ( value ) =>
								setAttributes( { opensInNewTab: value } )
							}
						/>
					) }
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Description', 'ableblocks' ) }
						value={ description }
						onChange={ ( value ) =>
							setAttributes( { description: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Badge', 'ableblocks' ) }
						help={ __(
							'Short text such as “New”. Read out by screen readers, so it is never colour-only.',
							'ableblocks'
						) }
						value={ badgeText }
						onChange={ ( value ) =>
							setAttributes( { badgeText: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show arrow icon', 'ableblocks' ) }
						checked={ showIcon }
						onChange={ ( value ) =>
							setAttributes( { showIcon: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Panel', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Layout', 'ableblocks' ) }
						help={
							isRail
								? __(
										'Categories on the left, their content beside them. Arrow keys move between categories and the content follows — for mouse and keyboard alike.',
										'ableblocks'
								  )
								: __(
										'One panel of blocks. Switch to a category rail for a multi-column mega menu.',
										'ableblocks'
								  )
						}
						value={ layout }
						options={ [
							{
								label: __( 'Single panel', 'ableblocks' ),
								value: 'panel',
							},
							{
								label: __( 'Category rail', 'ableblocks' ),
								value: 'rail',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					{ isRail && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Rail heading', 'ableblocks' ) }
							help={ __(
								'Optional, e.g. “Solutions”. Also names the category list for screen readers.',
								'ableblocks'
							) }
							value={ railTitle }
							onChange={ ( value ) =>
								setAttributes( { railTitle: value } )
							}
						/>
					) }
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Width', 'ableblocks' ) }
						value={ panelWidth }
						options={ [
							{
								label: __( 'Fit content', 'ableblocks' ),
								value: 'content',
							},
							{
								label: __( 'Match navigation', 'ableblocks' ),
								value: 'nav',
							},
							{
								label: __( 'Wide', 'ableblocks' ),
								value: 'wide',
							},
							{
								label: __( 'Full width', 'ableblocks' ),
								value: 'full',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { panelWidth: value } )
						}
					/>
					{ 'content' === panelWidth && (
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Alignment', 'ableblocks' ) }
							value={ panelAlign }
							options={ [
								{
									label: __( 'Start', 'ableblocks' ),
									value: 'start',
								},
								{
									label: __( 'Center', 'ableblocks' ),
									value: 'center',
								},
								{
									label: __( 'End', 'ableblocks' ),
									value: 'end',
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { panelAlign: value } )
							}
						/>
					) }
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Maximum width (px)', 'ableblocks' ) }
						help={ __( '0 uses the default.', 'ableblocks' ) }
						min={ 0 }
						max={ 2400 }
						step={ 20 }
						value={ panelMaxWidth }
						onChange={ ( value ) =>
							setAttributes( { panelMaxWidth: value || 0 } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Open animation', 'ableblocks' ) }
						help={ __(
							'Skipped automatically for visitors who ask for reduced motion.',
							'ableblocks'
						) }
						value={ openAnimation }
						options={ [
							{
								label: __( 'None', 'ableblocks' ),
								value: 'none',
							},
							{
								label: __( 'Fade', 'ableblocks' ),
								value: 'fade',
							},
							{
								label: __( 'Slide', 'ableblocks' ),
								value: 'slide',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { openAnimation: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Opens on', 'ableblocks' ) }
						value={ trigger }
						options={ [
							{
								label: __(
									'Match the Navigation block',
									'ableblocks'
								),
								value: 'inherit',
							},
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
							setAttributes( { trigger: value } )
						}
					/>
					{ /* Say what will actually happen, not what we default to. */ }
					{ 'hover' ===
						resolveTrigger(
							trigger,
							context?.openSubmenusOnClick
						) && (
						<Notice status="info" isDismissible={ false }>
							{ __(
								'Hover is an enhancement only — the toggle stays a real button, so click, Enter and Space always open the panel.',
								'ableblocks'
							) }
						</Notice>
					) }
				</PanelBody>
			</InspectorControls>

			<li { ...blockProps }>
				<span className="wp-block-navigation-item__content ableblocks-mega-menu__toggle">
					<RichText
						identifier="label"
						tagName="span"
						className="wp-block-navigation-item__label"
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						placeholder={ __( 'Menu item…', 'ableblocks' ) }
						allowedFormats={ [] }
					/>
					{ !! badgeText && (
						<span className="ableblocks-mega-menu__badge">
							{ badgeText }
						</span>
					) }
				</span>

				{ isOpen && (
					<div className="ableblocks-mega-menu__panel">
						<div { ...innerBlocksProps } />
					</div>
				) }
			</li>
		</>
	);
}
