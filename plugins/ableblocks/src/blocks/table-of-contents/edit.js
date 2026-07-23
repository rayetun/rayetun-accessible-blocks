import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	PanelColorSettings,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	ToggleControl,
	SelectControl,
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
	const {
		title,
		minLevel,
		maxLevel,
		preset,
		marker,
		accentColor,
		collapsible,
		sticky,
	} = attributes;

	const headings = useSelect(
		( select ) => collectHeadings( select( blockEditorStore ).getBlocks() ),
		[]
	);

	const lo = Math.min( minLevel, maxLevel );
	const hi = Math.max( minLevel, maxLevel );
	const items = headings.filter(
		( h ) => h.text && h.level >= lo && h.level <= hi
	);

	const style = accentColor ? { '--ab-toc-accent': accentColor } : {};
	const blockProps = useBlockProps( {
		className: `ableblocks-toc is-preset-${ preset } is-marker-${ marker }`,
		style,
	} );
	const ListTag = 'number' === marker ? 'ol' : 'ul';
	const titleText = title || __( 'Contents', 'ableblocks' );

	const list = (
		<ListTag className="ableblocks-toc__list">
			{ items.map( ( h, i ) => (
				<li
					key={ i }
					className="ableblocks-toc__item"
					style={ { '--ab-toc-depth': h.level - lo } }
				>
					<span className="ableblocks-toc__link">{ h.text }</span>
				</li>
			) ) }
		</ListTag>
	);

	// The preview body, chosen without a nested ternary in the JSX.
	let body;
	if ( items.length === 0 ) {
		body = (
			<p className="ableblocks-toc__empty">
				{ __(
					'Add headings to your content and they’ll appear here as a table of contents.',
					'ableblocks'
				) }
			</p>
		);
	} else if ( collapsible ) {
		body = (
			<details className="ableblocks-toc__details" open>
				<summary className="ableblocks-toc__summary">
					<span className="ableblocks-toc__title-text">
						{ titleText }
					</span>
				</summary>
				{ list }
			</details>
		);
	} else {
		body = (
			<>
				{ title && <p className="ableblocks-toc__title">{ title }</p> }
				{ list }
			</>
		);
	}

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Table of contents', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Style', 'ableblocks' ) }
						value={ preset }
						options={ [
							{
								label: __( 'Card', 'ableblocks' ),
								value: 'card',
							},
							{
								label: __( 'Bordered', 'ableblocks' ),
								value: 'bordered',
							},
							{
								label: __( 'Plain', 'ableblocks' ),
								value: 'plain',
							},
						] }
						onChange={ ( v ) => setAttributes( { preset: v } ) }
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Markers', 'ableblocks' ) }
						value={ marker }
						options={ [
							{
								label: __( 'None', 'ableblocks' ),
								value: 'none',
							},
							{
								label: __( 'Bullets', 'ableblocks' ),
								value: 'bullet',
							},
							{
								label: __( 'Numbers', 'ableblocks' ),
								value: 'number',
							},
						] }
						onChange={ ( v ) => setAttributes( { marker: v } ) }
					/>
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
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Collapsible', 'ableblocks' ) }
						help={ __(
							'Let readers fold the list away. The title becomes the toggle.',
							'ableblocks'
						) }
						checked={ !! collapsible }
						onChange={ ( v ) =>
							setAttributes( { collapsible: v } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Stick while scrolling', 'ableblocks' ) }
						help={ __(
							'Keeps the box in view as the reader scrolls. Best in a sidebar column.',
							'ableblocks'
						) }
						checked={ !! sticky }
						onChange={ ( v ) => setAttributes( { sticky: v } ) }
					/>
				</PanelBody>

				<PanelColorSettings
					title={ __( 'Colour', 'ableblocks' ) }
					colorSettings={ [
						{
							value: accentColor,
							onChange: ( c ) =>
								setAttributes( { accentColor: c || '' } ),
							label: __( 'Accent', 'ableblocks' ),
						},
					] }
				/>

				<PanelBody
					title={ __( 'Heading levels', 'ableblocks' ) }
					initialOpen={ false }
				>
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
				</PanelBody>
			</InspectorControls>

			<nav
				{ ...blockProps }
				aria-label={ title || __( 'Table of contents', 'ableblocks' ) }
			>
				{ body }
			</nav>
		</>
	);
}
