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
import { applyFilters } from '@wordpress/hooks';

import { contrastRatio, TEXT_CONTRAST_MIN } from './contrast';

const isBlank = ( value ) => ! String( value ?? '' ).trim();

// The mega panel's own default surface. Keep in sync with the
// `--ableblocks-mega-bg` fallback in blocks/mega-menu/style.scss.
const MEGA_PANEL_DEFAULT_BG = '#ffffff';

/**
 * Effective mega-panel text/background colours, as far as attributes can tell.
 *
 * Block supports write custom colours to `style.color.*` as real values, but
 * palette choices arrive as slugs (`textColor: 'accent-2'`) and gradients as
 * CSS strings — neither resolvable to a colour without the theme's palette,
 * which isn't available to a pure function. Those return null so the check
 * stays silent: a contrast tool that cries wolf gets ignored, and a wrong
 * "fails" on a theme colour is worse than no answer.
 *
 * @param {Object} attributes Mega menu block attributes.
 * @return {{text: ?string, background: ?string}} Resolvable colours, or nulls.
 */
export function resolvePanelColors( attributes ) {
	const none = { text: null, background: null };
	const style = attributes?.style?.color ?? {};

	// Palette slug or gradient anywhere in the pair → not resolvable here.
	if (
		attributes?.backgroundColor ||
		attributes?.textColor ||
		style.gradient
	) {
		return none;
	}

	// Text left to inherit from the theme is likewise unknowable.
	if ( ! style.text ) {
		return none;
	}

	return {
		text: style.text,
		background: style.background || MEGA_PANEL_DEFAULT_BG,
	};
}

