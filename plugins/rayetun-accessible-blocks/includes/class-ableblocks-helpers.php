<?php
/**
 * Site helpers — small, opt-in front-end remediations.
 *
 * The inclusion test for every helper here is strict: does it *fix* the real
 * problem, or merely *hide* it? Only fixes ship. That rules out the overlay-
 * widget approach (font-resize/contrast-toggle floating buttons) on principle —
 * those mask rather than fix, and are the thing this plugin exists to oppose.
 *
 * Three helpers, all off by default (a plugin shouldn't silently change the
 * front end on activation):
 *
 * - **Skip to content** (WCAG 2.4.1). Classic themes only — block themes already
 *   get a skip link from core (`wp--skip-link--target`), and adding a second
 *   would duplicate core, which tenet 3 forbids.
 * - **Visible focus outline** (WCAG 2.4.7). Many themes strip `:focus` styling;
 *   this puts a strong, offset outline back, so keyboard users can see where
 *   they are.
 * - **Underline links in content** (WCAG 1.4.1). Links distinguished by colour
 *   alone fail for colour-blind readers; this underlines them inside content.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the helper settings and their front-end output.
 */
class AbleBlocks_Helpers {

	const OPTION = 'ableblocks_helpers';

	/**
	 * Default settings — everything off. Opt-in, never a surprise on activation.
	 *
	 * @return array Defaults.
	 */
	public static function defaults() {
		return array(
			'skip_link'       => false,
			'focus_outline'   => false,
			'underline_links' => false,
		);
	}

	/**
	 * Current settings, merged over the defaults and cast to booleans.
	 *
	 * @return array Settings.
	 */
	public static function get() {
		$saved = get_option( self::OPTION, array() );
		$saved = is_array( $saved ) ? $saved : array();
		$out   = array();
		foreach ( self::defaults() as $key => $default ) {
			$out[ $key ] = isset( $saved[ $key ] ) ? (bool) $saved[ $key ] : $default;
		}
		return $out;
	}

