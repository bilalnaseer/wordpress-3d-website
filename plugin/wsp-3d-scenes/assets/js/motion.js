/*!
 * WSP 3D Scenes — scroll motion.
 * Runs on pages built with the 3D page template (`.wsp3d-main`):
 * - Lenis smooth scrolling.
 * - Stacked sections: each full-width section sticks while the next one slides
 *   over it, arriving tilted (15°) and straightening as it lands.
 * - The page and header colour morph between section colours.
 * - Display headline words stretch from 60% to full height as they enter.
 * - Cards rise in from staggered offsets; `.wsp3d-turn` media turns in 3D;
 *   big text fades up.
 * - In-page links and keyboard focus land on whole sections (a stuck section
 *   reports its stuck position, and a covered one hides its controls).
 * Visitors who prefer reduced motion get the static page (this file never runs).
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const RISE = [100, 180, 180, 200];

function parseRgb(value) {
	const m = String(value).match(/rgba?\(([^)]+)\)/);
	if (!m) return null;
	const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
	return a === 0 ? null : [r, g, b];
}
const rgb = (c) => `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Wrap every word of an element's text in an inline-block span (once). */
function splitWords(el) {
	if (el.dataset.wsp3dSplit) return [...el.querySelectorAll('.wsp3d-word')];
	el.dataset.wsp3dSplit = '1';
	const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	const nodes = [];
	while (walker.nextNode()) nodes.push(walker.currentNode);
	for (const node of nodes) {
		const parts = node.nodeValue.split(/(\s+)/);
		if (parts.length === 1 && !parts[0].trim()) continue;
		const frag = document.createDocumentFragment();
		for (const part of parts) {
			if (!part) continue;
			if (/^\s+$/.test(part)) {
				frag.appendChild(document.createTextNode(part));
			} else {
				const span = document.createElement('span');
				span.className = 'wsp3d-word';
				span.textContent = part;
				frag.appendChild(span);
			}
		}
		node.parentNode.replaceChild(frag, node);
	}
	return [...el.querySelectorAll('.wsp3d-word')];
}

