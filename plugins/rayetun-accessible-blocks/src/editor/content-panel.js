/**
 * The editor's content-accessibility sidebar.
 *
 * A whole-post view (distinct from the per-block Accessibility panel): it runs
 * the block-tree content rules live as the author edits, lists what it finds,
 * and — the point of doing this in the editor — lets them click a finding to
 * jump straight to the block that owns it.
 *
 * It re-checks live as the author edits — getBlocks() is reactive and the rules
 * are a cheap tree walk, so it stays current with no debounce machinery. The
 * result count is announced politely, because a QA tool that updates silently
 * is no use to a screen-reader user (4.1.3).
 */

import { __, sprintf, _n } from '@wordpress/i18n';
/* WordPress provides these as script-module externals; the build resolves them,
   eslint's resolver can't (same as @wordpress/interactivity-router elsewhere). */

import { registerPlugin } from '@wordpress/plugins';

import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { Button } from '@wordpress/components';

import { runContentRules } from './content-rules';
import { analyzeReadability } from './readability';

const SEVERITY_ORDER = { error: 0, warning: 1, notice: 2 };

/**
 * Translatable label per reading band. The band id comes from the pure engine
 * (readability.js keeps no translated strings, so it stays unit-testable); the
 * user-facing wording lives here.
 *
 * @param {string} id Band id.
 * @return {string} Label.
 */
function bandLabel( id ) {
	switch ( id ) {
		case 'easy':
			return __( 'Very easy to read', 'rayetun-accessible-blocks' );
		case 'plain':
			return __( 'Plain — widely readable', 'rayetun-accessible-blocks' );
		case 'demanding':
			return __( 'Fairly demanding', 'rayetun-accessible-blocks' );
		default:
			return __(
				'Complex — consider simplifying',
				'rayetun-accessible-blocks'
			);
	}
}

/**
 * The reading-level readout. A guide alongside the checks, never a pass/fail —
 * WCAG 3.1.5 is AAA and advisory, and the estimate is English-only and
 * approximate, which the copy says plainly.
 *
 * @param {Object} props        Props.
 * @param {Array}  props.blocks The block tree.
 * @return {Element} The readout.
 */
function ReadabilityReadout( { blocks } ) {
	const reading = useMemo( () => analyzeReadability( blocks ), [ blocks ] );

	return (
		<section
			className="ableblocks-readability"
			aria-label={ __( 'Reading level', 'rayetun-accessible-blocks' ) }
		>
			<h2 className="ableblocks-readability__title">
				{ __( 'Reading level', 'rayetun-accessible-blocks' ) }
			</h2>

			{ ! reading.enough ? (
				<p className="ableblocks-readability__note">
					{ __(
						'Add more text and the reading level will appear here.',
						'rayetun-accessible-blocks'
					) }
				</p>
			) : (
				<>
					<div className="ableblocks-readability__figure">
						<span
							className={ `ableblocks-readability__grade is-${ reading.band.id }` }
						>
							{ sprintf(
								/* translators: %s: US school grade level, e.g. 9.2. */
								__( 'Grade %s', 'rayetun-accessible-blocks' ),
								reading.grade
							) }
						</span>
						<span className="ableblocks-readability__band">
							{ bandLabel( reading.band.id ) }
						</span>
					</div>
					<p className="ableblocks-readability__detail">
						{ sprintf(
							/* translators: 1: grade number, 2: reading-ease score 0–100. */
							__(
								'Flesch–Kincaid grade %1$s · reading ease %2$s/100.',
								'rayetun-accessible-blocks'
							),
							reading.grade,
							reading.ease
						) }
					</p>
					{ reading.band.hint && (
						<p className="ableblocks-readability__hint">
							{ __(
								'This reads above a lower-secondary level. WCAG 3.1.5 (AAA) suggests offering a simpler summary for content this dense. Shorter sentences and plainer words help every reader.',
								'rayetun-accessible-blocks'
							) }
						</p>
					) }
				</>
			) }

			<p className="ableblocks-readability__foot">
				{ __(
					'An English-only estimate, and a guide — not a rule.',
					'rayetun-accessible-blocks'
				) }
			</p>
		</section>
	);
}

