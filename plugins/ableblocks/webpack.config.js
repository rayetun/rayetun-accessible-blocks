/**
 * Extra webpack entries wp-scripts won't discover for us.
 *
 * `index` — the editor bundle (checker, Visibility and Motion panels). wp-scripts
 * will NOT find it: getWebpackEntryPoints returns as soon as block.json files
 * yield entries, and only falls back to src/index.js for projects with *no*
 * blocks. We have blocks, so this entry must be declared by hand or the entire
 * editor bundle silently stops being built.
 *
 * It has to be declared here, once, for both: the Motion commit rewrote this
 * file to add `motion-view` and dropped the `index` entry that had been added
 * for the checker — nothing went red, because a stale build/index.js kept the
 * older panels working and the e2e suite only ever loads front-end pages. The
 * bill arrived as the Motion panel failing to register `ableblocksMotion`, which
 * makes the editor strip that attribute from every block on save.
 *
 * `motion-view` — Motion's front-end bundle. It applies to any block, so it
 * can't live in a block's viewScriptModule.
 *
 * Both are classic scripts: with --experimental-modules the default export is an
 * array of configs, and the module config (Interactivity API viewScriptModule
 * files) must stay untouched.
 *
 * Guarded by src/editor/build-entries.test.js. Add entries here; don't rewrite.
 */

const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const EXTRA_ENTRIES = {
	index: './src/index.js',
	'motion-view': './src/motion/view.js',
};

const isModuleConfig = ( config ) =>
	Boolean( config.experiments?.outputModule || config.output?.module );

const withExtraEntries = ( config ) => {
	if ( isModuleConfig( config ) ) {
		return config;
	}

	const entry =
		'function' === typeof config.entry ? config.entry() : config.entry;

	return {
		...config,
		entry: { ...entry, ...EXTRA_ENTRIES },
	};
};

module.exports = Array.isArray( defaultConfig )
	? defaultConfig.map( withExtraEntries )
	: withExtraEntries( defaultConfig );
