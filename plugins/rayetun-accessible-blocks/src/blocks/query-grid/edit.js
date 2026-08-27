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
				<PanelBody title={ __( 'Query', 'rayetun-accessible-blocks' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Post type', 'rayetun-accessible-blocks' ) }
						value={ postType }
						options={
							postTypeOptions.length
								? postTypeOptions
								: [
										{
											label: __(
												'Posts',
												'rayetun-accessible-blocks'
											),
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
						label={ __(
							'Number of items',
							'rayetun-accessible-blocks'
						) }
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
						label={ __( 'Columns', 'rayetun-accessible-blocks' ) }
						min={ 1 }
						max={ 4 }
						value={ columns }
						onChange={ ( value ) =>
							setAttributes( { columns: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Filters', 'rayetun-accessible-blocks' ) }
				>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show filters',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Adds accessible filters, with results announced to screen readers.',
							'rayetun-accessible-blocks'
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
							label={ __(
								'Filter style',
								'rayetun-accessible-blocks'
							) }
							help={
								isFacets
									? __(
											'Filters the whole archive on the server and puts the choice in the page address, so results can be shared, bookmarked, and reached with the back button. Works even if JavaScript fails.',
											'rayetun-accessible-blocks'
									  )
									: __(
											'Filters the items already on the page — instant, no reload. Best for one taxonomy and a short list.',
											'rayetun-accessible-blocks'
									  )
							}
							value={ filterMode }
							options={ [
								{
									label: __(
										'Instant buttons (this page only)',
										'rayetun-accessible-blocks'
									),
									value: 'instant',
								},
								{
									label: __(
										'Facets (search the whole archive)',
										'rayetun-accessible-blocks'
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
								label={ __(
									'Search box',
									'rayetun-accessible-blocks'
								) }
								help={ __(
									'Searches every post, not only the ones shown.',
									'rayetun-accessible-blocks'
								) }
								checked={ !! enableSearch }
								onChange={ ( value ) =>
									setAttributes( { enableSearch: value } )
								}
							/>
							{ taxonomyOptions.length > 0 && (
								<fieldset className="ableblocks-facet-taxonomies">
									<legend>
										{ __(
											'Facet by',
											'rayetun-accessible-blocks'
										) }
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
											'rayetun-accessible-blocks'
										) }
									</Notice>
								) }
						</>
					) }
					{ showFilters && ! isFacets && (
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Filter by',
								'rayetun-accessible-blocks'
							) }
							value={ filterTaxonomy }
							options={
								taxonomyOptions.length
									? taxonomyOptions
									: [
											{
												label: __(
													'Category',
													'rayetun-accessible-blocks'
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
					title={ __( 'Card design', 'rayetun-accessible-blocks' ) }
				>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __(
							'Title heading level',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Each card title is a heading. Pick the level that follows the heading above this grid — skipping a level breaks the page’s heading order for screen-reader users.',
							'rayetun-accessible-blocks'
						) }
						value={ String( titleLevel ) }
						options={ [
							{
								label: __(
									'Heading 2',
									'rayetun-accessible-blocks'
								),
								value: '2',
							},
							{
								label: __(
									'Heading 3',
									'rayetun-accessible-blocks'
								),
								value: '3',
							},
							{
								label: __(
									'Heading 4',
									'rayetun-accessible-blocks'
								),
								value: '4',
							},
							{
								label: __(
									'Heading 5',
									'rayetun-accessible-blocks'
								),
								value: '5',
							},
							{
								label: __(
									'Heading 6',
									'rayetun-accessible-blocks'
								),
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
						label={ __(
							'Card style',
							'rayetun-accessible-blocks'
						) }
						value={ cardStyle }
						options={ [
							{
								label: __(
									'Boxed (shadow & border)',
									'rayetun-accessible-blocks'
								),
								value: 'boxed',
							},
							{
								label: __(
									'Plain',
									'rayetun-accessible-blocks'
								),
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
						label={ __(
							'Image shape',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'Crops every featured image to the same shape for a tidy grid.',
							'rayetun-accessible-blocks'
						) }
						value={ imageRatio }
						options={ [
							{
								label: __(
									'Landscape (3:2)',
									'rayetun-accessible-blocks'
								),
								value: 'landscape',
							},
							{
								label: __(
									'Square (1:1)',
									'rayetun-accessible-blocks'
								),
								value: 'square',
							},
							{
								label: __(
									'Portrait (3:4)',
									'rayetun-accessible-blocks'
								),
								value: 'portrait',
							},
							{
								label: __(
									'Original (uncropped)',
									'rayetun-accessible-blocks'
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
								label={ __(
									'Focal point',
									'rayetun-accessible-blocks'
								) }
								help={ __(
									'Sets the point every image is cropped around — drag it up to keep faces in frame. Arrow keys nudge it.',
									'rayetun-accessible-blocks'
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
								'rayetun-accessible-blocks'
							) }
							help={ __(
								'A placeholder keeps every card the same shape. It is decorative either way — screen readers never announce it.',
								'rayetun-accessible-blocks'
							) }
							value={ imageFallback }
							options={ [
								{
									label: __(
										'Show a placeholder',
										'rayetun-accessible-blocks'
									),
									value: 'placeholder',
								},
								{
									label: __(
										'Skip the image',
										'rayetun-accessible-blocks'
									),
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
														'rayetun-accessible-blocks'
												  )
												: __(
														'Use a custom placeholder image',
														'rayetun-accessible-blocks'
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
									{ __(
										'Use the default',
										'rayetun-accessible-blocks'
									) }
								</Button>
							) }
						</div>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Hover effect',
							'rayetun-accessible-blocks'
						) }
						help={ __(
							'A gentle lift and image zoom on hover and keyboard focus. Disabled automatically for reduced-motion visitors.',
							'rayetun-accessible-blocks'
						) }
						checked={ hoverEffect }
						onChange={ ( value ) =>
							setAttributes( { hoverEffect: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __(
						'Each item shows',
						'rayetun-accessible-blocks'
					) }
					initialOpen={ false }
				>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Featured image',
							'rayetun-accessible-blocks'
						) }
						checked={ showFeaturedImage }
						onChange={ ( value ) =>
							setAttributes( { showFeaturedImage: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Category badge',
							'rayetun-accessible-blocks'
						) }
						checked={ showCategoryBadge }
						onChange={ ( value ) =>
							setAttributes( { showCategoryBadge: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Date', 'rayetun-accessible-blocks' ) }
						checked={ showDate }
						onChange={ ( value ) =>
							setAttributes( { showDate: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Author', 'rayetun-accessible-blocks' ) }
						checked={ showAuthor }
						onChange={ ( value ) =>
							setAttributes( { showAuthor: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Excerpt', 'rayetun-accessible-blocks' ) }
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
								'rayetun-accessible-blocks'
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
