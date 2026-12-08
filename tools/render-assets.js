const { chromium } = require( '@playwright/test' );
const fs = require( 'fs' );
const OUTDIR = process.env.ASSETDIR;

// ---- Icon: the universal accessibility figure inside a block (with a second
// block peeking behind = "Blocks"). Transparent corners. ----
const iconSvg = ( s ) => `<svg xmlns="http://www.w3.org/2000/svg" width="${ s }" height="${ s }" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#5b21b6"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="46" y="46" width="176" height="176" rx="42" fill="#4c1d95" opacity="0.5"/>
  <rect x="30" y="30" width="176" height="176" rx="42" fill="url(#bg)"/>
  <rect x="30" y="30" width="176" height="176" rx="42" fill="url(#sheen)"/>
  <g fill="none" stroke="#ffffff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">
    <path d="M80 116 H156"/>
    <path d="M118 106 V150"/>
    <path d="M118 150 L98 194"/>
    <path d="M118 150 L138 194"/>
  </g>
  <circle cx="118" cy="82" r="16" fill="#ffffff"/>
</svg>`;

// A11y figure as a reusable group (used inside a banner card), centred on (cx,cy).
const figure = ( cx, cy, scale ) => {
	const t = `translate(${ cx } ${ cy }) scale(${ scale })`;
	return `<g transform="${ t }">
    <g fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-27 0 H27"/><path d="M0 -10 V34"/><path d="M0 34 L-18 74"/><path d="M0 34 L18 74"/>
    </g>
    <circle cx="0" cy="-36" r="12" fill="#ffffff"/>
  </g>`;
};

// ---- Banner ----
const bannerSvg = ( w, h ) => `<svg xmlns="http://www.w3.org/2000/svg" width="${ w }" height="${ h }" viewBox="0 0 1544 500">
  <defs>
    <linearGradient id="bbg" x1="0" y1="0" x2="0.75" y2="1">
      <stop offset="0" stop-color="#6d28d9"/><stop offset="1" stop-color="#40157f"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.12" r="0.65">
      <stop offset="0" stop-color="#a78bfa" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#a78bfa" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ibg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b21b6"/>
    </linearGradient>
    <linearGradient id="isheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="1544" height="500" fill="url(#bbg)"/>
  <rect width="1544" height="500" fill="url(#glow)"/>
  <rect x="-40" y="300" width="360" height="360" rx="70" fill="#ffffff" opacity="0.03" transform="rotate(-12 140 480)"/>
  <rect x="1180" y="-120" width="420" height="420" rx="90" fill="#ffffff" opacity="0.035"/>

  <!-- Right: three glass "blocks" — a content block, an accessible component, a passing check -->
  <!-- Card A: content block -->
  <g>
    <rect x="1108" y="168" width="122" height="196" rx="18" fill="#ffffff" opacity="0.10"/>
    <rect x="1108.75" y="168.75" width="120.5" height="194.5" rx="17.5" fill="none" stroke="#ffffff" stroke-opacity="0.20"/>
    <rect x="1128" y="188" width="82" height="60" rx="10" fill="#ffffff" opacity="0.17"/>
    <rect x="1128" y="262" width="82" height="10" rx="5" fill="#ffffff" opacity="0.42"/>
    <rect x="1128" y="282" width="56" height="10" rx="5" fill="#ffffff" opacity="0.26"/>
  </g>
  <!-- Card B: accessible component (a11y figure), highlighted + taller -->
  <g>
    <rect x="1256" y="118" width="122" height="266" rx="20" fill="#ffffff" opacity="0.17"/>
    <rect x="1256.75" y="118.75" width="120.5" height="264.5" rx="19.5" fill="none" stroke="#ffffff" stroke-opacity="0.30"/>
    ${ figure( 1317, 190, 1.05 ) }
    <rect x="1278" y="300" width="78" height="11" rx="5.5" fill="#ffffff" opacity="0.5"/>
    <rect x="1278" y="322" width="56" height="11" rx="5.5" fill="#ffffff" opacity="0.32"/>
  </g>
  <!-- Card C: passing check (the toolkit) -->
  <g>
    <rect x="1404" y="152" width="122" height="224" rx="18" fill="#ffffff" opacity="0.10"/>
    <rect x="1404.75" y="152.75" width="120.5" height="222.5" rx="17.5" fill="none" stroke="#ffffff" stroke-opacity="0.20"/>
    <circle cx="1465" cy="206" r="26" fill="#ffffff"/>
    <path d="M1453 206 l8 9 15 -18" fill="none" stroke="#5b21b6" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="1424" y="256" width="82" height="10" rx="5" fill="#ffffff" opacity="0.42"/>
    <rect x="1424" y="276" width="58" height="10" rx="5" fill="#ffffff" opacity="0.26"/>
  </g>

  <text x="106" y="126" font-family="Segoe UI, system-ui, -apple-system, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="6" fill="#c4b5fd">RAYETUN</text>
  <text x="104" y="198" font-family="Segoe UI, system-ui, -apple-system, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-1.5" fill="#ffffff">Accessibility Toolkit</text>
  <text x="104" y="268" font-family="Segoe UI, system-ui, -apple-system, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-1.5" fill="#c4b5fd">+ Accessible Blocks</text>
  <text x="106" y="310" font-family="Segoe UI, system-ui, -apple-system, Arial, sans-serif" font-size="25" font-weight="400" fill="#e9d5ff">Check your whole site, from the editor to the live page.</text>

  <!-- chips -->
  <g font-family="Segoe UI, system-ui, sans-serif" font-size="20" font-weight="600" fill="#ede9fe" text-anchor="middle">
    <rect x="106" y="340" width="176" height="36" rx="18" fill="#ffffff" opacity="0.12"/>
    <rect x="106.75" y="340.75" width="174.5" height="34.5" rx="17.25" fill="none" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="194" y="364">Site-wide scan</text>
    <rect x="294" y="340" width="152" height="36" rx="18" fill="#ffffff" opacity="0.12"/>
    <rect x="294.75" y="340.75" width="150.5" height="34.5" rx="17.25" fill="none" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="370" y="364">Editor checks</text>
    <rect x="458" y="340" width="202" height="36" rx="18" fill="#ffffff" opacity="0.12"/>
    <rect x="458.75" y="340.75" width="200.5" height="34.5" rx="17.25" fill="none" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="559" y="364">Front-end inspector</text>
    <rect x="672" y="340" width="158" height="36" rx="18" fill="#ffffff" opacity="0.12"/>
    <rect x="672.75" y="340.75" width="156.5" height="34.5" rx="17.25" fill="none" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="751" y="364">WCAG 2.2 AA</text>
    <rect x="842" y="340" width="120" height="36" rx="18" fill="#ffffff" opacity="0.12"/>
    <rect x="842.75" y="340.75" width="118.5" height="34.5" rx="17.25" fill="none" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="902" y="364">axe-core</text>
  </g>
</svg>`;

