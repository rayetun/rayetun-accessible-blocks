import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: the card markup (badge, name, both price variants, CTA) comes
// from render.php. Only the features (inner blocks) persist in post content.
export default function save() {
	return <InnerBlocks.Content />;
}
