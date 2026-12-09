/*!
 * WSP 3D Scenes — Liquid glass blob.
 * An iridescent, morphing orb that leans toward the cursor, with small orbiting satellites.
 */

export default function createBlob({ THREE, renderer, colors, quality, options, lib, state }) {
	const low = quality === 'low';
	const white = new THREE.Color(1, 1, 1);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
	camera.position.set(0, 0, 8);

	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.15;
	const env = lib.makeEnvironment(THREE, renderer, colors, { highlights: 1.6 });
	scene.environment = env.texture;

	// Key and rim lights add crisp highlights on top of the environment reflections.
	const key = new THREE.DirectionalLight(0xffffff, 2.2);
	key.position.set(-3, 4, 5);
	const rim = new THREE.DirectionalLight(colors.c2, 2);
	rim.position.set(4, -1, -3);
	scene.add(key, rim);

	const uniforms = {
		uTime: { value: 0 },
		uAmp: { value: 0.24 },
		uFreq: { value: 0.95 },
		uPointer: { value: new THREE.Vector3(0, 0, 1) },
		uPull: { value: 0 },
	};

	const material = new THREE.MeshPhysicalMaterial({
		color: colors.c1.clone().lerp(white, 0.4),
		metalness: 0.55,
		roughness: 0.08,
		clearcoat: 1,
		clearcoatRoughness: 0.04,
		iridescence: 1,
		iridescenceIOR: 1.6,
		iridescenceThicknessMinimum: 160,
		iridescenceThicknessMaximum: 780,
		envMapIntensity: 2,
	});

	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, uniforms);
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <common>',
				`#include <common>
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform vec3 uPointer;
uniform float uPull;
${lib.NOISE_GLSL}
float wspDisplace(vec3 p) {
	vec3 dir = normalize(p);
	vec3 q = dir * uFreq;
	float n = wsp_snoise(q + vec3(0.0, uTime * 0.22, uTime * 0.13));
	n += 0.28 * wsp_snoise(q * 1.9 - vec3(uTime * 0.15, 0.0, uTime * 0.09));
	float k = max(dot(dir, uPointer), 0.0);
	return n * uAmp + pow(k, 5.0) * uPull;
}
vec3 wspDisplaced(vec3 p) { return p + normalize(p) * wspDisplace(p); }
`
			)
			.replace(
				'#include <beginnormal_vertex>',
				`vec3 wspT = normalize(cross(normal, abs(normal.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
vec3 wspB = normalize(cross(normal, wspT));
vec3 wspP = wspDisplaced(position);
vec3 wspPT = wspDisplaced(position + wspT * 0.015);
vec3 wspPB = wspDisplaced(position + wspB * 0.015);
vec3 objectNormal = normalize(cross(wspPT - wspP, wspPB - wspP));
#ifdef USE_TANGENT
	vec3 objectTangent = vec3(tangent.xyz);
#endif
`
			)
			.replace('#include <begin_vertex>', 'vec3 transformed = wspP;');
	};

	const radius = 1.25;
	const geometry = new THREE.IcosahedronGeometry(radius, low ? 20 : 48);
	const blob = new THREE.Mesh(geometry, material);

	const group = new THREE.Group();
	group.add(blob);
	scene.add(group);

	const satellites = [
		{ size: 0.2, dist: 2.15, speed: 0.32, tilt: 0.45, phase: 0.0, tint: colors.c2 },
		{ size: 0.12, dist: 2.55, speed: -0.24, tilt: -0.75, phase: 2.1, tint: colors.c3 },
		{ size: 0.08, dist: 1.85, speed: 0.48, tilt: 1.15, phase: 4.2, tint: colors.c2 },
	].map((cfg) => {
		const mesh = new THREE.Mesh(
			new THREE.IcosahedronGeometry(cfg.size, 6),
			new THREE.MeshPhysicalMaterial({
				color: cfg.tint.clone().lerp(white, 0.35),
				metalness: 0.4,
				roughness: 0.12,
				clearcoat: 1,
				iridescence: 1,
				iridescenceIOR: 1.3,
				envMapIntensity: 1.7,
			})
		);
		group.add(mesh);
		return { ...cfg, mesh };
	});

	const layout = { x: 0, y: 0, scale: 1, view: 1 };
	const pointerDir = new THREE.Vector3();
	const inverse = new THREE.Quaternion();

	return {
		resize(width, height) {
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
			const view = lib.viewSize(THREE, camera, camera.position.z);
			const diameter = radius * 2 * 1.4;
			layout.view = view.height;
			if (width >= 900 && options.align !== 'center') {
				layout.scale = Math.min(view.height * 0.74, view.width * 0.38) / diameter;
				layout.x = (options.align === 'left' ? -1 : 1) * view.width * 0.27;
				layout.y = 0;
			} else if (width >= 900) {
				layout.scale = (view.height * 0.7) / diameter;
				layout.x = 0;
				layout.y = 0;
			} else {
				layout.scale = Math.min(view.height * 0.5, view.width * 0.85) / diameter;
				layout.x = 0;
				layout.y = view.height * 0.2;
			}
		},

		render(time, dt) {
			const p = state.pointer;
			uniforms.uTime.value = time;

			blob.rotation.y += dt * 0.14 * options.speed;
			blob.rotation.x = Math.sin(time * 0.25) * 0.25;

			// Bulge toward the cursor, expressed in the blob's local space.
			pointerDir.set(p.x * 1.2, p.y * 1.2, 1.4).normalize();
			inverse.copy(blob.quaternion).invert();
			uniforms.uPointer.value.copy(pointerDir).applyQuaternion(inverse);
			uniforms.uPull.value = lib.damp(uniforms.uPull.value, state.active ? 0.3 : 0, 3, dt);
			uniforms.uAmp.value = lib.damp(uniforms.uAmp.value, 0.24 + state.energy * 0.22, 4, dt);

			group.position.x = layout.x + p.x * 0.3;
			group.position.y = layout.y + p.y * 0.2 + state.scroll * layout.view * 0.3;
			group.scale.setScalar(layout.scale * (1 - state.scroll * 0.12));

			for (const s of satellites) {
				const a = time * s.speed + s.phase;
				s.mesh.position.set(
					Math.cos(a) * s.dist,
					Math.sin(a) * s.dist * Math.sin(s.tilt),
					Math.sin(a) * s.dist * Math.cos(s.tilt)
				);
				s.mesh.rotation.y += dt * 0.6;
			}

			renderer.render(scene, camera);
		},

		dispose() {
			geometry.dispose();
			material.dispose();
			satellites.forEach((s) => {
				s.mesh.geometry.dispose();
				s.mesh.material.dispose();
			});
			env.dispose();
		},
	};
}
