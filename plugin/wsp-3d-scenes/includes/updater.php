<?php
/**
 * Self-updates from GitHub releases.
 *
 * The plugin header's `Update URI` points at github.com, so WordPress never
 * looks for this slug on wordpress.org and asks the `update_plugins_github.com`
 * filter instead. Each release must attach an asset named `wsp-3d-scenes.zip`
 * whose top folder is `wsp-3d-scenes/`.
 *
 * @package WSP3D
 */

namespace WSP3D;

defined( 'ABSPATH' ) || exit;

const RELEASE_TRANSIENT = 'wsp3d_latest_release';
const RELEASE_ASSET     = 'wsp-3d-scenes.zip';

/**
 * Latest release info, cached for 12 hours (1 hour after a failed lookup).
 *
 * @return array{version:string,package:string,notes:string,url:string}|null
 */
function latest_release() {
	$cached = get_site_transient( RELEASE_TRANSIENT );
	if ( is_array( $cached ) ) {
		return empty( $cached['version'] ) ? null : $cached;
	}

	$release  = null;
	$response = wp_remote_get(
		'https://api.github.com/repos/' . WSP3D_REPO . '/releases/latest',
		array(
			'timeout' => 8,
			'headers' => array(
				'Accept'     => 'application/vnd.github+json',
				'User-Agent' => 'wsp-3d-scenes/' . WSP3D_VERSION,
			),
		)
	);

	if ( ! is_wp_error( $response ) && 200 === (int) wp_remote_retrieve_response_code( $response ) ) {
		$json = json_decode( wp_remote_retrieve_body( $response ), true );
		if ( is_array( $json ) && ! empty( $json['tag_name'] ) && ! empty( $json['assets'] ) && is_array( $json['assets'] ) ) {
			$prefix = 'https://github.com/' . WSP3D_REPO . '/releases/download/';
			foreach ( $json['assets'] as $asset ) {
				if ( ! isset( $asset['name'], $asset['browser_download_url'] ) || RELEASE_ASSET !== $asset['name'] ) {
					continue;
				}
				if ( 0 !== strpos( $asset['browser_download_url'], $prefix ) ) {
					continue;
				}
				$release = array(
					'version' => ltrim( (string) $json['tag_name'], 'vV' ),
					'package' => esc_url_raw( $asset['browser_download_url'] ),
					'notes'   => isset( $json['body'] ) ? (string) $json['body'] : '',
					'url'     => 'https://github.com/' . WSP3D_REPO . '/releases',
				);
				break;
			}
		}
	}

	set_site_transient(
		RELEASE_TRANSIENT,
		$release ? $release : array( 'version' => '' ),
		$release ? 12 * HOUR_IN_SECONDS : HOUR_IN_SECONDS
	);

	return $release;
}

/**
 * Tell WordPress about a newer release.
 *
 * @param array|false $update      Update data or false.
 * @param array       $plugin_data Plugin header data.
 * @param string      $plugin_file Plugin basename.
 * @return array|false
 */
function check_update( $update, $plugin_data, $plugin_file ) {
	if ( plugin_basename( WSP3D_FILE ) !== $plugin_file ) {
		return $update;
	}

	$release = latest_release();
	if ( ! $release ) {
		return $update;
	}

	return array(
		'slug'         => 'wsp-3d-scenes',
		'version'      => $release['version'],
		'url'          => 'https://github.com/' . WSP3D_REPO,
		'package'      => $release['package'],
		'requires'     => '6.5',
		'requires_php' => '7.4',
	);
}
add_filter( 'update_plugins_github.com', __NAMESPACE__ . '\\check_update', 10, 3 );

/**
 * Fill the "View details" dialog on the Plugins screen.
 *
 * @param false|object|array $result Default result.
 * @param string             $action API action.
 * @param object             $args   Request arguments.
 * @return false|object|array
 */
function plugin_info( $result, $action, $args ) {
	if ( 'plugin_information' !== $action || empty( $args->slug ) || 'wsp-3d-scenes' !== $args->slug ) {
		return $result;
	}

	$release = latest_release();

	return (object) array(
		'name'          => 'WSP 3D Scenes',
		'slug'          => 'wsp-3d-scenes',
		'version'       => $release ? $release['version'] : WSP3D_VERSION,
		'author'        => '<a href="https://github.com/bilalnaseer">WebSensePro</a>',
		'homepage'      => 'https://github.com/' . WSP3D_REPO,
		'requires'      => '6.5',
		'requires_php'  => '7.4',
		'download_link' => $release ? $release['package'] : '',
		'sections'      => array(
			'description' => esc_html__( 'Interactive Three.js 3D hero scenes and glass, glow and gradient block styles for the block editor.', 'wsp-3d-scenes' ),
			'changelog'   => $release ? wpautop( esc_html( $release['notes'] ) ) : '',
		),
	);
}
add_filter( 'plugins_api', __NAMESPACE__ . '\\plugin_info', 20, 3 );

/**
 * Drop the cached release after an update, or when an admin clicks
 * "Check again" on Dashboard → Updates.
 */
function flush_release_cache() {
	delete_site_transient( RELEASE_TRANSIENT );
}
add_action( 'upgrader_process_complete', __NAMESPACE__ . '\\flush_release_cache' );

/**
 * Honour Dashboard → Updates → "Check again".
 */
function maybe_force_check() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only flag that core itself uses.
	if ( isset( $_GET['force-check'] ) && current_user_can( 'update_plugins' ) ) {
		flush_release_cache();
	}
}
add_action( 'load-update-core.php', __NAMESPACE__ . '\\maybe_force_check' );
