<?php
/**
 * Modal block front-end render.
 *
 * A11y contract (see docs/acr/modal.md):
 * - Native <dialog> + showModal() provides modality, Escape-to-close,
 *   background inert, and focus restoration to the trigger (2.1.2, 2.4.3).
 * - Trigger is a real <button> with aria-haspopup="dialog" (4.1.2).
 * - Dialog is labelled via aria-label (falls back to trigger text) (4.1.2).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_trigger_text = ! empty( $attributes['triggerText'] )
	? $attributes['triggerText']
	: __( 'Open dialog', 'rayetun-accessible-blocks' );

$ableblocks_dialog_title = ! empty( $attributes['dialogTitle'] )
	? $attributes['dialogTitle']
	: wp_strip_all_tags( $ableblocks_trigger_text );

$ableblocks_show_close  = ! isset( $attributes['showCloseButton'] ) || $attributes['showCloseButton'];
$ableblocks_on_backdrop = ! isset( $attributes['closeOnBackdrop'] ) || $attributes['closeOnBackdrop'];

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-modal' ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/modal"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'isOpen'          => false,
			'closeOnBackdrop' => (bool) $ableblocks_on_backdrop,
		)
	);
	?>
>
	<button
		type="button"
		class="ableblocks-modal__trigger wp-element-button"
		aria-haspopup="dialog"
		data-wp-on--click="actions.open"
	>
		<?php echo wp_kses_post( $ableblocks_trigger_text ); ?>
	</button>

	<dialog
		class="ableblocks-modal__dialog"
		aria-label="<?php echo esc_attr( $ableblocks_dialog_title ); ?>"
		data-wp-on--click="actions.onDialogClick"
		data-wp-on--close="actions.onNativeClose"
	>
		<div class="ableblocks-modal__frame">
			<?php if ( $ableblocks_show_close ) : ?>
				<button
					type="button"
					class="ableblocks-modal__close"
					aria-label="<?php esc_attr_e( 'Close dialog', 'rayetun-accessible-blocks' ); ?>"
					data-wp-on--click="actions.close"
				>
					<span aria-hidden="true">&#10005;</span>
				</button>
			<?php endif; ?>
			<div class="ableblocks-modal__content">
				<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner blocks markup, sanitized by core on save. ?>
			</div>
		</div>
	</dialog>
</div>
