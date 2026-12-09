# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor and others) working in this repository. People should start with [README.md](README.md).

## What this is

- **The skill** (`skills/wordpress-3d-homepage/`) tells Claude how to build an animated, editorial-style 3D homepage on a WordPress block theme through the free WSP MCP plugin (3.0.3 or later). Using it must stay cheap in tokens: Claude sends block markup and a few settings, never plugin code. Keep `SKILL.md` and the references short, because they are read on every use.
- **The plugin** (`plugin/wsp-3d-scenes/`, WSP 3D Scenes, GPL-2.0-or-later) holds the 3D scenes, the block-style kit, the scroll motion engine and the bundled fonts. The skill installs it from the latest GitHub release, and it then updates itself from GitHub releases.
- **Distribution** is through GitHub only; there is no WordPress.org listing. The repository root is also a Claude Code plugin marketplace (`.claude-plugin/`).

## Layout

| Path | What it holds |
|---|---|
| `skills/wordpress-3d-homepage/SKILL.md` | Build flow, questions to ask, token rules |
| `skills/wordpress-3d-homepage/references/` | `sections.md`: block markup for each section type. `site-setup.md`: palette presets, global styles, page template, header, footer, site context. `troubleshooting.md` |
| `plugin/wsp-3d-scenes/wsp-3d-scenes.php` | Plugin header and constants (`WSP3D_VERSION`, `WSP3D_THREE_VERSION`, paths) |
| `plugin/wsp-3d-scenes/includes/assets.php` | Block styles, stylesheet, script modules (`@wsp-3d-scenes/three`, `/lenis`, `/front`), font preloads, on-demand runtime loading |
| `plugin/wsp-3d-scenes/includes/front-page.php` | Sets the front page when a published page has the custom field `wsp3d_front_page` = `1` (no MCP tool can set it) |
| `plugin/wsp-3d-scenes/includes/updater.php` | GitHub-releases updater (`Update URI` header and the `update_plugins_github.com` filter) |
| `plugin/wsp-3d-scenes/assets/js/wsp3d.js` | Runtime: 3D scenes, fitted text, docked button, counters, marquee, tilt; loads `motion.js` |
| `plugin/wsp-3d-scenes/assets/js/motion.js` | Scroll motion engine (see below) |
| `plugin/wsp-3d-scenes/assets/js/scenes/` | `ring.js` (default), `blob.js`, `particles.js`, `shapes.js`, plus `shared.js` |
| `plugin/wsp-3d-scenes/assets/css/wsp3d.css` | The whole design layer, including the motion rules |
| `plugin/wsp-3d-scenes/assets/vendor/` | Three.js r187 subset and Lenis 1.3.30: generated, but committed |
| `tools/` | `build-three.mjs` builds the vendor files; `package.sh` makes the release zips |
| `.github/workflows/release.yml` | Builds and publishes a release when a `v*` tag is pushed |

## Commands

```bash
npm ci                    # once
npm run build             # Three.js subset + Lenis bundle into plugin/wsp-3d-scenes/assets/vendor/
npm run package           # build, then dist/wsp-3d-scenes.zip and dist/wordpress-3d-homepage-skill.zip
find plugin -name '*.php' -print0 | xargs -0 -n1 php -l
node --check plugin/wsp-3d-scenes/assets/js/motion.js   # and the other modules
claude plugin validate .
```

- The Three.js build keeps only the `THREE.*` names found under `assets/js/`. If a scene starts using another Three.js class, run `npm run build`, or that class will be missing at runtime.
- Indent PHP, JS and CSS with tabs.

## Releasing

1. Set the same version in four places: the plugin header `Version:`, `WSP3D_VERSION`, `metadata.version` in `SKILL.md`, and `.claude-plugin/plugin.json`. The release workflow refuses a mismatch.
2. Add the release to `CHANGELOG.md`.
3. Push a `vX.Y.Z` tag. The workflow lints the PHP, builds, and attaches two zips: `wsp-3d-scenes.zip` (the updater looks for exactly this name) and the skill zip.

## Design rules (editorial style)

- **Look:** inspired by follow.art: flat full-width colour blocks, giant condensed uppercase display type, a tight sans body, sharp black cards, 1px hairlines and hand-drawn doodles.
- **Fonts:** Anton is served as "WSP Display" and Inter Tight as "WSP Sans". Both are bundled (SIL OFL 1.1); never load Google Fonts.
- **Palette slugs:** `wsp-ink`, `wsp-paper` and `wsp-a` to `wsp-d`. **Never put digits in a slug:** WordPress rewrites `wsp-c1` as `wsp-c-1`, and the classes stop matching.
- **Default "Studio" preset:** `#f26b2e`, `#8b9285`, `#b97f8a`, `#8498ac`, with `#0b0b0b` and `#ffffff`, all contrast-checked. Other presets are in `references/site-setup.md`.
- **Neighbouring sections** never share a background colour; the scroll colour change depends on it.
- **Valid blocks:** block markup must pass the editor's validation. Class names in the block comment and in the HTML must match, and anchors go only in the HTML `id`. Check that every block in `wp.data.select('core/block-editor').getBlocks()` has `isValid` true.

