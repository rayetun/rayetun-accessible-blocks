<?php
/**
 * Pricing Table block front-end render.
 *
 * A11y contract (see docs/acr/pricing-table.md):
 * - The billing period is a real radio group (fieldset + legend + native
 *   radios), keyboard-operable, with the selected option announced (4.1.2).
 * - Switching billing swaps which price is shown via a data-billing attribute
 *   on the wrapper (server-rendered to the default, updated client-side) and
 *   announces the change via a live region without moving focus (4.1.3).
 * - The recommended plan is conveyed with a text badge, not color alone
 *   (handled in the pricing-plan render).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the pricing-plan children).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_label   = ! empty( $attributes['ariaLabel'] ) ? $attributes['ariaLabel'] : __( 'Pricing', 'rayetun-accessible-blocks' );
$ableblocks_monthly = ! empty( $attributes['monthlyLabel'] ) ? $attributes['monthlyLabel'] : __( 'Monthly', 'rayetun-accessible-blocks' );
$ableblocks_annual  = ! empty( $attributes['annualLabel'] ) ? $attributes['annualLabel'] : __( 'Annual', 'rayetun-accessible-blocks' );
$ableblocks_default = ( isset( $attributes['defaultBilling'] ) && 'annual' === $attributes['defaultBilling'] ) ? 'annual' : 'monthly';

$ableblocks_group = wp_unique_id( 'ableblocks-billing-' );

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-pricing-table' ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	role="group"
	aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
	data-billing="<?php echo esc_attr( $ableblocks_default ); ?>"
	data-wp-interactive="ableblocks/pricing-table"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'billing' => $ableblocks_default,
			'i18n'    => array(
				'monthly' => __( 'Showing monthly prices', 'rayetun-accessible-blocks' ),
				'annual'  => __( 'Showing annual prices', 'rayetun-accessible-blocks' ),
			),
		)
	);
	?>
>
	<div class="ableblocks-pricing-table__live" aria-live="polite" aria-atomic="true"></div>

	<fieldset class="ableblocks-pricing-table__billing">
		<legend class="ableblocks-pricing-table__legend">
			<?php esc_html_e( 'Billing period', 'rayetun-accessible-blocks' ); ?>
		</legend>
		<div class="ableblocks-pricing-table__toggle">
			<label class="ableblocks-pricing-table__option">
				<input
					type="radio"
					name="<?php echo esc_attr( $ableblocks_group ); ?>"
					value="monthly"
					<?php checked( 'monthly', $ableblocks_default ); ?>
					data-wp-on--change="actions.setBilling"
				/>
				<span><?php echo esc_html( $ableblocks_monthly ); ?></span>
			</label>
			<label class="ableblocks-pricing-table__option">
				<input
					type="radio"
					name="<?php echo esc_attr( $ableblocks_group ); ?>"
					value="annual"
					<?php checked( 'annual', $ableblocks_default ); ?>
					data-wp-on--change="actions.setBilling"
				/>
				<span><?php echo esc_html( $ableblocks_annual ); ?></span>
			</label>
		</div>
	</fieldset>

	<div class="ableblocks-pricing-table__plans">
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered pricing-plan children, sanitized by core on save. ?>
	</div>
</div>
