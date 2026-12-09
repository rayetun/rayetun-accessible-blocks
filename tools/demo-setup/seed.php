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
$ab_acr     = 'https://github.com/rayetun/rayetun-accessible-blocks/tree/trunk/docs/acr';
$ab_raw     = 'https://raw.githubusercontent.com/rayetun/rayetun-accessible-blocks/trunk/';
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
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$classes[]          = $o['class'];
	}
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
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$classes[]          = $o['class'];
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
	$class = 'wp-block-buttons';
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$class             .= ' ' . $o['class'];
	}
	if ( ! empty( $o['justify'] ) ) {
		$attrs['layout'] = array(
			'type'           => 'flex',
			'justifyContent' => $o['justify'],
		);
	}
	return $ab_block( 'buttons', $attrs, '<div class="' . $class . '">' . implode( "\n\n", $inner ) . '</div>' );
};

// $o: align, bg, text, link, pad, anchor, layout ('constrained'|'flex'|'default'), extra attrs.
$ab_group = function ( $inner, $o = array() ) use ( $ab_block, $ab_colors, $ab_padding, $ab_attr_html ) {
	$attrs   = isset( $o['attrs'] ) ? $o['attrs'] : array();
	$classes = array( 'wp-block-group' );
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$classes[]          = $o['class'];
	}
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
		if ( ! empty( $col['class'] ) ) {
			$attrs['className'] = $col['class'];
			$classes[]          = $col['class'];
		}
		list( $c, $s ) = $ab_colors( $col, $attrs );
		$classes       = array_merge( $classes, $c );
		$s             = array_merge( $s, $ab_padding( $col, $attrs ) );
		if ( ! empty( $col['width'] ) ) {
			$attrs['width'] = $col['width'];
			$s[]            = 'flex-basis:' . $col['width'];
		}
		if ( ! empty( $col['radius'] ) ) {
			$attrs['style']['border']['radius'] = $col['radius'];
			$s[]                                = 'border-radius:' . $col['radius'];
		}
		$inner[] = $ab_block( 'column', $attrs, '<div' . $ab_attr_html( $classes, $s ) . '>' . $col['inner'] . '</div>' );
	}
	$attrs   = array();
	$classes = array( 'wp-block-columns' );
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$classes[]          = $o['class'];
	}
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

// $items: inline HTML for each list item.
$ab_list = function ( $items, $o = array() ) use ( $ab_block ) {
	$inner = array();
	foreach ( $items as $item ) {
		$inner[] = $ab_block( 'list-item', array(), '<li>' . $item . '</li>' );
	}
	$attrs = array();
	$class = 'wp-block-list';
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
		$class             .= ' ' . $o['class'];
	}
	return $ab_block( 'list', $attrs, '<ul class="' . $class . '">' . implode( "\n\n", $inner ) . '</ul>' );
};

$ab_html = function ( $raw ) use ( $ab_block ) {
	return $ab_block( 'html', array(), $raw );
};

$ab_join = function () {
	return implode( "\n\n", array_filter( func_get_args(), 'strlen' ) );
};

/*
 * ---------------------------------------------------------------------------
 * Palette (the banner's violets) and section helpers.
 * ---------------------------------------------------------------------------
 */

// Ink and night are deep violets rather than black; lavender is the light band.
// Every pair used for text passes WCAG AA (most pass AAA).
$ab_ink      = '#1b1340';
$ab_violet   = '#5b21b6';
$ab_night    = '#180c3d';
$ab_lavender = '#f4f1fe';
$ab_lilac    = '#d8ccff';
$ab_white    = '#ffffff';
$ab_side     = 'clamp(1.25rem, 4vw, 3rem)';

// A full-width band. $tone: '' (white), 'tint' (lavender) or 'night'.
$ab_band = function ( $inner, $class, $tone = '', $anchor = '' ) use ( $ab_group, $ab_night, $ab_lavender, $ab_lilac, $ab_white, $ab_side ) {
	$o = array(
		'align' => 'full',
		'class' => trim( 'rab-section ' . $class . ( $tone ? ' is-' . $tone : '' ) ),
		'pad'   => array(
			'right' => $ab_side,
			'left'  => $ab_side,
		),
	);
	if ( '' !== $anchor ) {
		$o['anchor'] = $anchor;
	}
	if ( 'night' === $tone ) {
		$o['bg']   = $ab_night;
		$o['text'] = $ab_white;
		$o['link'] = $ab_lilac;
	} elseif ( 'tint' === $tone ) {
		$o['bg'] = $ab_lavender;
	}
	return $ab_group( $inner, $o );
};

// Section heading row: the title on the left, a short lede on the right.
$ab_head = function ( $title, $lede ) use ( $ab_group, $ab_h, $ab_p, $ab_join ) {
	return $ab_group(
		$ab_join( $ab_h( $title, 2 ), $ab_p( $lede, array( 'class' => 'rab-lede' ) ) ),
		array(
			'align'  => 'wide',
			'class'  => 'rab-head',
			'layout' => 'default',
		)
	);
};

$ab_section = function ( $anchor, $title, $lede, $body, $tone = '' ) use ( $ab_band, $ab_head, $ab_join ) {
	return $ab_band( $ab_join( $ab_head( $title, $lede ), $body ), '', $tone, $anchor );
};

$ab_wide = function ( $inner, $class = '' ) use ( $ab_group ) {
	return $ab_group(
		$inner,
		array(
			'align'  => 'wide',
			'layout' => 'default',
			'class'  => $class,
		)
	);
};

// A smaller heading + one line, above a block inside a section.
$ab_sub = function ( $title, $text ) use ( $ab_group, $ab_h, $ab_p, $ab_join ) {
	return $ab_group(
		$ab_join( $ab_h( $title, 3 ), $ab_p( $text ) ),
		array(
			'align'  => 'wide',
			'class'  => 'rab-sub',
			'layout' => 'default',
		)
	);
};

$ab_card = function ( $inner, $class = 'rab-card' ) {
	return array(
		'inner' => $inner,
		'class' => $class,
	);
};

