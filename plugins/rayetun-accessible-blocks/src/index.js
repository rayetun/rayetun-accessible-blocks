/**
 * AbleBlocks in-editor accessibility checker.
 *
 * Adds an "Accessibility" panel to every AbleBlocks block's inspector that runs
 * the interactive-state checks (see editor/checks.js) live as you author, and
 * shows a positive "no issues" state when the block is set up correctly — so
 * accessibility is visible while building, not an afterthought.
 */

import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, Notice } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import { runChecks, getCheckedBlocks } from './editor/checks';
import { registerVisibilityExtension } from './editor/visibility-panel';
import { registerMotionExtension } from './editor/motion-panel';
import './editor/content-panel';
import './index.scss';

// Conditional Display: a Visibility panel on every block (see ADR-001).
registerVisibilityExtension();

// Motion: entrance animations, parallax and sticky on every block.
registerMotionExtension();

/**
 * The Accessibility inspector panel. Rendered only for blocks the checker
 * knows about, so its hooks always run in a consistent order.
 *
 * @param {Object} props            Block edit props.
 * @param {string} props.name       Block type name.
 * @param {Object} props.attributes Block attributes.
 * @param {string} props.clientId   Block client id.
 */
function AccessibilityPanel( { name, attributes, clientId } ) {
	const innerBlockCount = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockCount( clientId ),
		[ clientId ]
	);

	const issues = runChecks( name, { attributes, innerBlockCount } );
	const errors = issues.filter( ( issue ) => 'error' === issue.level );

	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Accessibility', 'rayetun-accessible-blocks' ) }
				initialOpen={ errors.length > 0 }
			>
				{ issues.length === 0 ? (
					<p className="ableblocks-a11y-panel__ok">
						{ __(
							'No accessibility issues detected in this block’s setup.',
							'rayetun-accessible-blocks'
						) }
					</p>
				) : (
					issues.map( ( issue ) => (
						<Notice
							key={ issue.id }
							status={
								'error' === issue.level ? 'error' : 'warning'
							}
							isDismissible={ false }
							className="ableblocks-a11y-panel__notice"
						>
							<strong>{ issue.title }</strong>
							<span className="ableblocks-a11y-panel__message">
								{ issue.message }
							</span>
						</Notice>
					) )
				) }
			</PanelBody>
		</InspectorControls>
	);
}

const withAccessibilityChecks = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( ! getCheckedBlocks().includes( props.name ) ) {
			return <BlockEdit { ...props } />;
		}
		return (
			<>
				<BlockEdit { ...props } />
				<AccessibilityPanel
					name={ props.name }
					attributes={ props.attributes }
					clientId={ props.clientId }
				/>
			</>
		);
	},
	'withAccessibilityChecks'
);

addFilter(
	'editor.BlockEdit',
	'ableblocks/accessibility-checks',
	withAccessibilityChecks
);
