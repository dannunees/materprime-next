<?php
if (!defined('ABSPATH')) exit;

/**
 * Configurações (Configurações > Mater Prime Headless).
 * Também podem ser definidas no wp-config.php:
 *   define('MPH_FRONTEND_URL', 'https://materprime.com.br');
 *   define('MPH_REVALIDATE_SECRET', 'um-segredo-longo');
 *   define('MPH_API_KEY', 'outro-segredo'); // opcional, protege o endpoint /route
 */

function mph_setting($key, $default = '') {
    $const = 'MPH_' . strtoupper($key);
    if (defined($const)) return constant($const);
    $opts = get_option('mph_settings', array());
    return isset($opts[$key]) && $opts[$key] !== '' ? $opts[$key] : $default;
}

function mph_frontend_url() {
    return untrailingslashit(mph_setting('frontend_url', ''));
}

add_action('admin_menu', function () {
    add_options_page('Mater Prime Headless', 'Mater Prime Headless', 'manage_options', 'mph-settings', 'mph_settings_page');
});

add_action('admin_init', function () {
    register_setting('mph_settings', 'mph_settings', array(
        'type'              => 'array',
        'sanitize_callback' => function ($v) {
            return array(
                'frontend_url'      => esc_url_raw($v['frontend_url'] ?? ''),
                'revalidate_secret' => sanitize_text_field($v['revalidate_secret'] ?? ''),
                'api_key'           => sanitize_text_field($v['api_key'] ?? ''),
                'redirect_front'    => !empty($v['redirect_front']) ? '1' : '',
            );
        },
    ));
});

function mph_settings_page() {
    $o = get_option('mph_settings', array());
    ?>
    <div class="wrap">
        <h1>Mater Prime Headless</h1>
        <p>O site público é renderizado pelo Next.js. Aqui ficam as configurações de comunicação entre o WordPress e o front-end.</p>
        <form method="post" action="options.php">
            <?php settings_fields('mph_settings'); ?>
            <table class="form-table">
                <tr><th>URL do front-end (Next.js)</th>
                    <td><input type="url" class="regular-text" name="mph_settings[frontend_url]" value="<?= esc_attr($o['frontend_url'] ?? ''); ?>" placeholder="https://materprime.com.br"></td></tr>
                <tr><th>Segredo de revalidação</th>
                    <td><input type="text" class="regular-text" name="mph_settings[revalidate_secret]" value="<?= esc_attr($o['revalidate_secret'] ?? ''); ?>">
                    <p class="description">O mesmo valor da variável <code>REVALIDATE_SECRET</code> do Next.js.</p></td></tr>
                <tr><th>Chave da API (opcional)</th>
                    <td><input type="text" class="regular-text" name="mph_settings[api_key]" value="<?= esc_attr($o['api_key'] ?? ''); ?>">
                    <p class="description">Se preenchida, o Next.js precisa enviar o cabeçalho <code>X-MPH-Key</code> (variável <code>WP_API_KEY</code>).</p></td></tr>
                <tr><th>Redirecionar visitantes</th>
                    <td><label><input type="checkbox" name="mph_settings[redirect_front]" value="1" <?php checked(!empty($o['redirect_front'])); ?>> Redirecionar quem acessar o front do WordPress para o Next.js (o painel continua funcionando)</label></td></tr>
            </table>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}

/**
 * Redireciona o front-end antigo do WordPress para o Next.js (opcional).
 * Não afeta wp-admin, wp-login, REST API, AJAX, cron, feeds de sitemap, nem o envio dos formulários do tema.
 */
add_action('template_redirect', function () {
    if (!mph_setting('redirect_front') || !mph_frontend_url()) return;
    if (is_admin() || wp_doing_ajax() || wp_doing_cron() || (defined('REST_REQUEST') && REST_REQUEST)) return;
    if (is_user_logged_in() && isset($_GET['preview'])) return;
    if (!empty($_SERVER['HTTP_X_MPH_PROBE'])) return; // verificação de redirecionamentos feita pelo próprio plugin
    $uri = $_SERVER['REQUEST_URI'] ?? '/';
    if (preg_match('~(sitemap|robots\.txt|wp-login|wp-cron|xmlrpc)~i', $uri)) return;
    wp_redirect(mph_frontend_url() . $uri, 301);
    exit;
}, 0);
