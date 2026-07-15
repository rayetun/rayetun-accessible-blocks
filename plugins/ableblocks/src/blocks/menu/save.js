import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: the <nav> wrapper and interactivity come from render.php;
// only the inner menu-item structure persists in post content.
export default function save() {
	return <InnerBlocks.Content />;
}
