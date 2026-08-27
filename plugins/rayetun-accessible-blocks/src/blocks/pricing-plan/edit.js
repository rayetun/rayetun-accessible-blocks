import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';

const FEATURES_TEMPLATE = [
	[
		'core/list',
		{},
		[
			[
				'core/list-item',
				{ content: __( 'First feature', 'rayetun-accessible-blocks' ) },
			],
			[
				'core/list-item',
				{
					content: __(
						'Second feature',
						'rayetun-accessible-blocks'
					),
				},
			],
		],
	],
];

export default function Edit( { attributes, setAttributes } ) {
	const {
		name,
		priceMonthly,
		priceAnnual,
		ctaLabel,
		ctaUrl,
		ctaNewTab,
		featured,
		badgeText,
	} = attributes;

	const blockProps = useBlockProps( {
		className: featured
			? 'ableblocks-pricing-plan is-featured'
			: 'ableblocks-pricing-plan',
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-pricing-plan__features' },
		{ template: FEATURES_TEMPLATE }
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Plan', 'rayetun-accessible-blocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Monthly price',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Enter the full price as you want it shown, e.g. "$9 / mo".',
							'rayetun-accessible-blocks'
						) }
						value={ priceMonthly }
						onChange={ ( value ) =>
							setAttributes( { priceMonthly: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Annual price',
							'rayetun-accessible-blocks'
						) }
						value={ priceAnnual }
						onChange={ ( value ) =>
							setAttributes( { priceAnnual: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Recommended plan',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Adds a text badge and a highlight — the badge means the recommendation is never conveyed by color alone.',
							'rayetun-accessible-blocks'
						) }
						checked={ featured }
						onChange={ ( value ) =>
							setAttributes( { featured: value } )
						}
					/>
					{ featured && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Badge text',
								'rayetun-accessible-blocks'
							) }
							value={ badgeText }
							onChange={ ( value ) =>
								setAttributes( { badgeText: value } )
							}
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __(
						'Call to action',
						'rayetun-accessible-blocks'
					) }
					initialOpen={ false }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Button label',
							'rayetun-accessible-blocks'
						) }
						value={ ctaLabel }
						onChange={ ( value ) =>
							setAttributes( { ctaLabel: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						type="url"
						label={ __(
							'Button URL',
							'rayetun-accessible-blocks'
						) }
						value={ ctaUrl }
						onChange={ ( value ) =>
							setAttributes( { ctaUrl: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Open in new tab',
							'rayetun-accessible-blocks'
						) }
						checked={ ctaNewTab }
						onChange={ ( value ) =>
							setAttributes( { ctaNewTab: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ featured && (
					<p className="ableblocks-pricing-plan__badge">
						{ badgeText }
					</p>
				) }
				<RichText
					tagName="h3"
					className="ableblocks-pricing-plan__name"
					value={ name }
					onChange={ ( value ) => setAttributes( { name: value } ) }
					placeholder={ __(
						'Plan name…',
						'rayetun-accessible-blocks'
					) }
					allowedFormats={ [] }
				/>
				<p className="ableblocks-pricing-plan__editor-prices">
					<span>
						{ __( 'Monthly:', 'rayetun-accessible-blocks' ) }{ ' ' }
						{ priceMonthly ||
							__( '(not set)', 'rayetun-accessible-blocks' ) }
					</span>
					<span>
						{ __( 'Annual:', 'rayetun-accessible-blocks' ) }{ ' ' }
						{ priceAnnual ||
							__( '(not set)', 'rayetun-accessible-blocks' ) }
					</span>
				</p>
				<div { ...innerBlocksProps } />
				<p className="ableblocks-pricing-plan__cta-preview">
					{ ctaLabel ||
						__( '(no button label)', 'rayetun-accessible-blocks' ) }
				</p>
			</div>
		</>
	);
}
