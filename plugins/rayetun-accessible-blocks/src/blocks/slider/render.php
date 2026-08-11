<?php
/**
 * Slider (carousel of arbitrary-content slides) front-end render.
 *
 * A thin caller of the shared collection renderer — the same engine that powers
 * Products and Testimonials — so the carousel, per-view sizing, arrows, dots,
 * and the autoplay pause button are assembled in exactly one place. Each slide
 * is an `ableblocks/slide` (an InnerBlocks wrapper), so a slide can hold any
 * blocks. The accessibility contract lives in AbleBlocks_Collection and
 * docs/acr/slider.md: a real keyboard-scrollable region, not a rotator, and
 * autoplay always ships a pause button (WCAG 2.2.2).
 *
 * @package AbleBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks markup (the slides).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// A slider is always a carousel (the collection engine also does grids for the
// content blocks; here we fix it, so per-view means "slides visible at once").
$ableblocks_attrs           = $attributes;
$ableblocks_attrs['layout'] = 'carousel';

$ableblocks_html = AbleBlocks_Collection::render(
	$ableblocks_attrs,
	$content,
	'ableblocks/slider',
	array(
		'default'    => __( 'Carousel', 'rayetun-accessible-blocks' ),
		'prev'       => __( 'Previous slides', 'rayetun-accessible-blocks' ),
		'next'       => __( 'Next slides', 'rayetun-accessible-blocks' ),
		'item_class' => 'ableblocks-slider',
	)
);

echo $ableblocks_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- render() returns HTML assembled from escaped parts and core-sanitized inner blocks.
