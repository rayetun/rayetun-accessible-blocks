/**
 * Interactive-state accessibility checks for AbleBlocks blocks.
 *
 * Deliberately scoped to what only the block author can get wrong in a block's
 * *configuration* — an empty menu, a dialog that only Escape can close, a slide
 * with no content. General content checks (heading order, alt text, link text)
 * are intentionally out of scope: dedicated tools like Block Accessibility
 * Checks and Editoria11y already do those well, and duplicating them would just
 * add noise. Our niche is the interactive blocks' own accessible setup.
 *
 * Each check's `run` is a pure function of a block's attributes and its direct
 * inner-block count, returning `true` when the ISSUE is present. Pure by design
 * so the whole registry is unit-testable without a DOM or the editor.
 */

import { __ } from '@wordpress/i18n';

import { contrastRatio, NON_TEXT_CONTRAST_MIN } from './contrast';

const isBlank = ( value ) => ! String( value ?? '' ).trim();

// Light/Dark control-style presets. Keep these values in sync with the
// `--ableblocks-slider-control-*` defaults in blocks/slider/style.scss.
const CONTROL_PRESETS = {
	light: { bg: '#ffffff', fg: '#1e1e1e' },
	dark: { bg: '#1e1e1e', fg: '#ffffff' },
};

/**
 * Effective slider control colors: custom overrides when set, otherwise the
 * Light/Dark preset. Mirrors how blocks/slider/render.php + style.scss resolve
 * them at render time.
 *
 * @param {Object} attributes Slider block attributes.
 * @return {{bg:string, fg:string}} Effective background and icon colors.
 */
export function resolveControlColors( attributes ) {
	const preset =
		CONTROL_PRESETS[
			'dark' === attributes.controlStyle ? 'dark' : 'light'
		];
	return {
		bg: attributes.controlBackground || preset.bg,
		fg: attributes.controlColor || preset.fg,
	};
}

