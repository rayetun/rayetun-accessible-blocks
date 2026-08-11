<?php
/**
 * Testimonial block front-end render.
 *
 * A11y contract (see docs/acr/testimonial.md):
 * - A semantic <figure> with a <blockquote> for the quote and a <figcaption>
 *   for the attribution — the correct structure for a quotation with a source
 *   (1.3.1). The figcaption is the figure's first child in the "review" preset
 *   (reviewer first, then the review) and its last child otherwise.
 * - The star rating is a single labelled image: role="img" with an aria-label
 *   like "Rated 5 out of 5", and the star glyphs themselves are aria-hidden. A
 *   screen reader hears the score once, as text, not five "star" nodes.
 * - The avatar is decorative (alt=""), because the author's name is already
 *   present as text in the attribution.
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

$ableblocks_quote = isset( $attributes['quote'] ) ? trim( $attributes['quote'] ) : '';

// No quote, no testimonial — render nothing (the editor checker flags this).
if ( '' === wp_strip_all_tags( $ableblocks_quote ) ) {
	return;
}

$ableblocks_preset_in = isset( $attributes['preset'] ) ? $attributes['preset'] : 'card';
$ableblocks_preset    = in_array( $ableblocks_preset_in, array( 'card', 'review', 'quote' ), true ) ? $ableblocks_preset_in : 'card';

$ableblocks_name   = isset( $attributes['authorName'] ) ? trim( $attributes['authorName'] ) : '';
$ableblocks_role   = isset( $attributes['authorRole'] ) ? trim( $attributes['authorRole'] ) : '';
$ableblocks_date   = isset( $attributes['date'] ) ? trim( $attributes['date'] ) : '';
$ableblocks_avatar = ! empty( $attributes['avatarUrl'] ) ? $attributes['avatarUrl'] : '';
$ableblocks_rating = isset( $attributes['rating'] ) ? max( 0, min( 5, (int) $attributes['rating'] ) ) : 0;

// Accent (star / quote-mark colour). Validated hex only.
$ableblocks_accent_style = '';
if ( ! empty( $attributes['accentColor'] ) && preg_match( '/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $attributes['accentColor'] ) ) {
	$ableblocks_accent_style = '--ableblocks-testimonial-accent:' . $attributes['accentColor'] . ';';
}

// --- Reusable parts ---------------------------------------------------------

$ableblocks_avatar_html = '';
if ( '' !== $ableblocks_avatar ) {
	$ableblocks_avatar_html = sprintf(
		'<img class="ableblocks-testimonial__avatar" src="%s" alt="" loading="lazy" />',
		esc_url( $ableblocks_avatar )
	);
}

$ableblocks_name_html = '' !== $ableblocks_name
	? '<span class="ableblocks-testimonial__name">' . esc_html( $ableblocks_name ) . '</span>'
	: '';
$ableblocks_role_html = '' !== $ableblocks_role
	? '<span class="ableblocks-testimonial__role">' . esc_html( $ableblocks_role ) . '</span>'
	: '';
$ableblocks_date_html = '' !== $ableblocks_date
	? '<span class="ableblocks-testimonial__date">' . esc_html( $ableblocks_date ) . '</span>'
	: '';

$ableblocks_rating_html = '';
if ( $ableblocks_rating > 0 ) {
	$ableblocks_star = '<svg class="%s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l2.9 6.3 6.9.6-5.2 4.5 1.6 6.7L12 17l-6.1 3.6 1.6-6.7L2.3 8.9l6.9-.6z"/></svg>';
	$ableblocks_stars = '';
	for ( $ableblocks_i = 1; $ableblocks_i <= 5; $ableblocks_i++ ) {
		$ableblocks_stars .= sprintf(
			$ableblocks_star,
			'ableblocks-testimonial__star ' . ( $ableblocks_i <= $ableblocks_rating ? 'is-filled' : 'is-empty' )
		);
	}
	$ableblocks_rating_html = sprintf(
		'<span class="ableblocks-testimonial__rating" role="img" aria-label="%s">%s</span>',
		/* translators: %d: star rating out of 5. */
		esc_attr( sprintf( __( 'Rated %d out of 5', 'rayetun-accessible-blocks' ), $ableblocks_rating ) ),
		$ableblocks_stars
	);
}

$ableblocks_quote_html = '<blockquote class="ableblocks-testimonial__quote">' . wp_kses_post( $ableblocks_quote ) . '</blockquote>';

// Person block (name + role or date), shared by the figcaption.
$ableblocks_person = '<span class="ableblocks-testimonial__person">' . $ableblocks_name_html
	. ( 'review' === $ableblocks_preset ? $ableblocks_date_html : $ableblocks_role_html )
	. '</span>';

$ableblocks_figcaption = '<figcaption class="ableblocks-testimonial__cite">' . $ableblocks_avatar_html . $ableblocks_person . '</figcaption>';

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'ableblocks-testimonial is-preset-' . $ableblocks_preset,
		'style' => $ableblocks_accent_style,
	)
);
?>
<figure
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
>
	<?php
	if ( 'review' === $ableblocks_preset ) {
		// Reviewer first (name/avatar/date), then the rating, then the review.
		echo $ableblocks_figcaption . $ableblocks_rating_html . $ableblocks_quote_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- each part escaped above.
	} else {
		// Rating (if any) above the quote, attribution after it.
		echo $ableblocks_rating_html . $ableblocks_quote_html . $ableblocks_figcaption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- each part escaped above.
	}
	?>
</figure>
