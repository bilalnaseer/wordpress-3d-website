<?php
/**
 * "Set as homepage" through a custom field, for agents that cannot change
 * Settings → Reading directly (for example the WSP MCP connector).
 *
 * Usage: set the custom field `wsp3d_front_page` to `1` on a published page.
 * When an administrator does that, the page becomes the static front page and
 * the field is rewritten to `done` or to an `error: …` message.
 *
 * @package WSP3D
 */

namespace WSP3D;

defined( 'ABSPATH' ) || exit;

const FRONT_PAGE_KEY = 'wsp3d_front_page';

/**
 * React to the custom field being added or updated.
 *
 * @param int    $meta_id    Meta row ID (unused).
 * @param int    $post_id    Post ID.
 * @param string $meta_key   Meta key.
 * @param mixed  $meta_value Meta value.
 */
function handle_front_page_flag( $meta_id, $post_id, $meta_key, $meta_value ) {
	static $busy = false;

	if ( FRONT_PAGE_KEY !== $meta_key || $busy || ! is_scalar( $meta_value ) ) {
		return;
	}

	$wanted = in_array( strtolower( trim( (string) $meta_value ) ), array( '1', 'true', 'yes', 'on' ), true );
	if ( ! $wanted ) {
		return;
	}

	$busy = true;
	update_post_meta( $post_id, FRONT_PAGE_KEY, set_front_page( (int) $post_id ) );
	$busy = false;
}
add_action( 'added_post_meta', __NAMESPACE__ . '\\handle_front_page_flag', 10, 4 );
add_action( 'updated_post_meta', __NAMESPACE__ . '\\handle_front_page_flag', 10, 4 );

/**
 * Make a published page the static front page.
 *
 * @param int $post_id Page ID.
 * @return string `done` or an `error: …` message.
 */
function set_front_page( $post_id ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		return 'error: only an administrator can change the homepage';
	}

	$post = get_post( $post_id );
	if ( ! $post || 'page' !== $post->post_type ) {
		return 'error: not a page';
	}
	if ( 'publish' !== $post->post_status ) {
		return 'error: publish the page first';
	}

	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $post_id );

	return 'done';
}
