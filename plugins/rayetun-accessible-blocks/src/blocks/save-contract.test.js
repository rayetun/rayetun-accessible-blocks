/**
 * Every block that authors content must persist it.
 *
 * A dynamic block whose `save` returns null serializes SELF-CLOSING: its
 * attributes survive and every inner block is silently destroyed on the first
 * save from the editor. There is no error, no warning, and the front end looks
 * fine until someone opens the page and presses Update — then their content is
 * gone, unrecoverably.
 *
 * We shipped exactly that in ableblocks/mega-menu and ableblocks/mega-section,
 * while seven sibling blocks did it right. Nothing caught it: the e2e suite
 * seeds post_content directly and asserts on the FRONT END, so no test ever
 * round-tripped through the editor's save. The bug reached the owner, who lost
 * a page's content by doing the most ordinary thing possible — opening it.
 *
 * This is a source-level guard rather than a render test on purpose: it can't
 * be satisfied by a passing mock, and it fails for the NEXT block someone adds
 * with InnerBlocks and no save. The e2e round-trip test that also catches this
 * lives in e2e/editor-roundtrip.spec.js.
 */

const fs = require( 'fs' );
const path = require( 'path' );

const BLOCKS_DIR = __dirname;

/**
 * Block directories that have an edit.js.
 *
 * @return {string[]} Block folder names.
 */
function blockDirs() {
	return fs
		.readdirSync( BLOCKS_DIR, { withFileTypes: true } )
		.filter( ( d ) => d.isDirectory() )
		.map( ( d ) => d.name )
		.filter( ( name ) =>
			fs.existsSync( path.join( BLOCKS_DIR, name, 'edit.js' ) )
		);
}

/**
 * Read a block's file, or '' when absent.
 *
 * @param {string} block Block folder.
 * @param {string} file  File name.
 * @return {string} Contents.
 */
function read( block, file ) {
	const p = path.join( BLOCKS_DIR, block, file );
	return fs.existsSync( p ) ? fs.readFileSync( p, 'utf8' ) : '';
}

describe( 'block save contract', () => {
	const dirs = blockDirs();

	it( 'finds the blocks', () => {
		expect( dirs.length ).toBeGreaterThan( 5 );
	} );

	describe.each( dirs )( '%s', ( block ) => {
		const edit = read( block, 'edit.js' );
		const authorsContent = /useInnerBlocksProps|<InnerBlocks/.test( edit );

		if ( ! authorsContent ) {
			it( 'has no inner blocks, so nothing to persist', () => {
				expect( authorsContent ).toBe( false );
			} );
			return;
		}

		it( 'persists its inner blocks', () => {
			const save = read( block, 'save.js' );
			const index = read( block, 'index.js' );

			// The exact bug: a save that returns null.
			expect( index ).not.toMatch( /save:\s*\(\)\s*=>\s*null/ );
			expect( save ).not.toMatch( /return\s+null/ );

			// Either idiom serializes the children: <InnerBlocks.Content /> for
			// a bare passthrough, useInnerBlocksProps.save() when the block
			// also saves a wrapper (as ableblocks/slide does). Both are
			// correct; only "neither" destroys content.
			expect( save ).toMatch(
				/InnerBlocks\.Content|useInnerBlocksProps\.save/
			);
			expect( index ).toMatch( /import save from '\.\/save'/ );
		} );
	} );
} );
