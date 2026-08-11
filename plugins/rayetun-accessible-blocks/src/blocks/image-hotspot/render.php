<?php
/**
 * Server render for the Image Hotspot block.
 *
 * The accessibility contract (docs/acr/image-hotspot.md): every pin is a real
 * <button> with an accessible name and `aria-expanded`, its tooltip is a named
 * region that follows the button in the DOM (so a screen reader reads it in
 * order), Escape closes and returns focus to the pin, and — on by default —
 * every hotspot is also rendered as plain text in a list, so nothing depends on
 * a mouse or on seeing the image. Dynamic block: markup is built here so it can
 * evolve without block deprecations.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner markup (unused).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $attributes['imageUrl'] ) ) {
	return;
}

$ableblocks_alt      = isset( $attributes['imageAlt'] ) ? (string) $attributes['imageAlt'] : '';
$ableblocks_hotspots = ( isset( $attributes['hotspots'] ) && is_array( $attributes['hotspots'] ) ) ? $attributes['hotspots'] : array();
$ableblocks_trigger  = ( isset( $attributes['globalTrigger'] ) && 'hover' === $attributes['globalTrigger'] ) ? 'hover' : 'click';
$ableblocks_theme    = ( isset( $attributes['globalTheme'] ) && 'dark' === $attributes['globalTheme'] ) ? 'dark' : 'light';

$ableblocks_width = isset( $attributes['tooltipWidth'] ) ? absint( $attributes['tooltipWidth'] ) : 280;
$ableblocks_width = min( 480, max( 180, $ableblocks_width ) );
$ableblocks_list  = ! isset( $attributes['showList'] ) || $attributes['showList'];

// Inline tags allowed in a tooltip/list description.
$ableblocks_desc_tags = array(
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
	'strong' => array(),
	'em'     => array(),
	'br'     => array(),
);

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'ableblocks-hotspot is-theme-' . $ableblocks_theme,
		'style' => sprintf( '--ab-hotspot-tip-width:%dpx;', $ableblocks_width ),
	)
);
?>
<figure
	<?php echo wp_kses_data( $ableblocks_wrapper ); ?>
	data-wp-interactive="ableblocks/image-hotspot"
	<?php echo wp_kses_data( wp_interactivity_data_wp_context( array( 'openId' => '', 'lightboxSrc' => '', 'lightboxAlt' => '' ) ) ); ?>
	data-wp-on-document--click="actions.closeAll"
	data-wp-on-document--keydown="actions.onKeydown"
>
	<div class="ableblocks-hotspot__viewport">
		<div class="ableblocks-hotspot__stage">
			<img
				class="ableblocks-hotspot__image"
				src="<?php echo esc_url( $attributes['imageUrl'] ); ?>"
				alt="<?php echo esc_attr( $ableblocks_alt ); ?>"
				<?php if ( ! empty( $attributes['imageWidth'] ) && ! empty( $attributes['imageHeight'] ) ) : ?>
				width="<?php echo absint( $attributes['imageWidth'] ); ?>"
				height="<?php echo absint( $attributes['imageHeight'] ); ?>"
				<?php endif; ?>
			/>
			<?php foreach ( $ableblocks_hotspots as $ableblocks_i => $ableblocks_hs ) : ?>
				<?php
				if ( ! is_array( $ableblocks_hs ) ) {
					continue;
				}
				$ableblocks_id    = isset( $ableblocks_hs['id'] ) ? (string) $ableblocks_hs['id'] : 'hs-' . $ableblocks_i;
				$ableblocks_x     = isset( $ableblocks_hs['x'] ) ? (float) $ableblocks_hs['x'] : 50;
				$ableblocks_y     = isset( $ableblocks_hs['y'] ) ? (float) $ableblocks_hs['y'] : 50;
				$ableblocks_title = isset( $ableblocks_hs['title'] ) ? (string) $ableblocks_hs['title'] : '';
				$ableblocks_desc  = isset( $ableblocks_hs['description'] ) ? (string) $ableblocks_hs['description'] : '';
				$ableblocks_num   = $ableblocks_i + 1;

				$ableblocks_style = isset( $ableblocks_hs['markerStyle'] ) ? (string) $ableblocks_hs['markerStyle'] : 'number';
				if ( ! in_array( $ableblocks_style, array( 'number', 'dot', 'plus', 'info', 'question' ), true ) ) {
					$ableblocks_style = 'number';
				}
				$ableblocks_size = isset( $ableblocks_hs['markerSize'] ) ? (string) $ableblocks_hs['markerSize'] : 'medium';
				if ( ! in_array( $ableblocks_size, array( 'small', 'medium', 'large' ), true ) ) {
					$ableblocks_size = 'medium';
				}
				$ableblocks_pulse = ! empty( $ableblocks_hs['pulse'] );
				$ableblocks_color = isset( $ableblocks_hs['markerColor'] ) ? sanitize_hex_color( (string) $ableblocks_hs['markerColor'] ) : '';

				$ableblocks_hs_trigger = ( isset( $ableblocks_hs['trigger'] ) && in_array( $ableblocks_hs['trigger'], array( 'click', 'hover' ), true ) )
					? $ableblocks_hs['trigger']
					: $ableblocks_trigger;
				$ableblocks_placement = ( isset( $ableblocks_hs['placement'] ) && in_array( $ableblocks_hs['placement'], array( 'top', 'bottom', 'left', 'right' ), true ) )
					? $ableblocks_hs['placement']
					: 'auto';

				$ableblocks_media_url = isset( $ableblocks_hs['mediaUrl'] ) ? (string) $ableblocks_hs['mediaUrl'] : '';
				$ableblocks_media_alt = isset( $ableblocks_hs['mediaAlt'] ) ? (string) $ableblocks_hs['mediaAlt'] : '';
				$ableblocks_lightbox  = ! empty( $ableblocks_hs['lightbox'] ) && '' !== $ableblocks_media_url;

				$ableblocks_link_url  = isset( $ableblocks_hs['linkUrl'] ) ? (string) $ableblocks_hs['linkUrl'] : '';
				$ableblocks_link_text = isset( $ableblocks_hs['linkText'] ) ? (string) $ableblocks_hs['linkText'] : '';
				$ableblocks_link_new  = ! empty( $ableblocks_hs['linkNewTab'] );

				/* translators: %d: hotspot number. */
				$ableblocks_label = '' !== $ableblocks_title ? $ableblocks_title : sprintf( __( 'Hotspot %d', 'rayetun-accessible-blocks' ), $ableblocks_num );
				$ableblocks_tip   = wp_unique_id( 'ab-hotspot-tip-' );
				$ableblocks_ttl   = $ableblocks_tip . '-title';

				$ableblocks_marker_classes = sprintf(
					'ableblocks-hotspot__marker is-style-%1$s is-size-%2$s%3$s',
					$ableblocks_style,
					$ableblocks_size,
					$ableblocks_pulse ? ' has-pulse' : ''
				);
				$ableblocks_tip_classes = 'ableblocks-hotspot__tooltip';
				if ( 'auto' !== $ableblocks_placement ) {
					$ableblocks_tip_classes .= ' is-placement-' . $ableblocks_placement;
				}

				$ableblocks_hs_context = wp_interactivity_data_wp_context(
					array(
						'id'           => $ableblocks_id,
						'trigger'      => $ableblocks_hs_trigger,
						'placement'    => $ableblocks_placement,
						'mediaFull'    => $ableblocks_lightbox ? $ableblocks_media_url : '',
						'mediaFullAlt' => $ableblocks_media_alt,
					)
				);
				?>
				<div
					class="ableblocks-hotspot__pin"
					style="<?php echo esc_attr( sprintf( 'left:%F%%;top:%F%%;', $ableblocks_x, $ableblocks_y ) ); ?>"
					<?php echo wp_kses_data( $ableblocks_hs_context ); ?>
					data-wp-init="callbacks.initHotspot"
					<?php if ( 'hover' === $ableblocks_hs_trigger ) : ?>
					data-wp-on--mouseenter="actions.hoverOpen"
					data-wp-on--mouseleave="actions.hoverClose"
					data-wp-on--focusin="actions.hoverOpen"
					data-wp-on--focusout="actions.hoverClose"
					<?php endif; ?>
				>
					<button
						type="button"
						class="<?php echo esc_attr( $ableblocks_marker_classes ); ?>"
						<?php if ( $ableblocks_color ) : ?>
						style="<?php echo esc_attr( '--ab-hotspot-marker-color:' . $ableblocks_color . ';' ); ?>"
						<?php endif; ?>
						data-wp-on--click="actions.toggle"
						data-wp-bind--aria-expanded="state.isOpen"
						aria-controls="<?php echo esc_attr( $ableblocks_tip ); ?>"
						aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
					><?php /* The marker glyph (number/+/i/?) is drawn with CSS, not
						a text node, so the button has no visible text to conflict
						with its aria-label (WCAG 2.5.3 label-in-name). */ ?></button>
					<div
						id="<?php echo esc_attr( $ableblocks_tip ); ?>"
						class="<?php echo esc_attr( $ableblocks_tip_classes ); ?>"
						role="group"
						<?php if ( '' !== $ableblocks_title ) : ?>
						aria-labelledby="<?php echo esc_attr( $ableblocks_ttl ); ?>"
						<?php else : ?>
						aria-label="<?php echo esc_attr( $ableblocks_label ); ?>"
						<?php endif; ?>
						data-wp-bind--hidden="!state.isOpen"
						data-wp-watch="callbacks.autoPlace"
						data-wp-on--click="actions.stop"
						hidden
					>
						<?php if ( '' !== $ableblocks_media_url ) : ?>
							<?php if ( $ableblocks_lightbox ) : ?>
								<button type="button" class="ableblocks-hotspot__media-btn" data-wp-on--click="actions.openLightbox" aria-label="<?php esc_attr_e( 'View image full size', 'rayetun-accessible-blocks' ); ?>">
									<img class="ableblocks-hotspot__tooltip-media" src="<?php echo esc_url( $ableblocks_media_url ); ?>" alt="<?php echo esc_attr( $ableblocks_media_alt ); ?>" loading="lazy" />
								</button>
							<?php else : ?>
								<img class="ableblocks-hotspot__tooltip-media" src="<?php echo esc_url( $ableblocks_media_url ); ?>" alt="<?php echo esc_attr( $ableblocks_media_alt ); ?>" loading="lazy" />
							<?php endif; ?>
						<?php endif; ?>
						<?php if ( '' !== $ableblocks_title ) : ?>
							<strong id="<?php echo esc_attr( $ableblocks_ttl ); ?>" class="ableblocks-hotspot__tooltip-title"><?php echo esc_html( $ableblocks_title ); ?></strong>
						<?php endif; ?>
						<?php if ( '' !== $ableblocks_desc ) : ?>
							<p class="ableblocks-hotspot__tooltip-desc"><?php echo wp_kses( nl2br( $ableblocks_desc ), $ableblocks_desc_tags ); ?></p>
						<?php endif; ?>
						<?php if ( '' !== $ableblocks_link_url && '' !== $ableblocks_link_text ) : ?>
							<a class="ableblocks-hotspot__tooltip-cta" href="<?php echo esc_url( $ableblocks_link_url ); ?>"<?php echo $ableblocks_link_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo esc_html( $ableblocks_link_text ); ?></a>
						<?php endif; ?>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
	</div>

	<?php if ( $ableblocks_list && ! empty( $ableblocks_hotspots ) ) : ?>
		<?php
		$ableblocks_list_heading = ! empty( $attributes['listHeading'] ) ? (string) $attributes['listHeading'] : __( 'On this image', 'rayetun-accessible-blocks' );
		?>
		<div class="ableblocks-hotspot__list-wrap">
			<p class="ableblocks-hotspot__list-heading"><?php echo esc_html( $ableblocks_list_heading ); ?></p>
			<ol class="ableblocks-hotspot__list">
				<?php foreach ( $ableblocks_hotspots as $ableblocks_i => $ableblocks_hs ) : ?>
					<?php
					if ( ! is_array( $ableblocks_hs ) ) {
						continue;
					}
					$ableblocks_item_title = isset( $ableblocks_hs['title'] ) ? (string) $ableblocks_hs['title'] : '';
					$ableblocks_item_desc  = isset( $ableblocks_hs['description'] ) ? (string) $ableblocks_hs['description'] : '';
					$ableblocks_item_url   = isset( $ableblocks_hs['linkUrl'] ) ? (string) $ableblocks_hs['linkUrl'] : '';
					$ableblocks_item_text  = isset( $ableblocks_hs['linkText'] ) ? (string) $ableblocks_hs['linkText'] : '';
					$ableblocks_item_color = isset( $ableblocks_hs['markerColor'] ) ? sanitize_hex_color( (string) $ableblocks_hs['markerColor'] ) : '';
					if ( '' === $ableblocks_item_title ) {
						/* translators: %d: hotspot number. */
						$ableblocks_item_title = sprintf( __( 'Hotspot %d', 'rayetun-accessible-blocks' ), $ableblocks_i + 1 );
					}
					?>
					<li class="ableblocks-hotspot__list-item">
						<span
							class="ableblocks-hotspot__list-num"
							aria-hidden="true"
							<?php if ( $ableblocks_item_color ) : ?>
							style="<?php echo esc_attr( '--ab-hotspot-marker-color:' . $ableblocks_item_color . ';' ); ?>"
							<?php endif; ?>
						><?php echo absint( $ableblocks_i + 1 ); ?></span>
						<div class="ableblocks-hotspot__list-body">
							<strong class="ableblocks-hotspot__list-title"><?php echo esc_html( $ableblocks_item_title ); ?></strong>
							<?php if ( '' !== $ableblocks_item_desc ) : ?>
								<span class="ableblocks-hotspot__list-desc"><?php echo wp_kses( nl2br( $ableblocks_item_desc ), $ableblocks_desc_tags ); ?></span>
							<?php endif; ?>
							<?php if ( '' !== $ableblocks_item_url && '' !== $ableblocks_item_text ) : ?>
								<a class="ableblocks-hotspot__list-link" href="<?php echo esc_url( $ableblocks_item_url ); ?>"><?php echo esc_html( $ableblocks_item_text ); ?></a>
							<?php endif; ?>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
	<?php endif; ?>

	<div
		class="ableblocks-hotspot__lightbox"
		role="dialog"
		aria-modal="true"
		aria-label="<?php esc_attr_e( 'Enlarged image', 'rayetun-accessible-blocks' ); ?>"
		data-wp-bind--hidden="!state.lightboxOpen"
		data-wp-on--click="actions.closeLightbox"
		hidden
	>
		<img class="ableblocks-hotspot__lightbox-img" data-wp-bind--src="state.lightboxSrc" data-wp-bind--alt="state.lightboxAlt" data-wp-on--click="actions.stop" alt="" />
		<button type="button" class="ableblocks-hotspot__lightbox-close" data-wp-on--click="actions.closeLightbox" aria-label="<?php esc_attr_e( 'Close', 'rayetun-accessible-blocks' ); ?>">&times;</button>
	</div>
</figure>
