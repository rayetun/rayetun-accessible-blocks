import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: link/button markup comes from render.php. Only the nested
// menu-item structure (the submenu) persists in post content.
export default function save() {
	return <InnerBlocks.Content />;
}
