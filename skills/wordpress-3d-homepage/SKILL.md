---
name: wordpress-3d-homepage
description: Builds an animated, editorial 3D homepage on a WordPress site through the WSP MCP connector: a Three.js card-ring hero, bold colour-block sections, follow.art-style scroll animations (stacking tilted sections, colour changes, stretching headlines, rising cards), site header and footer, Yoast SEO and the front-page setting, using core blocks and free plugins in about a dozen tool calls. Use when someone wants a 3D, animated, modern, editorial or "wow" homepage or landing page on WordPress, or wants to edit or restyle a page built with WSP 3D Scenes.
license: MIT
compatibility: Needs the free WSP MCP WordPress plugin (3.0.3 or later) connected with an administrator account, and WordPress 6.5 or later. The header, footer and page-template steps need a block theme such as Twenty Twenty-Five.
metadata:
  author: WebSensePro
  version: "1.0.0"
  repository: https://github.com/bilalnaseer/wordpress-3d-website
---

# WordPress 3D Homepage

Builds a fast, accessible, editorial 3D homepage from **core blocks** plus the free **WSP 3D Scenes** plugin, which bundles Three.js and loads it only on pages that need it. Every action goes through the WSP MCP tools, whose names end in `wsp_…`.

## Token rules

1. If your client defers tools, load these in **one** batch by exact name (the prefix varies by client): `wsp_get_site_info`, `wsp_get_themes`, `wsp_install_plugin_from_url`, `wsp_activate_plugin`, `wsp_update_global_styles`, `wsp_create_template`, `wsp_update_template`, `wsp_create_page`, `wsp_update_page`, `wsp_update_post_meta`, `wsp_get_post_meta`, `wsp_yoast_update_seo`, `wsp_update_site_context`. Never keyword-search the tool list; it returns thousands of tokens of unrelated tools.
2. Skip discovery calls: `wsp_get_templates`, `wsp_get_global_styles`, `wsp_list_patterns`, `wsp_list_block_types`, `wsp_get_plugins`, `wsp_get_post_blocks` and every `wsp_elementor_*` or `wsp_uae_*` tool. The IDs you need are predictable (below).
3. Ask all questions in **one** message. Build the whole page in **one** `wsp_create_page` call. Don't read pages or templates back to check them; the tool results are enough.
4. Read `references/site-setup.md` and `references/sections.md` once, when you reach step 3. Open `references/troubleshooting.md` only after an error.
5. If the site context (AGENTS.md, which WSP sends on connect) already describes a WSP 3D homepage, this is an edit: use "Later edits" below instead of rebuilding.

## Step 0: Ask once

Ask in a single message, and offer the defaults so "use the defaults" is a valid answer:

