/**
 * Guards the webpack entry points.
 *
 * The editor bundle (src/index.js) registers the checker, Visibility and Motion
 * panels. wp-scripts does NOT discover it: getWebpackEntryPoints returns as soon
 * as block.json files yield entries and only falls back to src/index.js for
 * projects with no blocks. We have blocks, so webpack.config.js adds the entry
 * back explicitly.
 *
 * This is worth a test because the entry has already been lost once, and every
 * other check stayed green while it was: the Motion commit rewrote
 * webpack.config.js to add its own entry and dropped `index` on the way past. A
 * stale build/index.js kept the editor looking fine, the front end renders from
 * already-saved post content so e2e passed regardless, and webpack happily
 * reported success for what it was asked to build. The only symptom was a newly
 * added panel's attribute never registering — which makes the editor strip that
 * attribute from every block on save. Data loss, no red build.
 *
 * Runs from the plugin root (`npm run test -w ableblocks`), which matters:
 * wp-scripts discovers block.json relative to process.cwd(), so from anywhere
 * else it finds no blocks and takes the src/index.js fallback — which would make
 * the editor-bundle assertion below pass for the wrong reason.
 */

const path = require( 'path' );

const config = require( '../../webpack.config.js' );

const configs = Array.isArray( config ) ? config : [ config ];

const isModuleConfig = ( c ) =>
	Boolean( c.experiments?.outputModule || c.output?.module );

/**
 * Resolve a config's entry object, whether it's a function or a plain object.
 *
 * @param {Object} c Webpack config.
 * @return {Object} Entry points.
 */
function entriesOf( c ) {
	return 'function' === typeof c.entry ? c.entry() : c.entry;
}

describe( 'webpack entry points', () => {
	const classic = configs.filter( ( c ) => ! isModuleConfig( c ) );

	it( 'exports at least one classic-script config', () => {
		expect( classic.length ).toBeGreaterThan( 0 );
	} );

	it( 'builds the editor bundle, which wp-scripts would otherwise skip', () => {
		classic.forEach( ( c ) => {
			const entries = entriesOf( c );
			expect( Object.keys( entries ) ).toContain( 'index' );
			expect( path.normalize( entries.index ) ).toMatch(
				/src[\\/]index\.js$/
			);
		} );
	} );

	it( 'builds the Motion front-end bundle', () => {
		classic.forEach( ( c ) => {
			expect( Object.keys( entriesOf( c ) ) ).toContain( 'motion-view' );
		} );
	} );

	it( 'builds the scan-admin bundle (keeps axe-core off every other screen)', () => {
		classic.forEach( ( c ) => {
			expect( Object.keys( entriesOf( c ) ) ).toContain( 'scan-admin' );
		} );
	} );

	it( 'builds the front-end inspector bundle', () => {
		classic.forEach( ( c ) => {
			expect( Object.keys( entriesOf( c ) ) ).toContain( 'inspector' );
		} );
	} );

	it( 'still builds every block entry wp-scripts discovered', () => {
		classic.forEach( ( c ) => {
			const names = Object.keys( entriesOf( c ) );
			[
				'modal',
				'slider',
				'data-table',
				'pricing-table',
				'query-grid',
			].forEach( ( block ) => {
				expect( names ).toContain( `blocks/${ block }/index` );
			} );
		} );
	} );

	it( 'leaves the script-module config alone', () => {
		configs.filter( isModuleConfig ).forEach( ( c ) => {
			const names = Object.keys( entriesOf( c ) );
			expect( names ).not.toContain( 'index' );
			expect( names ).not.toContain( 'motion-view' );
		} );
	} );
} );
