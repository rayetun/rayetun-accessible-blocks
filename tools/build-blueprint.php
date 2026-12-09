<?php
/**
 * Build the WordPress.org Live Preview blueprint.
 *
 * Embeds tools/demo-setup/seed.php in a runPHP step and writes
 * .wordpress-org/blueprints/blueprint.json, which the release deploy sends to
 * SVN assets/blueprints/. Never edit the JSON by hand: change the seed, then
 *
 *     php tools/build-blueprint.php
 *
 * @package RayEtunAccessibleBlocks
 */

$root = dirname( __DIR__ );
$seed = file_get_contents( $root . '/tools/demo-setup/seed.php' );

if ( false === $seed || 0 !== strpos( $seed, '<?php' ) ) {
	fwrite( STDERR, "seed.php is missing or does not start with <?php\n" );
	exit( 1 );
}

$blueprint = array(
	'$schema'           => 'https://playground.wordpress.net/blueprint-schema.json',
	'meta'              => array(
		'title'       => 'RayEtun Accessibility Toolkit – WCAG Checker & Accessible Blocks',
		'description' => 'The Accessibility dashboard, a demo page built from the plugin\'s blocks, and an example page with problems to scan.',
		'author'      => 'rayetun',
	),
	'landingPage'       => '/wp-admin/admin.php?page=ableblocks-accessibility',
	'preferredVersions' => array(
		'php' => '8.2',
		'wp'  => 'latest',
	),
	'features'          => array( 'networking' => true ),
	'steps'             => array(
		array(
			'step'       => 'installPlugin',
			'pluginData' => array(
				'resource' => 'wordpress.org/plugins',
				'slug'     => 'rayetun-accessible-blocks',
			),
			'options'    => array( 'activate' => true ),
		),
		array(
			'step'     => 'login',
			'username' => 'admin',
		),
		array(
			'step' => 'runPHP',
			'code' => $seed,
		),
	),
);

$out = $root . '/.wordpress-org/blueprints/blueprint.json';
if ( ! is_dir( dirname( $out ) ) ) {
	mkdir( dirname( $out ), 0755, true );
}

$json = json_encode( $blueprint, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
file_put_contents( $out, $json . "\n" );

echo 'Wrote ' . $out . ' (' . strlen( $json ) . " bytes)\n";
