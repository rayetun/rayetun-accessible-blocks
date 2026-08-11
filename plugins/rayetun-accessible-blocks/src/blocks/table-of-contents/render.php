<?php
/**
 * Table of Contents — front-end render.
 *
 * A11y contract (see docs/acr/table-of-contents.md):
 * - It is a real navigation landmark: a `<nav>` named by its visible title
 *   (via aria-labelledby) or, with no title, by an aria-label.
 * - Every linked heading has an id — assigned server-side by AbleBlocks_TOC for
 *   any heading the author didn't anchor — so the links always resolve.
 * - The list is flat with visual indentation, not deeply nested `<ul>`s: quicker
 *   to move through with a screen reader, hierarchy shown visually, and the
 *   heading levels already convey structure to assistive tech.
 * - Collapsible mode uses a native `<details>`/`<summary>`, so the toggle is a
 *   real disclosure button with no ARIA of our own.
 * - On click the view module moves focus to the target heading (not just the
 *   scroll) and honours prefers-reduced-motion.
 *
 * With no headings in range there is nothing to list, so it renders nothing.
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

$ableblocks_min = isset( $attributes['minLevel'] ) ? (int) $attributes['minLevel'] : 2;
$ableblocks_max = isset( $attributes['maxLevel'] ) ? (int) $attributes['maxLevel'] : 6;
if ( $ableblocks_min > $ableblocks_max ) {
	$ableblocks_tmp = $ableblocks_min;
	$ableblocks_min = $ableblocks_max;
	$ableblocks_max = $ableblocks_tmp;
}

// Keep only headings with text, within the chosen level range.
$ableblocks_items = array_values(
	array_filter(
		AbleBlocks_TOC::items(),
		static function ( $item ) use ( $ableblocks_min, $ableblocks_max ) {
			return ! $item['empty']
				&& $item['level'] >= $ableblocks_min
				&& $item['level'] <= $ableblocks_max;
		}
	)
);

// Nothing to list — render nothing.
if ( empty( $ableblocks_items ) ) {
	return;
}

$ableblocks_title = isset( $attributes['title'] ) ? trim( $attributes['title'] ) : '';

$ableblocks_preset_in = isset( $attributes['preset'] ) ? $attributes['preset'] : 'card';
$ableblocks_preset    = in_array( $ableblocks_preset_in, array( 'card', 'bordered', 'plain' ), true ) ? $ableblocks_preset_in : 'card';

$ableblocks_marker_in = isset( $attributes['marker'] ) ? $attributes['marker'] : 'none';
$ableblocks_marker    = in_array( $ableblocks_marker_in, array( 'none', 'bullet', 'number' ), true ) ? $ableblocks_marker_in : 'none';
$ableblocks_list_tag  = 'number' === $ableblocks_marker ? 'ol' : 'ul';

$ableblocks_collapsible = ! empty( $attributes['collapsible'] );
$ableblocks_sticky      = ! empty( $attributes['sticky'] );

// Accent colour: a hex, a theme colour var, or an rgb/hsl string; anything else
// is ignored (falls back to the stylesheet default).
$ableblocks_accent_in = isset( $attributes['accentColor'] ) ? trim( $attributes['accentColor'] ) : '';
$ableblocks_accent    = '';
if ( '' !== $ableblocks_accent_in ) {
	if (
		preg_match( '/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $ableblocks_accent_in )
		|| preg_match( '/^var\(--[a-z0-9-]+\)$/i', $ableblocks_accent_in )
		|| preg_match( '/^(rgb|rgba|hsl|hsla)\([0-9.,%\s\/]+\)$/i', $ableblocks_accent_in )
	) {
		$ableblocks_accent = $ableblocks_accent_in;
	}
}

$ableblocks_classes = 'ableblocks-toc is-preset-' . $ableblocks_preset . ' is-marker-' . $ableblocks_marker;
if ( $ableblocks_sticky ) {
	$ableblocks_classes .= ' is-sticky';
}

$ableblocks_wrapper = get_block_wrapper_attributes(
	array(
		'class' => $ableblocks_classes,
		'style' => '' !== $ableblocks_accent ? '--ab-toc-accent:' . $ableblocks_accent . ';' : '',
	)
);

// The title id names the nav. In collapsible mode the summary carries it and
// always has text (falling back to a default), so the toggle is labelled too.
$ableblocks_title_id   = wp_unique_id( 'ableblocks-toc-title-' );
$ableblocks_title_text = '' !== $ableblocks_title ? $ableblocks_title : __( 'Contents', 'rayetun-accessible-blocks' );

$ableblocks_has_named_title = $ableblocks_collapsible || '' !== $ableblocks_title;
$ableblocks_nav_attrs       = $ableblocks_has_named_title
	? 'aria-labelledby="' . esc_attr( $ableblocks_title_id ) . '"'
	: 'aria-label="' . esc_attr__( 'Table of contents', 'rayetun-accessible-blocks' ) . '"';

/**
 * Render the list of links.
 *
 * @return void
 */
$ableblocks_render_list = static function () use ( $ableblocks_items, $ableblocks_list_tag, $ableblocks_min ) {
	?>
	<<?php echo esc_attr( $ableblocks_list_tag ); ?> class="ableblocks-toc__list">
		<?php foreach ( $ableblocks_items as $ableblocks_item ) : ?>
			<li
				class="ableblocks-toc__item"
				style="--ab-toc-depth:<?php echo esc_attr( (string) ( $ableblocks_item['level'] - $ableblocks_min ) ); ?>"
			>
				<a
					class="ableblocks-toc__link"
					href="#<?php echo esc_attr( $ableblocks_item['id'] ); ?>"
					data-ableblocks-toc-target="<?php echo esc_attr( $ableblocks_item['id'] ); ?>"
				><?php echo esc_html( $ableblocks_item['text'] ); ?></a>
			</li>
		<?php endforeach; ?>
	</<?php echo esc_attr( $ableblocks_list_tag ); ?>>
	<?php
};
?>
<nav
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	<?php echo $ableblocks_nav_attrs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static attribute string built from esc_attr() above. ?>
>
	<?php if ( $ableblocks_collapsible ) : ?>
		<details class="ableblocks-toc__details" open>
			<summary class="ableblocks-toc__summary" id="<?php echo esc_attr( $ableblocks_title_id ); ?>">
				<span class="ableblocks-toc__title-text"><?php echo esc_html( $ableblocks_title_text ); ?></span>
			</summary>
			<?php $ableblocks_render_list(); ?>
		</details>
	<?php else : ?>
		<?php if ( '' !== $ableblocks_title ) : ?>
			<p class="ableblocks-toc__title" id="<?php echo esc_attr( $ableblocks_title_id ); ?>"><?php echo esc_html( $ableblocks_title ); ?></p>
		<?php endif; ?>
		<?php $ableblocks_render_list(); ?>
	<?php endif; ?>
</nav>
