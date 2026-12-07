<?php
if (!defined('ABSPATH')) exit;

/**
 * Blocos dos templates de página específicos (page-*.php, pagina-*.php, single-regiao.php, template-regionais-v2.php).
 * Cada template registra uma função em $GLOBALS['mph_template_blocks'].
 */
$GLOBALS['mph_template_blocks'] = $GLOBALS['mph_template_blocks'] ?? array();

function mph_register_template_blocks($templates, $cb) {
    foreach ((array) $templates as $t) $GLOBALS['mph_template_blocks'][$t] = $cb;
}

function mph_blocks_extra($template, $pid, $post) {
    if (isset($GLOBALS['mph_template_blocks'][$template])) {
        return call_user_func($GLOBALS['mph_template_blocks'][$template], $pid, $post, $template);
    }
    // Templates sem arquivo próprio caem no page.php / single.php
    return array(
        'banner_interno' => mph_block_banner_interno(),
        'sidebar'        => mph_block_sidebar($pid),
        'relacionadas'   => mph_block_relacionadas($pid),
        'cta2'           => mph_block_cta2(),
    );
}

/** Avaliações sem fallback para a clínica (avaliacoes-sidebar.php / avaliacoes-regiao.php / avaliacoes-unidades.php). */
function mph_block_reviews_only($place_id) {
    $reviews = function_exists('get_google_reviews') ? get_google_reviews($place_id) : array();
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
        'depoimentos' => mph_acf_value('depoimentos_home', mph_home_id()),
    );
}

/**
 * Vídeos de uma playlist do YouTube (com o mesmo cache em transients usado pelo tema).
 * $variant 'sobre' = page-sobre.php (chave yt_playlist_ID) | 'canal' = playlist-youtube.php (chave yt_pl_v2_md5)
 */
function mph_youtube_playlist($link, $variant = 'canal') {
    $playlist_id = '';
    if (!empty($link)) {
        if (preg_match('/list=([a-zA-Z0-9_-]+)/', $link, $m)) $playlist_id = $m[1];
        else $playlist_id = trim($link);
    }
    if (!$playlist_id) return array('playlist_id' => '', 'videos' => array());
    $api_key = class_exists('RDTheme') ? (RDTheme::$options['youtube_api_key'] ?? '') : '';
    $key = $variant === 'sobre' ? 'yt_playlist_' . $playlist_id : 'yt_pl_v2_' . md5($playlist_id);
    $videos = get_transient($key);
    if ((false === $videos || empty($videos)) && false === get_transient($key . '_f')) {
        $videos = array();
        $url = "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=10&playlistId={$playlist_id}&key={$api_key}";
        $response = wp_remote_get($url, array('timeout' => 5));
        if (!is_wp_error($response)) {
            $data = json_decode(wp_remote_retrieve_body($response), true);
            foreach (($data['items'] ?? array()) as $item) {
                $sn = $item['snippet'];
                $vid = $sn['resourceId']['videoId'] ?? '';
                if ($variant !== 'sobre' && (empty($vid) || $sn['title'] === 'Private video' || $sn['title'] === 'Deleted video')) continue;
                $thumb = $sn['thumbnails']['maxres']['url'] ?? $sn['thumbnails']['high']['url'] ?? $sn['thumbnails']['medium']['url'] ?? '';
                $videos[] = array('id' => $vid, 'title' => $sn['title'], 'thumb' => $thumb);
            }
            if (!empty($videos)) {
                set_transient($key, $videos, 12 * HOUR_IN_SECONDS);
                set_transient($key . '_b', $videos, 30 * DAY_IN_SECONDS);
            }
        }
        if (empty($videos)) set_transient($key . '_f', 1, 30 * MINUTE_IN_SECONDS);
    }
    if (empty($videos)) {
        $b = get_transient($key . '_b');
        if (!empty($b)) $videos = $b;
    }
    return array('playlist_id' => $playlist_id, 'videos' => is_array($videos) ? array_values($videos) : array());
}

/** componentes/playlist-youtube.php (campos do post corrente) */
function mph_block_playlist_youtube() {
    $pl = mph_youtube_playlist(get_field('sobre_canal_playlist'), 'canal');
    $pl['titulo'] = get_field('sobre_canal_titulo');
    $pl['subtitulo'] = get_field('sobre_canal_subtitulo');
    return $pl;
}

