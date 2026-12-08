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
import { createRovingTabindex } from '@ableblocks/a11y-core';

import { axeToFindings } from '../admin/findings';
import { revealMotion } from '../shared/reveal-motion';
import { suggestAccessibleColor } from '../editor/contrast';

import { collectFocusOrder } from './focus-order';
import { collectStructure } from './structure';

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
	error: __( 'Error', 'rayetun-accessible-blocks' ),
	warning: __( 'Warning', 'rayetun-accessible-blocks' ),
	notice: __( 'Notice', 'rayetun-accessible-blocks' ),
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

	// Entrances below the fold are still at opacity 0; check what readers see.
	revealMotion( document );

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

		// Which panel view is showing: 'issues' | 'focus' | 'structure'.
		// Issues is the original inspector; the other two are read-only
		// structural overlays (no axe, just a DOM read on demand).
		this.view = 'issues';
		this.focusItems = []; // { node, badge } for the focus-order overlay
		this.structureTarget = null; // node the structure view is highlighting
		this.summaryText = { issues: '', focus: '', structure: '' };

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
					text: __( 'Accessibility', 'rayetun-accessible-blocks' ),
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
		// One sub-layer per view, so switching views is a hidden toggle rather
		// than a rebuild, and each view repositions only its own elements.
		this.issueLayer = el( 'div', {
			class: 'ableblocks-inspector__layer',
		} );
		this.focusLayer = el( 'div', {
			class: 'ableblocks-inspector__layer',
			hidden: true,
		} );
		this.structureLayer = el( 'div', {
			class: 'ableblocks-inspector__layer',
			hidden: true,
		} );
		// A single reusable highlight box for the structure view (click a row to
		// light up that heading/landmark on the page).
		this.structureBox = el( 'div', {
			class: 'ableblocks-inspector__box is-structure',
			hidden: true,
		} );
		this.structureLayer.append( this.structureBox );

		this.overlay = el(
			'div',
			{
				class: 'ableblocks-inspector__overlay',
				'aria-hidden': 'true',
				hidden: true,
			},
			[ this.issueLayer, this.focusLayer, this.structureLayer ]
		);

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
	 * The side panel: heading, view tabs, per-view body, honesty note, action.
	 *
	 * @return {HTMLElement} The panel (hidden until opened).
	 */
	buildPanel() {
		this.panelSummary = el( 'p', {
			class: 'ableblocks-inspector__summary',
		} );

		// Issues view body: the axe findings list.
		this.panelList = el( 'ul', { class: 'ableblocks-inspector__list' } );
		this.issuesBody = el(
			'div',
			{
				class: 'ableblocks-inspector__body',
				id: 'ableblocks-inspector-body-issues',
				role: 'tabpanel',
				'aria-labelledby': 'ableblocks-inspector-tab-issues',
				tabindex: '0',
			},
			[ this.panelList ]
		);

		// Focus-order view body: the ordered list of focusables.
		this.focusList = el( 'ol', {
			class: 'ableblocks-inspector__list ableblocks-inspector__focus-list',
		} );
		this.focusBody = el(
			'div',
			{
				class: 'ableblocks-inspector__body',
				id: 'ableblocks-inspector-body-focus',
				role: 'tabpanel',
				'aria-labelledby': 'ableblocks-inspector-tab-focus',
				tabindex: '0',
				hidden: true,
			},
			[ this.focusList ]
		);

		// Structure view body: the heading + landmark outlines.
		this.structureList = el( 'div', {
			class: 'ableblocks-inspector__structure',
		} );
		this.structureBody = el(
			'div',
			{
				class: 'ableblocks-inspector__body',
				id: 'ableblocks-inspector-body-structure',
				role: 'tabpanel',
				'aria-labelledby': 'ableblocks-inspector-tab-structure',
				tabindex: '0',
				hidden: true,
			},
			[ this.structureList ]
		);

		return el(
			'div',
			{
				class: 'ableblocks-inspector__panel',
				role: 'region',
				'aria-label': __(
					'Accessibility inspector',
					'rayetun-accessible-blocks'
				),
				hidden: true,
			},
			[
				el( 'div', { class: 'ableblocks-inspector__panel-head' }, [
					el( 'h2', {
						class: 'ableblocks-inspector__panel-title',
						text: __(
							'Accessibility',
							'rayetun-accessible-blocks'
						),
					} ),
					el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__close',
						'aria-label': __(
							'Close',
							'rayetun-accessible-blocks'
						),
						html: '&times;',
						onclick: () => this.closePanel(),
					} ),
				] ),
				this.buildTabs(),
				this.panelSummary,
				this.issuesBody,
				this.focusBody,
				this.structureBody,
				el( 'div', { class: 'ableblocks-inspector__panel-foot' }, [
					( this.rescanBtn = el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__btn',
						text: __( 'Re-scan page', 'rayetun-accessible-blocks' ),
						onclick: () => this.runActiveView( true ),
					} ) ),
					el( 'p', {
						class: 'ableblocks-inspector__note',
						// The same honesty this whole plugin insists on: an
						// automated pass is a floor, never a certificate.
						text: __(
							'Automated checks catch only part of accessibility. Only you can see this — visitors never do. Still test with a keyboard and a screen reader.',
							'rayetun-accessible-blocks'
						),
					} ),
				] ),
			]
		);
	}

	/**
	 * The view switcher — an APG Tabs widget (roving tabindex, arrow keys,
	 * automatic activation), the same pattern the Mega Menu rail uses. Each tab
	 * swaps the panel body and the on-page overlay layer.
	 *
	 * @return {HTMLElement} The tablist.
	 */
	buildTabs() {
		const defs = [
			{
				view: 'issues',
				label: __( 'Issues', 'rayetun-accessible-blocks' ),
			},
			{
				view: 'focus',
				label: __( 'Focus order', 'rayetun-accessible-blocks' ),
			},
			{
				view: 'structure',
				label: __( 'Structure', 'rayetun-accessible-blocks' ),
			},
		];

		this.tabs = defs.map( ( def ) =>
			el( 'button', {
				type: 'button',
				class: 'ableblocks-inspector__tab',
				id: `ableblocks-inspector-tab-${ def.view }`,
				role: 'tab',
				'aria-selected': 'issues' === def.view ? 'true' : 'false',
				'aria-controls': `ableblocks-inspector-body-${ def.view }`,
				'data-view': def.view,
				text: def.label,
				onclick: () => this.selectTab( def.view ),
			} )
		);

		const tablist = el(
			'div',
			{
				class: 'ableblocks-inspector__tabs',
				role: 'tablist',
				'aria-label': __(
					'Inspector views',
					'rayetun-accessible-blocks'
				),
			},
			this.tabs
		);

		// Automatic activation: arrowing to a tab selects it, keyboard parity
		// with a click — matching the Mega Menu rail.
		this.tabRoving = createRovingTabindex( tablist, {
			selector: '[role="tab"]',
			orientation: 'horizontal',
			onFocusChange: ( tab ) => this.setView( tab.dataset.view ),
		} );

		return tablist;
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
				'aria-label': __( 'Issue detail', 'rayetun-accessible-blocks' ),
				hidden: true,
			},
			[
				el( 'div', { class: 'ableblocks-inspector__pop-head' }, [
					this.popTitle,
					el( 'button', {
						type: 'button',
						class: 'ableblocks-inspector__close',
						'aria-label': __(
							'Close',
							'rayetun-accessible-blocks'
						),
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
		this.runActiveView( false );
	}

	/* ---- view switching -------------------------------------------------- */

	/**
	 * Click handler for a tab: route through the roving-tabindex controller so
	 * its internal active index stays in step with the arrow keys. That call
	 * fires onFocusChange, which calls setView.
	 *
	 * @param {string} view The view to select.
	 */
	selectTab( view ) {
		const index = this.tabs.findIndex( ( t ) => t.dataset.view === view );
		if ( index >= 0 ) {
			this.tabRoving.focusItem( index );
		}
	}

	/**
	 * Switch the active view: update the tabs' selected state, drop any open
	 * issue popover (issues-only), and (re)build the newly shown view.
	 *
	 * @param {string} view 'issues' | 'focus' | 'structure'.
	 */
	setView( view ) {
		if ( ! view ) {
			return;
		}
		this.view = view;
		this.tabs.forEach( ( t ) =>
			t.setAttribute(
				'aria-selected',
				t.dataset.view === view ? 'true' : 'false'
			)
		);
		this.closePopover();
		this.runActiveView( false );
	}

	/**
	 * Ensure the active view's data is present, then show it. `force` re-runs the
	 * work even if it's already there (the "Re-scan page" button): for Issues
	 * that means another axe pass; for the two structural views it's a fresh DOM
	 * read, which is always cheap and reflects any live changes.
	 *
	 * @param {boolean} force Rebuild even if already populated.
	 */
	runActiveView( force ) {
		if ( 'issues' === this.view ) {
			if ( force || ( ! this.scanned && ! this.scanning ) ) {
				this.scan();
			} else {
				this.applyView();
			}
			return;
		}
		if ( 'focus' === this.view ) {
			this.buildFocusOrder();
		} else {
			this.buildStructure();
		}
		this.applyView();
	}

	/**
	 * Toggle the panel bodies and overlay layers to match the active view, and
	 * restore that view's summary line. The overlay itself stays shown while the
	 * panel is open; only its layers switch.
	 */
	applyView() {
		this.issuesBody.hidden = 'issues' !== this.view;
		this.focusBody.hidden = 'focus' !== this.view;
		this.structureBody.hidden = 'structure' !== this.view;

		this.issueLayer.hidden = 'issues' !== this.view;
		this.focusLayer.hidden = 'focus' !== this.view;
		this.structureLayer.hidden = 'structure' !== this.view;

		this.panelSummary.textContent = this.summaryText[ this.view ] || '';

		this.showHighlights();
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
		this.setSummary(
			__( 'Scanning this page…', 'rayetun-accessible-blocks' ),
			'issues'
		);
		this.clearItems();

		let findings;
		try {
			const axe = await loadAxe();
			findings = await runAxe( axe );
		} catch {
			this.scanning = false;
			// Honest failure: say we could not check, never imply "all clear".
			this.setSummary(
				__(
					'The checker could not run on this page.',
					'rayetun-accessible-blocks'
				),
				'issues'
			);
			this.announce(
				__(
					'Accessibility check could not run.',
					'rayetun-accessible-blocks'
				)
			);
			return;
		}

		this.buildItems( findings );
		this.scanning = false;
		this.scanned = true;
		this.renderList();
		this.updateCount();
		this.applyView();

		const n = this.items.length;
		this.announce(
			sprintf(
				/* translators: %d: number of issues found. */
				_n(
					'%d accessibility issue found on this page.',
					'%d accessibility issues found on this page.',
					n,
					'rayetun-accessible-blocks'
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
					__( 'Issue %1$d: %2$s', 'rayetun-accessible-blocks' ),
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
			this.issueLayer.append( box );
		} );
	}

	/* ---- list ------------------------------------------------------------ */

	renderList() {
		this.panelList.replaceChildren();

		if ( 0 === this.items.length ) {
			this.setSummary(
				__(
					'No automated issues found on this page. That is a floor, not a certificate.',
					'rayetun-accessible-blocks'
				),
				'issues'
			);
			return;
		}

		const counts = { error: 0, warning: 0, notice: 0 };
		this.items.forEach( ( i ) => ( counts[ i.finding.severity ] += 1 ) );
		this.setSummary(
			sprintf(
				/* translators: 1: errors, 2: warnings, 3: notices. */
				__(
					'%1$d errors, %2$d warnings, %3$d notices.',
					'rayetun-accessible-blocks'
				),
				counts.error,
				counts.warning,
				counts.notice
			),
			'issues'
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
					__(
						'Contrast %1$s:1, needs %2$s:1. Try:',
						'rayetun-accessible-blocks'
					),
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
	 * Reposition the active view's overlay elements over their current on-screen
	 * rectangles. Only the visible layer is laid out — the others are hidden and
	 * don't need it.
	 */
	reposition() {
		if ( 'issues' === this.view ) {
			this.repositionIssues();
		} else if ( 'focus' === this.view ) {
			this.repositionFocus();
		} else {
			this.repositionStructure();
		}
	}

	/**
	 * Lay a rectangle box over an element, or hide it if the element has gone or
	 * collapsed to nothing (removed, display:none).
	 *
	 * @param {HTMLElement} box  The overlay box.
	 * @param {Element}     node The element it tracks.
	 * @return {boolean} True if the box is showing.
	 */
	placeBox( box, node ) {
		if ( ! box || ! node || ! node.isConnected ) {
			if ( box ) {
				box.hidden = true;
			}
			return false;
		}
		const r = node.getBoundingClientRect();
		if ( 0 === r.width && 0 === r.height ) {
			box.hidden = true;
			return false;
		}
		box.hidden = false;
		box.style.left = `${ r.left }px`;
		box.style.top = `${ r.top }px`;
		box.style.width = `${ r.width }px`;
		box.style.height = `${ r.height }px`;
		return true;
	}

	/** Issues: box each finding's element; ride the popover along. */
	repositionIssues() {
		this.items.forEach( ( item ) =>
			this.placeBox( item.box, item.target )
		);
		if ( null !== this.activeIndex ) {
			this.positionPopover( this.items[ this.activeIndex ] );
		}
	}

	/**
	 * Focus order: park each numbered badge at the top-left corner of its
	 * element. Off-screen or vanished elements get a hidden badge.
	 */
	repositionFocus() {
		this.focusItems.forEach( ( item ) => {
			const node = item.node;
			if ( ! node || ! node.isConnected ) {
				item.badge.hidden = true;
				return;
			}
			const r = node.getBoundingClientRect();
			if ( 0 === r.width && 0 === r.height ) {
				item.badge.hidden = true;
				return;
			}
			item.badge.hidden = false;
			item.badge.style.left = `${ r.left }px`;
			item.badge.style.top = `${ r.top }px`;
		} );
	}

	/** Structure: box the single highlighted heading/landmark, if any. */
	repositionStructure() {
		if ( ! this.structureTarget ) {
			this.structureBox.hidden = true;
			return;
		}
		this.placeBox( this.structureBox, this.structureTarget );
	}

	/* ---- focus-order view ------------------------------------------------ */

	/** Subtrees the structural views must ignore: our own UI and the admin bar. */
	scanSkip() {
		return [ this.root, document.getElementById( 'wpadminbar' ) ].filter(
			Boolean
		);
	}

	/**
	 * Read the page's tab order, drop a numbered badge on each element, and fill
	 * the list. The badges are aria-hidden visual aids — a page can have dozens
	 * of focusables and we will not add dozens of tab stops to our own tool. The
	 * panel list is the keyboard-navigable interface.
	 */
	buildFocusOrder() {
		this.clearFocus();

		const { items, positiveCount } = collectFocusOrder( {
			skip: this.scanSkip(),
		} );

		items.forEach( ( entry, i ) => {
			const badge = el( 'div', {
				class: `ableblocks-inspector__badge${
					entry.positive ? ' is-warning' : ''
				}`,
				'aria-hidden': 'true',
				text: String( i + 1 ),
			} );
			this.focusLayer.append( badge );
			this.focusItems.push( { node: entry.node, badge } );
		} );

		this.renderFocusList( items, positiveCount );
	}

	clearFocus() {
		this.focusItems.forEach( ( i ) => i.badge.remove() );
		this.focusItems = [];
	}

	/**
	 * @param {Array}  items         Ordered focusables.
	 * @param {number} positiveCount How many carry a positive tabindex.
	 */
	renderFocusList( items, positiveCount ) {
		this.focusList.replaceChildren();

		if ( 0 === items.length ) {
			this.setSummary(
				__(
					'No keyboard-focusable elements on this page.',
					'rayetun-accessible-blocks'
				)
			);
			return;
		}

		this.setSummary(
			sprintf(
				/* translators: %d: number of focusable elements. */
				_n(
					'%d focusable element, in tab order.',
					'%d focusable elements, in tab order.',
					items.length,
					'rayetun-accessible-blocks'
				),
				items.length
			)
		);

		if ( positiveCount > 0 ) {
			this.focusList.append(
				this.calloutRow(
					sprintf(
						/* translators: %d: count of elements with a positive tabindex. */
						_n(
							'%d element uses a positive tabindex, which forces it out of source order (WCAG 2.4.3). Prefer tabindex="0".',
							'%d elements use a positive tabindex, which forces them out of source order (WCAG 2.4.3). Prefer tabindex="0".',
							positiveCount,
							'rayetun-accessible-blocks'
						),
						positiveCount
					)
				)
			);
		}

		items.forEach( ( entry, i ) => {
			const meta =
				entry.type +
				( entry.positive
					? ` · ${ sprintf(
							/* translators: %d: the positive tabindex value. */
							__( 'tabindex=%d', 'rayetun-accessible-blocks' ),
							entry.tabindex
					  ) }`
					: '' );

			this.focusList.append(
				el( 'li', { class: 'ableblocks-inspector__row' }, [
					el(
						'button',
						{
							type: 'button',
							class: 'ableblocks-inspector__row-btn',
							onclick: () => this.revealFocus( i ),
						},
						[
							el( 'span', {
								class: `ableblocks-inspector__num${
									entry.positive ? ' is-warning' : ''
								}`,
								text: String( i + 1 ),
								'aria-hidden': 'true',
							} ),
							el(
								'span',
								{ class: 'ableblocks-inspector__row-body' },
								[
									el( 'span', {
										class: 'ableblocks-inspector__row-msg',
										text:
											entry.name ||
											__(
												'(no name)',
												'rayetun-accessible-blocks'
											),
									} ),
									el( 'span', {
										class: 'ableblocks-inspector__row-meta',
										text: meta,
									} ),
								]
							),
						]
					),
				] )
			);
		} );
	}

	/**
	 * Scroll a focusable into view and pulse its badge (a visual echo — we do
	 * not steal focus to the element, which would disrupt the tester).
	 *
	 * @param {number} index Index into focusItems.
	 */
	revealFocus( index ) {
		const item = this.focusItems[ index ];
		if ( ! item || ! item.node ) {
			return;
		}
		item.node.scrollIntoView( { behavior: 'smooth', block: 'center' } );
		this.focusItems.forEach( ( f ) =>
			f.badge.classList.toggle( 'is-active', f === item )
		);
		window.clearTimeout( this.focusPulse );
		this.focusPulse = window.setTimeout(
			() => item.badge.classList.remove( 'is-active' ),
			1400
		);
	}

	/* ---- structure view -------------------------------------------------- */

	/** Read the heading + landmark outlines and render them. */
	buildStructure() {
		this.structureTarget = null;
		this.structureBox.hidden = true;

		const data = collectStructure( { skip: this.scanSkip() } );
		this.renderStructure( data );
	}

	/**
	 * @param {Object} data collectStructure() result.
	 */
	renderStructure( data ) {
		const { headings, landmarks, issues } = data;
		this.structureList.replaceChildren();

		this.setSummary(
			sprintf(
				/* translators: 1: landmark count, 2: heading count. */
				__(
					'%1$d landmarks · %2$d headings.',
					'rayetun-accessible-blocks'
				),
				landmarks.length,
				headings.length
			)
		);

		// --- Landmarks --- (each section its own <ul>, so the <li> rows and the
		// callouts are real list items and the h3 sits between lists, not inside)
		const landmarkList = el( 'ul', {
			class: 'ableblocks-inspector__list',
		} );
		if ( issues.noMain ) {
			landmarkList.append(
				this.calloutRow(
					__(
						'No main landmark — a screen-reader user has no "skip to the content" target (WCAG 1.3.1).',
						'rayetun-accessible-blocks'
					)
				)
			);
		}
		if ( issues.multipleMain ) {
			landmarkList.append(
				this.calloutRow(
					__(
						'More than one main landmark — there should be exactly one.',
						'rayetun-accessible-blocks'
					)
				)
			);
		}
		if ( 0 === landmarks.length ) {
			landmarkList.append(
				this.mutedRow(
					__(
						'No landmark regions found.',
						'rayetun-accessible-blocks'
					)
				)
			);
		}
		landmarks.forEach( ( lm ) => {
			landmarkList.append(
				this.outlineRow( {
					node: lm.node,
					badge: lm.role,
					badgeClass: 'ableblocks-inspector__tag',
					title: lm.label || landmarkRoleLabel( lm.role ),
					meta: lm.label ? landmarkRoleLabel( lm.role ) : '',
				} )
			);
		} );

		// --- Headings ---
		const headingList = el( 'ul', {
			class: 'ableblocks-inspector__list',
		} );
		if ( issues.noH1 ) {
			headingList.append(
				this.calloutRow(
					__(
						'No level-1 heading — a page needs one h1 that names it (WCAG 1.3.1 / 2.4.6).',
						'rayetun-accessible-blocks'
					)
				)
			);
		}
		if ( issues.multipleH1 ) {
			headingList.append(
				this.calloutRow(
					__(
						'More than one level-1 heading — prefer a single h1 per page.',
						'rayetun-accessible-blocks'
					)
				)
			);
		}
		if ( 0 === headings.length ) {
			headingList.append(
				this.mutedRow(
					__( 'No headings found.', 'rayetun-accessible-blocks' )
				)
			);
		}
		headings.forEach( ( h ) => {
			const warn = headingWarningLabel( h.warning );
			headingList.append(
				this.outlineRow( {
					node: h.node,
					badge: h.level ? `H${ h.level }` : 'H?',
					badgeClass: `ableblocks-inspector__level${
						h.warning ? ' is-warning' : ''
					}`,
					title:
						h.text ||
						__( '(empty heading)', 'rayetun-accessible-blocks' ),
					meta: warn,
					metaWarning: !! warn,
					level: h.level,
				} )
			);
		} );

		this.structureList.append(
			el( 'h3', {
				class: 'ableblocks-inspector__structure-head',
				text: __( 'Landmarks', 'rayetun-accessible-blocks' ),
			} ),
			landmarkList,
			el( 'h3', {
				class: 'ableblocks-inspector__structure-head',
				text: __( 'Headings', 'rayetun-accessible-blocks' ),
			} ),
			headingList
		);
	}

	/**
	 * One outline row — a button that highlights its node on the page.
	 *
	 * @param {Object}  opts               Row options.
	 * @param {Element} opts.node          The element to highlight.
	 * @param {string}  opts.badge         Short badge text (role or level).
	 * @param {string}  opts.badgeClass    Badge class.
	 * @param {string}  opts.title         Main label.
	 * @param {string}  [opts.meta]        Secondary line.
	 * @param {boolean} [opts.metaWarning] Style the meta as a warning.
	 * @param {number}  [opts.level]       Heading level, for indentation.
	 * @return {HTMLElement} The <li>.
	 */
	outlineRow( opts ) {
		const body = [
			el( 'span', {
				class: 'ableblocks-inspector__row-msg',
				text: opts.title,
			} ),
		];
		if ( opts.meta ) {
			body.push(
				el( 'span', {
					class: `ableblocks-inspector__row-meta${
						opts.metaWarning ? ' is-warning' : ''
					}`,
					text: opts.meta,
				} )
			);
		}

		const row = el( 'li', { class: 'ableblocks-inspector__row' }, [
			el(
				'button',
				{
					type: 'button',
					class: 'ableblocks-inspector__row-btn',
					onclick: () => this.highlightNode( opts.node ),
				},
				[
					el( 'span', {
						class: opts.badgeClass,
						text: opts.badge,
						'aria-hidden': 'true',
					} ),
					el(
						'span',
						{ class: 'ableblocks-inspector__row-body' },
						body
					),
				]
			),
		] );
		if ( opts.level > 1 ) {
			row.style.setProperty( '--abi-indent', String( opts.level - 1 ) );
		}
		return row;
	}

	/**
	 * A non-interactive warning callout row.
	 *
	 * @param {string} text The warning text.
	 * @return {HTMLElement} The <li>.
	 */
	calloutRow( text ) {
		return el( 'li', { class: 'ableblocks-inspector__callout' }, [
			el( 'span', {
				class: 'ableblocks-inspector__callout-icon',
				'aria-hidden': 'true',
				text: '!',
			} ),
			el( 'span', { text } ),
		] );
	}

	/**
	 * A muted "nothing here" row.
	 *
	 * @param {string} text The message.
	 * @return {HTMLElement} The <li>.
	 */
	mutedRow( text ) {
		return el( 'li', { class: 'ableblocks-inspector__muted', text } );
	}

	/**
	 * Highlight one node on the page (structure view): scroll it into view and
	 * box it. Unlike the focus view, this keeps the box until another row is
	 * chosen, so a heading stays marked while the tester reads around it.
	 *
	 * @param {Element} node The element to highlight.
	 */
	highlightNode( node ) {
		if ( ! node ) {
			return;
		}
		this.structureTarget = node;
		node.scrollIntoView( { behavior: 'smooth', block: 'center' } );
		this.structureBox.hidden = false;
		this.reposition();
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

	/**
	 * Set a view's summary line. The view is explicit (not just "current")
	 * because the Issues scan is async: it can resolve after the user has
	 * switched away, and its result must not overwrite the view now on screen.
	 *
	 * @param {string} text   The summary.
	 * @param {string} [view] Which view it belongs to (default: the active one).
	 */
	setSummary( text, view = this.view ) {
		this.summaryText[ view ] = text;
		if ( view === this.view ) {
			this.panelSummary.textContent = text;
		}
	}

	announce( text ) {
		// Re-set to guarantee the live region fires even on an identical count.
		this.status.textContent = '';
		window.setTimeout( () => {
			this.status.textContent = text;
		}, 50 );
	}

	clearItems() {
		this.issueLayer.replaceChildren();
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
		'axe' === finding.source ? 'axe-core' : 'RayEtun Accessible Blocks',
		finding.rule_id,
	];
	if ( finding.wcag ) {
		parts.push(
			sprintf(
				/* translators: %s: WCAG criterion, e.g. 1.4.3. */
				__( 'WCAG %s', 'rayetun-accessible-blocks' ),
				finding.wcag
			)
		);
	}
	return parts.join( ' · ' );
}

/**
 * The translated label for a heading-outline warning.
 *
 * @param {string|null} warning The warning key from collectStructure.
 * @return {string} A display label, or '' for no warning.
 */
function headingWarningLabel( warning ) {
	if ( 'skipped' === warning ) {
		return __( 'Skips a level', 'rayetun-accessible-blocks' );
	}
	if ( 'not-h1-first' === warning ) {
		return __( 'Page should start at h1', 'rayetun-accessible-blocks' );
	}
	return '';
}

/**
 * A friendly, translated label for an ARIA landmark role.
 *
 * @param {string} role The landmark role.
 * @return {string} A display label.
 */
function landmarkRoleLabel( role ) {
	const labels = {
		banner: __( 'Banner (header)', 'rayetun-accessible-blocks' ),
		navigation: __( 'Navigation', 'rayetun-accessible-blocks' ),
		main: __( 'Main', 'rayetun-accessible-blocks' ),
		complementary: __(
			'Complementary (aside)',
			'rayetun-accessible-blocks'
		),
		contentinfo: __( 'Content info (footer)', 'rayetun-accessible-blocks' ),
		form: __( 'Form', 'rayetun-accessible-blocks' ),
		search: __( 'Search', 'rayetun-accessible-blocks' ),
		region: __( 'Region', 'rayetun-accessible-blocks' ),
	};
	return labels[ role ] || role;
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