/**
 * The sidebar body.
 *
 * @return {Element} The panel.
 */
function ContentPanel() {
	// getBlocks() is reactive: this recomputes whenever the content changes,
	// so the check is always live. The rules are cheap (a tree walk), so no
	// debounce machinery is needed — React only re-renders on real changes.
	const blocks = useSelect(
		( select ) => select( 'core/block-editor' ).getBlocks(),
		[]
	);
	const { selectBlock } = useDispatch( 'core/block-editor' );

	const findings = useMemo( () => {
		const list = runContentRules( blocks );
		return list.sort(
			( a, b ) =>
				( SEVERITY_ORDER[ a.severity ] ?? 3 ) -
				( SEVERITY_ORDER[ b.severity ] ?? 3 )
		);
	}, [ blocks ] );

	const errors = findings.filter( ( f ) => 'error' === f.severity ).length;
	const warnings = findings.filter(
		( f ) => 'warning' === f.severity
	).length;

	return (
		<div className="ableblocks-content-check">
			<p
				className="ableblocks-content-check__summary"
				role="status"
				aria-live="polite"
			>
				{ findings.length === 0
					? __(
							'No content issues found in this post.',
							'rayetun-accessible-blocks'
					  )
					: [
							errors &&
								sprintf(
									/* translators: %d: error count. */
									_n(
										'%d error',
										'%d errors',
										errors,
										'rayetun-accessible-blocks'
									),
									errors
								),
							warnings &&
								sprintf(
									/* translators: %d: warning count. */
									_n(
										'%d warning',
										'%d warnings',
										warnings,
										'rayetun-accessible-blocks'
									),
									warnings
								),
					  ]
							.filter( Boolean )
							.join( ' · ' ) }
			</p>

			{ findings.length === 0 ? (
				<p className="ableblocks-content-check__ok">
					{ __(
						'These are quick checks over your content as you write. For contrast and everything else, run the full site scan under Accessibility.',
						'rayetun-accessible-blocks'
					) }
				</p>
			) : (
				<ul className="ableblocks-content-check__list">
					{ findings.map( ( f ) => (
						<li
							key={ f.id }
							className={ `ableblocks-content-check__item is-${ f.severity }` }
						>
							<div className="ableblocks-content-check__item-head">
								<span
									className={ `ableblocks-content-check__badge is-${ f.severity }` }
								>
									{ 'error' === f.severity
										? __(
												'Error',
												'rayetun-accessible-blocks'
										  )
										: __(
												'Warning',
												'rayetun-accessible-blocks'
										  ) }
								</span>
								{ f.wcag && (
									<span className="ableblocks-content-check__wcag">
										{ sprintf(
											/* translators: %s: WCAG criterion. */
											__(
												'WCAG %s',
												'rayetun-accessible-blocks'
											),
											f.wcag
										) }
									</span>
								) }
							</div>
							<p className="ableblocks-content-check__message">
								{ f.message }
							</p>
							{ f.clientId && (
								<Button
									variant="link"
									className="ableblocks-content-check__locate"
									onClick={ () => selectBlock( f.clientId ) }
								>
									{ __(
										'Show the block',
										'rayetun-accessible-blocks'
									) }
								</Button>
							) }
						</li>
					) ) }
				</ul>
			) }

			<ReadabilityReadout blocks={ blocks } />

			<p className="ableblocks-content-check__foot">
				{ __(
					'Automated checks catch common mistakes, not everything. A keyboard and screen-reader pass is still needed before publishing.',
					'rayetun-accessible-blocks'
				) }
			</p>
		</div>
	);
}

registerPlugin( 'ableblocks-content-check', {
	render: () => (
		<>
			<PluginSidebarMoreMenuItem target="ableblocks-content-check">
				{ __( 'Accessibility check', 'rayetun-accessible-blocks' ) }
			</PluginSidebarMoreMenuItem>
			<PluginSidebar
				name="ableblocks-content-check"
				title={ __(
					'Accessibility check',
					'rayetun-accessible-blocks'
				) }
				icon="universal-access-alt"
			>
				<ContentPanel />
			</PluginSidebar>
		</>
	),
} );