/* ---------- page-tratamentos.php ---------- */
mph_register_template_blocks('page-tratamentos.php', function ($pid) {
    $pai = get_page_by_path('tratamentos') ?: get_page_by_path('tratamento');
    $pai_id = $pai ? $pai->ID : 0;
    return array(
        'banner_interno'      => mph_block_banner_interno(),
        'tratamentos_filhas'  => array('items' => mph_query_summaries(array(
            'post_type' => 'page', 'post_parent' => $pai_id, 'posts_per_page' => -1, 'post_status' => 'publish',
            'orderby' => 'menu_order title', 'order' => 'ASC',
        ), array('titulo_alternativo_tratamentos_home'))),
        'cta2'                => mph_block_cta2(),
    );
});

/* ---------- page-telemedicina.php ---------- */
mph_register_template_blocks('page-telemedicina.php', function () {
    return array('cta2' => mph_block_cta2());
});

/* ---------- page-sobre.php ---------- */
mph_register_template_blocks('page-sobre.php', function ($pid) {
    return array(
        'banner_interno'     => mph_block_banner_interno(),
        'galeria'            => mph_block_galeria(),
        'avaliacoes_sidebar' => mph_block_reviews_only(get_field('google_place_id')),
        'cta_home'           => mph_block_cta_home(),
        'conexoes'           => mph_youtube_playlist(get_field('sobre_conexoes_playlist'), 'sobre'),
        'equipe'             => mph_block_equipe(),
        'programas'          => mph_block_programas(),
        'instagram_feed'     => do_shortcode('[instagram_feed quantidade="4"]'),
        'playlist_youtube'   => mph_block_playlist_youtube(),
        'cta2'               => mph_block_cta2(),
    );
});

/* ---------- page-unidades.php ---------- */
mph_register_template_blocks('page-unidades.php', function ($pid) {
    $post = get_post($pid);
    $slug = $post ? $post->post_name : '';
    $u_id = '1';
    if (strpos($slug, 'sp') !== false) $u_id = '1';
    elseif (strpos($slug, 'nordeste') !== false) $u_id = '2';
    elseif (strpos($slug, 'sorocaba') !== false) $u_id = '3';
    $opt = class_exists('RDTheme') ? RDTheme::$options : array();
    $gnm = !empty($opt['google_place_id_clinica_' . $u_id]) ? $opt['google_place_id_clinica_' . $u_id] : '';

    // equipe-unidades.php
    $key = '';
    if (strpos($slug, 'sp') !== false) $key = 'sao_paulo';
    elseif (strpos($slug, 'sorocaba') !== false) $key = 'sorocaba';
    elseif (strpos($slug, 'nordeste') !== false || strpos($slug, 'natal') !== false) $key = 'nordeste';
    $equipe = $key ? mph_block_equipe(array('unidade' => $key)) : array('medicos' => array(), 'categorias' => array());

    // Tratamentos da unidade
    $pai = get_page_by_path('tratamentos') ?: get_page_by_path('tratamento');
    $ids = mph_descendant_ids($pai ? $pai->ID : 0);
    $trat = array();
    if (!empty($ids)) {
        $args = array('post_type' => 'page', 'post__in' => $ids, 'posts_per_page' => 9, 'post_status' => 'publish', 'orderby' => 'menu_order title', 'order' => 'ASC');
        $sel = get_field('unidades_tratamentos', $pid);
        if (!empty($sel) && $sel !== 'Padrão') {
            $args['meta_query'] = array(
                'relation' => 'OR',
                array('key' => 'unidades_tratamentos', 'value' => $sel, 'compare' => 'LIKE'),
                array('key' => 'unidades_tratamentos', 'value' => 'Padrão', 'compare' => '='),
                array('key' => 'unidades_tratamentos', 'compare' => 'NOT EXISTS'),
            );
        }
        $trat = mph_query_summaries($args, array('titulo_alternativo_tratamentos_home', 'imagem_tratamentos_home'));
    }
    return array(
        'avaliacoes_unidades' => mph_block_reviews_only($gnm),
        'equipe_unidades'     => $equipe,
        'programas'           => mph_block_programas(),
        'playlist_youtube'    => mph_block_playlist_youtube(),
        'tratamentos_unidade' => array('items' => $trat),
        'cta2'                => mph_block_cta2(),
    );
});