export async function start({ refit }) {
	const root = document.documentElement;
	const content = document.querySelector('.wsp3d-main .wp-block-post-content');
	if (!content) return false;

	const sections = [...content.children].filter((el) => el.classList.contains('alignfull'));
	if (!sections.length) return false;
	root.classList.add('wsp3d-motion');

	const bar = document.querySelector('.is-style-wsp3d-bar');
	const footer = document.querySelector('.wsp3d-footer');
	const hero = sections[0];

	// Section colours drive the page/header morph.
	const colors = sections.map((el) => parseRgb(getComputedStyle(el).backgroundColor) || [255, 255, 255]);
	const inks = sections.map((el) => getComputedStyle(el).color);
	sections.forEach((el, i) => {
		el.classList.add('wsp3d-layer');
		el.classList.toggle('wsp3d-layer--hero', i === 0);
		el.style.zIndex = String(i + 1);
	});

	// Headline words.
	const headings = [...document.querySelectorAll('.wsp3d-main .is-style-wsp3d-display, .wsp3d-main .wsp3d-display, .wsp3d-footer .wsp3d-display')];
	headings.forEach((h) => splitWords(h));
	const heroHeadings = headings.filter((h) => hero.contains(h));
	const scrollHeadings = headings.filter((h) => !hero.contains(h));
	if (refit) refit();

	// Cards and other movers.
	const risers = [...document.querySelectorAll('.wsp3d-main .wsp3d-cards, .wsp3d-main .wsp3d-stagger')].map((group) => ({
		group,
		items: [...group.children],
	}));
	const turners = [...document.querySelectorAll('.wsp3d-main .wsp3d-turn')];
	const bigs = [...content.querySelectorAll('.is-style-wsp3d-big, .wsp3d-big')].filter((el) => !hero.contains(el));

	// Hero intro: words stretch up, the bottom row rises.
	heroHeadings.forEach((h) => {
		h.style.opacity = '1';
		h.querySelectorAll('.wsp3d-word').forEach((w, i) => {
			w.animate(
				[
					{ transform: 'scaleY(0.2)', opacity: 0 },
					{ transform: 'scaleY(1)', opacity: 1 },
				],
				{ duration: 1100, delay: 120 + i * 110, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
			);
		});
	});
	[...hero.children]
		.filter((el) => !el.matches('.wp-block-heading, .wsp3d-canvas, .wsp3d-ring-labels'))
		.forEach((el, i) => {
			// A transform would re-anchor a fixed (docked) button inside, so such a row only fades.
			const frames = el.querySelector('.wsp3d-dock')
				? [{ opacity: 0 }, { opacity: 1 }]
				: [
						{ transform: 'translateY(40px)', opacity: 0 },
						{ transform: 'none', opacity: 1 },
					];
			el.animate(frames, { duration: 900, delay: 500 + i * 120, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' });
		});
	// On wide screens the runtime lifts the docked button out of the hero; it rises in with the hero's last row.
	const dock = document.querySelector('.wsp3d-main .wsp3d-dock');
	if (dock && !hero.contains(dock)) {
		dock.animate(
			[
				{ transform: 'translateY(40px)', opacity: 0 },
				{ transform: 'none', opacity: 1 },
			],
			{ duration: 900, delay: 740, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
		);
	}

	// Smooth scrolling.
	let barH = 0;
	let lenis = null;
	try {
		const { default: Lenis } = await import('@wsp-3d-scenes/lenis');
		lenis = new Lenis({ autoRaf: true, lerp: 0.085 });
		lenis.on('scroll', () => schedule());
		window.wsp3dLenis = lenis;
	} catch (e) {
		/* native scrolling still works */
	}

	let vw = 0;
	let vh = 0;
	const tops = [];
	const heights = [];
	const progress = [];
	let lastBg = '';
	let lastFg = '';

	const measure = () => {
		vw = window.innerWidth;
		vh = window.innerHeight;
		const admin = parseFloat(getComputedStyle(root).getPropertyValue('--wp-admin--admin-bar--height')) || 0;
		const barOwn = bar ? bar.offsetHeight : 0;
		barH = admin + barOwn;
		// Full-screen sections size themselves against the real header height
		// (a separate variable: the bar's own min-height must never read it).
		if (barOwn && root.style.getPropertyValue('--wsp3d-head') !== `${barOwn}px`) root.style.setProperty('--wsp3d-head', `${barOwn}px`);
		let y = content.getBoundingClientRect().top + window.scrollY;
		sections.forEach((el, i) => {
			const h = el.offsetHeight;
			tops[i] = y;
			heights[i] = h;
			y += h;
			// Short bands (e.g. a marquee strip) scroll normally instead of sticking.
			const flow = i > 0 && h < vh * 0.6;
			el.classList.toggle('wsp3d-layer--flow', flow);
			el.style.top = flow ? '' : `${Math.min(barH, vh - h)}px`;
		});
	};

	const update = () => {
		const sy = window.scrollY;
		const span = Math.max(1, vh - barH);
		let current = 0;
		for (let i = 0; i < sections.length; i++) {
			progress[i] = clamp01((vh - (tops[i] - sy)) / span);
			if (progress[i] >= 1) current = i;
		}
		for (let i = 0; i < sections.length; i++) {
			const el = sections[i];
			if (i > 0) {
				// Arrive tilted and shifted right, straighten while landing. Short bands tilt less.
				const k = Math.pow(1 - progress[i], 2.2) * Math.min(1, heights[i] / (vh * 0.8));
				const next = k > 0.0005 ? `translate3d(${(k * vw * 0.09).toFixed(1)}px, 0, 0) rotate(${(k * 15).toFixed(2)}deg)` : '';
				if (el.style.transform !== next) el.style.transform = next;
			}
			// Hidden once the following section has landed on it (lets 3D scenes pause).
			const flag = i + 1 < sections.length && progress[i + 1] >= 1 && heights[i + 1] >= vh * 0.6 ? '1' : '';
			if ((el.dataset.covered || '') !== flag) {
				el.dataset.covered = flag;
				el.dispatchEvent(new Event('wsp3d:visibility'));
			}
		}

		// Page + header colour morph towards the section that is arriving.
		const nextIndex = current + 1 < sections.length ? current + 1 : current;
		const t = nextIndex === current ? 0 : easeInOut(progress[nextIndex]);
		let bg = mixRgb(colors[current], colors[nextIndex], t);
		let fg = t > 0.5 ? inks[nextIndex] : inks[current];
		if (footer) {
			const fr = footer.getBoundingClientRect();
			if (fr.top <= barH) {
				bg = parseRgb(getComputedStyle(footer).backgroundColor) || bg;
				fg = getComputedStyle(footer).color;
			}
		}
		const bgCss = rgb(bg);
		if (bgCss !== lastBg) {
			lastBg = bgCss;
			root.style.setProperty('--wsp3d-bar-bg', bgCss);
			document.body.style.backgroundColor = bgCss;
		}
		if (fg !== lastFg) {
			lastFg = fg;
			root.style.setProperty('--wsp3d-bar-fg', fg);
		}

		// Headline words stretch from 60% to full height while entering.
		for (const h of scrollHeadings) {
			const r = h.getBoundingClientRect();
			const s = 0.6 + 0.4 * easeOut(clamp01((vh - r.top) / (vh * 0.62)));
			const v = s.toFixed(3);
			if (h.style.getPropertyValue('--wsp3d-sy') !== v) h.style.setProperty('--wsp3d-sy', v);
		}

		// Cards rise from staggered offsets.
		for (const { group, items } of risers) {
			const r = group.getBoundingClientRect();
			const k = 1 - easeOut(clamp01((vh - r.top) / (vh * 0.75)));
			items.forEach((item, i) => {
				const v = `${(RISE[i % RISE.length] * k).toFixed(1)}px`;
				if (item.style.getPropertyValue('--wsp3d-ty') !== v) item.style.setProperty('--wsp3d-ty', v);
			});
		}

		// Media turns in 3D as it passes through the screen.
		for (const el of turners) {
			const r = el.getBoundingClientRect();
			const p = clamp01((vh - r.top) / (vh + r.height));
			el.style.setProperty('--wsp3d-turn-x', `${(14 - 22 * p).toFixed(2)}deg`);
			el.style.setProperty('--wsp3d-turn-y', `${(-24 + 40 * p).toFixed(2)}deg`);
		}

		// Big text fades up as it enters.
		for (const el of bigs) {
			const r = el.getBoundingClientRect();
			const v = easeOut(clamp01((vh - r.top) / (vh * 0.35))).toFixed(3);
			if (el.style.getPropertyValue('--wsp3d-in') !== v) el.style.setProperty('--wsp3d-in', v);
		}
	};

	// Where a section has fully landed under the header.
	const landingOf = (el) => {
		const i = sections.findIndex((s) => s === el || s.contains(el));
		return i < 0 ? null : Math.max(0, Math.round(tops[i] - barH));
	};
	const scrollToY = (y, immediate) => {
		if (lenis) lenis.scrollTo(y, { immediate: !!immediate, force: true });
		else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
	};
	const hashTarget = (hash) => {
		try {
			return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
		} catch (e) {
			return null;
		}
	};

	document.addEventListener('click', (event) => {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const link = event.target.closest && event.target.closest('a[href*="#"]');
		if (!link || (link.target && link.target !== '_self')) return;
		const url = new URL(link.href, location.href);
		if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
		const target = hashTarget(url.hash);
		const y = target ? landingOf(target) : null;
		if (y === null) return;
		event.preventDefault();
		scrollToY(y, false);
		if (location.hash !== url.hash) history.pushState(null, '', url.hash);
	});

	// A control focused inside a covered section would sit under the next one: bring its section up.
	content.addEventListener('focusin', (event) => {
		const section = sections.find((s) => s.contains(event.target));
		if (section && section.dataset.covered === '1') scrollToY(landingOf(section), true);
	});

	let queued = false;
	function schedule() {
		if (queued) return;
		queued = true;
		requestAnimationFrame(() => {
			queued = false;
			update();
		});
	}

	measure();
	update();
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', () => {
		measure();
		schedule();
	});
	new ResizeObserver(() => {
		measure();
		schedule();
	}).observe(content);
	// Opened with #anchor: the browser jumped before the sections took their full height.
	const jumpToHash = () => {
		const target = hashTarget(location.hash);
		const y = target ? landingOf(target) : null;
		if (y !== null) scrollToY(y, true);
	};
	if (document.fonts) {
		document.fonts.ready.then(() => {
			measure();
			schedule();
			jumpToHash();
		});
	} else {
		jumpToHash();
	}
	return true;
}
