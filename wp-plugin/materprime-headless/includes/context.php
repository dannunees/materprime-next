<?php
if (!defined('ABSPATH')) exit;

/**
 * Resolve uma URL do site exatamente como o WordPress faria numa visita normal:
 * monta a query principal (is_page(), is_single(), get_the_ID()... passam a funcionar),
 * descobre o arquivo de template pela hierarquia do tema e prepara o post global.
 */
function mph_setup_request($path, $params = array()) {
    global $wp, $wp_query, $wp_the_query, $post;

    $path = '/' . ltrim((string) $path, '/');
    $home_path = (string) parse_url(home_url('/'), PHP_URL_PATH);
    $full_path = rtrim($home_path, '/') . $path;

    $qs = $params ? '?' . http_build_query($params) : '';
    $_SERVER['REQUEST_URI'] = $full_path . $qs;
    $_SERVER['QUERY_STRING'] = ltrim($qs, '?');
    $_SERVER['PATH_INFO'] = '';
    unset($_SERVER['PATH_INFO']);
    $_GET = $params;
    $_REQUEST = $params;

    // Novo objeto WP herdando as query vars registradas no init (CPTs, taxonomias, plugins)
    $base_wp = $wp instanceof WP ? $wp : null;
    $wp = new WP();
    if ($base_wp) {
        $wp->public_query_vars = $base_wp->public_query_vars;
        $wp->private_query_vars = $base_wp->private_query_vars;
    }
    $wp->parse_request();
    $wp->build_query_string();

    // A query principal é montada num objeto novo e só depois vira a "main query":
    // dentro de uma requisição REST o WordPress (6.5+) nunca marca a main query como is_home,
    // o que quebraria a detecção da página inicial e das listagens.
    $q = new WP_Query();
    $q->query($wp->query_vars);
    $GLOBALS['wp_the_query'] = $q;
    $GLOBALS['wp_query'] = $q;
    $wp_the_query = $q;
    $wp_query = $q;
    $wp->register_globals();

    $status = 200;
    if ($wp_query->is_404()) {
        $status = 404;
    } elseif (empty($wp_query->posts)) {
        $paged = (int) get_query_var('paged');
        if ($wp_query->is_singular()) {
            $status = 404;
        } elseif ($paged > 1) {
            $status = 404;
        } elseif (($wp_query->is_tag() || $wp_query->is_category() || $wp_query->is_tax() || $wp_query->is_author() || $wp_query->is_post_type_archive()) && !get_queried_object()) {
            $status = 404;
        }
    }
    if ($status === 404 && !$wp_query->is_404()) {
        $wp_query->set_404();
    }

    // Status de publicação: só conteúdo público é renderizado
    if ($status === 200 && $wp_query->is_singular()) {
        $p = $wp_query->post;
        if (!$p || get_post_status($p) !== 'publish' || post_password_required($p)) {
            $status = 404;
            $wp_query->set_404();
        }
    }

    if ($status === 200 && $wp_query->is_singular() && $wp_query->post) {
        $post = $wp_query->post;
        $GLOBALS['post'] = $post;
        setup_postdata($post);
    }

    // Variáveis do tema (layout, header etc.) normalmente definidas no template_redirect
    if (function_exists('rdtheme_template_vars')) {
        rdtheme_template_vars();
    }

    return $status;
}

/** Hierarquia de templates (cópia da lógica do wp-includes/template-loader.php). */
function mph_resolve_template() {
    $tag_templates = array(
        'is_embed'             => 'get_embed_template',
        'is_404'               => 'get_404_template',
        'is_search'            => 'get_search_template',
        'is_front_page'        => 'get_front_page_template',
        'is_home'              => 'get_home_template',
        'is_privacy_policy'    => 'get_privacy_policy_template',
        'is_post_type_archive' => 'get_post_type_archive_template',
        'is_tax'               => 'get_taxonomy_template',
        'is_attachment'        => 'get_attachment_template',
        'is_single'            => 'get_single_template',
        'is_page'              => 'get_page_template',
        'is_singular'          => 'get_singular_template',
        'is_category'          => 'get_category_template',
        'is_tag'               => 'get_tag_template',
        'is_author'            => 'get_author_template',
        'is_date'              => 'get_date_template',
        'is_archive'           => 'get_archive_template',
    );
    $template = false;
    foreach ($tag_templates as $tag => $getter) {
        if (call_user_func($tag)) {
            $template = call_user_func($getter);
        }
        if ($template) break;
    }
    if (!$template) $template = get_index_template();
    $template = apply_filters('template_include', $template);
    return $template ? basename($template) : 'index.php';
}

