<?php
/**
 * Query Grid block front-end render.
 *
 * A11y contract (see docs/acr/query-grid.md):
 * - Filters are real <button>s in a labelled group, with aria-pressed for the
 *   active one — never bare clickable spans (3.3.2, 4.1.2).
 * - Results are a semantic list; filtering shows/hides items client-side and
 *   the new count is announced via a live region without moving focus (4.1.3).
 * - Each item's title is a real link; the featured image is decorative here
 *   (the title is the accessible link text), so its alt is empty.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_post_type = ! empty( $attributes['postType'] ) ? sanitize_key( $attributes['postType'] ) : 'post';
$ableblocks_number    = isset( $attributes['numberOfItems'] ) ? absint( $attributes['numberOfItems'] ) : 9;
$ableblocks_columns   = isset( $attributes['columns'] ) ? max( 1, min( 4, absint( $attributes['columns'] ) ) ) : 3;
$ableblocks_taxonomy  = ! empty( $attributes['filterTaxonomy'] ) ? sanitize_key( $attributes['filterTaxonomy'] ) : 'category';
$ableblocks_filters    = ! empty( $attributes['showFilters'] );
$ableblocks_show_img   = ! empty( $attributes['showFeaturedImage'] );
$ableblocks_show_date  = ! empty( $attributes['showDate'] );
$ableblocks_show_exc   = ! empty( $attributes['showExcerpt'] );
$ableblocks_exc_words  = isset( $attributes['excerptWords'] ) ? max( 5, absint( $attributes['excerptWords'] ) ) : 24;
$ableblocks_show_auth  = ! empty( $attributes['showAuthor'] );
$ableblocks_show_badge = ! empty( $attributes['showCategoryBadge'] );
$ableblocks_card_style = ( isset( $attributes['cardStyle'] ) && 'plain' === $attributes['cardStyle'] ) ? 'plain' : 'boxed';
$ableblocks_ratio      = in_array( ( $attributes['imageRatio'] ?? '' ), array( 'square', 'portrait', 'auto' ), true ) ? $attributes['imageRatio'] : 'landscape';
$ableblocks_hover      = ! isset( $attributes['hoverEffect'] ) || $attributes['hoverEffect'];
$ableblocks_fallback   = ( isset( $attributes['imageFallback'] ) && 'none' === $attributes['imageFallback'] ) ? 'none' : 'placeholder';
$ableblocks_fb_id      = isset( $attributes['fallbackImageId'] ) ? absint( $attributes['fallbackImageId'] ) : 0;

// Card titles are headings, so the level has to follow whatever heading
// precedes the grid — a hardcoded level silently breaks the page's heading
// order (1.3.1, 2.4.10). Clamped to h2–h6; h1 is the page's own.
$ableblocks_title_level = isset( $attributes['titleLevel'] ) ? absint( $attributes['titleLevel'] ) : 3;
if ( $ableblocks_title_level < 2 || $ableblocks_title_level > 6 ) {
	$ableblocks_title_level = 3;
}
$ableblocks_title_tag = 'h' . $ableblocks_title_level;

/*
 * Facets (ADR-005) filter on the SERVER, from the URL — the only way to search
 * or page an archive the browser was never sent. 'instant' keeps the original
 * client-side show/hide, which is genuinely better for one small taxonomy:
 * no request at all.
 */
$ableblocks_facets  = $ableblocks_filters && isset( $attributes['filterMode'] ) && 'facets' === $attributes['filterMode'];
$ableblocks_grid_id = isset( $attributes['gridId'] ) ? absint( $attributes['gridId'] ) : 0;
$ableblocks_facet_taxes = $ableblocks_facets
	? AbleBlocks_Query_Facets::allowed_taxonomies( $attributes )
	: array();
$ableblocks_search_on = $ableblocks_facets && ! empty( $attributes['enableSearch'] );

// A facet UI with nothing to facet on is just chrome.
if ( $ableblocks_facets && empty( $ableblocks_facet_taxes ) && ! $ableblocks_search_on ) {
	$ableblocks_facets = false;
}

$ableblocks_state = $ableblocks_facets
	? AbleBlocks_Query_Facets::get_state( $attributes, $ableblocks_grid_id )
	: array(
		'terms'  => array(),
		'search' => '',
		'page'   => 1,
	);

$ableblocks_args = array(
	'post_type'           => $ableblocks_post_type,
	'posts_per_page'      => $ableblocks_number,
	'post_status'         => 'publish',
	'ignore_sticky_posts' => true,
	'no_found_rows'       => true,
);

