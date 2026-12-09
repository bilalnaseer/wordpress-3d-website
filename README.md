# WordPress 3D Homepage: a free Claude skill

Describe your brand once, and Claude builds a fast, accessible **3D homepage** on your WordPress site through the free [WSP MCP](https://wordpress.org/plugins/wsp-mcp-ai-agents-connector/) connector. You get a live Three.js hero, bold editorial sections with scroll animations, a restyled header and footer, Yoast SEO and the front-page setting, all built from **core blocks** with free plugins.

![Card ring hero built by the skill on a live WordPress site](docs/hero-ring.jpg)

| Sections stack as you scroll | Cards rise into place | Big finish |
|---|---|---|
| ![The next section slides in tilted over the 3D hero](docs/scroll-stack.jpg) | ![Display heading with a doodle and four black cards](docs/cards.jpg) | ![Call to action and footer](docs/finale.jpg) |

## What it does

The whole build takes one conversation and about 12 tool calls:

1. **Installs [WSP 3D Scenes](plugin/wsp-3d-scenes)**, this repo's free plugin, from the latest GitHub release.
2. **Applies a brand palette** to the whole site through global styles. There are five presets, or you can give it your own colours.
3. **Creates a full-width page template** and restyles the header and footer as glass, on block themes.
4. **Writes the whole homepage in one call** as native blocks: a hero with a live 3D scene, features, stats, steps, testimonials, FAQ and a call to action.
5. **Goes live:** sets the page as the front page, fills in Yoast SEO, and saves the design to the site's AGENTS.md so later edits stay cheap.

You choose one of three 3D scenes, each tinted with your brand colours:

| Scene | Looks like | Suits |
|---|---|---|
| `blob` | Shape-shifting liquid-glass orb that leans toward the cursor | AI, SaaS, agencies |
| `particles` | Thousands of glowing points rolling like an ocean, rippling under the cursor | Tech, data, startups |
| `shapes` | Refractive glass torus, capsule and gems floating at different depths | Creative studios, portfolios |

## Why it uses few tokens

- **Code never passes through Claude.** WordPress downloads Three.js, the scenes and the CSS itself (`wsp_install_plugin_from_url`).
- **No exploring.** The skill names the exact tools to load and skips discovery calls. On the test site, a single `wsp_get_templates` call returned about 3K tokens.
- **Classes instead of styles.** The page markup carries only content and class names; the plugin's stylesheet does the design.
- **One question round and one build call.** Claude asks everything once, with defaults, then writes the page in a single request.
- **Memory between sessions.** The design is appended to WSP's Site Context (AGENTS.md), which connected agents receive automatically, so later edits skip discovery.

The instructions Claude reads come to about 6K tokens. A full build, including the page markup, came to an estimated 15–20K tokens in testing.

## Requirements

- WordPress 6.5 or later. A block theme (Twenty Twenty-Five recommended) is needed for the header, footer and page template; with a classic theme you still get the page.
- The free [**WSP MCP**](https://wordpress.org/plugins/wsp-mcp-ai-agents-connector/) plugin, version 3.0.3 or later, connected to Claude with an administrator account.
- Optional: Yoast SEO.

## Install the skill

**Claude Code, through the plugin marketplace:**

```text
/plugin marketplace add bilalnaseer/wordpress-3d-website
/plugin install wordpress-3d-homepage@wordpress-3d-website
```

**Claude Code, manually:** copy `skills/wordpress-3d-homepage` into `~/.claude/skills/`.

**Claude.ai or Claude Desktop:** download `wordpress-3d-homepage-skill.zip` from the [latest release](https://github.com/bilalnaseer/wordpress-3d-website/releases/latest), then go to **Customize › Skills › Upload a skill**. Code execution must be turned on.

**Other agents, through the [skills CLI](https://github.com/vercel-labs/skills):**

```text
npx skills add bilalnaseer/wordpress-3d-website
```

## Use it

> Build a 3D homepage for my coffee roastery "Night Owl Roasters". Use the shapes scene and the Ember palette.

Claude asks a handful of questions once, offering defaults, then builds and publishes. It never invents testimonials, client logos or numbers: proof sections appear only when you supply the facts.

Later edits are cheap too. For example:

> Swap the hero to the particle wave.

> Recolour the site with #0ea5e9 and #f97316.

## The WSP 3D Scenes plugin

You can also use it by hand in the block editor, without Claude. Select a **Group** block and open **Styles** to pick *3D: Liquid blob*, *3D: Particle wave*, *3D: Glass shapes*, *Glass card*, *Aurora section* or *Grid section*. Headings, paragraphs, buttons, quotes and details blocks gain styles of their own: gradient text, eyebrow label, glow and glass buttons, glass quote, glass FAQ.

| Extra class (Advanced › Additional CSS class) | Effect |
|---|---|
| `wsp3d-right` / `wsp3d-left` / `wsp3d-center` | Where the 3D object sits |
| `wsp3d-calm` / `wsp3d-energetic`, `wsp3d-sparse` / `wsp3d-dense` | Scene speed and particle density |
| `wsp3d-band` | Shorter 3D section for the middle of a page |
| `wsp3d-tilt` | 3D tilt and glare on hover |
| `wsp3d-stagger` / `wsp3d-reveal` | Reveal on scroll |
| `wsp3d-count` | Number counts up when it scrolls into view |
| `wsp3d-marquee` | Endless scrolling strip of names |

**Performance and accessibility:**
- Three.js is a tree-shaken 137 KB gzipped bundle. It loads only on pages that use a 3D style, and only when the scene scrolls into view.
- Phones get lighter geometry and a lower resolution.
- Scenes pause when they're off-screen or the tab is hidden.
- Visitors who prefer reduced motion, and devices without WebGL, get a still gradient instead.
- Every scene has a pause button.
- Text stays real, selectable HTML.

**Privacy:** visitors' browsers make no third-party requests; Three.js is bundled. The only outside call is the plugin's update check to `api.github.com`, made by WordPress in the background and cached for 12 hours.

**Updates:** WordPress offers new versions under **Plugins** like any other plugin. The `Update URI` header points the update check at this repository's releases, not wordpress.org.

## Development

```text
npm install
npm run build      # rebuild the Three.js subset from the THREE.* names the scenes use
npm run package    # build both release zips into dist/
```

To release, bump the version in `plugin/wsp-3d-scenes/wsp-3d-scenes.php` (the header and `WSP3D_VERSION`), in `skills/wordpress-3d-homepage/SKILL.md` and in `.claude-plugin/plugin.json`, then push a tag such as `v1.0.1`. GitHub Actions checks the versions, lints the PHP, builds both zips and publishes the release. Sites update automatically, and the skill always installs `releases/latest`.

```text
skills/wordpress-3d-homepage/   the skill (SKILL.md + references/)
plugin/wsp-3d-scenes/           the WordPress plugin (PHP, CSS, scene modules, bundled Three.js)
tools/                          build and packaging scripts
.claude-plugin/                 Claude Code marketplace + plugin manifest
```

## Credits and licences

- Skill, docs and tools: [MIT](LICENSE).
- WSP 3D Scenes plugin: [GPL-2.0-or-later](plugin/wsp-3d-scenes/LICENSE).
- [Three.js](https://threejs.org): MIT, © three.js authors.
- 3D simplex noise: MIT, © Ashima Arts and Stefan Gustavson ([webgl-noise](https://github.com/ashima/webgl-noise)).

Made by [WebSensePro](https://github.com/bilalnaseer).
