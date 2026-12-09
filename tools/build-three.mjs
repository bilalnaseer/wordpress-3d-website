// Builds the Three.js subset the plugin ships.
// Scans the scene sources for `THREE.Name`, re-exports exactly those names from
// `three`, then tree-shakes and minifies them into one ES module.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsDir = join(root, 'plugin/wsp-3d-scenes/assets/js');
const outDir = join(root, 'plugin/wsp-3d-scenes/assets/vendor/three');

const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});

const names = new Set();
for (const file of walk(jsDir).filter((f) => f.endsWith('.js'))) {
	for (const match of readFileSync(file, 'utf8').matchAll(/\bTHREE\.([A-Za-z_$][\w$]*)/g)) {
		names.add(match[1]);
	}
}

const { version } = JSON.parse(readFileSync(join(root, 'node_modules/three/package.json'), 'utf8'));
mkdirSync(outDir, { recursive: true });

await build({
	stdin: {
		contents: `export { ${[...names].sort().join(', ')} } from 'three';\n`,
		resolveDir: root,
		loader: 'js',
	},
	bundle: true,
	minify: true,
	format: 'esm',
	target: 'es2022',
	outfile: join(outDir, 'three.module.min.js'),
	banner: { js: `/*! three.js ${version} (subset for WSP 3D Scenes) | MIT License | https://threejs.org */` },
	logLevel: 'warning',
});

copyFileSync(join(root, 'node_modules/three/LICENSE'), join(outDir, 'LICENSE'));

// Lenis smooth scrolling (MIT), minified as one ES module.
const lenisDir = join(root, 'plugin/wsp-3d-scenes/assets/vendor/lenis');
const lenisPkg = JSON.parse(readFileSync(join(root, 'node_modules/lenis/package.json'), 'utf8'));
mkdirSync(lenisDir, { recursive: true });
await build({
	entryPoints: [join(root, 'node_modules/lenis/dist/lenis.mjs')],
	bundle: true,
	minify: true,
	format: 'esm',
	target: 'es2022',
	outfile: join(lenisDir, 'lenis.min.js'),
	banner: { js: `/*! lenis ${lenisPkg.version} | MIT License | https://github.com/darkroomengineering/lenis */` },
	logLevel: 'warning',
});
copyFileSync(join(root, 'node_modules/lenis/LICENSE'), join(lenisDir, 'LICENSE'));
console.log(`lenis ${lenisPkg.version}: ${(statSync(join(lenisDir, 'lenis.min.js')).size / 1024).toFixed(0)} KB`);

const size = statSync(join(outDir, 'three.module.min.js')).size;
console.log(`three ${version}: ${names.size} exports → ${(size / 1024).toFixed(0)} KB`);