if ( $ableblocks_facets ) {
	$ableblocks_args = AbleBlocks_Query_Facets::query_args( $ableblocks_args, $ableblocks_state );
}

$ableblocks_query = new WP_Query( $ableblocks_args );

/*
 * An unfiltered grid with no posts has nothing to say, so it renders nothing.
 * A FILTERED grid with no posts is different: "no results" is the answer to the
 * question the visitor just asked. Vanishing the whole block — controls and all
 * — would strand them with no way back, and with their filters seemingly gone.
 */
if ( ! $ableblocks_query->have_posts() && ! $ableblocks_facets ) {
	return '';
}

// Collect the terms that actually appear across the results, so filter
// buttons never point at an empty set.
$ableblocks_terms      = array();
$ableblocks_post_terms = array();
if ( $ableblocks_filters && ! $ableblocks_facets && taxonomy_exists( $ableblocks_taxonomy ) ) {
	foreach ( $ableblocks_query->posts as $ableblocks_p ) {
		$ableblocks_got = get_the_terms( $ableblocks_p->ID, $ableblocks_taxonomy );
		$ableblocks_slugs = array();
		if ( $ableblocks_got && ! is_wp_error( $ableblocks_got ) ) {
			foreach ( $ableblocks_got as $ableblocks_t ) {
				$ableblocks_slugs[]                      = $ableblocks_t->slug;
				$ableblocks_terms[ $ableblocks_t->slug ] = $ableblocks_t->name;
			}
		}
		$ableblocks_post_terms[ $ableblocks_p->ID ] = $ableblocks_slugs;
	}
}
$ableblocks_has_filters = $ableblocks_filters && ! $ableblocks_facets && ! empty( $ableblocks_terms );

$ableblocks_classes = 'ableblocks-query-grid'
	. ' has-' . $ableblocks_columns . '-columns'
	. ' is-style-' . $ableblocks_card_style
	. ' is-ratio-' . $ableblocks_ratio
	. ( $ableblocks_hover ? ' has-hover' : '' );

// Focal point (0–1 per axis) becomes the object-position every image crops
// from. Cast and clamp to a percentage, so only numbers ever reach the style
// attribute.
$ableblocks_focal = ( isset( $attributes['focalPoint'] ) && is_array( $attributes['focalPoint'] ) )
	? $attributes['focalPoint']
	: array();
$ableblocks_fx = isset( $ableblocks_focal['x'] )
	? min( 100, max( 0, round( (float) $ableblocks_focal['x'] * 100, 2 ) ) )
	: 50;
$ableblocks_fy = isset( $ableblocks_focal['y'] )
	? min( 100, max( 0, round( (float) $ableblocks_focal['y'] * 100, 2 ) ) )
	: 50;

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => $ableblocks_classes,
		'style' => '--ableblocks-focal:' . $ableblocks_fx . '% ' . $ableblocks_fy . '%;',
	)
);
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/query-grid"
	<?php if ( $ableblocks_facets ) : ?>
		<?php
		/*
		 * The region core's router swaps in place. It wraps the form as well as
		 * the results, so the checkboxes always reflect the URL — including
		 * after a back-button press. The cost is that the control the visitor
		 * was using gets re-rendered under them, so view.js restores focus by
		 * id afterwards (ADR-005).
		 */
		?>
		data-wp-router-region="ableblocks-query-grid-<?php echo absint( $ableblocks_grid_id ); ?>"
	<?php endif; ?>
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'active' => '',
			/* translators: %d: number of matching posts. */
			'resultsTemplate' => __( '%d results', 'rayetun-accessible-blocks' ),
		)
	);
	?>
