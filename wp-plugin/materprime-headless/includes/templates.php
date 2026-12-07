<?php
if (!defined('ABSPATH')) exit;

/**
 * Quais dados cada template do tema precisa.
 * A chave é o nome do arquivo de template que o WordPress escolheria (hierarquia normal).
 */
function mph_blocks_for_template($template, $post) {
    $pid = $post ? (int) $post['ID'] : (get_post() ? get_the_ID() : 0);
    $b = array();
    try {
        switch ($template) {
            case 'front-page.php':
                $b['avaliacoes']       = mph_block_avaliacoes();
                $b['galeria']          = mph_block_galeria();
                $b['cta_home']         = mph_block_cta_home();
                $b['equipe']           = mph_block_equipe();
                $b['tratamentos_home'] = mph_block_tratamentos_home();
                $b['blog_home']        = mph_block_blog_home();
                $b['cta2']             = mph_block_cta2();
                break;

            case 'page.php':
                $b['banner_interno'] = mph_block_banner_interno();
                $b['sidebar']        = mph_block_sidebar($pid);
                $b['relacionadas']   = mph_block_relacionadas($pid);
                $b['cta2']           = mph_block_cta2();
                break;

            case 'single.php':
                $b['banner_interno'] = mph_block_banner_interno();
                $b['sidebar']        = mph_block_sidebar($pid);
                $b['relacionados']   = mph_block_relacionados_post($pid);
                $b['cta2']           = mph_block_cta2();
                break;

            case 'index.php':
            case 'search.php':
            case 'archive.php':
            case 'category.php':
            case 'tag.php':
            case 'home.php':
                $b['banner_interno'] = mph_block_banner_interno();
                $b['loop']           = mph_block_loop();
                $b['sidebar']        = mph_block_sidebar(get_post() ? get_the_ID() : 0);
                $b['cta2']           = mph_block_cta2();
                break;

            case '404.php':
                $b['banner_interno'] = mph_block_banner_interno();
                $b['cta2']           = mph_block_cta2();
                break;

            case 'page-politica-de-privacidade.php':
                $b['banner_interno'] = mph_block_banner_interno();
                break;

            default:
                if (function_exists('mph_blocks_extra')) {
                    $b = mph_blocks_extra($template, $pid, $post);
                }
        }
    } catch (Throwable $e) {
        $b['__error'] = $e->getMessage();
    }
    return $b ?: new stdClass();
}

/** Loop principal (index.php / search.php). */
function mph_block_loop() {
    global $wp_query, $post;
    $items = array();
    $first_acf = array();
    $first_title = '';
    if (!empty($wp_query->posts)) {
        $first = $wp_query->posts[0];
        $first_title = get_the_title($first);
        $first_acf = array(
            'banner_inicial'                 => mph_acf_value('banner_inicial', $first->ID),
            'titulo_da_pagina_persoanlizado' => function_exists('get_field') ? get_field('titulo_da_pagina_persoanlizado', $first->ID) : '',
            'title_banner_interns'           => function_exists('get_field') ? get_field('title_banner_interns', $first->ID) : '',
        );
    }
    foreach ($wp_query->posts as $p) {
        $post = $p;
        setup_postdata($p);
        $s = mph_post_summary($p);
        $s['reading_time'] = function_exists('tt_reading_time') ? tt_reading_time() : '';
        $s['excerpt130'] = function_exists('get_excerpt') ? get_excerpt(130) : '';
        $items[] = $s;
    }
    wp_reset_postdata();
    if (!empty($wp_query->posts)) {
        $post = $wp_query->posts[0];
        setup_postdata($post);
    }
    $pagination = class_exists('RDTheme_Helper') ? mph_capture(array('RDTheme_Helper', 'pagination')) : '';
    return array('items' => $items, 'first_acf' => $first_acf, 'first_title' => $first_title, 'pagination' => $pagination);
}

/** single.php: últimos posts da mesma categoria. */
function mph_block_relacionados_post($post_id) {
    $cats = get_the_category($post_id);
    $cat_id = !empty($cats) ? $cats[0]->term_id : 0;
    $cat_name = !empty($cats) ? $cats[0]->name : 'Outros';
    $items = array();
    if ($cat_id) {
        $q = new WP_Query(array('post_type' => 'post', 'cat' => $cat_id, 'post__not_in' => array($post_id), 'posts_per_page' => 5, 'orderby' => 'date'));
        global $post;
        while ($q->have_posts()) {
            $q->the_post();
            $s = mph_post_summary($post);
            $s['reading_time'] = function_exists('tt_reading_time') ? tt_reading_time() : '';
            $s['excerpt110'] = function_exists('get_excerpt') ? get_excerpt(110) : '';
            $items[] = $s;
        }
        wp_reset_postdata();
    }
    return array('cat_name' => $cat_name, 'items' => $items);
}
