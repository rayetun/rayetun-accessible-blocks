import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: the billing toggle, live region, and interactivity come from
// render.php; only the pricing-plan children persist in post content.
export default function save() {
	return <InnerBlocks.Content />;
}
