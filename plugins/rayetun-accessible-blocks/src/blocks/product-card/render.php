<?php
/**
 * Product Card block front-end render.
 *
 * A11y contract (see docs/acr/product-card.md):
 * - The product image carries real alt text (it's meaningful content), not an
 *   empty alt.
 * - The title is a real heading at an author-chosen level (h2–h6), so the card
 *   slots into the page's outline instead of hardcoding a level (1.3.1).
 * - A sale is spelled out: the old price is a <del> introduced by a visually
 *   hidden "Original price:", the new one by "Sale price:", so a screen reader
 *   hears which is which rather than two bare numbers.
 * - Every card's button names its product via visually hidden text, so a page
 *   of identical "View product" links still has a distinct purpose each (2.4.4).
 * - The rating is one labelled image, like the Testimonial block.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (unused).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_title = isset( $attributes['title'] ) ? trim( $attributes['title'] ) : '';
$ableblocks_image = ! empty( $attributes['imageUrl'] ) ? $attributes['imageUrl'] : '';

// An empty card (no title and no image) has nothing to show.
if ( '' === $ableblocks_title && '' === $ableblocks_image ) {
	return;
}

$ableblocks_preset_in = isset( $attributes['preset'] ) ? $attributes['preset'] : 'standard';
$ableblocks_preset    = in_array( $ableblocks_preset_in, array( 'standard', 'horizontal', 'overlay' ), true ) ? $ableblocks_preset_in : 'standard';

$ableblocks_level = isset( $attributes['titleLevel'] ) ? (int) $attributes['titleLevel'] : 3;
$ableblocks_level = max( 2, min( 6, $ableblocks_level ) );
$ableblocks_htag  = 'h' . $ableblocks_level;

$ableblocks_url         = isset( $attributes['url'] ) ? trim( $attributes['url'] ) : '';
$ableblocks_price       = isset( $attributes['price'] ) ? trim( $attributes['price'] ) : '';
$ableblocks_orig        = isset( $attributes['originalPrice'] ) ? trim( $attributes['originalPrice'] ) : '';
$ableblocks_desc        = isset( $attributes['description'] ) ? trim( $attributes['description'] ) : '';
$ableblocks_badge       = isset( $attributes['badge'] ) ? trim( $attributes['badge'] ) : '';
$ableblocks_rating      = isset( $attributes['rating'] ) ? max( 0, min( 5, (int) $attributes['rating'] ) ) : 0;
$ableblocks_button_text = ! empty( $attributes['buttonText'] ) ? $attributes['buttonText'] : __( 'View product', 'rayetun-accessible-blocks' );
$ableblocks_image_alt   = isset( $attributes['imageAlt'] ) ? $attributes['imageAlt'] : '';

$ableblocks_btn_size_in = isset( $attributes['buttonSize'] ) ? $attributes['buttonSize'] : 'medium';
$ableblocks_btn_size    = in_array( $ableblocks_btn_size_in, array( 'small', 'medium', 'large' ), true ) ? $ableblocks_btn_size_in : 'medium';

// --- Parts ------------------------------------------------------------------

$ableblocks_media = '';
if ( '' !== $ableblocks_image ) {
	$ableblocks_badge_html = '' !== $ableblocks_badge
		? '<span class="ableblocks-product-card__badge">' . esc_html( $ableblocks_badge ) . '</span>'
		: '';
	$ableblocks_media      = sprintf(
		'<div class="ableblocks-product-card__media">%s<img class="ableblocks-product-card__image" src="%s" alt="%s" loading="lazy" /></div>',
		$ableblocks_badge_html, // phpcs:ignore -- escaped above.
		esc_url( $ableblocks_image ),
		esc_attr( $ableblocks_image_alt )
	);
}

$ableblocks_rating_html = '';
if ( $ableblocks_rating > 0 ) {
	$ableblocks_star  = '<svg class="ableblocks-product-card__star %s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l2.9 6.3 6.9.6-5.2 4.5 1.6 6.7L12 17l-6.1 3.6 1.6-6.7L2.3 8.9l6.9-.6z"/></svg>';
	$ableblocks_stars = '';
	for ( $ableblocks_i = 1; $ableblocks_i <= 5; $ableblocks_i++ ) {
		$ableblocks_stars .= sprintf( $ableblocks_star, $ableblocks_i <= $ableblocks_rating ? 'is-filled' : 'is-empty' );
	}
	$ableblocks_rating_html = sprintf(
		'<span class="ableblocks-product-card__rating" role="img" aria-label="%s">%s</span>',
		/* translators: %d: star rating out of 5. */
		esc_attr( sprintf( __( 'Rated %d out of 5', 'rayetun-accessible-blocks' ), $ableblocks_rating ) ),
		$ableblocks_stars
	);
}

