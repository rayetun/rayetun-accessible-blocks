import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, RadioControl } from '@wordpress/components';

const ALLOWED_BLOCKS = [ 'ableblocks/pricing-plan' ];
const TEMPLATE = [
	[
		'ableblocks/pricing-plan',
		{
			name: 'Starter',
			priceMonthly: '$9 / mo',
			priceAnnual: '$90 / yr',
			ctaLabel: 'Choose Starter',
		},
	],
	[
		'ableblocks/pricing-plan',
		{
			name: 'Pro',
			priceMonthly: '$19 / mo',
			priceAnnual: '$190 / yr',
			ctaLabel: 'Choose Pro',
			featured: true,
		},
	],
];

export default function Edit( { attributes, setAttributes } ) {
	const { ariaLabel, monthlyLabel, annualLabel, defaultBilling } = attributes;

	const blockProps = useBlockProps( {
		className: 'ableblocks-pricing-table',
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ableblocks-pricing-table__plans' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			orientation: 'horizontal',
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Pricing table settings', 'ableblocks' ) }
				>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Accessible label', 'ableblocks' ) }
						help={ __(
							'Names this pricing group for screen readers, e.g. "Subscription plans".',
							'ableblocks'
						) }
						value={ ariaLabel }
						onChange={ ( value ) =>
							setAttributes( { ariaLabel: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Monthly label', 'ableblocks' ) }
						value={ monthlyLabel }
						onChange={ ( value ) =>
							setAttributes( { monthlyLabel: value } )
						}
					/>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Annual label', 'ableblocks' ) }
						value={ annualLabel }
						onChange={ ( value ) =>
							setAttributes( { annualLabel: value } )
						}
					/>
					<RadioControl
						label={ __( 'Show by default', 'ableblocks' ) }
						selected={ defaultBilling }
						options={ [
							{
								label: __( 'Monthly prices', 'ableblocks' ),
								value: 'monthly',
							},
							{
								label: __( 'Annual prices', 'ableblocks' ),
								value: 'annual',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { defaultBilling: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div
					className="ableblocks-pricing-table__billing"
					aria-hidden="true"
				>
					<span className="ableblocks-pricing-table__option is-selected">
						{ monthlyLabel }
					</span>
					<span className="ableblocks-pricing-table__option">
						{ annualLabel }
					</span>
				</div>
				<p className="ableblocks-pricing-table__editor-note">
					{ __(
						'The monthly/annual toggle and price switching preview on the published page. Both prices are editable in each plan.',
						'ableblocks'
					) }
				</p>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
