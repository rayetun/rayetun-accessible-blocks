<?php
/**
 * Block toggles — let a site owner hide individual AbleBlocks blocks from the
 * inserter, from the dashboard's "Blocks" tab.
 *
 *   GET  /ableblocks/v1/blocks  — the toggleable (top-level) blocks + state + usage
 *   POST /ableblocks/v1/blocks  — save the disabled list
 *
 * The gating is deliberately the *safe* kind: a disabled block is still
 * registered, so any page already using it keeps rendering exactly as before —
 * it is only removed from the inserter (`supports.inserter = false`) so authors
 * can't add new ones. Fully unregistering would be lighter but would break
 * existing content with "block not found", which is the opposite of what an
 * accessibility plugin should do. Because block.json assets are only enqueued on
 * pages that actually use a block, hiding one from the inserter already means it
 * costs nothing on pages that don't.
 *
 * Only *top-level* blocks are toggleable. Child blocks (a Slide, a Pricing Plan)
 * have no independent inserter presence — they live inside their parent — so
 * gating the parent is enough.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the gating filter and the REST surface for block toggles.
 */
class AbleBlocks_Block_Toggles {

	const NAMESPACE  = 'ableblocks/v1';
	const OPTION     = 'ableblocks_disabled_blocks';
	const CAPABILITY = 'manage_options';

	/**
	 * Hook registration.
	 */
	public static function init() {
		// Runs during block registration on `init`; the plugin bootstraps this
		// class before then, so the filter is in place in time.
		add_filter( 'register_block_type_args', array( __CLASS__, 'gate_block' ), 20 );
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * The set of block names the owner has hidden.
	 *
	 * @return string[] Block names (e.g. "ableblocks/countdown").
	 */
	public static function get_disabled() {
		$disabled = get_option( self::OPTION, array() );
		return is_array( $disabled ) ? array_values( array_filter( $disabled, 'is_string' ) ) : array();
	}

	/**
	 * Hide a disabled block from the inserter, leaving it registered.
	 *
	 * @param array $args Registered block type args (includes `name`).
	 * @return array Args, with inserter support switched off when disabled.
	 */
	public static function gate_block( $args ) {
		$name = isset( $args['name'] ) ? (string) $args['name'] : '';
		if ( '' === $name || ! in_array( $name, self::get_disabled(), true ) ) {
			return $args;
		}

		if ( ! isset( $args['supports'] ) || ! is_array( $args['supports'] ) ) {
			$args['supports'] = array();
		}
		$args['supports']['inserter'] = false;

		return $args;
	}

	/**
	 * Register the routes.
	 */
	public static function register_routes() {
		register_rest_route(
			self::NAMESPACE,
			'/blocks',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_blocks' ),
					'permission_callback' => array( __CLASS__, 'can_manage' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_blocks' ),
					'permission_callback' => array( __CLASS__, 'can_manage' ),
					'args'                => array(
						'disabled' => array(
							'type'     => 'array',
							'required' => true,
							'items'    => array( 'type' => 'string' ),
						),
					),
				),
			)
		);
	}

	/**
	 * Permission gate for the toggle surface.
	 *
	 * @return bool
	 */
	public static function can_manage() {
		return current_user_can( self::CAPABILITY );
	}

	/**
	 * The toggleable blocks: every registered top-level `ableblocks/*` block,
	 * with its title, description, current enabled state, and how many published
	 * posts already use it.
	 *
	 * @return WP_REST_Response
	 */
	public static function get_blocks() {
		$disabled = self::get_disabled();
		$registry = WP_Block_Type_Registry::get_instance();
		$blocks   = array();

		foreach ( $registry->get_all_registered() as $name => $type ) {
			if ( 0 !== strpos( $name, 'ableblocks/' ) ) {
				continue;
			}
			// Skip our own sub-components — a Slide, a Pricing Plan — that only
			// exist inside another AbleBlocks block and have no independent
			// inserter presence. A block parented to a *core* block (Mega Menu
			// lives in core/navigation) is still a top-level feature the author
			// chose to add, so it stays toggleable.
			$parents = array_filter( (array) $type->parent, 'is_string' );
			if ( $parents && ! array_diff(
				$parents,
				array_filter(
					$parents,
					static function ( $parent ) {
						return 0 === strpos( $parent, 'ableblocks/' );
					}
				)
			) ) {
				continue;
			}

			$icon = is_string( $type->icon ) ? $type->icon : null;

			$blocks[] = array(
				'name'        => $name,
				'title'       => $type->title ? $type->title : $name,
				'description' => (string) $type->description,
				'icon'        => $icon,
				'enabled'     => ! in_array( $name, $disabled, true ),
				'usage'       => self::count_usage( $name ),
			);
		}

		usort(
			$blocks,
			static function ( $a, $b ) {
				return strcasecmp( $a['title'], $b['title'] );
			}
		);

		return new WP_REST_Response( array( 'blocks' => $blocks ) );
	}

	/**
	 * How many published posts/pages already contain a block.
	 *
	 * A cheap content LIKE against the block's opening delimiter. The serializer
	 * always writes `<!-- wp:NAME ` (a space follows the name, before either the
	 * attributes JSON or the closing `-->`), so one pattern catches both forms.
	 *
	 * @param string $name Block name.
	 * @return int Count of published posts using it.
	 */
	private static function count_usage( $name ) {
		global $wpdb;

		$needle = '%' . $wpdb->esc_like( '<!-- wp:' . $name . ' ' ) . '%';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off admin count, no core API for "posts containing a block".
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_content LIKE %s",
				$needle
			)
		);
	}

	/**
	 * Save the disabled list — validated against the currently registered
	 * top-level blocks, so an unknown or child name can't be stored.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response
	 */
	public static function save_blocks( WP_REST_Request $request ) {
		$requested = (array) $request->get_param( 'disabled' );
		$registry  = WP_Block_Type_Registry::get_instance();

		$valid = array();
		foreach ( $registry->get_all_registered() as $name => $type ) {
			if ( 0 === strpos( $name, 'ableblocks/' ) && empty( $type->parent ) ) {
				$valid[] = $name;
			}
		}

		$disabled = array_values(
			array_intersect( $valid, array_map( 'strval', $requested ) )
		);

		update_option( self::OPTION, $disabled, false );

		return new WP_REST_Response( array( 'disabled' => $disabled ) );
	}
}
