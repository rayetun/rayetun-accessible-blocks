<?php
/**
 * REST endpoint: import a video's thumbnail into the media library.
 *
 * Powers the Video Popup editor's "Use the video's thumbnail" button. The point
 * of doing this server-side and *sideloading* — rather than hotlinking the
 * provider's CDN — is privacy: the poster ends up a local attachment, so the
 * front end makes no third-party request on page load. Hotlinking would put a
 * request to i.ytimg.com / i.vimeocdn.com on every page view, quietly undoing
 * the block's whole "nothing loads until the visitor watches" guarantee.
 *
 * The fetch itself (oEmbed lookup + image download) is an editor-only action,
 * taken by a logged-in author who can upload files, and it happens once.
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Owns the /ableblocks/v1/video/thumbnail route.
 */
class AbleBlocks_Video_Thumbnail {

	/**
	 * Hook registration.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Register the route.
	 */
	public static function register_routes() {
		register_rest_route(
			'ableblocks/v1',
			'/video/thumbnail',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'import' ),
				'permission_callback' => static function () {
					// Creating an attachment requires the upload capability.
					return current_user_can( 'upload_files' );
				},
				'args'                => array(
					'url' => array(
						'type'     => 'string',
						'required' => true,
					),
				),
			)
		);
	}

	/**
	 * Fetch the oEmbed thumbnail for a supported URL and sideload it.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return WP_REST_Response|WP_Error The new attachment, or an error.
	 */
	public static function import( WP_REST_Request $request ) {
		$url = trim( (string) $request->get_param( 'url' ) );

		// Same allowlist the block renders from — only known providers, never an
		// arbitrary URL handed to oEmbed/sideload.
		if (
			! preg_match( '#(?:youtube\.com/(?:watch\?v=|embed/|shorts/|live/)|youtu\.be/)[\w-]{11}#i', $url )
			&& ! preg_match( '#vimeo\.com/(?:video/)?\d+#i', $url )
		) {
			return new WP_Error(
				'ableblocks_unsupported_url',
				__( 'Only YouTube and Vimeo thumbnails can be imported.', 'rayetun-accessible-blocks' ),
				array( 'status' => 400 )
			);
		}

		$oembed = _wp_oembed_get_object();
		$data   = $oembed->get_data( $url );

		if ( ! $data || empty( $data->thumbnail_url ) ) {
			return new WP_Error(
				'ableblocks_no_thumbnail',
				__( 'No thumbnail was available for this video.', 'rayetun-accessible-blocks' ),
				array( 'status' => 404 )
			);
		}

		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$description = ! empty( $data->title ) ? $data->title : __( 'Video thumbnail', 'rayetun-accessible-blocks' );
		$attachment  = media_sideload_image( esc_url_raw( $data->thumbnail_url ), 0, $description, 'id' );

		if ( is_wp_error( $attachment ) ) {
			return new WP_Error(
				'ableblocks_sideload_failed',
				$attachment->get_error_message(),
				array( 'status' => 500 )
			);
		}

		return rest_ensure_response(
			array(
				'id'  => (int) $attachment,
				'url' => wp_get_attachment_url( (int) $attachment ),
			)
		);
	}
}
