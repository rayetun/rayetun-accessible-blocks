<?php
/**
 * Title: Countdown promo banner
 * Slug: ableblocks/countdown-promo
 * Categories: ableblocks
 * Block Types: ableblocks/countdown
 * Description: A centered, dark promo banner with a solid-style countdown and a call-to-action button.
 * Keywords: countdown, timer, sale, promo, banner, cta
 * Viewport Width: 1100
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:group {"align":"wide","style":{"color":{"background":"#0f172a"},"spacing":{"padding":{"top":"3.5rem","bottom":"3.5rem","left":"1.5rem","right":"1.5rem"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide has-background" style="background-color:#0f172a;padding-top:3.5rem;padding-right:1.5rem;padding-bottom:3.5rem;padding-left:1.5rem"><!-- wp:heading {"textAlign":"center","style":{"color":{"text":"#ffffff"}}} -->
<h2 class="wp-block-heading has-text-align-center has-text-color" style="color:#ffffff">The launch sale ends soon</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"align":"center","style":{"color":{"text":"#cbd5e1"}}} -->
<p class="has-text-align-center has-text-color" style="color:#cbd5e1">Lock in the launch price before the timer hits zero. Set your own deadline in the Countdown block’s settings.</p>
<!-- /wp:paragraph -->

<!-- wp:ableblocks/countdown {"targetDate":"2030-01-01T00:00:00","preset":"solid","size":"large","accentColor":"#4338ca"} /-->

<!-- wp:buttons {"layout":{"type":"flex","justifyContent":"center"}} -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#">Claim the offer</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
