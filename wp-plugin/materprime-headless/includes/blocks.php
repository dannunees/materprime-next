<?php
if (!defined('ABSPATH')) exit;

/**
 * Coleta de dados dos componentes (template-parts) do tema.
 * Cada função reproduz as consultas do PHP original e devolve só os dados;
 * a marcação é gerada pelo Next.js (templates/*.ts).
 */

function mph_home_id() {
    return (int) get_option('page_on_front');
}

function mph_page_by_template($tpl) {
    $pages = get_pages(array('meta_key' => '_wp_page_template', 'meta_value' => $tpl, 'number' => 1, 'post_status' => 'publish'));
    return !empty($pages) ? (int) $pages[0]->ID : 0;
}

/** IDs de todas as descendentes publicadas de uma página. */
function mph_descendant_ids($root_id) {
    if (!$root_id) return array();
    $desc = get_pages(array('child_of' => $root_id, 'post_type' => 'page', 'post_status' => 'publish'));
    return wp_list_pluck($desc, 'ID');
}

function mph_query_summaries($args, $acf_keys = array(), $with = array()) {
    $q = new WP_Query($args);
    $out = array();
    global $post;
    while ($q->have_posts()) {
        $q->the_post();
        $s = mph_post_summary($post, $acf_keys);
        if (in_array('reading_time', $with, true) && function_exists('tt_reading_time')) $s['reading_time'] = tt_reading_time();
        if (in_array('excerpt20', $with, true)) $s['excerpt20'] = wp_trim_words(get_the_excerpt(), 20, '...');
        if (in_array('categories', $with, true)) {
            $s['categories'] = array_map(function ($c) { return array('name' => $c->name, 'link' => get_category_link($c->term_id), 'slug' => $c->slug); }, get_the_category());
        }
        $out[] = $s;
    }
    wp_reset_postdata();
    return $out;
}

/* ---------- componentes/avaliacoes*.php ---------- */
function mph_block_avaliacoes($place_id = null) {
    $opt = class_exists('RDTheme') ? RDTheme::$options : array();
    if ($place_id === null) $place_id = function_exists('get_field') ? get_field('google_place_id') : '';
    if (empty($place_id)) $place_id = $opt['google_place_id_clinica_1'] ?? '';
    $reviews = function_exists('get_google_reviews') ? get_google_reviews($place_id) : array();
    $home_id = mph_home_id();
    return array(
        'reviews'     => array_values(array_map(function ($r) {
            return array(
                'author_name' => $r['author_name'] ?? '',
                'rating'      => (int) ($r['rating'] ?? 0),
                'time'        => (int) ($r['time'] ?? 0),
                'date'        => !empty($r['time']) ? date('d/m/Y', (int) $r['time']) : '',
                'text'        => $r['text'] ?? '',
                'profile_photo_url' => $r['profile_photo_url'] ?? '',
                'relative_time_description' => $r['relative_time_description'] ?? '',
            );
        }, is_array($reviews) ? $reviews : array())),
        'depoimentos' => mph_acf_value('depoimentos_home', $home_id),
        'bg'          => mph_image(content_url('/uploads/2026/08/bg-avaliacoes.webp')),
        'place_id'    => $place_id,
    );
}

/* ---------- componentes/galeria.php ---------- */
function mph_block_galeria() {
    return array('clinica' => mph_acf_value('clinica_home', mph_home_id()));
}

/* ---------- componentes/cta-home.php / cta-2-home.php ---------- */
function mph_block_cta_home() {
    return array('cta' => mph_acf_value('cta_home_1', mph_home_id()));
}
function mph_block_cta2() {
    return array(
        'home'  => mph_acf_value('cta_home_2', mph_home_id()),
        'local' => function_exists('get_field') ? mph_acf_value('cta_rodape') : null,
    );
}

