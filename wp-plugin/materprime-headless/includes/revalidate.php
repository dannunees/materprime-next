<?php
if (!defined('ABSPATH')) exit;

/**
 * Revalidação on-demand do Next.js.
 * Qualquer alteração de conteúdo marca o cache para limpar; no fim da requisição
 * é feita UMA chamada para /api/revalidate do Next: a URL editada expira na hora e as demais
 * páginas são atualizadas em segundo plano (stale-while-revalidate), sem perder o cache.
 *
 * Como vários blocos do site leem dados de outras páginas (Home, Sobre, médicos, opções do Redux,
 * menus, avaliações do Google salvas pelo n8n), a revalidação é global: é a forma segura de garantir
 * que nada fique desatualizado. As páginas são regeneradas sob demanda na próxima visita.
 */

$GLOBALS['mph_revalidate_pending'] = array();

function mph_queue_revalidate($reason = 'content', $paths = array()) {
    $GLOBALS['mph_revalidate_pending'][] = array('reason' => $reason, 'paths' => (array) $paths);
}

add_action('save_post', function ($post_id, $post) {
    if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) return;
    if (in_array($post->post_status, array('auto-draft', 'inherit'), true)) return;
    mph_queue_revalidate('save_post', array(wp_make_link_relative(get_permalink($post_id))));
}, 99, 2);

add_action('transition_post_status', function ($new, $old, $post) {
    if ($new !== $old && ($new === 'publish' || $old === 'publish')) mph_queue_revalidate('status');
}, 10, 3);

add_action('deleted_post', function () { mph_queue_revalidate('delete'); });
add_action('wp_update_nav_menu', function () { mph_queue_revalidate('menu'); });
add_action('edited_term', function () { mph_queue_revalidate('term'); });
add_action('acf/save_post', function () { mph_queue_revalidate('acf'); }, 99);
add_action('redux/options/seoengine/saved', function () { mph_queue_revalidate('redux'); });

// Opções atualizadas por integrações (n8n: avaliações Google, Instagram, mais lidos GA4, planilha GMN)
add_action('updated_option', function ($option) {
    if (preg_match('~^(gmn_reviews_|materprime_|seoengine|mpv2_|instagram_|sidebars_widgets|page_on_front|page_for_posts|blogname|wpseo)~', $option)) {
        mph_queue_revalidate('option:' . $option);
    }
});
add_action('added_option', function ($option) {
    if (preg_match('~^(gmn_reviews_|materprime_|instagram_)~', $option)) mph_queue_revalidate('option:' . $option);
});

add_action('shutdown', function () {
    if (empty($GLOBALS['mph_revalidate_pending'])) return;
    mph_send_revalidate($GLOBALS['mph_revalidate_pending']);
    $GLOBALS['mph_revalidate_pending'] = array();
});

function mph_send_revalidate($items = array(), $hard = false) {
    $front  = mph_frontend_url();
    $secret = mph_setting('revalidate_secret', '');
    if (!$front || !$secret) return false;
    $paths = array();
    foreach ($items as $i) foreach ($i['paths'] as $p) if ($p) $paths[] = $p;
    wp_remote_post($front . '/api/revalidate/', array(
        'timeout'  => 3,
        'blocking' => false,
        'headers'  => array('Content-Type' => 'application/json', 'x-revalidate-secret' => $secret),
        'body'     => wp_json_encode(array('tags' => array('wp'), 'paths' => array_values(array_unique($paths)), 'mode' => $hard ? 'hard' : 'swr')),
    ));
    return true;
}

// Botão manual na barra de admin: "Limpar cache do site"
add_action('admin_bar_menu', function ($bar) {
    if (!current_user_can('edit_pages') || !mph_frontend_url()) return;
    $bar->add_node(array(
        'id'    => 'mph-revalidate',
        'title' => 'Atualizar site (Next.js)',
        'href'  => wp_nonce_url(admin_url('admin-post.php?action=mph_revalidate'), 'mph_revalidate'),
    ));
}, 100);

add_action('admin_post_mph_revalidate', function () {
    if (!current_user_can('edit_pages') || !check_admin_referer('mph_revalidate')) wp_die('Sem permissão');
    mph_send_revalidate(array(array('reason' => 'manual', 'paths' => array())), true);
    wp_safe_redirect(wp_get_referer() ?: admin_url());
    exit;
});
