<?php
/**
 * Testimonials (grid/carousel of Testimonial items) front-end render.
 *
 * A thin caller of the shared collection renderer; the accessibility contract
 * lives in AbleBlocks_Collection and docs/acr/testimonials.md.
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the Testimonial items).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ableblocks_html = AbleBlocks_Collection::render(
	$attributes,
	$content,
	'ableblocks/testimonials',
	array(
		'default'    => __( 'Testimonials', 'rayetun-accessible-blocks' ),
		'prev'       => __( 'Previous testimonials', 'rayetun-accessible-blocks' ),
		'next'       => __( 'Next testimonials', 'rayetun-accessible-blocks' ),
		'item_class' => 'ableblocks-testimonials',
	)
);

echo $ableblocks_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- render() returns HTML assembled from escaped parts and core-sanitized inner blocks.
