/**
 * The front-end accessibility inspector — an in-context highlighter.
 *
 * Loaded only for logged-in editors (the PHP capability gate is the real
 * enforcement), it runs axe against the *live page* and draws an outline plus an
 * explanation on each flagged element, exactly where it sits. It is the
 * front-end sibling of the editor's Accessibility check panel: same axe engine,
 * same finding shape, but on the rendered page instead of the block tree.
 *
 * Two things are worth stating out loud, because they are what keep this on the
 * honest side of the line (docs/plans/competitive-landscape.md):
 *
 *   1. It never alters what a visitor sees. It highlights problems for the
 *      person who can fix them. It is not an overlay/widget offered to the
 *      public — the opposite of one.
 *   2. It runs axe against `document` directly, no iframe. The page already has
 *      real layout, so contrast and every other computed-style check resolve.
 *      (The dashboard scanner needs an iframe because it scans *other* pages;
 *      here we are already on the page.)
 *
 * Nothing is stored. Close the tab and it's gone.
 */

import { __, sprintf, _n } from '@wordpress/i18n';

import { axeToFindings } from '../admin/findings';
import { suggestAccessibleColor } from '../editor/contrast';

import './style.scss';

/**
 * WCAG A/AA tags plus the small best-practice set we're willing to defend —
 * kept identical to the site scanner (src/admin/scan-runner.js) on purpose, so
 * the front-end highlighter and the dashboard never disagree about what counts.
 */
const AXE_TAGS = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa' ];
const BEST_PRACTICE_ALLOW = [
	'heading-order',
	'landmark-one-main',
	'region',
	'page-has-heading-one',
];

const SEVERITY_LABEL = {
	error: __( 'Error', 'ableblocks' ),
	warning: __( 'Warning', 'ableblocks' ),
	notice: __( 'Notice', 'ableblocks' ),
};

/** Severity order for sorting the list (errors first). */
const SEVERITY_RANK = { error: 0, warning: 1, notice: 2 };

/**
 * Rules that describe the page's structure, not one element — a missing
 * landmark, no <h1>, content outside any region. There is nothing on the page to
 * usefully outline for these (the honest answer is "the whole page", which is a
 * useless box that also overlaps every real finding's marker). So they appear in
 * the list only, never as an on-page box. Kept in step with the dashboard, which
 * demotes exactly these to notices for the same reason (findings.js).
 */
const LIST_ONLY_RULES = [
	'region',
	'landmark-one-main',
	'page-has-heading-one',
];

/**
 * URL of the standalone axe build, localised by PHP.
 *
 * @return {string} The script URL, or ''.
 */
function axeUrl() {
	return (
		( window.ableblocksInspectorData &&
			window.ableblocksInspectorData.axeUrl ) ||
		''
	);
}

/**
 * A tiny DOM builder — createElement with props and children in one call.
 *
 * @param {string}             tag     Tag name.
 * @param {Object}             [props] Properties/attributes. `class`, `text`,
 *                                     `html`, `aria-*`/`data-*` handled;
 *                                     everything else set as a property.
 * @param {Array<Node|string>} [kids]  Child nodes or strings.
 * @return {HTMLElement} The element.
 */
function el( tag, props = {}, kids = [] ) {
	const node = document.createElement( tag );
	for ( const [ key, value ] of Object.entries( props ) ) {
		if ( 'class' === key ) {
			node.className = value;
		} else if ( 'text' === key ) {
			node.textContent = value;
		} else if ( 'html' === key ) {
			node.innerHTML = value;
		} else if ( key.startsWith( 'aria-' ) || key.startsWith( 'data-' ) ) {
			node.setAttribute( key, value );
		} else {
			node[ key ] = value;
		}
	}
	for ( const kid of kids ) {
		node.append( kid );
	}
	return node;
}

/**
 * Load axe into the page once, then resolve.
 *
 * @return {Promise<Object>} window.axe.
 */
function loadAxe() {
	if ( window.axe ) {
		return Promise.resolve( window.axe );
	}
	const url = axeUrl();
	if ( ! url ) {
		return Promise.reject( new Error( 'no-axe-url' ) );
	}
	return new Promise( ( resolve, reject ) => {
		const script = document.createElement( 'script' );
		script.src = url;
		script.addEventListener( 'load', () => resolve( window.axe ) );
		script.addEventListener( 'error', () =>
			reject( new Error( 'axe-load-failed' ) )
		);
		document.head.appendChild( script );
	} );
}

