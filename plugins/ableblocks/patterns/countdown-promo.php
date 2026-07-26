<?php
/**
 * Title: Countdown promo section
 * Slug: ableblocks/countdown-promo
 * Categories: ableblocks
 * Block Types: ableblocks/countdown
 * Description: A promo section: a heading, a line of copy, an accessible countdown, and a call-to-action button.
 * Keywords: countdown, timer, sale, promo, cta
 * Viewport Width: 800
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:group {"layout":{"type":"constrained"}} -->
<div class="wp-block-group"><!-- wp:heading -->
<h2 class="wp-block-heading">The sale ends soon</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Grab it before the timer runs out. Edit the target date in the Countdown block’s settings.</p>
<!-- /wp:paragraph -->

<!-- wp:ableblocks/countdown {"targetDate":"2030-01-01T00:00:00"} /-->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#">Shop the sale</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