	/**
	 * Sanitise a settings array to just our known boolean keys.
	 *
	 * @param array $input Raw input.
	 * @return array Clean settings.
	 */
	public static function sanitize( $input ) {
		$input = is_array( $input ) ? $input : array();
		$out   = array();
		foreach ( self::defaults() as $key => $default ) {
			$out[ $key ] = ! empty( $input[ $key ] );
		}
		return $out;
	}

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'wp_body_open', array( __CLASS__, 'skip_link' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'front_styles' ) );
		add_action( 'wp_footer', array( __CLASS__, 'skip_link_script' ) );
	}

	/**
	 * The skip-to-content link, at the very top of the body.
	 *
	 * Classic themes only: block themes get one from core. The target is resolved
	 * by the footer script, which finds the main content and gives it a focusable
	 * id — so the link works across classic themes that don't share one markup
	 * convention. With no JavaScript it still points at `#main`, the most common
	 * classic-theme content id, as a best effort.
	 */
	public static function skip_link() {
		$settings = self::get();
		if ( empty( $settings['skip_link'] ) || wp_is_block_theme() ) {
			return;
		}

		printf(
			'<a class="ableblocks-skip-link" href="#main">%s</a>',
			esc_html__( 'Skip to content', 'rayetun-accessible-blocks' )
		);
	}

	/**
	 * Inline styles for the enabled helpers.
	 *
	 * A handful of rules, emitted only when a helper is on, attached to an
	 * inline-only style handle via wp_add_inline_style() — no separate asset
	 * request, but routed through the enqueue pipeline rather than echoed.
	 */
	public static function front_styles() {
		$settings = self::get();
		$css      = '';

		if ( ! empty( $settings['skip_link'] ) && ! wp_is_block_theme() ) {
			// Off-screen until focused, then pinned to the top-left.
			$css .= '.ableblocks-skip-link{position:absolute;left:-9999px;top:0;z-index:100000;';
			$css .= 'padding:12px 20px;background:#fff;color:#111;font-size:15px;font-weight:600;';
			$css .= 'text-decoration:underline;border-radius:0 0 4px 0;}';
			$css .= '.ableblocks-skip-link:focus{left:0;outline:3px solid #0b57d0;outline-offset:2px;}';
		}

		if ( ! empty( $settings['focus_outline'] ) ) {
			/*
			 * A strong, offset outline that themes can't quietly remove — the
			 * whole point is to override a theme that stripped :focus, so
			 * !important is earned here. :focus-visible so it shows for keyboard
			 * users without ringing every mouse click.
			 */
			$css .= ':focus-visible{outline:3px solid #0b57d0 !important;outline-offset:2px !important;}';
		}

		if ( ! empty( $settings['underline_links'] ) ) {
			/*
			 * Underline links inside content, so they're not signalled by colour
			 * alone. Scoped to the content wrappers (block and classic) and
			 * excluding buttons, which aren't "links" in this sense.
			 */
			$css .= ':where(.wp-block-post-content,.entry-content,.entry-summary) ';
			$css .= 'a:where(:not(.wp-element-button):not(.wp-block-button__link))';
			$css .= '{text-decoration:underline;}';
		}

		if ( '' === $css ) {
			return;
		}

		// Inline-only handle (src false) so the CSS goes through the enqueue
		// pipeline via wp_add_inline_style() instead of a raw <style> echo.
		wp_register_style( 'ableblocks-helpers', false, array(), ABLEBLOCKS_VERSION );
		wp_enqueue_style( 'ableblocks-helpers' );
		wp_add_inline_style( 'ableblocks-helpers', $css );
	}

	/**
	 * Footer script: dedupe against the theme's own skip link, then wire ours.
	 *
	 * The `wp_is_block_theme()` gate keeps ours off block themes (core adds one
	 * there), but that's not enough — plenty of *classic* themes ship their own
	 * skip link too (Twenty Twenty-One does). Adding a second would duplicate it,
	 * the very thing tenet 3 forbids. So before doing anything, this looks for an
	 * existing skip link and, if it finds one, removes ours. Only when the theme
	 * genuinely has none does ours stay — and then it's pointed at the main
	 * content and made to move *focus*, not just scroll, which a bare `#anchor`
	 * jump doesn't guarantee.
	 */
	public static function skip_link_script() {
		$settings = self::get();
		if ( empty( $settings['skip_link'] ) || wp_is_block_theme() ) {
			return;
		}
		?>
<script id="ableblocks-skip-link-js">
( function () {
	var link = document.querySelector( '.ableblocks-skip-link' );
	if ( ! link ) { return; }

	// If the theme already provides a skip link, defer to it and remove ours —
	// two skip links is its own accessibility problem.
	var existing = Array.prototype.slice
		.call( document.querySelectorAll( 'a[href^="#"]' ) )
		.filter( function ( a ) {
			return (
				a !== link &&
				( /skip/i.test( a.className ) ||
					/\bskip\b/i.test( a.textContent || '' ) )
			);
		} );
	if ( existing.length ) {
		link.parentNode.removeChild( link );
		return;
	}

	// Query in PRIORITY order, not a comma-list — a comma-list returns the
	// first match in DOCUMENT order, which picks a wrapping <div id="content">
	// over the <main> nested inside it. We want the most precise landmark.
	var main = null;
	var candidates = [ 'main', '[role="main"]', '#main', '#content', '#primary', '.site-main' ];
	for ( var i = 0; i < candidates.length && ! main; i++ ) {
		main = document.querySelector( candidates[ i ] );
	}
	if ( main ) {
		if ( ! main.id ) { main.id = 'ableblocks-main'; }
		if ( ! main.hasAttribute( 'tabindex' ) ) { main.setAttribute( 'tabindex', '-1' ); }
		link.setAttribute( 'href', '#' + main.id );
		link.addEventListener( 'click', function () {
			window.requestAnimationFrame( function () { main.focus(); } );
		} );
	}
}() );
</script>
		<?php
	}
}
