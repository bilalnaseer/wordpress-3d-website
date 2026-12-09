# Section library (editorial style)

## Rules

- Copy the markup exactly and change only the CAPS placeholders. A `{NAME}` line stands for repeated item snippets. `className` in the JSON must list the same classes as the HTML tag.
- Every top-level section is a full-width group with a palette background (`backgroundColor` + `textColor`). On the live page each one becomes a full-screen "slide": it sticks while the next section slides over it, tilted, and straightens. The plugin does this automatically; never add inline styles or extra motion classes.
- Colours are WordPress palette slugs and must never contain digits: `wsp-a` (hero and closing call to action), `wsp-b`, `wsp-c`, `wsp-d`, `wsp-ink`, `wsp-paper`. Neighbouring sections must use different colours.
- Text colour: `wsp-paper` (white) on `wsp-a`, `wsp-b` and `wsp-c` for big text. Use `wsp-ink` (black) on `wsp-d`, and on any section with small text (FAQ, quotes).
- Order: HERO → INTRO → BIG WORD → CARDS → STATEMENT → STATS → STRIP → PROOF → FAQ → CTA. Always include HERO, CARDS and CTA. Use STATS, PROOF and STRIP only with real facts from the user.
- One 3D hero per page.

## Classes and block styles

| Class or style | Goes on | Effect |
|---|---|---|
| `is-style-wsp3d-ring` (or `-blob`, `-particles`, `-shapes`) | hero group | 3D scene; the ring weaves through the wordmark |
| `wsp3d-ring-labels` | paragraph in the hero | card titles for the ring, separated by ` / ` (hidden from view) |
| `is-style-wsp3d-display` | heading | giant condensed uppercase type; words stretch in on scroll |
| `wsp3d-fit` | display heading | fills the full width on one line |
| `wsp3d-doodle-star` / `wsp3d-doodle-sparkle` | display heading | wiggling hand-drawn doodle after the last word |
| `is-style-wsp3d-big` | paragraph | large tight body text; fades up on scroll |
| `wsp3d-measure` | big paragraph | limits the line length |
| `wsp3d-statement` | big paragraph | statement size (fills a full-screen section) |
| `is-style-wsp3d-split` | columns | two columns with a hairline divider |
| `is-style-wsp3d-hairline` | separator | 1px line |
| `is-style-wsp3d-card` | group | sharp black card (number top, title bottom) |
| `wsp3d-cards` (+ `wsp3d-doodle-x`) | grid group of cards | cards rise in staggered (with a brush X behind) |
| `wsp3d-count` / `wsp3d-stats` | paragraph / its grid | huge count-up number / hairline stat columns |
| `wsp3d-marquee` | group of paragraphs | endless strip of condensed words |
| `is-style-wsp3d-block` | button | black block button with circled arrow |
| `wsp3d-dock` | buttons (hero only) | pins the button bottom-right while scrolling |
| `is-style-wsp3d-faq` / `is-style-wsp3d-quote` | details / quote | hairline FAQ row / big quote |
| `wsp3d-section`, `wsp3d-tight` | section group | standard padding / thin strip |

## Section wrapper

Every section uses this wrapper. BG and FG are palette slugs; `id` is optional (use it for the menu anchors `features`, `faq`, `get-started`).

```html
<!-- wp:group {"align":"full","className":"wsp3d-section","backgroundColor":"BG","textColor":"FG","layout":{"type":"default"}} -->
<div id="ANCHOR" class="wp-block-group alignfull wsp3d-section has-FG-color has-BG-background-color has-text-color has-background">{CONTENT}</div>
<!-- /wp:group -->
```

## HERO (card ring)

LABELS are 6–8 short phrases (services, features or products) separated by ` / `. WORDMARK is the brand name, 1–3 words.