/**
 * Run axe against the current document and return our normalised findings.
 *
 * Excludes the admin bar and the inspector's own UI — we check the page, not our
 * chrome, and certainly not ourselves.
 *
 * @param {Object} axe window.axe.
 * @return {Promise<Array>} Findings.
 */
async function runAxe( axe ) {
	const ruleIds = Object.keys(
		axe.getRules( AXE_TAGS ).reduce( ( acc, r ) => {
			acc[ r.ruleId ] = true;
			return acc;
		}, {} )
	).concat( BEST_PRACTICE_ALLOW );

	const results = await axe.run( document, {
		runOnly: { type: 'rule', values: ruleIds },
		resultTypes: [ 'violations' ],
		exclude: [ [ '#wpadminbar' ], [ '#ableblocks-inspector' ] ],
	} );

	return axeToFindings( results );
}

/**
 * The inspector controller. One instance owns the launcher, the overlay layer,
 * the side panel, the popover, and the list of tracked findings.
 */
class Inspector {
	constructor() {
		this.items = []; // { finding, target, box, marker, index }
		this.panelOpen = false;
		this.scanned = false;
		this.scanning = false;
		this.activeIndex = null; // which finding's popover is open
		this.repositionQueued = false;

		this.buildChrome();
		this.boundReposition = () => this.queueReposition();
	}

	/**
	 * Build the persistent UI: launcher, overlay layer, panel, popover, status.
	 * Everything lives under one root so the PHP `exclude` and our own
	 * element-resolution can skip it in a single selector.
	 */
	buildChrome() {
		// Both an id (so axe's exclude selector `#ableblocks-inspector` and the
		// PHP exclude can target it) and the BEM root class (which the stylesheet
		// is keyed off — a `#id { &__x }` nest would compile to an *ID* selector
		// `#ableblocks-inspector__x` and silently match none of our class-named
		// children).
		this.root = el( 'div', {
			id: 'ableblocks-inspector',
			class: 'ableblocks-inspector',
			'data-ableblocks-inspector': '',
		} );

		// Off-screen polite status, so a scan's result is announced.
		this.status = el( 'div', {
			class: 'ableblocks-inspector__sr',
			'aria-live': 'polite',
			'aria-atomic': 'true',
		} );

		this.launcher = el(
			'button',
			{
				type: 'button',
				class: 'ableblocks-inspector__launcher',
				'aria-expanded': 'false',
				onclick: () => this.togglePanel(),
			},
			[
				el( 'span', {
					class: 'ableblocks-inspector__launcher-icon',
					'aria-hidden': 'true',
					// Universal-access glyph (matches the admin menu icon).
					html: accessIcon(),
				} ),
				( this.launcherLabel = el( 'span', {
					class: 'ableblocks-inspector__launcher-label',
					text: __( 'Accessibility', 'ableblocks' ),
				} ) ),
				( this.launcherCount = el( 'span', {
					class: 'ableblocks-inspector__count',
					hidden: true,
				} ) ),
			]
		);

		// The overlay layer holds the outline boxes + markers. It sits above the
		// page but lets clicks through (only the markers re-enable pointers), so
		// the site underneath stays fully usable while highlights are shown.
		this.overlay = el( 'div', {
			class: 'ableblocks-inspector__overlay',
			'aria-hidden': 'true',
			hidden: true,
		} );

		this.panel = this.buildPanel();
		this.popover = this.buildPopover();

		this.root.append(
			this.status,
			this.launcher,
			this.overlay,
			this.panel,
			this.popover
		);
		document.body.appendChild( this.root );
	}

