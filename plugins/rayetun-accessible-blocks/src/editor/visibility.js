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
		{
			label: __( 'Everyone', 'rayetun-accessible-blocks' ),
			value: RULES.ALL,
		},
		{
			label: __( 'Logged-in visitors', 'rayetun-accessible-blocks' ),
			value: RULES.LOGGED_IN,
		},
		{
			label: __( 'Logged-out visitors', 'rayetun-accessible-blocks' ),
			value: RULES.LOGGED_OUT,
		},
		{
			label: __( 'Specific roles', 'rayetun-accessible-blocks' ),
			value: RULES.ROLES,
		},
	];
}

/**
 * Whether an audience rule (login state / roles) restricts anything.
 *
 * "Specific roles" with nothing ticked restricts nobody — treating it as a
 * live rule would silently hide the block from everyone, which is never what
 * an author means mid-edit. The server applies the same reading.
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @return {boolean} True when an audience rule is active.
 */
export function hasAudienceRule( visibility ) {
	const rule = visibility?.rule || RULES.ALL;
	if ( RULES.ROLES === rule ) {
		return ( visibility?.roles || [] ).length > 0;
	}
	return RULES.LOGGED_IN === rule || RULES.LOGGED_OUT === rule;
}

/**
 * Whether a start/end schedule is set (either bound counts).
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @return {boolean} True when a schedule window is set.
 */
export function hasSchedule( visibility ) {
	const schedule = visibility?.schedule || {};
	return !! ( schedule.start || schedule.end );
}

/**
 * Whether the block is conditionally shown at all — by audience or by schedule.
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @return {boolean} True when anything restricts the block.
 */
export function hasRule( visibility ) {
	return hasAudienceRule( visibility ) || hasSchedule( visibility );
}

/**
 * Short human summary of a rule, for the editor's block indicator.
 *
 * @param {?Object} visibility The block's visibility attribute.
 * @param {Object}  roleLabels Map of role slug → display label.
 * @return {string} Summary, or '' when nothing is restricted.
 */
export function describeRule( visibility, roleLabels = {} ) {
	const parts = [];

	if ( hasAudienceRule( visibility ) ) {
		switch ( visibility.rule ) {
			case RULES.LOGGED_IN:
				parts.push(
					__( 'Logged-in visitors', 'rayetun-accessible-blocks' )
				);
				break;
			case RULES.LOGGED_OUT:
				parts.push(
					__( 'Logged-out visitors', 'rayetun-accessible-blocks' )
				);
				break;
			case RULES.ROLES:
				parts.push(
					sprintf(
						/* translators: %s: comma-separated list of role names. */
						__( 'Roles: %s', 'rayetun-accessible-blocks' ),
						visibility.roles
							.map( ( slug ) => roleLabels[ slug ] || slug )
							.join( ', ' )
					)
				);
				break;
			default:
				break;
		}
	}

	if ( hasSchedule( visibility ) ) {
		parts.push( __( 'On a schedule', 'rayetun-accessible-blocks' ) );
	}

	if ( ! parts.length ) {
		return '';
	}

	return sprintf(
		/* translators: %s: the visibility conditions, e.g. "Logged-in visitors · On a schedule". */
		__( 'Shown to %s', 'rayetun-accessible-blocks' ),
		parts.join( ' · ' )
	);
}
