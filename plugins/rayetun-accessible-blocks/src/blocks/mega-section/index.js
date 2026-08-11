/**
 * Mega Menu Section block registration.
 *
 * `inserter: false` in block.json: sections are added by the Mega Menu's own
 * rail control, never dropped in loose from the global inserter.
 */

import { registerBlockType } from '@wordpress/blocks';

import metadata from './block.json';
import edit from './edit';
import save from './save';

registerBlockType( metadata.name, {
	edit,
	save,
} );
