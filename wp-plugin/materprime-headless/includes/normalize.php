<?php
if (!defined('ABSPATH')) exit;

/**
 * Normalização dos dados para JSON.
 * Toda imagem (ACF, Redux, destacada) vira o mesmo formato, com URL, dimensões e srcset de cada tamanho,
 * para o Next.js reproduzir exatamente o <img> que o wp_get_attachment_image() geraria.
 */

const MPH_IMG_SIZES = array('thumbnail', 'medium', 'medium_large', 'large', 'full', 'custom-logo', 'logo-otimizado');

function mph_image($value) {
    if (empty($value)) return null;
    $id = 0;
    $url = '';
    if (is_array($value)) {
        $id  = !empty($value['ID']) ? (int) $value['ID'] : (!empty($value['id']) ? (int) $value['id'] : 0);
        $url = $value['url'] ?? '';
    } elseif (is_numeric($value)) {
        $id = (int) $value;
    } elseif (is_string($value)) {
        $url = $value;
        $key = 'mp_aid_' . md5($url);
        $id  = get_transient($key);
        if ($id === false) {
            $id = (int) attachment_url_to_postid($url);
            set_transient($key, $id, WEEK_IN_SECONDS);
        }
        $id = (int) $id;
    }
    if (!$id || get_post_type($id) !== 'attachment') {
        if (!$url) return null;
        $out = array('__img' => true, 'ID' => 0, 'url' => $url, 'alt' => '', 'width' => 0, 'height' => 0, 'sizes' => array());
        if (is_array($value)) {
            $out['width']  = (int) ($value['width'] ?? 0);
            $out['height'] = (int) ($value['height'] ?? 0);
        }
        return $out;
    }
    static $cache = array();
    if (isset($cache[$id])) return $cache[$id];

    $meta  = wp_get_attachment_metadata($id);
    $full  = wp_get_attachment_image_src($id, 'full');
    $sizes = array();
    foreach (MPH_IMG_SIZES as $size) {
        $src = wp_get_attachment_image_src($id, $size);
        if (!$src) continue;
        $sizes[$size] = array(
            'url'    => $src[0],
            'width'  => (int) $src[1],
            'height' => (int) $src[2],
            'srcset' => (string) wp_get_attachment_image_srcset($id, $size),
        );
    }
    return $cache[$id] = array(
        '__img'  => true,
        'ID'     => $id,
        'url'    => $full ? $full[0] : wp_get_attachment_url($id),
        'alt'    => (string) get_post_meta($id, '_wp_attachment_image_alt', true),
        'title'  => get_the_title($id),
        'caption'=> wp_get_attachment_caption($id),
        'width'  => (int) ($meta['width'] ?? ($full[1] ?? 0)),
        'height' => (int) ($meta['height'] ?? ($full[2] ?? 0)),
        'sizes'  => $sizes,
    );
}

/** Resumo de um post/página para cards, listas e relacionamentos. */
function mph_post_summary($p, $acf_keys = array()) {
    $p = get_post($p);
    if (!$p) return null;
    $thumb_id = get_post_thumbnail_id($p);
    $out = array(
        'ID'         => $p->ID,
        'post_title' => get_the_title($p),
        'title'      => get_the_title($p),
        'post_name'  => $p->post_name,
        'post_type'  => $p->post_type,
        'link'       => get_permalink($p),
        'date'       => get_the_date('d/m/Y', $p),
        'date_iso'   => get_the_date('c', $p),
        'excerpt'    => get_the_excerpt($p),
        'thumb'      => $thumb_id ? mph_image($thumb_id) : null,
        'template'   => get_page_template_slug($p),
        'parent'     => (int) $p->post_parent,
        'acf'        => array(),
    );
    foreach ((array) $acf_keys as $k) {
        $out['acf'][$k] = mph_acf_value($k, $p->ID);
    }
    return $out;
}

/** Valor de um campo ACF já normalizado (imagens viram objeto, posts viram resumo). */
function mph_acf_value($name, $post_id = false) {
    if (!function_exists('get_field_object')) return null;
    $obj = get_field_object($name, $post_id);
    if (!$obj) {
        $v = function_exists('get_field') ? get_field($name, $post_id) : null;
        return mph_plain($v);
    }
    return mph_normalize_field($obj, $obj['value']);
}

