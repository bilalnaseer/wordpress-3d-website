# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

The first version, 1.0.0, is in development. This entry covers the work session of 2026-12-09.

### Added

- **The skill** `wordpress-3d-homepage`, which replaces the generic `3d-web-experience` skill.
  - Through the WSP MCP plugin it:
    - sets the global styles and palette;
    - creates a full-width 3D page template;
    - restyles the header and footer;
    - builds the homepage from core blocks;
    - sets that page as the front page;
    - writes the Yoast SEO fields;
    - saves the design notes to the site context.
  - The section library and setup steps live in `references/`, so Claude reads only what it needs.
- **The WSP 3D Scenes plugin**, with four Three.js scenes, each picked as a Group block style:
  - **Card ring** (default): editorial cards orbit through the hero wordmark, drawn behind and in front of the text.
  - **Liquid blob**, **particle wave** and **glass shapes**.

  Scene behaviour:
  - **Loading:** Three.js loads only when a scene comes near the viewport.
  - **Pausing:** scenes pause when off screen or covered by another section.
  - **Slow devices:** resolution drops automatically.
  - **Fallback:** a static hero appears for reduced motion, missing WebGL or Save-Data.
  - **Control:** a pause button meets WCAG 2.2.2.
- **Block styles, 14 in all:** the four scenes, plus:
  - black card and header bar (Group);
  - display heading;
  - big text;
  - black block and underline buttons;
  - split columns;
  - hairline separator;
  - hairline FAQ;
  - big quote.
- **Helper classes:** full-width fitted text, doodles (star, sparkle, brush X), statement text, count-up stats and a marquee strip.
- **Scroll motion engine** (`motion.js`) with Lenis 1.3.30 smooth scrolling, modelled on follow.art:
  - **Stacking:** full-screen sections stack. Each one sticks while the next slides over it, arriving tilted 15° and straightening as it lands.
  - **Colour:** the page and header colours blend from one section to the next.
  - **Reveals:**
    - headline words stretch up;
    - cards rise from staggered offsets;
    - media turns in 3D;
    - big text fades up.
  - **Intro and doodles:** the hero animates in on load, and the doodles wiggle in stop-motion.
- **Fonts:** Anton and Inter Tight (SIL OFL 1.1) are bundled and preloaded; there are no Google Fonts requests.
- **Front-page helper:** the custom field `wsp3d_front_page` = `1` makes a page the homepage.
- **Distribution:**
  - updates from GitHub releases;
  - a release workflow;
  - a packaging script;
  - Claude Code plugin marketplace files.
- **Build script** for a Three.js r187 subset (about 138 KB gzipped) and the Lenis bundle.
- **Local preview** (`tools/preview/`): runs the plugin's front end without WordPress.
- **Handoff files:** `CLAUDE.md` and `docs/HANDOFF.md`, so a new session can resume with just "continue".

### Changed

- **Design:** redesigned from a dark glass look to a follow.art-inspired editorial style after design review.
- **Palette slugs:** they no longer contain digits (now `wsp-a` to `wsp-d`), because WordPress rewrote `wsp-c1` as `wsp-c-1`.
- **Default colours:** adjusted for contrast to `#f26b2e`, `#8b9285`, `#b97f8a` and `#8498ac`.
- **Requirement:** WSP MCP 3.0.3 or later (the current stable release).
- **Images:** the README screenshots and the marketplace icon now show the editorial design.

### Fixed

- **Anchor links and keyboard focus** now land on whole stacked sections. A stuck section used to report its stuck position, and a link inside a covered section could receive focus while hidden.
- **Docked call-to-action button:** it used to disappear under later sections. On wide screens it now moves out of the hero.
- **Section height:** full-screen sections no longer grow without end. The header height now uses its own variable, `--wsp3d-head`.
- **Hero intro:** it no longer re-anchors the fixed button.
- **Long display words** no longer overflow their columns.
- **Plugin files:** `includes/assets.php` no longer depends on a constant defined in the main plugin file. A half-finished upload of an earlier build caused a fatal error that took down the test site and the MCP with it.

### Known issues

- The `SKILL.md` instructions and the `README.md` text still describe the earlier dark glass design (the screenshots are current). The rewrite is step 1 and step 3 in `docs/HANDOFF.md`.

[Unreleased]: https://github.com/bilalnaseer/wordpress-3d-website/commits/main
