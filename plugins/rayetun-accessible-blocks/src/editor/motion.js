/**
 * Motion extension — shared vocabulary.
 *
 * Pure and DOM-free so it can be unit-tested directly. The front end
 * (src/motion/view.js) and the server (includes/class-ableblocks-motion.php)
 * both honour the same values; this is the single place they're defined.
 */

import { __ } from '@wordpress/i18n';

/** Attribute added to every block type. */
export const MOTION_ATTRIBUTE = 'ableblocksMotion';

/** Entrance animations. Deliberately gentle — no spin, no bounce. */
export const ANIMATIONS = [
	'fade',
	'fade-up',
	'fade-down',
	'fade-left',
	'fade-right',
	'fade-up-left',
	'fade-up-right',
	'fade-down-left',
	'fade-down-right',
	'zoom',
	'zoom-out',
];

export const DEFAULTS = {
	animation: '',
	duration: 600,
	delay: 0,
	parallax: 0,
	sticky: false,
	stickyOffset: 0,
};

/**
 * Options for the entrance-animation picker.
 *
 * @return {Array<{label: string, value: string}>} Select options.
 */
export function animationOptions() {
	return [
		{ label: __( 'None', 'rayetun-accessible-blocks' ), value: '' },
		{ label: __( 'Fade in', 'rayetun-accessible-blocks' ), value: 'fade' },
		{
			label: __( 'Fade up', 'rayetun-accessible-blocks' ),
			value: 'fade-up',
		},
		{
			label: __( 'Fade down', 'rayetun-accessible-blocks' ),
			value: 'fade-down',
		},
		{
			label: __( 'Fade left', 'rayetun-accessible-blocks' ),
			value: 'fade-left',
		},
		{
			label: __( 'Fade right', 'rayetun-accessible-blocks' ),
			value: 'fade-right',
		},
		{
			label: __( 'Fade up-left', 'rayetun-accessible-blocks' ),
			value: 'fade-up-left',
		},
		{
			label: __( 'Fade up-right', 'rayetun-accessible-blocks' ),
			value: 'fade-up-right',
		},
		{
			label: __( 'Fade down-left', 'rayetun-accessible-blocks' ),
			value: 'fade-down-left',
		},
		{
			label: __( 'Fade down-right', 'rayetun-accessible-blocks' ),
			value: 'fade-down-right',
		},
		{ label: __( 'Zoom in', 'rayetun-accessible-blocks' ), value: 'zoom' },
		{
			label: __( 'Zoom out', 'rayetun-accessible-blocks' ),
			value: 'zoom-out',
		},
	];
}

/**
 * Whether a motion setting actually does anything.
 *
 * @param {?Object} motion The block's motion attribute.
 * @return {boolean} True when any effect is active.
 */
export function hasMotion( motion ) {
	if ( ! motion ) {
		return false;
	}
	return (
		ANIMATIONS.includes( motion.animation ) ||
		0 !== Number( motion.parallax || 0 ) ||
		true === motion.sticky
	);
}

/**
 * Normalise + clamp a motion setting. Mirrors the server-side sanitising, so
 * the editor can never ask for something the front end won't honour.
 *
 * @param {?Object} motion Raw attribute value.
 * @return {Object} Safe motion settings.
 */
export function normalizeMotion( motion ) {
	const raw = motion || {};
	const clamp = ( value, min, max, fallback ) => {
		const number = Number( value );
		if ( Number.isNaN( number ) ) {
			return fallback;
		}
		return Math.min( max, Math.max( min, number ) );
	};

	return {
		animation: ANIMATIONS.includes( raw.animation ) ? raw.animation : '',
		duration: clamp( raw.duration, 100, 2000, DEFAULTS.duration ),
		delay: clamp( raw.delay, 0, 2000, DEFAULTS.delay ),
		parallax: clamp( raw.parallax, -50, 50, DEFAULTS.parallax ),
		sticky: true === raw.sticky,
		stickyOffset: clamp( raw.stickyOffset, 0, 400, DEFAULTS.stickyOffset ),
	};
}

/**
 * Short summary of the active effects, for the editor's block indicator.
 *
 * @param {?Object} motion The block's motion attribute.
 * @return {string} Summary, or '' when nothing is active.
 */
export function describeMotion( motion ) {
	if ( ! hasMotion( motion ) ) {
		return '';
	}
	const parts = [];
	if ( ANIMATIONS.includes( motion.animation ) ) {
		parts.push( motion.animation );
	}
	if ( 0 !== Number( motion.parallax || 0 ) ) {
		parts.push( __( 'parallax', 'rayetun-accessible-blocks' ) );
	}
	if ( true === motion.sticky ) {
		parts.push( __( 'sticky', 'rayetun-accessible-blocks' ) );
	}
	return parts.join( ' · ' );
}
