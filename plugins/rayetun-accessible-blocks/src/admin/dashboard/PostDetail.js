/**
 * One post's findings, with the dismiss-with-note flow.
 *
 * Each finding shows its rule, severity, WCAG criterion, message, the offending
 * markup, and a deep link into the editor. Dismissing records who/when/why
 * (ADR-004 §6) and the note is shown back — it's an audit trail, not a
 * disappearance.
 *
 * The dismiss dialog is @wordpress/components Modal, which handles the focus
 * trap and Escape correctly, so the dashboard doesn't hand-roll dialog a11y.
 */

import { __, sprintf } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { Modal, TextareaControl, Button } from '@wordpress/components';

import { fetchIssues, setIgnore } from './api';

const SEVERITY_LABEL = {
	error: __( 'Error', 'rayetun-accessible-blocks' ),
	warning: __( 'Warning', 'rayetun-accessible-blocks' ),
	notice: __( 'Notice', 'rayetun-accessible-blocks' ),
};

const SEVERITY_CHIP = {
	error: 'ableblocks-dash__chip--error',
	warning: 'ableblocks-dash__chip--warning',
	notice: 'ableblocks-dash__chip--notice',
};

/**
 * @param {Object}   props          Props.
 * @param {Object}   props.post     The post row from the overview.
 * @param {Function} props.onBack   Return to the list.
 * @param {Function} props.onChange Called after a dismissal changes counts.
 * @return {Element} The detail view.
 */
export default function PostDetail( { post, onBack, onChange } ) {
	const [ data, setData ] = useState( null );
	const [ dialog, setDialog ] = useState( null ); // issue being dismissed
	const [ note, setNote ] = useState( '' );
	const [ busy, setBusy ] = useState( false );

	const load = () => {
		fetchIssues( post.id ).then( setData );
	};

	useEffect( load, [ post.id ] );

	/*
	 * Contain the dialog for screen readers. WP's Modal traps Tab focus, but a
	 * screen-reader pass found that BROWSE mode still read the page behind it —
	 * the frame has role="dialog" but no aria-modal and the background isn't
	 * hidden. So while the dialog is open we mark every other top-level element
	 * `inert`, which removes it from both the accessibility tree and the tab
	 * order. The modal is portalled to <body>, so its overlay is a body child we
	 * skip; everything else (all of wp-admin) goes inert until the dialog closes.
	 */
	useEffect( () => {
		if ( ! dialog ) {
			return undefined;
		}
		const overlay = document.querySelector(
			'.components-modal__screen-overlay'
		);
		const inerted = Array.from( document.body.children ).filter(
			( el ) =>
				el !== overlay &&
				! el.contains( overlay ) &&
				! el.hasAttribute( 'inert' ) &&
				'SCRIPT' !== el.tagName &&
				'STYLE' !== el.tagName
		);
		inerted.forEach( ( el ) => el.setAttribute( 'inert', '' ) );
		return () => inerted.forEach( ( el ) => el.removeAttribute( 'inert' ) );
	}, [ dialog ] );

	const openDismiss = ( issue ) => {
		setNote( '' );
		setDialog( issue );
	};

	const confirmDismiss = async () => {
		setBusy( true );
		await setIgnore( dialog.id, true, note );
		setBusy( false );
		setDialog( null );
		load();
		if ( onChange ) {
			onChange();
		}
	};

	const restore = async ( issue ) => {
		await setIgnore( issue.id, false, '' );
		load();
		if ( onChange ) {
			onChange();
		}
	};

	if ( ! data ) {
		return (
			<div>
				<button
					type="button"
					className="ableblocks-dash__back"
					onClick={ onBack }
				>
					← { __( 'Back to all pages', 'rayetun-accessible-blocks' ) }
				</button>
				<div className="ableblocks-dash__card">
					{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
				</div>
			</div>
		);
	}

	const live = data.issues.filter( ( i ) => ! i.ignored );
	const dismissed = data.issues.filter( ( i ) => i.ignored );

	return (
		<div>
			<button
				type="button"
				className="ableblocks-dash__back"
				onClick={ onBack }
			>
				← { __( 'Back to all pages', 'rayetun-accessible-blocks' ) }
			</button>

			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">{ data.title }</h1>
					<p className="ableblocks-dash__subtitle">
						{ live.length === 0
							? __(
									'No open findings. Automated checks cover only part of accessibility — a human pass is still needed.',
									'rayetun-accessible-blocks'
							  )
							: sprintf(
									/* translators: %d: open finding count. */
									__(
										'%d open findings.',
										'rayetun-accessible-blocks'
									),
									live.length
							  ) }
					</p>
				</div>
				<div style={ { display: 'flex', gap: '8px' } }>
					{ data.viewUrl && (
						<a
							className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
							href={ data.viewUrl }
							target="_blank"
							rel="noreferrer"
						>
							{ __( 'View page', 'rayetun-accessible-blocks' ) }
						</a>
					) }
					{ data.editUrl && (
						<a
							className="ableblocks-dash__btn"
							href={ data.editUrl }
						>
							{ __( 'Edit page', 'rayetun-accessible-blocks' ) }
						</a>
					) }
				</div>
			</div>

			<div className="ableblocks-dash__card" style={ { padding: 0 } }>
				{ live.length === 0 && dismissed.length === 0 && (
					<div className="ableblocks-dash__empty">
						<div className="ableblocks-dash__empty-title">
							{ __(
								'No automated issues found',
								'rayetun-accessible-blocks'
							) }
						</div>
						{ __(
							'This is a floor, not a certificate — please still test with a keyboard and a screen reader.',
							'rayetun-accessible-blocks'
						) }
					</div>
				) }

				{ live.map( ( issue ) => (
					<Issue
						key={ issue.id }
						issue={ issue }
						onDismiss={ () => openDismiss( issue ) }
					/>
				) ) }

				{ dismissed.map( ( issue ) => (
					<Issue
						key={ issue.id }
						issue={ issue }
						onRestore={ () => restore( issue ) }
					/>
				) ) }
			</div>

			{ dialog && (
				<Modal
					title={ __(
						'Dismiss this finding',
						'rayetun-accessible-blocks'
					) }
					onRequestClose={ () => setDialog( null ) }
				>
					<p style={ { marginTop: 0, maxWidth: '46ch' } }>
						{ __(
							'Dismiss it when you have judged it a false positive or an accepted exception. Your name, the time, and this note are recorded, and it will stay dismissed until the content changes.',
							'rayetun-accessible-blocks'
						) }
					</p>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __( 'Reason', 'rayetun-accessible-blocks' ) }
						value={ note }
						onChange={ setNote }
						rows={ 3 }
						placeholder={ __(
							'e.g. decorative image, alt intentionally empty',
							'rayetun-accessible-blocks'
						) }
					/>
					{ /* wp-components Buttons here, not our own: Modal portals to
					     document.body, outside .ableblocks-dash, so our scoped
					     button styles wouldn't reach it. These are styled by
					     wp-components wherever they render. */ }
					<div
						style={ {
							display: 'flex',
							gap: '8px',
							justifyContent: 'flex-end',
							marginTop: '16px',
						} }
					>
						<Button
							variant="tertiary"
							onClick={ () => setDialog( null ) }
						>
							{ __( 'Cancel', 'rayetun-accessible-blocks' ) }
						</Button>
						<Button
							variant="primary"
							onClick={ confirmDismiss }
							isBusy={ busy }
							disabled={ busy }
						>
							{ __(
								'Dismiss finding',
								'rayetun-accessible-blocks'
							) }
						</Button>
					</div>
				</Modal>
			) }
		</div>
	);
}

