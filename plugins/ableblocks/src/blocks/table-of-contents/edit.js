import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	ToggleControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';

/**
 * Strip HTML from a heading's rich-text content down to a plain string.
 *
 * @param {string} html The heading content.
 * @return {string} Plain text.
 */
function toText( html ) {
	const el = document.createElement( 'div' );
	el.innerHTML = html || '';
	return ( el.textContent || '' ).trim();
}

/**
 * Every core/heading in the editor, in document order (nested blocks included).
 *
 * @param {Array} blocks Top-level blocks.
 * @return {Array} { level, text } in order.
 */
function collectHeadings( blocks ) {
	const out = [];
	const walk = ( list ) => {
		list.forEach( ( block ) => {
			if ( 'core/heading' === block.name ) {
				out.push( {
					level: block.attributes.level || 2,
					text: toText( block.attributes.content ),
				} );
			}
			if ( block.innerBlocks && block.innerBlocks.length ) {
				walk( block.innerBlocks );
			}
		} );
	};
	walk( blocks );
	return out;
}

/**
 * The Table of Contents editor.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} The edit UI.
 */
export default function Edit( { attributes, setAttributes } ) {
	const { title, minLevel, maxLevel, ordered } = attributes;

	const headings = useSelect(
		( select ) => collectHeadings( select( blockEditorStore ).getBlocks() ),
		[]
	);

	const lo = Math.min( minLevel, maxLevel );
	const hi = Math.max( minLevel, maxLevel );
	const items = headings.filter(
		( h ) => h.text && h.level >= lo && h.level <= hi
	);

	const blockProps = useBlockProps( { className: 'ableblocks-toc' } );
	const ListTag = ordered ? 'ol' : 'ul';

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Table of contents', 'ableblocks' ) }>
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Title', 'ableblocks' ) }
						help={ __(
							'Shown above the list and used as the navigation label. Leave empty for no visible title.',
							'ableblocks'
						) }
						value={ title }
						onChange={ ( v ) => setAttributes( { title: v } ) }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Smallest heading (from)', 'ableblocks' ) }
						help={ __(
							'2 = H2. Headings above this level are left out.',
							'ableblocks'
						) }
						min={ 1 }
						max={ 6 }
						value={ minLevel }
						onChange={ ( v ) =>
							setAttributes( { minLevel: v ?? 2 } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Deepest heading (to)', 'ableblocks' ) }
						help={ __(
							'6 = H6. Headings below this level are left out.',
							'ableblocks'
						) }
						min={ 1 }
						max={ 6 }
						value={ maxLevel }
						onChange={ ( v ) =>
							setAttributes( { maxLevel: v ?? 6 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Numbered list', 'ableblocks' ) }
						checked={ !! ordered }
						onChange={ ( v ) => setAttributes( { ordered: v } ) }
					/>
				</PanelBody>
			</InspectorControls>

			<nav
				{ ...blockProps }
				aria-label={ title || __( 'Table of contents', 'ableblocks' ) }
			>
				{ items.length === 0 ? (
					<p className="ableblocks-toc__empty">
						{ __(
							'Add headings to your content and they’ll appear here as a table of contents.',
							'ableblocks'
						) }
					</p>
				) : (
					<>
						{ title && (
							<p className="ableblocks-toc__title">{ title }</p>
						) }
						<ListTag className="ableblocks-toc__list">
							{ items.map( ( h, i ) => (
								<li
									key={ i }
									className="ableblocks-toc__item"
									style={ { '--ab-toc-depth': h.level - lo } }
								>
									<span className="ableblocks-toc__link">
										{ h.text }
									</span>
								</li>
							) ) }
						</ListTag>
					</>
				) }
			</nav>
		</>
	);
}
