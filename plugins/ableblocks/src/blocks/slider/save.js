import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: the carousel chrome (region role, controls, per-slide
// grouping, interactivity) is built in render.php. Only the slides persist.
export default function save() {
	return <InnerBlocks.Content />;
}
