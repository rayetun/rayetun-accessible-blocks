<?php
/**
 * Demo seed for RayEtun Accessibility Toolkit (slug rayetun-accessible-blocks).
 *
 * One file, two targets:
 *   - the WordPress.org Live Preview: tools/build-blueprint.php embeds this file
 *     in a Playground runPHP step (a logged-in admin in a sandbox);
 *   - the public demo site, https://accessible-blocks.rayetun.com, through the
 *     one-off setup plugin next to this file, which defines
 *     ABLEBLOCKS_DEMO_PUBLIC as true before requiring it.
 *
 * It builds one landing page from the plugin's own blocks (core blocks only for
 * layout), six posts for the Query Grid, the site header with a Mega Menu, and
 * the footer. In the Live Preview only, it also adds a clearly labelled example
 * page with real accessibility problems, so the first scan finds something.
 *
 * Rules: idempotent, never fatal, uses the plugin's own API, stores https URLs.
 * Closures, not functions, so requiring the file twice can never redeclare.
 *
 * Not shipped in the plugin zip (tools/ is outside the plugin folder).
 *
 * @package RayEtunAccessibleBlocks
 */

// phpcs:disable WordPress.WP.AlternativeFunctions, WordPress.PHP.NoSilencedErrors

if ( ! defined( 'ABSPATH' ) ) {
	require_once '/wordpress/wp-load.php';
}

if ( get_option( 'ableblocks_demo_seeded' ) ) {
	return;
}

if ( ! class_exists( 'AbleBlocks' ) || ! class_exists( 'AbleBlocks_Scan_Store' ) ) {
	return;
}

require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';

// The activation hook may not have run (Playground installs, then this runs).
AbleBlocks_Scan_Store::install();
update_option( AbleBlocks_Scan_Store::SCHEMA_OPTION, AbleBlocks_Scan_Store::SCHEMA_VERSION );

// runPHP has no logged-in user; the markup below needs unfiltered_html.
$ab_admins = get_users(
	array(
		'role'    => 'administrator',
		'number'  => 1,
		'orderby' => 'ID',
		'fields'  => 'ID',
	)
);
$ab_admin  = $ab_admins ? (int) $ab_admins[0] : 1;
if ( ! current_user_can( 'unfiltered_html' ) ) {
	wp_set_current_user( $ab_admin );
}

$ab_public = defined( 'ABLEBLOCKS_DEMO_PUBLIC' ) && ABLEBLOCKS_DEMO_PUBLIC;

$ab_https = function ( $url ) {
	return set_url_scheme( $url, 'https' );
};

$ab_wporg   = 'https://wordpress.org/plugins/rayetun-accessible-blocks/';
$ab_preview = 'https://wordpress.org/plugins/rayetun-accessible-blocks/?preview=1';
$ab_demo    = 'https://accessible-blocks.rayetun.com/';
$ab_support = 'https://wordpress.org/support/plugin/rayetun-accessible-blocks/';
$ab_github  = 'https://github.com/rayetun/rayetun-accessible-blocks';
$ab_acr     = 'https://github.com/rayetun/rayetun-accessible-blocks/tree/main/docs/acr';
$ab_raw     = 'https://raw.githubusercontent.com/rayetun/rayetun-accessible-blocks/main/';
$ab_dash    = $ab_https( admin_url( 'admin.php?page=ableblocks-accessibility' ) );
$ab_home    = $ab_https( home_url( '/' ) );
$ab_assets  = $ab_https( ABLEBLOCKS_URL . 'assets/patterns/' );

$ab_esc = function ( $text ) {
	return esc_html( $text );
};

/*
 * ---------------------------------------------------------------------------
 * Media: CC0 photos from the WordPress Photo Directory, sideloaded once.
 * ---------------------------------------------------------------------------
 */

$ab_photos = array(
	'hero'         => array( 'https://pd.w.org/2024/02/61365be1f7622bef3.04175582-1536x1152.jpg', 'A monitor showing code on a desk, with a keyboard, a small plant and two candles' ),
	'chair-view'   => array( 'https://pd.w.org/2026/12/1896b0fae31c41355.67101293-1536x1152.jpg', 'A carved wooden chair on a hilltop, looking out over green hills under a blue sky with white clouds' ),
	'tea-hills'    => array( 'https://pd.w.org/2026/12/3166b18119d92ee77.24262023-1536x1152.jpg', 'A dirt path running along a ridge between rows of green tea bushes, with mountains in the distance' ),
	'river'        => array( 'https://pd.w.org/2026/12/8246b16402d865192.46314489-1536x1027.jpg', 'A calm river winding through a dense pine forest under a pale sky' ),
	'valencia'     => array( 'https://pd.w.org/2026/12/4926b133b06c614c5.69322650-1536x1152.jpg', 'The white ribbed facade of the science museum in Valencia, reflected in a long blue pool' ),
	'naha'         => array( 'https://pd.w.org/2026/11/1606b0c046f1f9a33.59737357-1536x864.jpg', 'Naha city in Okinawa seen from a green hilltop under a cloudy sky' ),
	'headphones'   => array( 'https://pd.w.org/2025/07/46568790890a71620.74263795-768x432.jpeg', 'Black over-ear headphones resting on a desk' ),
	'mug'          => array( 'https://pd.w.org/2026/05/5836a0b368991c1b5.56232849-768x576.jpg', 'A pale ceramic mug with a crackle glaze on a matching wavy saucer' ),
	'hanging-lamp' => array( 'https://pd.w.org/2026/12/6766b10ff4d5c3a39.12152206-768x576.jpeg', 'A black pendant lamp with cut-out diamond shapes, glowing warm gold' ),
	'notebooks'    => array( 'https://pd.w.org/2025/08/54368a4c048cb9933.51167001-768x432.jpg', 'A pile of handmade notebooks with colourful printed covers' ),
	'pots'         => array( 'https://pd.w.org/2026/07/7256a58a4feb8e1e9.43578409-768x432.jpeg', 'Clay jars hand-painted with pink, blue and green swirls' ),
	'laptop-notes' => array( 'https://pd.w.org/2026/06/8116a1d3f14bbb0c6.75284255-768x576.jpg', 'A pen and a pad of peach sticky notes on a laptop keyboard' ),
	'lamps'        => array( 'https://pd.w.org/2026/10/9566aceb872a93846.20428024-768x576.jpg', 'A lounge with four lit brass table lamps in a row of arched wall niches' ),
	'coffee'       => array( 'https://pd.w.org/2026/12/2166b0e9588a4a220.00250250-768x432.jpg', 'A cup of frothy coffee on a saucer with a chocolate chip cookie' ),
	'garden'       => array( 'https://pd.w.org/2026/11/5606b044828cd4827.45622760-768x432.jpeg', 'Yellow chairs and round tables on a garden terrace surrounded by tall plants' ),
	// Left without alt text on purpose, so the Alt Text screen has work to show.
	'workspace'    => array( 'https://pd.w.org/2026/09/9296aa8112af09ca1.23256538-768x432.jpg', '' ),
	'desk'         => array( 'https://pd.w.org/2026/01/19869638f84a409e2.56329622-768x576.jpg', '' ),
	'laptop'       => array( 'https://pd.w.org/2025/02/20567bcef79d676f2.93188818-768x432.jpeg', '' ),
);

$ab_media_map = get_option( 'ableblocks_demo_media', array() );

$ab_remember = function ( $key, $id ) use ( &$ab_media_map ) {
	$ab_media_map[ $key ] = (int) $id;
	update_option( 'ableblocks_demo_media', $ab_media_map, false );
};

$ab_known = function ( $key ) use ( &$ab_media_map ) {
	if ( ! empty( $ab_media_map[ $key ] ) && get_post( (int) $ab_media_map[ $key ] ) ) {
		return (int) $ab_media_map[ $key ];
	}
	return 0;
};

