import { InnerBlocks } from '@wordpress/block-editor';

// Dynamic block: render.php wraps the testimonials in the grid/carousel shell.
// Only the inner Testimonial items persist.
export default function save() {
	return <InnerBlocks.Content />;
}
