<?php
/**
 * Menu Item block front-end render.
 *
 * A11y contract (see docs/acr/menu.md):
 * - Leaf item  → a real <a> (1.3.1). Marked aria-current="page" when it points
 *   at the current URL (best-practice for 2.4.8 / 4.1.2).
 * - Submenu parent → APG Disclosure Navigation: the label link (or a button
 *   when there is no URL) plus a dedicated toggle <button> carrying
 *   aria-expanded + aria-controls (4.1.2). The submenu <ul> is hidden with the
 *   `hidden` attribute so assistive tech matches the visual state (1.4.13).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered child menu-items (the submenu list items).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_label = isset( $attributes['label'] ) ? $attributes['label'] : '';
$ableblocks_url   = isset( $attributes['url'] ) ? $attributes['url'] : '';
$ableblocks_new   = ! empty( $attributes['opensInNewTab'] );

$ableblocks_has_submenu = isset( $block->inner_blocks ) && count( $block->inner_blocks ) > 0;
$ableblocks_submenu_id  = wp_unique_id( 'ableblocks-submenu-' );

// Nothing to render without a label.
if ( '' === trim( wp_strip_all_tags( $ableblocks_label ) ) ) {
	return '';
}

// aria-current: match the item URL's path against the current request path.
$ableblocks_is_current = false;
if ( '' !== $ableblocks_url ) {
	$ableblocks_current_path = untrailingslashit(
		(string) wp_parse_url( home_url( add_query_arg( array() ) ), PHP_URL_PATH )
	);
	$ableblocks_link_path = untrailingslashit(
		(string) wp_parse_url( $ableblocks_url, PHP_URL_PATH )
	);
	$ableblocks_is_current = ( '' !== $ableblocks_link_path && $ableblocks_current_path === $ableblocks_link_path );
}

$ableblocks_current_attr = $ableblocks_is_current ? ' aria-current="page"' : '';
$ableblocks_target_attr  = $ableblocks_new ? ' target="_blank" rel="noreferrer noopener"' : '';

// Submenu parents carry their own interactivity context + handlers.
$ableblocks_li_class      = 'ableblocks-menu__item' . ( $ableblocks_has_submenu ? ' has-submenu' : '' );
$ableblocks_li_directives = '';
if ( $ableblocks_has_submenu ) {
	$ableblocks_li_directives =
		' data-wp-on--keydown="actions.onItemKeydown"'
		. ' data-wp-on--focusout="actions.onItemFocusout"'
		. ' data-wp-on--mouseenter="actions.openOnHover"'
		. ' data-wp-on--mouseleave="actions.closeOnHover"'
		. ' ' . wp_interactivity_data_wp_context( array( 'isSubmenuOpen' => false ) );
}
?>
<li class="<?php echo esc_attr( $ableblocks_li_class ); ?>"<?php echo $ableblocks_li_directives; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Directives are static strings and pre-escaped context. ?>>
	<span class="ableblocks-menu__item-row">
		<?php if ( '' !== $ableblocks_url ) : ?>
			<a
				class="ableblocks-menu__link"
				href="<?php echo esc_url( $ableblocks_url ); ?>"
				<?php echo $ableblocks_current_attr . $ableblocks_target_attr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static attribute strings built above. ?>
			><?php echo wp_kses_post( $ableblocks_label ); ?></a>

			<?php if ( $ableblocks_has_submenu ) : ?>
				<button
					type="button"
					class="ableblocks-menu__submenu-toggle"
					aria-controls="<?php echo esc_attr( $ableblocks_submenu_id ); ?>"
					aria-expanded="false"
					<?php /* translators: %s: menu item label. */ ?>
					aria-label="<?php echo esc_attr( sprintf( __( 'Show submenu for %s', 'ableblocks' ), wp_strip_all_tags( $ableblocks_label ) ) ); ?>"
					data-wp-bind--aria-expanded="context.isSubmenuOpen"
					data-wp-on--click="actions.toggleSubmenu"
				>
					<span class="ableblocks-menu__chevron" aria-hidden="true"></span>
				</button>
			<?php endif; ?>

		<?php elseif ( $ableblocks_has_submenu ) : ?>
			<button
				type="button"
				class="ableblocks-menu__link ableblocks-menu__submenu-toggle"
				aria-controls="<?php echo esc_attr( $ableblocks_submenu_id ); ?>"
				aria-expanded="false"
				data-wp-bind--aria-expanded="state.isSubmenuOpen"
				data-wp-on--click="actions.toggleSubmenu"
			>
				<?php echo wp_kses_post( $ableblocks_label ); ?>
				<span class="ableblocks-menu__chevron" aria-hidden="true"></span>
			</button>

		<?php else : ?>
			<span class="ableblocks-menu__link"><?php echo wp_kses_post( $ableblocks_label ); ?></span>
		<?php endif; ?>
	</span>

	<?php if ( $ableblocks_has_submenu ) : ?>
		<ul
			id="<?php echo esc_attr( $ableblocks_submenu_id ); ?>"
			class="ableblocks-menu__submenu"
			role="list"
			hidden
			data-wp-bind--hidden="!context.isSubmenuOpen"
		>
			<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered child menu-items, sanitized by core on save. ?>
		</ul>
	<?php endif; ?>
</li>
