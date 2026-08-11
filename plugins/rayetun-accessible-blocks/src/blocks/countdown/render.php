<?php
/**
 * Countdown block front-end render.
 *
 * A11y contract (see docs/acr/countdown.md):
 * - The ticking digits are `aria-hidden`. A live countdown announced every
 *   second would flood a screen reader into uselessness, so instead a visually
 *   hidden text alternative states the actual deadline once (e.g. "Counting
 *   down to 31 December 2026, 11:59 pm"), which is what a screen-reader user
 *   actually needs. (This is the block's core accessibility decision.)
 * - When the countdown ends, a `role="status"` region announces the end once.
 * - Everyone counts down to the SAME instant: the target is resolved in the
 *   site's timezone to an absolute timestamp, so the result doesn't depend on
 *   the visitor's own clock zone.
 *
 * The initial digits are computed server-side, so there is no flash of zeros
 * before the view module hydrates.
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

$ableblocks_target = isset( $attributes['targetDate'] ) ? trim( $attributes['targetDate'] ) : '';

// Resolve the target to an absolute millisecond timestamp in the site timezone.
$ableblocks_ts = 0;
if ( '' !== $ableblocks_target ) {
	try {
		$ableblocks_dt = new DateTimeImmutable( $ableblocks_target, wp_timezone() );
		$ableblocks_ts = $ableblocks_dt->getTimestamp() * 1000;
	} catch ( Exception $e ) {
		$ableblocks_ts = 0;
	}
}

// No usable date — render nothing rather than a timer counting to nowhere. The
// editor's checker flags this for the author.
if ( 0 === $ableblocks_ts ) {
	return;
}

$ableblocks_now_ms    = (int) round( microtime( true ) * 1000 );
$ableblocks_remaining = $ableblocks_ts - $ableblocks_now_ms;
$ableblocks_ended     = $ableblocks_remaining <= 0;

$ableblocks_total_s = max( 0, intdiv( (int) $ableblocks_remaining, 1000 ) );
$ableblocks_vals    = array(
	'days'    => (string) intdiv( $ableblocks_total_s, 86400 ),
	'hours'   => str_pad( (string) intdiv( $ableblocks_total_s % 86400, 3600 ), 2, '0', STR_PAD_LEFT ),
	'minutes' => str_pad( (string) intdiv( $ableblocks_total_s % 3600, 60 ), 2, '0', STR_PAD_LEFT ),
	'seconds' => str_pad( (string) ( $ableblocks_total_s % 60 ), 2, '0', STR_PAD_LEFT ),
);

// Which units to show, with their (translatable, author-overridable) labels.
$ableblocks_units = array();
if ( ! isset( $attributes['showDays'] ) || $attributes['showDays'] ) {
	$ableblocks_units['days'] = ! empty( $attributes['labelDays'] ) ? $attributes['labelDays'] : __( 'Days', 'rayetun-accessible-blocks' );
}
if ( ! isset( $attributes['showHours'] ) || $attributes['showHours'] ) {
	$ableblocks_units['hours'] = ! empty( $attributes['labelHours'] ) ? $attributes['labelHours'] : __( 'Hours', 'rayetun-accessible-blocks' );
}
if ( ! isset( $attributes['showMinutes'] ) || $attributes['showMinutes'] ) {
	$ableblocks_units['minutes'] = ! empty( $attributes['labelMinutes'] ) ? $attributes['labelMinutes'] : __( 'Minutes', 'rayetun-accessible-blocks' );
}
if ( ! isset( $attributes['showSeconds'] ) || $attributes['showSeconds'] ) {
	$ableblocks_units['seconds'] = ! empty( $attributes['labelSeconds'] ) ? $attributes['labelSeconds'] : __( 'Seconds', 'rayetun-accessible-blocks' );
}
// A countdown with every unit turned off still needs something; fall back to
// showing minutes and seconds.
if ( empty( $ableblocks_units ) ) {
	$ableblocks_units = array(
		'minutes' => __( 'Minutes', 'rayetun-accessible-blocks' ),
		'seconds' => __( 'Seconds', 'rayetun-accessible-blocks' ),
	);
}

$ableblocks_preset_in = isset( $attributes['preset'] ) ? $attributes['preset'] : 'cards';
$ableblocks_preset    = in_array( $ableblocks_preset_in, array( 'cards', 'solid', 'minimal' ), true ) ? $ableblocks_preset_in : 'cards';

$ableblocks_size_in = isset( $attributes['size'] ) ? $attributes['size'] : 'medium';
$ableblocks_size    = in_array( $ableblocks_size_in, array( 'small', 'medium', 'large' ), true ) ? $ableblocks_size_in : 'medium';

$ableblocks_heading = isset( $attributes['heading'] ) ? trim( $attributes['heading'] ) : '';

$ableblocks_expiry_action  = ( isset( $attributes['expiryAction'] ) && 'hide' === $attributes['expiryAction'] ) ? 'hide' : 'message';
$ableblocks_expiry_message = ! empty( $attributes['expiryMessage'] )
	? $attributes['expiryMessage']
	: __( 'This countdown has ended.', 'rayetun-accessible-blocks' );

// Accent (Solid preset only): pick a readable text colour for the fill
// automatically, so a light accent can't leave white-on-light digits.
$ableblocks_accent_style = '';
if ( 'solid' === $ableblocks_preset && ! empty( $attributes['accentColor'] )
	&& preg_match( '/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $attributes['accentColor'] ) ) {
	$ableblocks_hex = ltrim( $attributes['accentColor'], '#' );
	if ( 3 === strlen( $ableblocks_hex ) ) {
		$ableblocks_hex = $ableblocks_hex[0] . $ableblocks_hex[0] . $ableblocks_hex[1] . $ableblocks_hex[1] . $ableblocks_hex[2] . $ableblocks_hex[2];
	}
	$ableblocks_r   = hexdec( substr( $ableblocks_hex, 0, 2 ) );
	$ableblocks_g   = hexdec( substr( $ableblocks_hex, 2, 2 ) );
	$ableblocks_b   = hexdec( substr( $ableblocks_hex, 4, 2 ) );
	$ableblocks_yiq = ( $ableblocks_r * 299 + $ableblocks_g * 587 + $ableblocks_b * 114 ) / 1000;
	$ableblocks_fg  = $ableblocks_yiq >= 140 ? '#111111' : '#ffffff';

	$ableblocks_accent_style = sprintf(
		'--ableblocks-countdown-accent:%1$s;--ableblocks-countdown-accent-fg:%2$s;',
		'#' . $ableblocks_hex,
		$ableblocks_fg
	);
}

// The screen-reader alternative: the real deadline, stated once.
$ableblocks_date_fmt = get_option( 'date_format' ) . ', ' . get_option( 'time_format' );
$ableblocks_deadline = wp_date( $ableblocks_date_fmt, intdiv( $ableblocks_ts, 1000 ) );
$ableblocks_sr_text  = '' !== $ableblocks_heading
	/* translators: 1: countdown heading, 2: the target date and time. */
	? sprintf( __( '%1$s — counting down to %2$s.', 'rayetun-accessible-blocks' ), $ableblocks_heading, $ableblocks_deadline )
	/* translators: %s: the target date and time. */
	: sprintf( __( 'Counting down to %s.', 'rayetun-accessible-blocks' ), $ableblocks_deadline );

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-countdown is-preset-' . $ableblocks_preset . ' is-size-' . $ableblocks_size ) );
?>
<div
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	data-wp-interactive="ableblocks/countdown"
	data-wp-init="callbacks.init"
	<?php
	echo wp_interactivity_data_wp_context( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Function returns an escaped data attribute.
		array(
			'targetTs' => $ableblocks_ts,
			'isEnded'  => (bool) $ableblocks_ended,
			'days'     => $ableblocks_vals['days'],
			'hours'    => $ableblocks_vals['hours'],
			'minutes'  => $ableblocks_vals['minutes'],
			'seconds'  => $ableblocks_vals['seconds'],
		)
	);
	?>
