<?php
/**
 * Before / After comparison — front-end render.
 *
 * A11y contract (see docs/acr/before-after.md):
 * - The comparison is driven by a real `<input type="range">`, so it is fully
 *   keyboard-operable (arrows/Home/End) and announced by screen readers as a
 *   slider — the whole reason this block exists, versus the drag-only widgets
 *   everywhere else. `aria-valuetext` states the position in words.
 * - Both images carry their own alt text, so a screen-reader user gets the
 *   before and the after described — they don't perceive the visual wipe, they
 *   read the two descriptions.
 * - The "Before"/"After" badges are decorative (`aria-hidden`): they orient a
 *   sighted user; the alt text is what carries meaning.
 * - The wipe is a static clip driven by the slider value, so there is no motion
 *   to suppress, and nothing animates against `prefers-reduced-motion`.
 *
 * Needs both images: with only one there is nothing to compare, so it renders
 * nothing (the editor's checker flags this for the author).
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

$ableblocks_before_url = isset( $attributes['beforeUrl'] ) ? trim( $attributes['beforeUrl'] ) : '';
$ableblocks_after_url  = isset( $attributes['afterUrl'] ) ? trim( $attributes['afterUrl'] ) : '';

// Nothing to compare without both images.
if ( '' === $ableblocks_before_url || '' === $ableblocks_after_url ) {
	return;
}

$ableblocks_before_alt = isset( $attributes['beforeAlt'] ) ? $attributes['beforeAlt'] : '';
$ableblocks_after_alt  = isset( $attributes['afterAlt'] ) ? $attributes['afterAlt'] : '';

$ableblocks_orientation_in = isset( $attributes['orientation'] ) ? $attributes['orientation'] : 'horizontal';
$ableblocks_orientation    = in_array( $ableblocks_orientation_in, array( 'horizontal', 'vertical' ), true )
	? $ableblocks_orientation_in
	: 'horizontal';

$ableblocks_pos = isset( $attributes['startPosition'] ) ? (int) $attributes['startPosition'] : 50;
$ableblocks_pos = max( 0, min( 100, $ableblocks_pos ) );

$ableblocks_show_labels   = ! isset( $attributes['showLabels'] ) || $attributes['showLabels'];
$ableblocks_before_label  = ! empty( $attributes['beforeLabel'] ) ? $attributes['beforeLabel'] : __( 'Before', 'rayetun-accessible-blocks' );
$ableblocks_after_label   = ! empty( $attributes['afterLabel'] ) ? $attributes['afterLabel'] : __( 'After', 'rayetun-accessible-blocks' );

$ableblocks_slider_label = ! empty( $attributes['sliderLabel'] )
	? $attributes['sliderLabel']
	: __( 'Before and after comparison', 'rayetun-accessible-blocks' );

// Worded value for assistive tech. %s is filled by the view module as the
// slider moves; here it seeds the server-rendered value so there is no gap
// before hydration.
/* translators: %s: percentage (0–100) of the before image currently shown. */
$ableblocks_vt_template = __( 'Showing %s% of the before image.', 'rayetun-accessible-blocks' );
$ableblocks_vt_initial  = str_replace( '%s', (string) $ableblocks_pos, $ableblocks_vt_template );

$ableblocks_wrapper = get_block_wrapper_attributes(
	array( 'class' => 'ableblocks-before-after' )
);
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/before-after"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'position'          => $ableblocks_pos,
			'valueTextTemplate' => $ableblocks_vt_template,
		)
	);
	?>
>
	<div
		class="ableblocks-before-after__frame is-<?php echo esc_attr( $ableblocks_orientation ); ?>"
		style="--ab-ba-pos:<?php echo esc_attr( (string) $ableblocks_pos ); ?>"
		data-wp-bind--style="state.frameStyle"
	>
		<?php /* Before is the clipped overlay and comes first, so a screen reader reads before then after. */ ?>
		<div class="ableblocks-before-after__layer ableblocks-before-after__layer--before">
			<img
				class="ableblocks-before-after__img"
				src="<?php echo esc_url( $ableblocks_before_url ); ?>"
				alt="<?php echo esc_attr( $ableblocks_before_alt ); ?>"
				draggable="false"
			/>
		</div>

		<img
			class="ableblocks-before-after__img ableblocks-before-after__base"
			src="<?php echo esc_url( $ableblocks_after_url ); ?>"
			alt="<?php echo esc_attr( $ableblocks_after_alt ); ?>"
			draggable="false"
		/>

		<div class="ableblocks-before-after__divider" aria-hidden="true">
			<span class="ableblocks-before-after__handle"></span>
		</div>

		<input
			type="range"
			class="ableblocks-before-after__range"
			min="0"
			max="100"
			step="1"
			value="<?php echo esc_attr( (string) $ableblocks_pos ); ?>"
			aria-label="<?php echo esc_attr( $ableblocks_slider_label ); ?>"
			aria-valuetext="<?php echo esc_attr( $ableblocks_vt_initial ); ?>"
			data-wp-on--input="actions.onInput"
			data-wp-bind--value="context.position"
			data-wp-bind--aria-valuetext="state.valueText"
		/>

		<?php if ( $ableblocks_show_labels ) : ?>
			<span class="ableblocks-before-after__label ableblocks-before-after__label--before" aria-hidden="true"><?php echo esc_html( $ableblocks_before_label ); ?></span>
			<span class="ableblocks-before-after__label ableblocks-before-after__label--after" aria-hidden="true"><?php echo esc_html( $ableblocks_after_label ); ?></span>
		<?php endif; ?>
	</div>
</div>
