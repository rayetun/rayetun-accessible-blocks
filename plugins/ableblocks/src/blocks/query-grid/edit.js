import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';

export default function Edit( { attributes, setAttributes } ) {
	const {
		postType,
		numberOfItems,
		columns,
		filterTaxonomy,
		showFilters,
		showFeaturedImage,
		showDate,
		showExcerpt,
	} = attributes;

	const blockProps = useBlockProps();

	// Public, viewable post types the author can query.
	const postTypeOptions = useSelect( ( select ) => {
		const types =
			select( coreStore ).getPostTypes( { per_page: -1 } ) || [];
		return types
			.filter(
				( type ) =>
					type.viewable &&
					! [ 'attachment', 'wp_block' ].includes( type.slug )
			)
			.map( ( type ) => ( {
				label: type.labels?.singular_name || type.slug,
				value: type.slug,
			} ) );
	}, [] );

	// Taxonomies attached to the chosen post type.
	const taxonomyOptions = useSelect(
		( select ) => {
			const taxes =
				select( coreStore ).getTaxonomies( { per_page: -1 } ) || [];
			return taxes
				.filter(
					( tax ) =>
						tax.visibility?.public !== false &&
						Array.isArray( tax.types ) &&
						tax.types.includes( postType )
				)
				.map( ( tax ) => ( {
					label: tax.labels?.singular_name || tax.slug,
					value: tax.slug,
				} ) );
		},
		[ postType ]
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Query', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Post type', 'ableblocks' ) }
						value={ postType }
						options={
							postTypeOptions.length
								? postTypeOptions
								: [
										{
											label: __( 'Posts', 'ableblocks' ),
											value: 'post',
										},
								  ]
						}
						onChange={ ( value ) =>
							setAttributes( { postType: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Number of items', 'ableblocks' ) }
						min={ 1 }
						max={ 24 }
						value={ numberOfItems }
						onChange={ ( value ) =>
							setAttributes( { numberOfItems: value } )
						}
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Columns', 'ableblocks' ) }
						min={ 1 }
						max={ 4 }
						value={ columns }
						onChange={ ( value ) =>
							setAttributes( { columns: value } )
						}
					/>
				</PanelBody>
				<PanelBody title={ __( 'Filters', 'ableblocks' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show filter buttons', 'ableblocks' ) }
						help={ __(
							'Adds accessible filter buttons for the taxonomy below, with results announced to screen readers.',
							'ableblocks'
						) }
						checked={ showFilters }
						onChange={ ( value ) =>
							setAttributes( { showFilters: value } )
						}
					/>
					{ showFilters && (
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Filter by', 'ableblocks' ) }
							value={ filterTaxonomy }
							options={
								taxonomyOptions.length
									? taxonomyOptions
									: [
											{
												label: __(
													'Category',
													'ableblocks'
												),
												value: 'category',
											},
									  ]
							}
							onChange={ ( value ) =>
								setAttributes( { filterTaxonomy: value } )
							}
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Each item shows', 'ableblocks' ) }
					initialOpen={ false }
				>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Featured image', 'ableblocks' ) }
						checked={ showFeaturedImage }
						onChange={ ( value ) =>
							setAttributes( { showFeaturedImage: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Date', 'ableblocks' ) }
						checked={ showDate }
						onChange={ ( value ) =>
							setAttributes( { showDate: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Excerpt', 'ableblocks' ) }
						checked={ showExcerpt }
						onChange={ ( value ) =>
							setAttributes( { showExcerpt: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<ServerSideRender
					block="ableblocks/query-grid"
					attributes={ attributes }
				/>
			</div>
		</>
	);
}
