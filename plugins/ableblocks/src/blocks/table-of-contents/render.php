<?php
/**
 * Table of Contents — front-end render.
 *
 * A11y contract (see docs/acr/table-of-contents.md):
 * - It is a real navigation landmark: a `<nav>` named by its visible title
 *   (via aria-labelledby) or, with no title, by an aria-label. So a
 *   screen-reader user can jump to it and knows what it is.
 * - Every linked heading has an id — assigned server-side by AbleBlocks_TOC for
 *   any heading the author didn't anchor — so the links always resolve.
 * - The list is flat with visual indentation, not deeply nested `<ul>`s. A flat
 *   list of N links is quicker to move through with a screen reader than nested
 *   lists, and the indent carries the hierarchy visually; the heading levels
 *   themselves already convey structure to assistive tech.
 * - On click the view module moves focus to the target heading (not just the
 *   scroll), so a keyboard user lands in the section, and honours
 *   prefers-reduced-motion for the scroll.
 *
 * With no headings in range there is nothing to list, so it renders nothing (the
 * editor's checker points this out to the author).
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

$ableblocks_title   = isset( $attributes['title'] ) ? trim( $attributes['title'] ) : '';
$ableblocks_ordered = ! empty( $attributes['ordered'] );
$ableblocks_list    = $ableblocks_ordered ? 'ol' : 'ul';

$ableblocks_title_id = '' !== $ableblocks_title ? wp_unique_id( 'ableblocks-toc-title-' ) : '';

$ableblocks_nav_attrs = '' !== $ableblocks_title
	? 'aria-labelledby="' . esc_attr( $ableblocks_title_id ) . '"'
	: 'aria-label="' . esc_attr__( 'Table of contents', 'ableblocks' ) . '"';

$ableblocks_wrapper = get_block_wrapper_attributes( array( 'class' => 'ableblocks-toc' ) );
?>
<nav
	<?php echo $ableblocks_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() output is pre-escaped by core. ?>
	<?php echo $ableblocks_nav_attrs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static attribute string built from esc_attr() above. ?>
>
	<?php if ( '' !== $ableblocks_title ) : ?>
		<p class="ableblocks-toc__title" id="<?php echo esc_attr( $ableblocks_title_id ); ?>"><?php echo esc_html( $ableblocks_title ); ?></p>
	<?php endif; ?>

	<<?php echo esc_attr( $ableblocks_list ); ?> class="ableblocks-toc__list">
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
	</<?php echo esc_attr( $ableblocks_list ); ?>>
</nav>
