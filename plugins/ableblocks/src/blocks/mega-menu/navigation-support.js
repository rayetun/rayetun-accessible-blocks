/**
 * Teaching core/navigation to accept the mega menu.
 *
 * Pure and side-effect free (no registration, no styles) so it can be unit
 * tested directly — same split as editor/motion.js vs editor/motion-panel.js.
 *
 * WP 7.0 declares navigation's allowedBlocks in its block.json, which makes it
 * part of the block's settings and therefore filterable here — no core patch,
 * no fork. That is a real contract with core, and the one place ADR-006's
 * approach could break: see block-support.test.js.
 */

export const NAVIGATION_BLOCK = 'core/navigation';
export const MEGA_MENU_BLOCK = 'ableblocks/mega-menu';

/**
 * Resolve the effective open trigger for an item.
 *
 * 'inherit' follows the Navigation block's own "Open on click" setting, so our
 * item behaves like its neighbours instead of arguing with them. Mirrors the
 * same resolution in render.php — keep the two in step.
 *
 * Note this only decides what POINTER hover does. The toggle is a real button
 * either way: click, Enter and Space always open the panel.
 *
 * @param {string}  trigger             The item's trigger attribute.
 * @param {boolean} openSubmenusOnClick Navigation's context value.
 * @return {string} 'click' or 'hover'.
 */
export function resolveTrigger( trigger, openSubmenusOnClick ) {
	if ( 'click' === trigger || 'hover' === trigger ) {
		return trigger;
	}
	return openSubmenusOnClick ? 'click' : 'hover';
}

/**
 * Add the mega menu to core/navigation's allowed inner blocks.
 *
 * @param {Object} settings Block settings.
 * @param {string} name     Block name.
 * @return {Object} Settings, with our block allowed inside Navigation.
 */
export function allowInsideNavigation( settings, name ) {
	if (
		NAVIGATION_BLOCK !== name ||
		! Array.isArray( settings.allowedBlocks )
	) {
		return settings;
	}
	if ( settings.allowedBlocks.includes( MEGA_MENU_BLOCK ) ) {
		return settings;
	}
	return {
		...settings,
		allowedBlocks: [ ...settings.allowedBlocks, MEGA_MENU_BLOCK ],
	};
}
