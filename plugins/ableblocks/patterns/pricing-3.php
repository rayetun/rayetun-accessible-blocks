<?php
/**
 * Title: Pricing, three plans
 * Slug: ableblocks/pricing-3
 * Categories: ableblocks
 * Block Types: ableblocks/pricing-table
 * Description: A three-column pricing table with a monthly/annual toggle and the middle plan featured.
 * Keywords: pricing, plans, table, subscription
 * Viewport Width: 1200
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/pricing-table {"ariaLabel":"Pricing plans"} -->
<!-- wp:ableblocks/pricing-plan {"name":"Starter","priceMonthly":"$0","priceAnnual":"$0","ctaLabel":"Get started","ctaUrl":"#"} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>All accessible blocks</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Community support</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>One site</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->

<!-- wp:ableblocks/pricing-plan {"name":"Pro","priceMonthly":"$9","priceAnnual":"$90","ctaLabel":"Choose Pro","ctaUrl":"#","featured":true} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>Everything in Starter</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Priority support</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Up to five sites</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->

<!-- wp:ableblocks/pricing-plan {"name":"Agency","priceMonthly":"$29","priceAnnual":"$290","ctaLabel":"Choose Agency","ctaUrl":"#"} -->
<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>Everything in Pro</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Unlimited sites</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Onboarding call</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->
<!-- /wp:ableblocks/pricing-plan -->
<!-- /wp:ableblocks/pricing-table -->
