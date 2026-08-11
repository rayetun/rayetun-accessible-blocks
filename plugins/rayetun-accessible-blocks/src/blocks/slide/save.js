import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

// Static block: its saved inner HTML is wrapped with the APG slide group
// role (and per-slide aria-label / hidden state) by the parent slider's
// render.php, which is the only place the slide index and count are known.
export default function save() {
	const blockProps = useBlockProps.save( {
		className: 'ableblocks-slider__slide-inner',
	} );
	const innerBlocksProps = useInnerBlocksProps.save( blockProps );

	return <div { ...innerBlocksProps } />;
}
