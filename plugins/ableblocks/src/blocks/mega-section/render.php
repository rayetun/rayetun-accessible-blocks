<?php
/**
 * Mega Menu Section — front-end render.
 *
 * Renders ONLY the pane. The rail button that selects it is built by the parent
 * (blocks/mega-menu/render.php), because a tablist has to own its tabs: they
 * must be children of the element with role="tablist", not scattered next to
 * the panes they control. Splitting the two here would mean reaching for
 * aria-owns, which is exactly the kind of fragile indirection this plugin
 * exists to avoid.
 *
 * The parent also injects this wrapper's id, role, aria-labelledby and initial
 * `hidden` state (via WP_HTML_Tag_Processor) once it knows each section's
 * index — the same attribute-injection approach as the Motion extension.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (the pane's content).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<div class="ableblocks-mega-menu__pane">
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- inner blocks, already rendered by core. ?>
</div>