/* ---------- pagina-medicos.php ---------- */
mph_register_template_blocks('pagina-medicos.php', function ($pid) {
    $valor = get_field('unidade_de_atuacao', $pid);
    $obj = get_field_object('unidade_de_atuacao', $pid);
    $medico_unidade = '';
    if (!empty($valor)) {
        $slug = is_array($valor) ? $valor[0] : $valor;
        if ($slug !== 'padrao') {
            $medico_unidade = !empty($obj['choices'][$slug]) ? $obj['choices'][$slug] : $slug;
        }
    }
    $gnm = get_field('google_place_id', $pid);

    // Tratamentos (filhas diretas da página com o modelo page-tratamentos.php) filtrados pela unidade
    $parent_id = mph_page_by_template_any('page-tratamentos.php');
    $trat = array();
    $nome_unidade = 'São Paulo';
    if ($parent_id) {
        $raw = $valor;
        $u_slug = '';
        if (is_array($raw)) {
            if (isset($raw['value'])) { $u_slug = $raw['value']; $nome_unidade = $raw['label']; }
            elseif (isset($raw[0])) { $u_slug = is_array($raw[0]) && isset($raw[0]['value']) ? $raw[0]['value'] : $raw[0]; }
        } else {
            $u_slug = (string) $raw;
        }
        $mapa = array('sao_paulo' => 'São Paulo', 'nordeste' => 'Nordeste', 'sorocaba' => 'Sorocaba', 'padrao' => 'São Paulo');
        if (!empty($u_slug) && isset($mapa[$u_slug]) && (!is_array($raw) || !isset($raw['label']))) $nome_unidade = $mapa[$u_slug];
        $args = array('post_type' => 'page', 'post_parent' => $parent_id, 'posts_per_page' => -1, 'post_status' => 'publish', 'orderby' => 'menu_order title', 'order' => 'ASC');
        if (!empty($u_slug) && $u_slug !== 'padrao') {
            $args['meta_query'] = array(
                'relation' => 'OR',
                array('key' => 'unidades_tratamentos', 'value' => $u_slug, 'compare' => 'LIKE'),
                array('key' => 'unidades_tratamentos', 'value' => 'padrao', 'compare' => 'LIKE'),
                array('key' => 'unidades_tratamentos', 'compare' => 'NOT EXISTS'),
            );
        }
        $trat = mph_query_summaries($args, array('titulo_alternativo_tratamentos_home', 'imagem_tratamentos_home'));
    }
    return array(
        'banner_interno'   => mph_block_banner_interno(),
        'medico_unidade'   => $medico_unidade,
        'reviews'          => !empty($gnm) ? mph_block_reviews_only($gnm) : array('reviews' => array()),
        'playlist_youtube' => mph_block_playlist_youtube(),
        'tratamentos'      => array('items' => $trat, 'nome_unidade' => $nome_unidade),
        'instagram_feed'   => do_shortcode('[instagram_feed quantidade="4"]'),
        'cta2'             => mph_block_cta2(),
    );
});

/** get_pages por modelo sem filtrar status (igual ao pagina-medicos.php). */
function mph_page_by_template_any($tpl) {
    $pages = get_pages(array('meta_key' => '_wp_page_template', 'meta_value' => $tpl, 'number' => 1));
    return !empty($pages) ? (int) $pages[0]->ID : 0;
}

