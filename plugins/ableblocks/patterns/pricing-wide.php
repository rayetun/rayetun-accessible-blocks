<?php
/**
 * Title: Pricing, three plans
 * Slug: ableblocks/pricing-wide
 * Categories: ableblocks
 * Block Types: ableblocks/pricing-table
 * Description: A wide, three-column pricing table with a monthly/annual toggle and the middle plan featured.
 * Keywords: pricing, plans, table, subscription, columns
 * Viewport Width: 1300
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/pricing-table {"ariaLabel":"Pricing plans","align":"wide"} -->
<!-- wp:ableblocks/pricing-plan {"name":"Starter","priceMonthly":"$0","priceAnnual":"$0","ctaLabel":"Get started","ctaUrl":"#"} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">All accessible blocks</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Community support</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">One site</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->

<!-- wp:ableblocks/pricing-plan {"name":"Pro","priceMonthly":"$9","priceAnnual":"$90","ctaLabel":"Choose Pro","ctaUrl":"#","featured":true} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">Everything in Starter</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Priority support</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Up to five sites</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Accessibility reports</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->

<!-- wp:ableblocks/pricing-plan {"name":"Agency","priceMonthly":"$29","priceAnnual":"$290","ctaLabel":"Choose Agency","ctaUrl":"#"} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">Everything in Pro</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Unlimited sites</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Onboarding call</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">White-glove support</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->
<!-- /wp:ableblocks/pricing-table -->