export const CHECKS = [
	// --- Mega Menu -------------------------------------------------------
	// (These replace the old menu / menu-item checks, which went with those
	// blocks in ADR-006.)
	{
		id: 'megamenu-no-label',
		block: 'ableblocks/mega-menu',
		level: 'error',
		title: __( 'Mega menu item has no label', 'rayetun-accessible-blocks' ),
		message: __(
			'Without a label the toggle is announced only as “button”, and the item is skipped entirely on the front end. Add the text that should appear in the navigation.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.label ),
	},
	{
		id: 'megamenu-empty',
		block: 'ableblocks/mega-menu',
		level: 'error',
		title: __( 'Mega menu panel is empty', 'rayetun-accessible-blocks' ),
		message: __(
			'This item opens a panel with nothing in it. Add the links, columns or images the panel should hold — or use a plain navigation link instead.',
			'rayetun-accessible-blocks'
		),
		run: ( { innerBlockCount } ) => 0 === innerBlockCount,
	},
	{
		id: 'megamenu-panel-contrast',
		block: 'ableblocks/mega-menu',
		level: 'error',
		title: __( 'Panel text is hard to read', 'rayetun-accessible-blocks' ),
		message: __(
			'The panel’s text and background colours fall below the 4.5:1 minimum for body text (WCAG 1.4.3). Darken the text or lighten the background.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => {
			const { text, background } = resolvePanelColors( attributes );
			if ( ! text || ! background ) {
				return false;
			}
			const ratio = contrastRatio( text, background );
			return null !== ratio && ratio < TEXT_CONTRAST_MIN;
		},
	},

	// --- Mega Menu Section -----------------------------------------------
	{
		id: 'megasection-no-label',
		block: 'ableblocks/mega-section',
		level: 'error',
		title: __( 'Category has no label', 'rayetun-accessible-blocks' ),
		message: __(
			'The rail button for this category would have no name, so a screen reader announces only “tab”. Add a label.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.label ),
	},
	{
		id: 'megasection-empty',
		block: 'ableblocks/mega-section',
		level: 'warning',
		title: __( 'Category has no content', 'rayetun-accessible-blocks' ),
		message: __(
			'Selecting this category would reveal an empty area. Add the links or content it should show.',
			'rayetun-accessible-blocks'
		),
		run: ( { innerBlockCount } ) => 0 === innerBlockCount,
	},

	// --- Modal -----------------------------------------------------------
	{
		id: 'modal-generic-name',
		block: 'ableblocks/modal',
		level: 'warning',
		title: __(
			'Dialog has only a generic name',
			'rayetun-accessible-blocks'
		),
		message: __(
			'With no dialog title and no button text, screen readers announce this dialog as the generic “Open dialog”. Add a dialog title or button text so its purpose is clear.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			isBlank( attributes.dialogTitle ) &&
			isBlank( attributes.triggerText ),
	},
	{
		id: 'modal-close-only-escape',
		block: 'ableblocks/modal',
		level: 'warning',
		title: __(
			'Only the Escape key closes this dialog',
			'rayetun-accessible-blocks'
		),
		message: __(
			'The close button and click-outside-to-close are both off. Escape still works, but pointer and touch users have no visible way to close the dialog. Turn on at least one.',
			'rayetun-accessible-blocks'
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
		title: __( 'Slide is empty', 'rayetun-accessible-blocks' ),
		message: __(
			'This slide has no content. Add something, or remove the slide so screen-reader users aren’t moved to a blank one.',
			'rayetun-accessible-blocks'
		),
		run: ( { innerBlockCount } ) => innerBlockCount === 0,
	},

	// --- Slider ----------------------------------------------------------
	{
		id: 'slider-fast-autoplay',
		block: 'ableblocks/slider',
		level: 'warning',
		title: __( 'Auto-advance is very fast', 'rayetun-accessible-blocks' ),
		message: __(
			'Slides change faster than many people can read. A pause button is always provided, but consider 4 seconds or more between slides.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			true === attributes.autoplay &&
			Number( attributes.autoplaySeconds ) < 4,
	},

	// --- Data table ------------------------------------------------------
	{
		id: 'datatable-empty',
		block: 'ableblocks/data-table',
		level: 'error',
		title: __(
			'Table has no columns or rows',
			'rayetun-accessible-blocks'
		),
		message: __(
			'Add at least one column and one row — an empty table conveys nothing to any reader.',
			'rayetun-accessible-blocks'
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
		title: __( 'Table has no caption', 'rayetun-accessible-blocks' ),
		message: __(
			'Add a caption describing the table. It orients screen-reader users and gives the responsive scroll region an accessible name.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.caption ),
	},
	{
		id: 'datatable-empty-header',
		block: 'ableblocks/data-table',
		level: 'warning',
		title: __( 'A column header is empty', 'rayetun-accessible-blocks' ),
		message: __(
			'Every column needs a header — screen readers announce the header with each cell, so a blank one leaves cells unlabelled.',
			'rayetun-accessible-blocks'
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
		title: __( 'Pricing table has no plans', 'rayetun-accessible-blocks' ),
		message: __(
			'Add at least one Pricing Plan — an empty pricing table shows nothing to compare.',
			'rayetun-accessible-blocks'
		),
		run: ( { innerBlockCount } ) => innerBlockCount === 0,
	},
	{
		id: 'pricingplan-no-name',
		block: 'ableblocks/pricing-plan',
		level: 'warning',
		title: __( 'Plan has no name', 'rayetun-accessible-blocks' ),
		message: __(
			'Give the plan a name so its heading, and any screen-reader summary, identify it.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.name ),
	},
	{
		id: 'pricingplan-no-price',
		block: 'ableblocks/pricing-plan',
		level: 'warning',
		title: __( 'Plan has no price', 'rayetun-accessible-blocks' ),
		message: __(
			'Add a monthly and/or annual price. With both blank, the plan shows an empty price where readers expect a figure.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			isBlank( attributes.priceMonthly ) &&
			isBlank( attributes.priceAnnual ),
	},

	// --- Video popup -----------------------------------------------------
	{
		id: 'videopopup-no-title',
		block: 'ableblocks/video-popup',
		level: 'error',
		title: __( 'Video has no title', 'rayetun-accessible-blocks' ),
		message: __(
			'Without a title, the play button announces only “Play video” and the player is an unnamed frame. Add a video title describing what it shows.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.videoTitle ),
	},

	// --- Countdown -------------------------------------------------------
	{
		id: 'countdown-no-date',
		block: 'ableblocks/countdown',
		level: 'error',
		title: __(
			'Countdown has no target date',
			'rayetun-accessible-blocks'
		),
		message: __(
			'Pick the date and time to count down to — without one the countdown shows nothing on the front end.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.targetDate ),
	},

	// --- Testimonial -----------------------------------------------------
	{
		id: 'testimonial-no-quote',
		block: 'ableblocks/testimonial',
		level: 'error',
		title: __( 'Testimonial has no text', 'rayetun-accessible-blocks' ),
		message: __(
			'Add the testimonial or review text — without it the block renders nothing on the front end.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.quote ),
	},

	// --- Product card ----------------------------------------------------
	{
		id: 'productcard-no-title',
		block: 'ableblocks/product-card',
		level: 'error',
		title: __( 'Product has no title', 'rayetun-accessible-blocks' ),
		message: __(
			'Add a product title. It becomes the card’s heading and names its link and button.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) => isBlank( attributes.title ),
	},
	{
		id: 'productcard-image-alt',
		block: 'ableblocks/product-card',
		level: 'warning',
		title: __(
			'Product image has no alt text',
			'rayetun-accessible-blocks'
		),
		message: __(
			'Describe the product image so screen-reader users know what it shows. A product photo is content, not decoration.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			!! attributes.imageUrl && isBlank( attributes.imageAlt ),
	},

	// --- Before / After --------------------------------------------------
	{
		id: 'beforeafter-missing-image',
		block: 'ableblocks/before-after',
		level: 'error',
		title: __( 'Comparison needs two images', 'rayetun-accessible-blocks' ),
		message: __(
			'Add both a before and an after image — with only one there is nothing to compare, and the block renders nothing on the front end.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			isBlank( attributes.beforeUrl ) || isBlank( attributes.afterUrl ),
	},
	{
		id: 'beforeafter-before-alt',
		block: 'ableblocks/before-after',
		level: 'warning',
		title: __(
			'Before image has no alt text',
			'rayetun-accessible-blocks'
		),
		message: __(
			'Describe the before image. A screen-reader user perceives the comparison through the two descriptions, not the visual wipe.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			!! attributes.beforeUrl && isBlank( attributes.beforeAlt ),
	},
	{
		id: 'beforeafter-after-alt',
		block: 'ableblocks/before-after',
		level: 'warning',
		title: __( 'After image has no alt text', 'rayetun-accessible-blocks' ),
		message: __(
			'Describe the after image. A screen-reader user perceives the comparison through the two descriptions, not the visual wipe.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			!! attributes.afterUrl && isBlank( attributes.afterAlt ),
	},

	// --- Image Hotspot ---------------------------------------------------
	{
		id: 'imagehotspot-no-alt',
		block: 'ableblocks/image-hotspot',
		level: 'warning',
		title: __(
			'Hotspot image has no alt text',
			'rayetun-accessible-blocks'
		),
		message: __(
			'Describe the image the hotspots sit on. A screen-reader user needs to know what the picture shows before the pins mean anything.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			!! attributes.imageUrl && isBlank( attributes.imageAlt ),
	},
	{
		id: 'imagehotspot-hotspot-no-title',
		block: 'ableblocks/image-hotspot',
		level: 'warning',
		title: __( 'A hotspot has no title', 'rayetun-accessible-blocks' ),
		message: __(
			'Give every hotspot a title — it is the pin’s accessible name. Without one the pin announces only as “Hotspot N”, which tells a screen-reader user nothing.',
			'rayetun-accessible-blocks'
		),
		run: ( { attributes } ) =>
			Array.isArray( attributes.hotspots ) &&
			attributes.hotspots.some(
				( hotspot ) => hotspot && isBlank( hotspot.title )
			),
	},
];

/**
 * The active check registry, with any add-on rules merged in.
 *
 * An extension can add its own checks (e.g. WooCommerce-specific rules) with:
 *
 *     wp.hooks.addFilter( 'ableblocks.editorChecks', 'my-addon', ( checks ) =>
 *         [ ...checks, myRule ] );
 *
 * Each rule keeps the same shape: { id, block, level, title, message, run }.
 * Applied per-call so a filter registered after this module loads still counts.
 *
 * @return {Array} The full check list.
 */
function getChecks() {
	return applyFilters( 'ableblocks.editorChecks', CHECKS );
}

/**
 * Block names the checker knows about (deduplicated from the active registry).
 *
 * @return {string[]} Block type names that have at least one check.
 */
export function getCheckedBlocks() {
	return [ ...new Set( getChecks().map( ( check ) => check.block ) ) ];
}

/**
 * The built-in checked blocks (no add-on filters applied). Kept for the unit
 * suite and callers that only need the core set; runtime code should prefer
 * getCheckedBlocks() so add-on blocks are covered too.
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
	return getChecks().filter(
		( check ) => check.block === blockName && check.run( context )
	);
}