>
	<?php if ( '' !== $ableblocks_heading ) : ?>
		<div class="ableblocks-countdown__heading"><?php echo esc_html( $ableblocks_heading ); ?></div>
	<?php endif; ?>

	<div
		class="ableblocks-countdown__timer"
		aria-hidden="true"
		<?php if ( '' !== $ableblocks_accent_style ) : ?>
			style="<?php echo esc_attr( $ableblocks_accent_style ); ?>"
		<?php endif; ?>
		data-wp-bind--hidden="state.timerHidden"
	>
		<?php foreach ( $ableblocks_units as $ableblocks_key => $ableblocks_label ) : ?>
			<div class="ableblocks-countdown__unit ableblocks-countdown__unit--<?php echo esc_attr( $ableblocks_key ); ?>">
				<span class="ableblocks-countdown__number" data-wp-text="context.<?php echo esc_attr( $ableblocks_key ); ?>"><?php echo esc_html( $ableblocks_vals[ $ableblocks_key ] ); ?></span>
				<span class="ableblocks-countdown__label"><?php echo esc_html( $ableblocks_label ); ?></span>
			</div>
		<?php endforeach; ?>
	</div>

	<span class="ableblocks-countdown__sr"><?php echo esc_html( $ableblocks_sr_text ); ?></span>

	<?php if ( 'message' === $ableblocks_expiry_action ) : ?>
		<p
			class="ableblocks-countdown__ended"
			role="status"
			data-wp-bind--hidden="state.messageHidden"
			<?php echo $ableblocks_ended ? '' : 'hidden'; ?>
		>
			<?php echo esc_html( $ableblocks_expiry_message ); ?>
		</p>
	<?php endif; ?>
</div>
