<?php
/**
 * Title: Image carousel
 * Slug: ableblocks/image-carousel
 * Categories: ableblocks
 * Block Types: ableblocks/slider
 * Description: An image carousel that shows three slides per view on desktop, two on tablet, one on mobile, with arrows on the sides. Swap in your own images.
 * Keywords: slider, carousel, gallery, images, slideshow
 * Viewport Width: 1200
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/slider {"align":"wide","perViewDesktop":3,"perViewTablet":2,"label":"Product gallery","navPosition":"sides"} -->
<!-- wp:ableblocks/slide -->
<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner"><!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/carousel-1.svg' ); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:ableblocks/slide -->

<!-- wp:ableblocks/slide -->
<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner"><!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/carousel-2.svg' ); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:ableblocks/slide -->

<!-- wp:ableblocks/slide -->
<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner"><!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/carousel-3.svg' ); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:ableblocks/slide -->

<!-- wp:ableblocks/slide -->
<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner"><!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/carousel-4.svg' ); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:ableblocks/slide -->

<!-- wp:ableblocks/slide -->
<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner"><!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/carousel-5.svg' ); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:ableblocks/slide -->
<!-- /wp:ableblocks/slider -->
