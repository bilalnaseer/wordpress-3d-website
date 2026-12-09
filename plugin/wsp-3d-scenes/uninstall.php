<?php
/**
 * Clean up on uninstall.
 *
 * @package WSP3D
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_site_transient( 'wsp3d_latest_release' );
delete_post_meta_by_key( 'wsp3d_front_page' );
