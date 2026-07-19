import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	useSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	DateTimePicker,
	SelectControl,
	ToggleControl,
	TextControl,
	BaseControl,
	ColorPalette,
	Dropdown,
	Button,
	Notice,
} from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';

const UNIT_KEYS = [ 'days', 'hours', 'minutes', 'seconds' ];

/**
 * A readable label for the date toggle button.
 *
 * @param {string} iso The stored date string (from DateTimePicker).
 * @return {string} A localized "Jun 15, 2027, 6:30 PM"-style label.
 */
function formatTarget( iso ) {
	const date = new Date( iso );
	if ( isNaN( date.getTime() ) ) {
		return iso;
	}
	return date.toLocaleString( undefined, {
		dateStyle: 'medium',
		timeStyle: 'short',
	} );
}

const DEFAULT_LABELS = {
	days: __( 'Days', 'ableblocks' ),
	hours: __( 'Hours', 'ableblocks' ),
	minutes: __( 'Minutes', 'ableblocks' ),
	seconds: __( 'Seconds', 'ableblocks' ),
};

/**
 * A readable foreground (#111 or #fff) for a hex background, so the Solid
 * preview matches render.php's auto-contrast.
 *
 * @param {string} hex A #rgb or #rrggbb colour.
 * @return {string} '#111111' or '#ffffff'.
 */
function readableOn( hex ) {
	let h = String( hex || '' ).replace( '#', '' );
	if ( h.length === 3 ) {
		h = h[ 0 ] + h[ 0 ] + h[ 1 ] + h[ 1 ] + h[ 2 ] + h[ 2 ];
	}
	if ( h.length !== 6 ) {
		return '#ffffff';
	}
	const r = parseInt( h.slice( 0, 2 ), 16 );
	const g = parseInt( h.slice( 2, 4 ), 16 );
	const b = parseInt( h.slice( 4, 6 ), 16 );
	return ( r * 299 + g * 587 + b * 114 ) / 1000 >= 140
		? '#111111'
		: '#ffffff';
}

/**
 * Split a positive millisecond remainder into padded d/h/m/s.
 *
 * @param {number} ms Milliseconds remaining (clamped at 0).
 * @return {Object} { days, hours, minutes, seconds } as strings.
 */
function splitRemaining( ms ) {
	const total = Math.max( 0, Math.floor( ms / 1000 ) );
	const pad = ( n ) => String( n ).padStart( 2, '0' );
	return {
		days: String( Math.floor( total / 86400 ) ),
		hours: pad( Math.floor( ( total % 86400 ) / 3600 ) ),
		minutes: pad( Math.floor( ( total % 3600 ) / 60 ) ),
		seconds: pad( total % 60 ),
	};
}

