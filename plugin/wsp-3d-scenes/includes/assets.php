<?php
/**
 * Assets, block styles, fonts and on-demand loading of the 3D runtime.
 *
 * @package WSP3D
 */

namespace WSP3D;

defined( 'ABSPATH' ) || exit;

/** Bundled Lenis version (kept here so this file never depends on a constant defined elsewhere). */
const LENIS_VERSION = '1.3.30';

/**
 * Block styles offered in the editor's Styles panel.
 * Each becomes the class `is-style-{name}` on the block.
 *
 * @return array<string, array<string, string>>
 */
function block_styles() {
	return array(
		'core/group'     => array(
			'wsp3d-ring'      => __( '3D: Card ring', 'wsp-3d-scenes' ),
			'wsp3d-blob'      => __( '3D: Liquid blob', 'wsp-3d-scenes' ),
			'wsp3d-particles' => __( '3D: Particle wave', 'wsp-3d-scenes' ),
			'wsp3d-shapes'    => __( '3D: Glass shapes', 'wsp-3d-scenes' ),
			'wsp3d-card'      => __( 'Black card', 'wsp-3d-scenes' ),
			'wsp3d-bar'       => __( 'Header bar', 'wsp-3d-scenes' ),
		),
		'core/heading'   => array(
			'wsp3d-display' => __( 'Display', 'wsp-3d-scenes' ),
		),
		'core/paragraph' => array(
			'wsp3d-big' => __( 'Big text', 'wsp-3d-scenes' ),
		),
		'core/button'    => array(
			'wsp3d-block' => __( 'Black block', 'wsp-3d-scenes' ),
			'wsp3d-line'  => __( 'Underline', 'wsp-3d-scenes' ),
		),
		'core/columns'   => array(
			'wsp3d-split' => __( 'Split with divider', 'wsp-3d-scenes' ),
		),
		'core/separator' => array(
			'wsp3d-hairline' => __( 'Hairline', 'wsp-3d-scenes' ),
		),
		'core/details'   => array(
			'wsp3d-faq' => __( 'Hairline FAQ', 'wsp-3d-scenes' ),
		),
		'core/quote'     => array(
			'wsp3d-quote' => __( 'Big quote', 'wsp-3d-scenes' ),
		),
	);
}

/**
 * Register the stylesheet, the Three.js module, the runtime module and the block styles.
 */
function register_assets() {
	wp_register_style( 'wsp-3d-scenes', WSP3D_URL . 'assets/css/wsp3d.css', array(), WSP3D_VERSION );

	if ( function_exists( 'wp_register_script_module' ) ) {
		wp_register_script_module(
			'@wsp-3d-scenes/three',
			WSP3D_URL . 'assets/vendor/three/three.module.min.js',
			array(),
			WSP3D_THREE_VERSION
		);
		wp_register_script_module(
			'@wsp-3d-scenes/lenis',
			WSP3D_URL . 'assets/vendor/lenis/lenis.min.js',
			array(),
			LENIS_VERSION
		);
		wp_register_script_module(
			'@wsp-3d-scenes/front',
			WSP3D_URL . 'assets/js/wsp3d.js',
			array(
				array(
					'id'     => '@wsp-3d-scenes/three',
					'import' => 'dynamic',
				),
				array(
					'id'     => '@wsp-3d-scenes/lenis',
					'import' => 'dynamic',
				),
			),
			WSP3D_VERSION
		);
	}

	foreach ( block_styles() as $block => $styles ) {
		foreach ( $styles as $name => $label ) {
			register_block_style(
				$block,
				array(
					'name'  => $name,
					'label' => $label,
				)
			);
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_assets' );

/**
 * The stylesheet (with the bundled fonts) powers site-wide pieces such as the
 * header bar, so it loads on every front-end page and inside the editor canvas.
 */
function enqueue_style() {
	wp_enqueue_style( 'wsp-3d-scenes' );
}
add_action( 'enqueue_block_assets', __NAMESPACE__ . '\\enqueue_style' );

/**
 * Preload the two bundled fonts so the hero wordmark renders in its own face at
 * once, and flag that scripts run so the hero headline can wait for its intro.
 */
function preload_fonts() {
	foreach ( array( 'anton-latin-400.woff2', 'inter-tight-latin-var.woff2' ) as $file ) {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( WSP3D_URL . 'assets/fonts/' . $file )
		);
	}
	wp_print_inline_script_tag( 'document.documentElement.classList.add("wsp3d-js");' );
}
add_action( 'wp_head', __NAMESPACE__ . '\\preload_fonts', 1 );

/**
 * Load the JavaScript runtime only on pages that render a block needing it:
 * a 3D scene, the header bar, fitted text, a tilt card, a count-up number or a marquee.
 *
 * Block themes render the template before wp_head(), so enqueueing here still
 * prints the module in the document head.
 *
 * @param string $block_content Rendered block HTML.
 * @param array  $block         Parsed block.
 * @return string
 */
function maybe_enqueue_runtime( $block_content, $block ) {
	static $enqueued = false;

	if ( $enqueued || is_admin() || empty( $block['attrs']['className'] ) || ! is_string( $block['attrs']['className'] ) ) {
		return $block_content;
	}

	if ( preg_match( '/(?:^|\s)(?:is-style-wsp3d-(?:ring|blob|particles|shapes|bar)|wsp3d-(?:fit|tilt|count|marquee))(?:\s|$)/', $block['attrs']['className'] ) ) {
		$enqueued = true;
		if ( function_exists( 'wp_enqueue_script_module' ) ) {
			wp_enqueue_script_module( '@wsp-3d-scenes/front' );
		}
	}

	return $block_content;
}
add_filter( 'render_block', __NAMESPACE__ . '\\maybe_enqueue_runtime', 10, 2 );
