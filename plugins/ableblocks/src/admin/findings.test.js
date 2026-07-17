import {
	wcagFromTags,
	axeToFindings,
	blockChecksToFindings,
	stableStringify,
} from './findings';
import { runChecks } from '../editor/checks';

describe( 'wcagFromTags', () => {
	it( 'extracts a dotted criterion from an axe wcag tag', () => {
		expect(
			wcagFromTags( [ 'cat.text-alternatives', 'wcag2a', 'wcag111' ] )
		).toBe( '1.1.1' );
		expect( wcagFromTags( [ 'wcag143' ] ) ).toBe( '1.4.3' );
		expect( wcagFromTags( [ 'wcag2aa', 'wcag412' ] ) ).toBe( '4.1.2' );
	} );

	it( 'returns empty for best-practice rules with no wcag tag', () => {
		expect( wcagFromTags( [ 'cat.semantics', 'best-practice' ] ) ).toBe(
			''
		);
		expect( wcagFromTags( [] ) ).toBe( '' );
	} );
} );

describe( 'axeToFindings', () => {
	const results = {
		violations: [
			{
				id: 'image-alt',
				impact: 'critical',
				help: 'Images must have alternate text',
				tags: [ 'wcag2a', 'wcag111' ],
				nodes: [
					{
						html: '<img src="a.png">',
						target: [ 'img:nth-child(1)' ],
					},
					{
						html: '<img src="b.png">',
						target: [ 'img:nth-child(2)' ],
					},
				],
			},
			{
				id: 'color-contrast',
				impact: 'serious',
				help: 'Elements must meet contrast',
				tags: [ 'wcag2aa', 'wcag143' ],
				nodes: [ { html: '<p>hi</p>', target: [ 'p' ] } ],
			},
		],
	};

	it( 'flattens to one finding per offending node', () => {
		const findings = axeToFindings( results );
		expect( findings ).toHaveLength( 3 );
	} );

	it( 'maps impact to severity and carries the criterion + element', () => {
		const [ first ] = axeToFindings( results );
		expect( first ).toMatchObject( {
			source: 'axe',
			rule_id: 'image-alt',
			severity: 'error', // critical -> error
			wcag: '1.1.1',
			element: '<img src="a.png">',
		} );
	} );

	it( 'treats serious as an error and moderate as a warning', () => {
		expect(
			axeToFindings( {
				violations: [
					{
						id: 'x',
						impact: 'serious',
						tags: [],
						nodes: [ { html: '<x>' } ],
					},
				],
			} )[ 0 ].severity
		).toBe( 'error' );
		expect(
			axeToFindings( {
				violations: [
					{
						id: 'y',
						impact: 'moderate',
						tags: [],
						nodes: [ { html: '<y>' } ],
					},
				],
			} )[ 0 ].severity
		).toBe( 'warning' );
		expect(
			axeToFindings( {
				violations: [
					{
						id: 'z',
						impact: 'minor',
						tags: [],
						nodes: [ { html: '<z>' } ],
					},
				],
			} )[ 0 ].severity
		).toBe( 'notice' );
	} );

	it( 'survives an empty result', () => {
		expect( axeToFindings( {} ) ).toEqual( [] );
		expect( axeToFindings( { violations: [] } ) ).toEqual( [] );
	} );

	it( 'downgrades noisy structural rules to notices', () => {
		// region is 'moderate' impact (would be a warning) but fires on nearly
		// every page — it's a notice so it doesn't drown the warning count.
		const region = axeToFindings( {
			violations: [
				{
					id: 'region',
					impact: 'moderate',
					tags: [ 'best-practice' ],
					nodes: [ { html: '<div>' } ],
				},
			],
		} );
		expect( region[ 0 ].severity ).toBe( 'notice' );

		// heading-order is NOT downgraded — an out-of-order heading is a real
		// per-page content problem.
		const heading = axeToFindings( {
			violations: [
				{
					id: 'heading-order',
					impact: 'moderate',
					tags: [ 'best-practice' ],
					nodes: [ { html: '<h5>' } ],
				},
			],
		} );
		expect( heading[ 0 ].severity ).toBe( 'warning' );
	} );
} );

describe( 'blockChecksToFindings', () => {
	it( 'runs the real checks over a parsed tree and maps hits', () => {
		// A modal with both close affordances off — a real warning.
		const blocks = [
			{
				blockName: 'ableblocks/modal',
				attrs: {
					dialogTitle: 'Hi',
					triggerText: 'Open',
					showCloseButton: false,
					closeOnBackdrop: false,
				},
				innerBlocks: [
					{ blockName: 'core/paragraph', attrs: {}, innerBlocks: [] },
				],
			},
		];
		const findings = blockChecksToFindings( blocks, runChecks );
		expect( findings ).toHaveLength( 1 );
		expect( findings[ 0 ] ).toMatchObject( {
			source: 'ableblocks',
			rule_id: 'modal-close-only-escape',
			severity: 'warning',
		} );
		// The element is the block name plus its attributes, so it fingerprints.
		expect( findings[ 0 ].element ).toContain( 'ableblocks/modal' );
	} );

	it( 'recurses into inner blocks', () => {
		// An empty mega-section nested inside a mega-menu.
		const blocks = [
			{
				blockName: 'ableblocks/mega-menu',
				attrs: { label: 'Products', layout: 'rail' },
				innerBlocks: [
					{
						blockName: 'ableblocks/mega-section',
						attrs: { label: 'Banking' },
						innerBlocks: [],
					},
				],
			},
		];
		const ids = blockChecksToFindings( blocks, runChecks ).map(
			( f ) => f.rule_id
		);
		expect( ids ).toContain( 'megasection-empty' );
	} );

	it( 'ignores core blocks and clean AbleBlocks blocks', () => {
		const blocks = [
			{ blockName: 'core/paragraph', attrs: {}, innerBlocks: [] },
			{
				blockName: 'ableblocks/modal',
				attrs: {
					dialogTitle: 'Hi',
					triggerText: 'Open',
					showCloseButton: true,
					closeOnBackdrop: true,
				},
				innerBlocks: [
					{ blockName: 'core/paragraph', attrs: {}, innerBlocks: [] },
				],
			},
		];
		expect( blockChecksToFindings( blocks, runChecks ) ).toEqual( [] );
	} );

	it( 'tolerates freeform nodes with no blockName', () => {
		const blocks = [ { blockName: null, attrs: {}, innerBlocks: [] } ];
		expect( blockChecksToFindings( blocks, runChecks ) ).toEqual( [] );
	} );
} );

describe( 'stableStringify', () => {
	it( 'is order-independent so attribute order never changes the hash', () => {
		expect( stableStringify( { b: 1, a: 2 } ) ).toBe(
			stableStringify( { a: 2, b: 1 } )
		);
	} );

	it( 'handles nested objects and arrays', () => {
		expect( stableStringify( { z: [ 3, { y: 1, x: 2 } ], a: 'k' } ) ).toBe(
			'{"a":"k","z":[3,{"x":2,"y":1}]}'
		);
	} );
} );