// Download a file and make it an attachment. Returns 0 on any failure.
$ab_sideload = function ( $key, $url, $alt, $title = '' ) use ( $ab_known, $ab_remember ) {
	$id = $ab_known( $key );
	if ( $id ) {
		return $id;
	}

	$tmp = download_url( $url, 45 );
	if ( is_wp_error( $tmp ) ) {
		return 0;
	}

	$ext  = strtolower( pathinfo( (string) wp_parse_url( $url, PHP_URL_PATH ), PATHINFO_EXTENSION ) );
	$ext  = in_array( $ext, array( 'jpg', 'jpeg', 'png' ), true ) ? $ext : 'jpg';
	$file = array(
		'name'     => 'demo-' . $key . '.' . $ext,
		'tmp_name' => $tmp,
	);

	$id = media_handle_sideload( $file, 0, $title ? $title : null );
	if ( is_wp_error( $id ) ) {
		@unlink( $tmp );
		return 0;
	}

	if ( '' !== $alt ) {
		update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	}

	$ab_remember( $key, $id );
	return (int) $id;
};

$ab_photo = function ( $key ) use ( $ab_photos, $ab_sideload ) {
	if ( ! isset( $ab_photos[ $key ] ) ) {
		return 0;
	}
	return $ab_sideload( $key, $ab_photos[ $key ][0], $ab_photos[ $key ][1] );
};

$ab_url = function ( $id, $size = 'large' ) use ( $ab_https ) {
	$url = $id ? wp_get_attachment_image_url( $id, $size ) : '';
	return $url ? $ab_https( $url ) : '';
};

$ab_alt = function ( $key ) use ( $ab_photos ) {
	return isset( $ab_photos[ $key ] ) ? $ab_photos[ $key ][1] : '';
};

// A black-and-white copy of a photo, for Before/After (GD, no second download).
$ab_grey = function ( $src_id ) use ( $ab_known, $ab_remember ) {
	$id = $ab_known( 'chair-view-grey' );
	if ( $id ) {
		return $id;
	}
	if ( ! $src_id || ! function_exists( 'imagecreatefromjpeg' ) ) {
		return 0;
	}
	$path = get_attached_file( $src_id );
	$im   = $path ? @imagecreatefromjpeg( $path ) : false;
	if ( ! $im ) {
		return 0;
	}
	imagefilter( $im, IMG_FILTER_GRAYSCALE );
	imagefilter( $im, IMG_FILTER_CONTRAST, -10 );
	$tmp = wp_tempnam( 'demo-grey.jpg' );
	imagejpeg( $im, $tmp, 84 );
	imagedestroy( $im );

	$id = media_handle_sideload(
		array(
			'name'     => 'demo-chair-view-black-and-white.jpg',
			'tmp_name' => $tmp,
		),
		0
	);
	if ( is_wp_error( $id ) ) {
		@unlink( $tmp );
		return 0;
	}
	update_post_meta( $id, '_wp_attachment_image_alt', 'The same hilltop view in black and white' );
	$ab_remember( 'chair-view-grey', $id );
	return (int) $id;
};

/*
 * ---------------------------------------------------------------------------
 * Block markup helpers. Core block HTML matches each block's save() output.
 * ---------------------------------------------------------------------------
 */

$ab_block = function ( $name, $attrs = array(), $inner = null ) {
	$json = empty( $attrs ) ? '' : ' ' . serialize_block_attributes( $attrs );
	if ( null === $inner ) {
		return "<!-- wp:{$name}{$json} /-->";
	}
	return "<!-- wp:{$name}{$json} -->\n{$inner}\n<!-- /wp:{$name} -->";
};

// Shared colour support: classes + inline style for text/background/link.
$ab_colors = function ( $o, &$attrs ) {
	$classes = array();
	$styles  = array();
	if ( ! empty( $o['text'] ) ) {
		$attrs['style']['color']['text'] = $o['text'];
		$classes[]                       = 'has-text-color';
		$styles[]                        = 'color:' . $o['text'];
	}
	if ( ! empty( $o['bg'] ) ) {
		$attrs['style']['color']['background'] = $o['bg'];
		$classes[]                             = 'has-background';
		$styles[]                              = 'background-color:' . $o['bg'];
	}
	if ( ! empty( $o['link'] ) ) {
		$attrs['style']['elements']['link']['color']['text'] = $o['link'];
		$classes[] = 'has-link-color';
	}
	return array( $classes, $styles );
};

$ab_padding = function ( $o, &$attrs ) {
	$styles = array();
	if ( empty( $o['pad'] ) ) {
		return $styles;
	}
	$pad = $o['pad'];
	$attrs['style']['spacing']['padding'] = $pad;
	foreach ( array( 'top', 'right', 'bottom', 'left' ) as $side ) {
		if ( isset( $pad[ $side ] ) ) {
			$styles[] = 'padding-' . $side . ':' . $pad[ $side ];
		}
	}
	return $styles;
};

$ab_attr_html = function ( $classes, $styles, $id = '' ) {
	$out = ' class="' . esc_attr( implode( ' ', array_filter( $classes ) ) ) . '"';
	if ( $styles ) {
		$out .= ' style="' . esc_attr( implode( ';', $styles ) ) . '"';
	}
	if ( '' !== $id ) {
		$out = ' id="' . esc_attr( $id ) . '"' . $out;
	}
	return $out;
};

$ab_p = function ( $html, $o = array() ) use ( $ab_block, $ab_colors, $ab_attr_html ) {
	$attrs   = array();
	$classes = array();
	if ( ! empty( $o['align'] ) ) {
		$attrs['align'] = $o['align'];
		$classes[]      = 'has-text-align-' . $o['align'];
	}
	list( $c, $s ) = $ab_colors( $o, $attrs );
	$classes       = array_merge( $classes, $c );
	if ( ! empty( $o['size'] ) ) {
		$attrs['style']['typography']['fontSize'] = $o['size'];
		$s[]                                      = 'font-size:' . $o['size'];
	}
	$tag = $classes || $s ? '<p' . $ab_attr_html( $classes, $s ) . '>' : '<p>';
	return $ab_block( 'paragraph', $attrs, $tag . $html . '</p>' );
};

$ab_h = function ( $text, $level = 2, $o = array() ) use ( $ab_block, $ab_colors, $ab_attr_html ) {
	$attrs   = array();
	$classes = array( 'wp-block-heading' );
	if ( 2 !== $level ) {
		$attrs['level'] = $level;
	}
	if ( ! empty( $o['align'] ) ) {
		$attrs['textAlign'] = $o['align'];
		$classes[]          = 'has-text-align-' . $o['align'];
	}
	list( $c, $s ) = $ab_colors( $o, $attrs );
	$classes       = array_merge( $classes, $c );
	$id            = isset( $o['anchor'] ) ? $o['anchor'] : '';
	return $ab_block( 'heading', $attrs, "<h{$level}" . $ab_attr_html( $classes, $s, $id ) . '>' . $text . "</h{$level}>" );
};

// $items: list of array( label, url, 'fill'|'outline' ). Labels are plain text.
$ab_buttons = function ( $items, $o = array() ) use ( $ab_block, $ab_colors, $ab_attr_html ) {
	$inner = array();
	foreach ( $items as $item ) {
		list( $label, $url, $kind ) = array_pad( $item, 3, 'fill' );
		$attrs   = array();
		$wrap    = array( 'wp-block-button' );
		$classes = array( 'wp-block-button__link' );
		$styles  = array();
		if ( 'outline' === $kind ) {
			$attrs['className'] = 'is-style-outline';
			$wrap[]             = 'is-style-outline';
		}
		$colors = 'outline' === $kind ? ( isset( $o['outline'] ) ? $o['outline'] : array() ) : ( isset( $o['fill'] ) ? $o['fill'] : array() );
		if ( $colors ) {
			list( $c, $s ) = $ab_colors( $colors, $attrs );
			$classes       = array_merge( $classes, $c );
			$styles        = $s;
		}
		$classes[] = 'wp-element-button';
		$inner[]   = $ab_block(
			'button',
			$attrs,
			'<div class="' . implode( ' ', $wrap ) . '"><a' . $ab_attr_html( $classes, $styles ) . ' href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></div>'
		);
	}
	$attrs = array();
	if ( ! empty( $o['justify'] ) ) {
		$attrs['layout'] = array(
			'type'           => 'flex',
			'justifyContent' => $o['justify'],
		);
	}
	return $ab_block( 'buttons', $attrs, '<div class="wp-block-buttons">' . implode( "\n\n", $inner ) . '</div>' );
};

