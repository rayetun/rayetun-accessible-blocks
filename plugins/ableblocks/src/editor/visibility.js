/**
 * Conditional Display — shared rule vocabulary.
 *
 * Pure and DOM-free so it can be unit-tested directly. The **authoritative**
 * evaluation is server-side (includes/class-ableblocks-visibility.php) — this
 * mirrors the vocabulary for the editor UI only. Nothing here decides what a
 * visitor sees; if these ever disagree, the server wins by construction,
 * because the client never gets the hidden markup at all (ADR-001).
 */

import { __, sprintf } from '@wordpress/i18n';

/** Attribute added to every block type. */
export const VISIBILITY_ATTRIBUTE = 'ableblocksVisibility';

export const RULES = {
	ALL: '',
	LOGGED_IN: 'loggedIn',
	LOGGED_OUT: 'loggedOut',
	ROLES: 'roles',
};

/**
 * Options for the rule picker.
 *
 * @return {Array<{label: string, value: string}>} Select options.
 */
export function ruleOptions() {
	return [
		{ label: __( 'Everyone', 'ableblocks' ), value: RULES.ALL },
		{
			label: __( 'Logged-in visitors', 'ableblocks' ),
			value: RULES.LOGGED_IN,
		},
		{
			label: __( 'Logged-out visitors', 'ableblocks' ),
			value: RULES.LOGGED_OUT,
		},
		{ label: __( 'Specific roles', 'ableblocks' ), value: RULES.ROLES },
	];
}

/**
 * Whether a visibility setting actually restricts anything.
 *
 * "Specific roles" with nothing ticked restricts nobody — treating it as a
 * live rule would silently hide the block from everyone, which is never what
 * an author means mid-edit. The server applies the same reading.
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @return {boolean} True when the block is conditionally shown.
 */
export function hasRule( visibility ) {
	const rule = visibility?.rule || RULES.ALL;
	if ( RULES.ROLES === rule ) {
		return ( visibility?.roles || [] ).length > 0;
	}
	return RULES.LOGGED_IN === rule || RULES.LOGGED_OUT === rule;
}

/**
 * Short human summary of a rule, for the editor's block indicator.
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @param {Object}  roleLabels Map of role slug → display label.
 * @return {string} Summary, or '' when nothing is restricted.
 */
export function describeRule( visibility, roleLabels = {} ) {
	if ( ! hasRule( visibility ) ) {
		return '';
	}

	switch ( visibility.rule ) {
		case RULES.LOGGED_IN:
			return __( 'Shown to logged-in visitors', 'ableblocks' );
		case RULES.LOGGED_OUT:
			return __( 'Shown to logged-out visitors', 'ableblocks' );
		case RULES.ROLES:
			return sprintf(
				/* translators: %s: comma-separated list of role names. */
				__( 'Shown to: %s', 'ableblocks' ),
				visibility.roles
					.map( ( slug ) => roleLabels[ slug ] || slug )
					.join( ', ' )
			);
		default:
			return '';
	}
}
