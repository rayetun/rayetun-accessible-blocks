<?php
/**
 * Testimonials (grid/carousel of Testimonial items) front-end render.
 *
 * Same accessible collection engine as the Products block (see
 * docs/acr/testimonials.md and docs/acr/product-carousel.md): grid mode is a
 * plain CSS grid; carousel mode is a labelled, focusable scroll region with
 * page-scrolling prev/next and accessible dot pagination — never a rotator that
 * hides content.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the Testimonial items).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$ableblocks_layout = ( isset( $attributes['layout'] ) && 'carousel' === $attributes['layout'] ) ? 'carousel' : 'grid';

$ableblocks_clamp = static function ( $value, $default, $min, $max ) {
	$value = isset( $value ) ? (int) $value : $default;
	return max( $min, min( $max, $value ) );
};
$ableblocks_per_d = $ableblocks_clamp( $attributes['perViewDesktop'] ?? null, 3, 1, 6 );
$ableblocks_per_t = $ableblocks_clamp( $attributes['perViewTablet'] ?? null, 2, 1, 6 );
$ableblocks_per_m = $ableblocks_clamp( $attributes['perViewMobile'] ?? null, 1, 1, 6 );
$ableblocks_gap   = $ableblocks_clamp( $attributes['gap'] ?? null, 24, 0, 64 );

$ableblocks_style = sprintf(
	'--ab-col-per-d:%1$d;--ab-col-per-t:%2$d;--ab-col-per-m:%3$d;--ab-col-gap:%4$dpx;',
	$ableblocks_per_d,
	$ableblocks_per_t,
	$ableblocks_per_m,
	$ableblocks_gap
);

$ableblocks_classes = 'ableblocks-collection ableblocks-testimonials is-layout-' . $ableblocks_layout;

/* ---- Grid layout ------------------------------------------------------- */
if ( 'grid' === $ableblocks_layout ) {
	$ableblocks_wrapper = get_block_wrapper_attributes(
		array(
			'class' => $ableblocks_classes,
			'style' => $ableblocks_style,
		)
	);
	?>
	<div <?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pre-escaped by core. ?>>
		<div class="ableblocks-collection__viewport">
			<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- inner blocks, sanitized by core on save. ?>
		</div>
	</div>
	<?php
	return;
}

/* ---- Carousel layout --------------------------------------------------- */
$ableblocks_label     = ! empty( $attributes['label'] ) ? $attributes['label'] : __( 'Testimonials', 'ableblocks' );
$ableblocks_nav_pos   = ( isset( $attributes['navPosition'] ) && 'sides' === $attributes['navPosition'] ) ? 'sides' : 'bottom';
$ableblocks_nav_in    = isset( $attributes['navSize'] ) ? $attributes['navSize'] : 'small';
$ableblocks_nav_size  = in_array( $ableblocks_nav_in, array( 'small', 'medium', 'large' ), true ) ? $ableblocks_nav_in : 'small';
$ableblocks_show_dots = ! isset( $attributes['showDots'] ) || $attributes['showDots'];
$ableblocks_scrollbar = ! empty( $attributes['showScrollbar'] );

$ableblocks_classes .= ' is-nav-' . $ableblocks_nav_pos . ' is-navsize-' . $ableblocks_nav_size;
if ( ! $ableblocks_scrollbar ) {
	$ableblocks_classes .= ' is-no-scrollbar';
}

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => $ableblocks_classes,
		'style' => $ableblocks_style,
	)
);

$ableblocks_viewport = '<div class="ableblocks-collection__viewport" role="group" aria-label="' . esc_attr( $ableblocks_label ) . '" tabindex="0" data-wp-on--scroll="callbacks.onScroll">' . $content . '</div>';

$ableblocks_prev = '<button type="button" class="ableblocks-collection__nav ableblocks-collection__nav--prev" aria-label="' . esc_attr__( 'Previous testimonials', 'ableblocks' ) . '" data-wp-on--click="actions.prev" data-wp-bind--disabled="context.atStart"><span aria-hidden="true">&#8249;</span></button>';
$ableblocks_next = '<button type="button" class="ableblocks-collection__nav ableblocks-collection__nav--next" aria-label="' . esc_attr__( 'Next testimonials', 'ableblocks' ) . '" data-wp-on--click="actions.next" data-wp-bind--disabled="context.atEnd"><span aria-hidden="true">&#8250;</span></button>';

/* translators: 1: page number, 2: total number of pages. */
$ableblocks_dot_label = esc_attr__( 'Go to page %1$s of %2$s', 'ableblocks' );
$ableblocks_dots      = $ableblocks_show_dots
	? '<div class="ableblocks-collection__dots" role="group" aria-label="' . esc_attr__( 'Choose slide', 'ableblocks' ) . '" data-dot-label="' . $ableblocks_dot_label . '"></div>'
	: '';

if ( 'sides' === $ableblocks_nav_pos ) {
	$ableblocks_body     = '<div class="ableblocks-collection__stage">' . $ableblocks_prev . $ableblocks_viewport . $ableblocks_next . '</div>';
	$ableblocks_controls = '' !== $ableblocks_dots
		? '<div class="ableblocks-collection__controls" data-wp-bind--hidden="state.controlsHidden">' . $ableblocks_dots . '</div>'
		: '';
} else {
	$ableblocks_body     = $ableblocks_viewport;
	$ableblocks_controls = '<div class="ableblocks-collection__controls" data-wp-bind--hidden="state.controlsHidden">' . $ableblocks_prev . $ableblocks_dots . $ableblocks_next . '</div>';
}
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pre-escaped by core. ?>
	data-wp-interactive="ableblocks/testimonials"
	data-wp-init="callbacks.init"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- returns an escaped attribute.
		array(
			'atStart'     => true,
			'atEnd'       => false,
			'hasOverflow' => false,
		)
	);
	?>
>
	<?php
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled from escaped parts / sanitized inner blocks above.
	echo $ableblocks_body;
	echo $ableblocks_controls;
	// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
</div>
