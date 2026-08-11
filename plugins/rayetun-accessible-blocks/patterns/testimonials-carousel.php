<?php
/**
 * Title: Testimonials carousel
 * Slug: ableblocks/testimonials-carousel
 * Categories: ableblocks
 * Block Types: ableblocks/testimonials
 * Description: One large quote per view, on an accessible carousel with side arrows and dot controls.
 * Keywords: testimonials, reviews, quotes, carousel, social proof
 * Viewport Width: 900
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/testimonials {"layout":"carousel","perViewDesktop":1,"perViewTablet":1,"label":"What customers say","navPosition":"sides","navSize":"medium"} -->
<!-- wp:ableblocks/testimonial {"quote":"It replaced three plugins and got us through an accessibility audit for the first time. The team stopped dreading the word “WCAG”.","authorName":"Jordan Lee","authorRole":"Product Manager, Northwind","avatarUrl":"<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/avatar-1.svg' ); ?>","rating":5,"preset":"quote"} /-->

<!-- wp:ableblocks/testimonial {"quote":"Every block works with a keyboard and a screen reader out of the box. I have never been able to say that about a block library.","authorName":"Priya Nair","authorRole":"Accessibility Lead, Lumen","avatarUrl":"<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/avatar-2.svg' ); ?>","rating":5,"preset":"quote"} /-->

<!-- wp:ableblocks/testimonial {"quote":"Setup took minutes and the dashboard told us exactly what to fix. Our audit score went from red to green in an afternoon.","authorName":"Sam Rivera","authorRole":"Founder, Cedar \u0026 Co.","avatarUrl":"<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/avatar-3.svg' ); ?>","rating":5,"preset":"quote"} /-->
<!-- /wp:ableblocks/testimonials -->
