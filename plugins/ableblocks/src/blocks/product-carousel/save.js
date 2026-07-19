import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: render.php wraps these cards in the scroll region and controls.
// Only the inner Product Cards persist.
export default function save() {
	return <InnerBlocks.Content />;
}
