<?php
if (!defined('ABSPATH')) exit;

add_action('rest_api_init', function () {
    // GET e POST: o Next.js usa POST porque o LiteSpeed (servidor) guarda respostas GET da REST API
    register_rest_route('materprime/v1', '/route', array(
        'methods'             => 'GET, POST',
        'callback'            => 'mph_rest_route',
        'permission_callback' => 'mph_rest_auth',
        'args'                => array(
            'path' => array('type' => 'string', 'required' => true),
        ),
    ));
    register_rest_route('materprime/v1', '/paths', array(
        'methods'             => 'GET, POST',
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
    mph_no_server_cache();
    $path = (string) $request->get_param('path');
    $path = '/' . ltrim(urldecode(parse_url($path, PHP_URL_PATH) ?: '/'), '/');

    $params = array();
    foreach (array('s', 'paged', 'cat', 'post_type') as $k) {
        $v = $request->get_param($k);
        if ($v !== null && $v !== '') $params[$k] = sanitize_text_field(wp_unslash($v));
    }

    // Regras de redirecionamento cadastradas (Yoast Premium, Redirection...) valem mesmo
    // quando a página ainda existe, igual ao WordPress
    $rule = mph_find_rule_redirect($path);
    if ($rule && untrailingslashit(wp_parse_url($rule, PHP_URL_PATH) ?: '') !== untrailingslashit($path)) {
        return new WP_REST_Response(array('status' => 301, 'redirect' => $rule), 200);
    }

    $status = mph_setup_request($path, $params);

    // Slug antigo / palpite do WordPress para 404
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
    $assets = mph_plugin_assets();
    $payload['plugin_head'] = $assets['head'];
    $payload['plugin_footer'] = $assets['footer'];

    $response = new WP_REST_Response($payload, 200);
    $response->header('Cache-Control', 'no-store');
    return $response;
}

function mph_find_rule_redirect($path) {
    $custom = apply_filters('mph_redirect', null, $path);
    if ($custom) return $custom;
    global $wpdb;

    $variants = array_unique(array($path, untrailingslashit($path), trailingslashit($path), ltrim(untrailingslashit($path), '/')));

    // 1) Yoast SEO Premium (Redirecionamentos)
    foreach (array('wpseo-premium-redirects-base', 'wpseo-premium-redirects-export-plain') as $opt) {
        $list = get_option($opt);
        if (!is_array($list)) continue;
        foreach ($list as $key => $r) {
            $origin = is_array($r) && isset($r['origin']) ? $r['origin'] : (is_string($key) ? $key : '');
            $target = is_array($r) ? ($r['url'] ?? '') : '';
            $type   = is_array($r) ? (int) ($r['type'] ?? 301) : 301;
            $format = is_array($r) ? ($r['format'] ?? 'plain') : 'plain';
            if ($format !== 'plain' || !$origin || !$target || in_array($type, array(410, 451), true)) continue;
            $o = '/' . trim($origin, '/');
            if (untrailingslashit('/' . ltrim($path, '/')) === $o || ($o === '/' && $path === '/')) {
                return mph_absolute_url($target);
            }
        }
    }

    // 2) Plugin Redirection
    $table = $wpdb->prefix . 'redirection_items';
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $table)) === $table) {
        $in = implode(',', array_fill(0, count($variants), '%s'));
        $row = $wpdb->get_row($wpdb->prepare(
            "SELECT action_data FROM {$table} WHERE status = 'enabled' AND regex = 0 AND action_type = 'url'
             AND url IN ($in) ORDER BY position ASC LIMIT 1",
            ...array_map(function ($v) { return '/' . ltrim($v, '/'); }, $variants)
        ));
        if ($row && $row->action_data) {
            $data = maybe_unserialize($row->action_data);
            $target = is_array($data) ? ($data['url'] ?? '') : $data;
            if (is_string($target) && $target !== '') return mph_absolute_url($target);
        }
    }

    // 3) Simple 301 Redirects
    $simple = get_option('301_redirects');
    if (is_array($simple)) {
        foreach ($simple as $from => $to) {
            if ($to && untrailingslashit('/' . ltrim((string) $from, '/')) === untrailingslashit('/' . ltrim($path, '/'))) {
                return mph_absolute_url($to);
            }
        }
    }

    // 4) Qualquer outro redirecionamento do site (outros plugins, regras do servidor):
    //    pergunta ao próprio WordPress com uma requisição HEAD sem seguir o redirecionamento.
    if (apply_filters('mph_probe_redirects', true, $path)) {
        $probe = mph_probe_redirect($path);
        if ($probe) return $probe;
    }
    return null;
}

