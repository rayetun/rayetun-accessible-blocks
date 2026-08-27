/**
 * Email reports — a scheduled summary of the *stored* scan.
 *
 * The copy is careful about one thing: this does not run a new scan. Scanning
 * needs a browser (axe needs real layout), so a scheduled job can only report
 * what the last scan found — and the screen says when that was.
 *
 * Off by default; the site owner turns it on and picks the address.
 */

import { __, sprintf } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import {
	ToggleControl,
	SelectControl,
	TextControl,
	Button,
} from '@wordpress/components';

import { fetchEmailReport, saveEmailReport } from './api';

/**
 * What we can honestly say about the stored scan.
 *
 * The date and the count are separate facts: results stored before the plugin
 * recorded a scan date have a count but no date, and "nothing has been scanned
 * yet" would be a plain lie in that case.
 *
 * @param {string} lastScanned Formatted scan date, or ''.
 * @param {number} count       Number of posts with stored results.
 * @return {string} A sentence for the caveat box.
 */
function lastScannedNote( lastScanned, count ) {
	if ( lastScanned ) {
		return sprintf(
			/* translators: %s: date and time of the last scan. */
			__( 'Last scan: %s.', 'rayetun-accessible-blocks' ),
			lastScanned
		);
	}
	if ( count > 0 ) {
		return sprintf(
			/* translators: %d: number of pages with stored results. */
			__(
				'%d pages have stored results, but the scan date was not recorded — re-scan to start tracking it.',
				'rayetun-accessible-blocks'
			),
			count
		);
	}
	return __(
		'Nothing has been scanned yet — run a scan from the Overview first.',
		'rayetun-accessible-blocks'
	);
}

/**
 * @return {Element} The email-reports settings view.
 */
export default function EmailReports() {
	const [ settings, setSettings ] = useState( null );
	const [ nextRun, setNextRun ] = useState( '' );
	const [ lastScanned, setLastScanned ] = useState( '' );
	const [ scannedCount, setScannedCount ] = useState( 0 );
	const [ saving, setSaving ] = useState( false );
	const [ status, setStatus ] = useState( '' );

	useEffect( () => {
		fetchEmailReport().then( ( data ) => {
			setSettings( data.settings );
			setNextRun( data.nextRun || '' );
			setLastScanned( data.lastScanned || '' );
			setScannedCount( data.scannedCount || 0 );
		} );
	}, [] );

	const change = ( key, value ) => {
		setSettings( ( prev ) => ( { ...prev, [ key ]: value } ) );
		setStatus( '' );
	};

	const save = () => {
		setSaving( true );
		saveEmailReport( settings )
			.then( ( data ) => {
				setSettings( data.settings );
				setNextRun( data.nextRun || '' );
				setStatus(
					__( 'Settings saved.', 'rayetun-accessible-blocks' )
				);
			} )
			.catch( () => {
				setStatus(
					__(
						'Could not save those settings.',
						'rayetun-accessible-blocks'
					)
				);
			} )
			.finally( () => setSaving( false ) );
	};

	if ( ! settings ) {
		return (
			<div className="ableblocks-dash__card">
				{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
			</div>
		);
	}

	return (
		<div>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __( 'Email reports', 'rayetun-accessible-blocks' ) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ __(
							'Get a summary of your accessibility findings by email, on a schedule.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__card">
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __(
						'Email me a summary',
						'rayetun-accessible-blocks'
					) }
					checked={ !! settings.enabled }
					onChange={ ( value ) => change( 'enabled', value ) }
				/>

				<div style={ { maxWidth: '360px', marginBlockStart: '16px' } }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'How often', 'rayetun-accessible-blocks' ) }
						value={ settings.frequency }
						options={ [
							{
								label: __(
									'Weekly',
									'rayetun-accessible-blocks'
								),
								value: 'weekly',
							},
							{
								label: __(
									'Monthly',
									'rayetun-accessible-blocks'
								),
								value: 'monthly',
							},
						] }
						onChange={ ( value ) => change( 'frequency', value ) }
						disabled={ ! settings.enabled }
					/>
					<div style={ { marginBlockStart: '12px' } }>
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							type="email"
							label={ __(
								'Send to',
								'rayetun-accessible-blocks'
							) }
							value={ settings.recipient }
							onChange={ ( value ) =>
								change( 'recipient', value )
							}
							disabled={ ! settings.enabled }
						/>
					</div>
				</div>

				<div
					style={ {
						display: 'flex',
						alignItems: 'center',
						gap: '12px',
						marginBlockStart: '16px',
					} }
				>
					<Button
						variant="primary"
						onClick={ save }
						isBusy={ saving }
						disabled={ saving }
						__next40pxDefaultSize
					>
						{ __( 'Save settings', 'rayetun-accessible-blocks' ) }
					</Button>
					<span role="status" aria-live="polite">
						{ status }
					</span>
				</div>

				{ settings.enabled && nextRun && (
					<p className="ableblocks-dash__subtitle">
						{ sprintf(
							/* translators: %s: date and time of the next email. */
							__( 'Next email: %s', 'rayetun-accessible-blocks' ),
							nextRun
						) }
					</p>
				) }
			</div>

			<div className="ableblocks-dash__caveat">
				<span aria-hidden="true">ⓘ</span>
				<span>
					<strong>
						{ __(
							'The email reports your last stored scan — it does not run a new one.',
							'rayetun-accessible-blocks'
						) }
					</strong>{ ' ' }
					{ __(
						'Scans run in your browser from the Overview screen, so a scheduled job can only report what the last scan found.',
						'rayetun-accessible-blocks'
					) }{ ' ' }
					{ lastScannedNote( lastScanned, scannedCount ) }
				</span>
			</div>
		</div>
	);
}
