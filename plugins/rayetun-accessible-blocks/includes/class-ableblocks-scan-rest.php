<?php
/**
 * REST API for the accessibility scan.
 *
 * The scan runs in the browser (ADR-004 §3): the client asks this controller
 * for the list of things to scan, loads each in an iframe, runs axe + our block
 * checks, and posts the findings back here to persist. So the routes are:
 *
 *   GET  items    — every scannable post, paged (id, title, edit + front URL)
 *   POST results  — replace one post's findings, return its new summary
 *   POST ignore   — dismiss or restore one issue, with a note (audited)
 *
 * Everything is gated on a capability and, for writes, a nonce. The scan reads
 * and stores data about the whole site, so it is administrator-only.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and handles the scan's REST routes.
 */
class AbleBlocks_Scan_Rest {

	const NAMESPACE = 'ableblocks/v1';

	/**
	 * The capability required for every scan route.
	 *
	 * The scan enumerates and stores accessibility data across all content, so
	 * it is an administrator tool — `manage_options`, the same bar as the
	 * dashboard screen it serves.
	 */
	const CAPABILITY = 'manage_options';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Shared permission callback.
	 *
	 * The capability is filterable so an add-on can, for example, let editors
	 * (not just administrators) dismiss issues under a role-based policy. The
	 * default — `manage_options` — is unchanged for everyone else.
	 *
	 * @return bool Whether the current user may use the scan.
	 */
	public static function can_scan() {
		/**
		 * Filters the capability required to run scans and dismiss issues.
		 *
		 * @since 0.1.0
		 *
		 * @param string $capability Default `manage_options`.
		 */
		$capability = apply_filters( 'ableblocks_manage_capability', self::CAPABILITY );
		return current_user_can( $capability );
	}

