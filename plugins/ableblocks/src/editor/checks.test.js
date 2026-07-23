import {
	runChecks,
	CHECKED_BLOCKS,
	resolveControlColors,
	resolvePanelColors,
} from './checks';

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
				'ableblocks/mega-menu',
				'ableblocks/mega-section',
				'ableblocks/modal',
				'ableblocks/slide',
				'ableblocks/slider',
				'ableblocks/data-table',
				'ableblocks/pricing-table',
				'ableblocks/pricing-plan',
				'ableblocks/video-popup',
				'ableblocks/countdown',
				'ableblocks/testimonial',
				'ableblocks/product-card',
				'ableblocks/before-after',
			].sort()
		);
	} );
} );

describe( 'mega-menu checks', () => {
	const good = { label: 'Products', style: {} };

	it( 'passes a labelled item with content', () => {
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: good,
				innerBlockCount: 1,
			} )
		).toEqual( [] );
	} );

	it( 'errors on a missing label', () => {
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: { ...good, label: '   ' },
				innerBlockCount: 1,
			} )
		).toContain( 'megamenu-no-label' );
	} );

	it( 'errors on an empty panel', () => {
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: good,
				innerBlockCount: 0,
			} )
		).toContain( 'megamenu-empty' );
	} );

	it( 'flags panel text below 4.5:1 against the panel background', () => {
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: {
					...good,
					style: {
						color: { text: '#bbbbbb', background: '#ffffff' },
					},
				},
				innerBlockCount: 1,
			} )
		).toContain( 'megamenu-panel-contrast' );
	} );

	it( 'passes a legible pairing', () => {
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: {
					...good,
					style: {
						color: { text: '#1e1e1e', background: '#ffffff' },
					},
				},
				innerBlockCount: 1,
			} )
		).not.toContain( 'megamenu-panel-contrast' );
	} );

	it( 'checks custom text against the panel’s own default background', () => {
		// No background set: the panel is white by default, so light grey text
		// is unreadable and we can say so without knowing the theme.
		expect(
			ids( 'ableblocks/mega-menu', {
				attributes: { ...good, style: { color: { text: '#dddddd' } } },
				innerBlockCount: 1,
			} )
		).toContain( 'megamenu-panel-contrast' );
	} );
} );

describe( 'mega-section checks', () => {
	it( 'passes a labelled category with content', () => {
		expect(
			ids( 'ableblocks/mega-section', {
				attributes: { label: 'Banking' },
				innerBlockCount: 2,
			} )
		).toEqual( [] );
	} );

	it( 'errors on a category with no label', () => {
		expect(
			ids( 'ableblocks/mega-section', {
				attributes: { label: '' },
				innerBlockCount: 2,
			} )
		).toContain( 'megasection-no-label' );
	} );

	it( 'warns on a category with no content', () => {
		expect(
			ids( 'ableblocks/mega-section', {
				attributes: { label: 'Banking' },
				innerBlockCount: 0,
			} )
		).toContain( 'megasection-empty' );
	} );
} );

describe( 'resolvePanelColors', () => {
	it( 'resolves custom colours', () => {
		expect(
			resolvePanelColors( {
				style: { color: { text: '#111111', background: '#eeeeee' } },
			} )
		).toEqual( { text: '#111111', background: '#eeeeee' } );
	} );

	it( 'falls back to the panel default background', () => {
		expect(
			resolvePanelColors( { style: { color: { text: '#111111' } } } )
		).toEqual( { text: '#111111', background: '#ffffff' } );
	} );

	it( 'stays silent on palette slugs, gradients and inherited text', () => {
		const none = { text: null, background: null };
		// Slugs can't be resolved without the theme palette.
		expect(
			resolvePanelColors( {
				textColor: 'accent-2',
				style: { color: { background: '#fff' } },
			} )
		).toEqual( none );
		expect(
			resolvePanelColors( {
				backgroundColor: 'base',
				style: { color: { text: '#fff' } },
			} )
		).toEqual( none );
		expect(
			resolvePanelColors( {
				style: {
					color: {
						text: '#fff',
						gradient: 'linear-gradient(#000,#fff)',
					},
				},
			} )
		).toEqual( none );
		// Text left to inherit is unknowable.
		expect( resolvePanelColors( { style: { color: {} } } ) ).toEqual(
			none
		);
		expect( resolvePanelColors( {} ) ).toEqual( none );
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

describe( 'video-popup checks', () => {
	it( 'errors when the video has no accessible title', () => {
		expect(
			ids( 'ableblocks/video-popup', {
				attributes: { videoUrl: 'https://youtu.be/dQw4w9WgXcQ' },
			} )
		).toEqual( [ 'videopopup-no-title' ] );
	} );

	it( 'passes once a title is set', () => {
		expect(
			ids( 'ableblocks/video-popup', {
				attributes: {
					videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
					videoTitle: 'Product demo',
				},
			} )
		).toEqual( [] );
	} );
} );

describe( 'countdown checks', () => {
	it( 'errors when there is no target date', () => {
		expect(
			ids( 'ableblocks/countdown', { attributes: { targetDate: '' } } )
		).toEqual( [ 'countdown-no-date' ] );
	} );

	it( 'passes once a target date is set', () => {
		expect(
			ids( 'ableblocks/countdown', {
				attributes: { targetDate: '2026-12-31T23:59:00' },
			} )
		).toEqual( [] );
	} );
} );

describe( 'testimonial checks', () => {
	it( 'errors when there is no quote text', () => {
		expect(
			ids( 'ableblocks/testimonial', { attributes: { quote: '' } } )
		).toEqual( [ 'testimonial-no-quote' ] );
	} );

	it( 'passes once quote text is present', () => {
		expect(
			ids( 'ableblocks/testimonial', {
				attributes: { quote: 'Great product!' },
			} )
		).toEqual( [] );
	} );
} );

describe( 'product-card checks', () => {
	it( 'errors with no title', () => {
		expect(
			ids( 'ableblocks/product-card', { attributes: { title: '' } } )
		).toContain( 'productcard-no-title' );
	} );

	it( 'warns when an image has no alt text', () => {
		expect(
			ids( 'ableblocks/product-card', {
				attributes: {
					title: 'Widget',
					imageUrl: 'x.png',
					imageAlt: '',
				},
			} )
		).toEqual( [ 'productcard-image-alt' ] );
	} );

	it( 'passes a titled card with described image', () => {
		expect(
			ids( 'ableblocks/product-card', {
				attributes: {
					title: 'Widget',
					imageUrl: 'x.png',
					imageAlt: 'A blue widget',
				},
			} )
		).toEqual( [] );
	} );
} );
