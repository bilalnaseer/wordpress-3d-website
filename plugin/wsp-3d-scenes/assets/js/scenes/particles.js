/*!
 * WSP 3D Scenes — Particle wave field.
 * A glowing field of points rolling like an ocean, rippling under the cursor,
 * with slow-drifting motes above it.
 */

export default function createParticles({ THREE, renderer, colors, quality, options, lib, state }) {
	const low = quality === 'low';
	renderer.toneMapping = THREE.NoToneMapping;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);

	const cols = Math.round((low ? 150 : 280) * options.density);
	const rows = Math.round((low ? 90 : 160) * options.density);
	const width = 34;
	const depth = 30;
	const count = cols * rows;
	const positions = new Float32Array(count * 3);
	const seeds = new Float32Array(count);
	for (let i = 0, k = 0; i < cols; i++) {
		for (let j = 0; j < rows; j++, k++) {
			positions[k * 3] = (i / (cols - 1) - 0.5) * width + (Math.random() - 0.5) * 0.05;
			positions[k * 3 + 1] = 0;
			positions[k * 3 + 2] = 6 - (j / (rows - 1)) * depth;
			seeds[k] = Math.random();
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

	const uniforms = {
		uTime: { value: 0 },
		uC1: { value: colors.c1 },
		uC2: { value: colors.c2 },
		uC3: { value: colors.c3 },
		uInk: { value: colors.ink },
		uPaper: { value: colors.paper },
		uLight: { value: colors.isDark ? 0 : 1 },
		uMouse: { value: new THREE.Vector2(0, -100) },
		uRipple: { value: 0 },
		uSize: { value: (low ? 3.2 : 3.6) * (colors.isDark ? 1 : 1.7) },
		uPixelRatio: { value: renderer.getPixelRatio() },
		uHalfWidth: { value: width / 2 },
		uGlow: { value: colors.isDark ? 1 : 0.8 },
	};
	const blending = colors.isDark ? THREE.AdditiveBlending : THREE.NormalBlending;

	const fragmentShader = /* glsl */ `
uniform float uGlow;
varying vec3 vColor;
varying float vAlpha;
void main() {
	float r = length(gl_PointCoord - 0.5);
	if (r > 0.5) discard;
	float a = pow(smoothstep(0.5, 0.0, r), 1.5);
	gl_FragColor = vec4(vColor * uGlow, a * vAlpha);
	#include <colorspace_fragment>
}`;

	const field = new THREE.Points(
		geometry,
		new THREE.ShaderMaterial({
			uniforms,
			transparent: true,
			depthWrite: false,
			blending,
			fragmentShader,
			vertexShader: /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uLight;
uniform vec2 uMouse;
uniform float uRipple;
uniform float uSize;
uniform float uPixelRatio;
uniform float uHalfWidth;
varying vec3 vColor;
varying float vAlpha;
${lib.NOISE_GLSL}
void main() {
	vec3 p = position;
	float t = uTime;
	float wave = sin(p.x * 0.24 + t * 0.7) * 0.5 + sin(p.z * 0.31 - t * 0.55) * 0.4;
	wave += wsp_snoise(vec3(p.x * 0.11, p.z * 0.11, t * 0.16)) * 1.05;
	float d = distance(p.xz, uMouse);
	wave += uRipple * exp(-d * d * 0.06) * sin(d * 1.4 - t * 4.2) * 1.1;
	p.y = wave;
	vec4 mv = modelViewMatrix * vec4(p, 1.0);
	gl_Position = projectionMatrix * mv;
	float dist = -mv.z;
	gl_PointSize = uSize * uPixelRatio * (0.5 + aSeed * 0.9) * (11.0 / dist);
	float h = clamp(wave * 0.42 + 0.5, 0.0, 1.0);
	float side = clamp(position.x / uHalfWidth * 0.5 + 0.5, 0.0, 1.0);
	vec3 col = mix(uC2, uC1, smoothstep(0.1, 0.9, side));
	col = mix(col, uC3, smoothstep(0.62, 1.0, h));
	if (uLight > 0.5) col = mix(uInk, uPaper, smoothstep(0.25, 0.75, h * 0.7 + side * 0.3));
	vColor = uLight > 0.5 ? col : col * (0.75 + h * 1.25);
	float twinkle = 0.75 + 0.25 * sin(t * 1.7 + aSeed * 40.0);
	vAlpha = smoothstep(40.0, 12.0, dist) * smoothstep(0.8, 3.0, dist) * (0.55 + 0.45 * h) * twinkle * (uLight > 0.5 ? 1.8 : 1.0);
}`,
		})
	);
	scene.add(field);

	// Motes drifting above the field for depth.
	const moteCount = low ? 220 : 520;
	const motePositions = new Float32Array(moteCount * 3);
	const moteSeeds = new Float32Array(moteCount);
	for (let i = 0; i < moteCount; i++) {
		motePositions[i * 3] = (Math.random() - 0.5) * 30;
		motePositions[i * 3 + 1] = Math.random() * 8;
		motePositions[i * 3 + 2] = 6 - Math.random() * 28;
		moteSeeds[i] = Math.random();
	}
	const moteGeometry = new THREE.BufferGeometry();
	moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
	moteGeometry.setAttribute('aSeed', new THREE.BufferAttribute(moteSeeds, 1));
	const motes = new THREE.Points(
		moteGeometry,
		new THREE.ShaderMaterial({
			uniforms,
			transparent: true,
			depthWrite: false,
			blending,
			fragmentShader,
			vertexShader: /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uPaper;
uniform float uLight;
uniform float uSize;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;
void main() {
	vec3 p = position;
	p.y = mod(p.y + uTime * (0.12 + aSeed * 0.25), 8.0) + 0.6;
	p.x += sin(uTime * 0.3 + aSeed * 6.2831) * 0.4;
	vec4 mv = modelViewMatrix * vec4(p, 1.0);
	gl_Position = projectionMatrix * mv;
	float dist = -mv.z;
	gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed) * (9.0 / dist);
	vColor = uLight > 0.5 ? uPaper : mix(uC2, uC3, aSeed);
	vAlpha = smoothstep(30.0, 8.0, dist) * smoothstep(0.0, 1.5, p.y) * smoothstep(8.6, 6.0, p.y) * 0.55;
}`,
		})
	);
	scene.add(motes);

	const ndc = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const hit = new THREE.Vector3();

	return {
		resize(widthPx, heightPx) {
			camera.aspect = widthPx / heightPx;
			camera.fov = widthPx < 700 ? 64 : 52;
			camera.updateProjectionMatrix();
			uniforms.uPixelRatio.value = renderer.getPixelRatio();
		},

		render(time, dt) {
			const p = state.pointer;
			uniforms.uTime.value = time;

			camera.position.x = lib.damp(camera.position.x, p.x * 0.9, 2, dt);
			camera.position.y = 4.6 + p.y * 0.35 - state.scroll * 1.6;
			camera.position.z = 8 - state.scroll * 2.5;
			camera.lookAt(0, -1.6, -8);
			camera.updateMatrixWorld();

			// Ripple where the pointer ray meets the field (plane y = 0).
			if (state.active) {
				ndc.set(p.x, p.y, 0.5).unproject(camera);
				dir.copy(ndc).sub(camera.position).normalize();
				if (dir.y < -0.01) {
					hit.copy(camera.position).addScaledVector(dir, -camera.position.y / dir.y);
					uniforms.uMouse.value.set(hit.x, hit.z);
				}
			}
			uniforms.uRipple.value = lib.damp(uniforms.uRipple.value, state.active ? 0.6 + state.energy * 0.9 : 0, 2.5, dt);

			renderer.render(scene, camera);
		},

		dispose() {
			geometry.dispose();
			moteGeometry.dispose();
			field.material.dispose();
			motes.material.dispose();
		},
	};
}