// $o: align, bg, text, link, pad, anchor, layout ('constrained'|'flex'|'default'), extra attrs.
$ab_group = function ( $inner, $o = array() ) use ( $ab_block, $ab_colors, $ab_padding, $ab_attr_html ) {
	$attrs   = isset( $o['attrs'] ) ? $o['attrs'] : array();
	$classes = array( 'wp-block-group' );
	if ( ! empty( $o['align'] ) ) {
		$attrs['align'] = $o['align'];
		$classes[]      = 'align' . $o['align'];
	}
	list( $c, $s ) = $ab_colors( $o, $attrs );
	$classes       = array_merge( $classes, $c );
	$s             = array_merge( $s, $ab_padding( $o, $attrs ) );
	if ( ! empty( $o['radius'] ) ) {
		$attrs['style']['border']['radius'] = $o['radius'];
		$s[]                                = 'border-radius:' . $o['radius'];
	}
	$layout = isset( $o['layout'] ) ? $o['layout'] : 'constrained';
	if ( is_array( $layout ) ) {
		$attrs['layout'] = $layout;
	} elseif ( 'default' !== $layout ) {
		$attrs['layout'] = array( 'type' => $layout );
	}
	$id = isset( $o['anchor'] ) ? $o['anchor'] : '';
	return $ab_block( 'group', $attrs, '<div' . $ab_attr_html( $classes, $s, $id ) . '>' . $inner . '</div>' );
};

// $cols: list of inner markup strings, or array( 'inner' => ..., 'bg' => ..., 'pad' => ..., 'radius' => ... ).
$ab_columns = function ( $cols, $o = array() ) use ( $ab_block, $ab_colors, $ab_padding, $ab_attr_html ) {
	$inner = array();
	foreach ( $cols as $col ) {
		$col     = is_array( $col ) ? $col : array( 'inner' => $col );
		$attrs   = array();
		$classes = array( 'wp-block-column' );
		list( $c, $s ) = $ab_colors( $col, $attrs );
		$classes       = array_merge( $classes, $c );
		$s             = array_merge( $s, $ab_padding( $col, $attrs ) );
		if ( ! empty( $col['radius'] ) ) {
			$attrs['style']['border']['radius'] = $col['radius'];
			$s[]                                = 'border-radius:' . $col['radius'];
		}
		$inner[] = $ab_block( 'column', $attrs, '<div' . $ab_attr_html( $classes, $s ) . '>' . $col['inner'] . '</div>' );
	}
	$attrs   = array();
	$classes = array( 'wp-block-columns' );
	if ( ! empty( $o['align'] ) ) {
		$attrs['align'] = $o['align'];
		$classes[]      = 'align' . $o['align'];
	}
	return $ab_block( 'columns', $attrs, '<div' . $ab_attr_html( $classes, array() ) . '>' . implode( "\n\n", $inner ) . '</div>' );
};

$ab_image = function ( $id, $url, $alt ) use ( $ab_block ) {
	$attrs = array(
		'sizeSlug'        => 'large',
		'linkDestination' => 'none',
	);
	$class = '';
	if ( $id ) {
		$attrs = array( 'id' => $id ) + $attrs;
		$class = ' class="wp-image-' . (int) $id . '"';
	}
	return $ab_block(
		'image',
		$attrs,
		'<figure class="wp-block-image size-large"><img src="' . esc_url( $url ) . '" alt="' . esc_attr( $alt ) . '"' . $class . '/></figure>'
	);
};

$ab_details = function ( $summary, $answer ) use ( $ab_block, $ab_p ) {
	return $ab_block(
		'details',
		array(),
		'<details class="wp-block-details"><summary>' . esc_html( $summary ) . '</summary>' . $ab_p( $answer ) . '</details>'
	);
};

$ab_html = function ( $raw ) use ( $ab_block ) {
	return $ab_block( 'html', array(), $raw );
};

$ab_join = function () {
	return implode( "\n\n", func_get_args() );
};

/*
 * ---------------------------------------------------------------------------
 * Palette (the banner's violets) and section helpers.
 * ---------------------------------------------------------------------------
 */

$ab_violet_dark = '#2a0f5c';
$ab_violet      = '#5b21b6';
$ab_tint        = '#f5f3ff';
$ab_lilac       = '#c4b5fd';
$ab_white       = '#ffffff';

$ab_section = function ( $anchor, $title, $lede, $body, $tone = 'white' ) use ( $ab_group, $ab_h, $ab_p, $ab_join, $ab_violet_dark, $ab_tint, $ab_white, $ab_lilac ) {
	$dark  = 'dark' === $tone;
	$o     = array(
		'align'  => 'full',
		'anchor' => $anchor,
		'pad'    => array(
			'top'    => '5rem',
			'right'  => '1.5rem',
			'bottom' => '5rem',
			'left'   => '1.5rem',
		),
	);
	$texto = array();
	if ( $dark ) {
		$o['bg']   = $ab_violet_dark;
		$o['text'] = $ab_white;
		$o['link'] = $ab_lilac;
		$texto     = array( 'text' => '#e9d5ff' );
	} elseif ( 'tint' === $tone ) {
		$o['bg'] = $ab_tint;
	}
	$head = $ab_join(
		$ab_h( $title, 2, array( 'align' => 'center' ) ),
		$ab_p( $lede, array( 'align' => 'center' ) + $texto )
	);
	return $ab_group( $head . "\n\n" . $body, $o );
};

$ab_wide = function ( $inner ) use ( $ab_group ) {
	return $ab_group( $inner, array( 'align' => 'wide', 'layout' => 'default' ) );
};

$ab_card = function ( $inner ) {
	return array(
		'inner'  => $inner,
		'bg'     => '#ffffff',
		'text'   => '#1f1235',
		'radius' => '16px',
		'pad'    => array(
			'top'    => '1.75rem',
			'right'  => '1.75rem',
			'bottom' => '1.75rem',
			'left'   => '1.75rem',
		),
	);
};

/*
 * ---------------------------------------------------------------------------
 * Clean up the fresh install.
 * ---------------------------------------------------------------------------
 */

foreach ( array(
	array( 'hello-world', 'post' ),
	array( 'sample-page', 'page' ),
) as $ab_default ) {
	$ab_old = get_page_by_path( $ab_default[0], OBJECT, $ab_default[1] );
	if ( $ab_old ) {
		wp_delete_post( $ab_old->ID, true );
	}
}
$ab_privacy = (int) get_option( 'wp_page_for_privacy_policy' );
if ( $ab_privacy && 'draft' === get_post_status( $ab_privacy ) ) {
	wp_delete_post( $ab_privacy, true );
}

if ( ! $ab_public ) {
	update_option( 'blogname', 'RayEtun Accessibility Toolkit' );
	update_option( 'blogdescription', 'Live Preview' );
	// Through $wp_rewrite, not update_option(): the option alone leaves the
	// in-memory structure plain, so the flush stores rules that send every
	// pretty URL to the front page.
	global $wp_rewrite;
	$wp_rewrite->set_permalink_structure( '/%postname%/' );
	flush_rewrite_rules( false );
}

/*
 * ---------------------------------------------------------------------------
 * Photos.
 * ---------------------------------------------------------------------------
 */

$ab_img = array();
foreach ( array_keys( $ab_photos ) as $ab_key ) {
	$ab_img[ $ab_key ] = $ab_photo( $ab_key );
}
$ab_img['chair-view-grey'] = $ab_grey( $ab_img['chair-view'] );

// Fallbacks ship inside the plugin, so a failed download never leaves a hole.
$ab_src = function ( $key, $fallback, $size = 'large' ) use ( $ab_img, $ab_url, $ab_assets ) {
	$url = isset( $ab_img[ $key ] ) ? $ab_url( $ab_img[ $key ], $size ) : '';
	return $url ? $url : $ab_assets . $fallback;
};

/*
 * ---------------------------------------------------------------------------
 * Posts for the Query Grid.
 * ---------------------------------------------------------------------------
 */

$ab_cats = array();
foreach ( array(
	'accessibility' => 'Accessibility',
	'design'        => 'Design',
	'writing'       => 'Writing',
) as $ab_slug => $ab_name ) {
	$ab_term = term_exists( $ab_slug, 'category' );
	if ( ! $ab_term ) {
		$ab_term = wp_insert_term( $ab_name, 'category', array( 'slug' => $ab_slug ) );
	}
	$ab_cats[ $ab_slug ] = is_wp_error( $ab_term ) ? 0 : (int) $ab_term['term_id'];
}

