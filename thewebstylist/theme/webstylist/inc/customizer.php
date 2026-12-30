<?php
/** Appearance > Customize > The Web Stylist. Built from the list in inc/content.php. */
if (!defined('ABSPATH')) exit;

add_action('customize_register', function ($wp) {
	$wp->add_panel('tws', ['title' => 'The Web Stylist', 'priority' => 20, 'description' => 'Edit the words, links and images. The design stays put. Put *stars* around a word in a headline to set it in the serif accent.']);
	foreach (tws_fields() as $id => $section) {
		$wp->add_section("tws_$id", ['title' => $section[0], 'panel' => 'tws']);
		foreach ($section[1] as $key => $field) {
			list($label, $type, $default) = $field;
			$clean = ['url' => 'tws_clean_url', 'area' => 'sanitize_textarea_field', 'image' => 'tws_clean_image'][$type] ?? 'sanitize_text_field';
			$wp->add_setting("tws_$key", ['default' => $default, 'sanitize_callback' => $clean]);
			if ($type === 'image') {
				$wp->add_control(new WP_Customize_Image_Control($wp, "tws_$key", ['label' => $label, 'section' => "tws_$id"]));
			} else {
				$wp->add_control("tws_$key", ['label' => $label, 'section' => "tws_$id", 'type' => $type === 'area' ? 'textarea' : 'text']);
			}
		}
	}
});

function tws_clean_url($v) { return $v !== '' && $v[0] === '/' ? sanitize_text_field($v) : esc_url_raw($v); }
function tws_clean_image($v) { return preg_match('~^[\w.-]+\.(webp|jpe?g|png)$~', $v) ? $v : esc_url_raw($v); }
