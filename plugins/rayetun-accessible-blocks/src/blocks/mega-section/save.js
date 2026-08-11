import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: the rail button is built by the parent's render; only the
// pane's authored content persists. See mega-menu/save.js — returning null
// here would destroy every pane on the first editor save.
export default function save() {
	return <InnerBlocks.Content />;
}