$ab_posts = array(
	array( 'Five keyboard checks to run before you publish', 'accessibility', 'laptop-notes', 'Put the mouse away and press Tab. Can you reach every link and button, in an order that makes sense? Can you always see where focus is?', 'Then open every menu, dialog and carousel with Enter or Space, and close it with Escape. If you get stuck anywhere, so will a keyboard user.' ),
	array( 'Writing alt text that actually helps', 'writing', 'mug', 'Describe what the image is there to say, not every pixel in it. A product photo needs the product; a chart needs its point.', 'If an image is pure decoration, leave the alt text empty so screen readers skip it. That is a choice, not an omission.' ),
	array( 'Colour contrast without the guesswork', 'design', 'lamps', 'Body text needs a contrast ratio of at least 4.5 to 1 against its background. Large text and interface parts need 3 to 1.', 'Check text on photos and buttons too. Those are where low contrast hides most often.' ),
	array( 'Headings are the table of contents for screen readers', 'writing', 'coffee', 'Many screen-reader users jump from heading to heading to find their way around a page.', 'Use one H1, then H2 for each section and H3 inside it. Do not pick a heading level for its size; style it instead.' ),
	array( 'Why we stopped auto-advancing our carousels', 'design', 'garden', 'Slides that move on their own are hard to read and hard to stop, and they can make some people feel unwell.', 'If you must auto-advance, add a real pause button and respect the reduced-motion setting.' ),
	array( 'What an automated scan can and cannot tell you', 'accessibility', 'workspace', 'Automated tools catch missing labels, low contrast and broken structure quickly. They cannot judge whether alt text is meaningful or a page makes sense.', 'Treat a clean scan as a good start, then test with a keyboard and a screen reader.' ),
);

$ab_day = 0;
foreach ( $ab_posts as $ab_post ) {
	if ( get_page_by_path( sanitize_title( $ab_post[0] ), OBJECT, 'post' ) ) {
		continue;
	}
	++$ab_day;
	$ab_pid = wp_insert_post(
		array(
			'post_type'     => 'post',
			'post_status'   => 'publish',
			'post_title'    => $ab_post[0],
			'post_author'   => $ab_admin,
			'post_date'     => gmdate( 'Y-m-d H:i:s', time() - $ab_day * 5 * DAY_IN_SECONDS ),
			'post_excerpt'  => $ab_post[3],
			'post_content'  => wp_slash( $ab_join( $ab_p( esc_html( $ab_post[3] ) ), $ab_p( esc_html( $ab_post[4] ) ) ) ),
			'post_category' => array_filter( array( $ab_cats[ $ab_post[1] ] ) ),
		)
	);
	if ( $ab_pid && ! is_wp_error( $ab_pid ) && ! empty( $ab_img[ $ab_post[2] ] ) ) {
		set_post_thumbnail( $ab_pid, $ab_img[ $ab_post[2] ] );
	}
}

/*
 * ---------------------------------------------------------------------------
 * Fictional people: AI-generated faces (tools/demo-assets/faces), with the
 * plugin's own avatar drawings as the fallback.
 * ---------------------------------------------------------------------------
 */

$ab_people = array(
	array( 'Maya Okafor', 'Interior designer', 'face-1.jpg', 'avatar-1.svg' ),
	array( 'Daniel Brooks', 'Teacher', 'face-2.jpg', 'avatar-2.svg' ),
	array( 'Lena Hoffmann', 'Accessibility consultant', 'face-3.jpg', 'avatar-3.svg' ),
	array( 'Ravi Menon', 'Illustrator', 'face-4.jpg', 'avatar-1.svg' ),
	array( 'Sofia Lindqvist', 'Founder, Northwind Home', 'face-5.jpg', 'avatar-2.svg' ),
);
$ab_avatar = array();
foreach ( $ab_people as $ab_i => $ab_person ) {
	$ab_fid            = $ab_sideload( 'face-' . ( $ab_i + 1 ), $ab_raw . 'tools/demo-assets/faces/' . $ab_person[2], '' );
	$ab_avatar[ $ab_i ] = array(
		'id'  => $ab_fid,
		'url' => $ab_fid ? $ab_url( $ab_fid, 'thumbnail' ) : $ab_assets . $ab_person[3],
	);
}

$ab_testimonial = function ( $i, $quote, $preset, $rating = 5, $extra = array() ) use ( $ab_block, $ab_people, $ab_avatar ) {
	$attrs = array(
		'quote'      => $quote,
		'authorName' => $ab_people[ $i ][0],
		'authorRole' => $ab_people[ $i ][1],
		'avatarUrl'  => $ab_avatar[ $i ]['url'],
		'rating'     => $rating,
		'preset'     => $preset,
	);
	if ( $ab_avatar[ $i ]['id'] ) {
		$attrs['avatarId'] = $ab_avatar[ $i ]['id'];
	}
	return $ab_block( 'ableblocks/testimonial', $attrs + $extra );
};

/*
 * ---------------------------------------------------------------------------
 * Products (a fictional shop, Northwind Home).
 * ---------------------------------------------------------------------------
 */

$ab_products = array(
	array( 'Over-ear headphones', 'headphones', '$129', '', 'Closed-back, with a long cable and soft ear pads.', 'New', 5 ),
	array( 'Crackle-glaze mug', 'mug', '$24', '', 'Stoneware, with a matching wavy saucer.', '', 4 ),
	array( 'Pendant lamp', 'hanging-lamp', '$89', '$109', 'Cut-out metal shade that throws patterned light.', 'Sale', 5 ),
	array( 'Handmade notebooks', 'notebooks', '$18', '', 'A set of three, with printed covers.', '', 4 ),
	array( 'Painted clay jars', 'pots', '$36', '', 'Hand-painted, in assorted colours.', '', 5 ),
);

$ab_product = function ( $p, $preset = 'standard' ) use ( $ab_block, $ab_img, $ab_src, $ab_alt, $ab_home ) {
	$attrs = array(
		'imageUrl'    => $ab_src( $p[1], 'fallback.svg', 'medium_large' ),
		'imageAlt'    => $ab_alt( $p[1] ),
		'title'       => $p[0],
		'url'         => $ab_home . '#products',
		'price'       => $p[2],
		'description' => $p[4],
		'buttonText'  => 'View product',
		'rating'      => $p[6],
		'preset'      => $preset,
	);
	if ( ! empty( $ab_img[ $p[1] ] ) ) {
		$attrs = array( 'imageId' => $ab_img[ $p[1] ] ) + $attrs;
	}
	if ( '' !== $p[3] ) {
		$attrs['originalPrice'] = $p[3];
	}
	if ( '' !== $p[5] ) {
		$attrs['badge'] = $p[5];
	}
	return $ab_block( 'ableblocks/product-card', $attrs );
};

/*
 * ---------------------------------------------------------------------------
 * The landing page.
 * ---------------------------------------------------------------------------
 */

$ab_page_id = (int) get_option( 'ableblocks_demo_page' );
if ( ! $ab_page_id || ! get_post( $ab_page_id ) ) {
	$ab_page_id = (int) wp_insert_post(
		array(
			'post_type'   => 'page',
			'post_status' => 'publish',
			'post_title'  => 'RayEtun Accessibility Toolkit demo',
			'post_name'   => 'demo',
			'post_author' => $ab_admin,
		)
	);
	update_option( 'ableblocks_demo_page', $ab_page_id, false );
}
$ab_edit = $ab_https( admin_url( 'post.php?post=' . $ab_page_id . '&action=edit' ) );

// The example page exists only in the Live Preview; its link goes in the toolkit section.
$ab_example_id  = 0;
$ab_example_url = '';
if ( ! $ab_public ) {
	$ab_example_id = (int) get_option( 'ableblocks_demo_example' );
	if ( ! $ab_example_id || ! get_post( $ab_example_id ) ) {
		$ab_example_id = (int) wp_insert_post(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				'post_title'  => 'Example page with accessibility problems',
				'post_name'   => 'example-problems',
				'post_author' => $ab_admin,
			)
		);
		update_option( 'ableblocks_demo_example', $ab_example_id, false );
	}
	$ab_example_url = $ab_https( (string) get_permalink( $ab_example_id ) );
}

// 1. Hero ------------------------------------------------------------------

