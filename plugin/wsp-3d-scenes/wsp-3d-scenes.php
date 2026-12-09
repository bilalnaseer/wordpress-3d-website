<?php
/**
 * Plugin Name:       WSP 3D Scenes
 * Plugin URI:        https://github.com/bilalnaseer/wordpress-3d-website
 * Description:       Interactive Three.js 3D heroes (card ring, liquid blob, particle wave, glass shapes) plus an editorial block-style kit: colour blocks, condensed display type, black cards and hairline grids. Built for the free "WordPress 3D Homepage" Claude skill and the WSP MCP plugin.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            WebSensePro
 * Author URI:        https://github.com/bilalnaseer
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wsp-3d-scenes
 * Update URI:        https://github.com/bilalnaseer/wordpress-3d-website
 *
 * @package WSP3D
 */

defined( 'ABSPATH' ) || exit;

define( 'WSP3D_VERSION', '1.0.0' );
define( 'WSP3D_THREE_VERSION', '0.187.0' );
define( 'WSP3D_FILE', __FILE__ );
define( 'WSP3D_DIR', plugin_dir_path( __FILE__ ) );
define( 'WSP3D_URL', plugin_dir_url( __FILE__ ) );
define( 'WSP3D_REPO', 'bilalnaseer/wordpress-3d-website' );

require_once WSP3D_DIR . 'includes/assets.php';
require_once WSP3D_DIR . 'includes/front-page.php';
require_once WSP3D_DIR . 'includes/updater.php';