	/**
	 * The side panel: heading, summary, honesty note, findings list, re-scan.
	 *
	 * @return {HTMLElement} The panel (hidden until opened).
	 */
	buildPanel() {
		this.panelSummary = el( 'p', {
			class: 'ableblocks-inspector__summary',
		} );
		this.panelList = el( 'ul', {
			class: 'ableblocks-inspector__list',
		} );

		return el(
			'div',
			{
				class: 'ableblocks-inspector__panel',
				role: 'region',
				'aria-label': __( 'Accessibility inspector', 'ableblocks' ),
				hidden: true,
			},
			[
				el( 'div', { class: 'ableblocks-inspector__panel-head' }, [
					el( 'h2', {
						class: 'ableblocks-inspector__panel-title',
						text: __( 'Accessibility', 'ableblocks' ),
					} ),
					el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__close',
						'aria-label': __( 'Close', 'ableblocks' ),
						html: '&times;',
						onclick: () => this.closePanel(),
					} ),
				] ),
				this.panelSummary,
				this.panelList,
				el( 'div', { class: 'ableblocks-inspector__panel-foot' }, [
					( this.rescanBtn = el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__btn',
						text: __( 'Re-scan page', 'ableblocks' ),
						onclick: () => this.scan(),
					} ) ),
					el( 'p', {
						class: 'ableblocks-inspector__note',
						// The same honesty this whole plugin insists on: an
						// automated pass is a floor, never a certificate.
						text: __(
							'Automated checks catch only part of accessibility. Only you can see this — visitors never do. Still test with a keyboard and a screen reader.',
							'ableblocks'
						),
					} ),
				] ),
			]
		);
	}

	/**
	 * The in-context popover shown when a marker is activated.
	 *
	 * @return {HTMLElement} The popover (hidden until anchored).
	 */
	buildPopover() {
		this.popTitle = el( 'p', {
			class: 'ableblocks-inspector__pop-title',
		} );
		this.popMeta = el( 'p', { class: 'ableblocks-inspector__pop-meta' } );
		this.popFix = el( 'div', {
			class: 'ableblocks-inspector__pop-fix',
			hidden: true,
		} );
		this.popCode = el( 'pre', { class: 'ableblocks-inspector__pop-code' } );

		return el(
			'div',
			{
				class: 'ableblocks-inspector__popover',
				role: 'group',
				'aria-label': __( 'Issue detail', 'ableblocks' ),
				hidden: true,
			},
			[
				el( 'div', { class: 'ableblocks-inspector__pop-head' }, [
					this.popTitle,
					el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__close',
						'aria-label': __( 'Close', 'ableblocks' ),
						html: '&times;',
						onclick: () => this.closePopover(),
					} ),
				] ),
				this.popMeta,
				this.popFix,
				this.popCode,
			]
		);
	}

	/* ---- panel open/close ------------------------------------------------ */

	togglePanel() {
		if ( this.panelOpen ) {
			this.closePanel();
		} else {
			this.openPanel();
		}
	}

	openPanel() {
		this.panelOpen = true;
		this.panel.hidden = false;
		this.launcher.setAttribute( 'aria-expanded', 'true' );
		if ( ! this.scanned && ! this.scanning ) {
			this.scan();
		} else {
			this.showHighlights();
		}
	}

	closePanel() {
		this.panelOpen = false;
		this.panel.hidden = true;
		this.launcher.setAttribute( 'aria-expanded', 'false' );
		this.closePopover();
		this.hideHighlights();
	}

	/* ---- scanning -------------------------------------------------------- */

	async scan() {
		this.scanning = true;
		this.setSummary( __( 'Scanning this page…', 'ableblocks' ) );
		this.clearItems();

		let findings;
		try {
			const axe = await loadAxe();
			findings = await runAxe( axe );
		} catch {
			this.scanning = false;
			// Honest failure: say we could not check, never imply "all clear".
			this.setSummary(
				__( 'The checker could not run on this page.', 'ableblocks' )
			);
			this.announce(
				__( 'Accessibility check could not run.', 'ableblocks' )
			);
			return;
		}

		this.buildItems( findings );
		this.scanning = false;
		this.scanned = true;
		this.renderList();
		this.updateCount();
		this.showHighlights();
		this.reposition();

		const n = this.items.length;
		this.announce(
			sprintf(
				/* translators: %d: number of issues found. */
				_n(
					'%d accessibility issue found on this page.',
					'%d accessibility issues found on this page.',
					n,
					'ableblocks'
				),
				n
			)
		);
	}

	/**
	 * Turn findings into tracked items, split into two groups:
	 *
	 *   - **element** findings that resolve to a real, boxable element — these
	 *     get an on-page outline + numbered marker, sorted top-to-bottom so the
	 *     numbers read in the order a person scrolls;
	 *   - **page-level** findings (LIST_ONLY_RULES, html/body targets, or ones we
	 *     can't resolve) — these appear in the list only.
	 *
	 * Element findings are numbered first, so the markers on the page run 1..M
	 * with no gaps; page-level notices take the tail of the list. Numbering the
	 * two groups together would leave the page showing markers like "2, 4, 5"
	 * with the missing numbers being findings that have no box — confusing.
	 *
	 * @param {Array} findings Normalised findings.
	 */
	buildItems( findings ) {
		const resolved = findings.map( ( finding ) => {
			const target = finding.target || '';
			let node = null;
			const listOnly = LIST_ONLY_RULES.includes( finding.rule_id );
			if ( ! listOnly && target && ! /^(html|body)$/i.test( target ) ) {
				try {
					node = document.querySelector( target );
				} catch {
					node = null;
				}
				// Never point at our own UI.
				if ( node && this.root.contains( node ) ) {
					node = null;
				}
			}
			return { finding, target: node };
		} );

		const boxable = resolved.filter( ( r ) => r.target );
		const listOnly = resolved.filter( ( r ) => ! r.target );

		boxable.sort( ( a, b ) => {
			const ta = a.target.getBoundingClientRect().top + window.scrollY;
			const tb = b.target.getBoundingClientRect().top + window.scrollY;
			return (
				ta - tb ||
				( SEVERITY_RANK[ a.finding.severity ] ?? 3 ) -
					( SEVERITY_RANK[ b.finding.severity ] ?? 3 )
			);
		} );
		listOnly.sort(
			( a, b ) =>
				( SEVERITY_RANK[ a.finding.severity ] ?? 3 ) -
				( SEVERITY_RANK[ b.finding.severity ] ?? 3 )
		);

		this.items = boxable.concat( listOnly ).map( ( item, index ) => ( {
			...item,
			index,
			box: null,
			marker: null,
		} ) );

		// A box + numbered marker per boxable element.
		this.items.forEach( ( item ) => {
			if ( ! item.target ) {
				return;
			}
			const marker = el( 'button', {
				type: 'button',
				class: `ableblocks-inspector__marker is-${ item.finding.severity }`,
				text: String( item.index + 1 ),
				'aria-label': sprintf(
					/* translators: 1: issue number, 2: issue message. */
					__( 'Issue %1$d: %2$s', 'ableblocks' ),
					item.index + 1,
					item.finding.message
				),
				onclick: () => this.openPopover( item.index ),
			} );
			const box = el(
				'div',
				{
					class: `ableblocks-inspector__box is-${ item.finding.severity }`,
				},
				[ marker ]
			);
			item.box = box;
			item.marker = marker;
			this.overlay.append( box );
		} );
	}

	/* ---- list ------------------------------------------------------------ */

	renderList() {
		this.panelList.replaceChildren();

		if ( 0 === this.items.length ) {
			this.setSummary(
				__(
					'No automated issues found on this page. That is a floor, not a certificate.',
					'ableblocks'
				)
			);
			return;
		}

		const counts = { error: 0, warning: 0, notice: 0 };
		this.items.forEach( ( i ) => ( counts[ i.finding.severity ] += 1 ) );
		this.setSummary(
			sprintf(
				/* translators: 1: errors, 2: warnings, 3: notices. */
				__( '%1$d errors, %2$d warnings, %3$d notices.', 'ableblocks' ),
				counts.error,
				counts.warning,
				counts.notice
			)
		);

		this.items.forEach( ( item ) => {
			const row = el( 'li', { class: 'ableblocks-inspector__row' }, [
				el(
					'button',
					{
						type: 'button',
						class: 'ableblocks-inspector__row-btn',
						onclick: () => this.reveal( item.index ),
					},
					[
						el( 'span', {
							class: `ableblocks-inspector__num is-${ item.finding.severity }`,
							text: String( item.index + 1 ),
							'aria-hidden': 'true',
						} ),
						el(
							'span',
							{ class: 'ableblocks-inspector__row-body' },
							[
								el( 'span', {
									class: 'ableblocks-inspector__row-msg',
									text: item.finding.message,
								} ),
								el( 'span', {
									class: 'ableblocks-inspector__row-meta',
									text: metaLine( item.finding ),
								} ),
							]
						),
					]
				),
			] );
			this.panelList.append( row );
		} );
	}

	/* ---- reveal / popover ------------------------------------------------ */

	/**
	 * Bring a finding's element into view, then open its popover. Used from the
	 * list; if the finding has no element (a page-level rule) just open the
	 * popover with no scroll.
	 *
	 * @param {number} index Item index.
	 */
	reveal( index ) {
		const item = this.items[ index ];
		if ( item && item.target ) {
			item.target.scrollIntoView( {
				behavior: 'smooth',
				block: 'center',
			} );
		}
		this.openPopover( index );
	}

	openPopover( index ) {
		const item = this.items[ index ];
		if ( ! item ) {
			return;
		}
		this.activeIndex = index;

		this.popTitle.textContent = item.finding.message;
		this.popMeta.textContent = metaLine( item.finding );
		this.updateContrastFix( item.finding );
		this.popCode.textContent = ( item.finding.element || '' ).slice(
			0,
			300
		);
		this.popCode.hidden = ! item.finding.element;

		this.items.forEach( ( i ) =>
			i.box?.classList.toggle( 'is-active', i.index === index )
		);

		this.popover.hidden = false;
		this.positionPopover( item );
		// Move focus to the popover's close button so keyboard users land inside
		// the thing that just opened and Escape has an obvious target.
		this.popover.querySelector( '.ableblocks-inspector__close' )?.focus();
	}

	/**
	 * Fill (or hide) the contrast-fix suggestion for a finding.
	 *
	 * For a colour-contrast failure axe hands us the exact foreground and
	 * background; we compute the nearest passing colour and offer it. It's a
	 * suggestion, not an auto-fix — the author still chooses.
	 *
	 * @param {Object} finding The finding.
	 */
	updateContrastFix( finding ) {
		const c = finding.contrast;
		if ( ! c || 'color-contrast' !== finding.rule_id ) {
			this.popFix.hidden = true;
			return;
		}
		const required = parseFloat( String( c.required ) ) || 4.5;
		const suggestion = suggestAccessibleColor( c.fg, c.bg, required );
		if ( ! suggestion ) {
			this.popFix.hidden = true;
			return;
		}
		const ratio =
			'number' === typeof c.ratio ? c.ratio.toFixed( 1 ) : c.ratio;

		this.popFix.replaceChildren(
			el( 'span', {
				class: 'ableblocks-inspector__pop-fix-label',
				text: sprintf(
					/* translators: 1: measured ratio, 2: required ratio. */
					__( 'Contrast %1$s:1, needs %2$s:1. Try:', 'ableblocks' ),
					ratio,
					required
				),
			} ),
			el( 'span', { class: 'ableblocks-inspector__pop-fix-value' }, [
				el( 'span', {
					class: 'ableblocks-inspector__swatch',
					'aria-hidden': 'true',
					style: `background:${ suggestion }`,
				} ),
				el( 'code', {
					class: 'ableblocks-inspector__pop-fix-hex',
					text: suggestion,
				} ),
			] )
		);
		this.popFix.hidden = false;
	}

	closePopover() {
		this.activeIndex = null;
		this.popover.hidden = true;
		this.items.forEach( ( i ) => i.box?.classList.remove( 'is-active' ) );
	}

	/**
	 * Park the popover near its element (or centre-top for page-level findings),
	 * clamped to the viewport so it never renders off-screen.
	 *
	 * @param {Object} item The active item.
	 */
	positionPopover( item ) {
		const pop = this.popover;
		const rect = item.target
			? item.target.getBoundingClientRect()
			: { left: window.innerWidth / 2, bottom: 60, top: 60 };

		// Measure after unhiding.
		const pw = pop.offsetWidth;
		const ph = pop.offsetHeight;
		const margin = 8;

		let left = rect.left;
		left = Math.max(
			margin,
			Math.min( left, window.innerWidth - pw - margin )
		);

		// Prefer below the element; flip above if it would overflow.
		let top = ( rect.bottom ?? rect.top ) + margin;
		if ( top + ph > window.innerHeight - margin ) {
			top = Math.max( margin, ( rect.top ?? margin ) - ph - margin );
		}

		pop.style.left = `${ Math.round( left ) }px`;
		pop.style.top = `${ Math.round( top ) }px`;
	}

	/* ---- highlight show/hide + positioning ------------------------------- */

	showHighlights() {
		if ( 0 === this.items.length ) {
			return;
		}
		this.overlay.hidden = false;
		this.reposition();
		window.addEventListener( 'scroll', this.boundReposition, true );
		window.addEventListener( 'resize', this.boundReposition );
	}

	hideHighlights() {
		this.overlay.hidden = true;
		window.removeEventListener( 'scroll', this.boundReposition, true );
		window.removeEventListener( 'resize', this.boundReposition );
	}

	queueReposition() {
		if ( this.repositionQueued ) {
			return;
		}
		this.repositionQueued = true;
		window.requestAnimationFrame( () => {
			this.repositionQueued = false;
			this.reposition();
		} );
	}

	/**
	 * Lay each outline box over its element's current on-screen rectangle.
	 * Elements that have gone (removed, or collapsed to nothing) get a hidden
	 * box rather than a stray zero-size outline. The popover rides along so it
	 * keeps pointing at the right place through a scroll.
	 */
	reposition() {
		this.items.forEach( ( item ) => {
			if ( ! item.box || ! item.target ) {
				return;
			}
			const r = item.target.getBoundingClientRect();
			if ( 0 === r.width && 0 === r.height ) {
				item.box.hidden = true;
				return;
			}
			item.box.hidden = false;
			item.box.style.left = `${ r.left }px`;
			item.box.style.top = `${ r.top }px`;
			item.box.style.width = `${ r.width }px`;
			item.box.style.height = `${ r.height }px`;
		} );

		if ( null !== this.activeIndex ) {
			this.positionPopover( this.items[ this.activeIndex ] );
		}
	}

	/* ---- misc ------------------------------------------------------------ */

	updateCount() {
		const n = this.items.length;
		if ( 0 === n ) {
			this.launcherCount.hidden = true;
			this.launcherCount.textContent = '';
			return;
		}
		this.launcherCount.hidden = false;
		this.launcherCount.textContent = String( n );
		this.launcher.classList.toggle(
			'has-errors',
			this.items.some( ( i ) => 'error' === i.finding.severity )
		);
	}

	setSummary( text ) {
		this.panelSummary.textContent = text;
	}

	announce( text ) {
		// Re-set to guarantee the live region fires even on an identical count.
		this.status.textContent = '';
		window.setTimeout( () => {
			this.status.textContent = text;
		}, 50 );
	}

	clearItems() {
		this.overlay.replaceChildren();
		this.items = [];
	}
}