( async () => {
	fs.mkdirSync( OUTDIR, { recursive: true } );
	const browser = await chromium.launch();
	const render = async ( svg, w, h, out, transparent ) => {
		const page = await browser.newPage( { viewport: { width: w, height: h } } );
		await page.setContent(
			`<!doctype html><html><head><style>html,body{margin:0;padding:0}svg{display:block}</style></head><body>${ svg }</body></html>`
		);
		await page.waitForTimeout( 150 );
		await page.screenshot( { path: out, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: !! transparent } );
		await page.close();
		console.log( 'wrote', out );
	};

	await render( iconSvg( 256 ), 256, 256, OUTDIR + '/icon-256x256.png', true );
	await render( iconSvg( 128 ), 128, 128, OUTDIR + '/icon-128x128.png', true );
	await render( bannerSvg( 1544, 500 ), 1544, 500, OUTDIR + '/banner-1544x500.png', false );
	await render( bannerSvg( 772, 250 ), 772, 250, OUTDIR + '/banner-772x250.png', false );

	// Keep the vector sources alongside for future edits. The icon source is
	// dimension-agnostic (viewBox only) so it scales to any size — that's the
	// form WordPress.org accepts as icon.svg. (Don't overwrite it here if a
	// hand-tuned icon.svg already exists.)
	if ( ! fs.existsSync( OUTDIR + '/icon.svg' ) ) {
		fs.writeFileSync( OUTDIR + '/icon.svg', iconSvg( 256 ).replace( ' width="256" height="256"', '' ) );
	}
	fs.writeFileSync( OUTDIR + '/banner.svg', bannerSvg( 1544, 500 ) );

	await browser.close();
} )().catch( ( e ) => { console.error( 'FATAL', e.message ); process.exit( 1 ); } );
