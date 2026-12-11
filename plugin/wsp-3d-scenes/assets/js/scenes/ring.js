/*!
 * WSP 3D Scenes — Card ring.
 * A tilted ring of curved cards that turns slowly and with scrolling. Cards
 * behind the ring's centre are drawn under the hero text and cards in front
 * are drawn over it, so the ring weaves through the wordmark.
 * Card titles come from the hero's `.wsp3d-ring-labels` paragraph (separated
 * by "/"), or from the page's black card titles.
 */

export const layered = true;

const SANS = '"WSP Sans", "Inter Tight", "Helvetica Neue", Arial, sans-serif';
const DISPLAY = '"WSP Display", Anton, Impact, "Arial Narrow", sans-serif';

function readLabels(host) {
	const source = host.querySelector('.wsp3d-ring-labels');
	let list = source ? source.textContent.split(/\s*[/|·\n]\s*/) : [];
	if (!list.some(Boolean)) {
		list = [...document.querySelectorAll('.is-style-wsp3d-card h3')].map((h) => h.textContent);
	}
	list = list.map((s) => s.trim()).filter(Boolean).slice(0, 10);
	return list.length ? list : ['Design', 'Build', 'Launch', 'Grow'];
}

function wrap(g, text, x, y, maxWidth, lineHeight, maxLines) {
	const words = text.split(/\s+/);
	let line = '';
	let lines = 0;
	for (let i = 0; i < words.length; i++) {
		const test = line ? `${line} ${words[i]}` : words[i];
		if (g.measureText(test).width > maxWidth && line) {
			g.fillText(line, x, y + lines * lineHeight);
			line = words[i];
			if (++lines === maxLines - 1) {
				line = words.slice(i).join(' ');
				break;
			}
		} else {
			line = test;
		}
	}
	g.fillText(line, x, y + lines * lineHeight);
}

function drawCard(canvas, { title, index, ink, paper, accent, block }) {
	const g = canvas.getContext('2d');
	const w = canvas.width;
	const h = canvas.height;
	const pad = 34;
	g.clearRect(0, 0, w, h);
	g.fillStyle = ink;
	g.fillRect(0, 0, w, h);

	g.fillStyle = paper;
	g.textBaseline = 'alphabetic';
	g.font = `500 76px ${SANS}`;
	wrap(g, title, pad, 112, w - pad * 2, 70, 3);

	g.globalAlpha = 0.55;
	g.font = `500 22px ${SANS}`;
	g.fillText(String(index + 1).padStart(2, '0'), pad, 312);
	g.globalAlpha = 0.35;
	g.fillRect(pad, 328, w - pad * 2, 2);
	g.globalAlpha = 1;

	// White pill with an accent dot, like a "learn more" chip.
	g.fillStyle = paper;
	g.beginPath();
	g.roundRect(pad, 350, 186, 50, 8);
	g.fill();
	g.fillStyle = accent;
	g.beginPath();
	g.arc(pad + 26, 375, 9, 0, Math.PI * 2);
	g.fill();
	g.fillStyle = ink;
	g.font = `600 22px ${SANS}`;
	g.fillText('Explore ↗', pad + 48, 383);

	// Colour block with a big display number, in place of a photo.
	g.fillStyle = block;
	g.fillRect(pad, 426, w - pad * 2, h - 426 - pad);
	g.fillStyle = ink;
	g.font = `400 250px ${DISPLAY}`;
	g.fillText(String(index + 1).padStart(2, '0'), pad + 14, h - pad - 18);
}

