/**
 * Mega Menu block registration.
 *
 * The allowedBlocks filter that gets us into core/navigation lives in
 * navigation-support.js, kept pure so it can be tested without the editor.
 */

import { registerBlockType } from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';

import metadata from './block.json';
import edit from './edit';
import save from './save';
import { allowInsideNavigation } from './navigation-support';
import './style.scss';

addFilter(
	'blocks.registerBlockType',
	'ableblocks/mega-menu-allowed-blocks',
	allowInsideNavigation
);

registerBlockType( metadata.name, {
	edit,
	save,
} );