## Motion engine contract (`motion.js`)

- **Where it runs:** only on pages that use the 3D template (`.wsp3d-main .wp-block-post-content`), and never for visitors who prefer reduced motion. Those visitors get a static page, and `initBar()` colours the header instead.
- **Stacking:** every `.alignfull` child of the post content becomes a sticky layer, with `z-index` set by its order. An incoming layer starts at `translateX(9vw × k) rotate(15deg × k)`, where k = (1 − progress)^2.2, and straightens as it lands. Layers shorter than 60% of the viewport, such as `wsp3d-tight` strips, scroll normally.
- **Colour change:** the header bar (`--wsp3d-bar-bg`, `--wsp3d-bar-fg`) and the body background blend from one section's colour to the next.
- **Reveals:**
  - display-heading words stretch (scaleY 0.6 → 1);
  - `.wsp3d-cards` children rise from offsets of 100, 180, 180 and 200 px;
  - `.wsp3d-turn` turns in 3D;
  - big text fades up;
  - the hero has an intro animation on load.
- **Smooth scrolling:** Lenis runs with `lerp: 0.085` and is exposed as `window.wsp3dLenis`. **Do not turn on the Lenis `anchors` option.** motion.js handles in-page links and keyboard focus itself, because a stuck section reports its stuck position.
- **Fixed elements:** every layer is a stacking context, so anything `position: fixed` must live outside the layers. On screens 782px and wider, the runtime moves `.wsp3d-dock` to just after its section.
- **Pausing:** 3D scenes pause while their section is covered, using `data-covered` and the `wsp3d:visibility` event.

## Working on a live site through WSP MCP

- **A PHP fatal also kills the MCP.** The MCP runs inside WordPress, so after a fatal error only manual file access (hosting file manager or FTP) can repair the site. To avoid one:
  - Upload PHP files one at a time, in dependency order, never in parallel.
  - Keep each PHP file self-contained: never add a constant in one file that another file in the same change needs.
  - After each PHP upload, check that the site loads before sending the next file.
- **Verify uploads:** `wsp_fm_write_file` returns a sha256. Compare it with `shasum -a 256` of the local file.
- **Cache busting:** bump `WSP3D_VERSION` after changing assets. Modules are cached by URL (`?ver=`).
- **Loading tools:** load MCP tools with ToolSearch `select:` and exact names. Keyword searches pull in huge unrelated schemas.
- **Known limits:**
  - Elementor HTML and Shortcode widgets are blocked.
  - Page content passes through `wp_kses_post`.
  - Meta keys that start with `_` are refused.
  - No tool sets the front page (use the `wsp3d_front_page` field) or a page's template (a block theme applies `page-{slug}` automatically).
- **Maintainer's test site:** https://websensepro.net/mcp
  - homepage: page 601 "3D Home", template `twentytwentyfive//page-home-3d`;
  - development copy of the plugin: `wp-content/plugins/wsp-3d-scenes`, version string `1.0.0-dev4`.

## Git and GitHub

- Never add `Co-Authored-By` trailers or any AI-attribution lines to commits, pull requests, releases or repository text. This is the owner's rule.
- `node_modules/` and `dist/` are not committed. The vendor builds under `plugin/wsp-3d-scenes/assets/vendor/` are.

## Status (2026-12-09)

**Done:** everything under [Unreleased] in [CHANGELOG.md](CHANGELOG.md).
- **On the test site:** section stacking, tilt-in, colour change, word stretch, card rise, count-up, marquee, FAQ, call to action and footer were all checked while scrolling.
- **Locally:** the docked-button, anchor-link and focus fixes were checked.

**Next, in order:**

1. Rewrite `SKILL.md` (description, flow, choices) and `README.md` for the editorial design, then replace the screenshots in `docs/`. Both files still describe the earlier dark glass design. The rewrite should cover:
   - the card ring as the default scene;
   - the Studio, Riso, Forest and Mono presets;
   - motion that switches on automatically with the 3D template.
2. On the test page, give the statement paragraph `wsp3d-statement` instead of `wsp3d-measure`, then record a scroll GIF for review.
3. Run the whole skill flow against WSP MCP 3.0.3, and update `references/troubleshooting.md`.
4. Update the test site's WSP Site Context (AGENTS.md, CHANGELOG), which still describes the old design.
5. Release v1.0.0 (see Releasing), then replace the test site's development copy with the release install.
6. Decide what to do with the original `skill.md` (vibeship's `3d-web-experience`, Apache 2.0). It is kept locally and is not committed.