1. Brand name, what it does in one line, and who it's for.
2. Hero scene: **ring** (cards orbit through the brand wordmark; default; card titles come from the brand's services), **blob**, **particles** or **shapes**.
3. Palette: **Studio** (default), **Riso**, **Forest** or **Mono** from site-setup.md, or up to 4 brand hex colours mapped to `wsp-a` to `wsp-d`. Check that white or black text has enough contrast on each.
4. Main button text and link (default "Get started", linking to the closing call-to-action section).
5. Real proof to show, if any: numbers, testimonials (quote plus name), client or partner names. **Never invent these.** Leave a section out rather than make one up.
6. One yes/no each (default yes): publish now, make it the homepage, restyle the whole site (colours, header, footer).

## Step 1: Check the site (2 calls in parallel)

- `wsp_get_site_info` gives **SITE_URL** (`url`, no trailing slash) and `wp_version`, which must be 6.5 or later.
- `wsp_get_themes` gives the active theme slug, **THEME**. Block themes include twentytwentyfive, twentytwentyfour and most full-site-editing themes. With a classic theme, steps 4a and 4b don't apply and the page sits inside the theme's own layout. Offer to switch to `twentytwentyfive` with `wsp_switch_theme`, but only after an explicit yes, because it changes the whole site.

## Step 2: Install WSP 3D Scenes (1 call)

`wsp_install_plugin_from_url` with `{"zip_url": "https://github.com/bilalnaseer/wordpress-3d-website/releases/latest/download/wsp-3d-scenes.zip", "activate": true}`

If it says the plugin already exists, call `wsp_activate_plugin` with `{"file": "wsp-3d-scenes/wsp-3d-scenes.php"}`. The plugin updates itself from GitHub after that.

## Step 3: Site colours (1 call; only if "restyle" is yes)

`wsp_update_global_styles` with the palette JSON from `references/site-setup.md`.

## Step 4: Templates (up to 3 calls in parallel; block themes only)

Choose **SLUG** in kebab-case, for example `home-3d`. `home` is often taken already.

- **4a.** `wsp_create_template` with slug `page-SLUG`, using the template markup in site-setup.md. WordPress applies it to that page automatically: no page title, full-width sections, header and footer. If the template already exists, use `wsp_update_template` with ID `THEME//page-SLUG` instead.
- **4b.** If "restyle" is yes: `wsp_update_template` on `THEME//header` and `THEME//footer`, type `template_part`, using the header and footer markup in site-setup.md. Menu links must be absolute, e.g. `SITE_URL/#features`.

## Step 5: Build the page (1 call)

Put the sections together from `references/sections.md`, write the copy, then call:
`wsp_create_page` with `{"title": "<Brand>", "slug": "SLUG", "status": "publish", "content": "<markup>"}` (use `"draft"` if publishing was declined).

- Make every site distinct. Vary the scene and palette, the section mix and order, which colour each section uses (neighbouring sections must differ), the doodles and the hero copy.
- Scroll animations switch on by themselves on pages that use the 3D template, with no extra markup.
- Copy should be specific and focused on benefits. Limits: wordmark 1 to 3 short words (it is fitted to one line), lead 20 words or fewer, card titles 4 words or fewer, statement one or two sentences. Write `&amp;` for `&`, and never use `<` or `>` in copy.
- Check the `url` in the result. If WordPress changed the slug (for example to `home-3d-2`), repeat 4a for the real slug.

## Step 6: Go live (2 or 3 calls)

- If the page should be the homepage (it must be published first): `wsp_update_post_meta` with `{"post_id": ID, "key": "wsp3d_front_page", "value": "1"}`, then `wsp_get_post_meta` with the same key. It should return `done`; anything else means open troubleshooting.md.
- `wsp_yoast_update_seo` with `{"id": ID, "seo_title": "...", "meta_description": "...", "focus_keyphrase": "..."}`. Keep the title to 60 characters or fewer and the description to 120–155 characters. Skip this if Yoast isn't installed.

## Step 7: Remember the design (1 call)

`wsp_update_site_context` with `{"file": "agents", "mode": "append", "enable": true, "content": "<block>"}`, filling in the AGENTS.md block from site-setup.md. Later sessions then get IDs and class names without any discovery calls.

## Step 8: Report

Give the URL, the scene and palette used, and what changed across the site. Say how to undo each part:
- Header, footer and page template: Site Editor, then **Reset**.
- Homepage: Settings › Reading.
- Colours: Styles › Revisions.
- The plugin itself: Plugins screen.

## Later edits (cheap path)

- Take IDs and class names from the AGENTS.md notes.
- **Text or section edits:** `wsp_get_post` with the ID, edit the markup, then `wsp_update_page` with `{"id": ID, "content": "<full markup>"}`.
- **Swap the scene:** change the hero group's style to `is-style-wsp3d-ring`, `-blob`, `-particles` or `-shapes`. The ring's card titles live in the hidden `wsp3d-ring-labels` paragraph.
- **Recolour the whole site:** one `wsp_update_global_styles` call with a new palette.
