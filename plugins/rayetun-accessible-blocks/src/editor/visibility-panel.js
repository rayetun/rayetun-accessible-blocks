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
	BaseControl,
	Dropdown,
	DateTimePicker,
	Button,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * A short, readable label for a stored date/time string.
 *
 * @param {string} iso The value from DateTimePicker.
 * @return {string} A short local date-time, or the raw value if unparseable.
 */
function formatShort( iso ) {
	const d = new Date( iso );
	if ( Number.isNaN( d.getTime() ) ) {
		return iso;
	}
	return d.toLocaleString( undefined, {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
	} );
}

import {
	VISIBILITY_ATTRIBUTE,
	RULES,
	ruleOptions,
	hasRule,
	hasSchedule,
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
 * One end of the schedule window — a date/time picked in a popover, with a
 * clear button once set. Mirrors core's "Publish" date pattern so the picker
 * gets full width instead of being cramped in the sidebar.
 *
 * @param {Object}   props          Field props.
 * @param {string}   props.label    Visible label.
 * @param {string}   props.value    Current ISO date string, or ''.
 * @param {Function} props.onChange Called with the new value ('' to clear).
 * @return {Element} The field.
 */
function ScheduleField( { label, value, onChange } ) {
	return (
		<BaseControl
			__nextHasNoMarginBottom
			className="ableblocks-visibility__schedule-field"
		>
			<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
			<div className="ableblocks-visibility__schedule-row">
				<Dropdown
					popoverProps={ { placement: 'bottom-start' } }
					renderToggle={ ( { isOpen, onToggle } ) => (
						<Button
							variant="secondary"
							onClick={ onToggle }
							aria-expanded={ isOpen }
							__next40pxDefaultSize
						>
							{ value
								? formatShort( value )
								: __( 'Not set', 'rayetun-accessible-blocks' ) }
						</Button>
					) }
					renderContent={ () => (
						<DateTimePicker
							currentDate={ value || undefined }
							onChange={ ( v ) => onChange( v ) }
							is12Hour
						/>
					) }
				/>
				{ value && (
					<Button
						variant="tertiary"
						onClick={ () => onChange( '' ) }
						__next40pxDefaultSize
					>
						{ __( 'Clear', 'rayetun-accessible-blocks' ) }
					</Button>
				) }
			</div>
		</BaseControl>
	);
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
	const schedule = visibility?.schedule || {};
	const available = getRoles();

	// Merge, so setting one condition never wipes another (audience + schedule
	// coexist).
	const setPart = ( part ) => setVisibility( { ...visibility, ...part } );

	const toggleRole = ( slug, checked ) => {
		const next = checked
			? [ ...roles, slug ]
			: roles.filter( ( item ) => item !== slug );
		setPart( { roles: next } );
	};

	const setSchedule = ( key, value ) => {
		const next = { ...schedule, [ key ]: value || '' };
		// Drop the whole thing when both bounds are cleared, so the block markup
		// stays clean.
		setPart( {
			schedule: next.start || next.end ? next : undefined,
		} );
	};

	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Visibility', 'rayetun-accessible-blocks' ) }
				initialOpen={ false }
			>
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __(
						'Show this block to',
						'rayetun-accessible-blocks'
					) }
					help={ __(
						'Hidden blocks are removed on the server, so screen readers and search engines see the same page a visitor does — not hidden with CSS.',
						'rayetun-accessible-blocks'
					) }
					value={ rule }
					options={ ruleOptions() }
					onChange={ ( value ) => setPart( { rule: value } ) }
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
							<p>
								{ __(
									'No roles available.',
									'rayetun-accessible-blocks'
								) }
							</p>
						) }
						{ ! roles.length && (
							<p className="ableblocks-visibility__hint">
								{ __(
									'No roles selected yet — the block stays visible to everyone until you choose at least one.',
									'rayetun-accessible-blocks'
								) }
							</p>
						) }
					</div>
				) }

				<BaseControl
					__nextHasNoMarginBottom
					className="ableblocks-visibility__schedule"
				>
					<BaseControl.VisualLabel>
						{ __( 'Schedule', 'rayetun-accessible-blocks' ) }
					</BaseControl.VisualLabel>
					<ScheduleField
						label={ __( 'Show from', 'rayetun-accessible-blocks' ) }
						value={ schedule.start }
						onChange={ ( v ) => setSchedule( 'start', v ) }
					/>
					<ScheduleField
						label={ __(
							'Show until',
							'rayetun-accessible-blocks'
						) }
						value={ schedule.end }
						onChange={ ( v ) => setSchedule( 'end', v ) }
					/>
					<p className="ableblocks-visibility__hint">
						{ __(
							'Times use the site’s timezone. Leave a field empty for no bound.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</BaseControl>

				{ hasRule( visibility ) && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'This controls presentation, not access. The hidden text still exists in the post, so it can surface in site search or an export. Don’t use it to protect private content.',
							'rayetun-accessible-blocks'
						) }
					</Notice>
				) }

				{ hasSchedule( visibility ) && (
					<Notice status="info" isDismissible={ false }>
						{ __(
							'With a page cache, a scheduled change can take until the cache refreshes to appear or disappear — purge the cache to apply it right away.',
							'rayetun-accessible-blocks'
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
