# Session handoff

Last updated: 2026-12-09, at the end of the first build session.

**When the owner says "continue", work through [Next steps](#next-steps) in order.** Everything you need is in this file, in [AGENTS.md](../AGENTS.md) and in the code, so don't ask the owner to repeat any of it. Ask only where a step says to. Tick each box here as you finish it, and keep this file current.

## The goal

The owner (WebSensePro, GitHub `bilalnaseer`) is the author of the WSP MCP WordPress plugin. They want a free Claude skill, hosted on GitHub, that builds a striking, animated 3D homepage on any WordPress site through WSP MCP, with free plugins only. Each run should cost as few tokens as possible.

## What the owner asked for, in order

1. Turn the original `skill.md` into a skill that creates "a really cool 3D website homepage on WordPress", that "will consume very low tokens", uses the WSP MCP tools, and is hosted on GitHub for free for others to use with free WordPress plugins.
2. They answered the planning questions; the answers are under [Decisions](#decisions).
3. "Doesn't look good, please copy this style https://follow.art/ … create agents.md and changelog.md once I approve the design. Make sure to not add co-author when creating github repo or pushing the PR."
4. "It's still not good enough … when scrolling down it does not have animation like this. Make it perfect please. Animations are really important. Also wsp-mcp plugin is 3.0.3 is now added which is stable version."
5. "Create agents.md and changelog.md for the current session and push it to github (without co-author)." This is done: the repository was created as a public repo.
6. "Update the screenshot … I will just say 'continue' on our next session. Prepare the repo in a way where it does not require any more information." This is done; it is this file.

## Decisions

These are settled; don't reopen them.

| Topic | Decision |
|---|---|
| Builder | Gutenberg core blocks. Not Elementor: WSP MCP blocks Elementor's HTML and Shortcode widgets. |
| Delivery | The "WSP 3D Scenes" helper plugin (`wsp-3d-scenes`), plus layouts that Claude writes for each brand |
| 3D engine | Three.js (bundled subset), not raw WebGL |
| Scenes | Card ring (the default since the redesign), liquid blob, particle wave, glass shapes |
| Extras | Site-wide header and footer, homepage and Yoast SEO, design notes saved to the WSP site context |
| Distribution | GitHub only; the plugin updates itself from GitHub releases |
| Design | Editorial style inspired by follow.art. The first design (dark glass, neon gradients) was rejected; don't bring it back. |
| Motion | follow.art-style scroll animations are a top priority |
| Requirements | WSP MCP 3.0.3 or later, WordPress 6.5 or later, a block theme (tested on Twenty Twenty-Five) |
| Test site | https://websensepro.net/mcp is a test site, and any change there is allowed |
| Git | Never add Co-Authored-By or AI attribution. The public repository is github.com/bilalnaseer/wordpress-3d-website. Ask before tagging a release. |

## Where things stand

### Repository

- **Branch:** everything is on `main`. There are no tags or releases yet.
- **Plugin:** complete for 1.0.0 except for the steps below. Checked on the live site while scrolling:
  - sections stack and tilt in;
  - colours change between sections;
  - headline words stretch;
  - cards rise;
  - numbers count up;
  - the marquee runs;
  - the FAQ, the call to action and the footer work.

  Checked in the local preview:
  - the docked button stays visible;
  - anchor links land on sections;
  - focus brings covered sections up.
- **Skill:**
  - `references/sections.md` and `references/site-setup.md` match the editorial design.
  - The body of `SKILL.md` (from step 0 on) and the text of `README.md` still describe the old design. The `docs/` screenshots and the marketplace icon are current.
- **Preview:** `tools/preview/` is a local preview of the front end; AGENTS.md says how to run it.
- **Original `skill.md`:** vibeship's `3d-web-experience` (Apache 2.0). It sits at the repository root on the owner's computer and is kept out of git by `/skill.md` in `.git/info/exclude`.

### Test site (websensepro.net/mcp)

- **Theme and plugins:** the active theme is Twenty Twenty-Five. Installed plugins:
  - WSP MCP 3.0.3;
  - WSP 3D Scenes (development copy);
  - Yoast SEO;
  - WooCommerce;
  - Elementor;
  - Plugin Check.
- **WSP 3D Scenes development copy:** in `wp-content/plugins/wsp-3d-scenes`, with `WSP3D_VERSION` set to `1.0.0-dev7` (JS files match the repository; `wsp3d.css` has the ring rules appended at the end). Its PHP and JS match the repository. The differences:
  - `assets/vendor/three/three.module.min.js` is jsDelivr's full Three.js r187 build, not the subset;
  - `assets/css/wsp3d.css` has the statement rule appended at the end;
  - its CSS fallback colours are the old ones (the site palette overrides them).
- **Homepage:** page 601 "3D Home" (slug `home-3d`).
  - It is the front page, and its Yoast fields are filled in.
  - It uses the template `twentytwentyfive//page-home-3d`.
  - The header template part is customised as the header bar (`is-style-wsp3d-bar`, which takes the colour of the section under it).
  - The footer template part is customised as the black footer with the site-title wordmark.
- **Global styles:** palette `wsp-ink #0b0b0b`, `wsp-paper #ffffff`, `wsp-a #f26b2e`, `wsp-b #8b9285`, `wsp-c #b97f8a`, `wsp-d #8498ac`, with the WSP Sans and WSP Display typography.
- **Scene preview pages (2026-12-11):** pages 617, 618 and 619 (`preview-blob`, `preview-particles`, `preview-shapes`, all published), each with a hero and eight more sections, and templates `page-preview-blob`, `-particles` and `-shapes`. Delete all six when no longer needed (step 5's demo page cleanup).
- **Ring hero polish (2026-12-11):** compared with follow.art, the ring hero now has a vertically stretched wordmark (`--wsp3d-stretch`, set in `initFit`), a bigger and more tilted ring with gaps between cards, white pill buttons and a stop-motion brush scribble. `docs/scene-ring.gif` still shows the old ring and needs re-recording before the README is committed.
- **Site identity:** the site title is "WordPress MCP Plugin" and the tagline is "Free 3D homepages, built by Claude".
- **WSP Site Context:** the AGENTS.md and CHANGELOG files there still describe the old blob and "Nebula" design.

## Next steps

- [x] **1. Rewrite `skills/wordpress-3d-homepage/SKILL.md` for the editorial design.**

  Keep the structure (token rules, steps 0 to 8, later edits), the tool list and the plugin install URL. Change the following:
  - **`description`** (at most 1024 characters): an animated, editorial 3D homepage, with a card-ring hero, bold colour-block sections and follow.art-style scroll animations, built from core blocks through WSP MCP. Keep the "Use when…" triggers.
  - **Step 0, question 2:** offer the scenes **ring** (cards orbit through the brand wordmark; default; the card titles come from the brand's services), **blob**, **particles** and **shapes**.
  - **Step 0, question 3:** offer the **Studio** (default), **Riso**, **Forest** and **Mono** palettes from site-setup.md, or up to four brand hex colours mapped to `wsp-a` to `wsp-d`. Check the contrast of white or black text on each.
  - **Step 5:** replace the "make every site distinct" list, which uses removed classes (`wsp3d-right`, `wsp3d-left`, `wsp3d-center`, `is-style-wsp3d-gridlines`, `is-style-wsp3d-aurora`). Vary instead:
    - the scene and the palette;
    - the section mix and order;
    - which colour each section uses (neighbours must differ);
    - the doodles;
    - the hero copy.

    Copy limits:
    - wordmark: 1 to 3 short words (it is fitted to one line);
    - lead: 20 words or fewer;
    - card titles: 4 words or fewer;
    - statement: one or two sentences.
  - **Motion note:** say that the scroll animations switch on by themselves on pages that use the 3D template, with no extra markup.
  - **Later edits:** swap scenes with `is-style-wsp3d-ring`, `-blob`, `-particles` or `-shapes`. The ring's card titles live in the hidden `wsp3d-ring-labels` paragraph.
  - **Length:** keep the file short, because it is read on every run.

- [x] **2. Check the other three scenes in the editorial design.** Done 2026-12-11 on the Studio palette. Blob needed no change. Particles and shapes now draw for light backgrounds (`particles.js`: ink and paper dots; `shapes.js`: backdrop glows are tints of the section colour). Not yet checked on the Riso, Forest and Mono palettes. Preview tip: scene modules are cached by `?ver=preview`, so refresh that exact URL after editing.
  - **Why:** blob, particles and shapes were built for the old dark design and haven't been seen on flat colour blocks.
  - **How:** in `tools/preview/index.html`, change the hero group's `is-style-wsp3d-ring` to each of the other scenes, and look at each one.
  - **Fix:** tune the colours, which come from `readColors`: `bg`, `c1` to `c4`, `ink` and `paper`. Stop when each suits the editorial look. If a scene can't be made to fit, take it out of the skill's choices.
  - **Screenshots:** add one per scene to `docs/` if they make the README better.

- [x] **3. Rewrite the `README.md` text.** Done 2026-12-11, awaiting the owner's review before commit. It now has four scene clips (`docs/scene-*.gif`, recorded from the live preview pages with Playwright and Chrome, then shrunk with ffmpeg) and a "Built on WSP MCP" section linking the wordpress.org plugin. The screenshots are already current.
  - **Find the stale parts** with `grep -n -i "glass\|aurora\|nebula\|pearl\|gradient\|eyebrow\|glow\|blob" README.md`.
  - **Cover:**
    - what the skill builds;
    - the scenes, with the ring first;
    - the scroll animations;
    - the requirements (WSP MCP 3.0.3 or later);
    - an example prompt;
    - why it uses few tokens;
    - how to use the 14 block styles by hand (their names are in `includes/assets.php`);
    - accessibility and performance;
    - development;
    - licences and credits (Three.js MIT, Lenis MIT, Anton and Inter Tight OFL).
  - **Install instructions:**
    - **Claude Code:** `/plugin marketplace add bilalnaseer/wordpress-3d-website`, then `/plugin install wordpress-3d-homepage@wordpress-3d-website`.
    - **claude.ai:** upload `wordpress-3d-homepage-skill.zip` from the latest release.

- [ ] **4. Finish the test page.**
  1. Read page 601 with `wsp_get_post`.
  2. In the statement section (rose background, "The free 3D toolkit for WordPress"), change the right-hand paragraph's classes from `is-style-wsp3d-big wsp3d-measure` to `is-style-wsp3d-big wsp3d-statement`, in both the block comment and the HTML.
  3. Save with `wsp_update_page`.
  4. Check block validity (see How-tos).

- [ ] **5. Run the whole skill flow on WSP MCP 3.0.3**, exactly as the new SKILL.md describes.
  - **Keep the homepage:** build a new draft page (for example slug `demo-3d`) and answer no to "make it the homepage".
  - **Fix drift:** correct any changed tool names or arguments in SKILL.md and `references/troubleshooting.md`.
  - **Clean up:** delete the demo page and its `page-demo-3d` template afterwards.

- [ ] **6. Get the design approved.**
  1. Record a scroll GIF of the homepage with the Chrome `gif_creator`. Hide the admin bar first, as in How-tos, and take a frame every 3 wheel ticks.
  2. Show the GIF and the screenshots to the owner, and ask them to approve the design.

- [ ] **7. Refresh the test site's WSP Site Context.** Use `wsp_update_site_context` on the agents and changelog files so they describe the editorial design, starting from the AGENTS.md block in site-setup.md.

- [ ] **8. Release v1.0.0.** **Ask the owner first:** a release reaches every site that runs the plugin.
  1. Set version 1.0.0 everywhere (see AGENTS.md, "Releasing").
  2. In CHANGELOG.md, rename the Unreleased entry to `## [1.0.0] - DATE`.
  3. Commit, tag `v1.0.0` and push the tag.
  4. Watch the workflow with `gh run watch`, and check that the release has both zips.

- [ ] **9. Put the release on the test site.**
  1. Install the release zip over the development copy with `wsp_install_plugin_from_url`. If overwriting isn't possible, deactivate the plugin, delete its folder, then install and activate.
  2. Check that the page still renders.
  3. Check that the updater reports no newer version.

- [ ] **10. Ask the owner** whether to delete the root `skill.md`. Recommend yes: it is superseded and isn't in git.

## How-tos

### Run the local preview

From the repository root, run `python3 -m http.server 8765`, then open `http://localhost:8765/tools/preview/`. For phone-sized views, open `/tools/preview/mobile.html`.

### Take README screenshots of the live site

1. **Open the homepage in Chrome,** sized to 1440 × 758.
2. **Hide the admin bar and scrollbar.** Run this in the page:
   ```js
   document.getElementById('wpadminbar')?.remove();
   const h = document.documentElement;
   h.style.setProperty('margin-top', '0', 'important');
   h.style.setProperty('--wp-admin--admin-bar--height', '0px');
   h.style.scrollbarWidth = 'none';
   window.dispatchEvent(new Event('resize'));
   ```
3. **Centre the ring:** hover at the far right edge of the page, then run `h.dispatchEvent(new PointerEvent('pointerleave'))`. The ring leans towards the pointer.
4. **Position the page** with `window.wsp3dLenis.scrollTo(y, { immediate: true })`.
   - Section `i` lands at `contentTop + (heights of the sections before it) − barHeight`.
   - For a frame mid-transition, use `top(i) − innerHeight + 0.38 × (innerHeight − barHeight)`.
   - For close-ups of a section, hide `.wsp3d-dock` with `visibility: hidden`.
5. **Capture and save:** screenshot at scale 1, crop about 10 px off the right edge (the pointer), and save as JPEG at quality 84 in `docs/`, for example:

   `sips --cropToHeightWidth 758 1430 --cropOffset 0 0 -s format jpeg -s formatOptions 84 in.jpg --out docs/x.jpg`

### Change a file on the test site

1. **Edit the repository copy first,** then upload it with `wsp_fm_write_file` (`overwrite: true`).
2. **Verify:** compare the returned sha256 with `shasum -a 256`.
3. **PHP files:** upload them one at a time, and check that the site loads after each one (see AGENTS.md).
4. **Version bump:** finish by raising the `-devN` suffix of `WSP3D_VERSION` in `wsp-3d-scenes.php`, so browsers fetch the new files.

### Check block validity

Open `wp-admin/post.php?post=601&action=edit` and run this in the console. It must return `true`:

```js
wp.data.select('core/block-editor').getBlocks().every(function ok(b) { return b.isValid && b.innerBlocks.every(ok); })
```

## follow.art reference notes

These were measured on follow.art and reproduced. Keep them if you tune the motion.

- **Smooth scrolling:** Lenis.
- **Stacked sections:** full-screen sticky sections stack. The incoming one arrives rotated about 15° and shifted about 9vw to the right, pivoting on its top-left corner, and straightens as it lands.
- **Colour:** the root background and the header colour blend between section colours.
- **Headings:** headline words grow from 60% to full height as they enter.
- **Cards:** in a group of four, the cards rise from offsets of 100, 180, 180 and 200 px.
- **Media:** some media turns in 3D.
- **Doodles:** they shake in stop-motion (`steps(1)`, about 0.9 s per cycle).
- **Type:** follow.art uses Hardbop for display and HeadingNow for the body. We use the free stand-ins Anton and Inter Tight.
- **Palette:** follow.art uses orange, sage, rose and blue blocks with black and white. Ours are adjusted for contrast.