/**
 * The Countdown editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		targetDate,
		preset,
		size,
		accentColor,
		heading,
		showDays,
		showHours,
		showMinutes,
		showSeconds,
		labelDays,
		labelHours,
		labelMinutes,
		labelSeconds,
		expiryAction,
		expiryMessage,
	} = attributes;

	const [ palette ] = useSettings( 'color.palette' );
	const blockProps = useBlockProps( {
		className: `ableblocks-countdown is-preset-${ preset } is-size-${ size }`,
	} );

	// A live (ticking) preview, so the block feels real while editing.
	const [ now, setNow ] = useState( Date.now() );
	useEffect( () => {
		const id = setInterval( () => setNow( Date.now() ), 1000 );
		return () => clearInterval( id );
	}, [] );

	const targetMs = targetDate ? new Date( targetDate ).getTime() : 0;
	const remaining = targetMs ? targetMs - now : 0;
	const values = splitRemaining( remaining );
	const isPast = Boolean( targetMs ) && remaining <= 0;

	const shown = {
		days: showDays,
		hours: showHours,
		minutes: showMinutes,
		seconds: showSeconds,
	};
	const labels = {
		days: labelDays || DEFAULT_LABELS.days,
		hours: labelHours || DEFAULT_LABELS.hours,
		minutes: labelMinutes || DEFAULT_LABELS.minutes,
		seconds: labelSeconds || DEFAULT_LABELS.seconds,
	};
	const visibleUnits = UNIT_KEYS.filter( ( k ) => shown[ k ] );

	const accentStyle =
		preset === 'solid' && accentColor
			? {
					'--ableblocks-countdown-accent': accentColor,
					'--ableblocks-countdown-accent-fg':
						readableOn( accentColor ),
			  }
			: undefined;

	const setLabel = ( key ) => ( value ) =>
		setAttributes( {
			[ `label${ key[ 0 ].toUpperCase() }${ key.slice( 1 ) }` ]: value,
		} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Countdown', 'ableblocks' ) }>
					<BaseControl __nextHasNoMarginBottom>
						<BaseControl.VisualLabel>
							{ __( 'Counts down to', 'ableblocks' ) }
						</BaseControl.VisualLabel>
						{ /* The picker opens in a popover — core's own "Publish"
						     date pattern — so it gets full width instead of being
						     cramped (and misaligned) inside the narrow sidebar. */ }
						<Dropdown
							className="ableblocks-countdown__date-toggle"
							popoverProps={ { placement: 'bottom-start' } }
							renderToggle={ ( { isOpen, onToggle } ) => (
								<Button
									variant="secondary"
									onClick={ onToggle }
									aria-expanded={ isOpen }
									__next40pxDefaultSize
								>
									{ targetDate
										? formatTarget( targetDate )
										: __(
												'Set date & time',
												'ableblocks'
										  ) }
								</Button>
							) }
							renderContent={ () => (
								<DateTimePicker
									currentDate={ targetDate || undefined }
									onChange={ ( value ) =>
										setAttributes( { targetDate: value } )
									}
									is12Hour
								/>
							) }
						/>
					</BaseControl>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Heading (optional)', 'ableblocks' ) }
						help={ __(
							'Shown above the timer, and used in the screen-reader text.',
							'ableblocks'
						) }
						value={ heading }
						onChange={ ( value ) =>
							setAttributes( { heading: value } )
						}
					/>
					<p className="ableblocks-countdown__units-legend">
						{ __( 'Units to show', 'ableblocks' ) }
					</p>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ DEFAULT_LABELS.days }
						checked={ showDays }
						onChange={ ( value ) =>
							setAttributes( { showDays: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ DEFAULT_LABELS.hours }
						checked={ showHours }
						onChange={ ( value ) =>
							setAttributes( { showHours: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ DEFAULT_LABELS.minutes }
						checked={ showMinutes }
						onChange={ ( value ) =>
							setAttributes( { showMinutes: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ DEFAULT_LABELS.seconds }
						checked={ showSeconds }
						onChange={ ( value ) =>
							setAttributes( { showSeconds: value } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Style', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Preset', 'ableblocks' ) }
						value={ preset }
						options={ [
							{
								label: __( 'Cards', 'ableblocks' ),
								value: 'cards',
							},
							{
								label: __( 'Solid', 'ableblocks' ),
								value: 'solid',
							},
							{
								label: __( 'Minimal', 'ableblocks' ),
								value: 'minimal',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { preset: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Size', 'ableblocks' ) }
						value={ size }
						options={ [
							{
								label: __( 'Small', 'ableblocks' ),
								value: 'small',
							},
							{
								label: __( 'Medium', 'ableblocks' ),
								value: 'medium',
							},
							{
								label: __( 'Large', 'ableblocks' ),
								value: 'large',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { size: value } )
						}
					/>
					{ preset === 'solid' && (
						<BaseControl
							__nextHasNoMarginBottom
							help={ __(
								'The digit text is auto-set to black or white for contrast.',
								'ableblocks'
							) }
						>
							<BaseControl.VisualLabel>
								{ __( 'Accent color', 'ableblocks' ) }
							</BaseControl.VisualLabel>
							<ColorPalette
								colors={ palette || [] }
								value={ accentColor }
								onChange={ ( value ) =>
									setAttributes( {
										accentColor: value || '',
									} )
								}
								enableAlpha={ false }
							/>
						</BaseControl>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'When it ends', 'ableblocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'At zero', 'ableblocks' ) }
						value={ expiryAction }
						options={ [
							{
								label: __( 'Show a message', 'ableblocks' ),
								value: 'message',
							},
							{
								label: __( 'Hide the countdown', 'ableblocks' ),
								value: 'hide',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { expiryAction: value } )
						}
					/>
					{ expiryAction === 'message' && (
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'End message', 'ableblocks' ) }
							value={ expiryMessage }
							placeholder={ __(
								'This countdown has ended.',
								'ableblocks'
							) }
							onChange={ ( value ) =>
								setAttributes( { expiryMessage: value } )
							}
						/>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Unit labels', 'ableblocks' ) }
					initialOpen={ false }
				>
					{ UNIT_KEYS.map( ( key ) => (
						<TextControl
							key={ key }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ DEFAULT_LABELS[ key ] }
							value={
								attributes[
									`label${ key[ 0 ].toUpperCase() }${ key.slice(
										1
									) }`
								]
							}
							placeholder={ DEFAULT_LABELS[ key ] }
							onChange={ setLabel( key ) }
						/>
					) ) }
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ heading && (
					<div className="ableblocks-countdown__heading">
						{ heading }
					</div>
				) }
				<div
					className="ableblocks-countdown__timer"
					style={ accentStyle }
				>
					{ visibleUnits.map( ( key ) => (
						<div
							key={ key }
							className={ `ableblocks-countdown__unit ableblocks-countdown__unit--${ key }` }
						>
							<span className="ableblocks-countdown__number">
								{ values[ key ] }
							</span>
							<span className="ableblocks-countdown__label">
								{ labels[ key ] }
							</span>
						</div>
					) ) }
				</div>

				{ ! targetDate && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Pick a date and time for the countdown to count down to.',
							'ableblocks'
						) }
					</Notice>
				) }
				{ isPast && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'This date is in the past, so the countdown is already finished.',
							'ableblocks'
						) }
					</Notice>
				) }
			</div>
		</>
	);
}