$ab_hero_inner = $ab_join(
	$ab_p(
		$ab_public ? 'Live demo · Built only with this plugin and core blocks' : 'Live Preview · Everything on this page is editable',
		array(
			'align' => 'center',
			'text'  => $ab_lilac,
		)
	),
	$ab_h( 'Check your whole site for accessibility. Then build it right.', 1, array( 'align' => 'center' ) ),
	$ab_p( 'An accessibility toolkit for WordPress, plus 15 blocks that work with a keyboard and a screen reader out of the box.', array( 'align' => 'center' ) ),
	$ab_buttons(
		$ab_public
			? array( array( 'Get it free', $ab_wporg ), array( 'Try it in the Live Preview', $ab_preview, 'outline' ) )
			: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'Edit this page', $ab_edit, 'outline' ) ),
		array(
			'justify' => 'center',
			'fill'    => array(
				'bg'   => $ab_white,
				'text' => $ab_violet_dark,
			),
			'outline' => array( 'text' => $ab_white ),
		)
	)
);

$ab_hero_url = $ab_src( 'hero', 'carousel-1.svg', 'full' );
$ab_hero_id  = $ab_img['hero'];
$ab_cover_attrs = array(
	'dimRatio'           => 80,
	'customOverlayColor' => $ab_violet_dark,
	'isUserOverlayColor' => true,
	'minHeight'          => 600,
	'align'              => 'full',
	'layout'             => array( 'type' => 'constrained' ),
);
$ab_cover_img = '';
if ( $ab_hero_id ) {
	$ab_cover_attrs = array(
		'url' => $ab_hero_url,
		'id'  => $ab_hero_id,
	) + $ab_cover_attrs;
	$ab_cover_img   = '<img class="wp-block-cover__image-background wp-image-' . $ab_hero_id . '" alt="" src="' . esc_url( $ab_hero_url ) . '" data-object-fit="cover"/>';
}
$ab_hero = $ab_block(
	'cover',
	$ab_cover_attrs,
	'<div class="wp-block-cover alignfull" style="min-height:600px"><span aria-hidden="true" class="wp-block-cover__background has-background-dim-80 has-background-dim" style="background-color:' . $ab_violet_dark . '"></span>' . $ab_cover_img . '<div class="wp-block-cover__inner-container">' . $ab_hero_inner . '</div></div>'
);

// 2. Proof row + table of contents -----------------------------------------

// One paragraph per stat. A bold, large paragraph on its own followed by a
// normal one reads to axe (and to people) as a heading that isn't marked up.
$ab_stat = function ( $big, $small ) use ( $ab_p, $ab_violet ) {
	return $ab_p(
		'<strong>' . $big . '</strong><br>' . $small,
		array(
			'align' => 'center',
			'size'  => '1.25rem',
			'text'  => $ab_violet,
		)
	);
};

$ab_proof = $ab_group(
	$ab_join(
		$ab_columns(
			array(
				$ab_stat( '15', 'accessible blocks' ),
				$ab_stat( 'WCAG 2.2 AA', 'the target for every block' ),
				$ab_stat( '0', 'jQuery or framework runtimes' ),
				$ab_stat( 'Free', 'every feature, nothing locked' ),
			),
			array( 'align' => 'wide' )
		),
		$ab_block(
			'ableblocks/table-of-contents',
			array(
				'title'       => 'On this page',
				'maxLevel'    => 2,
				'preset'      => 'card',
				'accentColor' => $ab_violet,
				'collapsible' => true,
			)
		)
	),
	array(
		'align' => 'full',
		'pad'   => array(
			'top'    => '3.5rem',
			'right'  => '1.5rem',
			'bottom' => '3.5rem',
			'left'   => '1.5rem',
		),
	)
);

// 3. The toolkit ------------------------------------------------------------

$ab_tool = function ( $title, $text ) use ( $ab_h, $ab_p, $ab_join, $ab_card ) {
	return $ab_card( $ab_join( $ab_h( $title, 3 ), $ab_p( $text ) ) );
};

$ab_toolkit_buttons = $ab_public
	? array( array( 'Try the toolkit in the Live Preview', $ab_preview ) )
	: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'See the example page', $ab_example_url, 'outline' ) );

$ab_toolkit = $ab_section(
	'toolkit',
	'The accessibility toolkit',
	'Find problems while you write, across every published page, and on the live site.',
	$ab_join(
		$ab_columns(
			array(
				$ab_tool( 'Editor checks', 'An Accessibility panel on every block flags what only you can fix, like a table with no caption or a dialog you can only close with Escape.' ),
				$ab_tool( 'Site-wide scan', 'Scan your published pages with axe-core against WCAG 2.2 AA. See totals, a trend over time, and the worst pages first.' ),
				$ab_tool( 'Front-end inspector', 'Outline problems on the live page. For low contrast, it suggests a colour that passes.' ),
			),
			array( 'align' => 'wide' )
		),
		$ab_columns(
			array(
				$ab_tool( 'Alt-text audit', 'List every image with no alt text and write the descriptions on one screen. It never guesses for you.' ),
				$ab_tool( 'Readability', 'An advisory reading-level estimate as you write, to help you keep the words plain.' ),
				$ab_tool( 'Reports', 'Export an accessibility report, or get a summary by email on a schedule.' ),
			),
			array( 'align' => 'wide' )
		),
		$ab_buttons(
			$ab_toolkit_buttons,
			array(
				'justify' => 'center',
				'fill'    => array(
					'bg'   => $ab_violet,
					'text' => $ab_white,
				),
				'outline' => array( 'text' => $ab_violet ),
			)
		),
		$ab_public
			? $ab_p( 'The Live Preview opens a private test site in your browser, with the dashboard ready to scan.', array( 'align' => 'center' ) )
			: $ab_p( 'Tip: press <strong>Scan site</strong> on the dashboard. The example page has problems on purpose, so the scan has something to find.', array( 'align' => 'center' ) )
	),
	'tint'
);

// 4. Interactive blocks -----------------------------------------------------

$ab_modal = $ab_block(
	'ableblocks/modal',
	array(
		'triggerText' => 'Open the modal',
		'dialogTitle' => 'A dialog that behaves',
	),
	$ab_join(
		$ab_p( 'Focus moved into this dialog when it opened, and the page behind it is inert.' ),
		$ab_p( 'Press Escape, use the close button, or click outside to close it. Focus goes back to the button you used to open it.' )
	)
);

$ab_video = $ab_block(
	'ableblocks/video-popup',
	array_filter(
		array(
			'videoUrl'   => 'https://www.youtube.com/watch?v=20SHvU2PKsM',
			'videoTitle' => 'Introduction to Web Accessibility and W3C Standards (W3C WAI)',
			'posterId'   => $ab_img['laptop-notes'],
			'posterUrl'  => $ab_src( 'laptop-notes', 'carousel-2.svg' ),
			'posterTint' => 20,
		)
	)
);

$ab_before_after = $ab_block(
	'ableblocks/before-after',
	array_filter(
		array(
			'beforeId'    => $ab_img['chair-view-grey'],
			'beforeUrl'   => $ab_src( 'chair-view-grey', 'carousel-3.svg' ),
			'beforeAlt'   => 'The same hilltop view in black and white',
			'afterId'     => $ab_img['chair-view'],
			'afterUrl'    => $ab_src( 'chair-view', 'carousel-4.svg' ),
			'afterAlt'    => $ab_alt( 'chair-view' ),
			'beforeLabel' => 'Black and white',
			'afterLabel'  => 'Colour',
		)
	)
);

$ab_hotspot = $ab_block(
	'ableblocks/image-hotspot',
	array(
		'imageUrl'    => $ab_assets . 'map.svg',
		'imageAlt'    => 'Stylised world map with four numbered pins for Northwind Home studios',
		'showList'    => true,
		'listHeading' => 'Our studios',
		'hotspots'    => array(
			array(
				'id'          => 'loc-1',
				'x'           => 18.8,
				'y'           => 45.7,
				'title'       => 'Americas',
				'description' => 'Customer support, open on weekdays.',
				'markerStyle' => 'number',
			),
			array(
				'id'          => 'loc-2',
				'x'           => 48.8,
				'y'           => 35.7,
				'title'       => 'Europe',
				'description' => 'Design studio and head office.',
				'markerStyle' => 'number',
			),
			array(
				'id'          => 'loc-3',
				'x'           => 77.5,
				'y'           => 35.7,
				'title'       => 'Asia',
				'description' => 'Workshops and makers we partner with.',
				'markerStyle' => 'number',
			),
			array(
				'id'          => 'loc-4',
				'x'           => 82,
				'y'           => 74.3,
				'title'       => 'Oceania',
				'description' => 'Shipping hub for the region.',
				'markerStyle' => 'number',
			),
		),
	)
);

