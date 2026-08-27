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
						{
							level: 3,
							content: __(
								'Column one',
								'rayetun-accessible-blocks'
							),
						},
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
						{
							level: 3,
							content: __(
								'Column two',
								'rayetun-accessible-blocks'
							),
						},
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
		{ label: __( 'First category', 'rayetun-accessible-blocks' ) },
	],
	[
		'ableblocks/mega-section',
		{ label: __( 'Second category', 'rayetun-accessible-blocks' ) },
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
				<PanelBody
					title={ __( 'Menu item', 'rayetun-accessible-blocks' ) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Link (optional)',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'With a link, the label stays a link and the arrow becomes the toggle — the same as a core submenu.',
							'rayetun-accessible-blocks'
						) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					{ !! url && (
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Open in new tab',
								'rayetun-accessible-blocks'
							) }
							checked={ opensInNewTab }
							onChange={ ( value ) =>
								setAttributes( { opensInNewTab: value } )
							}
						/>
					) }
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
							'Short text such as “New”. Read out by screen readers, so it is never colour-only.',
							'rayetun-accessible-blocks'
						) }
						value={ badgeText }
						onChange={ ( value ) =>
							setAttributes( { badgeText: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show arrow icon',
							'rayetun-accessible-blocks'
						) }
						checked={ showIcon }
						onChange={ ( value ) =>
							setAttributes( { showIcon: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Panel', 'rayetun-accessible-blocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Layout', 'rayetun-accessible-blocks' ) }
						help={
							isRail
								? __(
										'Categories on the left, their content beside them. Arrow keys move between categories and the content follows — for mouse and keyboard alike.',
										'rayetun-accessible-blocks'
								  )
								: __(
										'One panel of blocks. Switch to a category rail for a multi-column mega menu.',
										'rayetun-accessible-blocks'
								  )
						}
						value={ layout }
						options={ [
							{
								label: __(
									'Single panel',
									'rayetun-accessible-blocks'
								),
								value: 'panel',
							},
							{
								label: __(
									'Category rail',
									'rayetun-accessible-blocks'
								),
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
							label={ __(
								'Rail heading',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Optional, e.g. “Solutions”. Also names the category list for screen readers.',
								'rayetun-accessible-blocks'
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
						label={ __( 'Width', 'rayetun-accessible-blocks' ) }
						value={ panelWidth }
						options={ [
							{
								label: __(
									'Fit content',
									'rayetun-accessible-blocks'
								),
								value: 'content',
							},
							{
								label: __(
									'Match navigation',
									'rayetun-accessible-blocks'
								),
								value: 'nav',
							},
							{
								label: __(
									'Wide',
									'rayetun-accessible-blocks'
								),
								value: 'wide',
							},
							{
								label: __(
									'Full width',
									'rayetun-accessible-blocks'
								),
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
							label={ __(
								'Alignment',
								'rayetun-accessible-blocks'
							) }
							value={ panelAlign }
							options={ [
								{
									label: __(
										'Start',
										'rayetun-accessible-blocks'
									),
									value: 'start',
								},
								{
									label: __(
										'Center',
										'rayetun-accessible-blocks'
									),
									value: 'center',
								},
								{
									label: __(
										'End',
										'rayetun-accessible-blocks'
									),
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
						label={ __(
							'Maximum width (px)',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'0 uses the default.',
							'rayetun-accessible-blocks'
						) }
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
						label={ __(
							'Open animation',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Skipped automatically for visitors who ask for reduced motion.',
							'rayetun-accessible-blocks'
						) }
						value={ openAnimation }
						options={ [
							{
								label: __(
									'None',
									'rayetun-accessible-blocks'
								),
								value: 'none',
							},
							{
								label: __(
									'Fade',
									'rayetun-accessible-blocks'
								),
								value: 'fade',
							},
							{
								label: __(
									'Slide',
									'rayetun-accessible-blocks'
								),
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
						label={ __( 'Opens on', 'rayetun-accessible-blocks' ) }
						value={ trigger }
						options={ [
							{
								label: __(
									'Match the Navigation block',
									'rayetun-accessible-blocks'
								),
								value: 'inherit',
							},
							{
								label: __(
									'Click',
									'rayetun-accessible-blocks'
								),
								value: 'click',
							},
							{
								label: __(
									'Hover',
									'rayetun-accessible-blocks'
								),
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
								'rayetun-accessible-blocks'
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
						placeholder={ __(
							'Menu item…',
							'rayetun-accessible-blocks'
						) }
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
