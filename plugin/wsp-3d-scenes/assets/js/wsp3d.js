/*!
 * WSP 3D Scenes runtime.
 * - Mounts Three.js scenes on groups styled "3D: …", loading Three.js only when
 *   a scene scrolls near the viewport (never for reduced motion or without WebGL).
 * - Fits `.wsp3d-fit` display text to the full width.
 * - On 3D template pages, loads the scroll motion engine (motion.js); elsewhere
 *   lets the header bar take the colour of the section under it.
 * - Small effects: tilt cards, count-up numbers, marquee.
 */

const SCENES = ['ring', 'blob', 'particles', 'shapes'];
const VERSION = new URL(import.meta.url).searchParams.get('ver') || '';
const withVer = (path) => (VERSION ? `${path}?ver=${encodeURIComponent(VERSION)}` : path);
const media = (query) => window.matchMedia(query);
const reduceMotion = media('(prefers-reduced-motion: reduce)').matches;
const finePointer = media('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const relayouts = new Set();
let refitAll = () => {};

const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z"/></svg>';

/* ---------- helpers ---------- */

function sceneName(el) {
	for (const name of SCENES) {
		if (el.classList.contains(`is-style-wsp3d-${name}`)) return name;
	}
	return null;
}

function readOptions(el, name) {
	const has = (c) => el.classList.contains(c);
	let align = name === 'blob' || name === 'shapes' ? 'right' : 'center';
	if (has('wsp3d-left')) align = 'left';
	if (has('wsp3d-right')) align = 'right';
	if (has('wsp3d-center')) align = 'center';
	return {
		align,
		speed: has('wsp3d-calm') ? 0.6 : has('wsp3d-energetic') ? 1.6 : 1,
		density: has('wsp3d-sparse') ? 0.65 : has('wsp3d-dense') ? 1.35 : 1,
		interactive: finePointer && !has('wsp3d-no-pointer'),
	};
}

function deviceQuality() {
	const cores = navigator.hardwareConcurrency || 4;
	const memory = navigator.deviceMemory || 8;
	const small = media('(max-width: 781px)').matches;
	const coarse = media('(pointer: coarse)').matches;
	return small || coarse || cores < 4 || memory < 4 ? 'low' : 'high';
}

const probe = (() => {
	const c = document.createElement('canvas');
	c.width = c.height = 1;
	return c.getContext('2d', { willReadFrequently: true });
})();

/** Resolve any CSS colour (var() chains, oklch, named …) to rgb(); null if transparent. */
function resolveColor(raw, fallback) {
	probe.clearRect(0, 0, 1, 1);
	probe.fillStyle = fallback;
	if (raw) probe.fillStyle = raw;
	probe.fillRect(0, 0, 1, 1);
	const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
	return a === 0 ? null : `rgb(${r}, ${g}, ${b})`;
}

function readColors(THREE, el) {
	const style = getComputedStyle(el);
	const color = (prop, fallback) => new THREE.Color(resolveColor(style.getPropertyValue(prop).trim(), fallback) || fallback);
	const colors = {
		c1: color('--wsp3d-c1', '#f26b2e'),
		c2: color('--wsp3d-c2', '#8b9285'),
		c3: color('--wsp3d-c3', '#b97f8a'),
		c4: color('--wsp3d-c4', '#8498ac'),
		ink: color('--wsp3d-ink', '#0b0b0b'),
		paper: color('--wsp3d-paper', '#ffffff'),
	};
	const ownBg = resolveColor(style.backgroundColor, 'rgba(0,0,0,0)');
	colors.bg = ownBg ? new THREE.Color(ownBg) : colors.c1.clone();
	const srgb = colors.bg.clone().convertLinearToSRGB();
	colors.isDark = 0.2126 * srgb.r + 0.7152 * srgb.g + 0.0722 * srgb.b < 0.5;
	return colors;
}

let pausedPref = false;
try {
	pausedPref = window.localStorage.getItem('wsp3d-paused') === '1';
} catch (e) {
	/* storage blocked */
}

/* ---------- 3D scenes ---------- */

async function boot(host, name) {
	const holder = document.createElement('div');
	holder.className = 'wsp3d-canvas';
	holder.setAttribute('aria-hidden', 'true');
	const canvas = document.createElement('canvas');
	holder.appendChild(canvas);
	host.prepend(holder);
	let backHolder = null;

	const fail = (error) => {
		holder.remove();
		if (backHolder) backHolder.remove();
		host.classList.add('wsp3d-static');
		if (error && window.console) console.warn('[WSP 3D Scenes]', error);
	};

	let THREE;
	let sceneModule;
	let lib;
	try {
		[THREE, sceneModule, lib] = await Promise.all([
			import('@wsp-3d-scenes/three'),
			import(withVer(`./scenes/${name}.js`)),
			import(withVer('./scenes/shared.js')),
		]);
	} catch (error) {
		fail(error);
		return;
	}

	const quality = deviceQuality();
	const options = readOptions(host, name);
	let renderer;
	try {
		renderer = new THREE.WebGLRenderer({
			canvas,
			alpha: true,
			antialias: quality === 'high',
			powerPreference: 'high-performance',
		});
	} catch (error) {
		fail(error);
		return;
	}
	const maxDpr = quality === 'high' ? 1.75 : 1.25;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	// Layered scenes draw part of the scene under the text (2D copy) and part over it.
	let back = null;
	if (sceneModule.layered) {
		backHolder = document.createElement('div');
		backHolder.className = 'wsp3d-canvas';
		backHolder.setAttribute('aria-hidden', 'true');
		const backCanvas = document.createElement('canvas');
		backHolder.appendChild(backCanvas);
		host.prepend(backHolder);
		holder.classList.add('wsp3d-canvas--front');
		back = { canvas: backCanvas, ctx: backCanvas.getContext('2d') };
	}

	const state = {
		pointer: { x: 0, y: 0 },
		target: { x: 0, y: 0 },
		energy: 0,
		active: false,
		scroll: 0,
		width: 1,
		height: 1,
	};
	const ctx = { THREE, renderer, canvas, host, back, colors: readColors(THREE, host), quality, options, lib, state };

	let scene;
	try {
		scene = sceneModule.default(ctx);
	} catch (error) {
		renderer.dispose();
		fail(error);
		return;
	}

	const resize = () => {
		const rect = host.getBoundingClientRect();
		state.width = Math.max(1, Math.round(rect.width));
		state.height = Math.max(1, Math.round(rect.height));
		renderer.setSize(state.width, state.height, false);
		if (back) {
			back.canvas.width = canvas.width;
			back.canvas.height = canvas.height;
		}
		scene.resize(state.width, state.height);
	};
	new ResizeObserver(resize).observe(host);
	relayouts.add(resize);
	resize();

	if (options.interactive) {
		let lastX = 0;
		let lastY = 0;
		window.addEventListener(
			'pointermove',
			(event) => {
				const rect = host.getBoundingClientRect();
				const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
				const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
				state.active = x > -1.2 && x < 1.2 && y > -1.2 && y < 1.2;
				state.target.x = clamp(x, -1.2, 1.2);
				state.target.y = clamp(y, -1.2, 1.2);
				state.energy = Math.min(1, state.energy + Math.hypot(event.clientX - lastX, event.clientY - lastY) / 900);
				lastX = event.clientX;
				lastY = event.clientY;
			},
			{ passive: true }
		);
		document.documentElement.addEventListener('pointerleave', () => {
			state.active = false;
			state.target.x = 0;
			state.target.y = 0;
		});
	}

	let running = !pausedPref;
	let visible = true;
	let raf = 0;
	let last = 0;
	let time = 0;
	let frames = 0;
	let slowTime = 0;
	let ready = false;

	const frame = (now) => {
		raf = 0;
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		time += dt * options.speed;

		const ease = Math.min(1, dt * 3.5);
		state.pointer.x += (state.target.x - state.pointer.x) * ease;
		state.pointer.y += (state.target.y - state.pointer.y) * ease;
		state.energy *= Math.pow(0.12, dt);
		const rect = host.getBoundingClientRect();
		state.scroll = clamp(-rect.top / Math.max(1, rect.height), 0, 1);

		scene.render(time, dt);

		if (!ready) {
			ready = true;
			holder.classList.add('is-ready');
			if (backHolder) backHolder.classList.add('is-ready');
		}
		// After warm-up, drop to 1x pixel ratio if the device can't hold ~40 fps.
		frames++;
		if (frames > 30 && frames <= 120) {
			slowTime += dt;
			if (frames === 120 && slowTime / 90 > 1 / 40 && renderer.getPixelRatio() > 1) {
				renderer.setPixelRatio(1);
				resize();
			}
		}
		schedule();
	};

	const schedule = () => {
		if (!raf && running && visible && !document.hidden && host.dataset.covered !== '1') {
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}
	};
	const stop = () => {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
	};

	new IntersectionObserver((entries) => {
		visible = entries[entries.length - 1].isIntersecting;
		visible ? schedule() : stop();
	}).observe(host);
	document.addEventListener('visibilitychange', () => (document.hidden ? stop() : schedule()));
	host.addEventListener('wsp3d:visibility', () => (host.dataset.covered === '1' ? stop() : schedule()));

	canvas.addEventListener('webglcontextlost', (event) => {
		event.preventDefault();
		stop();
		running = false;
		holder.classList.remove('is-ready');
		if (backHolder) backHolder.classList.remove('is-ready');
		host.classList.add('wsp3d-static');
	});

	// Accessible pause control (WCAG 2.2.2).
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'wsp3d-toggle';
	const syncButton = () => {
		button.innerHTML = running ? ICON_PAUSE : ICON_PLAY;
		button.setAttribute('aria-label', running ? 'Pause background animation' : 'Play background animation');
		button.setAttribute('aria-pressed', String(!running));
	};
	button.addEventListener('click', () => {
		running = !running;
		syncButton();
		try {
			window.localStorage.setItem('wsp3d-paused', running ? '0' : '1');
		} catch (e) {
			/* storage blocked */
		}
		running ? schedule() : stop();
	});
	syncButton();
	host.appendChild(button);

	if (running) {
		schedule();
	} else {
		// Paused by preference: still draw one frame so the scene is visible.
		last = performance.now();
		frame(last);
		stop();
	}
}

function initScenes() {
	const hosts = [...document.querySelectorAll('[class*="is-style-wsp3d-"]')].filter((el) => sceneName(el));
	if (!hosts.length) return;

	const canRender = !reduceMotion && 'WebGL2RenderingContext' in window && !navigator.connection?.saveData;
	if (!canRender) {
		hosts.forEach((el) => el.classList.add('wsp3d-static'));
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				boot(entry.target, sceneName(entry.target));
			}
		},
		{ rootMargin: '200px 0px' }
	);
	hosts.forEach((el) => observer.observe(el));
}