$ab_kbd = function ( $key ) {
	return '<kbd>' . $key . '</kbd>';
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

$ab_on_light = array(
	'fill'    => array(
		'bg'   => $ab_violet,
		'text' => $ab_white,
	),
	'outline' => array( 'text' => $ab_ink ),
);
$ab_on_night = array(
	'fill'    => array(
		'bg'   => $ab_white,
		'text' => $ab_night,
	),
	'outline' => array( 'text' => $ab_white ),
);

// The card beside the headline: what a scan of this very page finds.
$ab_audit = $ab_group(
	$ab_join(
		$ab_group(
			$ab_join(
				$ab_p( 'Scan of this page', array( 'class' => 'rab-audit__label' ) ),
				$ab_p( 'WCAG 2.2 AA', array( 'class' => 'rab-pill' ) )
			),
			array(
				'class'  => 'rab-audit__top',
				'layout' => array(
					'type'           => 'flex',
					'flexWrap'       => 'nowrap',
					'justifyContent' => 'space-between',
				),
			)
		),
		$ab_p( '<strong>0 errors</strong> in an axe-core scan', array( 'class' => 'rab-audit__score' ) ),
		$ab_list(
			array(
				'Every image has alt text, or is marked as decoration',
				'All text meets 4.5:1 contrast',
				'Headings run in order from one H1',
				'Every control works with a keyboard',
				'Animations follow the reduced-motion setting',
			),
			array( 'class' => 'rab-checks' )
		),
		$ab_p( 'Try it: ' . $ab_kbd( 'Tab' ) . ' moves, ' . $ab_kbd( 'Enter' ) . ' uses, ' . $ab_kbd( 'Esc' ) . ' closes.', array( 'class' => 'rab-keys' ) )
	),
	array(
		'class'  => 'rab-audit',
		'layout' => 'default',
	)
);

$ab_hero_text = $ab_join(
	$ab_public ? '' : $ab_p( 'This is a private Live Preview in your browser. Change anything you like.', array( 'class' => 'rab-note' ) ),
	$ab_h( 'Check every page. Build with blocks that pass.', 1 ),
	$ab_p( 'RayEtun Accessibility Toolkit checks your WordPress site against WCAG 2.2 AA, flags problems while you write, and adds 15 blocks that work with a keyboard and a screen reader.', array( 'class' => 'rab-lede' ) ),
	$ab_buttons(
		$ab_public
			? array( array( 'Get it free', $ab_wporg ), array( 'Try the Live Preview', $ab_preview, 'outline' ) )
			: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'Edit this page', $ab_edit, 'outline' ) ),
		$ab_on_light
	),
	$ab_p( 'Free, with every feature included. No overlay, no account, no tracking.', array( 'class' => 'rab-fine' ) )
);

$ab_hero = $ab_band(
	$ab_columns(
		array(
			array(
				'inner' => $ab_hero_text,
				'width' => '56%',
				'class' => 'rab-hero__text',
			),
			array(
				'inner' => $ab_audit,
				'width' => '44%',
			),
		),
		array(
			'align' => 'wide',
			'class' => 'rab-hero__cols',
		)
	),
	'rab-hero',
	'tint'
);

// 2. Jump links (the Table of Contents block) -------------------------------

$ab_jump = $ab_band(
	$ab_wide(
		$ab_block(
			'ableblocks/table-of-contents',
			array(
				'title'    => 'On this page',
				'maxLevel' => 2,
				'preset'   => 'minimal',
			)
		)
	),
	'rab-jump'
);

// 3. The toolkit ------------------------------------------------------------

$ab_stat = function ( $big, $small ) use ( $ab_p ) {
	// One paragraph, not two: a bold paragraph on its own reads as a heading.
	return $ab_p( '<strong>' . $big . '</strong> ' . $small, array( 'class' => 'rab-stat' ) );
};

$ab_window = $ab_group(
	$ab_join(
		$ab_group(
			$ab_join(
				$ab_p( 'Accessibility dashboard', array( 'class' => 'rab-window__title' ) ),
				$ab_p( 'Sample results', array( 'class' => 'rab-pill' ) )
			),
			array(
				'class'  => 'rab-window__bar',
				'layout' => array(
					'type'           => 'flex',
					'flexWrap'       => 'nowrap',
					'justifyContent' => 'space-between',
				),
			)
		),
		$ab_group(
			$ab_join(
				$ab_group(
					$ab_join(
						$ab_stat( '24', 'pages scanned' ),
						$ab_stat( '7', 'errors' ),
						$ab_stat( '12', 'warnings' )
					),
					array(
						'class'  => 'rab-stats',
						'layout' => array(
							'type'     => 'flex',
							'flexWrap' => 'wrap',
						),
					)
				),
				$ab_block(
					'ableblocks/data-table',
					array(
						'caption'    => 'Pages with the most problems',
						'columns'    => array( 'Page', 'Errors', 'Warnings', 'Most common problem' ),
						'rows'       => array(
							array( 'Contact us', '3', '2', 'Form field with no label' ),
							array( 'Our story', '2', '4', 'Image with no alt text' ),
							array( 'Shop', '1', '3', 'Low-contrast text' ),
							array( 'Home', '1', '1', 'Link with no name' ),
							array( 'Blog', '0', '2', 'Heading level skipped' ),
						),
						'sortable'   => true,
						'rowHeaders' => true,
					)
				)
			),
			array(
				'class'  => 'rab-window__body',
				'layout' => 'default',
			)
		)
	),
	array(
		'align'  => 'wide',
		'class'  => 'rab-window',
		'layout' => 'default',
	)
);

$ab_tool_list = array(
	array( 'Site-wide scan', 'Scan every published page with axe-core. See totals, a trend over time, and the worst pages first.' ),
	array( 'Editor checks', 'An Accessibility panel on every block flags what only you can fix, like a table with no caption.' ),
	array( 'Front-end inspector', 'Outline problems on the live page. For low contrast, it suggests a colour that passes.' ),
	array( 'Alt text audit', 'Every image with no alt text on one screen, ready for you to describe. It never guesses.' ),
	array( 'Readability', 'A reading-level estimate as you write, to help you keep the words plain.' ),
	array( 'Reports', 'Export a report, or get a summary by email on a schedule.' ),
);
$ab_tools = array();
foreach ( $ab_tool_list as $ab_t ) {
	$ab_tools[] = $ab_group(
		$ab_join( $ab_h( $ab_t[0], 3 ), $ab_p( $ab_t[1] ) ),
		array(
			'class'  => 'rab-tool',
			'layout' => 'default',
		)
	);
}

$ab_toolkit = $ab_section(
	'toolkit',
	'Find problems where you work',
	'While you write, across every published page, and on the live site. Each result says what is wrong and how to fix it.',
	$ab_join(
		$ab_window,
		$ab_group(
			implode( "\n\n", $ab_tools ),
			array(
				'align'  => 'wide',
				'class'  => 'rab-tools',
				'layout' => array(
					'type'        => 'grid',
					'columnCount' => 3,
				),
			)
		),
		$ab_wide(
			$ab_join(
				$ab_buttons(
					$ab_public
						? array( array( 'Try the toolkit in the Live Preview', $ab_preview ) )
						: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'See the example page', $ab_example_url, 'outline' ) ),
					$ab_on_light
				),
				$ab_public
					? $ab_p( 'The Live Preview opens a private test site in your browser, with the dashboard ready to scan.', array( 'class' => 'rab-fine' ) )
					: $ab_p( 'Press <strong>Scan site</strong> on the dashboard. The example page has problems on purpose, so the scan has something to find.', array( 'class' => 'rab-fine' ) )
			),
			'rab-actions'
		)
	)
);


