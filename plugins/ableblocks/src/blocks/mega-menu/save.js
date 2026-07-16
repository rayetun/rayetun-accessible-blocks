import { InnerBlocks } from '@wordpress/block-editor';

/*
 * Dynamic block: the <li>, the toggle, the panel and the whole category rail
 * are built in render.php. Only the authored content persists.
 *
 * This MUST return InnerBlocks.Content. `save: () => null` serializes the block
 * self-closing — attributes survive, every child is silently destroyed on the
 * first save from the editor. Shipped exactly that way once; guarded now by
 * blocks/save-contract.test.js and e2e/editor-roundtrip.spec.js.
 */
export default function save() {
	return <InnerBlocks.Content />;
}