/* ---------- componentes/equipe.php ---------- */
function mph_block_equipe($args = array()) {
    $home_id = mph_home_id();
    $filtro_unidade = !empty($args['unidade']) ? $args['unidade'] : '';
    $esp_home = mph_acf_value('especialistas_home', $home_id);
    if (!empty($args['titulo']) || !empty($args['texto'])) {
        $esp_home = is_array($esp_home) ? $esp_home : array();
        if (!empty($args['titulo'])) $esp_home['titulo'] = $args['titulo'];
        if (!empty($args['texto']))  $esp_home['titulo_link'] = $args['texto'];
    }
    $labels = array(
        'reproducao_humana' => 'Especialistas em reprodução humana',
        'ginecologia'       => 'Outras especialidades médicas',
        'equipe'            => 'Equipe Assistencial',
    );
    $q = new WP_Query(array(
        'post_type' => 'page', 'posts_per_page' => -1, 'meta_key' => '_wp_page_template',
        'meta_value' => 'pagina-medicos.php', 'post_status' => 'publish', 'orderby' => 'menu_order title', 'order' => 'ASC',
    ));
    $medicos = array();
    $cats = array();
    while ($q->have_posts()) {
        $q->the_post();
        $pid = get_the_ID();
        $unidades_doc = get_field('unidade_de_atuacao', $pid);
        if ($filtro_unidade && (!is_array($unidades_doc) || !in_array($filtro_unidade, $unidades_doc))) continue;
        $slug_cat = get_field('categoria', $pid);
        $nome_cat = isset($labels[$slug_cat]) ? $labels[$slug_cat] : $slug_cat;
        if (!empty($nome_cat) && !in_array($nome_cat, $cats)) $cats[] = $nome_cat;
        $thumb_id = get_post_thumbnail_id($pid);
        $medicos[] = array(
            'titulo_especialista'    => get_the_title(),
            'subtitulo_especialista' => get_field('especialidade_cargo', $pid),
            'categoria_filtro'       => $nome_cat,
            'crm'                    => get_field('crm_medico', $pid),
            'unidade_atuacao'        => $unidades_doc,
            'link'                   => get_permalink(),
            'imagem'                 => $thumb_id ? mph_image($thumb_id) : null,
        );
    }
    wp_reset_postdata();
    $ordem = array('Especialistas em reprodução humana', 'Outras especialidades médicas', 'Equipe Assistencial');
    $cats = array_unique($cats);
    $cats = array_values(array_merge(array_intersect($ordem, $cats), array_diff($cats, $ordem)));
    return array('esp_home' => $esp_home, 'medicos' => $medicos, 'categorias' => $cats);
}

/* ---------- componentes/programas.php ---------- */
function mph_block_programas() {
    $sobre_id = mph_page_by_template('page-sobre.php') ?: get_the_ID();
    $titulo = get_field('titulo_programas_clinica', $sobre_id) ?: 'Programas da Mater Prime';
    $programas = array();
    for ($i = 1; $i <= 4; $i++) {
        $prog = get_field("programa_mater_$i", $sobre_id);
        if (!empty($prog) && !empty($prog['titulo'])) {
            $img = null;
            if (!empty($prog['imagem'])) {
                $img = is_numeric($prog['imagem']) ? mph_image((int) $prog['imagem']) : mph_image($prog['imagem']);
            }
            $programas[] = array(
                'id'          => 'prog-tab-' . $i,
                'titulo'      => $prog['titulo'],
                'texto'       => $prog['texto'] ?? '',
                'imagem'      => $img,
                'titulo_link' => !empty($prog['titulo_link']) ? $prog['titulo_link'] : 'Saiba mais',
                'link'        => !empty($prog['link']) ? $prog['link'] : '#',
            );
        }
    }
    return array('titulo' => $titulo, 'programas' => $programas);
}

/* ---------- front-page.php: tratamentos ---------- */
function mph_block_tratamentos_home() {
    $parent = mph_page_by_template('page-tratamentos.php');
    $ids = mph_descendant_ids($parent);
    if (empty($ids)) return array('items' => array());
    return array('items' => mph_query_summaries(array(
        'post_type' => 'page', 'post__in' => $ids, 'posts_per_page' => 9, 'post_status' => 'publish',
        'orderby' => 'menu_order title', 'order' => 'ASC',
    ), array('titulo_alternativo_tratamentos_home')));
}

