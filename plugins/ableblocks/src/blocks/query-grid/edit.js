import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	CheckboxControl,
	FocalPointPicker,
	Button,
	Notice,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useInstanceId } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';

export default function Edit( { attributes, setAttributes } ) {
	const {
		gridId,
		filterMode,
		facetTaxonomies,
		enableSearch,
		postType,
		numberOfItems,
		columns,
		filterTaxonomy,
		showFilters,
		showFeaturedImage,
		showDate,
		showExcerpt,
		excerptWords,
		showAuthor,
		showCategoryBadge,
		cardStyle,
		imageRatio,
		hoverEffect,
		focalPoint,
		imageFallback,
		fallbackImageId,
		fallbackImageUrl,
		titleLevel,
	} = attributes;

	const blockProps = useBlockProps();
	const isFacets = 'facets' === filterMode;

	/*
	 * Facet state lives in query args namespaced per grid (`ab-1-category`), so
	 * two grids on one page don't filter each other. Assigned once and then
	 * persisted, exactly as core/query does with queryId — an id derived fresh
	 * each render would change the URL's meaning between page loads.
	 */
	const instanceId = useInstanceId( Edit );
	useEffect( () => {
		if ( ! Number.isFinite( gridId ) ) {
			setAttributes( { gridId: instanceId } );
		}
	}, [ gridId, instanceId, setAttributes ] );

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

	// A real featured image from this query, used as the focal-point preview so
	// the author positions the crop against actual content rather than a blank
	// box. Falls back to undefined when nothing in the query has an image.
	const previewUrl = useSelect(
		( select ) => {
			if ( ! showFeaturedImage ) {
				return undefined;
			}
			const posts = select( coreStore ).getEntityRecords(
				'postType',
				postType,
				{ per_page: 5, orderby: 'date', order: 'desc' }
			);
			const withImage = ( posts || [] ).find(
				( post ) => post.featured_media
			);
			if ( ! withImage ) {
				return undefined;
			}
			const media = select( coreStore ).getMedia(
				withImage.featured_media
			);
			return media?.source_url;
		},
		[ postType, showFeaturedImage ]
	);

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
						label={ __( 'Show filters', 'ableblocks' ) }
						help={ __(
							'Adds accessible filters, with results announced to screen readers.',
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
							label={ __( 'Filter style', 'ableblocks' ) }
							help={
								isFacets
									? __(
											'Filters the whole archive on the server and puts the choice in the page address, so results can be shared, bookmarked, and reached with the back button. Works even if JavaScript fails.',
											'ableblocks'
									  )
									: __(
											'Filters the items already on the page — instant, no reload. Best for one taxonomy and a short list.',
											'ableblocks'
									  )
							}
							value={ filterMode }
							options={ [
								{
									label: __(
										'Instant buttons (this page only)',
										'ableblocks'
									),
									value: 'instant',
								},
								{
									label: __(
										'Facets (search the whole archive)',
										'ableblocks'
									),
									value: 'facets',
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { filterMode: value } )
							}
						/>
					) }
					{ showFilters && isFacets && (
						<>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __( 'Search box', 'ableblocks' ) }
								help={ __(
									'Searches every post, not only the ones shown.',
									'ableblocks'
								) }
								checked={ !! enableSearch }
								onChange={ ( value ) =>
									setAttributes( { enableSearch: value } )
								}
							/>
							{ taxonomyOptions.length > 0 && (
								<fieldset className="ableblocks-facet-taxonomies">
									<legend>
										{ __( 'Facet by', 'ableblocks' ) }
									</legend>
									{ taxonomyOptions.map( ( tax ) => (
										<CheckboxControl
											__nextHasNoMarginBottom
											key={ tax.value }
											label={ tax.label }
											checked={ facetTaxonomies.includes(
												tax.value
											) }
											onChange={ ( checked ) =>
												setAttributes( {
													facetTaxonomies: checked
														? [
																...facetTaxonomies,
																tax.value,
														  ]
														: facetTaxonomies.filter(
																( t ) =>
																	t !==
																	tax.value
														  ),
												} )
											}
										/>
									) ) }
								</fieldset>
							) }
							{ 0 === facetTaxonomies.length &&
								! enableSearch && (
									<Notice
										status="warning"
										isDismissible={ false }
									>
										{ __(
											'Pick at least one taxonomy or turn on the search box — otherwise there are no filters to show.',
											'ableblocks'
										) }
									</Notice>
								) }
						</>
					) }
					{ showFilters && ! isFacets && (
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
				<PanelBody title={ __( 'Card design', 'ableblocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Title heading level', 'ableblocks' ) }
						help={ __(
							'Each card title is a heading. Pick the level that follows the heading above this grid — skipping a level breaks the page’s heading order for screen-reader users.',
							'ableblocks'
						) }
						value={ String( titleLevel ) }
						options={ [
							{
								label: __( 'Heading 2', 'ableblocks' ),
								value: '2',
							},
							{
								label: __( 'Heading 3', 'ableblocks' ),
								value: '3',
							},
							{
								label: __( 'Heading 4', 'ableblocks' ),
								value: '4',
							},
							{
								label: __( 'Heading 5', 'ableblocks' ),
								value: '5',
							},
							{
								label: __( 'Heading 6', 'ableblocks' ),
								value: '6',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( {
								titleLevel: parseInt( value, 10 ) || 3,
							} )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Card style', 'ableblocks' ) }
						value={ cardStyle }
						options={ [
							{
								label: __(
									'Boxed (shadow & border)',
									'ableblocks'
								),
								value: 'boxed',
							},
							{
								label: __( 'Plain', 'ableblocks' ),
								value: 'plain',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { cardStyle: value } )
						}
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Image shape', 'ableblocks' ) }
						help={ __(
							'Crops every featured image to the same shape for a tidy grid.',
							'ableblocks'
						) }
						value={ imageRatio }
						options={ [
							{
								label: __( 'Landscape (3:2)', 'ableblocks' ),
								value: 'landscape',
							},
							{
								label: __( 'Square (1:1)', 'ableblocks' ),
								value: 'square',
							},
							{
								label: __( 'Portrait (3:4)', 'ableblocks' ),
								value: 'portrait',
							},
							{
								label: __(
									'Original (uncropped)',
									'ableblocks'
								),
								value: 'auto',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { imageRatio: value } )
						}
					/>
					{ showFeaturedImage && 'auto' !== imageRatio && (
						<div className="ableblocks-focal-control">
							<FocalPointPicker
								__nextHasNoMarginBottom
								label={ __( 'Focal point', 'ableblocks' ) }
								help={ __(
									'Sets the point every image is cropped around — drag it up to keep faces in frame. Arrow keys nudge it.',
									'ableblocks'
								) }
								url={ previewUrl }
								value={ focalPoint }
								onChange={ ( value ) =>
									setAttributes( { focalPoint: value } )
								}
							/>
						</div>
					) }
					{ showFeaturedImage && (
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'When a post has no image',
								'ableblocks'
							) }
							help={ __(
								'A placeholder keeps every card the same shape. It is decorative either way — screen readers never announce it.',
								'ableblocks'
							) }
							value={ imageFallback }
							options={ [
								{
									label: __(
										'Show a placeholder',
										'ableblocks'
									),
									value: 'placeholder',
								},
								{
									label: __( 'Skip the image', 'ableblocks' ),
									value: 'none',
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { imageFallback: value } )
							}
						/>
					) }
					{ showFeaturedImage && 'placeholder' === imageFallback && (
						<div className="ableblocks-fallback-control">
							{ fallbackImageUrl && (
								<img
									className="ableblocks-fallback-control__preview"
									src={ fallbackImageUrl }
									alt=""
								/>
							) }
							<MediaUploadCheck>
								<MediaUpload
									allowedTypes={ [ 'image' ] }
									value={ fallbackImageId }
									onSelect={ ( media ) =>
										setAttributes( {
											fallbackImageId: media.id,
											fallbackImageUrl: media.url,
										} )
									}
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											size="compact"
											onClick={ open }
										>
											{ fallbackImageId
												? __(
														'Replace placeholder image',
														'ableblocks'
												  )
												: __(
														'Use a custom placeholder image',
														'ableblocks'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
							{ !! fallbackImageId && (
								<Button
									variant="link"
									size="compact"
									onClick={ () =>
										setAttributes( {
											fallbackImageId: 0,
											fallbackImageUrl: '',
										} )
									}
								>
									{ __( 'Use the default', 'ableblocks' ) }
								</Button>
							) }
						</div>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Hover effect', 'ableblocks' ) }
						help={ __(
							'A gentle lift and image zoom on hover and keyboard focus. Disabled automatically for reduced-motion visitors.',
							'ableblocks'
						) }
						checked={ hoverEffect }
						onChange={ ( value ) =>
							setAttributes( { hoverEffect: value } )
						}
					/>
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
						label={ __( 'Category badge', 'ableblocks' ) }
						checked={ showCategoryBadge }
						onChange={ ( value ) =>
							setAttributes( { showCategoryBadge: value } )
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
						label={ __( 'Author', 'ableblocks' ) }
						checked={ showAuthor }
						onChange={ ( value ) =>
							setAttributes( { showAuthor: value } )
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
					{ showExcerpt && (
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Excerpt length (words)',
								'ableblocks'
							) }
							min={ 5 }
							max={ 60 }
							value={ excerptWords }
							onChange={ ( value ) =>
								setAttributes( { excerptWords: value || 24 } )
							}
						/>
					) }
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