/** Todos os campos ACF de um post, normalizados. */
function mph_acf_all($post_id) {
    if (!function_exists('get_field_objects')) return new stdClass();
    $objs = get_field_objects($post_id);
    if (!$objs) return new stdClass();
    $out = array();
    foreach ($objs as $name => $obj) {
        $out[$name] = mph_normalize_field($obj, $obj['value']);
    }
    return $out;
}

function mph_normalize_field($field, $value) {
    $type = $field['type'] ?? '';
    switch ($type) {
        case 'image':
            return mph_image($value);
        case 'gallery':
            return is_array($value) ? array_values(array_filter(array_map('mph_image', $value))) : array();
        case 'post_object':
        case 'relationship':
        case 'page_link':
            if ($type === 'page_link') return $value;
            if (is_array($value)) return array_values(array_filter(array_map('mph_post_summary', $value)));
            return $value ? mph_post_summary($value) : null;
        case 'group':
            if (!is_array($value)) return $value;
            $out = array();
            foreach (($field['sub_fields'] ?? array()) as $sub) {
                $n = $sub['name'];
                $out[$n] = mph_normalize_field($sub, $value[$n] ?? null);
            }
            // chaves extras que não estão na definição
            foreach ($value as $k => $v) if (!array_key_exists($k, $out)) $out[$k] = mph_plain($v);
            return $out;
        case 'repeater':
            if (!is_array($value)) return array();
            $rows = array();
            foreach ($value as $row) {
                $r = array();
                foreach (($field['sub_fields'] ?? array()) as $sub) {
                    $n = $sub['name'];
                    $r[$n] = mph_normalize_field($sub, $row[$n] ?? null);
                }
                $rows[] = $r;
            }
            return $rows;
        case 'flexible_content':
            if (!is_array($value)) return array();
            $rows = array();
            foreach ($value as $row) {
                $layout = null;
                foreach (($field['layouts'] ?? array()) as $l) if ($l['name'] === ($row['acf_fc_layout'] ?? '')) $layout = $l;
                $r = array('acf_fc_layout' => $row['acf_fc_layout'] ?? '');
                foreach (($layout['sub_fields'] ?? array()) as $sub) {
                    $n = $sub['name'];
                    $r[$n] = mph_normalize_field($sub, $row[$n] ?? null);
                }
                $rows[] = $r;
            }
            return $rows;
        default:
            return mph_plain($value);
    }
}

/** Converte objetos WP (WP_Post, WP_Term) em arrays serializáveis. */
function mph_plain($v) {
    if ($v instanceof WP_Post) return mph_post_summary($v);
    if ($v instanceof WP_Term) return array('term_id' => $v->term_id, 'name' => $v->name, 'slug' => $v->slug, 'link' => get_term_link($v), 'count' => $v->count);
    if (is_array($v)) {
        $o = array();
        foreach ($v as $k => $x) $o[$k] = mph_plain($x);
        return $o;
    }
    if (is_object($v)) return mph_plain((array) $v);
    return $v;
}

/** Opções do Redux (RDTheme::$options) com imagens enriquecidas e chaves sensíveis removidas. */
function mph_redux_options() {
    $opt = class_exists('RDTheme') && is_array(RDTheme::$options) ? RDTheme::$options : array();
    global $seoengine;
    if (empty($opt) && is_array($seoengine)) $opt = $seoengine;
    $out = array();
    foreach ($opt as $k => $v) {
        if (preg_match('~(api_key|secret|token|password)~i', $k)) continue;
        if (is_array($v) && (isset($v['url']) || isset($v['id'])) && (isset($v['id']) || isset($v['thumbnail']))) {
            $img = mph_image(!empty($v['id']) ? (int) $v['id'] : ($v['url'] ?? ''));
            $out[$k] = $img ?: $v;
            continue;
        }
        $out[$k] = mph_plain($v);
    }
    return $out;
}

/** Captura a saída (echo) de uma função. */
function mph_capture($cb) {
    ob_start();
    try {
        $r = call_user_func($cb);
    } catch (Throwable $e) {
        ob_end_clean();
        return '';
    }
    $out = ob_get_clean();
    return ($out === '' && is_string($r)) ? $r : $out;
}

/** HTML do conteúdo com todos os filtros (shortcodes, facade do YouTube, etc). */
function mph_the_content($post = null) {
    $post = get_post($post);
    if (!$post) return '';
    $content = apply_filters('the_content', $post->post_content);
    return str_replace(']]>', ']]&gt;', $content);
}