/** Templates que ativam o header transparente (RDTheme::$tr_header = "on"). */
function mph_tr_header_templates() {
    return array(
        'front-page.php', 'index.php', 'page-agendar-primeira-consulta.php', 'page-fertilizando-sonhos.php',
        'page-imprensa.php', 'page-linktree-dr-rafael-portela.php', 'page-linktree-mater-preserva.php',
        'page-linktree-dr-rodrigo-rosa.php', 'page-linktree.php', 'page-materiais-gratuitos.php',
        'page-politica-de-privacidade.php', 'page-sobre.php', 'page-tratamentos.php', 'page-telemedicina.php',
        'page.php', 'page-unidades.php', 'pagina-mater-preserva.php', 'search.php', 'pagina-medicos.php',
        'single.php', 'single-regiao.php',
    );
}

/** Dados do post corrente (singular). */
function mph_current_post() {
    if (!is_singular()) return null;
    $p = get_post();
    if (!$p) return null;
    $thumb_id = get_post_thumbnail_id($p);
    $author_id = (int) $p->post_author;
    return array(
        'ID'            => $p->ID,
        'title'         => get_the_title($p),
        'slug'          => $p->post_name,
        'type'          => $p->post_type,
        'link'          => get_permalink($p),
        'content'       => mph_the_content($p),
        'excerpt'       => get_the_excerpt($p),
        'date'          => get_the_date('d/m/Y', $p),
        'date_iso'      => get_the_date('c', $p),
        'modified'      => get_the_modified_date('d/m/Y', $p),
        'modified_iso'  => get_the_modified_date('c', $p),
        'author'        => get_the_author_meta('display_name', $author_id),
        'author_link'   => get_author_posts_url($author_id),
        'thumb'         => $thumb_id ? mph_image($thumb_id) : null,
        'thumb_caption' => $thumb_id ? (string) get_post_field('post_excerpt', $thumb_id) : '',
        'parent'        => (int) $p->post_parent,
        'template'      => get_page_template_slug($p),
        'reading_time'  => function_exists('tt_reading_time') ? tt_reading_time() : '',
    );
}

/** Menus renderizados (mesma marcação do wp_nav_menu do tema). */
function mph_menus() {
    $out = array();
    if (!class_exists('RDTheme_Helper')) return $out;
    $map = array(
        'primary'        => 'nav_menu_args',
        'footer'         => 'nav_footer_menu_args',
        'mater_preserva' => 'nav_mater_preserva_menu_args',
        'regiao'         => 'nav_regiao_menu_args',
    );
    foreach ($map as $key => $method) {
        $args = call_user_func(array('RDTheme_Helper', $method));
        $args['echo'] = false;
        $out[$key] = (string) wp_nav_menu($args);
    }
    return $out;
}

/** Breadcrumb do Yoast (conteúdo interno, sem o <p>). */
function mph_breadcrumb_inner() {
    if (!function_exists('yoast_breadcrumb')) return null;
    return (string) yoast_breadcrumb('', '', false);
}

/** Cabeçalho SEO do Yoast (já com o schema customizado do tema). */
function mph_seo() {
    $out = array('head' => '', 'json' => null);
    if (!function_exists('YoastSEO')) return $out;
    try {
        $meta = YoastSEO()->meta->for_current_page();
        if ($meta) {
            $out['json'] = $meta->get_head()->json ?? null;
            $out['head'] = (string) ($meta->get_head()->html ?? '');
        }
    } catch (Throwable $e) {
        // sem Yoast disponível para esta URL
    }
    return $out;
}

/** Extras de <head> que o tema imprimia (rel prev/next, schema de vídeos dos shortcodes). */
function mph_head_extras() {
    $html = '';
    if (function_exists('adicionar_rel_next_prev_head')) $html .= mph_capture('adicionar_rel_next_prev_head');
    if (function_exists('insert_video_structered_data')) $html .= mph_capture('insert_video_structered_data');
    return $html;
}