/* ---------- front-page.php: blog (mais lidos GA4) ---------- */
function mph_block_blog_home() {
    $dados = get_option('materprime_mais_lidos_ga4', array());
    $ids = array();
    if (!empty($dados['posts']) && is_array($dados['posts'])) {
        foreach ($dados['posts'] as $item) if (!empty($item['post_id'])) $ids[] = intval($item['post_id']);
    }
    $ids = array_slice(array_values(array_unique(array_filter($ids))), 0, 4);
    $args = !empty($ids)
        ? array('post_type' => 'post', 'post_status' => 'publish', 'posts_per_page' => 4, 'post__in' => $ids, 'orderby' => 'post__in', 'ignore_sticky_posts' => 1)
        : array('post_type' => 'post', 'post_status' => 'publish', 'posts_per_page' => 4, 'ignore_sticky_posts' => 1);
    return array('items' => mph_query_summaries($args, array(), array('reading_time', 'excerpt20')));
}

/* ---------- page.php / pagina-medicos.php: carrossel de relacionadas ---------- */
function mph_block_relacionadas($post_id, $limit = 9) {
    $ancestors = get_post_ancestors($post_id);
    $root = !empty($ancestors) ? end($ancestors) : $post_id;
    $parent_title = get_the_title($root);
    $ids = mph_descendant_ids($root);
    $items = array();
    if (!empty($ids)) {
        $items = mph_query_summaries(array(
            'post_type' => 'page', 'post__in' => $ids, 'posts_per_page' => $limit, 'post_status' => 'publish',
            'orderby' => 'menu_order title', 'order' => 'ASC', 'post__not_in' => array($post_id),
        ), array('titulo_alternativo_tratamentos_home', 'imagem_tratamentos_home'));
    }
    return array('root_id' => $root, 'parent_title' => $parent_title, 'items' => $items);
}

/* ---------- sidebar.php ---------- */
function mph_block_sidebar($post_id) {
    $items = array();
    $titulo = '';
    $ver_mais = 'Ver mais';
    if (is_singular('post')) {
        $titulo = 'Categorias';
        $ver_mais = 'Ver todas as categorias';
        $categorias = get_categories(array('orderby' => 'count', 'order' => 'DESC', 'hide_empty' => true));
        $primary = 0;
        $post_cats = get_the_category($post_id);
        if (!empty($post_cats)) {
            $yoast = get_post_meta($post_id, '_yoast_wpseo_primary_category', true);
            $primary = $yoast ? (int) $yoast : $post_cats[0]->term_id;
        }
        $principal = array();
        $outras = array();
        foreach ($categorias as $c) {
            if ($c->term_id == $primary) $principal[] = $c; else $outras[] = $c;
        }
        foreach (array_merge($principal, $outras) as $c) {
            $items[] = array('titulo' => $c->name . ' (' . $c->count . ')', 'link' => get_category_link($c->term_id), 'active' => ($c->term_id == $primary));
        }
    } else {
        $ancestors = get_post_ancestors($post_id);
        $root = !empty($ancestors) ? end($ancestors) : $post_id;
        $titulo = get_the_title($root);
        $ver_mais = 'Ver mais ' . $titulo;
        $ids = mph_descendant_ids($root);
        if (!empty($ids)) {
            foreach (mph_query_summaries(array(
                'post_type' => 'page', 'post__in' => $ids, 'posts_per_page' => -1, 'post_status' => 'publish',
                'orderby' => 'menu_order title', 'order' => 'ASC', 'post__not_in' => array($post_id),
            ), array('titulo_alternativo_tratamentos_home')) as $s) {
                $alt = $s['acf']['titulo_alternativo_tratamentos_home'] ?? '';
                $items[] = array('titulo' => !empty($alt) ? $alt : $s['title'], 'link' => $s['link'], 'active' => false);
            }
        }
    }
    $opt = class_exists('RDTheme') ? RDTheme::$options : array();
    return array(
        'titulo'   => $titulo,
        'ver_mais' => $ver_mais,
        'items'    => $items,
        'foto'     => mph_image(!empty($opt['medico_foto']['id']) ? (int) $opt['medico_foto']['id'] : (!empty($opt['medico_foto']['url']) ? $opt['medico_foto']['url'] : 'https://materprime.com.br/wp-content/uploads/2026/08/dr-rodrigo.webp')),
    );
}

/* ---------- banner/content*.php ---------- */
function mph_block_banner_interno() {
    // fundo padrão das internas (materprime_bg_interno_img) com e sem prioridade
    $data = function_exists('materprime_bg_interno_data') ? materprime_bg_interno_data() : null;
    return array(
        'bg'              => $data,
        'featured_is_lcp' => function_exists('materprime_featured_is_lcp') ? (bool) materprime_featured_is_lcp() : false,
    );
}
