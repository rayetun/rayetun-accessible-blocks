/**
 * Guards our one hard dependency on core's internals.
 *
 * The mega menu can only be inserted into core/navigation because WP 7.0
 * declares navigation's allowedBlocks in its block.json, which makes it part of
 * the block's settings and therefore filterable. That is a real contract with
 * core, and it is the single point where ADR-006's whole approach could break:
 * if a future release moves the list back into edit.js, our filter silently
 * stops applying and the block quietly vanishes from the inserter.
 *
 * These tests can't see core's block.json, so they pin OUR side of the
 * contract — the filter's behaviour given what core hands it.
 */

import { allowInsideNavigation } from './navigation-support';

describe( 'allowInsideNavigation', () => {
	const navSettings = () => ( {
		allowedBlocks: [ 'core/navigation-link', 'core/navigation-submenu' ],
	} );

	it( 'adds the mega menu to core/navigation', () => {
		const result = allowInsideNavigation(
			navSettings(),
			'core/navigation'
		);
		expect( result.allowedBlocks ).toContain( 'ableblocks/mega-menu' );
		// Core's own entries survive.
		expect( result.allowedBlocks ).toContain( 'core/navigation-link' );
		expect( result.allowedBlocks ).toContain( 'core/navigation-submenu' );
	} );

	it( 'leaves every other block alone', () => {
		const settings = navSettings();
		expect( allowInsideNavigation( settings, 'core/group' ) ).toBe(
			settings
		);
		expect( allowInsideNavigation( settings, 'core/paragraph' ) ).toBe(
			settings
		);
	} );

	it( 'is idempotent — the filter can run more than once', () => {
		const once = allowInsideNavigation( navSettings(), 'core/navigation' );
		const twice = allowInsideNavigation( once, 'core/navigation' );
		expect(
			twice.allowedBlocks.filter( ( b ) => 'ableblocks/mega-menu' === b )
		).toHaveLength( 1 );
		expect( twice ).toBe( once );
	} );

	it( 'bails when core stops declaring allowedBlocks in settings', () => {
		// The failure mode this file exists for: if navigation's list moves out
		// of block.json, settings.allowedBlocks is undefined. Return untouched
		// rather than inventing a list that would lock every core item OUT.
		const settings = { title: 'Navigation' };
		expect( allowInsideNavigation( settings, 'core/navigation' ) ).toBe(
			settings
		);
	} );
} );