$ab_interactive = $ab_section(
	'interactive',
	'Interactive blocks',
	'Try them with only a keyboard: Tab to a control, Enter or Space to use it, Escape to close.',
	$ab_join(
		$ab_columns(
			array(
				$ab_join( $ab_h( 'Modal', 3 ), $ab_p( 'Built on the native dialog element, so focus and Escape work the way people expect.' ), $ab_modal ),
				$ab_join( $ab_h( 'Video Popup', 3 ), $ab_p( 'Nothing loads from YouTube until you press play. Closing the popup stops the video.' ), $ab_video ),
			),
			array( 'align' => 'wide' )
		),
		$ab_columns(
			array(
				$ab_join( $ab_h( 'Before / After', 3 ), $ab_p( 'Drag the divider, or focus it and use the arrow keys. Both images are described.' ), $ab_before_after ),
				$ab_join( $ab_h( 'Image Hotspot', 3 ), $ab_p( 'Every pin is a button, and every location is also listed as text below the map.' ), $ab_hotspot ),
			),
			array( 'align' => 'wide' )
		)
	)
);

// 5. Carousels --------------------------------------------------------------

$ab_slides = array();
foreach ( array( 'tea-hills', 'river', 'chair-view', 'valencia', 'naha' ) as $ab_n => $ab_key ) {
	$ab_slides[] = $ab_block(
		'ableblocks/slide',
		array(),
		'<div class="wp-block-ableblocks-slide ableblocks-slider__slide-inner">' . $ab_image( $ab_img[ $ab_key ], $ab_src( $ab_key, 'carousel-' . ( $ab_n + 1 ) . '.svg' ), $ab_alt( $ab_key ) ) . '</div>'
	);
}

$ab_slider = $ab_block(
	'ableblocks/slider',
	array(
		'align'          => 'wide',
		'perViewDesktop' => 3,
		'perViewTablet'  => 2,
		'label'          => 'Travel photos',
		'navPosition'    => 'sides',
	),
	implode( "\n\n", $ab_slides )
);

$ab_cards = array();
foreach ( $ab_products as $ab_prod ) {
	$ab_cards[] = $ab_product( $ab_prod );
}
$ab_carousel = $ab_block(
	'ableblocks/product-carousel',
	array(
		'layout'         => 'carousel',
		'perViewDesktop' => 3,
		'perViewTablet'  => 2,
		'label'          => 'Northwind Home products',
		'align'          => 'wide',
	),
	implode( "\n\n", $ab_cards )
);

$ab_testimonials = $ab_block(
	'ableblocks/testimonials',
	array(
		'layout'         => 'grid',
		'perViewDesktop' => 3,
		'label'          => 'What customers say',
		'align'          => 'wide',
	),
	$ab_join(
		$ab_testimonial( 0, 'The pendant lamp arrived in two days, and the fitting guide was the clearest I have read.', 'card' ),
		$ab_testimonial( 1, 'I ordered the mugs as a gift. The packaging was plastic-free and the note was handwritten.', 'card' ),
		$ab_testimonial( 2, 'Their shop works with my screen reader from the first click to the checkout. That is rarer than it should be.', 'card' )
	)
);

$ab_carousels = $ab_section(
	'carousels',
	'Carousels and grids',
	'Real scroll regions with labelled controls. Nothing moves on its own, and nothing is hidden from screen readers.',
	$ab_join(
		$ab_h( 'Slider', 3, array( 'align' => 'center' ) ),
		$ab_slider,
		$ab_h( 'Products', 3, array( 'align' => 'center' ) ),
		$ab_carousel,
		$ab_h( 'Testimonials', 3, array( 'align' => 'center' ) ),
		$ab_testimonials
	)
);

// 6. Pricing, countdown, product card and testimonial presets ---------------

$ab_plan = function ( $name, $monthly, $annual, $features, $featured = false ) use ( $ab_block, $ab_home ) {
	$items = array();
	foreach ( $features as $feature ) {
		$items[] = $ab_block( 'list-item', array(), '<li>' . esc_html( $feature ) . '</li>' );
	}
	$attrs = array(
		'name'         => $name,
		'priceMonthly' => $monthly,
		'priceAnnual'  => $annual,
		'ctaLabel'     => 'Choose ' . $name,
		'ctaUrl'       => $ab_home . '#content',
	);
	if ( $featured ) {
		$attrs['featured'] = true;
	}
	return $ab_block( 'ableblocks/pricing-plan', $attrs, $ab_block( 'list', array(), '<ul class="wp-block-list">' . implode( "\n\n", $items ) . '</ul>' ) );
};

$ab_pricing = $ab_block(
	'ableblocks/pricing-table',
	array(
		'ariaLabel' => 'Northwind Studio plans',
		'align'     => 'wide',
	),
	$ab_join(
		$ab_plan( 'Basic', '$12', '$120', array( 'One room plan', 'Colour palette', 'Email support' ) ),
		$ab_plan( 'Plus', '$24', '$240', array( 'Three room plans', 'Shopping list', 'Video call' ), true ),
		$ab_plan( 'Studio', '$48', '$480', array( 'Whole-home plan', 'Two video calls', 'Priority support' ) )
	)
);

$ab_deadline_year = (int) gmdate( 'Y' ) + 1;
$ab_countdown     = $ab_block(
	'ableblocks/countdown',
	array(
		'targetDate'    => $ab_deadline_year . '-12-31T23:59:00',
		'preset'        => 'cards',
		'size'          => 'large',
		'accentColor'   => $ab_violet,
		'heading'       => 'Northwind Home’s year-end sale ends in',
		'expiryMessage' => 'The sale has ended. Thanks for shopping with us.',
		'align'         => 'wide',
	)
);

$ab_content = $ab_section(
	'content',
	'Pricing, countdowns and product cards',
	'Sample plans and products from a fictional shop, Northwind Home.',
	$ab_join(
		$ab_h( 'Pricing Table', 3, array( 'align' => 'center' ) ),
		$ab_p( 'Switch between monthly and annual billing. The new prices are announced to screen readers.', array( 'align' => 'center' ) ),
		$ab_pricing,
		$ab_h( 'Countdown', 3, array( 'align' => 'center' ) ),
		$ab_p( 'The ticking numbers are hidden from screen readers; the real deadline is given as text instead.', array( 'align' => 'center' ) ),
		$ab_countdown,
		$ab_h( 'Product Card and Testimonial styles', 3, array( 'align' => 'center' ) ),
		$ab_columns(
			array(
				$ab_product( $ab_products[2], 'horizontal' ),
				$ab_product( $ab_products[3], 'horizontal' ),
			),
			array( 'align' => 'wide' )
		),
		$ab_columns(
			array(
				$ab_product( $ab_products[4], 'overlay' ),
				$ab_testimonial( 3, 'The paper takes fountain-pen ink without bleeding through. I have bought three sets.', 'review', 4 ),
				$ab_testimonial( 4, 'Good design is design everyone can use. Everything else is decoration.', 'quote', 0 ),
			),
			array( 'align' => 'wide' )
		)
	),
	'tint'
);

// 7. Query Grid --------------------------------------------------------------

$ab_posts_section = $ab_section(
	'posts',
	'Query Grid',
	'Filter the posts by category. The number of results is announced to screen readers.',
	$ab_block(
		'ableblocks/query-grid',
		array(
			'numberOfItems'     => 6,
			'showCategoryBadge' => true,
			'align'             => 'wide',
			// Set it up front, or the editor stamps it on open and the page
			// looks edited before the visitor has touched anything.
			'gridId'            => 0,
		)
	)
);

// 8. Works on every block ---------------------------------------------------

