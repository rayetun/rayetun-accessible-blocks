<?php
/**
 * Motion extension — server side.
 *
 * Adds the motion hooks to a block's outer tag and enqueues the front-end
 * bundle **only when a page actually uses an effect**, keeping the
 * performance-first tenet honest: a site that never animates never downloads
 * the animation code.
 *
 * Values are clamped here as well as in the editor. The editor is a
 * convenience; this is the boundary, and a stored attribute is untrusted input.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Applies motion settings to rendered blocks.
 */
final class AbleBlocks_Motion {

	/**
	 * Block attribute holding the settings.
	 */
	const ATTRIBUTE = 'ableblocksMotion';

	/**
	 * Entrance animations we recognise.
	 */
	const ANIMATIONS = array( 'fade', 'fade-up', 'fade-down', 'fade-left', 'fade-right', 'fade-up-left', 'fade-up-right', 'fade-down-left', 'fade-down-right', 'zoom', 'zoom-out' );

	/**
	 * Singleton instance.
	 *
	 * @var AbleBlocks_Motion|null
	 */
	private static $instance = null;

	/**
	 * Whether the front-end bundle has been requested for this request.
	 *
	 * @var bool
	 */
	private $enqueued = false;

	/**
	 * Get the singleton instance.
	 *
	 * @return AbleBlocks_Motion
	 */
	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Wire hooks.
	 */
	/**
	 * Declare our attribute on every block type, server-side too.
	 *
	 * See AbleBlocks_Visibility::add_attribute() for the full reasoning: a
	 * JS-only attribute makes ServerSideRender's REST call fail validation, and
	 * the author gets "Error loading block" instead of their block. Keep this
	 * shape in step with editor/motion.js DEFAULTS.
	 *
	 * @param array $args Registered block type args.
	 * @return array Args, with our attribute declared.
	 */
	public function add_attribute( $args ) {
		if ( ! isset( $args['attributes'] ) || ! is_array( $args['attributes'] ) ) {
			$args['attributes'] = array();
		}

		$args['attributes'][ self::ATTRIBUTE ] = array(
			'type'    => 'object',
			'default' => array(
				'animation'    => '',
				'duration'     => 600,
				'delay'        => 0,
				'parallax'     => 0,
				'sticky'       => false,
				'stickyOffset' => 0,
			),
		);

		return $args;
	}

	private function __construct() {
		add_filter( 'register_block_type_args', array( $this, 'add_attribute' ), 10, 1 );
		add_action( 'init', array( $this, 'register_assets' ) );
		add_filter( 'render_block', array( $this, 'filter_block' ), 10, 2 );
	}

	/**
	 * Register (but don't enqueue) the front-end bundle.
	 *
	 * @return void
	 */
	public function register_assets() {
		$asset_path = ABLEBLOCKS_DIR . 'build/motion-view.asset.php';
		if ( ! file_exists( $asset_path ) ) {
			return;
		}
		$asset = require $asset_path;

		wp_register_script(
			'ableblocks-motion',
			ABLEBLOCKS_URL . 'build/motion-view.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_register_style(
			'ableblocks-motion',
			ABLEBLOCKS_URL . 'build/style-motion-view.css',
			array(),
			$asset['version']
		);
	}

	/**
	 * Attach motion hooks to a block's outer tag.
	 *
	 * @param string $content Rendered block HTML.
	 * @param array  $block   Parsed block.
	 * @return string Possibly-modified HTML.
	 */
	public function filter_block( $content, $block ) {
		if ( empty( $block['attrs'][ self::ATTRIBUTE ] ) || ! is_array( $block['attrs'][ self::ATTRIBUTE ] ) ) {
			return $content;
		}
		if ( is_admin() || '' === trim( (string) $content ) ) {
			return $content;
		}

		$motion = $this->sanitize( $block['attrs'][ self::ATTRIBUTE ] );

		$has_animation = '' !== $motion['animation'];
		$has_parallax  = 0 !== $motion['parallax'];
		if ( ! $has_animation && ! $has_parallax && ! $motion['sticky'] ) {
			return $content;
		}

		$processor = new WP_HTML_Tag_Processor( $content );
		if ( ! $processor->next_tag() ) {
			return $content;
		}

		$processor->add_class( 'ableblocks-motion' );

		if ( $has_animation ) {
			$processor->set_attribute( 'data-ableblocks-animation', $motion['animation'] );
			$processor->set_attribute( 'data-ableblocks-duration', (string) $motion['duration'] );
			$processor->set_attribute( 'data-ableblocks-delay', (string) $motion['delay'] );
		}

		if ( $has_parallax ) {
			$processor->set_attribute( 'data-ableblocks-parallax', (string) $motion['parallax'] );
		}

		if ( $motion['sticky'] ) {
			$processor->add_class( 'ableblocks-motion--sticky' );
			$processor->set_attribute( 'data-ableblocks-sticky', 'true' );
			$processor->set_attribute( 'data-ableblocks-sticky-offset', (string) $motion['sticky_offset'] );
		}

		$this->enqueue_once();

		return $processor->get_updated_html();
	}

	/**
	 * Clamp and normalise a stored motion attribute.
	 *
	 * Mirrors normalizeMotion() in editor/motion.js.
	 *
	 * @param array $raw Stored attribute.
	 * @return array Safe settings.
	 */
	private function sanitize( $raw ) {
		$clamp = static function ( $value, $min, $max, $fallback ) {
			if ( ! is_numeric( $value ) ) {
				return $fallback;
			}
			return max( $min, min( $max, (int) $value ) );
		};

		$animation = isset( $raw['animation'] ) ? (string) $raw['animation'] : '';

		return array(
			'animation'     => in_array( $animation, self::ANIMATIONS, true ) ? $animation : '',
			'duration'      => $clamp( $raw['duration'] ?? null, 100, 2000, 600 ),
			'delay'         => $clamp( $raw['delay'] ?? null, 0, 2000, 0 ),
			'parallax'      => $clamp( $raw['parallax'] ?? null, -50, 50, 0 ),
			'sticky'        => isset( $raw['sticky'] ) && true === $raw['sticky'],
			'sticky_offset' => $clamp( $raw['stickyOffset'] ?? null, 0, 400, 0 ),
		);
	}

	/**
	 * Enqueue the bundle the first time a page actually needs it.
	 *
	 * @return void
	 */
	private function enqueue_once() {
		if ( $this->enqueued ) {
			return;
		}
		$this->enqueued = true;

		wp_enqueue_script( 'ableblocks-motion' );
		wp_enqueue_style( 'ableblocks-motion' );
	}
}