```html
<!-- wp:group {"align":"full","className":"is-style-wsp3d-ring","backgroundColor":"wsp-a","textColor":"wsp-paper","layout":{"type":"default"}} -->
<div class="wp-block-group alignfull is-style-wsp3d-ring has-wsp-paper-color has-wsp-a-background-color has-text-color has-background"><!-- wp:paragraph {"className":"wsp3d-ring-labels"} -->
<p class="wsp3d-ring-labels">LABELS</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1,"className":"is-style-wsp3d-display wsp3d-fit"} -->
<h1 class="wp-block-heading is-style-wsp3d-display wsp3d-fit">WORDMARK</h1>
<!-- /wp:heading -->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between","verticalAlignment":"bottom"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"className":"is-style-wsp3d-big"} -->
<p class="is-style-wsp3d-big">LINE_1<br>LINE_2 ↘</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"className":"wsp3d-dock"} -->
<div class="wp-block-buttons wsp3d-dock"><!-- wp:button {"className":"is-style-wsp3d-block"} -->
<div class="wp-block-button is-style-wsp3d-block"><a class="wp-block-button__link wp-element-button" href="CTA_URL">CTA_LABEL</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
```

## INTRO (split: headline left, text right)

Wrapper BG `wsp-b`, FG `wsp-paper`. CONTENT:

```html
<!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"className":"is-style-wsp3d-display wsp3d-doodle-sparkle","textColor":"wsp-ink"} -->
<h2 class="wp-block-heading is-style-wsp3d-display wsp3d-doodle-sparkle has-wsp-ink-color has-text-color">HEADLINE</h2>
<!-- /wp:heading --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:separator {"className":"is-style-wsp3d-hairline"} -->
<hr class="wp-block-separator has-alpha-channel-opacity is-style-wsp3d-hairline"/>
<!-- /wp:separator -->

<!-- wp:paragraph {"className":"is-style-wsp3d-big wsp3d-measure"} -->
<p class="is-style-wsp3d-big wsp3d-measure">STATEMENT_LINE_1<br>STATEMENT_LINE_2</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"is-style-wsp3d-big wsp3d-measure"} -->
<p class="is-style-wsp3d-big wsp3d-measure">– POINT_1<br>– POINT_2<br>– POINT_3</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
```

## BIG WORD (typographic slide)

Wrapper BG `wsp-c`, FG `wsp-ink`. CONTENT (1–3 words):

```html
<!-- wp:heading {"className":"is-style-wsp3d-display wsp3d-fit"} -->
<h2 class="wp-block-heading is-style-wsp3d-display wsp3d-fit">WORDS</h2>
<!-- /wp:heading -->
```

## CARDS (split: headline and text left, 4 black cards right)

Wrapper BG `wsp-b`, FG `wsp-paper`, `id` `features`. CONTENT:

```html
<!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"className":"is-style-wsp3d-display wsp3d-doodle-star","textColor":"wsp-ink"} -->
<h2 class="wp-block-heading is-style-wsp3d-display wsp3d-doodle-star has-wsp-ink-color has-text-color">HEADLINE</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"is-style-wsp3d-big wsp3d-measure"} -->
<p class="is-style-wsp3d-big wsp3d-measure">SENTENCE_1<br><br>SENTENCE_2<br><br>SENTENCE_3</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:group {"className":"wsp3d-cards wsp3d-doodle-x","layout":{"type":"grid","columnCount":2,"minimumColumnWidth":null}} -->
<div class="wp-block-group wsp3d-cards wsp3d-doodle-x">{CARD ×4}</div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
```

CARD (N = 1, 2, 3, 4):
```html
<!-- wp:group {"className":"is-style-wsp3d-card"} -->
<div class="wp-block-group is-style-wsp3d-card"><!-- wp:paragraph {"className":"wsp3d-num"} -->
<p class="wsp3d-num">N</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">CARD_TITLE</h3>
<!-- /wp:heading --></div>
<!-- /wp:group -->
```

## STATEMENT (short claim + one huge sentence)

Wrapper BG `wsp-c`, FG `wsp-paper`. CONTENT:

