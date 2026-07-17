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
// eslint-disable-next-line import/no-unresolved
import { registerPlugin } from '@wordpress/plugins';
// eslint-disable-next-line import/no-unresolved
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { Button } from '@wordpress/components';

import { runContentRules } from './content-rules';

const SEVERITY_ORDER = { error: 0, warning: 1, notice: 2 };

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
							'ableblocks'
					  )
					: [
							errors &&
								sprintf(
									/* translators: %d: error count. */
									_n(
										'%d error',
										'%d errors',
										errors,
										'ableblocks'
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
										'ableblocks'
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
						'ableblocks'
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
										? __( 'Error', 'ableblocks' )
										: __( 'Warning', 'ableblocks' ) }
								</span>
								{ f.wcag && (
									<span className="ableblocks-content-check__wcag">
										{ sprintf(
											/* translators: %s: WCAG criterion. */
											__( 'WCAG %s', 'ableblocks' ),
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
									{ __( 'Show the block', 'ableblocks' ) }
								</Button>
							) }
						</li>
					) ) }
				</ul>
			) }

			<p className="ableblocks-content-check__foot">
				{ __(
					'Automated checks catch common mistakes, not everything. A keyboard and screen-reader pass is still needed before publishing.',
					'ableblocks'
				) }
			</p>
		</div>
	);
}

registerPlugin( 'ableblocks-content-check', {
	render: () => (
		<>
			<PluginSidebarMoreMenuItem target="ableblocks-content-check">
				{ __( 'Accessibility check', 'ableblocks' ) }
			</PluginSidebarMoreMenuItem>
			<PluginSidebar
				name="ableblocks-content-check"
				title={ __( 'Accessibility check', 'ableblocks' ) }
				icon="universal-access-alt"
			>
				<ContentPanel />
			</PluginSidebar>
		</>
	),
} );