/* ---------- page-imprensa.php ---------- */
mph_register_template_blocks('page-imprensa.php', function ($pid) {
    $q = new WP_Query(array('post_type' => 'imprensa', 'posts_per_page' => -1, 'post_status' => 'publish', 'orderby' => 'date', 'order' => 'DESC'));
    $destaques = array();
    $todas = array();
    $anos = array();
    $meses = array();
    $veiculos = array();
    $meses_nome = array(1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março', 4 => 'Abril', 5 => 'Maio', 6 => 'Junho', 7 => 'Julho', 8 => 'Agosto', 9 => 'Setembro', 10 => 'Outubro', 11 => 'Novembro', 12 => 'Dezembro');
    while ($q->have_posts()) {
        $q->the_post();
        $id = get_the_ID();
        $terms = wp_get_post_terms($id, 'veiculo');
        $v_nome = !empty($terms) && !is_wp_error($terms) ? $terms[0]->name : 'Na Mídia';
        $v_slug = !empty($terms) && !is_wp_error($terms) ? $terms[0]->slug : 'outros';
        $mes = get_the_date('n');
        $ano = get_the_date('Y');
        $link = get_field('link_externo', $id);
        $m = array(
            'titulo' => get_the_title(), 'link' => $link ?: '#', 'veiculo_nome' => $v_nome, 'veiculo_slug' => $v_slug,
            'data' => get_the_date('d/m/Y'), 'mes' => $mes, 'ano' => $ano,
            'imagem' => get_the_post_thumbnail_url($id, 'medium_large'),
        );
        $todas[] = $m;
        if (get_field('destaque_carrossel', $id)) $destaques[] = $m;
        if (!in_array($ano, $anos)) $anos[] = $ano;
        if (!isset($meses[$mes])) $meses[$mes] = $meses_nome[(int) $mes];
        if (!isset($veiculos[$v_slug])) $veiculos[$v_slug] = $v_nome;
    }
    wp_reset_postdata();
    rsort($anos);
    ksort($meses);
    asort($veiculos);
    $meses_list = array();
    foreach ($meses as $n => $nome) $meses_list[] = array('num' => (string) $n, 'nome' => $nome);
    $veic_list = array();
    foreach ($veiculos as $s => $nome) $veic_list[] = array('slug' => (string) $s, 'nome' => $nome);
    return array(
        'imprensa' => array('destaques' => $destaques, 'todas' => $todas, 'filtros' => array('anos' => array_values($anos), 'meses' => $meses_list, 'veiculos' => $veic_list)),
        'cta2'     => mph_block_cta2(),
    );
});

/* ---------- page-fertilizando-sonhos.php ---------- */
mph_register_template_blocks('page-fertilizando-sonhos.php', function ($pid) {
    $q = new WP_Query(array(
        'post_type' => 'page', 'posts_per_page' => -1,
        'meta_query' => array('relation' => 'AND',
            array('key' => '_wp_page_template', 'value' => 'pagina-medicos.php'),
            array('key' => 'texto', 'value' => '', 'compare' => '!='),
        ),
    ));
    usort($q->posts, function ($a, $b) {
        $ua = get_field('unidade_de_atuacao', $a->ID) ?: array();
        $ub = get_field('unidade_de_atuacao', $b->ID) ?: array();
        return (in_array('sao_paulo', (array) $ub) ? 1 : 0) - (in_array('sao_paulo', (array) $ua) ? 1 : 0);
    });
    $items = array();
    foreach ($q->posts as $p) {
        $s = mph_post_summary($p, array('crm_medico', 'texto'));
        $u = get_field('unidade_de_atuacao', $p->ID);
        $u_txt = is_array($u) ? implode(', ', $u) : '';
        $tf = get_the_title($p);
        if (!empty($u_txt)) $tf .= ' | ' . str_replace(array('sao_paulo', 'sorocaba', 'nordeste'), array('São Paulo', 'Sorocaba', 'Nordeste'), $u_txt);
        $s['titulo_formatado'] = $tf;
        $items[] = $s;
    }
    return array('fs_medicos' => array('items' => $items), 'cta2' => mph_block_cta2());
});

/* ---------- page-calendario.php ---------- */
mph_register_template_blocks('page-calendario.php', function () {
    return array('cta2' => mph_block_cta2());
});

/* ---------- page-linktree*.php ---------- */
function mph_img_dims_of($url) {
    if (empty($url)) return null;
    $img = mph_image($url);
    $w = $img ? (int) $img['width'] : 0;
    $h = $img ? (int) $img['height'] : 0;
    if ((!$w || !$h) && function_exists('materprime_img_dims_attr')) {
        $attr = materprime_img_dims_attr($url);
        if (preg_match('~width="(\d+)" height="(\d+)"~', $attr, $m)) { $w = (int) $m[1]; $h = (int) $m[2]; }
    }
    return array('url' => $url, 'width' => $w, 'height' => $h);
}

function mph_block_linktree($template, $pid) {
    $title = get_the_title($pid);
    $nome = trim(str_ireplace('Linktree', '', $title));
    if ($template === 'page-linktree-dr-rafael-portela.php' && empty($nome)) $nome = 'Dr. Rafael Portela';
    $foto = '';
    $playlist = '';
    $unidade = null;
    if (!empty($nome)) {
        $q = new WP_Query(array('post_type' => 'page', 'title' => $nome, 'posts_per_page' => 1, 'post_status' => 'publish'));
        if ($q->have_posts()) {
            $q->the_post();
            $tid = get_the_ID();
            $foto = get_the_post_thumbnail_url($tid, 'full');
            $playlist = get_field('sobre_canal_playlist', $tid);
            $unidade = get_field('unidade_de_atuacao', $tid);
            wp_reset_postdata();
        }
    }
    $slug = get_post_field('post_name', $pid);
    $lt_foto = function_exists('materprime_linktree_foto') ? materprime_linktree_foto($slug) : '';
    switch ($template) {
        case 'page-linktree.php':
            if (empty($foto)) $foto = get_the_post_thumbnail_url($pid, 'full');
            if ($lt_foto) $foto = $lt_foto;
            break;
        case 'page-linktree-dr-rodrigo-rosa.php':
            if ($lt_foto) $foto = $lt_foto;
            break;
        case 'page-linktree-mater-preserva.php':
            if (empty($foto)) $foto = get_the_post_thumbnail_url($pid, 'full');
            break;
        case 'page-linktree-dr-rafael-portela.php':
            $acf_foto = get_field('linktree_foto_perfil', $pid) ?: get_field('foto_perfil', $pid);
            if (!empty($acf_foto)) $foto = is_array($acf_foto) ? $acf_foto['url'] : (is_numeric($acf_foto) ? wp_get_attachment_url($acf_foto) : $acf_foto);
            elseif (empty($foto)) $foto = get_the_post_thumbnail_url($pid, 'full');
            if ($lt_foto) $foto = $lt_foto;
            break;
    }
    $lt = function_exists('materprime_linktree_data') ? materprime_linktree_data($slug) : null;
    if (!empty($lt)) {
        $links = array();
        foreach ((array) ($lt['links'] ?? array()) as $link) {
            list($rotulo, $url, $icone) = array_pad((array) $link, 3, 'site');
            if (empty($rotulo) || empty($url)) continue;
            $links[] = array(
                'rotulo'  => $rotulo,
                'url'     => $url,
                'interno' => strpos($url, home_url()) === 0,
                'icone'   => function_exists('materprime_linktree_icon') ? materprime_linktree_icon($icone) : '',
            );
        }
        $lt = array('titulo' => $lt['titulo'] ?? '', 'subtitulo' => $lt['subtitulo'] ?? '', 'links' => $links);
    }
    $opt = class_exists('RDTheme') ? RDTheme::$options : array();
    $logo = $opt['logo-footer']['url'] ?? '';
    return array(
        'nome'     => $nome,
        'slug'     => $slug,
        'foto'     => $foto ? mph_img_dims_of($foto) : null,
        'logo'     => $logo ? mph_img_dims_of($logo) : null,
        'playlist' => $playlist,
        'unidade'  => $unidade,
        'lt'       => $lt,
    );
}

mph_register_template_blocks(array('page-linktree.php', 'page-linktree-dr-rodrigo-rosa.php', 'page-linktree-mater-preserva.php', 'page-linktree-dr-rafael-portela.php'), function ($pid, $post, $tpl) {
    return array('linktree' => mph_block_linktree($tpl, $pid));
});

/* ---------- page-sitemap.php ---------- */
mph_register_template_blocks('page-sitemap.php', function () {
    $excl_tpl = array('page-obrigado-pelo-contato-inboud.php', 'page-lp-giuliano.php', 'page-materiais-gratuitos.php', 'page-linktree.php');
    $proib = array('obrigado', 'politica-de-privacidade');
    $all = get_pages(array('sort_column' => 'menu_order', 'post_status' => 'publish'));
    $by_parent = array();
    foreach ($all as $p) {
        $bad = false;
        foreach ($proib as $w) if (strpos($p->post_name, $w) !== false) $bad = true;
        if ($bad || in_array(get_page_template_slug($p->ID), $excl_tpl)) continue;
        $by_parent[$p->post_parent][] = $p;
    }
    $tree = function ($parent) use (&$tree, $by_parent) {
        if (!isset($by_parent[$parent])) return null;
        $out = array();
        foreach ($by_parent[$parent] as $p) {
            $out[] = array('title' => $p->post_title, 'link' => get_permalink($p->ID), 'children' => $tree($p->ID));
        }
        return $out;
    };
    $cpts = array();
    foreach (array('faq' => 'FAQ', 'tratamentos' => 'Tratamentos', 'equipe' => 'Equipe', 'assuntos' => 'Assuntos') as $slug => $label) {
        if (!post_type_exists($slug)) continue;
        $items = get_posts(array('post_type' => $slug, 'posts_per_page' => -1, 'post_status' => 'publish', 'orderby' => 'title', 'order' => 'ASC'));
        if ($items) $cpts[] = array('label' => $label, 'items' => array_map(function ($p) { return array('title' => get_the_title($p), 'link' => get_permalink($p)); }, $items));
    }
    $posts = get_posts(array('posts_per_page' => -1, 'post_status' => 'publish', 'post_type' => 'post', 'orderby' => 'date', 'order' => 'DESC'));
    return array('sitemap' => array(
        'tree'  => $tree(0),
        'cpts'  => $cpts,
        'posts' => array_map(function ($p) { return array('title' => get_the_title($p), 'link' => get_permalink($p)); }, $posts),
    ));
});

/* ---------- page-materiais-gratuitos.php ---------- */
function mph_youtube_channel_latest($yt_link) {
    $api_key = class_exists('RDTheme') ? (RDTheme::$options['youtube_api_key'] ?? '') : '';
    $playlist_id = '';
    if (preg_match('/list=([a-zA-Z0-9_-]+)/', $yt_link, $m)) {
        $playlist_id = $m[1];
    } elseif (preg_match('/channel\/(UC[a-zA-Z0-9_-]+)/', $yt_link, $m) || preg_match('/^(UC[a-zA-Z0-9_-]+)$/', trim($yt_link), $m)) {
        $playlist_id = 'UU' . substr($m[1], 2);
    } elseif (preg_match('/@([a-zA-Z0-9_-]+)/', $yt_link, $m)) {
        $handle = $m[0];
        $hk = 'yt_handle_' . md5($handle);
        $cached = get_transient($hk);
        if (false !== $cached) {
            $playlist_id = $cached;
        } else {
            $resp = wp_remote_get("https://www.googleapis.com/youtube/v3/channels?part=contentDetails&forHandle={$handle}&key={$api_key}", array('timeout' => 5));
            if (!is_wp_error($resp)) {
                $d = json_decode(wp_remote_retrieve_body($resp), true);
                if (!empty($d['items'][0]['contentDetails']['relatedPlaylists']['uploads'])) $playlist_id = $d['items'][0]['contentDetails']['relatedPlaylists']['uploads'];
            }
            set_transient($hk, $playlist_id, !empty($playlist_id) ? 30 * DAY_IN_SECONDS : HOUR_IN_SECONDS);
        }
    } else {
        $playlist_id = trim($yt_link);
    }
    $key = 'yt_pl_v3_' . md5($playlist_id);
    $videos = get_transient($key);
    if ((false === $videos || empty($videos)) && !empty($playlist_id) && false === get_transient($key . '_f')) {
        $videos = array();
        $resp = wp_remote_get("https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=10&playlistId={$playlist_id}&key={$api_key}", array('timeout' => 5));
        if (!is_wp_error($resp)) {
            $d = json_decode(wp_remote_retrieve_body($resp), true);
            foreach (($d['items'] ?? array()) as $item) {
                $sn = $item['snippet'];
                $vid = $sn['resourceId']['videoId'] ?? '';
                if (empty($vid) || $sn['title'] === 'Private video' || $sn['title'] === 'Deleted video') continue;
                $videos[] = array('id' => $vid, 'title' => $sn['title'], 'thumb' => $sn['thumbnails']['maxres']['url'] ?? $sn['thumbnails']['high']['url'] ?? $sn['thumbnails']['medium']['url'] ?? '');
            }
            if (!empty($videos)) {
                set_transient($key, $videos, 12 * HOUR_IN_SECONDS);
                set_transient($key . '_b', $videos, 30 * DAY_IN_SECONDS);
            }
        }
        if (empty($videos)) set_transient($key . '_f', 1, 30 * MINUTE_IN_SECONDS);
    }
    if (empty($videos)) {
        $b = get_transient($key . '_b');
        if (!empty($b)) $videos = $b;
    }
    return is_array($videos) ? array_values($videos) : array();
}

mph_register_template_blocks('page-materiais-gratuitos.php', function ($pid) {
    $grupos = array();
    for ($i = 1; $i <= 42; $i++) {
        $item = mph_acf_value('materiais_ebook_' . $i, $pid);
        if ($item && !empty($item['link'])) {
            if (!empty($item['categoria_material'])) {
                $cat = trim($item['categoria_material']);
            } else {
                $salva = get_post_meta($pid, 'materiais_ebook_' . $i . '_categoria_material', true);
                $cat = !empty($salva) ? trim($salva) : 'Outros';
            }
            if (!isset($grupos[$cat])) $grupos[$cat] = array();
            $grupos[$cat][] = $item;
        }
    }
    $ebooks = array();
    foreach ($grupos as $nome => $itens) $ebooks[] = array('nome' => $nome, 'slug' => sanitize_title($nome), 'itens' => $itens);
    $podcasts = array();
    for ($i = 1; $i <= 15; $i++) {
        $item = mph_acf_value('materiais_podcast_' . $i, $pid);
        if ($item && !empty($item['link'])) $podcasts[] = $item;
    }
    $webinars = array();
    for ($i = 1; $i <= 2; $i++) {
        $item = mph_acf_value('materiais_webinar_' . $i, $pid);
        if ($item && !empty($item['link'])) $webinars[] = $item;
    }
    return array(
        'banner_interno' => mph_block_banner_interno(),
        'materiais'      => array('ebooks' => $ebooks, 'podcasts' => $podcasts, 'webinars' => $webinars),
        'yt_canal'       => mph_youtube_channel_latest('https://www.youtube.com/@MaterPrime'),
        'cta2'           => mph_block_cta2(),
    );
});

/* ---------- page-agendar-primeira-consulta.php ---------- */
mph_register_template_blocks('page-agendar-primeira-consulta.php', function ($pid) {
    // Mesma regra do template: unidade pelo slug (sp / nordeste / sorocaba), padrão unidade 1
    global $seoengine;
    $opt  = !empty($seoengine) ? $seoengine : (class_exists('RDTheme') ? RDTheme::$options : array());
    $slug = (string) get_post_field('post_name', $pid);
    $u_id = '1';
    if (strpos($slug, 'sp') !== false) $u_id = '1';
    elseif (strpos($slug, 'nordeste') !== false) $u_id = '2';
    elseif (strpos($slug, 'sorocaba') !== false) $u_id = '3';
    $gnm = !empty($opt['google_place_id_clinica_' . $u_id]) ? $opt['google_place_id_clinica_' . $u_id] : '';
    return array(
        'depoimentos_home' => mph_acf_value('depoimentos_home', mph_home_id()),
        'reviews'          => mph_block_reviews_only($gnm),
        'unidades_home'    => mph_acf_value('unidades_home', mph_home_id()),
        'cta2'             => mph_block_cta2(),
    );
});

/* ---------- pagina-mater-preserva.php ---------- */
mph_register_template_blocks('pagina-mater-preserva.php', function ($pid) {
    $esc = get_field('ordem_medicos_mp', $pid);
    if (!empty($esc)) {
        if (is_object($esc[0])) $esc = wp_list_pluck($esc, 'ID');
        $args = array('post_type' => 'page', 'post__in' => $esc, 'orderby' => 'post__in', 'posts_per_page' => -1);
    } else {
        $args = array('post_type' => 'page', 'posts_per_page' => -1,
            'meta_query' => array('relation' => 'AND',
                array('key' => '_wp_page_template', 'value' => 'pagina-medicos.php'),
                array('key' => 'texto_mater_preserva', 'value' => '', 'compare' => '!='),
            ),
            'orderby' => 'menu_order title', 'order' => 'ASC');
    }
    return array('medicos_mp' => array('items' => mph_query_summaries($args, array('crm_medico', 'texto_mater_preserva'))));
});

/* ---------- single-regiao.php ---------- */
mph_register_template_blocks('single-regiao.php', function ($pid) {
    return array('avaliacoes_regiao' => mph_block_reviews_only(get_field('google_place_id', $pid)));
});

/* ---------- template-regionais-v2.php (usa os helpers mpv2_* do tema) ---------- */
mph_register_template_blocks('template-regionais-v2.php', function ($pid) {
    if (!function_exists('mpv2_field')) return array();
    $t = 'mpv2_txt';
    $hero = mpv2_field('mpv2_hero', array());
    $h = function ($k, $d = '') use ($hero) { return (is_array($hero) && !empty($hero[$k])) ? $hero[$k] : $d; };
    $stat_icons = array(1 => 'icone-stat1_ovulo.png', 2 => 'icone-stat2_familia.png', 3 => 'icone-stat3_calendario.png', 4 => 'icone-stat4_bebe.png');
    $dest_icons = array(1 => 'icone-bar1_anos.svg', 2 => 'icone-bar2_familias.svg', 3 => 'icone-bar3_referencia.svg', 4 => 'icone-bar4_brasil.svg');
    $comece_icons = array(1 => 'icone-comece-1-consulta-online.svg', 2 => 'icone-comece-2-avaliacao-exames.svg', 3 => 'icone-comece-3-solicitacao-exames.svg', 4 => 'icone-comece-4-acompanhamento.svg', 5 => 'icone-comece-5-viagem.svg');
    $como_icons = array(1 => 'icone-como-1-consulta-online.svg', 2 => 'icone-como-2-avaliacao-exames.svg', 3 => 'icone-como-3-orientacao.svg', 4 => 'icone-como-4-viagem.svg', 5 => 'icone-como-5-procedimentos.svg');

    $hero_items = array();
    for ($i = 1; $i <= 3; $i++) $hero_items[] = $h('item_' . $i) ? $t($h('item_' . $i)) : '';

    $numeros = array();
    for ($i = 1; $i <= 4; $i++) {
        $n = mpv2_field('mpv2_numero_' . $i, array());
        $numeros[] = array('icone' => mpv2_img($n['icone'] ?? '', $stat_icons[$i]), 'titulo' => $t($n['titulo'] ?? ''), 'texto' => $t($n['texto'] ?? ''));
    }
    $destaques = array();
    for ($i = 1; $i <= 4; $i++) {
        $d = mpv2_field('mpv2_destaque_' . $i, array());
        $destaques[] = array('icone' => mpv2_img($d['icone'] ?? '', $dest_icons[$i]), 'titulo' => $t($d['titulo'] ?? ''), 'texto' => $t($d['texto'] ?? ''));
    }
    $comece = array();
    for ($i = 1; $i <= 5; $i++) {
        $cc = mpv2_field('mpv2_comece_' . $i, array());
        if (empty($cc['texto'])) continue;
        $comece[] = array('i' => $i, 'icone' => mpv2_img($cc['icone'] ?? '', $comece_icons[$i]), 'texto' => $t($cc['texto']));
    }
    $como = array();
    $num = 0;
    for ($i = 1; $i <= 5; $i++) {
        $cm = mpv2_field('mpv2_como_' . $i, array());
        if (empty($cm['texto'])) continue;
        $num++;
        $como[] = array('i' => $i, 'num' => $num, 'icone' => mpv2_img($cm['icone'] ?? '', $como_icons[$i]), 'texto' => $t($cm['texto']));
    }
    $unidade_id = mpv2_unidade_id();
    $unidade_key = mpv2_unidade_key($unidade_id);
    $trat = array();
    foreach (mpv2_tratamentos($unidade_id) as $tr) {
        $trat[] = array('titulo' => $tr['titulo'], 'link' => $tr['link'], 'thumb' => $tr['thumb'] ? mph_image($tr['thumb']) : null, 'icone' => $tr['icone']);
    }
    $faqs = array();
    for ($i = 1; $i <= 10; $i++) {
        $f = mpv2_field('mpv2_faq_' . $i, array());
        if (!empty($f['pergunta'])) $faqs[] = array('pergunta' => $t($f['pergunta']), 'resposta' => wpautop(wp_kses_post($t($f['resposta'] ?? ''))));
    }
    $est = mpv2_field('mpv2_estrutura', array());
    $e = function ($k, $d = '') use ($est) { return (is_array($est) && !empty($est[$k])) ? $est[$k] : $d; };
    $cta = mpv2_field('mpv2_cta', array());
    $c = function ($k, $d = '') use ($cta) { return (is_array($cta) && !empty($cta[$k])) ? $cta[$k] : $d; };
    $eq = mpv2_equipe_textos();

    return array('rv2' => array(
        'hero' => array(
            'titulo'    => $t($h('titulo')),
            'subtitulo' => $t($h('subtitulo')),
            'items'     => $hero_items,
            'cidades'   => array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', (string) $h('cidades', ''))))),
            'botao'     => $h('botao', 'Quero agendar minha consulta online'),
            'imgs'      => mpv2_hero_imgs(),
        ),
        'asset_base'   => mpv2_asset(''),
        'regiao_nome'  => mpv2_regiao_nome(),
        'permalink'    => get_permalink($pid),
        'numeros'      => $numeros,
        'destaques'    => $destaques,
        'depo_titulo'  => $t(mpv2_field('mpv2_depo_titulo')),
        'depoimentos'  => array_values(mpv2_depoimentos()),
        'videos_ativo' => mpv2_videos_ativo(),
        'videos'       => mpv2_videos(),
        'videos_titulo'=> $t(mpv2_field('mpv2_videos_titulo')),
        'comece_titulo'=> $t(mpv2_field('mpv2_comece_titulo')),
        'comece'       => $comece,
        'como_titulo'  => $t(mpv2_field('mpv2_como_titulo')),
        'como'         => $como,
        'como_yt'      => mpv2_youtube_id(mpv2_field('mpv2_como_video')),
        'trat_titulo'  => $t(mpv2_field('mpv2_trat_titulo')),
        'tratamentos'  => $trat,
        'equipe'       => mph_block_equipe(array('unidade' => $unidade_key, 'titulo' => $eq['titulo'], 'texto' => $eq['texto'])),
        'estrutura'    => array(
            'titulo' => $t($e('titulo', 'Estrutura em São Paulo')),
            'alt'    => wp_strip_all_tags($e('titulo', 'Estrutura Mater Prime')),
            'texto'  => $t($e('texto')),
            'botao'  => $e('botao'),
            'link'   => $e('link', home_url('/unidades/')),
            'imagem' => mpv2_img($e('imagem'), 'estrutura.webp'),
        ),
        'faq_titulo'   => $t(mpv2_field('mpv2_faq_titulo')),
        'faqs'         => $faqs,
        'faq_ver_mais' => mpv2_field('mpv2_faq_ver_mais', 'Ver mais'),
        'cta'          => array(
            'imagem_mobile'  => mpv2_img($c('imagem_mobile'), 'cta-bg-mobile.webp'),
            'imagem_desktop' => mpv2_img($c('imagem_desktop'), 'cta-bg.webp'),
            'titulo' => $t($c('titulo')),
            'texto'  => $t($c('texto')),
            'botao'  => $c('botao'),
            'link'   => $c('link', '#topo'),
        ),
    ));
});
