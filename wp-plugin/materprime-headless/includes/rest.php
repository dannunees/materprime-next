<?php
if (!defined('ABSPATH')) exit;

add_action('rest_api_init', function () {
    register_rest_route('materprime/v1', '/route', array(
        'methods'             => 'GET',
        'callback'            => 'mph_rest_route',
        'permission_callback' => 'mph_rest_auth',
        'args'                => array(
            'path' => array('type' => 'string', 'required' => true),
        ),
    ));
    register_rest_route('materprime/v1', '/paths', array(
        'methods'             => 'GET',
        'callback'            => 'mph_rest_paths',
        'permission_callback' => 'mph_rest_auth',
    ));
});

function mph_rest_auth(WP_REST_Request $request) {
    $key = mph_setting('api_key', '');
    if ($key === '') return true;
    return hash_equals($key, (string) $request->get_header('x-mph-key'));
}

function mph_rest_route(WP_REST_Request $request) {
    $path = (string) $request->get_param('path');
    $path = '/' . ltrim(urldecode(parse_url($path, PHP_URL_PATH) ?: '/'), '/');

    $params = array();
    foreach (array('s', 'paged', 'cat', 'post_type') as $k) {
        $v = $request->get_param($k);
        if ($v !== null && $v !== '') $params[$k] = sanitize_text_field(wp_unslash($v));
    }

    $status = mph_setup_request($path, $params);

    // Redirecionamentos (slug antigo) para 404
    if ($status === 404) {
        $redirect = mph_find_redirect($path);
        if ($redirect) {
            return new WP_REST_Response(array('status' => 301, 'redirect' => $redirect), 200);
        }
    }

    $template = $status === 404 ? '404.php' : mph_resolve_template();
    if ($status === 404) {
        global $wp_query;
        $wp_query->set_404();
    }

    // Header transparente conforme o template (antes do body_class)
    if (class_exists('RDTheme') && in_array($template, mph_tr_header_templates(), true)) {
        RDTheme::$tr_header = 'on';
    }

    global $wp_query;
    $post = mph_current_post();
    $queried = get_queried_object();

    $payload = array(
        'status'       => $status,
        'path'         => $path,
        'template'     => $template,
        'flags'        => array(
            'is_front_page' => is_front_page(),
            'is_home'       => is_home(),
            'is_search'     => is_search(),
            'is_404'        => is_404(),
            'is_archive'    => is_archive(),
            'is_category'   => is_category(),
            'is_tag'        => is_tag(),
            'is_author'     => is_author(),
            'is_singular'   => is_singular(),
            'is_page'       => is_page(),
            'is_single'     => is_single(),
            'is_blog_page'  => function_exists('is_blog_page') ? is_blog_page() : false,
            'is_category_blog' => is_category('blog'),
            'is_page_blog'  => is_page('blog'),
        ),
        'search_query' => get_search_query(false),
        'paged'        => max(1, (int) get_query_var('paged')),
        'max_pages'    => (int) $wp_query->max_num_pages,
        'queried'      => $queried instanceof WP_Term ? array('type' => 'term', 'name' => $queried->name, 'slug' => $queried->slug, 'taxonomy' => $queried->taxonomy, 'description' => term_description($queried)) : null,
        'body_class'   => implode(' ', get_body_class()),
        'post'         => $post,
        'acf'          => $post ? mph_acf_all($post['ID']) : new stdClass(),
        'home_id'      => (int) get_option('page_on_front'),
        'site'         => array(
            'name'      => get_bloginfo('name'),
            'home'      => home_url('/'),
            'theme_uri' => get_template_directory_uri(),
            'content_url' => content_url(),
            'page_for_posts_title' => get_option('page_for_posts') ? get_the_title(get_option('page_for_posts')) : '',
        ),
        'options'      => mph_redux_options(),
        'menus'        => mph_menus(),
        'breadcrumb'   => mph_breadcrumb_inner(),
        'blocks'       => mph_blocks_for_template($template, $post),
    );

    // Depois de renderizar conteúdo e blocos (shortcodes podem gerar schema de vídeo)
    $payload['seo'] = mph_seo();
    $payload['head_extras'] = mph_head_extras();

    $response = new WP_REST_Response($payload, 200);
    $response->header('Cache-Control', 'no-store');
    return $response;
}

function mph_find_redirect($path) {
    $custom = apply_filters('mph_redirect', null, $path);
    if ($custom) return $custom;
    global $wpdb;
    $slug = basename(untrailingslashit($path));
    if (!$slug) return null;
    $id = (int) $wpdb->get_var($wpdb->prepare(
        "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID
         WHERE m.meta_key = '_wp_old_slug' AND m.meta_value = %s AND p.post_status = 'publish' LIMIT 1",
        $slug
    ));
    return $id ? get_permalink($id) : null;
}

function mph_rest_paths() {
    $types = array('page', 'post', 'regiao');
    $ids = get_posts(array(
        'post_type'      => $types,
        'post_status'    => 'publish',
        'posts_per_page' => -1,
        'fields'         => 'ids',
        'has_password'   => false,
    ));
    $home = home_url('/');
    $paths = array();
    foreach ($ids as $id) {
        $link = get_permalink($id);
        if (!$link || strpos($link, $home) !== 0) continue;
        $paths[] = array(
            'path'     => '/' . ltrim(substr($link, strlen($home)), '/'),
            'type'     => get_post_type($id),
            'modified' => get_post_modified_time('c', true, $id),
        );
    }
    return new WP_REST_Response(array('paths' => $paths), 200);
}