// Title heading, linked to the product when a URL is set.
$ableblocks_title_inner = esc_html( $ableblocks_title );
if ( '' !== $ableblocks_url && '' !== $ableblocks_title ) {
	$ableblocks_title_inner = sprintf(
		'<a class="ableblocks-product-card__link" href="%s">%s</a>',
		esc_url( $ableblocks_url ),
		esc_html( $ableblocks_title )
	);
}
$ableblocks_title_html = '' !== $ableblocks_title
	? sprintf( '<%1$s class="ableblocks-product-card__title">%2$s</%1$s>', $ableblocks_htag, $ableblocks_title_inner )
	: '';

// Prices — sale spelled out for screen readers.
$ableblocks_price_html = '';
if ( '' !== $ableblocks_price || '' !== $ableblocks_orig ) {
	$ableblocks_price_html = '<div class="ableblocks-product-card__prices">';
	if ( '' !== $ableblocks_orig ) {
		$ableblocks_price_html .= sprintf(
			'<span class="ableblocks-product-card__price-original"><span class="ableblocks-product-card__sr">%s </span><del>%s</del></span>',
			esc_html__( 'Original price:', 'rayetun-accessible-blocks' ),
			esc_html( $ableblocks_orig )
		);
	}
	if ( '' !== $ableblocks_price ) {
		$ableblocks_sale_label = '' !== $ableblocks_orig ? esc_html__( 'Sale price:', 'rayetun-accessible-blocks' ) : esc_html__( 'Price:', 'rayetun-accessible-blocks' );
		$ableblocks_price_html .= sprintf(
			'<span class="ableblocks-product-card__price"><span class="ableblocks-product-card__sr">%s </span>%s</span>',
			$ableblocks_sale_label, // phpcs:ignore -- escaped above.
			esc_html( $ableblocks_price )
		);
	}
	$ableblocks_price_html .= '</div>';
}

$ableblocks_desc_html = '' !== $ableblocks_desc
	? '<p class="ableblocks-product-card__desc">' . esc_html( $ableblocks_desc ) . '</p>'
	: '';

// Button — its accessible name includes the product, so many identical labels
// on one page still each have a distinct purpose.
$ableblocks_button_html = '';
if ( '' !== $ableblocks_url ) {
	$ableblocks_named = '' !== $ableblocks_title
		? '<span class="ableblocks-product-card__sr"> — ' . esc_html( $ableblocks_title ) . '</span>'
		: '';
	$ableblocks_button_html = sprintf(
		'<a class="ableblocks-product-card__button wp-element-button is-btn-%s" href="%s">%s%s</a>',
		esc_attr( $ableblocks_btn_size ),
		esc_url( $ableblocks_url ),
		esc_html( $ableblocks_button_text ),
		$ableblocks_named // phpcs:ignore -- escaped above.
	);
}

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-product-card is-preset-' . $ableblocks_preset ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
>
	<?php echo $ableblocks_media; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled from escaped parts above. ?>
	<div class="ableblocks-product-card__body">
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- each part is escaped where built above.
		echo $ableblocks_rating_html;
		echo $ableblocks_title_html;
		echo $ableblocks_price_html;
		echo $ableblocks_desc_html;
		echo $ableblocks_button_html;
		// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>
</div>
