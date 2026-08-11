<?php
/**
 * Products (grid/carousel of Product Cards) front-end render.
 *
 * A thin caller of the shared collection renderer; the accessibility contract
 * lives in AbleBlocks_Collection and docs/acr/product-carousel.md.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the Product Cards).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_html = AbleBlocks_Collection::render(
	$attributes,
	$content,
	'ableblocks/product-carousel',
	array(
		'default'    => __( 'Products', 'rayetun-accessible-blocks' ),
		'prev'       => __( 'Previous products', 'rayetun-accessible-blocks' ),
		'next'       => __( 'Next products', 'rayetun-accessible-blocks' ),
		'item_class' => 'ableblocks-product-carousel',
	)
);

echo $ableblocks_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- render() returns HTML assembled from escaped parts and core-sanitized inner blocks.
