<?php
/**
 * Plugin Name: Mater Prime Headless
 * Description: Expõe o conteúdo do WordPress (posts, páginas, ACF, Redux, menus, Yoast) para o front-end Next.js e dispara a revalidação das páginas quando algo é salvo.
 * Version:     1.1.3
 * Author:      Mater Prime
 * Requires PHP: 8.0
 *
 * O tema "WSI Template Novo 2026" continua ATIVO no WordPress: ele registra CPTs, campos ACF,
 * opções do Redux, filtros de schema do Yoast e os endpoints usados pelo n8n.
 * Este plugin apenas lê esses dados e os entrega em JSON para o Next.js renderizar.
 */

if (!defined('ABSPATH')) exit;

define('MPH_DIR', plugin_dir_path(__FILE__));

/*
 * Pedidos do Next.js ao endpoint /route: o WordPress deve se comportar como numa visita de navegador.
 * Plugins como o Cookie Notice escondem o aviso de cookies para "robôs" e decidem isso logo no início,
 * então o User-Agent é ajustado aqui, antes de qualquer hook.
 */
$mph_uri = ($_SERVER['REQUEST_URI'] ?? '') . ' ' . ($_GET['rest_route'] ?? '');
if (strpos($mph_uri, 'materprime/v1/route') !== false) {
    $GLOBALS['mph_original_ua'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
    $_SERVER['HTTP_USER_AGENT'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    // Com "Accept: application/json" o Cookie Notice (wp_is_json_request) não imprime o aviso
    $_SERVER['HTTP_ACCEPT'] = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8';
    // LiteSpeed Cache: nunca guardar estas respostas (o cache fica no Next.js)
    if (!defined('LSCACHE_NO_CACHE')) define('LSCACHE_NO_CACHE', true);
    if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);
}
unset($mph_uri);

require_once MPH_DIR . 'includes/settings.php';
require_once MPH_DIR . 'includes/normalize.php';
require_once MPH_DIR . 'includes/context.php';
require_once MPH_DIR . 'includes/blocks.php';
require_once MPH_DIR . 'includes/templates.php';
require_once MPH_DIR . 'includes/blocks-pages.php';
require_once MPH_DIR . 'includes/plugin-assets.php';
require_once MPH_DIR . 'includes/rest.php';
require_once MPH_DIR . 'includes/revalidate.php';