```html
<!-- wp:separator {"className":"is-style-wsp3d-hairline"} -->
<hr class="wp-block-separator has-alpha-channel-opacity is-style-wsp3d-hairline"/>
<!-- /wp:separator -->

<!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"className":"is-style-wsp3d-big"} -->
<p class="is-style-wsp3d-big">SHORT_CLAIM</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"className":"is-style-wsp3d-big wsp3d-statement"} -->
<p class="is-style-wsp3d-big wsp3d-statement">ONE_OR_TWO_SENTENCES</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
```

## STATS (2–4 real numbers; `columnCount` = number of stats)

Wrapper BG `wsp-d`, FG `wsp-ink`. CONTENT:

```html
<!-- wp:group {"className":"wsp3d-stats","layout":{"type":"grid","columnCount":4,"minimumColumnWidth":"9rem"}} -->
<div class="wp-block-group wsp3d-stats">{STAT ×2–4}</div>
<!-- /wp:group -->
```

STAT (NUMBER may have a prefix or suffix: `120+`, `98%`, `$4.2M`):
```html
<!-- wp:group -->
<div class="wp-block-group"><!-- wp:paragraph {"className":"wsp3d-count"} -->
<p class="wsp3d-count">NUMBER</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"is-style-wsp3d-big"} -->
<p class="is-style-wsp3d-big">LABEL</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->
```

## STRIP (only real names; a thin band)

Wrapper `className` `wsp3d-section wsp3d-tight` (in both JSON and HTML), BG `wsp-ink`, FG `wsp-paper`. CONTENT:

```html
<!-- wp:group {"className":"wsp3d-marquee"} -->
<div class="wp-block-group wsp3d-marquee">{NAME ×4–8}</div>
<!-- /wp:group -->
```

NAME:
```html
<!-- wp:paragraph -->
<p>NAME</p>
<!-- /wp:paragraph -->
```

## PROOF (only real testimonials)

Wrapper BG `wsp-d`, FG `wsp-ink`. CONTENT (one quote per column, 1–2 columns):

```html
<!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column">{QUOTE}</div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
```

QUOTE:
```html
<!-- wp:quote {"className":"is-style-wsp3d-quote"} -->
<blockquote class="wp-block-quote is-style-wsp3d-quote"><!-- wp:paragraph -->
<p>QUOTE_TEXT</p>
<!-- /wp:paragraph --><cite>NAME, ROLE</cite></blockquote>
<!-- /wp:quote -->
```

## FAQ (3–5 real questions)

Wrapper BG `wsp-b`, FG `wsp-ink`, `id` `faq`. CONTENT:

```html
<!-- wp:columns {"className":"is-style-wsp3d-split"} -->
<div class="wp-block-columns is-style-wsp3d-split"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"className":"is-style-wsp3d-display"} -->
<h2 class="wp-block-heading is-style-wsp3d-display">FAQ</h2>
<!-- /wp:heading --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column">{ITEM ×3–5}</div>
<!-- /wp:column --></div>
<!-- /wp:columns -->
```

ITEM:
```html
<!-- wp:details {"className":"is-style-wsp3d-faq"} -->
<details class="wp-block-details is-style-wsp3d-faq"><summary>QUESTION</summary><!-- wp:paragraph -->
<p>ANSWER</p>
<!-- /wp:paragraph --></details>
<!-- /wp:details -->
```

## CTA (always last)

Wrapper BG `wsp-a`, FG `wsp-paper`, `id` `get-started`. CONTENT:

```html
<!-- wp:heading {"className":"is-style-wsp3d-display wsp3d-fit"} -->
<h2 class="wp-block-heading is-style-wsp3d-display wsp3d-fit">CTA_WORDS</h2>
<!-- /wp:heading -->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between","verticalAlignment":"bottom"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"className":"is-style-wsp3d-big wsp3d-measure"} -->
<p class="is-style-wsp3d-big wsp3d-measure">CTA_TEXT</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"is-style-wsp3d-block"} -->
<div class="wp-block-button is-style-wsp3d-block"><a class="wp-block-button__link wp-element-button" href="CTA_URL">CTA_LABEL</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
```
