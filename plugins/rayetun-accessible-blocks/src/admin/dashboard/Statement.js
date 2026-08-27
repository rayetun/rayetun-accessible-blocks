/**
 * Accessibility statement generator — the form.
 *
 * A short, honest form that publishes a real accessibility-statement page. The
 * conformance options follow W3C's own wording, default to "partially" (the
 * honest status for almost every site), and the "fully" option is labelled with
 * its condition — this tool will not help anyone publish a claim they can't
 * stand behind.
 */

import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import {
	TextControl,
	TextareaControl,
	SelectControl,
	CheckboxControl,
	RangeControl,
	Button,
	Notice,
} from '@wordpress/components';

import { fetchStatement, saveStatement } from './api';

/**
 * @return {Element} The statement view.
 */
export default function Statement() {
	const [ inputs, setInputs ] = useState( null );
	const [ page, setPage ] = useState( { url: '', editUrl: '' } );
	const [ saving, setSaving ] = useState( false );
	const [ justSaved, setJustSaved ] = useState( false );

	useEffect( () => {
		fetchStatement().then( ( data ) => {
			setInputs( data.inputs );
			setPage( { url: data.url, editUrl: data.editUrl } );
		} );
	}, [] );

	const set = ( key, value ) => {
		setInputs( ( prev ) => ( { ...prev, [ key ]: value } ) );
		setJustSaved( false );
	};

	const toggleMethod = ( key, on ) => {
		setInputs( ( prev ) => {
			const methods = new Set( prev.methods || [] );
			if ( on ) {
				methods.add( key );
			} else {
				methods.delete( key );
			}
			return { ...prev, methods: Array.from( methods ) };
		} );
		setJustSaved( false );
	};

	const publish = async () => {
		setSaving( true );
		const result = await saveStatement( inputs );
		setPage( { url: result.url, editUrl: result.editUrl } );
		setSaving( false );
		setJustSaved( true );
	};

	if ( ! inputs ) {
		return (
			<div className="ableblocks-dash__card">
				{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
			</div>
		);
	}

	const methods = inputs.methods || [];
	const hasPage = !! page.url;

	return (
		<>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __(
							'Accessibility statement',
							'rayetun-accessible-blocks'
						) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ __(
							'Publish an honest accessibility statement — what you aim for, how you check, what’s not there yet, and how to report a problem. Many accessibility laws expect one.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__statement">
				<div className="ableblocks-dash__card ableblocks-dash__statement-form">
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Organisation name',
							'rayetun-accessible-blocks'
						) }
						value={ inputs.orgName }
						onChange={ ( v ) => set( 'orgName', v ) }
					/>
					<div className="ableblocks-dash__statement-row">
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							type="email"
							label={ __(
								'Contact email',
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'Where people report barriers. Required.',
								'rayetun-accessible-blocks'
							) }
							value={ inputs.contactEmail }
							onChange={ ( v ) => set( 'contactEmail', v ) }
						/>
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Contact phone (optional)',
								'rayetun-accessible-blocks'
							) }
							value={ inputs.contactPhone }
							onChange={ ( v ) => set( 'contactPhone', v ) }
						/>
					</div>

					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Conformance status',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'“Partially” is the honest status for almost every real site. Only choose “Fully” after a formal audit.',
							'rayetun-accessible-blocks'
						) }
						value={ inputs.conformance }
						options={ [
							{
								label: __(
									'Partially conformant (recommended)',
									'rayetun-accessible-blocks'
								),
								value: 'partial',
							},
							{
								label: __(
									'Not yet conformant',
									'rayetun-accessible-blocks'
								),
								value: 'none',
							},
							{
								label: __(
									'Fully conformant (needs an audit)',
									'rayetun-accessible-blocks'
								),
								value: 'full',
							},
						] }
						onChange={ ( v ) => set( 'conformance', v ) }
					/>

					<TextareaControl
						__nextHasNoMarginBottom
						label={ __(
							'Known limitations',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'One per line. What isn’t fully accessible yet — being upfront builds trust. Leave blank if you know of none.',
							'rayetun-accessible-blocks'
						) }
						rows={ 4 }
						value={ inputs.limitations }
						onChange={ ( v ) => set( 'limitations', v ) }
						placeholder={ [
							__(
								'Some older PDFs are not tagged',
								'rayetun-accessible-blocks'
							),
							__(
								'Third-party map embeds may not be keyboard operable',
								'rayetun-accessible-blocks'
							),
						].join( '\n' ) }
					/>

					<fieldset className="ableblocks-dash__statement-methods">
						<legend>
							{ __(
								'How do you assess the site?',
								'rayetun-accessible-blocks'
							) }
						</legend>
						<CheckboxControl
							__nextHasNoMarginBottom
							label={ __(
								'Our own review',
								'rayetun-accessible-blocks'
							) }
							checked={ methods.includes( 'self' ) }
							onChange={ ( on ) => toggleMethod( 'self', on ) }
						/>
						<CheckboxControl
							__nextHasNoMarginBottom
							label={ __(
								'Automated testing tools (like this plugin)',
								'rayetun-accessible-blocks'
							) }
							checked={ methods.includes( 'automated' ) }
							onChange={ ( on ) =>
								toggleMethod( 'automated', on )
							}
						/>
						<CheckboxControl
							__nextHasNoMarginBottom
							label={ __(
								'An external accessibility audit',
								'rayetun-accessible-blocks'
							) }
							checked={ methods.includes( 'thirdparty' ) }
							onChange={ ( on ) =>
								toggleMethod( 'thirdparty', on )
							}
						/>
					</fieldset>

					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Aim to respond within (business days)',
							'rayetun-accessible-blocks'
						) }
						min={ 1 }
						max={ 30 }
						value={ inputs.responseDays }
						onChange={ ( v ) => set( 'responseDays', v || 5 ) }
					/>

					<div className="ableblocks-dash__statement-actions">
						<Button
							variant="primary"
							onClick={ publish }
							isBusy={ saving }
							disabled={ saving || ! inputs.contactEmail }
						>
							{ hasPage
								? __(
										'Update the page',
										'rayetun-accessible-blocks'
								  )
								: __(
										'Create the statement page',
										'rayetun-accessible-blocks'
								  ) }
						</Button>
						{ ! inputs.contactEmail && (
							<span className="ableblocks-dash__statement-hint">
								{ __(
									'Add a contact email first.',
									'rayetun-accessible-blocks'
								) }
							</span>
						) }
					</div>

					{ justSaved && (
						<Notice status="success" isDismissible={ false }>
							{ __(
								'Your accessibility statement page is published.',
								'rayetun-accessible-blocks'
							) }
						</Notice>
					) }
				</div>

				<div className="ableblocks-dash__card ableblocks-dash__statement-side">
					<div className="ableblocks-dash__stat-label">
						{ __(
							'Your statement page',
							'rayetun-accessible-blocks'
						) }
					</div>
					{ hasPage ? (
						<>
							<p className="ableblocks-dash__helper-desc">
								{ __(
									'It’s published. Update it here whenever anything changes, or edit the page directly for finer wording.',
									'rayetun-accessible-blocks'
								) }
							</p>
							<div className="ableblocks-dash__statement-links">
								<a
									className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
									href={ page.url }
									target="_blank"
									rel="noreferrer"
								>
									{ __(
										'View page',
										'rayetun-accessible-blocks'
									) }
								</a>
								{ page.editUrl && (
									<a
										className="ableblocks-dash__btn ableblocks-dash__btn--ghost"
										href={ page.editUrl }
									>
										{ __(
											'Edit page',
											'rayetun-accessible-blocks'
										) }
									</a>
								) }
							</div>
							<p className="ableblocks-dash__helper-note">
								{ __(
									'Add this page to your footer menu so it’s easy to find — that’s where visitors look for it.',
									'rayetun-accessible-blocks'
								) }
							</p>
						</>
					) : (
						<p className="ableblocks-dash__helper-desc">
							{ __(
								'No statement page yet. Fill in the form and create one — you can refine it here or in the editor afterwards.',
								'rayetun-accessible-blocks'
							) }
						</p>
					) }
				</div>
			</div>
		</>
	);
}
