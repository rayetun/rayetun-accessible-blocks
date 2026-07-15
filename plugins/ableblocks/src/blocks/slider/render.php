<?php
/**
 * Slider block front-end render.
 *
 * A11y contract (see docs/acr/slider.md):
 * - APG Carousel: outer group with aria-roledescription="carousel" + label;
 *   each slide is a group with aria-roledescription="slide" + "N of M" label.
 * - Auto-advance (opt-in) always exposes a real pause/play button and pauses
 *   on hover and on focus (2.2.2); it never runs under prefers-reduced-motion.
 * - Prev/next and dots are real <button>s (keyboard-operable); slide changes
 *   are announced politely via a live region; focus is never stolen (2.5.7,
 *   4.1.2, 4.1.3).
 * - Initial slide visibility is server-rendered with the `hidden` attribute
 *   (no directive binding — the client toggles it imperatively, so SSR is
 *   correct and there is no flash of all slides).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (unused; slides rendered below).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_slides = isset( $block->inner_blocks ) ? $block->inner_blocks : array();
$ableblocks_count  = count( $ableblocks_slides );

if ( 0 === $ableblocks_count ) {
	return '';
}

$ableblocks_label     = ! empty( $attributes['ariaLabel'] ) ? $attributes['ariaLabel'] : __( 'Carousel', 'ableblocks' );
$ableblocks_autoplay  = ! empty( $attributes['autoplay'] );
$ableblocks_interval  = isset( $attributes['intervalMs'] ) ? absint( $attributes['intervalMs'] ) : 5000;
$ableblocks_arrows    = ! isset( $attributes['showArrows'] ) || $attributes['showArrows'];
$ableblocks_dots      = ! isset( $attributes['showDots'] ) || $attributes['showDots'];
$ableblocks_loop      = ! isset( $attributes['loop'] ) || $attributes['loop'];
$ableblocks_multi     = $ableblocks_count > 1;

$ableblocks_control_style = ( isset( $attributes['controlStyle'] ) && 'dark' === $attributes['controlStyle'] )
	? 'is-controls-dark'
	: 'is-controls-light';

/**
 * Only allow well-formed CSS color values through to the inline style, so a
 * stored attribute can never inject arbitrary CSS. Accepts #hex (3/4/6/8) and
 * rgb()/rgba(); anything else becomes '' (falls back to the preset class).
 *
 * @param string $value Candidate color.
 * @return string Safe color, or ''.
 */
$ableblocks_safe_color = static function ( $value ) {
	$value = is_string( $value ) ? trim( $value ) : '';
	if ( '' === $value ) {
		return '';
	}
	if ( preg_match( '/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $value ) ) {
		return $value;
	}
	if ( preg_match( '/^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(,\s*[\d.]+\s*)?\)$/', $value ) ) {
		return $value;
	}
	return '';
};

$ableblocks_ctrl_bg = $ableblocks_safe_color( isset( $attributes['controlBackground'] ) ? $attributes['controlBackground'] : '' );
$ableblocks_ctrl_fg = $ableblocks_safe_color( isset( $attributes['controlColor'] ) ? $attributes['controlColor'] : '' );

$ableblocks_style_parts = array();
if ( '' !== $ableblocks_ctrl_bg ) {
	$ableblocks_style_parts[] = '--ableblocks-slider-control-bg:' . $ableblocks_ctrl_bg;
}
if ( '' !== $ableblocks_ctrl_fg ) {
	$ableblocks_style_parts[] = '--ableblocks-slider-control-fg:' . $ableblocks_ctrl_fg;
}

// Pre-translated live-region announcements, one per slide ("Slide 2 of 3").
// Built server-side so the phrasing is translatable; the view module just
// indexes into this by the current slide (WCAG 4.1.3).
$ableblocks_announce = array();
for ( $ableblocks_n = 0; $ableblocks_n < $ableblocks_count; $ableblocks_n++ ) {
	$ableblocks_announce[] = sprintf(
		/* translators: 1: current slide number, 2: total number of slides. */
		__( 'Slide %1$d of %2$d', 'ableblocks' ),
		$ableblocks_n + 1,
		$ableblocks_count
	);
}

$ableblocks_wrapper_args = array(
	'class' => 'ableblocks-slider ' . $ableblocks_control_style,
);
if ( ! empty( $ableblocks_style_parts ) ) {
	$ableblocks_wrapper_args['style'] = implode( ';', $ableblocks_style_parts ) . ';';
}

$ableblocks_wrapper = get_block_wrapper_attributes( $ableblocks_wrapper_args );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	role="group"
	aria-roledescription="<?php esc_attr_e( 'carousel', 'ableblocks' ); ?>"
	aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
	data-wp-interactive="ableblocks/slider"
	data-wp-init="callbacks.init"
	data-wp-on--keydown="actions.onKeydown"
	data-wp-on--mouseenter="actions.pause"
	data-wp-on--mouseleave="actions.resume"
	data-wp-on--focusin="actions.pause"
	data-wp-on--focusout="actions.resume"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'current'        => 0,
			'count'          => $ableblocks_count,
			'playing'        => (bool) $ableblocks_autoplay,
			'intervalMs'     => $ableblocks_interval,
			'loop'           => (bool) $ableblocks_loop,
			'hovered'        => false,
			'focused'        => false,
			'announceLabels' => $ableblocks_announce,
		)
	);
	?>
