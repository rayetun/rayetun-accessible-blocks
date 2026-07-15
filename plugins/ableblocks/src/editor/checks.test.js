import { runChecks, CHECKED_BLOCKS, resolveControlColors } from './checks';

/**
 * Convenience: return the set of triggered check ids for a block/context.
 *
 * @param {string} blockName Block type name.
 * @param {Object} context   Check context ({ attributes, innerBlockCount }).
 * @return {string[]} Triggered check ids.
 */
function ids( blockName, context ) {
	return runChecks( blockName, context ).map( ( c ) => c.id );
}

describe( 'CHECKED_BLOCKS', () => {
	it( 'covers the interactive blocks that can be misconfigured', () => {
		expect( CHECKED_BLOCKS.sort() ).toEqual(
			[
				'ableblocks/menu',
				'ableblocks/menu-item',
				'ableblocks/modal',
				'ableblocks/slide',
				'ableblocks/slider',
				'ableblocks/data-table',
				'ableblocks/pricing-table',
				'ableblocks/pricing-plan',
			].sort()
		);
	} );
} );

describe( 'menu checks', () => {
	it( 'flags an empty menu as an error', () => {
		expect(
			ids( 'ableblocks/menu', {
				attributes: { ariaLabel: 'Main' },
				innerBlockCount: 0,
			} )
		).toContain( 'menu-empty' );
	} );

	it( 'passes a labelled menu with items', () => {
		expect(
			ids( 'ableblocks/menu', {
				attributes: { ariaLabel: 'Main' },
				innerBlockCount: 3,
			} )
		).toEqual( [] );
	} );

	it( 'warns when the accessible label is blank', () => {
		expect(
			ids( 'ableblocks/menu', {
				attributes: { ariaLabel: '   ' },
				innerBlockCount: 2,
			} )
		).toEqual( [ 'menu-no-label' ] );
	} );
} );

describe( 'menu-item checks', () => {
	it( 'errors on an empty label', () => {
		expect(
			ids( 'ableblocks/menu-item', {
				attributes: { label: '', url: '/x' },
				innerBlockCount: 0,
			} )
		).toContain( 'menuitem-empty-label' );
	} );

	it( 'warns when it has neither a link nor a submenu', () => {
		expect(
			ids( 'ableblocks/menu-item', {
				attributes: { label: 'Dead', url: '' },
				innerBlockCount: 0,
			} )
		).toEqual( [ 'menuitem-dead' ] );
	} );

	it( 'passes a normal link', () => {
		expect(
			ids( 'ableblocks/menu-item', {
				attributes: { label: 'Home', url: '/' },
				innerBlockCount: 0,
			} )
		).toEqual( [] );
	} );

	it( 'passes a submenu parent with children even without a URL', () => {
		expect(
			ids( 'ableblocks/menu-item', {
				attributes: { label: 'About', url: '' },
				innerBlockCount: 2,
			} )
		).toEqual( [] );
	} );
} );

describe( 'modal checks', () => {
	it( 'warns when both close affordances are off', () => {
		expect(
			ids( 'ableblocks/modal', {
				attributes: {
					triggerText: 'Open',
					dialogTitle: 'Hi',
					showCloseButton: false,
					closeOnBackdrop: false,
				},
				innerBlockCount: 1,
			} )
		).toContain( 'modal-close-only-escape' );
	} );

	it( 'does not warn when the close button is on', () => {
		expect(
			ids( 'ableblocks/modal', {
				attributes: {
					triggerText: 'Open',
					dialogTitle: 'Hi',
					showCloseButton: true,
					closeOnBackdrop: false,
				},
				innerBlockCount: 1,
			} )
		).not.toContain( 'modal-close-only-escape' );
	} );

	it( 'warns about a generic name only when title and trigger are both blank', () => {
		expect(
			ids( 'ableblocks/modal', {
				attributes: { triggerText: '', dialogTitle: '' },
				innerBlockCount: 1,
			} )
		).toContain( 'modal-generic-name' );

		expect(
			ids( 'ableblocks/modal', {
				attributes: { triggerText: 'Sign up', dialogTitle: '' },
				innerBlockCount: 1,
			} )
		).not.toContain( 'modal-generic-name' );
	} );
} );

describe( 'slide and slider checks', () => {
	it( 'warns on an empty slide', () => {
		expect(
			ids( 'ableblocks/slide', { attributes: {}, innerBlockCount: 0 } )
		).toEqual( [ 'slide-empty' ] );
	} );

	it( 'warns on fast autoplay but not on slow or disabled autoplay', () => {
		expect(
			ids( 'ableblocks/slider', {
				attributes: { autoplay: true, intervalMs: 2000 },
				innerBlockCount: 3,
			} )
		).toEqual( [ 'slider-fast-autoplay' ] );

		expect(
			ids( 'ableblocks/slider', {
				attributes: { autoplay: true, intervalMs: 5000 },
				innerBlockCount: 3,
			} )
		).toEqual( [] );

		expect(
			ids( 'ableblocks/slider', {
				attributes: { autoplay: false, intervalMs: 1000 },
				innerBlockCount: 3,
			} )
		).toEqual( [] );
	} );
} );