export default function createRing({ THREE, renderer, colors, quality, options, lib, state, host, back }) {
	const low = quality === 'low';
	const css = (c) => `#${c.getHexString()}`;
	const palette = {
		ink: css(colors.ink),
		paper: css(colors.paper),
		accent: css(colors.c1),
		blocks: [colors.c1, colors.c2, colors.c3, colors.c4].map(css),
	};

	renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
	camera.position.set(0, 0, 9);

	const tilt = new THREE.Group();
	const spin = new THREE.Group();
	tilt.add(spin);
	scene.add(tilt);

	// A black brush scribble tucked under the ring's front-right card; it re-draws in
	// stop-motion, like the doodles elsewhere on the page.
	const scribbleCanvas = document.createElement('canvas');
	scribbleCanvas.width = 640;
	scribbleCanvas.height = 320;
	const scribbleTexture = new THREE.CanvasTexture(scribbleCanvas);
	scribbleTexture.colorSpace = THREE.SRGBColorSpace;
	const scribble = new THREE.Mesh(
		new THREE.PlaneGeometry(2.6, 1.3),
		new THREE.MeshBasicMaterial({ map: scribbleTexture, transparent: true, depthWrite: false })
	);
	scribble.position.set(1.4, -1.0, 1.0);
	scribble.rotation.set(-0.2, 0.25, 0);
	tilt.add(scribble);
	let scribbleStep = -1;
	const drawScribble = (step) => {
		const g = scribbleCanvas.getContext('2d');
		g.clearRect(0, 0, 640, 320);
		g.strokeStyle = palette.ink;
		g.lineCap = 'round';
		let seed = step * 9301 + 49297;
		const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
		for (let i = 0; i < 11; i++) {
			g.lineWidth = 4 + rnd() * 7;
			g.globalAlpha = 0.75 + rnd() * 0.25;
			const x0 = 40 + rnd() * 70 + i * 14;
			const y0 = 20 + rnd() * 24 + i * 7;
			g.beginPath();
			g.moveTo(x0, y0);
			g.quadraticCurveTo(x0 + 150 + rnd() * 40, y0 + 60 + rnd() * 30, x0 + 330 + rnd() * 60, y0 + 140 + rnd() * 30);
			g.stroke();
		}
		scribbleTexture.needsUpdate = true;
	};

	const labels = readLabels(host);
	const count = Math.min(10, Math.max(7, labels.length));
	const radius = 2.3;
	const height = 2.15;
	const step = (Math.PI * 2) / count;
	const arc = step * 0.7;
	// Inside of the ring: a deep shade of the hero colour, like a cast shadow.
	const backColor = colors.bg.clone().multiplyScalar(0.16);

	const cards = [];
	for (let i = 0; i < count; i++) {
		const canvas = document.createElement('canvas');
		canvas.width = 512;
		canvas.height = 768;
		const info = {
			title: labels[i % labels.length],
			index: i,
			ink: palette.ink,
			paper: palette.paper,
			accent: palette.accent,
			block: palette.blocks[(i + 1) % palette.blocks.length],
		};
		drawCard(canvas, info);
		const texture = new THREE.CanvasTexture(canvas);
		texture.colorSpace = THREE.SRGBColorSpace;
		texture.anisotropy = 4;
		const geometry = new THREE.CylinderGeometry(radius, radius, height, low ? 12 : 28, 1, true, i * step - arc / 2, arc);
		const face = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, side: THREE.FrontSide }));
		const rear = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: backColor, side: THREE.BackSide }));
		spin.add(face, rear);
		cards.push({ face, rear, geometry, texture, canvas, info, angle: i * step, front: false });
	}

	// Redraw once the bundled fonts are ready so the cards use them.
	if (document.fonts && document.fonts.load) {
		Promise.all([document.fonts.load(`500 76px ${SANS}`), document.fonts.load(`400 250px ${DISPLAY}`)])
			.then(() => {
				for (const card of cards) {
					drawCard(card.canvas, card.info);
					card.texture.needsUpdate = true;
				}
			})
			.catch(() => {});
	}

	const center = new THREE.Vector3();
	const point = new THREE.Vector3();
	const shadowPoint = new THREE.Vector3();
	const layout = { scale: 1, viewH: 1 };
	let spinAngle = 0;

	const setVisible = (front) => {
		scribble.visible = front;
		for (const card of cards) {
			card.face.visible = card.front === front;
			card.rear.visible = card.front === front;
		}
	};

	return {
		resize(width, heightPx) {
			camera.aspect = width / heightPx;
			camera.updateProjectionMatrix();
			const view = lib.viewSize(THREE, camera, camera.position.z);
			layout.viewH = view.height;
			const targetWidth = width >= 900 ? view.width * 0.47 : view.width * 0.92;
			layout.scale = Math.min(targetWidth / (radius * 2.1), (view.height * 0.66) / height);
			tilt.scale.setScalar(layout.scale);

			// Centre the ring on the lower part of the wordmark when there is one.
			let anchor = 0.5;
			const mark = host.querySelector('.wsp3d-fit, .is-style-wsp3d-display, .wsp3d-display');
			if (mark) {
				const mStyle = getComputedStyle(mark);
				const stretch = parseFloat(mStyle.getPropertyValue('--wsp3d-stretch')) || 1;
				const glyphH = (mark.offsetHeight - parseFloat(mStyle.paddingBottom || 0)) * stretch;
				anchor = (mark.offsetTop + glyphH * 0.66) / Math.max(1, host.clientHeight);
			}
			tilt.position.y = (0.5 - Math.min(0.68, Math.max(0.3, anchor))) * view.height;
			tilt.position.x = options.align === 'left' ? -view.width * 0.2 : options.align === 'right' ? view.width * 0.2 : 0;
		},

		render(time, dt) {
			const p = state.pointer;
			spinAngle += dt * 0.3 * options.speed;
			spin.rotation.y = spinAngle + state.scroll * Math.PI * 0.9;
			tilt.rotation.x = 0.2 + p.y * 0.08;
			tilt.rotation.z = -0.24 + p.x * 0.06;
			const frame = Math.floor(time / 0.9) % 3;
			if (frame !== scribbleStep) {
				scribbleStep = frame;
				drawScribble(frame);
			}
			scene.updateMatrixWorld();

			tilt.getWorldPosition(center);
			for (const card of cards) {
				point.set(Math.sin(card.angle) * radius, 0, Math.cos(card.angle) * radius).applyMatrix4(spin.matrixWorld);
				card.front = point.z > center.z;
			}

			// Back layer: soft contact shadow + the cards behind the ring centre.
			setVisible(false);
			renderer.render(scene, camera);
			if (back) {
				const { ctx, canvas } = back;
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				shadowPoint.set(0, -height * 0.62, 0).applyMatrix4(tilt.matrixWorld).project(camera);
				const sx = ((shadowPoint.x + 1) / 2) * canvas.width;
				const sy = ((1 - shadowPoint.y) / 2) * canvas.height;
				const rx = (radius * layout.scale * canvas.height) / layout.viewH;
				ctx.save();
				ctx.translate(sx, sy);
				ctx.scale(1, 0.22);
				const shade = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx * 1.05);
				shade.addColorStop(0, 'rgba(0,0,0,0.28)');
				shade.addColorStop(1, 'rgba(0,0,0,0)');
				ctx.fillStyle = shade;
				ctx.beginPath();
				ctx.arc(0, 0, rx * 1.05, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
				ctx.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);
			}

			// Front layer: the cards in front, drawn over the text.
			setVisible(true);
			renderer.render(scene, camera);
		},

		dispose() {
			scribble.geometry.dispose();
			scribble.material.dispose();
			scribbleTexture.dispose();
			for (const card of cards) {
				card.geometry.dispose();
				card.texture.dispose();
				card.face.material.dispose();
				card.rear.material.dispose();
			}
		},
	};
}
