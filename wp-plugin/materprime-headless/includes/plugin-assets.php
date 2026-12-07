<?php
/**
 * Scripts, estilos e marcação que OUTROS plugins imprimem no wp_head/wp_footer
 * (aviso de cookies do Cookie Notice, proteção antispam do CleanTalk etc.).
 * O tema é renderizado pelo Next.js, então capturamos só esses trechos e o Next
 * os injeta na página, na mesma posição (head / fim do body).
 */
if (!defined('ABSPATH')) exit;

function mph_plugin_asset_patterns() {
    return apply_filters('mph_plugin_asset_patterns', array(
        'cookie-notice', 'cookie_notice', 'cnArgs', 'cn-notice',
        'cleantalk', 'ctPublic', 'apbct', 'ct_bot_detector',
    ));
}

function mph_plugin_inline_patterns() {
    return apply_filters('mph_plugin_inline_patterns', array('var cnArgs', 'var ctPublic', 'ctPublicFunctions', 'apbct'));
}

/** Extrai <script>, <link>, <style> e <div id=...> de plugins a partir do HTML impresso. */
function mph_filter_plugin_blocks($html) {
    if (!$html) return '';
    $patterns = mph_plugin_asset_patterns();
    $keep = array();
    $offset = 0;
    $len = strlen($html);
    while ($offset < $len && preg_match('~<(script|style|link|div)\b[^>]*>~is', $html, $m, PREG_OFFSET_CAPTURE, $offset)) {
        $tag   = strtolower($m[1][0]);
        $start = $m[0][1];
        $open  = $m[0][0];
        if ($tag === 'link') {
            $block = $open;
            $end = $start + strlen($open);
        } elseif ($tag === 'div') {
            // Só divs de topo com id de plugin (ex.: #cookie-notice); conta divs aninhadas
            if (!preg_match('~\bid=["\']([^"\']+)~i', $open, $idm) || !mph_matches_patterns($idm[1], $patterns)) {
                $offset = $start + strlen($open);
                continue;
            }
            $depth = 0; $pos = $start; $end = $len;
            while (preg_match('~<(/?)div\b[^>]*>~i', $html, $dm, PREG_OFFSET_CAPTURE, $pos)) {
                $depth += $dm[1][0] === '/' ? -1 : 1;
                $pos = $dm[0][1] + strlen($dm[0][0]);
                if ($depth === 0) { $end = $pos; break; }
            }
            $keep[] = substr($html, $start, $end - $start);
            $offset = $end;
            continue;
        } else {
            $close = stripos($html, '</' . $tag . '>', $start);
            $end = $close === false ? $len : $close + strlen('</' . $tag . '>');
            $block = substr($html, $start, $end - $start);
        }
        // <link>/<style>: pela tag de abertura (id, href). <script>: tag de abertura ou variáveis
        // globais conhecidas dos plugins (o CSS/JS do tema também cita #cookie-notice)
        $hit = mph_matches_patterns($open, $patterns)
            || ($tag === 'script' && mph_matches_patterns($block, mph_plugin_inline_patterns()));
        if ($hit) $keep[] = $block;
        $offset = $end;
    }
    return implode("\n", $keep);
}

function mph_matches_patterns($text, $patterns) {
    foreach ($patterns as $p) {
        if (stripos($text, $p) !== false) return true;
    }
    return false;
}

/**
 * Executa wp_head e wp_footer como numa página normal (com a consulta já montada por
 * mph_setup_request) e devolve apenas os trechos dos plugins.
 */
function mph_plugin_assets() {
    $out = array('head' => '', 'footer' => '');
    if (!apply_filters('mph_capture_plugin_assets', true)) return $out;
    $level = ob_get_level();
    // Alguns plugins (ex.: Cookie Notice) não imprimem nada para robôs; o Next pede como navegador
    $ua_backup = $_SERVER['HTTP_USER_AGENT'] ?? null;
    if (!$ua_backup || preg_match('~bot|crawl|spider|node|undici|curl|wget|python|axios|fetch~i', $ua_backup)) {
        $_SERVER['HTTP_USER_AGENT'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    }
    try {
        if (!did_action('wp')) {
            global $wp;
            do_action_ref_array('wp', array(&$wp));
        }
        ob_start();
        wp_head();
        $head = ob_get_clean();
        ob_start();
        wp_footer();
        $foot = ob_get_clean();
        $out['head'] = mph_filter_plugin_blocks($head);
        $out['footer'] = mph_filter_plugin_blocks($foot);
    } catch (\Throwable $e) {
        while (ob_get_level() > $level) ob_end_clean();
    }
    if ($ua_backup === null) unset($_SERVER['HTTP_USER_AGENT']); else $_SERVER['HTTP_USER_AGENT'] = $ua_backup;
    return $out;
}
