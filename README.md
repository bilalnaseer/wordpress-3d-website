# WordPress 3D Homepage: a free Claude skill

Describe your brand once, and Claude builds a fast, accessible, **animated 3D homepage** on your WordPress site. You get a live Three.js hero, bold colour-block sections with scroll animations, a restyled header and footer, Yoast SEO and the front-page setting. Everything is made of **core blocks** and free plugins.

It works through the free [**WSP MCP AI Agents Connector**](https://wordpress.org/plugins/wsp-mcp-ai-agents-connector/) plugin (WSP MCP for short), which lets Claude read and edit your WordPress site.

![Card ring hero built by the skill on a live WordPress site](docs/hero-ring.jpg)

| Sections stack as you scroll | Cards rise into place | Big finish |
|---|---|---|
| ![The next section slides in tilted over the 3D hero](docs/scroll-stack.jpg) | ![Display heading with a doodle and four black cards](docs/cards.jpg) | ![Call to action and footer](docs/finale.jpg) |

## Built on WSP MCP

This skill gives Claude the design and the steps. [**WSP MCP AI Agents Connector**](https://wordpress.org/plugins/wsp-mcp-ai-agents-connector/) gives Claude the access: it is a free plugin on WordPress.org that connects AI agents such as Claude to your site with tools for pages, templates, global styles, plugins, SEO and more. Install and connect it first, with an administrator account, and the skill does the rest. You need version 3.0.3 or later.

## What it does

The whole build takes one conversation and about 12 tool calls:

1. **Installs [WSP 3D Scenes](plugin/wsp-3d-scenes)**, this repository's free plugin, from the latest GitHub release.
2. **Applies a brand palette** to the whole site through global styles. There are four presets (Studio, Riso, Forest and Mono), or you can give it up to four colours of your own.
3. **Creates a full-width page template** and restyles the header and footer, on block themes.
4. **Writes the whole homepage in one call** as native blocks: a hero with a live 3D scene, then an intro, a big word, cards, a statement, stats, a name strip, testimonials, a FAQ and a call to action.
5. **Goes live:** sets the page as the front page, fills in Yoast SEO, and saves the design to the site's AGENTS.md so later edits stay cheap.

## The four hero scenes

Each scene takes its colours from your palette and reacts to the pointer. Pick one when you ask Claude, or change it later with a single edit. These clips were recorded from the live pages, scrolling through the first sections of each.

| Card ring (default) | Liquid blob |
|---|---|
| ![Black cards orbit through the brand wordmark](docs/scene-ring.gif) | ![A glossy orb that leans toward the cursor](docs/scene-blob.gif) |
| Cards titled from your services orbit through the giant wordmark. Suits agencies, studios and any brand with a clear list of services. | A shape-shifting glossy orb. Suits AI, SaaS and product brands. |

| Particle wave | Glass shapes |
|---|---|
| ![Thousands of dots roll like an ocean](docs/scene-particles.gif) | ![Refractive glass shapes drift over soft colour](docs/scene-shapes.gif) |
| Thousands of dots roll like an ocean and ripple under the cursor. Suits tech, data and startups. | Refractive glass torus, capsule and gems at different depths. Suits creative studios and portfolios. |

## Scroll animations

The motion switches on by itself on any page that uses the 3D template. There is no extra markup to add.

- **Stacking sections:** every full-width section sticks while the next one slides over it, tilted, and straightens as it lands.
- **Colour change:** the header bar and the page background blend from one section's colour to the next.
- **Headlines:** the words of a display heading stretch to full height as they enter.
- **Cards:** the four black cards rise into place at different speeds.
- **Details:** numbers count up, doodles wiggle in stop-motion, the name strip scrolls endlessly, and the docked button stays pinned to the corner.
- **Smooth scrolling:** [Lenis](https://lenis.darkroom.engineering) smooths the scroll wheel and touch scrolling.

## Why it uses few tokens

- **Code never passes through Claude.** WordPress downloads Three.js, the scenes and the CSS itself (`wsp_install_plugin_from_url`).
- **No exploring.** The skill names the exact tools to load and skips discovery calls. On the test site, a single `wsp_get_templates` call returned about 3K tokens.
- **Classes instead of styles.** The page markup carries only content and class names; the plugin's stylesheet does the design.
- **One question round and one build call.** Claude asks everything once, with defaults, then writes the page in a single request.
- **Memory between sessions.** The design is appended to WSP's Site Context (AGENTS.md), which connected agents receive automatically, so later edits skip discovery.

## Requirements

- WordPress 6.5 or later. A block theme (Twenty Twenty-Five recommended) is needed for the header, footer and page template; with a classic theme you still get the page.
- The free [**WSP MCP AI Agents Connector**](https://wordpress.org/plugins/wsp-mcp-ai-agents-connector/) plugin, version 3.0.3 or later, connected to Claude with an administrator account.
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

> Build a 3D homepage for my coffee roastery "Night Owl Roasters". Use the shapes scene and the Forest palette.

Claude asks a handful of questions once, offering defaults, then builds and publishes. It never invents testimonials, client logos or numbers: proof sections appear only when you supply the facts.

Later edits are cheap too. For example:

> Swap the hero to the particle wave.

> Recolour the site with #0ea5e9 and #f97316.

## The WSP 3D Scenes plugin

You can also use it by hand in the block editor, without Claude. Select a **Group** block and open **Styles** to pick *3D: Card ring*, *3D: Liquid blob*, *3D: Particle wave* or *3D: Glass shapes*. The plugin adds 14 block styles in all:

| Block | Styles |
|---|---|
| Group | the four 3D scenes, *Black card*, *Header bar* |
| Heading | *Display* (giant condensed uppercase type) |
| Paragraph | *Big text* |
| Button | *Black block*, *Underline* |
| Columns | *Split with divider* |
| Separator | *Hairline* |
| Details | *Hairline FAQ* |
| Quote | *Big quote* |

Add these classes under **Advanced › Additional CSS class**:

| Class | Effect |
|---|---|
| `wsp3d-fit` | Display heading fills the full width on one line |
| `wsp3d-doodle-star`, `wsp3d-doodle-sparkle` | Hand-drawn doodle after a display heading |
| `wsp3d-measure`, `wsp3d-statement` | Line length for big text, and statement size |
| `wsp3d-cards`, `wsp3d-doodle-x` | Grid of black cards that rise in, with a brush X behind |
| `wsp3d-count`, `wsp3d-stats` | Number that counts up, and a hairline row of stats |
| `wsp3d-marquee` | Endless scrolling strip of names |
| `wsp3d-dock` | Pins a button to the bottom-right corner while scrolling |
| `wsp3d-ring-labels` | On a paragraph in the ring hero: the card titles, separated by ` / ` |
| `wsp3d-section`, `wsp3d-tight` | Standard section padding, and a thin strip |

Colours come from the palette slugs `wsp-ink`, `wsp-paper` and `wsp-a` to `wsp-d`.

**Performance and accessibility:**
- Three.js is a tree-shaken bundle of about 135 KB gzipped. It loads only on pages that use a 3D style, and only when the scene scrolls into view.
- Phones get lighter geometry and a lower resolution.
- Scenes pause when they're off-screen, covered by the next section, or the tab is hidden.
- Visitors who prefer reduced motion get a static page, and devices without WebGL get a still colour block.
- Every scene has a pause button.
- Text stays real, selectable HTML.

**Privacy:** visitors' browsers make no third-party requests. Three.js, Lenis and both fonts (Anton and Inter Tight) are bundled. The only outside call is the plugin's update check to `api.github.com`, made by WordPress in the background and cached for 12 hours.

**Updates:** WordPress offers new versions under **Plugins** like any other plugin. The `Update URI` header points the update check at this repository's releases, not wordpress.org.

## Development

```text
npm install
npm run build      # rebuild the Three.js subset from the THREE.* names the scenes use
npm run package    # build both release zips into dist/
```

To preview the front end without WordPress, run `python3 -m http.server 8765` in the repository root and open `http://localhost:8765/tools/preview/`.

To release, bump the version in `plugin/wsp-3d-scenes/wsp-3d-scenes.php` (the header and `WSP3D_VERSION`), in `skills/wordpress-3d-homepage/SKILL.md` and in `.claude-plugin/plugin.json`, then push a tag such as `v1.0.1`. GitHub Actions checks the versions, lints the PHP, builds both zips and publishes the release. Sites update automatically, and the skill always installs `releases/latest`.

```text
skills/wordpress-3d-homepage/   the skill (SKILL.md + references/)
plugin/wsp-3d-scenes/           the WordPress plugin (PHP, CSS, scene modules, bundled Three.js)
tools/                          build and packaging scripts, and the local preview
.claude-plugin/                 Claude Code marketplace + plugin manifest
```

## Credits and licences

- Skill, docs and tools: [MIT](LICENSE).
- WSP 3D Scenes plugin: [GPL-2.0-or-later](plugin/wsp-3d-scenes/LICENSE).
- [Three.js](https://threejs.org): MIT, © three.js authors.
- [Lenis](https://github.com/darkroomengineering/lenis): MIT, © Darkroom Engineering.
- 3D simplex noise: MIT, © Ashima Arts and Stefan Gustavson ([webgl-noise](https://github.com/ashima/webgl-noise)).
- Fonts: Anton and Inter Tight, [SIL Open Font License 1.1](https://openfontlicense.org).

Made by [WebSensePro](https://github.com/bilalnaseer).
