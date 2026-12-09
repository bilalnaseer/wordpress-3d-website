/*!
 * Shared helpers for WSP 3D Scenes.
 */

/**
 * 3D simplex noise.
 * Ian McEwan, Stefan Gustavson (Ashima Arts) — https://github.com/ashima/webgl-noise (MIT).
 */
export const NOISE_GLSL = /* glsl */ `
vec3 wsp_mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 wsp_mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 wsp_permute(vec4 x) { return wsp_mod289(((x * 34.0) + 10.0) * x); }
vec4 wsp_taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float wsp_snoise(vec3 v) {
	const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
	const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
	vec3 i = floor(v + dot(v, C.yyy));
	vec3 x0 = v - i + dot(i, C.xxx);
	vec3 g = step(x0.yzx, x0.xyz);
	vec3 l = 1.0 - g;
	vec3 i1 = min(g.xyz, l.zxy);
	vec3 i2 = max(g.xyz, l.zxy);
	vec3 x1 = x0 - i1 + C.xxx;
	vec3 x2 = x0 - i2 + C.yyy;
	vec3 x3 = x0 - D.yyy;
	i = wsp_mod289(i);
	vec4 p = wsp_permute(wsp_permute(wsp_permute(
		i.z + vec4(0.0, i1.z, i2.z, 1.0))
		+ i.y + vec4(0.0, i1.y, i2.y, 1.0))
		+ i.x + vec4(0.0, i1.x, i2.x, 1.0));
	float n_ = 0.142857142857;
	vec3 ns = n_ * D.wyz - D.xzx;
	vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
	vec4 x_ = floor(j * ns.z);
	vec4 y_ = floor(j - 7.0 * x_);
	vec4 x = x_ * ns.x + ns.yyyy;
	vec4 y = y_ * ns.x + ns.yyyy;
	vec4 h = 1.0 - abs(x) - abs(y);
	vec4 b0 = vec4(x.xy, y.xy);
	vec4 b1 = vec4(x.zw, y.zw);
	vec4 s0 = floor(b0) * 2.0 + 1.0;
	vec4 s1 = floor(b1) * 2.0 + 1.0;
	vec4 sh = -step(h, vec4(0.0));
	vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
	vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
	vec3 p0 = vec3(a0.xy, h.x);
	vec3 p1 = vec3(a0.zw, h.y);
	vec3 p2 = vec3(a1.xy, h.z);
	vec3 p3 = vec3(a1.zw, h.w);
	vec4 norm = wsp_taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
	p0 *= norm.x;
	p1 *= norm.y;
	p2 *= norm.z;
	p3 *= norm.w;
	vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
	m = m * m;
	return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

/** CSS rgba() string from a THREE.Color (stored linear, painted as sRGB). */
function rgba(color, alpha) {
	const hex = color.getHexString();
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function glow(g, x, y, radius, color, alpha) {
	const grad = g.createRadialGradient(x, y, 0, x, y, radius);
	grad.addColorStop(0, rgba(color, alpha));
	grad.addColorStop(1, rgba(color, 0));
	g.fillStyle = grad;
	g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/**
 * Brand-tinted studio environment for reflections, built on a 2D canvas and
 * pre-filtered with PMREM. Returns { texture, dispose }.
 */
export function makeEnvironment(THREE, renderer, colors, { highlights = 1 } = {}) {
	const w = 1024;
	const h = 512;
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const g = canvas.getContext('2d');

	const sky = g.createLinearGradient(0, 0, 0, h);
	const lift = colors.bg.clone().lerp(colors.c1, 0.18);
	sky.addColorStop(0, rgba(colors.bg, 1));
	sky.addColorStop(0.45, rgba(lift, 1));
	sky.addColorStop(0.55, rgba(lift, 1));
	sky.addColorStop(1, rgba(colors.bg, 1));
	g.fillStyle = sky;
	g.fillRect(0, 0, w, h);

	// Coloured bounce light from all around the object.
	glow(g, w * 0.12, h * 0.5, h * 0.55, colors.c1, 0.95);
	glow(g, w * 0.38, h * 0.62, h * 0.45, colors.c3, 0.85);
	glow(g, w * 0.62, h * 0.42, h * 0.5, colors.c2, 0.9);
	glow(g, w * 0.88, h * 0.55, h * 0.55, colors.c1, 0.8);

	// Soft white "softboxes" give glossy surfaces crisp highlights.
	const white = new THREE.Color(1, 1, 1);
	glow(g, w * 0.3, h * 0.22, h * 0.16, white, 0.9 * highlights);
	glow(g, w * 0.72, h * 0.18, h * 0.12, white, 0.75 * highlights);
	glow(g, w * 0.52, h * 0.85, h * 0.1, white, 0.35 * highlights);

	const source = new THREE.CanvasTexture(canvas);
	source.mapping = THREE.EquirectangularReflectionMapping;
	source.colorSpace = THREE.SRGBColorSpace;

	const pmrem = new THREE.PMREMGenerator(renderer);
	const target = pmrem.fromEquirectangular(source);
	source.dispose();
	pmrem.dispose();

	return { texture: target.texture, dispose: () => target.dispose() };
}

/** Visible width/height of the plane at distance `depth` in front of a perspective camera. */
export function viewSize(THREE, camera, depth) {
	const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth;
	return { width: height * camera.aspect, height };
}

export const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));
