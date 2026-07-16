/**
 * Conditional Display — editor extension.
 *
 * Adds a Visibility panel to every block. The rule is stored as a block
 * attribute and evaluated *server-side* at render time (ADR-001), so hidden
 * content is never emitted — this UI only records the author's intent.
 */

import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	CheckboxControl,
	Notice,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import {
	VISIBILITY_ATTRIBUTE,
	RULES,
	ruleOptions,
	hasRule,
	describeRule,
} from './visibility';

/**
 * Roles are localised from PHP (wp_roles()) — the editor has no REST route
 * that lists them.
 *
 * @return {Array<{value: string, label: string}>} Role options.
 */
function getRoles() {
	return window.ableblocksEditorData?.roles || [];
}

function roleLabelMap() {
	return getRoles().reduce( ( map, role ) => {
		map[ role.value ] = role.label;
		return map;
	}, {} );
}

/**
 * Give every block type the visibility attribute.
 *
 * @param {Object} settings Block type settings.
 * @return {Object} Settings with the attribute added.
 */
function addAttribute( settings ) {
	if ( ! settings?.attributes ) {
		return settings;
	}
	return {
		...settings,
		attributes: {
			...settings.attributes,
			[ VISIBILITY_ATTRIBUTE ]: {
				type: 'object',
				default: { rule: RULES.ALL, roles: [] },
			},
		},
	};
}

/**
 * The Visibility inspector panel.
 *
 * @param {Object}   props               Panel props.
 * @param {Object}   props.visibility    Current visibility attribute.
 * @param {Function} props.setVisibility Setter.
 */
function VisibilityPanel( { visibility, setVisibility } ) {
	const rule = visibility?.rule || RULES.ALL;
	const roles = visibility?.roles || [];
	const available = getRoles();

	const toggleRole = ( slug, checked ) => {
		const next = checked
			? [ ...roles, slug ]
			: roles.filter( ( item ) => item !== slug );
		setVisibility( { rule, roles: next } );
	};

	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Visibility', 'ableblocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Show this block to', 'ableblocks' ) }
					help={ __(
						'Hidden blocks are removed on the server, so screen readers and search engines see the same page a visitor does — not hidden with CSS.',
						'ableblocks'
					) }
					value={ rule }
					options={ ruleOptions() }
					onChange={ ( value ) =>
						setVisibility( { rule: value, roles } )
					}
				/>

				{ RULES.ROLES === rule && (
					<div className="ableblocks-visibility__roles">
						{ available.length ? (
							available.map( ( role ) => (
								<CheckboxControl
									__nextHasNoMarginBottom
									key={ role.value }
									label={ role.label }
									checked={ roles.includes( role.value ) }
									onChange={ ( checked ) =>
										toggleRole( role.value, checked )
									}
								/>
							) )
						) : (
							<p>{ __( 'No roles available.', 'ableblocks' ) }</p>
						) }
						{ ! roles.length && (
							<p className="ableblocks-visibility__hint">
								{ __(
									'No roles selected yet — the block stays visible to everyone until you choose at least one.',
									'ableblocks'
								) }
							</p>
						) }
					</div>
				) }

				{ hasRule( visibility ) && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'This controls presentation, not access. The hidden text still exists in the post, so it can surface in site search or an export. Don’t use it to protect private content.',
							'ableblocks'
						) }
					</Notice>
				) }
			</PanelBody>
		</InspectorControls>
	);
}

const withVisibilityPanel = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		// Only blocks that received the attribute (i.e. real, registered
		// blocks) get the panel, so hooks stay consistent.
		const supported =
			props.attributes &&
			Object.prototype.hasOwnProperty.call(
				props.attributes,
				VISIBILITY_ATTRIBUTE
			);

		if ( ! supported ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				<VisibilityPanel
					visibility={ props.attributes[ VISIBILITY_ATTRIBUTE ] }
					setVisibility={ ( value ) =>
						props.setAttributes( {
							[ VISIBILITY_ATTRIBUTE ]: value,
						} )
					}
				/>
			</>
		);
	},
	'withVisibilityPanel'
);

/**
 * Mark conditionally-shown blocks in the canvas, so a rule set once is still
 * obvious weeks later without opening the sidebar.
 */
const withVisibilityIndicator = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const visibility = props.attributes?.[ VISIBILITY_ATTRIBUTE ];
		if ( ! hasRule( visibility ) ) {
			return <BlockListBlock { ...props } />;
		}
		return (
			<BlockListBlock
				{ ...props }
				className={ [ props.className, 'ableblocks-is-conditional' ]
					.filter( Boolean )
					.join( ' ' ) }
				wrapperProps={ {
					...props.wrapperProps,
					'data-ableblocks-visibility': describeRule(
						visibility,
						roleLabelMap()
					),
				} }
			/>
		);
	},
	'withVisibilityIndicator'
);

/**
 * Register the Conditional Display editor extension.
 *
 * @return {void}
 */
export function registerVisibilityExtension() {
	addFilter(
		'blocks.registerBlockType',
		'ableblocks/visibility-attribute',
		addAttribute
	);
	addFilter(
		'editor.BlockEdit',
		'ableblocks/visibility-panel',
		withVisibilityPanel
	);
	addFilter(
		'editor.BlockListBlock',
		'ableblocks/visibility-indicator',
		withVisibilityIndicator
	);
}
