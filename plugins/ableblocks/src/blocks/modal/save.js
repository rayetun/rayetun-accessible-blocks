import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: markup comes from render.php; only inner content persists.
export default function save() {
	return <InnerBlocks.Content />;
}
