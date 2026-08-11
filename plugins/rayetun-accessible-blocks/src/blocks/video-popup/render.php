<?php
/**
 * Video Popup block front-end render.
 *
 * A11y + privacy contract (see docs/acr/video-popup.md):
 * - Native <dialog> + showModal() gives modality, Escape-to-close, background
 *   inert, and focus restoration to the trigger (2.1.2, 2.4.3).
 * - Trigger is a real <button> named "Play video: {title}" (4.1.2); the poster
 *   image is decorative (alt="") because the button carries the name.
 * - The player is injected ONLY when the popup opens (view.js) and removed when
 *   it closes — so there are no third-party requests, cookies, tracking, or
 *   autoplay on page load, and closing actually stops playback.
 * - The embed URL is rebuilt from an allowlist (YouTube-nocookie, Vimeo with
 *   dnt=1, or a validated self-hosted file). The author's raw URL is NEVER used
 *   as a frame src, so a hostile or malformed link can't become an arbitrary
 *   embed.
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

$ableblocks_url = isset( $attributes['videoUrl'] ) ? trim( $attributes['videoUrl'] ) : '';

// Parse to a provider + canonical embed. Anything unrecognised renders nothing
// rather than a broken button — the editor's notice guides the author to fix it.
$ableblocks_provider = '';
$ableblocks_embed    = '';
$ableblocks_autoplay = ! isset( $attributes['autoplay'] ) || $attributes['autoplay'];
$ableblocks_captions = ! isset( $attributes['captions'] ) || $attributes['captions'];

if ( preg_match( '#(?:youtube\.com/(?:watch\?v=|embed/|shorts/|live/)|youtu\.be/)([\w-]{11})#i', $ableblocks_url, $ableblocks_m ) ) {
	$ableblocks_provider = 'youtube';
	$ableblocks_params   = array(
		'rel'         => '0',
		'playsinline' => '1',
	);
	if ( $ableblocks_autoplay ) {
		$ableblocks_params['autoplay'] = '1';
	}
	if ( $ableblocks_captions ) {
		// Turn the caption track on where the video has one. No effect otherwise.
		$ableblocks_params['cc_load_policy'] = '1';
	}
	// youtube-nocookie: no tracking cookie is set unless the visitor plays.
	$ableblocks_embed = 'https://www.youtube-nocookie.com/embed/' . $ableblocks_m[1] . '?' . http_build_query( $ableblocks_params );
} elseif ( preg_match( '#vimeo\.com/(?:video/)?(\d+)#i', $ableblocks_url, $ableblocks_m ) ) {
	$ableblocks_provider = 'vimeo';
	$ableblocks_params   = array( 'dnt' => '1' ); // Do Not Track.
	if ( $ableblocks_autoplay ) {
		$ableblocks_params['autoplay'] = '1';
	}
	$ableblocks_embed = 'https://player.vimeo.com/video/' . $ableblocks_m[1] . '?' . http_build_query( $ableblocks_params );
} elseif ( preg_match( '#\.(mp4|webm|ogv)(\?.*)?$#i', $ableblocks_url ) ) {
	$ableblocks_provider = 'file';
	$ableblocks_embed    = esc_url_raw( $ableblocks_url );
}

// Nothing playable — don't emit a popup that opens onto an empty dialog.
if ( '' === $ableblocks_provider || '' === $ableblocks_embed ) {
	return;
}

$ableblocks_title = trim( wp_strip_all_tags( isset( $attributes['videoTitle'] ) ? $attributes['videoTitle'] : '' ) );

$ableblocks_dialog_label = '' !== $ableblocks_title
	? $ableblocks_title
	: __( 'Video', 'rayetun-accessible-blocks' );

$ableblocks_button_label = '' !== $ableblocks_title
	/* translators: %s: the video's title. */
	? sprintf( __( 'Play video: %s', 'rayetun-accessible-blocks' ), $ableblocks_title )
	: __( 'Play video', 'rayetun-accessible-blocks' );

$ableblocks_poster       = ! empty( $attributes['posterUrl'] ) ? $attributes['posterUrl'] : '';
$ableblocks_trigger_text = ! empty( $attributes['triggerText'] )
	? $attributes['triggerText']
	: __( 'Play video', 'rayetun-accessible-blocks' );

$ableblocks_show_close  = ! isset( $attributes['showCloseButton'] ) || $attributes['showCloseButton'];
$ableblocks_on_backdrop = ! isset( $attributes['closeOnBackdrop'] ) || $attributes['closeOnBackdrop'];

