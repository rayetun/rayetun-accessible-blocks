<?php
/**
 * Pricing Plan block front-end render.
 *
 * A11y contract (see docs/acr/pricing-table.md):
 * - Recommended plans carry a visible text badge, so the recommendation is
 *   never conveyed by color alone (1.4.1).
 * - Both prices are rendered; the parent table's data-billing attribute shows
 *   exactly one via CSS, so assistive tech only encounters the active price.
 * - The plan name is a heading; the CTA is a real link with an accessible name.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered features (inner blocks).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_name          = isset( $attributes['name'] ) ? $attributes['name'] : '';
$ableblocks_price_monthly = isset( $attributes['priceMonthly'] ) ? $attributes['priceMonthly'] : '';
$ableblocks_price_annual  = isset( $attributes['priceAnnual'] ) ? $attributes['priceAnnual'] : '';
$ableblocks_cta_label     = isset( $attributes['ctaLabel'] ) ? $attributes['ctaLabel'] : '';
$ableblocks_cta_url       = isset( $attributes['ctaUrl'] ) ? $attributes['ctaUrl'] : '';
$ableblocks_cta_new_tab   = ! empty( $attributes['ctaNewTab'] );
$ableblocks_featured      = ! empty( $attributes['featured'] );
$ableblocks_badge         = isset( $attributes['badgeText'] ) ? $attributes['badgeText'] : '';

$ableblocks_class = 'ableblocks-pricing-plan' . ( $ableblocks_featured ? ' is-featured' : '' );

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => $ableblocks_class ) );
$ableblocks_target  = $ableblocks_cta_new_tab ? ' target="_blank" rel="noreferrer noopener"' : '';
?>
<div <?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>>
	<?php if ( $ableblocks_featured && '' !== trim( (string) $ableblocks_badge ) ) : ?>
		<p class="ableblocks-pricing-plan__badge"><?php echo esc_html( $ableblocks_badge ); ?></p>
	<?php endif; ?>

	<?php if ( '' !== trim( wp_strip_all_tags( $ableblocks_name ) ) ) : ?>
		<h3 class="ableblocks-pricing-plan__name"><?php echo esc_html( $ableblocks_name ); ?></h3>
	<?php endif; ?>

	<p class="ableblocks-pricing-plan__price">
		<span class="ableblocks-pricing-plan__price--monthly"><?php echo esc_html( $ableblocks_price_monthly ); ?></span>
		<span class="ableblocks-pricing-plan__price--annual"><?php echo esc_html( $ableblocks_price_annual ); ?></span>
	</p>

	<div class="ableblocks-pricing-plan__features">
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Features inner blocks, sanitized by core on save. ?>
	</div>

	<?php if ( '' !== trim( (string) $ableblocks_cta_label ) && '' !== trim( (string) $ableblocks_cta_url ) ) : ?>
		<a
			class="ableblocks-pricing-plan__cta wp-element-button"
			href="<?php echo esc_url( $ableblocks_cta_url ); ?>"
			<?php echo $ableblocks_target; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static attribute string. ?>
		><?php echo esc_html( $ableblocks_cta_label ); ?></a>
	<?php endif; ?>
</div>