/* ---------- layout helpers ---------- */

function initFit() {
	const items = [...document.querySelectorAll('.wsp3d-fit')];
	if (!items.length) return;
	const widths = new WeakMap();
	const fit = (el, force) => {
		const style = getComputedStyle(el);
		const width = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		if (width <= 0 || (!force && widths.get(el) === width)) return;
		widths.set(el, width);
		el.style.fontSize = '100px';
		const range = document.createRange();
		range.selectNodeContents(el);
		const textWidth = range.getBoundingClientRect().width;
		if (textWidth > 0) el.style.fontSize = `${((100 * width) / textWidth) * 0.995}px`;
		// The ring hero's wordmark is stretched taller, like a poster headline, and keeps its space.
		const host = el.closest('.is-style-wsp3d-ring');
		if (host) {
			el.style.setProperty('--wsp3d-stretch', '1');
			el.style.paddingBottom = '0px';
			const lineH = el.offsetHeight;
			const target = host.clientHeight * (window.innerWidth < 700 ? 0.4 : 0.56);
			const stretch = Math.min(2.3, Math.max(1, target / Math.max(1, lineH)));
			el.style.setProperty('--wsp3d-stretch', stretch.toFixed(3));
			el.style.paddingBottom = `${(lineH * (stretch - 1)).toFixed(1)}px`;
		}
	};
	const fitAll = (force) => {
		items.forEach((el) => fit(el, force));
		relayouts.forEach((fn) => fn());
	};
	fitAll(true);
	refitAll = () => fitAll(true);
	if (document.fonts) document.fonts.ready.then(() => fitAll(true));
	const observer = new ResizeObserver(() => fitAll(false));
	items.forEach((el) => observer.observe(el));
}

