<?php
/**
 * Title: Navigation with mega menu
 * Slug: ableblocks/mega-menu-nav
 * Categories: ableblocks
 * Block Types: ableblocks/mega-menu
 * Description: A navigation bar with a Products mega menu — a three-column panel of links that opens accessibly.
 * Keywords: navigation, menu, mega menu, header, dropdown
 * Viewport Width: 1200
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:navigation -->
<!-- wp:navigation-link {"label":"Home","url":"#"} /-->

<!-- wp:ableblocks/mega-menu {"label":"Products","panelWidth":"wide"} -->
<!-- wp:columns -->
<div class="wp-block-columns"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Platform</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">Analytics</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Automation</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Integrations</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Solutions</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">For teams</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">For agencies</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Enterprise</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Resources</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><a href="#">Documentation</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Guides</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="#">Support</a></li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
<!-- /wp:ableblocks/mega-menu -->

<!-- wp:navigation-link {"label":"Pricing","url":"#"} /-->

<!-- wp:navigation-link {"label":"Contact","url":"#"} /-->
<!-- /wp:navigation -->