export const CHECKS = [
	// --- Menu ------------------------------------------------------------
	{
		id: 'menu-empty',
		block: 'ableblocks/menu',
		level: 'error',
		title: __( 'Menu has no items', 'ableblocks' ),
		message: __(
			'Add at least one Menu Item — an empty navigation menu gives keyboard and screen-reader users nothing to operate.',
			'ableblocks'
		),
		run: ( { innerBlockCount } ) => innerBlockCount === 0,
	},
	{
		id: 'menu-no-label',
		block: 'ableblocks/menu',
		level: 'warning',
		title: __( 'Menu has no accessible label', 'ableblocks' ),
		message: __(
			'Give the menu an accessible label (e.g. “Main” or “Footer”). When a page has more than one navigation, screen-reader users rely on the label to tell them apart.',
			'ableblocks'
		),
		run: ( { attributes } ) => isBlank( attributes.ariaLabel ),
	},

	// --- Menu item -------------------------------------------------------
	{
		id: 'menuitem-empty-label',
		block: 'ableblocks/menu-item',
		level: 'error',
		title: __( 'Menu item has no label', 'ableblocks' ),
		message: __(
			'This item has no text, so it won’t appear on the front end and its link or submenu button would have no accessible name. Add a label.',
			'ableblocks'
		),
		run: ( { attributes } ) => isBlank( attributes.label ),
	},
	{
		id: 'menuitem-dead',
		block: 'ableblocks/menu-item',
		level: 'warning',
		title: __( 'Menu item goes nowhere', 'ableblocks' ),
		message: __(
			'This item has no link and no submenu, so it renders as plain text that looks interactive but does nothing. Add a URL, or add child items to make it a submenu.',
			'ableblocks'
		),
		run: ( { attributes, innerBlockCount } ) =>
			isBlank( attributes.url ) && innerBlockCount === 0,
	},

	// --- Modal -----------------------------------------------------------
	{
		id: 'modal-generic-name',
		block: 'ableblocks/modal',
		level: 'warning',
		title: __( 'Dialog has only a generic name', 'ableblocks' ),
		message: __(
			'With no dialog title and no button text, screen readers announce this dialog as the generic “Open dialog”. Add a dialog title or button text so its purpose is clear.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			isBlank( attributes.dialogTitle ) &&
			isBlank( attributes.triggerText ),
	},
	{
		id: 'modal-close-only-escape',
		block: 'ableblocks/modal',
		level: 'warning',
		title: __( 'Only the Escape key closes this dialog', 'ableblocks' ),
		message: __(
			'The close button and click-outside-to-close are both off. Escape still works, but pointer and touch users have no visible way to close the dialog. Turn on at least one.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			false === attributes.showCloseButton &&
			false === attributes.closeOnBackdrop,
	},

	// --- Slide -----------------------------------------------------------
	{
		id: 'slide-empty',
		block: 'ableblocks/slide',
		level: 'warning',
		title: __( 'Slide is empty', 'ableblocks' ),
		message: __(
			'This slide has no content. Add something, or remove the slide so screen-reader users aren’t moved to a blank one.',
			'ableblocks'
		),
		run: ( { innerBlockCount } ) => innerBlockCount === 0,
	},

	// --- Slider ----------------------------------------------------------
	{
		id: 'slider-fast-autoplay',
		block: 'ableblocks/slider',
		level: 'warning',
		title: __( 'Auto-advance is very fast', 'ableblocks' ),
		message: __(
			'Slides change faster than many people can read. A pause button is always provided, but consider 4 seconds or more between slides.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			true === attributes.autoplay &&
			Number( attributes.intervalMs ) < 4000,
	},
	{
		id: 'slider-control-contrast',
		block: 'ableblocks/slider',
		level: 'error',
		title: __( 'Control colors have low contrast', 'ableblocks' ),
		message: __(
			'The control icon and its button background don’t meet the 3:1 minimum for interface components (WCAG 1.4.11), so the arrows and pause button may be hard to see. Choose a stronger pairing, or switch back to the Light/Dark preset.',
			'ableblocks'
		),
		run: ( { attributes } ) => {
			const { bg, fg } = resolveControlColors( attributes );
			const ratio = contrastRatio( fg, bg );
			// null = a color we can't parse; don't raise a false alarm.
			return null !== ratio && ratio < NON_TEXT_CONTRAST_MIN;
		},
	},

	// --- Data table ------------------------------------------------------
	{
		id: 'datatable-empty',
		block: 'ableblocks/data-table',
		level: 'error',
		title: __( 'Table has no columns or rows', 'ableblocks' ),
		message: __(
			'Add at least one column and one row — an empty table conveys nothing to any reader.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			! Array.isArray( attributes.columns ) ||
			attributes.columns.length === 0 ||
			! Array.isArray( attributes.rows ) ||
			attributes.rows.length === 0,
	},
	{
		id: 'datatable-no-caption',
		block: 'ableblocks/data-table',
		level: 'warning',
		title: __( 'Table has no caption', 'ableblocks' ),
		message: __(
			'Add a caption describing the table. It orients screen-reader users and gives the responsive scroll region an accessible name.',
			'ableblocks'
		),
		run: ( { attributes } ) => isBlank( attributes.caption ),
	},
	{
		id: 'datatable-empty-header',
		block: 'ableblocks/data-table',
		level: 'warning',
		title: __( 'A column header is empty', 'ableblocks' ),
		message: __(
			'Every column needs a header — screen readers announce the header with each cell, so a blank one leaves cells unlabelled.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			Array.isArray( attributes.columns ) &&
			attributes.columns.some( ( label ) => isBlank( label ) ),
	},

	// --- Pricing table / plan --------------------------------------------
	{
		id: 'pricingtable-empty',
		block: 'ableblocks/pricing-table',
		level: 'error',
		title: __( 'Pricing table has no plans', 'ableblocks' ),
		message: __(
			'Add at least one Pricing Plan — an empty pricing table shows nothing to compare.',
			'ableblocks'
		),
		run: ( { innerBlockCount } ) => innerBlockCount === 0,
	},
	{
		id: 'pricingplan-no-name',
		block: 'ableblocks/pricing-plan',
		level: 'warning',
		title: __( 'Plan has no name', 'ableblocks' ),
		message: __(
			'Give the plan a name so its heading, and any screen-reader summary, identify it.',
			'ableblocks'
		),
		run: ( { attributes } ) => isBlank( attributes.name ),
	},
	{
		id: 'pricingplan-no-price',
		block: 'ableblocks/pricing-plan',
		level: 'warning',
		title: __( 'Plan has no price', 'ableblocks' ),
		message: __(
			'Add a monthly and/or annual price. With both blank, the plan shows an empty price where readers expect a figure.',
			'ableblocks'
		),
		run: ( { attributes } ) =>
			isBlank( attributes.priceMonthly ) &&
			isBlank( attributes.priceAnnual ),
	},
];

/**
 * Block names the checker knows about (deduplicated from the registry).
 *
 * @type {string[]}
 */
export const CHECKED_BLOCKS = [
	...new Set( CHECKS.map( ( check ) => check.block ) ),
];

/**
 * Run every check for a block and return the ones whose issue is present.
 *
 * @param {string} blockName Block type name.
 * @param {Object} context   { attributes, innerBlockCount }.
 * @return {Array} Matching check objects (the active issues).
 */
export function runChecks( blockName, context ) {
	return CHECKS.filter(
		( check ) => check.block === blockName && check.run( context )
	);
}