function initShrink() {
	// Display headings (not fitted ones) shrink only if a long word would overflow its box.
	const items = [...document.querySelectorAll('.is-style-wsp3d-display:not(.wsp3d-fit), .wsp3d-display:not(.wsp3d-fit)')];
	if (!items.length) return;
	const shrink = (el) => {
		el.style.fontSize = '';
		if (el.scrollWidth > el.clientWidth + 1) {
			const size = parseFloat(getComputedStyle(el).fontSize);
			el.style.fontSize = `${(size * el.clientWidth * 0.98) / el.scrollWidth}px`;
		}
	};
	const all = () => items.forEach(shrink);
	all();
	if (document.fonts) document.fonts.ready.then(all);
	window.addEventListener('resize', all);
}

function initDock() {
	const dock = document.querySelector('.wsp3d-dock');
	if (!dock) return;
	// On wide screens the button is fixed bottom-right. It moves to just after its
	// section, so reading order stays the same but no later (stacked) section can
	// paint over it. On small screens it goes back in place.
	const section = dock.closest('.wp-block-post-content > *');
	if (section && section !== dock) {
		const home = document.createComment('wsp3d-dock');
		dock.before(home);
		const wide = window.matchMedia('(min-width: 782px)');
		const place = () => (wide.matches ? section.after(dock) : home.after(dock));
		place();
		wide.addEventListener('change', place);
	}
	// Tuck it away once the footer is on screen.
	const footer = document.querySelector('.wsp3d-footer');
	if (!footer) return;
	new IntersectionObserver((entries) => {
		document.documentElement.classList.toggle('wsp3d-dock-away', entries[entries.length - 1].isIntersecting);
	}).observe(footer);
}

