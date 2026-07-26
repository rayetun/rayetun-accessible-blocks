<?php
/**
 * Title: Article with contents
 * Slug: ableblocks/toc-article
 * Categories: ableblocks
 * Block Types: ableblocks/table-of-contents
 * Description: A Table of Contents followed by article headings — the contents build themselves as you write.
 * Keywords: table of contents, toc, article, navigation
 * Viewport Width: 900
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/table-of-contents /-->

<!-- wp:heading -->
<h2 class="wp-block-heading">Introduction</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Start your article here. The Table of Contents above builds itself from these headings and updates as you write.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Getting started</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Add your content under each heading. Every heading becomes an anchored, keyboard-reachable entry in the contents.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Wrapping up</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Close out the article. Readers can jump straight to any section from the contents list.</p>
<!-- /wp:paragraph -->
