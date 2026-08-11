<?php
/**
 * Alt-text audit & bulk editor — REST endpoints.
 *
 *   GET  /ableblocks/v1/alt-text  — paged list of images with no alt text
 *   POST /ableblocks/v1/alt-text  — save alt text for many attachments at once
 *
 * This is a productivity surface, not an automation. It gathers the images
 * whose `_wp_attachment_image_alt` is missing or empty into one screen so a
 * human can write the alt text without opening each attachment. **We never
 * generate, guess, or pre-fill alt text** — a machine cannot know what an image
 * means to the page it sits on, and a wrong-but-confident guess is worse than a
 * gap a person will fill. Every string saved here was typed by a person.
 *
 * One honesty note the UI carries: this edits the attachment-level alt, which is
 * the correct site-wide *default*. The same image can need different alt in
 * different contexts, and an image that is purely decorative correctly has empty
 * alt — so a still-empty row is not always a defect.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and handles the alt-text audit routes.
 */
class AbleBlocks_Alt_Text {

	const NAMESPACE = 'ableblocks/v1';

	/**
	 * Baseline capability for the audit list.
	 *
	 * Same bar as the dashboard screen that hosts it: the list enumerates media
	 * across the whole site, so it is an administrator tool. Per-attachment
	 * `edit_post` is still checked on save, so a save can never touch an image
	 * the user could not otherwise edit.
	 */
	const CAPABILITY = 'manage_options';

	/**
	 * Meta key WordPress stores an attachment's alt text under.
	 */
	const ALT_META = '_wp_attachment_image_alt';

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Shared permission callback for the audit.
	 *
	 * @return bool Whether the current user may use it.
	 */
	public static function can_edit() {
		return current_user_can( self::CAPABILITY );
	}

	/**
	 * Register the routes.
	 */
	public static function register_routes() {
		register_rest_route(
			self::NAMESPACE,
			'/alt-text',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_images' ),
					'permission_callback' => array( __CLASS__, 'can_edit' ),
					'args'                => array(
						'page'     => array(
							'type'    => 'integer',
							'default' => 1,
							'minimum' => 1,
						),
						'per_page' => array(
							'type'    => 'integer',
							'default' => 20,
							'minimum' => 1,
							'maximum' => 100,
						),
					),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_alt' ),
					'permission_callback' => array( __CLASS__, 'can_edit' ),
					'args'                => array(
						'updates' => array(
							'type'     => 'array',
							'required' => true,
						),
					),
				),
			)
		);
	}

	/**
	 * A paged list of images whose alt text is missing or empty.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The list.
	 */
	public static function get_images( WP_REST_Request $request ) {
		$page     = (int) $request->get_param( 'page' );
		$per_page = (int) $request->get_param( 'per_page' );

		$query = new WP_Query(
			array(
				'post_type'              => 'attachment',
				'post_status'            => 'inherit',
				'post_mime_type'         => 'image',
				'posts_per_page'         => $per_page, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page
				'paged'                  => $page,
				'orderby'                => 'date',
				'order'                  => 'DESC',
				'no_found_rows'          => false,
				'update_post_term_cache' => false,
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- The audit is defined by this meta; there is no other way to select it, and it runs on an admin screen on demand.
				'meta_query'             => array(
					'relation' => 'OR',
					array(
						'key'     => self::ALT_META,
						'value'   => '',
						'compare' => '=',
					),
					array(
						'key'     => self::ALT_META,
						'compare' => 'NOT EXISTS',
					),
				),
			)
		);

		$items = array();
		foreach ( $query->posts as $post ) {
			$thumb     = wp_get_attachment_image_src( $post->ID, 'thumbnail' );
			$full      = wp_get_attachment_image_src( $post->ID, 'medium' );
			$items[]   = array(
				'id'        => $post->ID,
				'title'     => $post->post_title,
				'filename'  => wp_basename( (string) get_attached_file( $post->ID ) ),
				'thumbnail' => $thumb ? $thumb[0] : ( $full ? $full[0] : '' ),
				'editLink'  => (string) get_edit_post_link( $post->ID, 'raw' ),
			);
		}

		return rest_ensure_response(
			array(
				'items'    => $items,
				'total'    => (int) $query->found_posts,
				'pages'    => (int) $query->max_num_pages,
				'page'     => $page,
				'per_page' => $per_page,
			)
		);
	}

	/**
	 * Save alt text for many attachments at once.
	 *
	 * Each update is validated on its own — the attachment must exist, be an
	 * image, and be one this user can edit — so one bad id can't sink the batch
	 * and no save can reach an image the user couldn't edit in the media library.
	 * Alt text is stored exactly as typed (sanitised as text); an empty string is
	 * allowed and meaningful (a deliberately decorative image).
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response The per-id result.
	 */
	public static function save_alt( WP_REST_Request $request ) {
		$updates = $request->get_param( 'updates' );
		if ( ! is_array( $updates ) ) {
			$updates = array();
		}

		$saved  = array();
		$errors = array();

		foreach ( $updates as $update ) {
			if ( ! is_array( $update ) || ! isset( $update['id'] ) ) {
				continue;
			}
			$id  = (int) $update['id'];
			$alt = isset( $update['alt'] ) ? sanitize_text_field( (string) $update['alt'] ) : '';

			$post = get_post( $id );
			if ( ! $post || 'attachment' !== $post->post_type || ! wp_attachment_is_image( $id ) ) {
				$errors[] = array(
					'id'      => $id,
					'message' => __( 'Not an image attachment.', 'rayetun-accessible-blocks' ),
				);
				continue;
			}
			if ( ! current_user_can( 'edit_post', $id ) ) {
				$errors[] = array(
					'id'      => $id,
					'message' => __( 'You cannot edit this image.', 'rayetun-accessible-blocks' ),
				);
				continue;
			}

			update_post_meta( $id, self::ALT_META, $alt );
			$saved[] = array(
				'id'  => $id,
				'alt' => $alt,
			);

			/**
			 * Fires after a human saves alt text through the audit.
			 *
			 * @param int    $id  Attachment ID.
			 * @param string $alt The saved alt text.
			 */
			do_action( 'ableblocks_alt_text_saved', $id, $alt );
		}

		return rest_ensure_response(
			array(
				'saved'  => $saved,
				'errors' => $errors,
			)
		);
	}
}