/**
 * A one-line "severity · source · rule · WCAG" summary for a finding.
 *
 * @param {Object} finding The finding.
 * @return {string} The meta line.
 */
function metaLine( finding ) {
	const parts = [
		SEVERITY_LABEL[ finding.severity ] || finding.severity,
		'axe' === finding.source ? 'axe-core' : 'AbleBlocks',
		finding.rule_id,
	];
	if ( finding.wcag ) {
		parts.push(
			sprintf(
				/* translators: %s: WCAG criterion, e.g. 1.4.3. */
				__( 'WCAG %s', 'ableblocks' ),
				finding.wcag
			)
		);
	}
	return parts.join( ' · ' );
}

/**
 * The universal-access glyph, inline so the front end needs no icon font.
 *
 * @return {string} SVG markup.
 */
function accessIcon() {
	return (
		'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" focusable="false">' +
		'<path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm9 6.5-6 1.2V21a1 1 0 1 1-2 0v-6h-2v6a1 1 0 1 1-2 0V9.7L3 8.5A1 1 0 0 1 3.4 6.5L9 7.7c.7.14 1.3.14 2 0l5.6-1.2A1 1 0 0 1 21 8.5Z"/>' +
		'</svg>'
	);
}

/**
 * Boot once the DOM is ready. A single global Escape handler closes the popover
 * first, then the panel — the least-surprising layering for a keyboard user.
 */
function boot() {
	const inspector = new Inspector();

	document.addEventListener( 'keydown', ( event ) => {
		if ( 'Escape' !== event.key ) {
			return;
		}
		if ( null !== inspector.activeIndex ) {
			inspector.closePopover();
		} else if ( inspector.panelOpen ) {
			inspector.closePanel();
			inspector.launcher.focus();
		}
	} );
}

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', boot );
} else {
	boot();
}
