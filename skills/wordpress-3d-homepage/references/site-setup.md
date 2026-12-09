# Site setup reference

Replace the CAPS placeholders and keep everything else exactly as written: this markup is validated against the block editor. Palette slugs must stay digit-free (WordPress rewrites `c1` as `c-1`, which breaks the colour classes).

## 1. Palette and type: `wsp_update_global_styles`

Four flat colour blocks plus ink and paper. White (paper) text is checked against blocks A, B and C at 3:1 or better for large text.

| Preset | wsp-a (hero, CTA) | wsp-b | wsp-c | wsp-d | Feel |
|---|---|---|---|---|---|
| Studio (default) | #f26b2e orange | #8b9285 sage | #b97f8a rose | #8498ac steel | follow.art-style editorial |
| Riso | #e8452c red | #3f62c8 blue | #c0739a magenta | #f1c84b yellow | print studio, bold |
| Forest | #2f6b4f green | #a0886a clay | #c0623d terracotta | #9db8c5 sky | natural, calm |
| Mono | #1c1c1c black | #6e6e6e grey | #8f8f8f silver | #d4d4d4 light grey | minimal, luxury |

**Brand colour:** set wsp-a to the brand colour if white text reads clearly on it; otherwise use it as wsp-d (which takes black text). Take the other blocks from the closest preset.

Arguments (swap in the four block colours; `merge` stays true):

```json
{
  "settings": {"color": {"palette": [
    {"slug": "wsp-ink", "name": "Ink", "color": "#0b0b0b"},
    {"slug": "wsp-paper", "name": "Paper", "color": "#ffffff"},
    {"slug": "wsp-a", "name": "Block A (hero)", "color": "#f26b2e"},
    {"slug": "wsp-b", "name": "Block B", "color": "#8b9285"},
    {"slug": "wsp-c", "name": "Block C", "color": "#b97f8a"},
    {"slug": "wsp-d", "name": "Block D", "color": "#8498ac"}
  ]}},
  "styles": {
    "color": {"background": "var:preset|color|wsp-paper", "text": "var:preset|color|wsp-ink"},
    "typography": {"fontFamily": "\"WSP Sans\", \"Inter Tight\", \"Helvetica Neue\", Arial, sans-serif", "letterSpacing": "-0.02em", "lineHeight": "1.4"},
    "elements": {
      "link": {"color": {"text": "currentColor"}},
      "heading": {"typography": {"fontFamily": "\"WSP Sans\", \"Inter Tight\", \"Helvetica Neue\", Arial, sans-serif", "fontWeight": "500", "letterSpacing": "-0.03em", "lineHeight": "1.1"}},
      "h1": {"typography": {"fontFamily": "\"WSP Display\", Anton, Impact, sans-serif", "fontWeight": "400", "textTransform": "uppercase", "letterSpacing": "0", "lineHeight": "0.88"}},
      "h2": {"typography": {"fontFamily": "\"WSP Display\", Anton, Impact, sans-serif", "fontWeight": "400", "textTransform": "uppercase", "letterSpacing": "0", "lineHeight": "0.88"}},
      "button": {"color": {"background": "var:preset|color|wsp-ink", "text": "var:preset|color|wsp-paper"}, "border": {"radius": "0"}, "typography": {"fontWeight": "500"}, ":hover": {"color": {"background": "var:preset|color|wsp-a", "text": "var:preset|color|wsp-ink"}}}
    }
  }
}
```

The fonts (Anton and Inter Tight) ship inside WSP 3D Scenes, so the site makes no Google Fonts requests.

## 2. Page template: `wsp_create_template`

`slug`: `page-SLUG`, `title`: `3D Homepage`, `content`:

```html
<!-- wp:template-part {"slug":"header","tagName":"header"} /-->

<!-- wp:group {"tagName":"main","align":"full","className":"wsp3d-main","layout":{"type":"default"}} -->
<main class="wp-block-group alignfull wsp3d-main"><!-- wp:post-content {"align":"full","layout":{"type":"default"}} /--></main>
<!-- /wp:group -->

<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->
```

The `wsp3d-main` class switches on the scroll motion for this page.

## 3. Header bar: `wsp_update_template`

`template_id`: `THEME//header`, `type`: `template_part`. It shows the site title, the tagline and 2–4 menu links; its colour follows the section underneath it. Set a short tagline with `wsp_update_site_info` if the site has none.

```html
<!-- wp:group {"align":"full","className":"is-style-wsp3d-bar","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignfull is-style-wsp3d-bar"><!-- wp:group {"style":{"spacing":{"blockGap":"0"}},"layout":{"type":"flex","orientation":"vertical"}} -->
<div class="wp-block-group"><!-- wp:site-title {"level":0} /-->

<!-- wp:site-tagline /--></div>
<!-- /wp:group -->

<!-- wp:navigation {"overlayBackgroundColor":"wsp-ink","overlayTextColor":"wsp-paper","layout":{"type":"flex","justifyContent":"right"}} -->
<!-- wp:navigation-link {"label":"NAV_LABEL","url":"SITE_URL/#ANCHOR","kind":"custom","isTopLevelLink":true} /-->
<!-- /wp:navigation --></div>
<!-- /wp:group -->
```

Repeat the `navigation-link` line once per menu item. On WooCommerce sites, WordPress adds account and cart icons beside the menu automatically; that's expected.

## 4. Footer: `wsp_update_template`

`template_id`: `THEME//footer`, `type`: `template_part`. The site title becomes a giant wordmark across the bottom.

```html
<!-- wp:group {"align":"full","className":"wsp3d-footer","layout":{"type":"default"}} -->
<div class="wp-block-group alignfull wsp3d-footer"><!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"className":"wsp3d-small"} -->
<p class="wsp3d-small">© YEAR BRAND. All rights reserved.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:navigation {"overlayMenu":"never","layout":{"type":"flex","justifyContent":"left"}} -->
<!-- wp:navigation-link {"label":"NAV_LABEL","url":"SITE_URL/#ANCHOR","kind":"custom","isTopLevelLink":true} /-->
<!-- /wp:navigation --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:site-title {"level":0,"className":"wsp3d-display wsp3d-fit"} /--></div>
<!-- /wp:group -->
```

## 5. AGENTS.md block: `wsp_update_site_context`

```markdown
## 3D homepage (WSP 3D Scenes), updated YYYY-MM-DD
Built with the wordpress-3d-homepage skill (editorial style: colour blocks, card-ring hero, scroll motion). Edit with core blocks and plugin classes, never inline styles.
- Homepage: page ID `/SLUG/`, front page: yes/no. Template THEME//page-SLUG (class wsp3d-main turns on scroll motion). Header/footer: THEME//header, THEME//footer.
- Palette PRESET (global styles, digit-free slugs): wsp-a …, wsp-b …, wsp-c …, wsp-d …, wsp-ink #0b0b0b, wsp-paper #ffffff. Fonts: WSP Display (Anton), WSP Sans (Inter Tight).
- Sections in order (BG/FG): …. Anchors: #features, #faq, #get-started.
- Edit: wsp_get_post ID → change markup → wsp_update_page {id, content}. Snippets: the skill's references/sections.md.
```
