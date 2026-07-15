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
				{ content: __( 'First feature', 'ableblocks' ) },
			],
			[
				'core/list-item',
				{ content: __( 'Second feature', 'ableblocks' ) },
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
				<PanelBody title={ __( 'Plan', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Monthly price', 'ableblocks' ) }
						help={ __(
							'Enter the full price as you want it shown, e.g. "$9 / mo".',
							'ableblocks'
						) }
						value={ priceMonthly }
						onChange={ ( value ) =>
							setAttributes( { priceMonthly: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Annual price', 'ableblocks' ) }
						value={ priceAnnual }
						onChange={ ( value ) =>
							setAttributes( { priceAnnual: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Recommended plan', 'ableblocks' ) }
						help={ __(
							'Adds a text badge and a highlight — the badge means the recommendation is never conveyed by color alone.',
							'ableblocks'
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
							label={ __( 'Badge text', 'ableblocks' ) }
							value={ badgeText }
							onChange={ ( value ) =>
								setAttributes( { badgeText: value } )
							}
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Call to action', 'ableblocks' ) }
					initialOpen={ false }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Button label', 'ableblocks' ) }
						value={ ctaLabel }
						onChange={ ( value ) =>
							setAttributes( { ctaLabel: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						type="url"
						label={ __( 'Button URL', 'ableblocks' ) }
						value={ ctaUrl }
						onChange={ ( value ) =>
							setAttributes( { ctaUrl: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Open in new tab', 'ableblocks' ) }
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
					placeholder={ __( 'Plan name…', 'ableblocks' ) }
					allowedFormats={ [] }
				/>
				<p className="ableblocks-pricing-plan__editor-prices">
					<span>
						{ __( 'Monthly:', 'ableblocks' ) }{ ' ' }
						{ priceMonthly || __( '(not set)', 'ableblocks' ) }
					</span>
					<span>
						{ __( 'Annual:', 'ableblocks' ) }{ ' ' }
						{ priceAnnual || __( '(not set)', 'ableblocks' ) }
					</span>
				</p>
				<div { ...innerBlocksProps } />
				<p className="ableblocks-pricing-plan__cta-preview">
					{ ctaLabel || __( '(no button label)', 'ableblocks' ) }
				</p>
			</div>
		</>
	);
}