$ab_every = $ab_section(
	'every-block',
	'Works on every block',
	'Two settings you can add to any block, core blocks included.',
	$ab_columns(
		array(
			$ab_card(
				$ab_group(
					$ab_join(
						$ab_h( 'Motion', 3 ),
						$ab_p( 'This card faded in as you scrolled to it. If your system asks for reduced motion, it simply appears.' ),
						$ab_p( 'Entrance animations, parallax and sticky positioning, on any block.' )
					),
					array(
						'layout' => 'default',
						'attrs'  => array(
							'ableblocksMotion' => array(
								'animation' => 'fade-up',
								'duration'  => 700,
							),
						),
					)
				)
			),
			$ab_card(
				$ab_join(
					$ab_h( 'Conditional Display', 3 ),
					$ab_group(
						$ab_p( 'You are logged in, so you see this paragraph. Visitors who are not logged in see a different one.' ),
						array(
							'layout' => 'default',
							'attrs'  => array(
								'ableblocksVisibility' => array(
									'rule'  => 'loggedIn',
									'roles' => array(),
								),
							),
						)
					),
					$ab_group(
						$ab_p( 'You are not logged in, so you see this paragraph. Logged-in users see a different one.' ),
						array(
							'layout' => 'default',
							'attrs'  => array(
								'ableblocksVisibility' => array(
									'rule'  => 'loggedOut',
									'roles' => array(),
								),
							),
						)
					),
					$ab_p( 'The hidden one is removed on the server, not hidden with CSS, so screen readers never read it out.' )
				)
			),
		),
		array( 'align' => 'wide' )
	),
	'dark'
);

// 9. Every block at a glance ------------------------------------------------

$ab_rows = array(
	array( 'Modal', 'A dialog for extra content or a form', 'Enter opens, Escape closes, focus returns' ),
	array( 'Video Popup', 'A video in a lightbox that loads only on play', 'Enter plays, Escape closes and stops it' ),
	array( 'Before / After', 'Compare two images with a divider', 'Arrow keys move the divider' ),
	array( 'Image Hotspot', 'Pins on an image that open tooltips', 'Tab between pins, Escape closes' ),
	array( 'Slider', 'A carousel where each slide holds any blocks', 'Previous, next and dot buttons' ),
	array( 'Products', 'Product Cards as a grid or a carousel', 'Previous, next and dot buttons' ),
	array( 'Product Card', 'A product with image, price and button', 'One link per card, named after the product' ),
	array( 'Testimonials', 'Testimonials as a grid or a carousel', 'Previous, next and dot buttons' ),
	array( 'Testimonial', 'A quote or review with a star rating', 'Rating read as "Rated 5 out of 5"' ),
	array( 'Pricing Table', 'Plans with a monthly and annual switch', 'Arrow keys switch billing' ),
	array( 'Countdown', 'A timer to a date', 'Nothing to operate; the deadline is text' ),
	array( 'Data Table', 'A table you can sort by any column', 'Enter or Space on a header sorts' ),
	array( 'Query Grid', 'Posts with filter buttons', 'Tab to a filter, Enter applies it' ),
	array( 'Table of Contents', 'Links to the headings on the page', 'Moves focus to the section you pick' ),
	array( 'Mega Menu', 'A large panel inside the Navigation block', 'Enter opens, Escape closes' ),
);

$ab_glance = $ab_section(
	'all-blocks',
	'Every block, at a glance',
	'Sort by any column. Each block also has a published Accessibility Conformance Report.',
	$ab_join(
		$ab_block(
			'ableblocks/data-table',
			array(
				'caption'    => 'The 15 blocks and how to use them with a keyboard',
				'columns'    => array( 'Block', 'What it does', 'With a keyboard' ),
				'rows'       => $ab_rows,
				'sortable'   => true,
				'rowHeaders' => true,
				'align'      => 'wide',
			)
		),
		$ab_p( '<a href="' . esc_url( $ab_acr ) . '">Read the Accessibility Conformance Reports</a>', array( 'align' => 'center' ) )
	),
	'tint'
);

// 10. FAQ + closing call to action ------------------------------------------

$ab_faq = $ab_section(
	'faq',
	'Questions',
	'Short answers. The plugin page has the long ones.',
	$ab_group(
		$ab_join(
			$ab_details( 'Is this an accessibility overlay?', 'No. It never adds a widget or changes your pages behind your back. It shows you problems so you can fix them in your content and theme.' ),
			$ab_details( 'Will it make my site compliant?', 'No tool can promise that. Automated checks find some WCAG issues, not all of them. Use the results together with keyboard and screen-reader testing.' ),
			$ab_details( 'Does it send my data anywhere?', 'No. Scans run in your browser, and the results are stored in your own database.' ),
			$ab_details( 'Do the product blocks need WooCommerce?', 'No. You type in the product details yourself.' )
		),
		array( 'layout' => 'constrained' )
	)
);

$ab_cta = $ab_section(
	'get-started',
	'Make your next page accessible from the start',
	$ab_public ? 'Free on WordPress.org. Every feature is included.' : 'This is a private test site in your browser. Change anything you like.',
	$ab_buttons(
		$ab_public
			? array( array( 'Get it free', $ab_wporg ), array( 'Try it in the Live Preview', $ab_preview, 'outline' ) )
			: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'See the live demo', $ab_demo, 'outline' ) ),
		array(
			'justify' => 'center',
			'fill'    => array(
				'bg'   => $ab_white,
				'text' => $ab_violet_dark,
			),
			'outline' => array( 'text' => $ab_white ),
		)
	),
	'dark'
);

$ab_landing = $ab_join( $ab_hero, $ab_proof, $ab_toolkit, $ab_interactive, $ab_carousels, $ab_content, $ab_posts_section, $ab_every, $ab_glance, $ab_faq, $ab_cta );

wp_update_post(
	array(
		'ID'           => $ab_page_id,
		'post_content' => wp_slash( $ab_landing ),
	)
);
update_post_meta( $ab_page_id, '_wp_page_template', 'page-no-title' );
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $ab_page_id );

/*
 * ---------------------------------------------------------------------------
 * Live Preview only: an example page with real problems, labelled as such.
 * ---------------------------------------------------------------------------
 */

if ( $ab_example_id ) {
	$ab_bad_img = $ab_src( 'laptop', 'carousel-5.svg' );
	$ab_example = $ab_join(
		$ab_group(
			$ab_join(
				$ab_p( '<strong>This page has accessibility problems on purpose.</strong> It gives the site scan and the front-end inspector something to find. Do not copy it.' ),
				$ab_p( 'Open the inspector from the button at the bottom of the screen, or run <a href="' . esc_url( $ab_dash ) . '">a scan from the Accessibility dashboard</a>.' )
			),
			array(
				'bg'     => '#fef3c7',
				'radius' => '12px',
				'pad'    => array(
					'top'    => '1.25rem',
					'right'  => '1.5rem',
					'bottom' => '1.25rem',
					'left'   => '1.5rem',
				),
			)
		),
		$ab_h( 'About our studio' ),
		$ab_h( 'Founded in 2019', 4 ),
		$ab_p( 'We design calm, simple rooms. This sentence is pale grey on white, which is too low in contrast to read comfortably.', array( 'text' => '#b8b8b8' ) ),
		$ab_html( '<p><img src="' . esc_url( $ab_bad_img ) . '" width="640"></p>' ),
		$ab_html( '<p><a href="' . esc_url( $ab_home ) . '"><img src="' . esc_url( $ab_src( 'desk', 'carousel-4.svg' ) ) . '" width="160"></a></p>' ),
		$ab_html( '<form><input type="email" placeholder="Your email"> <button type="button"></button></form>' ),
		$ab_block(
			'ableblocks/data-table',
			array(
				'columns' => array( 'Room', 'Size', 'Price' ),
				'rows'    => array(
					array( 'Living room', '24 m²', '$480' ),
					array( 'Bedroom', '14 m²', '$320' ),
				),
			)
		),
		$ab_block(
			'ableblocks/modal',
			array(
				'triggerText'     => 'Click here',
				'dialogTitle'     => 'Opening hours',
				'showCloseButton' => false,
				'closeOnBackdrop' => false,
			),
			$ab_p( 'This dialog can only be closed with the Escape key.' )
		),
		$ab_block(
			'ableblocks/video-popup',
			array(
				'videoUrl'  => 'https://www.youtube.com/watch?v=20SHvU2PKsM',
				'posterUrl' => $ab_src( 'river', 'carousel-2.svg' ),
			)
		)
	);
	wp_update_post(
		array(
			'ID'           => $ab_example_id,
			'post_content' => wp_slash( $ab_example ),
		)
	);
}