>
	<div class="ableblocks-slider__live screen-reader-text" aria-live="polite" aria-atomic="true"></div>

	<div class="ableblocks-slider__viewport">
		<div class="ableblocks-slider__track">
			<?php foreach ( $ableblocks_slides as $ableblocks_i => $ableblocks_slide ) : ?>
				<div
					class="ableblocks-slider__slide"
					role="group"
					aria-roledescription="<?php esc_attr_e( 'slide', 'ableblocks' ); ?>"
					<?php /* translators: 1: slide number, 2: total slides. */ ?>
					aria-label="<?php echo esc_attr( sprintf( __( '%1$d of %2$d', 'ableblocks' ), $ableblocks_i + 1, $ableblocks_count ) ); ?>"
					<?php echo 0 === $ableblocks_i ? '' : 'hidden'; ?>
				>
					<?php echo $ableblocks_slide->render(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner block markup, sanitized by core on save. ?>
				</div>
			<?php endforeach; ?>
		</div>
	</div>

	<?php if ( $ableblocks_arrows && $ableblocks_multi ) : ?>
		<div class="ableblocks-slider__arrows">
			<button
				type="button"
				class="ableblocks-slider__arrow ableblocks-slider__prev"
				aria-label="<?php esc_attr_e( 'Previous slide', 'ableblocks' ); ?>"
				data-wp-on--click="actions.prev"
			>
				<span class="ableblocks-slider__arrow-icon" aria-hidden="true"></span>
			</button>
			<button
				type="button"
				class="ableblocks-slider__arrow ableblocks-slider__next"
				aria-label="<?php esc_attr_e( 'Next slide', 'ableblocks' ); ?>"
				data-wp-on--click="actions.next"
			>
				<span class="ableblocks-slider__arrow-icon" aria-hidden="true"></span>
			</button>
		</div>
	<?php endif; ?>

	<?php if ( $ableblocks_autoplay ) : ?>
		<button
			type="button"
			class="ableblocks-slider__toggle"
			data-playing="true"
			aria-label="<?php esc_attr_e( 'Pause automatic slide rotation', 'ableblocks' ); ?>"
			data-wp-on--click="actions.togglePlay"
		>
			<span class="ableblocks-slider__toggle-icon" aria-hidden="true"></span>
		</button>
	<?php endif; ?>

	<?php if ( $ableblocks_dots && $ableblocks_multi ) : ?>
		<div class="ableblocks-slider__dots" role="group" aria-label="<?php esc_attr_e( 'Choose slide to display', 'ableblocks' ); ?>">
			<?php foreach ( $ableblocks_slides as $ableblocks_i => $ableblocks_slide ) : ?>
				<button
					type="button"
					class="ableblocks-slider__dot"
					data-index="<?php echo esc_attr( (string) $ableblocks_i ); ?>"
					<?php /* translators: %d: slide number. */ ?>
					aria-label="<?php echo esc_attr( sprintf( __( 'Go to slide %d', 'ableblocks' ), $ableblocks_i + 1 ) ); ?>"
					<?php echo 0 === $ableblocks_i ? 'aria-current="true"' : ''; ?>
					data-wp-on--click="actions.goTo"
				></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
</div>
