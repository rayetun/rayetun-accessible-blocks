<?php
/**
 * Product Carousel block front-end render.
 *
 * A11y contract (see docs/acr/product-carousel.md):
 * - This is a *scroll region*, not a rotator. Every card stays in the DOM and on
 *   screen order; nothing is hidden and re-shown, so there is no "you are on
 *   slide 2 of 5" problem and no risk of hiding content from assistive tech.
 * - The scroller is a labelled, focusable `role="group"` (tabindex="0"), so a
 *   keyboard user can arrow-scroll it even when a card has no focusable content;
 *   and because the cards' own links/buttons are focusable, Tab moves through
 *   them and the browser keeps the focused card in view.
 * - Prev/next are real buttons that scroll (not rotate), disabled at each end,
 *   and hidden entirely when everything already fits.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the Product Cards).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Nothing to scroll through — don't emit an empty carousel.
if ( '' === trim( $content ) ) {
	return;
}

$ableblocks_label = ! empty( $attributes['label'] ) ? $attributes['label'] : __( 'Products', 'ableblocks' );

$ableblocks_card_w = isset( $attributes['cardWidth'] ) ? max( 160, min( 500, (int) $attributes['cardWidth'] ) ) : 300;
$ableblocks_gap    = isset( $attributes['gap'] ) ? max( 0, min( 64, (int) $attributes['gap'] ) ) : 20;

$ableblocks_nav_in   = isset( $attributes['navSize'] ) ? $attributes['navSize'] : 'small';
$ableblocks_nav_size = in_array( $ableblocks_nav_in, array( 'small', 'medium', 'large' ), true ) ? $ableblocks_nav_in : 'small';

$ableblocks_show_scrollbar = ! empty( $attributes['showScrollbar'] );

$ableblocks_classes = 'ableblocks-product-carousel is-nav-' . $ableblocks_nav_size;
if ( ! $ableblocks_show_scrollbar ) {
	$ableblocks_classes .= ' is-no-scrollbar';
}

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => $ableblocks_classes,
		'style' => sprintf( '--ab-pcar-card-width:%1$dpx;--ab-pcar-gap:%2$dpx;', $ableblocks_card_w, $ableblocks_gap ),
	)
);
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/product-carousel"
	data-wp-init="callbacks.init"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'atStart'     => true,
			'atEnd'       => false,
			'hasOverflow' => false,
		)
	);
	?>
>
	<div
		class="ableblocks-product-carousel__viewport"
		role="group"
		aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
		tabindex="0"
		data-wp-on--scroll="callbacks.onScroll"
	>
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner blocks markup, sanitized by core on save. ?>
	</div>

	<div class="ableblocks-product-carousel__controls" data-wp-bind--hidden="state.controlsHidden">
		<button
			type="button"
			class="ableblocks-product-carousel__nav ableblocks-product-carousel__nav--prev"
			aria-label="<?php esc_attr_e( 'Previous products', 'ableblocks' ); ?>"
			data-wp-on--click="actions.prev"
			data-wp-bind--disabled="context.atStart"
		>
			<span aria-hidden="true">&#8249;</span>
		</button>
		<button
			type="button"
			class="ableblocks-product-carousel__nav ableblocks-product-carousel__nav--next"
			aria-label="<?php esc_attr_e( 'Next products', 'ableblocks' ); ?>"
			data-wp-on--click="actions.next"
			data-wp-bind--disabled="context.atEnd"
		>
			<span aria-hidden="true">&#8250;</span>
		</button>
	</div>
</div>