	/**
	 * Register the routes.
	 */
	public static function register_routes() {
		register_rest_route(
			self::NAMESPACE,
			'/scan/items',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_items' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'page'     => array(
						'type'              => 'integer',
						'default'           => 1,
						'sanitize_callback' => 'absint',
					),
					'per_page' => array(
						'type'              => 'integer',
						'default'           => 20,
						'sanitize_callback' => 'absint',
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/helpers',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_helpers' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_helpers' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
					'args'                => array(
						'settings' => array(
							'type'     => 'object',
							'required' => true,
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/email-report',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_email_report' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_email_report' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
					'args'                => array(
						'settings' => array(
							'type'     => 'object',
							'required' => true,
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/statement',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_statement' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_statement' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
					'args'                => array(
						'inputs' => array(
							'type'     => 'object',
							'required' => true,
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/overview',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_overview' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'filter' => array(
						'type'    => 'string',
						'default' => 'attention',
						'enum'    => array( 'attention', 'all' ),
					),
					'offset' => array(
						'type'              => 'integer',
						'default'           => 0,
						'sanitize_callback' => 'absint',
					),
					'limit'  => array(
						'type'              => 'integer',
						'default'           => 25,
						'sanitize_callback' => 'absint',
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/issues',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_issues' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'post_id' => array(
						'type'              => 'integer',
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/content',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_content' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'post_id' => array(
						'type'              => 'integer',
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/results',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'save_results' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'post_id'  => array(
						'type'              => 'integer',
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
					'findings' => array(
						'type'     => 'array',
						'required' => true,
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/ignore',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'set_ignore' ),
				'permission_callback' => array( __CLASS__, 'can_scan' ),
				'args'                => array(
					'issue_id' => array(
						'type'              => 'integer',
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
					'ignore'   => array(
						'type'     => 'boolean',
						'required' => true,
					),
					'note'     => array(
						'type'              => 'string',
						'default'           => '',
						'sanitize_callback' => 'sanitize_textarea_field',
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/scan/history',
			array(
				// Read the trend: every stored snapshot.
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_history' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
				),
				// Append a snapshot of the current totals — called by the client
				// when a full scan run finishes.
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'record_snapshot' ),
					'permission_callback' => array( __CLASS__, 'can_scan' ),
				),
			)
		);
	}

	/**
	 * Return the scan trend history.
	 *
	 * @return WP_REST_Response The snapshots, oldest first.
	 */
	public static function get_history() {
		return new WP_REST_Response(
			array( 'history' => AbleBlocks_Scan_History::get() )
		);
	}

	/**
	 * Append a snapshot of the current site-wide totals and return the history.
	 *
	 * The totals are read from the store (not the request), so the record is
	 * authoritative — the client only signals that a scan run has finished.
	 *
	 * @return WP_REST_Response The history after appending.
	 */
	public static function record_snapshot() {
		return new WP_REST_Response(
			array( 'history' => AbleBlocks_Scan_History::record() )
		);
	}

	/**
	 * Every scannable item, paged.
	 *
	 * "Scannable" = published, publicly viewable post types (posts, pages,
	 * WooCommerce products, custom types) that have a front-end URL to load in
	 * the iframe. Attachments and non-viewable types are excluded — there is
	 * nothing to render.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response Items plus paging totals.
	 */
	public static function get_items( $request ) {
		$page     = max( 1, (int) $request['page'] );
		$per_page = min( 100, max( 1, (int) $request['per_page'] ) );

		$types = get_post_types(
			array(
				'public'             => true,
				'publicly_queryable' => true,
			),
			'names'
		);
		unset( $types['attachment'] );
		// 'page' is publicly queryable=false but genuinely scannable; add it back.
		$types['page'] = 'page';

		$query = new WP_Query(
			array(
				'post_type'      => array_values( $types ),
				'post_status'    => 'publish',
				'posts_per_page' => $per_page,
				'paged'          => $page,
				'orderby'        => 'ID',
				'order'          => 'ASC',
				'no_found_rows'  => false,
			)
		);

		$items = array();
		foreach ( $query->posts as $post ) {
			$url = get_permalink( $post );
			if ( ! $url ) {
				continue;
			}
			$items[] = array(
				'id'        => (int) $post->ID,
				'title'     => get_the_title( $post ) !== '' ? get_the_title( $post ) : __( '(no title)', 'rayetun-accessible-blocks' ),
				'type'      => $post->post_type,
				'typeLabel' => self::type_label( $post->post_type ),
				'url'       => $url,
				'editUrl'   => get_edit_post_link( $post->ID, 'raw' ),
			);
		}

		return new WP_REST_Response(
			array(
				'items'      => $items,
				'page'       => $page,
				'totalItems' => (int) $query->found_posts,
				'totalPages' => (int) $query->max_num_pages,
			)
		);
	}

	/**
	 * Read the saved statement inputs, plus the current page's links if any.
	 *
	 * @return WP_REST_Response The inputs and page.
	 */
	public static function get_statement() {
		$inputs  = AbleBlocks_Statement::get();
		$page_id = (int) $inputs['pageId'];
		$page    = $page_id ? get_post( $page_id ) : null;

		return new WP_REST_Response(
			array(
				'inputs'  => $inputs,
				'url'     => $page ? get_permalink( $page_id ) : '',
				'editUrl' => $page ? get_edit_post_link( $page_id, 'raw' ) : '',
			)
		);
	}

	/**
	 * Generate/update the statement page from inputs.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The published page.
	 */
	public static function save_statement( $request ) {
		return new WP_REST_Response(
			AbleBlocks_Statement::save_and_publish( (array) $request['inputs'] )
		);
	}

	/**
	 * Read the site-helper settings.
	 *
	 * @return WP_REST_Response The settings.
	 */
	public static function get_helpers() {
		return new WP_REST_Response(
			array(
				'settings'    => AbleBlocks_Helpers::get(),
				// Block themes get a skip link from core, so ours is disabled
				// there — the UI shows that rather than offering a dead toggle.
				'isBlockTheme' => function_exists( 'wp_is_block_theme' ) && wp_is_block_theme(),
			)
		);
	}

	/**
	 * Save the site-helper settings.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The saved settings.
	 */
	public static function save_helpers( $request ) {
		$clean = AbleBlocks_Helpers::sanitize( (array) $request['settings'] );
		update_option( AbleBlocks_Helpers::OPTION, $clean );
		return new WP_REST_Response( array( 'settings' => $clean ) );
	}

	/**
	 * Current email-report settings, plus when the next one is due.
	 *
	 * @return WP_REST_Response The settings.
	 */
	public static function get_email_report() {
		$next = wp_next_scheduled( AbleBlocks_Email_Report::HOOK );

		return new WP_REST_Response(
			array(
				'settings'    => AbleBlocks_Email_Report::get(),
				'nextRun'     => $next
					? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $next )
					: '',
				'lastScanned' => AbleBlocks_Email_Report::last_scanned(),
				/*
				 * The count and the date are separate facts: results stored
				 * before we started recording a scan date have one without the
				 * other, and the screen must not read that as "never scanned".
				 */
				'scannedCount' => AbleBlocks_Scan_Store::scanned_count(),
			)
		);
	}

	/**
	 * Save the email-report settings (this re-arms the schedule).
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The saved settings.
	 */
	public static function save_email_report( $request ) {
		$clean = AbleBlocks_Email_Report::update( (array) $request['settings'] );
		$next  = wp_next_scheduled( AbleBlocks_Email_Report::HOOK );

		return new WP_REST_Response(
			array(
				'settings' => $clean,
				'nextRun'  => $next
					? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $next )
					: '',
			)
		);
	}

	/**
	 * Site-wide rollup for the dashboard.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The overview.
	 */
	public static function get_overview( $request ) {
		return new WP_REST_Response(
			AbleBlocks_Scan_Store::overview(
				$request['filter'],
				(int) $request['offset'],
				(int) $request['limit']
			)
		);
	}

	/**
	 * One post's stored issues, for the drill-down.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response|WP_Error Issues, or an error.
	 */
	public static function get_issues( $request ) {
		$post_id = absint( $request['post_id'] );
		$post    = get_post( $post_id );
		if ( ! $post ) {
			return new WP_Error( 'ableblocks_no_post', __( 'Unknown post.', 'rayetun-accessible-blocks' ), array( 'status' => 404 ) );
		}

		$rows   = AbleBlocks_Scan_Store::issues_for_post( $post_id );
		$issues = array();
		foreach ( $rows as $row ) {
			$issues[] = array(
				'id'        => (int) $row->id,
				'source'    => $row->source,
				'ruleId'    => $row->rule_id,
				'severity'  => $row->severity,
				'wcag'      => $row->wcag,
				'message'   => $row->message,
				'element'   => $row->context,
				'ignored'   => (bool) (int) $row->ignored,
				'ignoredBy' => (int) $row->ignored_by,
				'ignoredByName' => $row->ignored_by ? self::user_name( (int) $row->ignored_by ) : '',
				'ignoredAt' => $row->ignored_at,
				'ignoreNote' => $row->ignore_note,
			);
		}

		return new WP_REST_Response(
			array(
				'postId'  => $post_id,
				'title'   => get_the_title( $post ),
				'editUrl' => get_edit_post_link( $post_id, 'raw' ),
				'viewUrl' => get_permalink( $post ),
				'issues'  => $issues,
			)
		);
	}

	/**
	 * Display name for a user id, for the audit trail.
	 *
	 * @param int $user_id User id.
	 * @return string Display name, or a fallback.
	 */
	private static function user_name( $user_id ) {
		$user = get_userdata( $user_id );
		return $user ? $user->display_name : __( '(unknown user)', 'rayetun-accessible-blocks' );
	}

	/**
	 * A post's raw block content, for the client-side block checks.
	 *
	 * axe scans the rendered page in the iframe; our block checks need the
	 * source attributes instead, which only the raw post_content carries. The
	 * client parses this with the block grammar parser (no registration needed)
	 * and runs the same runChecks the editor uses.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response|WP_Error Content, or an error.
	 */
	public static function get_content( $request ) {
		$post_id = absint( $request['post_id'] );
		$post    = get_post( $post_id );
		if ( ! $post ) {
			return new WP_Error( 'ableblocks_no_post', __( 'Unknown post.', 'rayetun-accessible-blocks' ), array( 'status' => 404 ) );
		}

		return new WP_REST_Response(
			array(
				'postId'  => $post_id,
				'content' => $post->post_content,
			)
		);
	}

	/**
	 * Persist one post's scan findings.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response|WP_Error Summary, or an error.
	 */
	public static function save_results( $request ) {
		$post_id = absint( $request['post_id'] );
		$post    = get_post( $post_id );
		if ( ! $post ) {
			return new WP_Error( 'ableblocks_no_post', __( 'Unknown post.', 'rayetun-accessible-blocks' ), array( 'status' => 404 ) );
		}

		$raw      = is_array( $request['findings'] ) ? $request['findings'] : array();
		$findings = array();
		foreach ( $raw as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}
			$findings[] = array(
				'source'   => isset( $item['source'] ) ? sanitize_key( $item['source'] ) : 'axe',
				'rule_id'  => isset( $item['rule_id'] ) ? sanitize_text_field( $item['rule_id'] ) : '',
				'severity' => isset( $item['severity'] ) ? sanitize_key( $item['severity'] ) : 'notice',
				'wcag'     => isset( $item['wcag'] ) ? sanitize_text_field( $item['wcag'] ) : '',
				// Kept as trusted-author HTML context; escaped on output, never rendered raw.
				'message'  => isset( $item['message'] ) ? sanitize_text_field( $item['message'] ) : '',
				'element'  => isset( $item['element'] ) ? wp_kses_post( $item['element'] ) : '',
			);
		}

		$counts = AbleBlocks_Scan_Store::replace_for_post( $post_id, $findings );

		return new WP_REST_Response(
			array(
				'postId' => $post_id,
				'counts' => $counts,
				'status' => AbleBlocks_Scan_Store::status_for( $counts ),
			)
		);
	}

	/**
	 * Dismiss or restore an issue.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response|WP_Error Result, or an error.
	 */
	public static function set_ignore( $request ) {
		$issue_id = absint( $request['issue_id'] );
		$ignore   = (bool) $request['ignore'];
		$note     = (string) $request['note'];

		$changed = AbleBlocks_Scan_Store::set_ignored( $issue_id, $ignore, $note, get_current_user_id() );
		if ( ! $changed ) {
			return new WP_Error( 'ableblocks_no_issue', __( 'Unknown issue.', 'rayetun-accessible-blocks' ), array( 'status' => 404 ) );
		}

		return new WP_REST_Response( array( 'issueId' => $issue_id, 'ignored' => $ignore ) );
	}

	/**
	 * Human label for a post type.
	 *
	 * @param string $type Post type slug.
	 * @return string Label.
	 */
	private static function type_label( $type ) {
		$obj = get_post_type_object( $type );
		return ( $obj && isset( $obj->labels->singular_name ) ) ? $obj->labels->singular_name : $type;
	}
}