>
	<div class="ableblocks-query-grid__live" aria-live="polite" aria-atomic="true"></div>

	<?php if ( $ableblocks_facets ) : ?>
		<?php
		$ableblocks_prefix   = AbleBlocks_Query_Facets::prefix( $ableblocks_grid_id );
		$ableblocks_form_id  = 'ableblocks-facets-' . $ableblocks_grid_id;
		$ableblocks_action   = AbleBlocks_Query_Facets::build_url( $ableblocks_grid_id );
		$ableblocks_filtered = AbleBlocks_Query_Facets::is_filtered( $ableblocks_state );

		/*
		 * In the editor this renders through ServerSideRender, i.e. a REST
		 * request — where there is no page URL to submit to (add_query_arg()
		 * resolves to /wp-json/...) and a live form would navigate the editor
		 * away if anyone pressed Enter in the search box.
		 *
		 * So the preview is a picture of the form, not the form: same markup,
		 * minus the ability to submit. The author sees what they're building;
		 * the real thing only exists on the front end.
		 */
		$ableblocks_preview = defined( 'REST_REQUEST' ) && REST_REQUEST;

		/*
		 * A real form, submitting GET to this same URL. With no JavaScript this
		 * reloads the page and filtering still works — view.js only upgrades it
		 * to an in-place swap. Same principle as arming Motion in JS: if our
		 * script never runs, the feature degrades to plain HTML, not to nothing.
		 */
		?>
		<?php if ( $ableblocks_preview ) : ?>
		<div class="ableblocks-query-grid__facets">
		<?php else : ?>
		<form
			class="ableblocks-query-grid__facets"
			id="<?php echo esc_attr( $ableblocks_form_id ); ?>"
			method="get"
			action="<?php echo esc_url( $ableblocks_action ); ?>"
			data-wp-on--submit="actions.submitFacets"
		>
		<?php endif; ?>
			<?php
			/*
			 * Preserve every query arg that isn't ours. A GET submit replaces
			 * the whole query string, so without these, filtering one grid
			 * would silently wipe another grid's facets off the URL.
			 *
			 * Skipped in the preview: there, $_GET belongs to the REST request
			 * (context=edit&attributes[...]), and copying that into the form
			 * would fill the editor with hidden inputs full of block-renderer
			 * arguments.
			 */
			$ableblocks_keep = array();
			if ( ! $ableblocks_preview ) {
				/*
				 * Iterate key AND value together. Sanitising the key first and
				 * then using it to index $_GET is subtly wrong: if sanitising
				 * changed it, that index doesn't exist — which is exactly what
				 * Plugin Check flags as a possibly-undefined index.
				 */
				// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public read-only filter; see class-ableblocks-query-facets.php.
				foreach ( (array) $_GET as $ableblocks_raw_key => $ableblocks_raw_val ) {
					if ( ! is_scalar( $ableblocks_raw_val ) ) {
						continue;
					}
					$ableblocks_key = sanitize_text_field( wp_unslash( (string) $ableblocks_raw_key ) );
					if ( '' === $ableblocks_key || 0 === strpos( $ableblocks_key, $ableblocks_prefix ) ) {
						continue;
					}
					$ableblocks_keep[ $ableblocks_key ] = sanitize_text_field( wp_unslash( (string) $ableblocks_raw_val ) );
				}
			}
			foreach ( $ableblocks_keep as $ableblocks_k => $ableblocks_v ) :
				?>
				<input type="hidden" name="<?php echo esc_attr( $ableblocks_k ); ?>" value="<?php echo esc_attr( $ableblocks_v ); ?>" />
				<?php
			endforeach;
			?>

			<?php if ( $ableblocks_search_on ) : ?>
				<div class="ableblocks-query-grid__facet ableblocks-query-grid__facet--search">
					<label for="<?php echo esc_attr( $ableblocks_prefix . 'search' ); ?>">
						<?php esc_html_e( 'Search', 'rayetun-accessible-blocks' ); ?>
					</label>
					<input
						type="search"
						id="<?php echo esc_attr( $ableblocks_prefix . 'search' ); ?>"
						name="<?php echo esc_attr( $ableblocks_prefix . 's' ); ?>"
						value="<?php echo esc_attr( $ableblocks_state['search'] ); ?>"
					/>
				</div>
			<?php endif; ?>

			<?php foreach ( $ableblocks_facet_taxes as $ableblocks_tax ) : ?>
				<?php
				$ableblocks_tax_obj = get_taxonomy( $ableblocks_tax );
				$ableblocks_tax_terms = get_terms(
					array(
						'taxonomy'   => $ableblocks_tax,
						'hide_empty' => true,
					)
				);
				if ( is_wp_error( $ableblocks_tax_terms ) || empty( $ableblocks_tax_terms ) ) {
					continue;
				}
				$ableblocks_checked = isset( $ableblocks_state['terms'][ $ableblocks_tax ] )
					? $ableblocks_state['terms'][ $ableblocks_tax ]
					: array();
				?>
				<?php
				/*
				 * A fieldset with a legend, because that is what a group of
				 * related checkboxes IS. Screen readers announce the legend with
				 * each option, so "News" is heard as "Categories, News" rather
				 * than floating free of what it belongs to.
				 */
				?>
				<fieldset class="ableblocks-query-grid__facet">
					<legend><?php echo esc_html( $ableblocks_tax_obj->labels->name ); ?></legend>
					<?php foreach ( $ableblocks_tax_terms as $ableblocks_term ) : ?>
						<?php
						// A unique id per checkbox: the name is shared across the
						// group, so only the id can restore focus after a swap.
						$ableblocks_cb_id = $ableblocks_prefix . $ableblocks_tax . '-' . $ableblocks_term->slug;
						?>
						<div class="ableblocks-query-grid__facet-option">
							<input
								type="checkbox"
								id="<?php echo esc_attr( $ableblocks_cb_id ); ?>"
								name="<?php echo esc_attr( $ableblocks_prefix . $ableblocks_tax ); ?>[]"
								value="<?php echo esc_attr( $ableblocks_term->slug ); ?>"
								<?php checked( in_array( $ableblocks_term->slug, $ableblocks_checked, true ) ); ?>
								data-wp-on--change="actions.submitFacets"
							/>
							<label for="<?php echo esc_attr( $ableblocks_cb_id ); ?>">
								<?php echo esc_html( $ableblocks_term->name ); ?>
							</label>
						</div>
					<?php endforeach; ?>
				</fieldset>
			<?php endforeach; ?>

			<div class="ableblocks-query-grid__facet-actions">
				<?php
				/*
				 * Always rendered, never hidden when JS is on. It is the no-JS
				 * submit, and it is also the only obvious "I'm done typing"
				 * affordance for the search field.
				 */
				?>
				<button
					type="<?php echo $ableblocks_preview ? 'button' : 'submit'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static strings. ?>"
					class="ableblocks-query-grid__facet-submit"
				>
					<?php esc_html_e( 'Filter', 'rayetun-accessible-blocks' ); ?>
				</button>
				<?php if ( $ableblocks_filtered ) : ?>
					<a
						class="ableblocks-query-grid__facet-clear"
						href="<?php echo esc_url( AbleBlocks_Query_Facets::build_url( $ableblocks_grid_id ) ); ?>"
						data-wp-on--click="actions.clearFacets"
					>
						<?php esc_html_e( 'Clear all', 'rayetun-accessible-blocks' ); ?>
					</a>
				<?php endif; ?>
			</div>
		<?php if ( $ableblocks_preview ) : ?>
		</div>
		<?php else : ?>
		</form>
		<?php endif; ?>
	<?php endif; ?>

	<?php if ( $ableblocks_has_filters ) : ?>
		<div
			class="ableblocks-query-grid__filters"
			role="group"
			aria-label="<?php echo esc_attr( get_taxonomy( $ableblocks_taxonomy )->labels->name ); ?>"
		>
			<button
				type="button"
				class="ableblocks-query-grid__filter"
				data-term=""
				aria-pressed="true"
				data-wp-on--click="actions.filter"
			>
				<?php esc_html_e( 'All', 'rayetun-accessible-blocks' ); ?>
			</button>
			<?php foreach ( $ableblocks_terms as $ableblocks_slug => $ableblocks_name ) : ?>
				<button
					type="button"
					class="ableblocks-query-grid__filter"
					data-term="<?php echo esc_attr( $ableblocks_slug ); ?>"
					aria-pressed="false"
					data-wp-on--click="actions.filter"
				>
					<?php echo esc_html( $ableblocks_name ); ?>
				</button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>

	<?php
	/*
	 * The count lives INSIDE the region, not on it: core's router swaps a
	 * region's CONTENT (cloneRouterRegionContent) and leaves the region
	 * element's own attributes alone — so a count attribute up there would
	 * announce the previous filter's total, forever.
	 */
	?>
	<div
		class="ableblocks-query-grid__results"
		<?php if ( $ableblocks_facets ) : ?>
			data-result-count="<?php echo absint( $ableblocks_query->found_posts ); ?>"
		<?php endif; ?>
	>
	<?php if ( ! $ableblocks_query->have_posts() ) : ?>
		<?php
		/*
		 * "No results" is an answer, not an error — it is the reply to the
		 * question the visitor just asked. So it reads as a plain statement,
		 * and the filters above it stay put so they can change the question.
		 */
		?>
		<p class="ableblocks-query-grid__empty">
			<?php esc_html_e( 'No results match your filters.', 'rayetun-accessible-blocks' ); ?>
		</p>
	<?php else : ?>
	<ul class="ableblocks-query-grid__list" role="list">
		<?php
		while ( $ableblocks_query->have_posts() ) :
			$ableblocks_query->the_post();
			$ableblocks_id    = get_the_ID();
			$ableblocks_slugs = isset( $ableblocks_post_terms[ $ableblocks_id ] )
				? implode( ' ', $ableblocks_post_terms[ $ableblocks_id ] )
				: '';
			?>
			<li
				class="ableblocks-query-grid__item"
				data-terms="<?php echo esc_attr( $ableblocks_slugs ); ?>"
			>
				<?php
				/*
				 * Image, or its stand-in. Every variant is decorative: the
				 * title link carries the meaning, so the image area is
				 * aria-hidden and out of the tab order. A placeholder must
				 * never announce itself — it represents nothing.
				 */
				if ( $ableblocks_show_img ) :
					if ( has_post_thumbnail() ) :
						?>
						<a class="ableblocks-query-grid__image" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
							<?php the_post_thumbnail( 'large', array( 'alt' => '' ) ); ?>
						</a>
						<?php
					elseif ( 'placeholder' === $ableblocks_fallback ) :
						if ( $ableblocks_fb_id && wp_attachment_is_image( $ableblocks_fb_id ) ) :
							?>
							<a class="ableblocks-query-grid__image" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
								<?php echo wp_get_attachment_image( $ableblocks_fb_id, 'large', false, array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core helper returns escaped markup. ?>
							</a>
							<?php
						else :
							?>
							<a class="ableblocks-query-grid__image is-placeholder" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
								<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
									<path d="M19 5v14H5V5h14m0-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" />
									<path d="m14.14 11.86-3 3.87L9 13.14 6 17h12l-3.86-5.14z" />
								</svg>
							</a>
							<?php
						endif;
					endif;
				endif;
				?>

				<div class="ableblocks-query-grid__body">
					<?php
					if ( $ableblocks_show_badge ) :
						$ableblocks_badges = get_the_terms( $ableblocks_id, $ableblocks_taxonomy );
						if ( $ableblocks_badges && ! is_wp_error( $ableblocks_badges ) ) :
							?>
							<p class="ableblocks-query-grid__badges">
								<?php foreach ( $ableblocks_badges as $ableblocks_b ) : ?>
									<span class="ableblocks-query-grid__badge"><?php echo esc_html( $ableblocks_b->name ); ?></span>
								<?php endforeach; ?>
							</p>
							<?php
						endif;
					endif;
					?>

					<?php
					// the_title() is left to do its own escaping — running it
					// through esc_html() here would double-encode entities.
					printf( '<%s class="ableblocks-query-grid__title">', esc_html( $ableblocks_title_tag ) );
					?>
						<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
					<?php printf( '</%s>', esc_html( $ableblocks_title_tag ) ); ?>

					<?php
					$ableblocks_meta = array();
					if ( $ableblocks_show_date ) {
						$ableblocks_meta[] = '<time datetime="' . esc_attr( get_the_date( 'c' ) ) . '">' . esc_html( get_the_date() ) . '</time>';
					}
					if ( $ableblocks_show_auth ) {
						// A post can have no resolvable author — author 0, an
						// imported post, or a since-deleted user. Emit nothing
						// rather than a dangling "By " with no name after it.
						$ableblocks_author = trim( (string) get_the_author() );
						if ( '' !== $ableblocks_author ) {
							/* translators: %s: author name. */
							$ableblocks_meta[] = esc_html( sprintf( __( 'By %s', 'rayetun-accessible-blocks' ), $ableblocks_author ) );
						}
					}
					if ( ! empty( $ableblocks_meta ) ) {
						echo '<p class="ableblocks-query-grid__meta">' . implode( ' <span aria-hidden="true">&middot;</span> ', $ableblocks_meta ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Each part escaped when built above.
					}
					?>

					<?php if ( $ableblocks_show_exc ) : ?>
						<p class="ableblocks-query-grid__excerpt"><?php echo esc_html( wp_trim_words( get_the_excerpt(), $ableblocks_exc_words, '&hellip;' ) ); ?></p>
					<?php endif; ?>
				</div>
			</li>
		<?php endwhile; ?>
	</ul>
	<?php endif; ?>
	</div>
</div>
<?php
wp_reset_postdata();