/**
 * One finding row.
 *
 * @param {Object}   props           Props.
 * @param {Object}   props.issue     The issue.
 * @param {Function} props.onDismiss Dismiss handler (open findings).
 * @param {Function} props.onRestore Restore handler (dismissed findings).
 * @return {Element} The row.
 */
function Issue( { issue, onDismiss, onRestore } ) {
	return (
		<div
			className={ `ableblocks-dash__issue${
				issue.ignored ? ' is-ignored' : ''
			}` }
		>
			<div className="ableblocks-dash__issue-main">
				<div className="ableblocks-dash__issue-title">
					{ issue.message }
				</div>
				<div className="ableblocks-dash__issue-meta">
					<span
						className={ `ableblocks-dash__chip ${
							SEVERITY_CHIP[ issue.severity ] || ''
						}` }
					>
						{ SEVERITY_LABEL[ issue.severity ] || issue.severity }
					</span>
					<span className="ableblocks-dash__source-tag">
						{ 'axe' === issue.source
							? __( 'axe-core', 'rayetun-accessible-blocks' )
							: __(
									'RayEtun Accessible Blocks',
									'rayetun-accessible-blocks'
							  ) }
					</span>
					<span>{ issue.ruleId }</span>
					{ issue.wcag && (
						<span>
							{ sprintf(
								/* translators: %s: WCAG criterion, e.g. 1.4.3. */
								__( 'WCAG %s', 'rayetun-accessible-blocks' ),
								issue.wcag
							) }
						</span>
					) }
				</div>
				{ issue.element && (
					<pre className="ableblocks-dash__issue-code">
						{ 'axe' === issue.source
							? issue.element.slice( 0, 300 )
							: // Block checks store "block/name|{attributes}"; the name is what helps.
							  issue.element.split( '|' )[ 0 ] }
					</pre>
				) }
				{ issue.ignored && issue.ignoreNote && (
					<div className="ableblocks-dash__issue-note">
						{ sprintf(
							/* translators: 1: user, 2: note. */
							__(
								'Dismissed by %1$s: “%2$s”',
								'rayetun-accessible-blocks'
							),
							issue.ignoredByName ||
								__( 'someone', 'rayetun-accessible-blocks' ),
							issue.ignoreNote
						) }
					</div>
				) }
			</div>
			<div className="ableblocks-dash__issue-actions">
				{ onRestore ? (
					<button
						type="button"
						className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
						onClick={ onRestore }
					>
						{ __( 'Restore', 'rayetun-accessible-blocks' ) }
					</button>
				) : (
					<button
						type="button"
						className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
						onClick={ onDismiss }
					>
						{ __( 'Dismiss', 'rayetun-accessible-blocks' ) }
					</button>
				) }
			</div>
		</div>
	);
}
