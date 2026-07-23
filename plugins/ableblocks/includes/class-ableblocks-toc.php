<?php
/**
 * Table of Contents — heading discovery and id assignment.
 *
 * A table of contents is only as good as the anchors it links to, and most
 * content headings have no id. So when a page carries a ToC block, this walks
 * the post's heading blocks once, assigns a stable slug id to every heading that
 * lacks one, and hands the same ordered list to both:
 *
 *   - the `render_block_core/heading` filter, which injects the id into the
 *     heading as it renders (so the anchor actually exists on the page); and
 *   - the ToC block's render.php, which links to those ids.
 *
 * Both read one shared, ordered list built here, so the links and the anchors
 * can never drift apart — the id for the Nth heading is decided in exactly one
 * place. An author-set anchor is always respected and never overwritten.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds the heading map and injects heading ids for the Table of Contents.
 */
class AbleBlocks_TOC {

	const BLOCK = 'ableblocks/table-of-contents';

	/**
	 * The current post's headings, in document order. Each:
	 * { level:int, text:string, id:string, anchor:bool, empty:bool }.
	 *
	 * @var array|null
	 */
	private static $items = null;

	/**
	 * Position in the heading list reached by the id-injection filter.
	 *
	 * The filter walks self::$items in order, matching each *content* heading it
	 * renders by level + text. Headings that aren't ours — a template part, or
	 * another plugin that renders headings while building schema — simply don't
	 * match the next expected item and are skipped, so they can't knock the
	 * alignment off (a plain "Nth heading on the page" counter would).
	 *
	 * @var int
	 */
	private static $pointer = 0;

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'wp', array( __CLASS__, 'maybe_prepare' ) );
	}

	/**
	 * On a singular view whose post contains a ToC block, build the heading map
	 * and turn on id injection. Costs nothing on pages without the block.
	 */
	public static function maybe_prepare() {
		if ( ! is_singular() ) {
			return;
		}
		$post = get_post();
		if ( ! $post || ! has_block( self::BLOCK, $post ) ) {
			return;
		}

		self::$items   = self::build_items( $post->post_content );
		self::$pointer = 0;

		add_filter( 'render_block_core/heading', array( __CLASS__, 'inject_id' ), 10, 2 );
	}

	/**
	 * The heading list for the current post, building it on demand if the page
	 * context didn't (e.g. the block previewed outside a normal singular view).
	 *
	 * @return array The ordered heading items.
	 */
	public static function items() {
		if ( null === self::$items ) {
			$post        = get_post();
			self::$items = $post ? self::build_items( $post->post_content ) : array();
		}
		return self::$items;
	}

	/**
	 * Walk parsed blocks (including nested) and collect every core/heading in
	 * document order, assigning a unique id to each that has no anchor.
	 *
	 * Every heading is included — even empty ones — so the render-order counter
	 * in inject_id() lines up one-to-one. The render step filters out the empty
	 * and out-of-range ones for display.
	 *
	 * @param string $content Raw post content.
	 * @return array Ordered heading items.
	 */
	private static function build_items( $content ) {
		$items = array();
		$used  = array();

		$walk = static function ( $blocks ) use ( &$walk, &$items, &$used ) {
			foreach ( $blocks as $block ) {
				if ( 'core/heading' === $block['blockName'] ) {
					$attrs = isset( $block['attrs'] ) ? $block['attrs'] : array();
					$level = isset( $attrs['level'] ) ? (int) $attrs['level'] : 2;
					$text  = trim(
						html_entity_decode(
							wp_strip_all_tags( $block['innerHTML'] ),
							ENT_QUOTES,
							get_bloginfo( 'charset' )
						)
					);

					$anchor = ! empty( $attrs['anchor'] );
					if ( $anchor ) {
						$id      = $attrs['anchor'];
						$used[]  = $id;
					} else {
						$id = self::unique_slug( $text, $used );
					}

					$items[] = array(
						'level'  => $level,
						'text'   => $text,
						'id'     => $id,
						'anchor' => $anchor,
						'empty'  => '' === $text,
					);
				}
				if ( ! empty( $block['innerBlocks'] ) ) {
					$walk( $block['innerBlocks'] );
				}
			}
		};

		$walk( parse_blocks( $content ) );
		return $items;
	}

	/**
	 * A slug unique within the page, so duplicate headings get distinct anchors.
	 *
	 * @param string $text Heading text.
	 * @param array  $used Slugs already taken (passed by reference).
	 * @return string The unique slug.
	 */
	private static function unique_slug( $text, array &$used ) {
		$base = sanitize_title( $text );
		if ( '' === $base ) {
			$base = 'section';
		}
		$slug = $base;
		$n    = 2;
		while ( in_array( $slug, $used, true ) ) {
			$slug = $base . '-' . $n;
			++$n;
		}
		$used[] = $slug;
		return $slug;
	}

	/**
	 * Inject the mapped id into a content heading as it renders.
	 *
	 * Matches the heading against the next expected item by level + text, rather
	 * than by a raw "Nth heading" count, so headings that belong to a template
	 * or another plugin don't shift the alignment. An id is only added when the
	 * heading has none, so a real author anchor already in the markup is left
	 * untouched.
	 *
	 * @param string $content The heading's rendered HTML.
	 * @param array  $block   The parsed block.
	 * @return string The heading HTML, with an id when it was missing one.
	 */
	public static function inject_id( $content, $block ) {
		if ( self::$pointer >= count( self::$items ) ) {
			return $content;
		}

		$attrs = isset( $block['attrs'] ) ? $block['attrs'] : array();
		$level = isset( $attrs['level'] ) ? (int) $attrs['level'] : 2;
		$text  = trim(
			html_entity_decode(
				wp_strip_all_tags( isset( $block['innerHTML'] ) ? $block['innerHTML'] : '' ),
				ENT_QUOTES,
				get_bloginfo( 'charset' )
			)
		);

		$item = self::$items[ self::$pointer ];

		// A foreign heading (not the one we're expecting next) — skip it, and
		// leave the pointer where it is for our next content heading.
		if ( $item['level'] !== $level || $item['text'] !== $text ) {
			return $content;
		}

		++self::$pointer;

		if ( $item['empty'] ) {
			return $content;
		}

		// Add the mapped id (a slug, or the author's own anchor) to an opening
		// h1–h6 — but only if it has no id yet.
		return preg_replace(
			'/^(\s*<h[1-6]\b)(?![^>]*\sid=)/i',
			'$1 id="' . esc_attr( $item['id'] ) . '"',
			$content,
			1
		);
	}
}
