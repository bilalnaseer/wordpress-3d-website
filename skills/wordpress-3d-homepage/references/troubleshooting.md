# Troubleshooting

| Symptom | Fix |
|---|---|
| `wsp_install_plugin_from_url` says the folder or plugin already exists | `wsp_activate_plugin` `{"file": "wsp-3d-scenes/wsp-3d-scenes.php"}`. A newer version shows up under Plugins and installs with one click (the plugin updates itself from GitHub). |
| The install download fails or is blocked by the host | Ask the user to download `wsp-3d-scenes.zip` from https://github.com/bilalnaseer/wordpress-3d-website/releases/latest and upload it at Plugins › Add New › Upload, then continue from step 3. |
| `wsp_create_template` says the slug exists | `wsp_update_template` `{"template_id": "THEME//page-SLUG", "content": …}` |
| `wsp_update_template` fails on `THEME//header` or `THEME//footer` | The theme uses other part names. Now (and only now) call `wsp_get_templates` `{"type": "template_part", "area": "header", "per_page": 5}` (likewise for `footer`) and use the returned `id`. |
| The page URL ends in `-2` | The slug was taken. Create the template for the real slug: `page-<real-slug>`. |
| `wsp3d_front_page` reads `error: publish the page first` | `wsp_update_page` `{"id": ID, "status": "publish"}`, then set the field to `1` again. |
| `wsp3d_front_page` reads `error: only an administrator…` | The MCP user isn't an admin. Ask the user to choose the page in Settings › Reading › "A static page". |
| `wsp3d_front_page` still reads `1` | The plugin isn't active. Activate it, then set the field again. |
| No 3D on the live page | Check that: WordPress is 6.5 or later (script modules); the plugin is active; the hero group's class is exactly `is-style-wsp3d-blob`, `-particles` or `-shapes`; any caching or minify plugin is cleared and isn't bundling JS modules. A still gradient is the intended fallback when the visitor prefers reduced motion or has no WebGL. |
| The editor says "This block contains unexpected or invalid content" | The markup drifted from the snippet. Copy the snippet again exactly: keep `wp-block-heading` on headings, `wp-element-button` on button links, matching `className`/`class`, and no extra attributes. |
| Classic theme | Header, footer and template steps don't apply; the page renders inside the theme. Recommend Twenty Twenty-Five, but switch only with explicit consent (`wsp_switch_theme` `{"theme": "twentytwentyfive"}`). |
| Yoast tool errors | Yoast SEO isn't installed. Skip that step, or offer `wsp_install_plugin` `{"slug": "wordpress-seo", "activate": true}`. |

To undo everything: deactivate WSP 3D Scenes; in the Site Editor, reset the header, footer and page template; in Styles, restore an earlier revision; set the homepage back in Settings › Reading.