function initBar() {
	const bar = document.querySelector('.is-style-wsp3d-bar');
	if (!bar) return;
	const root = document.documentElement;
	const opaque = (el) => resolveColor(getComputedStyle(el).backgroundColor, 'rgba(0,0,0,0)');
	const sections = [...document.querySelectorAll('.wp-block-post-content > .alignfull, .wsp3d-footer')].filter(opaque);
	if (!sections.length) return;
	let current = null;
	const update = () => {
		const line = bar.getBoundingClientRect().bottom + 1;
		let hit = null;
		for (const el of sections) {
			const r = el.getBoundingClientRect();
			if (r.top <= line && r.bottom > line) hit = el;
		}
		if (hit && hit !== current) {
			current = hit;
			const s = getComputedStyle(hit);
			root.style.setProperty('--wsp3d-bar-bg', s.backgroundColor);
			root.style.setProperty('--wsp3d-bar-fg', s.color);
		}
	};
	let ticking = false;
	window.addEventListener(
		'scroll',
		() => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				ticking = false;
				update();
			});
		},
		{ passive: true }
	);
	window.addEventListener('resize', update);
	update();
}

/* ---------- effects ---------- */

function initTilt() {
	if (!finePointer || reduceMotion) return;
	document.querySelectorAll('.wsp3d-tilt').forEach((el) => {
		el.addEventListener('pointermove', (event) => {
			const rect = el.getBoundingClientRect();
			const px = (event.clientX - rect.left) / rect.width;
			const py = (event.clientY - rect.top) / rect.height;
			el.style.setProperty('--wsp3d-rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
			el.style.setProperty('--wsp3d-ry', `${((px - 0.5) * 11).toFixed(2)}deg`);
			el.classList.add('is-tilting');
		});
		el.addEventListener('pointerleave', () => {
			el.classList.remove('is-tilting');
			el.style.removeProperty('--wsp3d-rx');
			el.style.removeProperty('--wsp3d-ry');
		});
	});
}

function initCounters() {
	const items = document.querySelectorAll('.wsp3d-count');
	if (!items.length || reduceMotion) return;
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				countUp(entry.target);
			}
		},
		{ threshold: 0.6 }
	);
	items.forEach((el) => {
		if (/\d/.test(el.textContent)) observer.observe(el);
	});
}

function countUp(el) {
	// Animate the first number in the first text node that has one, keeping prefix/suffix.
	const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	let node;
	while ((node = walker.nextNode())) {
		if (/\d/.test(node.nodeValue)) break;
	}
	if (!node) return;
	const original = node.nodeValue;
	const match = original.match(/\d[\d,]*(?:\.\d+)?/);
	if (!match) return;
	const raw = match[0];
	const target = parseFloat(raw.replace(/,/g, ''));
	const decimals = (raw.split('.')[1] || '').length;
	const grouped = raw.includes(',');
	const format = (v) =>
		grouped
			? v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
			: v.toFixed(decimals);
	const before = original.slice(0, match.index);
	const after = original.slice(match.index + raw.length);
	const duration = 1600;
	const start = performance.now();
	const tick = (now) => {
		const p = Math.min(1, (now - start) / duration);
		const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
		node.nodeValue = before + format(target * eased) + after;
		if (p < 1) requestAnimationFrame(tick);
		else node.nodeValue = original;
	};
	requestAnimationFrame(tick);
}

function initMarquee() {
	if (reduceMotion) return;
	document.querySelectorAll('.wsp3d-marquee').forEach((el) => {
		if (el.classList.contains('is-running') || !el.children.length) return;
		const track = document.createElement('div');
		track.className = 'wsp3d-marquee-track';
		while (el.firstChild) track.appendChild(el.firstChild);
		const clone = track.cloneNode(true);
		clone.setAttribute('aria-hidden', 'true');
		clone.setAttribute('inert', '');
		el.append(track, clone);
		el.classList.add('is-running');
		const seconds = Math.max(18, Math.round(track.scrollWidth / 70));
		el.style.setProperty('--wsp3d-marquee-speed', `${seconds}s`);
	});
}

async function initMotion() {
	const page = document.querySelector('.wsp3d-main .wp-block-post-content');
	if (page && !reduceMotion) {
		try {
			const motion = await import(withVer('./motion.js'));
			if (await motion.start({ refit: () => refitAll() })) return;
		} catch (error) {
			if (window.console) console.warn('[WSP 3D Scenes]', error);
		}
	}
	document.documentElement.classList.remove('wsp3d-js');
	initBar();
}

initFit();
initShrink();
initDock();
initMotion();
initScenes();
initTilt();
initCounters();
initMarquee();
