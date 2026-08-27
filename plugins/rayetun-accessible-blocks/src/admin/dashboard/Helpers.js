/**
 * Site helpers — opt-in front-end remediations, as toggle cards.
 *
 * Each card says plainly what it *fixes* and which WCAG criterion, because the
 * whole inclusion test for a helper is "does it fix or does it mask" — and the
 * author deserves to see which. Saved on toggle, no separate save button.
 */

import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { ToggleControl } from '@wordpress/components';

import { fetchHelpers, saveHelpers } from './api';

/**
 * @return {Element} The helpers settings view.
 */
export default function Helpers() {
	const [ settings, setSettings ] = useState( null );
	const [ isBlockTheme, setIsBlockTheme ] = useState( false );

	useEffect( () => {
		fetchHelpers().then( ( data ) => {
			setSettings( data.settings );
			setIsBlockTheme( !! data.isBlockTheme );
		} );
	}, [] );

	const toggle = ( key ) => {
		const next = { ...settings, [ key ]: ! settings[ key ] };
		setSettings( next );
		saveHelpers( next ).catch( () => {
			// Roll back on failure so the toggle never lies about what's saved.
			setSettings( settings );
		} );
	};

	if ( ! settings ) {
		return (
			<div className="ableblocks-dash__card">
				{ __( 'Loading…', 'rayetun-accessible-blocks' ) }
			</div>
		);
	}

	const cards = [
		{
			key: 'skip_link',
			title: __( 'Skip to content link', 'rayetun-accessible-blocks' ),
			wcag: '2.4.1',
			desc: __(
				'Adds a “Skip to content” link so keyboard users can jump past the header and menus. It moves focus into the main content, not just the scroll position.',
				'rayetun-accessible-blocks'
			),
			note: isBlockTheme
				? __(
						'Your theme is a block theme, which already includes a skip link — so this is off and has no effect. It applies to classic themes that lack one.',
						'rayetun-accessible-blocks'
				  )
				: __(
						'If your theme already provides a skip link, this one steps aside automatically — you won’t get two.',
						'rayetun-accessible-blocks'
				  ),
			disabled: isBlockTheme,
		},
		{
			key: 'focus_outline',
			title: __( 'Visible focus outline', 'rayetun-accessible-blocks' ),
			wcag: '2.4.7',
			desc: __(
				'Puts a strong, visible outline on whatever a keyboard user has focused. Turn this on if your theme hides the focus ring — losing your place is one of the most common keyboard barriers.',
				'rayetun-accessible-blocks'
			),
		},
		{
			key: 'underline_links',
			title: __(
				'Underline links in content',
				'rayetun-accessible-blocks'
			),
			wcag: '1.4.1',
			desc: __(
				'Underlines links inside your posts and pages, so they’re not signalled by colour alone — which colour-blind readers can miss. Buttons are left as they are.',
				'rayetun-accessible-blocks'
			),
		},
	];

	return (
		<>
			<div className="ableblocks-dash__head">
				<div>
					<h1 className="ableblocks-dash__title">
						{ __( 'Site helpers', 'rayetun-accessible-blocks' ) }
					</h1>
					<p className="ableblocks-dash__subtitle">
						{ __(
							'Small front-end fixes you can switch on. Each one repairs a real barrier — none of them hide problems behind a widget.',
							'rayetun-accessible-blocks'
						) }
					</p>
				</div>
			</div>

			<div className="ableblocks-dash__helpers">
				{ cards.map( ( card ) => (
					<div
						key={ card.key }
						className={ `ableblocks-dash__card ableblocks-dash__helper${
							card.disabled ? ' is-disabled' : ''
						}` }
					>
						<div className="ableblocks-dash__helper-top">
							<div>
								<div className="ableblocks-dash__helper-title">
									{ card.title }
								</div>
								<span className="ableblocks-dash__helper-wcag">
									{ sprintfWcag( card.wcag ) }
								</span>
							</div>
							<ToggleControl
								__nextHasNoMarginBottom
								checked={ !! settings[ card.key ] }
								disabled={ card.disabled }
								onChange={ () => toggle( card.key ) }
								label=""
								aria-label={ card.title }
							/>
						</div>
						<p className="ableblocks-dash__helper-desc">
							{ card.desc }
						</p>
						{ card.note && (
							<p className="ableblocks-dash__helper-note">
								{ card.note }
							</p>
						) }
					</div>
				) ) }
			</div>

			<div className="ableblocks-dash__caveat">
				<span aria-hidden="true">ⓘ</span>
				<span>
					{ __(
						'These help, but they don’t replace accessible content and a good theme. They fix specific, common barriers — they are not a compliance switch.',
						'rayetun-accessible-blocks'
					) }
				</span>
			</div>
		</>
	);
}

/**
 * "WCAG 2.4.1" label.
 *
 * @param {string} criterion The dotted criterion.
 * @return {string} Label.
 */
function sprintfWcag( criterion ) {
	return __( 'WCAG', 'rayetun-accessible-blocks' ) + ' ' + criterion;
}