$ableblocks_aspect_map = array(
	'16:9' => '16 / 9',
	'4:3'  => '4 / 3',
	'1:1'  => '1 / 1',
	'21:9' => '21 / 9',
);
$ableblocks_aspect_key = isset( $attributes['aspectRatio'] ) ? $attributes['aspectRatio'] : '16:9';
$ableblocks_aspect     = isset( $ableblocks_aspect_map[ $ableblocks_aspect_key ] )
	? $ableblocks_aspect_map[ $ableblocks_aspect_key ]
	: '16 / 9';

// Play badge appearance — both constrained to a safe set (no free colours), so
// the badge can never be styled into invisibility.
$ableblocks_play_style_in = isset( $attributes['playStyle'] ) ? $attributes['playStyle'] : 'dark';
$ableblocks_play_style    = in_array( $ableblocks_play_style_in, array( 'dark', 'light' ), true ) ? $ableblocks_play_style_in : 'dark';

$ableblocks_play_size_in = isset( $attributes['playSize'] ) ? $attributes['playSize'] : 'medium';
$ableblocks_play_size    = in_array( $ableblocks_play_size_in, array( 'small', 'medium', 'large' ), true ) ? $ableblocks_play_size_in : 'medium';

// Poster tint (0–90%), a dark scrim over the poster for depth and contrast.
$ableblocks_tint = isset( $attributes['posterTint'] ) ? max( 0, min( 90, (int) $attributes['posterTint'] ) ) : 0;

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-video-popup' ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/video-popup"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'isOpen'          => false,
			'closeOnBackdrop' => (bool) $ableblocks_on_backdrop,
			'provider'        => $ableblocks_provider,
			'embedUrl'        => $ableblocks_embed,
			'title'           => $ableblocks_title,
			'autoplay'        => (bool) $ableblocks_autoplay,
		)
	);
	?>
>
	<button
		type="button"
		class="ableblocks-video-popup__trigger"
		aria-haspopup="dialog"
		aria-label="<?php echo esc_attr( $ableblocks_button_label ); ?>"
		data-wp-on--click="actions.open"
	>
		<span class="ableblocks-video-popup__poster" style="aspect-ratio: <?php echo esc_attr( $ableblocks_aspect ); ?>;">
			<?php if ( $ableblocks_poster ) : ?>
				<img
					class="ableblocks-video-popup__poster-img"
					src="<?php echo esc_url( $ableblocks_poster ); ?>"
					alt=""
					loading="lazy"
				/>
			<?php else : ?>
				<span class="ableblocks-video-popup__poster-fallback">
					<?php echo esc_html( $ableblocks_trigger_text ); ?>
				</span>
			<?php endif; ?>
			<?php if ( $ableblocks_tint > 0 ) : ?>
				<span
					class="ableblocks-video-popup__tint"
					style="opacity: <?php echo esc_attr( $ableblocks_tint / 100 ); ?>;"
					aria-hidden="true"
				></span>
			<?php endif; ?>
			<span
				class="ableblocks-video-popup__play is-<?php echo esc_attr( $ableblocks_play_style ); ?> is-<?php echo esc_attr( $ableblocks_play_size ); ?>"
				aria-hidden="true"
			>
				<svg viewBox="0 0 24 24" focusable="false">
					<path d="M8 5v14l11-7z" fill="currentColor" />
				</svg>
			</span>
		</span>
	</button>

	<dialog
		class="ableblocks-video-popup__dialog"
		aria-label="<?php echo esc_attr( $ableblocks_dialog_label ); ?>"
		data-wp-on--click="actions.onDialogClick"
		data-wp-on--close="actions.onNativeClose"
	>
		<div class="ableblocks-video-popup__frame">
			<?php if ( $ableblocks_show_close ) : ?>
				<button
					type="button"
					class="ableblocks-video-popup__close"
					aria-label="<?php esc_attr_e( 'Close video', 'rayetun-accessible-blocks' ); ?>"
					data-wp-on--click="actions.close"
				>
					<span aria-hidden="true">&#10005;</span>
				</button>
			<?php endif; ?>
			<div
				class="ableblocks-video-popup__player"
				style="aspect-ratio: <?php echo esc_attr( $ableblocks_aspect ); ?>;"
			></div>
		</div>
	</dialog>
</div>