describe( 'slider control-colour contrast', () => {
	it( 'resolves to the Light preset when nothing is customised', () => {
		expect( resolveControlColors( {} ) ).toEqual( {
			bg: '#ffffff',
			fg: '#1e1e1e',
		} );
	} );

	it( 'resolves to the Dark preset', () => {
		expect( resolveControlColors( { controlStyle: 'dark' } ) ).toEqual( {
			bg: '#1e1e1e',
			fg: '#ffffff',
		} );
	} );

	it( 'lets custom colors override the preset', () => {
		expect(
			resolveControlColors( {
				controlStyle: 'light',
				controlBackground: '#4b2e83',
				controlColor: '#ffffff',
			} )
		).toEqual( { bg: '#4b2e83', fg: '#ffffff' } );
	} );

	it( 'passes safe presets and a good custom pairing', () => {
		expect(
			ids( 'ableblocks/slider', { attributes: {}, innerBlockCount: 3 } )
		).toEqual( [] );
		expect(
			ids( 'ableblocks/slider', {
				attributes: {
					controlBackground: '#4b2e83',
					controlColor: '#ffffff',
				},
				innerBlockCount: 3,
			} )
		).toEqual( [] );
	} );

	it( 'flags a low-contrast custom pairing as an error', () => {
		expect(
			ids( 'ableblocks/slider', {
				attributes: {
					controlBackground: '#333333',
					controlColor: '#555555',
				},
				innerBlockCount: 3,
			} )
		).toContain( 'slider-control-contrast' );
	} );

	it( 'flags a custom background left against the default dark icon', () => {
		// User darkens the button but leaves the (light-preset) dark icon.
		expect(
			ids( 'ableblocks/slider', {
				attributes: { controlBackground: '#222222' },
				innerBlockCount: 3,
			} )
		).toContain( 'slider-control-contrast' );
	} );
} );

describe( 'data-table checks', () => {
	const good = {
		caption: 'Quarterly results',
		columns: [ 'Quarter', 'Revenue' ],
		rows: [ [ 'Q1', '100' ] ],
	};

	it( 'passes a captioned table with columns and rows', () => {
		expect( ids( 'ableblocks/data-table', { attributes: good } ) ).toEqual(
			[]
		);
	} );

	it( 'errors when there are no columns or no rows', () => {
		expect(
			ids( 'ableblocks/data-table', {
				attributes: { caption: 'x', columns: [], rows: [] },
			} )
		).toContain( 'datatable-empty' );
		expect(
			ids( 'ableblocks/data-table', {
				attributes: { caption: 'x', columns: [ 'A' ], rows: [] },
			} )
		).toContain( 'datatable-empty' );
	} );

	it( 'warns when the caption is missing', () => {
		expect(
			ids( 'ableblocks/data-table', {
				attributes: { ...good, caption: '' },
			} )
		).toContain( 'datatable-no-caption' );
	} );

	it( 'warns when any column header is blank', () => {
		expect(
			ids( 'ableblocks/data-table', {
				attributes: { ...good, columns: [ 'Quarter', '' ] },
			} )
		).toContain( 'datatable-empty-header' );
	} );
} );

describe( 'pricing checks', () => {
	it( 'errors when the pricing table has no plans', () => {
		expect(
			ids( 'ableblocks/pricing-table', {
				attributes: {},
				innerBlockCount: 0,
			} )
		).toEqual( [ 'pricingtable-empty' ] );
		expect(
			ids( 'ableblocks/pricing-table', {
				attributes: {},
				innerBlockCount: 2,
			} )
		).toEqual( [] );
	} );

	it( 'warns on a plan with no name or no price', () => {
		expect(
			ids( 'ableblocks/pricing-plan', {
				attributes: { name: '', priceMonthly: '$9', priceAnnual: '' },
			} )
		).toEqual( [ 'pricingplan-no-name' ] );

		expect(
			ids( 'ableblocks/pricing-plan', {
				attributes: {
					name: 'Pro',
					priceMonthly: '',
					priceAnnual: '',
				},
			} )
		).toEqual( [ 'pricingplan-no-price' ] );
	} );

	it( 'passes a fully-configured plan', () => {
		expect(
			ids( 'ableblocks/pricing-plan', {
				attributes: {
					name: 'Pro',
					priceMonthly: '$19',
					priceAnnual: '$190',
				},
			} )
		).toEqual( [] );
	} );
} );