/*
 * ---------------------------------------------------------------------------
 * Header (with the Mega Menu) and footer. Only replace untouched theme parts.
 * ---------------------------------------------------------------------------
 */

$ab_logo = $ab_sideload( 'logo', 'https://ps.w.org/rayetun-accessible-blocks/assets/icon-256x256.png', 'RayEtun Accessibility Toolkit', 'RayEtun Accessibility Toolkit' );
if ( ! $ab_logo ) {
	$ab_logo = $ab_sideload( 'logo', $ab_raw . '.wordpress-org/icon-256x256.png', 'RayEtun Accessibility Toolkit', 'RayEtun Accessibility Toolkit' );
}
if ( $ab_logo ) {
	update_option( 'site_logo', $ab_logo );
	update_option( 'site_icon', $ab_logo );
}

$ab_link = function ( $label, $url ) use ( $ab_block ) {
	return $ab_block(
		'navigation-link',
		array(
			'label'          => $label,
			'url'            => $url,
			'kind'           => 'custom',
			'isTopLevelLink' => true,
		)
	);
};

$ab_menu_list = function ( $links ) use ( $ab_block ) {
	$items = array();
	foreach ( $links as $label => $url ) {
		$items[] = $ab_block( 'list-item', array(), '<li><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>' );
	}
	return $ab_block( 'list', array(), '<ul class="wp-block-list">' . implode( "\n\n", $items ) . '</ul>' );
};

$ab_mega = $ab_block(
	'ableblocks/mega-menu',
	array(
		'label'      => 'Blocks',
		'panelWidth' => 'wide',
	),
	$ab_columns(
		array(
			$ab_join(
				$ab_p( '<strong>Interactive</strong>' ),
				$ab_menu_list(
					array(
						'Modal'          => $ab_home . '#interactive',
						'Video Popup'    => $ab_home . '#interactive',
						'Before / After' => $ab_home . '#interactive',
						'Image Hotspot'  => $ab_home . '#interactive',
					)
				)
			),
			$ab_join(
				$ab_p( '<strong>Carousels and grids</strong>' ),
				$ab_menu_list(
					array(
						'Slider'       => $ab_home . '#carousels',
						'Products'     => $ab_home . '#carousels',
						'Testimonials' => $ab_home . '#carousels',
						'Query Grid'   => $ab_home . '#posts',
					)
				)
			),
			$ab_join(
				$ab_p( '<strong>Content</strong>' ),
				$ab_menu_list(
					array(
						'Pricing Table'        => $ab_home . '#content',
						'Countdown'            => $ab_home . '#content',
						'Data Table'           => $ab_home . '#all-blocks',
						'Every block'          => $ab_home . '#all-blocks',
					)
				)
			),
		)
	)
);

$ab_nav_content = $ab_join(
	$ab_link( 'Toolkit', $ab_home . '#toolkit' ),
	$ab_mega,
	$ab_link( 'Posts', $ab_home . '#posts' ),
	$ab_link( 'FAQ', $ab_home . '#faq' )
);

$ab_nav_id = (int) get_option( 'ableblocks_demo_nav' );
if ( ! $ab_nav_id || ! get_post( $ab_nav_id ) ) {
	$ab_nav_id = (int) wp_insert_post(
		array(
			'post_type'    => 'wp_navigation',
			'post_status'  => 'publish',
			'post_title'   => 'Demo menu',
			'post_content' => wp_slash( $ab_nav_content ),
		)
	);
	update_option( 'ableblocks_demo_nav', $ab_nav_id, false );
}

$ab_theme = get_stylesheet();

$ab_part = function ( $slug, $content ) use ( $ab_theme ) {
	if ( ! function_exists( 'get_block_template' ) ) {
		return;
	}
	$current = get_block_template( $ab_theme . '//' . $slug, 'wp_template_part' );
	if ( $current && 'theme' !== $current->source ) {
		return; // Someone has already edited it. Leave it alone.
	}
	$id = wp_insert_post(
		array(
			'post_type'    => 'wp_template_part',
			'post_status'  => 'publish',
			'post_name'    => $slug,
			'post_title'   => ucfirst( $slug ),
			'post_content' => wp_slash( $content ),
		)
	);
	if ( $id && ! is_wp_error( $id ) ) {
		wp_set_object_terms( $id, $ab_theme, 'wp_theme' );
		wp_set_object_terms( $id, $slug, 'wp_template_part_area' );
	}
};

$ab_header_button = $ab_public ? array( 'Get it free', $ab_wporg ) : array( 'Dashboard', $ab_dash );

$ab_header = $ab_group(
	$ab_group(
		$ab_join(
			$ab_group(
				$ab_join(
					$ab_block(
						'site-logo',
						array(
							'width'  => 40,
							'isLink' => false,
						)
					),
					$ab_block( 'site-title', array( 'level' => 0 ) )
				),
				array(
					'layout' => array(
						'type'     => 'flex',
						'flexWrap' => 'nowrap',
					),
					'attrs'  => array( 'style' => array( 'spacing' => array( 'blockGap' => '12px' ) ) ),
				)
			),
			$ab_group(
				$ab_join(
					$ab_block(
						'navigation',
						array(
							'ref'                    => $ab_nav_id,
							'overlayBackgroundColor' => 'base',
							'overlayTextColor'       => 'contrast',
						)
					),
					$ab_buttons(
						array( $ab_header_button ),
						array(
							'fill' => array(
								'bg'   => $ab_violet,
								'text' => $ab_white,
							),
						)
					)
				),
				array(
					'layout' => array(
						'type'     => 'flex',
						'flexWrap' => 'nowrap',
					),
					'attrs'  => array( 'style' => array( 'spacing' => array( 'blockGap' => '28px' ) ) ),
				)
			)
		),
		array(
			'align'  => 'wide',
			'layout' => array(
				'type'           => 'flex',
				'flexWrap'       => 'wrap',
				'justifyContent' => 'space-between',
			),
		)
	),
	array(
		'align' => 'full',
		'pad'   => array(
			'top'    => '1rem',
			'right'  => '1.5rem',
			'bottom' => '1rem',
			'left'   => '1.5rem',
		),
	)
);

$ab_footer_links = $ab_public
	? array(
		'Get the plugin'     => $ab_wporg,
		'Live Preview'       => $ab_preview,
		'Support forum'      => $ab_support,
		'Source on GitHub'   => $ab_github,
	)
	: array(
		'Get the plugin'     => $ab_wporg,
		'See the live demo'  => $ab_demo,
		'Support forum'      => $ab_support,
		'Source on GitHub'   => $ab_github,
	);
$ab_footer_link_html = array();
foreach ( $ab_footer_links as $ab_label => $ab_href ) {
	$ab_footer_link_html[] = '<a href="' . esc_url( $ab_href ) . '">' . esc_html( $ab_label ) . '</a>';
}

$ab_footer = $ab_group(
	$ab_join(
		$ab_p( '<strong>RayEtun Accessibility Toolkit</strong>: WCAG checks for your whole site, plus 15 accessible blocks.' ),
		$ab_p( implode( ' · ', $ab_footer_link_html ) ),
		$ab_p( 'The people, products, prices and reviews shown are fictional samples. Photos: WordPress Photo Directory (CC0).', array( 'size' => '0.875rem' ) )
	),
	array(
		'align' => 'full',
		'bg'    => $ab_violet_dark,
		'text'  => '#e9d5ff',
		'link'  => $ab_white,
		'pad'   => array(
			'top'    => '3rem',
			'right'  => '1.5rem',
			'bottom' => '3rem',
			'left'   => '1.5rem',
		),
	)
);

$ab_part( 'header', $ab_header );
$ab_part( 'footer', $ab_footer );

/*
 * ---------------------------------------------------------------------------
 * Finish: no editor welcome guide, fresh caches, mark as done.
 * ---------------------------------------------------------------------------
 */

if ( ! $ab_public ) {
	global $wpdb;
	update_user_meta(
		$ab_admin,
		$wpdb->get_blog_prefix() . 'persisted_preferences',
		array(
			'core/edit-post' => array( 'welcomeGuide' => false ),
			'core'           => array( 'isComplementaryAreaVisible' => true ),
			'_modified'      => gmdate( 'c' ),
		)
	);
}

wp_cache_flush();
update_option( 'ableblocks_demo_seeded', time(), false );