// 4. Interactive blocks -----------------------------------------------------

// The dialog explains itself: a checklist of what just happened, in the same
// style as the scan card in the hero.
$ab_modal = $ab_block(
	'ableblocks/modal',
	array(
		'triggerText' => 'Open the modal',
		'dialogTitle' => 'A dialog that behaves',
		'className'   => 'rab-dialog',
	),
	$ab_join(
		$ab_group(
			$ab_join(
				$ab_p( 'Native &lt;dialog&gt; element', array( 'class' => 'rab-pill' ) ),
				$ab_h( 'A dialog that behaves', 2, array( 'class' => 'rab-dialog__title' ) ),
				$ab_p( 'All of this happened when you opened it. Now try it with only the keyboard.', array( 'class' => 'rab-dialog__lede' ) )
			),
			array(
				'class'  => 'rab-dialog__head',
				'layout' => 'default',
			)
		),
		$ab_group(
			$ab_list(
				array(
					'<strong>Focus moved in.</strong> The close button is ready for your keyboard.',
					'<strong>Focus stays in.</strong> Tab and Shift+Tab cycle through this dialog, never the page behind it.',
					'<strong>The page went quiet.</strong> Everything behind the dialog is inert, so a screen reader cannot wander off.',
					'<strong>Three ways out.</strong> Escape, the close button, or a click on the dimmed page.',
					'<strong>Focus comes back.</strong> When the dialog closes, you are on the button that opened it.',
				),
				array( 'class' => 'rab-checks' )
			),
			array(
				'class'  => 'rab-dialog__body',
				'layout' => 'default',
			)
		),
		$ab_group(
			$ab_join(
				$ab_p( $ab_kbd( 'Tab' ) . ' moves, ' . $ab_kbd( 'Esc' ) . ' closes.', array( 'class' => 'rab-keys' ) ),
				$ab_buttons(
					array(
						array( 'Read its conformance report', 'https://github.com/rayetun/rayetun-accessible-blocks/blob/trunk/docs/acr/modal.md', 'outline' ),
						$ab_public ? array( 'Get it free', $ab_wporg ) : array( 'Open the dashboard', $ab_dash ),
					)
				)
			),
			array(
				'class'  => 'rab-dialog__foot',
				'layout' => array(
					'type'           => 'flex',
					'flexWrap'       => 'wrap',
					'justifyContent' => 'space-between',
				),
			)
		)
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

// Each block sits on its own stage, with its name, one line, and its keys.
$ab_specimen = function ( $title, $text, $keys, $block ) use ( $ab_group, $ab_h, $ab_p, $ab_join ) {
	return $ab_group(
		$ab_join(
			$ab_group(
				$block,
				array(
					'class'  => 'rab-stage',
					'layout' => 'default',
				)
			),
			$ab_h( $title, 3 ),
			$ab_p( $text ),
			$ab_p( $keys, array( 'class' => 'rab-keys' ) )
		),
		array(
			'class'  => 'rab-specimen',
			'layout' => 'default',
		)
	);
};

$ab_interactive = $ab_section(
	'interactive',
	'Blocks that work without a mouse',
	'Every block on this page can be used with a keyboard alone. ' . $ab_kbd( 'Tab' ) . ' to a control, ' . $ab_kbd( 'Enter' ) . ' to use it, ' . $ab_kbd( 'Esc' ) . ' to close.',
	$ab_join(
		$ab_columns(
			array(
				$ab_specimen( 'Modal', 'Built on the native dialog element. The page behind it is inert while it is open.', $ab_kbd( 'Enter' ) . ' opens, ' . $ab_kbd( 'Esc' ) . ' closes, and focus goes back to the button.', $ab_modal ),
				$ab_specimen( 'Video Popup', 'Nothing loads from YouTube until you press play. Closing the popup stops the video.', $ab_kbd( 'Enter' ) . ' plays, ' . $ab_kbd( 'Esc' ) . ' closes and stops it.', $ab_video ),
			),
			array(
				'align' => 'wide',
				'class' => 'rab-specimens',
			)
		),
		$ab_columns(
			array(
				$ab_specimen( 'Before / After', 'Drag the divider, or focus it and use the arrow keys. Both images are described.', $ab_kbd( '←' ) . ' ' . $ab_kbd( '→' ) . ' move the divider.', $ab_before_after ),
				$ab_specimen( 'Image Hotspot', 'Every pin is a button, and every location is also listed as text below the map.', $ab_kbd( 'Tab' ) . ' between pins, ' . $ab_kbd( 'Esc' ) . ' closes a tooltip.', $ab_hotspot ),
			),
			array(
				'align' => 'wide',
				'class' => 'rab-specimens',
			)
		)
	),
	'tint'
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
	'Carousels that wait for you',
	'Nothing moves on its own. Every control has a name, and every slide can be reached with a keyboard.',
	$ab_join(
		$ab_slider,
		$ab_sub( 'Products', 'Product Cards in a carousel. Each card has one link, named after the product.' ),
		$ab_carousel,
		$ab_sub( 'Testimonials', 'A grid here; the same block also works as a carousel. Ratings are read out as text.' ),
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

// A year or more away, so the countdown on the public demo never runs out.
$ab_deadline_year = (int) gmdate( 'Y' ) + 1;
$ab_countdown     = $ab_block(
	'ableblocks/countdown',
	array(
		'targetDate'    => $ab_deadline_year . '-12-31T23:59:00',
		'preset'        => 'cards',
		'size'          => 'large',
		'accentColor'   => $ab_violet,
		'heading'       => 'Northwind Home’s second studio opens in',
		'expiryMessage' => 'The second studio is open. Come and see us.',
		'align'         => 'wide',
	)
);

$ab_content = $ab_section(
	'content',
	'A sample shop, built with the blocks',
	'Northwind Home is made up. The billing switch, the countdown and the cards are the real blocks.',
	$ab_join(
		$ab_sub( 'Pricing Table', 'Switch between monthly and annual billing. The new prices are announced to screen readers.' ),
		$ab_pricing,
		$ab_group(
			$ab_join(
				$ab_countdown,
				$ab_p( 'The ticking numbers are hidden from screen readers; the deadline is given as text instead.', array( 'class' => 'rab-fine' ) )
			),
			array(
				'align'  => 'wide',
				'class'  => 'rab-countdown-band',
				'bg'     => $ab_night,
				'text'   => $ab_white,
				'layout' => 'default',
			)
		),
		$ab_sub( 'Product Card and Testimonial styles', 'Four looks for a product, three for a quote. Pick one per block in the sidebar.' ),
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
	)
);

// 7. Query Grid --------------------------------------------------------------

$ab_posts_section = $ab_section(
	'posts',
	'Posts you can filter',
	'Pick a category. The Query Grid announces how many posts match, so screen-reader users hear the result too.',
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
	),
	'tint'
);

// 8. Works on every block ---------------------------------------------------

$ab_every = $ab_section(
	'every-block',
	'Two settings for any block',
	'Motion and Conditional Display work on core blocks too, not just these fifteen.',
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
		array(
			'align' => 'wide',
			'class' => 'rab-pair',
		)
	),
	'night'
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
	'All 15 blocks, at a glance',
	'Sort by any column. Each block has a published Accessibility Conformance Report.',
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
		$ab_wide( $ab_p( '<a href="' . esc_url( $ab_acr ) . '">Read the Accessibility Conformance Reports</a>' ), 'rab-actions' )
	)
);

// 10. FAQ + closing call to action ------------------------------------------

$ab_faq = $ab_band(
	$ab_columns(
		array(
			array(
				'width' => '36%',
				'inner' => $ab_join(
					$ab_h( 'Questions', 2 ),
					$ab_p( 'Short answers. The <a href="' . esc_url( $ab_wporg ) . '">plugin page</a> has the long ones.', array( 'class' => 'rab-lede' ) )
				),
			),
			array(
				'width' => '64%',
				'inner' => $ab_join(
					$ab_details( 'Is this an accessibility overlay?', 'No. It never adds a widget or changes your pages behind your back. It shows you problems so you can fix them in your content and theme.' ),
					$ab_details( 'Will it make my site compliant?', 'No tool can promise that. Automated checks find some WCAG issues, not all of them. Use the results together with keyboard and screen-reader testing.' ),
					$ab_details( 'Does it send my data anywhere?', 'No. Scans run in your browser, and the results are stored in your own database.' ),
					$ab_details( 'Do the product blocks need WooCommerce?', 'No. You type in the product details yourself.' )
				),
			),
		),
		array(
			'align' => 'wide',
			'class' => 'rab-faq',
		)
	),
	'',
	'tint',
	'faq'
);

$ab_cta = $ab_band(
	$ab_wide(
		$ab_join(
			$ab_h( 'Make your next page accessible from the start', 2 ),
			$ab_p( $ab_public ? 'Free on WordPress.org, with every feature included.' : 'Everything here is yours to change. Nothing leaves your browser.', array( 'class' => 'rab-lede' ) ),
			$ab_buttons(
				$ab_public
					? array( array( 'Get it free', $ab_wporg ), array( 'Try the Live Preview', $ab_preview, 'outline' ) )
					: array( array( 'Open the Accessibility dashboard', $ab_dash ), array( 'See the live demo', $ab_demo, 'outline' ) ),
				$ab_on_night
			)
		),
		'rab-cta__inner'
	),
	'rab-cta',
	'night',
	'get-started'
);

$ab_landing = $ab_join( $ab_hero, $ab_jump, $ab_toolkit, $ab_interactive, $ab_carousels, $ab_content, $ab_posts_section, $ab_every, $ab_glance, $ab_faq, $ab_cta );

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

// Public site: a real /favicon.ico from the same icon. Some hosts answer that
// path themselves, before WordPress can redirect it to the site icon. The ICO
// holds PNG images (16, 32 and 48 px), which every current browser reads.
if ( $ab_public && $ab_logo && ! file_exists( ABSPATH . 'favicon.ico' ) && wp_is_writable( ABSPATH ) ) {
	$ab_ico_src  = get_attached_file( $ab_logo );
	$ab_ico_pngs = array();
	foreach ( array( 16, 32, 48 ) as $ab_px ) {
		$ab_editor = $ab_ico_src ? wp_get_image_editor( $ab_ico_src ) : null;
		if ( ! $ab_editor || is_wp_error( $ab_editor ) || is_wp_error( $ab_editor->resize( $ab_px, $ab_px, true ) ) ) {
			break;
		}
		$ab_saved = $ab_editor->save( get_temp_dir() . 'rab-favicon-' . $ab_px . '.png', 'image/png' );
		if ( is_wp_error( $ab_saved ) || empty( $ab_saved['path'] ) ) {
			break;
		}
		$ab_ico_pngs[ $ab_px ] = (string) file_get_contents( $ab_saved['path'] );
		@unlink( $ab_saved['path'] );
	}
	if ( 3 === count( array_filter( $ab_ico_pngs, 'strlen' ) ) ) {
		$ab_ico_head = pack( 'vvv', 0, 1, 3 );
		$ab_ico_body = '';
		$ab_ico_off  = 6 + 16 * 3;
		foreach ( $ab_ico_pngs as $ab_px => $ab_png ) {
			$ab_ico_head .= pack( 'CCCCvvVV', $ab_px, $ab_px, 0, 0, 1, 32, strlen( $ab_png ), $ab_ico_off );
			$ab_ico_off  += strlen( $ab_png );
			$ab_ico_body .= $ab_png;
		}
		file_put_contents( ABSPATH . 'favicon.ico', $ab_ico_head . $ab_ico_body );
	}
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
		'label'         => 'Blocks',
		// Sized to its columns, not to the short nav it sits in.
		'panelWidth'    => 'content',
		'panelAlign'    => 'center',
		'panelMaxWidth' => 760,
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

$ab_part = function ( $slug, $content, $area = '' ) use ( $ab_theme ) {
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
		wp_set_object_terms( $id, $area ? $area : $slug, 'wp_template_part_area' );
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
		'class' => 'rab-header',
		'pad'   => array(
			'top'    => '0.875rem',
			'right'  => $ab_side,
			'bottom' => '0.875rem',
			'left'   => $ab_side,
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
$ab_footer_items = array();
foreach ( $ab_footer_links as $ab_label => $ab_href ) {
	$ab_footer_items[] = '<a href="' . esc_url( $ab_href ) . '">' . esc_html( $ab_label ) . '</a>';
}

$ab_footer = $ab_group(
	$ab_join(
		$ab_columns(
			array(
				array(
					'width' => '60%',
					'inner' => $ab_join(
						$ab_p( '<strong>RayEtun Accessibility Toolkit</strong>', array( 'class' => 'rab-footer__name' ) ),
						$ab_p( 'WCAG checks for your whole WordPress site, plus 15 blocks that work with a keyboard and a screen reader.' )
					),
				),
				array(
					'width' => '40%',
					'inner' => $ab_list( $ab_footer_items, array( 'class' => 'rab-footer__links' ) ),
				),
			),
			array( 'align' => 'wide' )
		),
		$ab_wide(
			$ab_p( 'The people, products, prices and reviews shown are fictional samples. Photos: WordPress Photo Directory (CC0).' ),
			'rab-footer__note'
		)
	),
	array(
		'align' => 'full',
		'class' => 'rab-footer',
		'bg'    => '#120830',
		'text'  => $ab_lilac,
		'link'  => $ab_white,
		'pad'   => array(
			'right' => $ab_side,
			'left'  => $ab_side,
		),
	)
);

$ab_part( 'header', $ab_header );
$ab_part( 'footer', $ab_footer );

// Some themes (Ipsum, Playground's default) ship a search that is only an icon
// and expands on click. In WordPress 7.2 that button has no accessible name
// and its hidden field can still take focus, so every page fails a scan for a
// reason that has nothing to do with this plugin.
$ab_icon_search = '/"buttonPosition"\s*:\s*"button-only"/';
foreach ( array_unique( array( get_stylesheet_directory(), get_template_directory() ) ) as $ab_dir ) {
	foreach ( (array) glob( $ab_dir . '/parts/*.html' ) as $ab_file ) {
		$ab_slug = basename( $ab_file, '.html' );
		$ab_tpl  = function_exists( 'get_block_template' ) ? get_block_template( $ab_theme . '//' . $ab_slug, 'wp_template_part' ) : null;
		if ( $ab_tpl && 'theme' !== $ab_tpl->source ) {
			continue; // Already edited on this site.
		}
		$ab_part_html = (string) file_get_contents( $ab_file );
		// Parts often just point at a pattern (Ipsum's does); look inside it.
		if ( function_exists( 'resolve_pattern_blocks' ) ) {
			$ab_part_html = serialize_blocks( resolve_pattern_blocks( parse_blocks( $ab_part_html ) ) );
		}
		if ( ! preg_match( $ab_icon_search, $ab_part_html ) ) {
			continue;
		}
		// A part that is only a search bar (Ipsum pins one to the bottom of the
		// screen) is left empty; anywhere else the field is simply shown.
		$ab_fixed = false !== strpos( $ab_slug, 'search' )
			? ''
			: preg_replace( $ab_icon_search, '"buttonPosition":"button-inside"', $ab_part_html );
		$ab_part( $ab_slug, $ab_fixed, $ab_tpl && $ab_tpl->area ? $ab_tpl->area : 'uncategorized' );
	}
}

/*
 * ---------------------------------------------------------------------------
 * Site styles: the typeface and the demo's CSS, saved to the theme's global
 * styles (Appearance > Editor > Styles > Additional CSS), so they can be
 * edited or removed like any other site style.
 * ---------------------------------------------------------------------------
 */

// Atkinson Hyperlegible Next (SIL Open Font License), from the Braille
// Institute, made for readers with low vision. One variable file, weights
// 200 to 800. Saved to the site's fonts folder; if the download fails, the
// CSS falls back to the system font.
$ab_font_url = array();
if ( function_exists( 'wp_get_font_dir' ) ) {
	$ab_font_dir  = wp_get_font_dir();
	$ab_font_urls = array();
	foreach ( array(
		'normal' => 'https://fonts.gstatic.com/s/atkinsonhyperlegiblenext/v7/NaPNcYPdHfdVxJw0IfIP0lvYFqijb-UxCtm5_wdGseiJn3o.woff2',
		'italic' => 'https://fonts.gstatic.com/s/atkinsonhyperlegiblenext/v7/NaPPcYPdHfdVxJw0IfIP0lvYFqijb-UxCtm5_wdGseiMr3i-oQ.woff2',
	) as $ab_style => $ab_src_url ) {
		$ab_font_file = 'atkinson-hyperlegible-next-' . $ab_style . '-latin.woff2';
		$ab_font_path = trailingslashit( $ab_font_dir['path'] ) . $ab_font_file;
		if ( ! file_exists( $ab_font_path ) ) {
			$ab_tmp = download_url( $ab_src_url, 30 );
			if ( ! is_wp_error( $ab_tmp ) ) {
				wp_mkdir_p( $ab_font_dir['path'] );
				@copy( $ab_tmp, $ab_font_path );
				@unlink( $ab_tmp );
			}
		}
		if ( file_exists( $ab_font_path ) ) {
			$ab_font_urls[ $ab_style ] = $ab_https( trailingslashit( $ab_font_dir['url'] ) . $ab_font_file );
		}
	}
	$ab_font_url = $ab_font_urls;
}

$ab_css = <<<'CSS'
body {
	--rab-ink: #1b1340;
	--rab-ink-2: #4a4366;
	--rab-violet: #5b21b6;
	--rab-night: #180c3d;
	--rab-lavender: #f4f1fe;
	--rab-line: #e2dcf5;
	--rab-lilac: #d8ccff;
	--rab-pass: #0b7a4b;
	--rab-focus: #ffcf3a;
	--rab-font: "Atkinson Hyperlegible Next", system-ui, -apple-system, "Segoe UI", sans-serif;
	font-family: var(--rab-font);
	color: var(--rab-ink);
	-webkit-font-smoothing: antialiased;
}
body, h1, h2, h3, h4, h5, h6, .wp-element-button, .wp-block-button__link, button, input, select, textarea, .wp-block-site-title, .wp-block-navigation {
	font-family: var(--rab-font);
}
h1, h2, h3, h4 { text-wrap: balance; }
p, li { text-wrap: pretty; }

/* Focus: an ink ring with a yellow halo, visible on light and dark bands. */
a:focus-visible, button:focus-visible, summary:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, [tabindex]:focus-visible {
	outline: 3px solid var(--rab-ink);
	outline-offset: 2px;
	box-shadow: 0 0 0 6px var(--rab-focus);
}

/* Bands -------------------------------------------------------------- */
.rab-section {
	margin-top: 0 !important;
	margin-bottom: 0 !important;
	padding-top: clamp(4.5rem, 9vw, 7.5rem);
	padding-bottom: clamp(4.5rem, 9vw, 7.5rem);
}
.rab-section:not(.is-night) { color: var(--rab-ink); }
.rab-section + .rab-section:not(.is-tint):not(.is-night) { border-top: 1px solid var(--rab-line); }
.rab-section > * + * { margin-top: clamp(2.5rem, 5vw, 4rem); }

.rab-section h2, .rab-faq h2 {
	margin: 0;
	font-size: clamp(2.125rem, 1.35rem + 2.6vw, 3.5rem);
	font-weight: 760;
	line-height: 1.05;
	letter-spacing: -0.025em;
}
.rab-head {
	display: grid;
	grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
	gap: 1.25rem clamp(2rem, 6vw, 6rem);
	align-items: end;
}
.rab-head > * { margin: 0 !important; }
.rab-head h2 { max-width: 16ch; }
.rab-lede {
	max-width: 42ch;
	font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.25rem);
	line-height: 1.55;
	color: var(--rab-ink-2);
}
.is-night .rab-lede { color: var(--rab-lilac); }
.rab-fine { margin: 0; font-size: 0.9375rem; color: var(--rab-ink-2); }
.is-night .rab-fine, .rab-countdown-band .rab-fine { color: var(--rab-lilac); }

/* Keycaps: the keys you press, shown as keys. */
.rab-section kbd {
	display: inline-block;
	min-width: 1.9em;
	padding: 0.02em 0.5em 0.08em;
	border: 1px solid #c9bdf0;
	border-bottom-width: 3px;
	border-radius: 7px;
	background: #fff;
	color: var(--rab-ink);
	font: inherit;
	font-size: 0.85em;
	font-weight: 700;
	line-height: 1.45;
	text-align: center;
	white-space: nowrap;
}
.rab-keys { font-size: 0.9375rem; color: var(--rab-ink-2); }

/* Buttons ------------------------------------------------------------- */
.wp-block-button__link {
	padding: 0.95rem 1.5rem;
	border-radius: 12px;
	font-size: 1.0625rem;
	font-weight: 700;
	line-height: 1.2;
}
.wp-block-button.is-style-outline > .wp-block-button__link {
	padding: calc(0.95rem - 2px) calc(1.5rem - 2px);
	border: 2px solid currentColor;
	background: transparent;
}
@media (prefers-reduced-motion: no-preference) {
	.wp-block-button__link { transition: transform 0.15s ease; }
	.wp-block-button__link:hover { transform: translateY(-1px); }
}

/* Hero ---------------------------------------------------------------- */
.rab-hero { padding-top: clamp(3.5rem, 8vw, 7rem); padding-bottom: clamp(4rem, 8vw, 7rem); }
.rab-hero__cols { align-items: center !important; gap: clamp(2.5rem, 6vw, 6rem) !important; }
.rab-hero h1 {
	max-width: 12ch;
	margin: 0 0 1.5rem;
	font-size: clamp(2.75rem, 1.4rem + 4.6vw, 5.25rem);
	font-weight: 800;
	line-height: 0.98;
	letter-spacing: -0.035em;
}
.rab-hero .rab-lede { max-width: 36ch; margin: 0 0 2rem; font-size: clamp(1.125rem, 1rem + 0.45vw, 1.375rem); }
.rab-hero .wp-block-buttons { margin: 0 0 1.25rem; }
.rab-note {
	display: inline-block;
	margin: 0 0 1.75rem;
	padding: 0.4rem 0.9rem;
	border: 1px solid #cfc3f3;
	border-radius: 999px;
	background: #fff;
	font-size: 0.9375rem;
	color: var(--rab-ink-2);
}

/* The audit card is drawn as if it had keyboard focus. */
.rab-audit {
	padding: clamp(1.5rem, 3vw, 2.25rem);
	border-radius: 20px;
	background: #fff;
	box-shadow:
		0 0 0 1px var(--rab-line),
		0 0 0 9px var(--rab-lavender),
		0 0 0 12px var(--rab-ink),
		0 0 0 18px var(--rab-focus),
		0 40px 70px -30px rgba(40, 16, 110, 0.45);
}
.rab-audit > * { margin: 0 !important; }
.rab-audit > * + * { margin-top: 1.25rem !important; }
.rab-audit__top { align-items: center !important; }
.rab-audit__label { font-weight: 700; }
.rab-pill {
	padding: 0.2rem 0.7rem;
	border-radius: 999px;
	background: var(--rab-lavender);
	color: var(--rab-violet);
	font-size: 0.8125rem;
	font-weight: 700;
	white-space: nowrap;
}
.rab-audit__score { color: var(--rab-ink-2); }
.rab-audit__score strong {
	display: block;
	margin-bottom: 0.35rem;
	font-size: clamp(2.75rem, 2rem + 2.5vw, 3.75rem);
	font-weight: 800;
	line-height: 1;
	letter-spacing: -0.03em;
	color: var(--rab-pass);
}
.rab-checks { margin: 0; padding: 0; list-style: none; }
.rab-checks li {
	position: relative;
	margin: 0;
	padding: 0.7rem 0 0.7rem 2.1rem;
	border-top: 1px solid var(--rab-line);
	line-height: 1.4;
}
.rab-checks li::before {
	content: "";
	position: absolute;
	top: 0.72rem;
	left: 0;
	width: 1.35rem;
	height: 1.35rem;
	border-radius: 50%;
	background: var(--rab-pass) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 0.85rem no-repeat;
}

/* Jump links (Table of Contents) -------------------------------------- */
.rab-jump { padding-top: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--rab-line); }

/* Toolkit ------------------------------------------------------------- */
.rab-window {
	overflow: hidden;
	border: 1px solid var(--rab-line);
	border-radius: 18px;
	background: #fff;
	box-shadow: 0 50px 90px -50px rgba(40, 16, 110, 0.45);
}
.rab-window > * { margin: 0 !important; }
.rab-window__bar { padding: 0.9rem 1.5rem; background: var(--rab-night); color: #fff; align-items: center !important; }
.rab-window__bar p { margin: 0; }
.rab-window__title { font-weight: 700; }
.rab-window__bar .rab-pill { background: rgba(255, 255, 255, 0.12); color: var(--rab-lilac); }
.rab-window__body { padding: clamp(1.25rem, 3vw, 2.25rem); }
.rab-window__body > * { margin-top: 0 !important; }
.rab-stats { gap: 1rem !important; margin-bottom: 1.75rem !important; }
.rab-stat {
	flex: 1 1 9rem;
	margin: 0;
	padding: 1rem 1.25rem;
	border-radius: 12px;
	background: var(--rab-lavender);
	color: var(--rab-ink-2);
	font-size: 0.9375rem;
}
.rab-stat strong {
	display: block;
	font-size: 2.25rem;
	font-weight: 800;
	line-height: 1.1;
	letter-spacing: -0.02em;
	color: var(--rab-ink);
}
.rab-tools { gap: 0 clamp(1.5rem, 4vw, 3rem) !important; }
.rab-tool { margin: 0 !important; padding-top: 1.25rem; border-top: 2px solid var(--rab-ink); }
.rab-tool h3 { margin: 0 0 0.5rem; font-size: 1.25rem; font-weight: 750; }
.rab-tool p { margin: 0 0 2.25rem; color: var(--rab-ink-2); }
.rab-actions > * { margin-top: 0 !important; }
.rab-actions .wp-block-buttons { margin-bottom: 1rem; }

/* Blocks on stages ---------------------------------------------------- */
.rab-specimens { gap: clamp(1.5rem, 3vw, 2.5rem) !important; }
.rab-specimens + .rab-specimens { margin-top: clamp(2.5rem, 5vw, 4rem) !important; }
.rab-specimen > * { margin: 0 !important; }
.rab-stage {
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 16rem;
	margin-bottom: 1.25rem !important;
	padding: clamp(1rem, 2.5vw, 1.75rem);
	border: 1px solid var(--rab-line);
	border-radius: 18px;
	background: #fff;
}
.rab-stage > * { width: 100%; margin: 0 !important; }
.rab-specimen h3 { margin: 0 0 0.4rem !important; font-size: 1.375rem; font-weight: 750; }
.rab-specimen p { margin: 0 0 0.6rem !important; color: var(--rab-ink-2); }

.rab-sub { margin-top: clamp(3.5rem, 7vw, 5.5rem) !important; }
.rab-sub h3 { margin: 0 0 0.35rem; font-size: 1.5rem; font-weight: 750; }
.rab-sub p { max-width: 62ch; margin: 0; color: var(--rab-ink-2); }
.rab-section > .rab-sub + * { margin-top: 1.75rem; }

.rab-countdown-band {
	margin-top: clamp(3.5rem, 7vw, 5.5rem) !important;
	padding: clamp(2.25rem, 5vw, 3.75rem) clamp(1.25rem, 4vw, 3rem);
	border-radius: 24px;
	text-align: center;
}
.rab-countdown-band .rab-fine { margin-top: 1.5rem; }

/* Night bands --------------------------------------------------------- */
.is-night .rab-card {
	padding: clamp(1.5rem, 3vw, 2.25rem);
	border: 1px solid rgba(216, 204, 255, 0.24);
	border-radius: 20px;
	background: rgba(255, 255, 255, 0.05);
}
.is-night .rab-card h3 { margin-top: 0; font-size: 1.5rem; }
.is-night .rab-card p { color: #ebe5ff; }
.rab-pair { gap: clamp(1.25rem, 3vw, 2rem) !important; }

/* FAQ ----------------------------------------------------------------- */
.rab-faq { gap: clamp(2rem, 6vw, 6rem) !important; }
.rab-faq .rab-lede { margin-top: 1.25rem; }
.rab-faq .wp-block-details { margin: 0; padding: 1.25rem 0; border-top: 1px solid #d6cdf3; }
.rab-faq .wp-block-details:last-child { border-bottom: 1px solid #d6cdf3; }
.rab-faq summary {
	display: flex;
	justify-content: space-between;
	gap: 1rem;
	font-size: 1.1875rem;
	font-weight: 700;
	list-style: none;
	cursor: pointer;
}
.rab-faq summary::-webkit-details-marker { display: none; }
.rab-faq summary::after { content: "+"; font-size: 1.5rem; font-weight: 400; line-height: 1; color: var(--rab-violet); }
.rab-faq details[open] > summary::after { content: "\2212"; }
.rab-faq details p { max-width: 60ch; margin: 0.75rem 0 0; color: var(--rab-ink-2); }

/* Closing call to action ---------------------------------------------- */
.rab-cta { padding-top: clamp(5rem, 11vw, 9rem); padding-bottom: clamp(5rem, 11vw, 9rem); }
.rab-cta h2 { max-width: 14ch; margin: 0 0 1.5rem; font-size: clamp(2.5rem, 1.4rem + 4.2vw, 4.75rem); line-height: 1; letter-spacing: -0.035em; }
.rab-cta .rab-lede { margin: 0 0 2.25rem; }

/* Header and footer --------------------------------------------------- */
.rab-header { border-bottom: 1px solid var(--rab-line); background: #fff; }
.rab-header .wp-block-site-title { font-size: 1.0625rem; font-weight: 800; letter-spacing: -0.01em; }
.rab-header .wp-block-site-title a { color: var(--rab-ink); text-decoration: none; }
.rab-header .wp-block-navigation { font-size: 1rem; font-weight: 600; color: var(--rab-ink); }
.rab-header .wp-block-button__link { padding: 0.7rem 1.15rem; font-size: 0.9375rem; }
/* The Blocks mega menu: three roomy columns, each link a comfortable target. */
.rab-header .ableblocks-mega-menu__panel { padding: 28px 32px 24px; border-radius: 16px; border: 1px solid var(--rab-line); box-shadow: 0 24px 60px -20px rgb(40 16 110 / 35%); }
.rab-header .ableblocks-mega-menu__panel .wp-block-columns { gap: 40px; margin: 0; flex-wrap: nowrap; }
.rab-header .ableblocks-mega-menu__panel .wp-block-column { min-inline-size: 168px; }
.rab-header .ableblocks-mega-menu__panel p { margin: 0 0 10px; font-size: 0.8125rem; font-weight: 700; color: var(--rab-ink-2); white-space: nowrap; }
.rab-header .ableblocks-mega-menu__panel ul { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.rab-header .ableblocks-mega-menu__panel li { margin: 0; }
.rab-header .ableblocks-mega-menu__panel li a { display: block; margin-inline: -12px; padding: 8px 12px; border-radius: 8px; color: var(--rab-ink); font-weight: 500; text-decoration: none; white-space: nowrap; }
.rab-header .ableblocks-mega-menu__panel li a:hover { background: var(--rab-lavender); color: var(--rab-violet); }
.rab-header .ableblocks-mega-menu__panel li a:focus-visible { outline: 3px solid var(--rab-focus); outline-offset: 0; }
.rab-footer { padding-top: clamp(3.5rem, 7vw, 5rem); padding-bottom: 2.5rem; }
.rab-footer__name { font-size: 1.25rem; color: #fff; }
.rab-footer__links { display: grid; gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
.rab-footer__note { margin-top: 3rem !important; padding-top: 1.5rem; border-top: 1px solid rgba(216, 204, 255, 0.2); font-size: 0.875rem; }

.rab-checks li { list-style: none; }
.rab-checks li::marker { content: none; }

/* Jump links: one quiet row. */
.rab-jump .ableblocks-toc {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	gap: 0.5rem 1.75rem;
	margin: 0;
	padding: 0;
	border: 0;
	background: none;
	box-shadow: none;
}
.rab-jump .ableblocks-toc__title {
	margin: 0;
	font-size: 0.9375rem;
	font-weight: 700;
	letter-spacing: 0;
	text-transform: none;
	color: var(--rab-ink);
}
.rab-jump .ableblocks-toc__list { display: flex; flex-wrap: wrap; gap: 0.35rem 1.5rem; margin: 0; padding: 0; list-style: none; }
.rab-jump .ableblocks-toc__item { margin: 0; padding: 0; }
.rab-jump .ableblocks-toc__item::before { display: none; }
.rab-jump .ableblocks-toc__link { font-size: 0.9375rem; color: var(--rab-ink-2); text-decoration: none; }
.rab-jump .ableblocks-toc__link:hover { color: var(--rab-violet); text-decoration: underline; }

/* Stages line up across a row. */
.rab-specimens > .wp-block-column { display: flex; flex-direction: column; }
.rab-specimens .rab-specimen { display: flex; flex: 1 1 auto; flex-direction: column; }
.rab-specimens .rab-stage { flex: 1 1 auto; }
.rab-stage .ableblocks-modal { display: flex; justify-content: center; }

/* The demo dialog. */
.rab-dialog .ableblocks-modal__dialog {
	max-inline-size: min(48rem, calc(100vw - 2rem));
	border-radius: 20px;
	background: #fff;
	color: var(--rab-ink);
	box-shadow: 0 0 0 1px var(--rab-line), 0 40px 80px -20px rgba(24, 12, 61, 0.55);
}
.rab-dialog .ableblocks-modal__dialog::backdrop { background: rgba(24, 12, 61, 0.62); }
.rab-dialog .ableblocks-modal__frame { padding: 0; }
.rab-dialog .ableblocks-modal__close { inset-block-start: 0.75rem; inset-inline-end: 0.75rem; border-radius: 12px; color: var(--rab-ink); }
.rab-dialog .ableblocks-modal__close:hover { background: rgba(91, 33, 182, 0.1); }
.rab-dialog__head {
	padding: 1.75rem 4.5rem 1.5rem 1.75rem;
	border-bottom: 1px solid var(--rab-line);
	background: var(--rab-lavender);
}
.rab-dialog__head > * { margin: 0 !important; }
.rab-dialog__head > * + * { margin-top: 0.6rem !important; }
.rab-dialog__head .rab-pill { display: inline-block; background: #fff; }
.rab-dialog__title {
	font-size: clamp(1.5rem, 1.2rem + 1vw, 1.875rem) !important;
	line-height: 1.15;
	letter-spacing: -0.02em;
}
.rab-dialog__lede { color: var(--rab-ink-2); text-wrap: pretty; }
.rab-dialog__body { padding: 0.5rem 1.75rem; }
.rab-dialog__body .rab-checks { padding: 0 !important; }
.rab-dialog__body .rab-checks li:first-child { border-top: 0; }
.rab-dialog__foot {
	align-items: center !important;
	gap: 1rem !important;
	padding: 1.25rem 1.75rem 1.75rem;
	border-top: 1px solid var(--rab-line);
}
.rab-dialog__foot > * { margin: 0 !important; }
.rab-dialog__foot .wp-block-buttons { gap: 0.6rem; }

/* Plugin blocks, in this site's colours. */
.rab-section .ableblocks-pricing-plan { padding: clamp(1.5rem, 3vw, 2.25rem); border-radius: 18px; }
.rab-section .ableblocks-pricing-plan__name { font-size: 1.25rem; font-weight: 750; }
.rab-section .ableblocks-pricing-plan__price { font-size: 2.75rem; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
.rab-section .ableblocks-pricing-plan.is-featured { border: 2px solid var(--rab-violet); box-shadow: 0 30px 60px -35px rgba(40, 16, 110, 0.5); }
.rab-section .ableblocks-pricing-plan__badge { background: var(--rab-violet); color: #fff; }

/* FAQ: question left, plus sign right. */
.rab-faq summary { text-align: left; }
.rab-faq summary::before { display: none; content: none; }

/* Closing call to action: headline left, words and buttons right. */
.rab-cta__inner { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 6vw, 6rem); align-items: end; }
.rab-cta__inner > * { margin: 0 !important; }
.rab-cta__inner h2 { grid-row: span 2; }
.rab-cta__inner .rab-lede { align-self: end; }
.rab-cta__inner .wp-block-buttons { align-self: start; }
@media (max-width: 781px) { .rab-cta__inner { grid-template-columns: minmax(0, 1fr); } .rab-cta__inner h2 { grid-row: auto; } }

/* Slides share one shape, whatever the photo. */
.rab-section .ableblocks-slider img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; }

/* Billing switch in the brand colour. */
.rab-section .ableblocks-pricing-table__option input:checked + span { background: var(--rab-violet); border-color: var(--rab-violet); color: #fff; }

/* Tools: three across, then two, then one. */
.rab-tools { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
@media (max-width: 1000px) { .rab-tools { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
@media (max-width: 600px) { .rab-tools { grid-template-columns: minmax(0, 1fr) !important; } }

@media (max-width: 781px) {
	.rab-head { grid-template-columns: minmax(0, 1fr); }
	.rab-audit { margin: 18px; }
}
/* Phones: one header row. The hero's own button takes over from the header one. */
@media (max-width: 600px) {
	.rab-header > .alignwide { flex-wrap: nowrap; }
	.rab-header .wp-block-buttons { display: none; }
}
CSS;

$ab_styles = function ( $css, $font_url ) {
	if ( ! class_exists( 'WP_Theme_JSON_Resolver' ) || ! method_exists( 'WP_Theme_JSON_Resolver', 'get_user_data_from_wp_global_styles' ) ) {
		return;
	}
	$post = WP_Theme_JSON_Resolver::get_user_data_from_wp_global_styles( wp_get_theme(), true );
	if ( empty( $post['ID'] ) ) {
		return;
	}
	$data = json_decode( (string) $post['post_content'], true );
	$data = is_array( $data ) ? $data : array();

	$data['version']                     = 3;
	$data['isGlobalStylesUserThemeJSON'] = true;
	$data['styles']['css']               = $css;

	// Buttons in the brand violet, including the plugin blocks' own buttons.
	$data['styles']['elements']['button']['color']['background']       = '#5b21b6';
	$data['styles']['elements']['button']['color']['text']             = '#ffffff';
	$data['styles']['elements']['button']['border']['radius']          = '12px';
	$data['styles']['elements']['button'][':hover']['color']['background'] = '#4c1d95';
	$data['styles']['elements']['button'][':hover']['color']['text']   = '#ffffff';

	if ( ! empty( $font_url['normal'] ) ) {
		$faces = array();
		foreach ( $font_url as $style => $src ) {
			$faces[] = array(
				'fontFamily'  => 'Atkinson Hyperlegible Next',
				'fontStyle'   => $style,
				'fontWeight'  => '200 800',
				'fontDisplay' => 'swap',
				'src'         => $src,
			);
		}
		$family = array(
			'name'       => 'Atkinson Hyperlegible Next',
			'slug'       => 'atkinson-hyperlegible-next',
			'fontFamily' => '"Atkinson Hyperlegible Next", system-ui, sans-serif',
			'fontFace'   => $faces,
		);
		$custom = isset( $data['settings']['typography']['fontFamilies']['custom'] ) ? (array) $data['settings']['typography']['fontFamilies']['custom'] : array();
		$custom = array_values(
			array_filter(
				$custom,
				function ( $f ) {
					return ! isset( $f['slug'] ) || 'atkinson-hyperlegible-next' !== $f['slug'];
				}
			)
		);
		$custom[] = $family;
		$data['settings']['typography']['fontFamilies']['custom'] = $custom;

		$var = 'var(--wp--preset--font-family--atkinson-hyperlegible-next)';
		$data['styles']['typography']['fontFamily']                      = $var;
		$data['styles']['elements']['heading']['typography']['fontFamily'] = $var;
		$data['styles']['elements']['button']['typography']['fontFamily']  = $var;
	}

	wp_update_post(
		array(
			'ID'           => $post['ID'],
			'post_content' => wp_slash( wp_json_encode( $data ) ),
		)
	);
};
$ab_styles( $ab_css, $ab_font_url );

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
