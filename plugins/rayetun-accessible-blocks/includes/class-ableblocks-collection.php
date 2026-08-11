<?php
/**
 * Shared grid/carousel render for the "collection" container blocks (Products,
 * Testimonials). Both blocks' render.php are thin callers of this, so the
 * markup — grid, carousel, arrows, dots, and the autoplay pause button — is
 * assembled in exactly one place.
 *
 * The accessibility contract lives in docs/acr/product-carousel.md and
 * docs/acr/testimonials.md. The one thing worth restating: autoplay always
 * ships a pause button (WCAG 2.2.2), and the view module also pauses on hover,
 * on focus, when the tab is hidden, and entirely under prefers-reduced-motion.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds the grid/carousel HTML for a collection container.
 */
class AbleBlocks_Collection {

	/**
	 * Clamp an integer attribute.
	 *
	 * @param mixed $value   Raw value.
	 * @param int   $default Default.
	 * @param int   $min     Minimum.
	 * @param int   $max     Maximum.
	 * @return int
	 */
	private static function clamp( $value, $default, $min, $max ) {
		$value = null === $value ? $default : (int) $value;
		return max( $min, min( $max, $value ) );
	}

	/**
	 * Render a collection block.
	 *
	 * @param array  $attributes Block attributes.
	 * @param string $content    Inner blocks markup (the item blocks).
	 * @param string $namespace  The block's Interactivity namespace.
	 * @param array  $labels     Block-specific strings: default, prev, next,
	 *                           item_class.
	 * @return string HTML (empty string when there is nothing to show).
	 */
	public static function render( $attributes, $content, $namespace, $labels ) {
		if ( '' === trim( $content ) ) {
			return '';
		}

		$layout = ( isset( $attributes['layout'] ) && 'carousel' === $attributes['layout'] ) ? 'carousel' : 'grid';

		$per_d = self::clamp( $attributes['perViewDesktop'] ?? null, 3, 1, 6 );
		$per_t = self::clamp( $attributes['perViewTablet'] ?? null, 2, 1, 6 );
		$per_m = self::clamp( $attributes['perViewMobile'] ?? null, 1, 1, 6 );
		$gap   = self::clamp( $attributes['gap'] ?? null, 24, 0, 64 );

		$style   = sprintf( '--ab-col-per-d:%1$d;--ab-col-per-t:%2$d;--ab-col-per-m:%3$d;--ab-col-gap:%4$dpx;', $per_d, $per_t, $per_m, $gap );
		$classes = 'ableblocks-collection ' . $labels['item_class'] . ' is-layout-' . $layout;

		/* ---- Grid: static ------------------------------------------------- */
		if ( 'grid' === $layout ) {
			$wrapper = get_block_wrapper_attributes(
				array(
					'class' => $classes,
					'style' => $style,
				)
			);
			return '<div ' . $wrapper . '><div class="ableblocks-collection__viewport">' . $content . '</div></div>';
		}

		/* ---- Carousel: interactive --------------------------------------- */
		$label       = ! empty( $attributes['label'] ) ? $attributes['label'] : $labels['default'];
		$nav_pos     = ( isset( $attributes['navPosition'] ) && 'sides' === $attributes['navPosition'] ) ? 'sides' : 'bottom';
		$nav_in      = isset( $attributes['navSize'] ) ? $attributes['navSize'] : 'small';
		$nav_size    = in_array( $nav_in, array( 'small', 'medium', 'large' ), true ) ? $nav_in : 'small';
		$show_arrows = ! isset( $attributes['showArrows'] ) || $attributes['showArrows'];
		$show_dots   = ! isset( $attributes['showDots'] ) || $attributes['showDots'];
		$scrollbar   = ! empty( $attributes['showScrollbar'] );
		$autoplay    = ! empty( $attributes['autoplay'] );
		$autoplay_ms = self::clamp( $attributes['autoplaySeconds'] ?? null, 5, 2, 15 ) * 1000;

		$classes .= ' is-nav-' . $nav_pos . ' is-navsize-' . $nav_size;
		if ( ! $scrollbar ) {
			$classes .= ' is-no-scrollbar';
		}

		$wrapper = get_block_wrapper_attributes(
			array(
				'class' => $classes,
				'style' => $style,
			)
		);

		$viewport = '<div class="ableblocks-collection__viewport" role="group" aria-label="' . esc_attr( $label ) . '" tabindex="0" data-wp-on--scroll="callbacks.onScroll">' . $content . '</div>';

		$prev = $show_arrows
			? '<button type="button" class="ableblocks-collection__nav ableblocks-collection__nav--prev" aria-label="' . esc_attr( $labels['prev'] ) . '" data-wp-on--click="actions.prev" data-wp-bind--disabled="context.atStart"><span aria-hidden="true">&#8249;</span></button>'
			: '';
		$next = $show_arrows
			? '<button type="button" class="ableblocks-collection__nav ableblocks-collection__nav--next" aria-label="' . esc_attr( $labels['next'] ) . '" data-wp-on--click="actions.next" data-wp-bind--disabled="context.atEnd"><span aria-hidden="true">&#8250;</span></button>'
			: '';

		// Autoplay always ships a pause/play button (WCAG 2.2.2). Its label flips
		// between the two strings via a state getter; the two icons toggle by the
		// paused flag.
		$pause = '';
		if ( $autoplay ) {
			$pause_icon = '<span class="ableblocks-collection__pp-icon" aria-hidden="true" data-wp-bind--hidden="context.paused"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" focusable="false"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg></span>';
			$play_icon  = '<span class="ableblocks-collection__pp-icon" aria-hidden="true" data-wp-bind--hidden="state.playing"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" focusable="false"><path d="M8 5v14l11-7z"/></svg></span>';
			$pause      = '<button type="button" class="ableblocks-collection__nav ableblocks-collection__playpause" data-wp-on--click="actions.toggleAutoplay" data-wp-bind--aria-label="state.autoplayLabel">' . $pause_icon . $play_icon . '</button>';
		}

		/* translators: 1: page number, 2: total number of pages. */
		$dot_label = esc_attr__( 'Go to page %1$s of %2$s', 'rayetun-accessible-blocks' );
		$dots      = $show_dots
			? '<div class="ableblocks-collection__dots" role="group" aria-label="' . esc_attr__( 'Choose slide', 'rayetun-accessible-blocks' ) . '" data-dot-label="' . $dot_label . '"></div>'
			: '';

		if ( 'sides' === $nav_pos ) {
			$body           = '<div class="ableblocks-collection__stage">' . $prev . $viewport . $next . '</div>';
			$controls_inner = $pause . $dots;
		} else {
			$body           = $viewport;
			$controls_inner = $pause . $prev . $dots . $next;
		}
		$controls = '' !== $controls_inner
			? '<div class="ableblocks-collection__controls" data-wp-bind--hidden="state.controlsHidden">' . $controls_inner . '</div>'
			: '';

		$context = wp_interactivity_data_wp_context(
			array(
				'atStart'    => true,
				'atEnd'      => false,
				'hasOverflow' => false,
				'autoplay'   => (bool) $autoplay,
				'autoplayMs' => (int) $autoplay_ms,
				'paused'     => false,
				'labelPause' => __( 'Pause', 'rayetun-accessible-blocks' ),
				'labelPlay'  => __( 'Play', 'rayetun-accessible-blocks' ),
			)
		);

		return '<div ' . $wrapper . ' data-wp-interactive="' . esc_attr( $namespace ) . '" data-wp-init="callbacks.init" ' . $context . '>' . $body . $controls . '</div>';
	}
}