function mph_probe_redirect($path) {
    $url = home_url($path);
    $res = wp_remote_head($url, array(
        'redirection' => 0,
        'timeout'     => 4,
        'sslverify'   => false,
        'headers'     => array('X-MPH-Probe' => '1'),
        'user-agent'  => 'MaterPrimeHeadless/1.1 (+redirect probe)',
    ));
    if (is_wp_error($res)) return null;
    $code = (int) wp_remote_retrieve_response_code($res);
    if (!in_array($code, array(301, 302, 307, 308), true)) return null;
    $loc = wp_remote_retrieve_header($res, 'location');
    if (is_array($loc)) $loc = end($loc);
    if (!$loc) return null;
    $abs = mph_absolute_url($loc);
    // Só redirecionamentos para outra página do mesmo site, ou para fora dele (ignora http->https e barra final)
    $home_host = wp_parse_url(home_url(), PHP_URL_HOST);
    $to_host   = wp_parse_url($abs, PHP_URL_HOST);
    $to_path   = untrailingslashit(wp_parse_url($abs, PHP_URL_PATH) ?: '/');
    if ($to_host === $home_host && $to_path === untrailingslashit($path ?: '/')) return null;
    // Ignora o redirecionamento do próprio plugin para o Next.js
    $front = mph_frontend_url();
    if ($front && strpos($abs, $front) === 0) return null;
    return $abs;
}

function mph_find_redirect($path) {
    global $wpdb;
    // Slug antigo (_wp_old_slug), como wp_old_slug_redirect()
    $slug = basename(untrailingslashit($path));
    if (!$slug) return null;
    $id = (int) $wpdb->get_var($wpdb->prepare(
        "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID
         WHERE m.meta_key = '_wp_old_slug' AND m.meta_value = %s AND p.post_status = 'publish' LIMIT 1",
        $slug
    ));
    if ($id) return get_permalink($id);

    // Palpite do próprio WordPress para URLs 404 (redirect_guess_404_permalink)
    if (function_exists('redirect_guess_404_permalink') && apply_filters('do_redirect_guess_404_permalink', true)) {
        global $wp_query;
        $prev = $wp_query;
        $wp_query = new WP_Query(array('name' => $slug, 'post_type' => 'any', 'posts_per_page' => 1));
        $wp_query->query_vars['name'] = $slug;
        $guess = redirect_guess_404_permalink();
        $wp_query = $prev;
        if ($guess) return $guess;
    }
    return null;
}

function mph_absolute_url($target) {
    if (preg_match('#^https?://#i', $target)) return $target;
    return home_url('/' . ltrim($target, '/'));
}

function mph_rest_paths() {
    mph_no_server_cache();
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


/**
 * Impede que plugins de cache (LiteSpeed, WP Rocket...) guardem as respostas do endpoint.
 * O cache das páginas fica no Next.js (ISR) e é limpo pela revalidação; um segundo cache aqui
 * entregaria conteúdo antigo ao Next mesmo depois de salvar no WordPress.
 */
function mph_no_server_cache() {
    do_action('litespeed_control_set_nocache', 'materprime headless');
    if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);
    if (!headers_sent()) {
        header('X-LiteSpeed-Cache-Control: no-cache');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    }
}

// Reforço para plugins de cache que decidem antes/depois do callback
add_filter('rest_pre_dispatch', function ($result, $server, $request) {
    if (strpos($request->get_route(), '/materprime/v1/') === 0) do_action('litespeed_control_set_nocache', 'materprime headless');
    return $result;
}, 0, 3);
add_filter('rest_post_dispatch', function ($response, $server, $request) {
    if ($response instanceof WP_REST_Response && strpos($request->get_route(), '/materprime/v1/') === 0) {
        do_action('litespeed_control_set_nocache', 'materprime headless');
        $response->header('X-LiteSpeed-Cache-Control', 'no-cache');
        $response->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }
    return $response;
}, 9999, 3);
