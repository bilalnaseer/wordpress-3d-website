/*!
 * WSP 3D Scenes — Floating glass shapes.
 * Refractive glass torus, capsule, sphere and gems drifting over a soft
 * brand-coloured backdrop, with pointer and scroll parallax.
 */

export default function createShapes({ THREE, renderer, colors, quality, options, lib, state }) {
	const low = quality === 'low';
	const white = new THREE.Color(1, 1, 1);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
	camera.position.set(0, 0, 11);

	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1;
	const env = lib.makeEnvironment(THREE, renderer, colors, { highlights: 1.2 });
	scene.environment = env.texture;

	// Opaque backdrop: gives the glass something colourful to refract.
	const backdropUniforms = {
		uTime: { value: 0 },
		uC1: { value: colors.isDark ? colors.c1 : colors.bg.clone().lerp(colors.paper, 0.3) },
		uC2: { value: colors.isDark ? colors.c2 : colors.bg.clone().lerp(colors.paper, 0.15) },
		uC3: { value: colors.isDark ? colors.c3 : colors.bg.clone().lerp(colors.ink, 0.22) },
		uBg: { value: colors.bg },
		uFocus: { value: new THREE.Vector2(0.68, 0.5) },
	};
	const backdrop = new THREE.Mesh(
		new THREE.PlaneGeometry(1, 1),
		new THREE.ShaderMaterial({
			uniforms: backdropUniforms,
			depthWrite: false,
			toneMapped: false,
			vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
			fragmentShader: /* glsl */ `
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uBg;
uniform vec2 uFocus;
varying vec2 vUv;
float glow(vec2 uv, vec2 c, float r) {
	vec2 d = (uv - c) * vec2(1.6, 1.0);
	return exp(-dot(d, d) / (r * r));
}
void main() {
	vec2 a = uFocus + vec2(0.06 * sin(uTime * 0.21), 0.08 * cos(uTime * 0.17));
	vec2 b = uFocus + vec2(-0.22 + 0.07 * cos(uTime * 0.13), -0.18 + 0.06 * sin(uTime * 0.19));
	vec2 c = uFocus + vec2(0.18 + 0.05 * sin(uTime * 0.11 + 1.0), -0.28 + 0.05 * cos(uTime * 0.23));
	vec3 col = uBg;
	col = mix(col, uC1, glow(vUv, a, 0.26) * 0.85);
	col = mix(col, uC2, glow(vUv, b, 0.2) * 0.7);
	col = mix(col, uC3, glow(vUv, c, 0.18) * 0.75);
	float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x) * smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
	gl_FragColor = vec4(mix(uBg, col, edge), 1.0);
	#include <colorspace_fragment>
}`,
		})
	);
	backdrop.position.z = -7;
	scene.add(backdrop);

	const glass = (tint, amount) =>
		new THREE.MeshPhysicalMaterial(
			low
				? {
						color: white.clone().lerp(tint, amount + 0.3),
						metalness: 0.15,
						roughness: 0.08,
						clearcoat: 1,
						clearcoatRoughness: 0.05,
						iridescence: 0.9,
						iridescenceIOR: 1.35,
						envMapIntensity: 1.7,
						transparent: true,
						opacity: 0.86,
					}
				: {
						color: white.clone().lerp(tint, amount),
						metalness: 0,
						roughness: 0.05,
						transmission: 1,
						thickness: 1.4,
						ior: 1.5,
						dispersion: 0.35,
						iridescence: 0.5,
						iridescenceIOR: 1.3,
						iridescenceThicknessMinimum: 140,
						iridescenceThicknessMaximum: 560,
						clearcoat: 1,
						clearcoatRoughness: 0.04,
						envMapIntensity: 1.2,
						attenuationColor: white.clone().lerp(tint, 0.6),
						attenuationDistance: 2.4,
					}
		);
	const clear = glass(colors.c2, 0);
	const tintA = glass(colors.c1, 0.25);
	const tintB = glass(colors.c3, 0.25);
	const materials = [clear, tintA, tintB];

	const seg = low ? 0.5 : 1;
	const defs = [
		{ geo: new THREE.TorusGeometry(1, 0.38, 48 * seg, 160 * seg), mat: clear, at: [0.52, 0.12, 0.5], center: [-0.62, 0.5], size: 1.15 },
		{ geo: new THREE.SphereGeometry(0.72, 64 * seg, 48 * seg), mat: tintA, at: [0.8, -0.44, -0.6], center: [0.72, -0.48], size: 1 },
		{ geo: new THREE.CapsuleGeometry(0.36, 1, 12, 32 * seg), mat: tintB, at: [0.32, -0.58, 0.9], center: [-0.55, -0.62], size: 1 },
		{ geo: new THREE.OctahedronGeometry(0.75, 0), mat: clear, at: [0.86, 0.62, -1.2], center: [0.78, 0.6], size: 1 },
		{ geo: new THREE.TorusGeometry(0.55, 0.11, 20, 96 * seg), mat: tintA, at: [0.3, 0.74, -0.8], center: [0.05, 0.86], size: 1 },
		{ geo: new THREE.IcosahedronGeometry(0.55, 0), mat: tintB, at: [0.08, 0.06, -2.4], center: [-0.9, -0.05], size: 1, highOnly: true },
		{ geo: new THREE.SphereGeometry(0.28, 32, 24), mat: clear, at: [0.6, -0.92, 1.6], center: [0.4, -0.92], size: 1, highOnly: true },
	];

	const group = new THREE.Group();
	scene.add(group);
	const items = defs
		.filter((def) => !(low && def.highOnly))
		.map((def, i) => {
			const mesh = new THREE.Mesh(def.geo, def.mat);
			mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
			group.add(mesh);
			return {
				def,
				mesh,
				base: new THREE.Vector3(),
				phase: i * 1.7,
				bob: 0.12 + (i % 3) * 0.06,
				spin: [0.12 + (i % 2) * 0.1, 0.18 - (i % 3) * 0.05, 0.05 * ((i % 2) * 2 - 1)],
			};
		});
	defs.filter((def) => low && def.highOnly).forEach((def) => def.geo.dispose());

	const key = new THREE.DirectionalLight(0xffffff, 1.6);
	key.position.set(4, 6, 6);
	const rim = new THREE.DirectionalLight(colors.c3, 1);
	rim.position.set(-6, -2, 3);
	scene.add(key, rim);

	return {
		resize(width, height) {
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
			const view = lib.viewSize(THREE, camera, camera.position.z);
			const mode = width < 900 || options.align === 'center' ? 'center' : options.align;
			const unit = Math.min(Math.max(Math.min(view.width, view.height * 1.6) / 11, 0.5), 1.2);
			for (const item of items) {
				const [nx, ny] = mode === 'center' ? item.def.center : [mode === 'left' ? -item.def.at[0] : item.def.at[0], item.def.at[1]];
				item.base.set(nx * view.width * 0.5, ny * view.height * 0.5, item.def.at[2]);
				item.mesh.scale.setScalar(item.def.size * unit);
			}
			const back = lib.viewSize(THREE, camera, camera.position.z - backdrop.position.z);
			backdrop.scale.set(back.width * 1.15, back.height * 1.15, 1);
			backdropUniforms.uFocus.value.set(mode === 'left' ? 0.32 : mode === 'right' ? 0.68 : 0.5, 0.5);
		},

		render(time, dt) {
			const p = state.pointer;
			backdropUniforms.uTime.value = time;
			group.rotation.y = lib.damp(group.rotation.y, p.x * 0.28, 2.5, dt);
			group.rotation.x = lib.damp(group.rotation.x, -p.y * 0.18, 2.5, dt);

			for (const item of items) {
				const { mesh, base, phase, bob, spin } = item;
				mesh.position.set(
					base.x,
					base.y + Math.sin(time * 0.6 + phase) * bob + state.scroll * (2.5 + base.z * 0.6),
					base.z
				);
				mesh.rotation.x += spin[0] * dt;
				mesh.rotation.y += spin[1] * dt;
				mesh.rotation.z += spin[2] * dt;
			}

			renderer.render(scene, camera);
		},

		dispose() {
			items.forEach((item) => item.def.geo.dispose());
			materials.forEach((m) => m.dispose());
			backdrop.geometry.dispose();
			backdrop.material.dispose();
			env.dispose();
		},
	};
}
