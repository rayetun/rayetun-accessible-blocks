import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

const TEMPLATE = [ [ 'core/paragraph', { placeholder: 'Slide content…' } ] ];

export default function Edit() {
	const blockProps = useBlockProps( {
		className: 'ableblocks-slider__slide-inner',
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		template: TEMPLATE,
	} );

	return <div { ...innerBlocksProps } />;
}
