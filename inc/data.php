<?php
/**
 * Home page content. Change it here or with the `astravita_*` filters from a child theme or plugin.
 *
 * @package astravita
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Ecosystem projects. status: live | prototype | planned. icon: key from astravita_icon().
 *
 * @return array
 */
function astravita_projects() {
	$projects = array(
		array(
			'title'  => __( 'Life Game & ProjectSphere', 'astravita' ),
			'text'   => __( 'Turn ideas into goals, projects and teams.', 'astravita' ),
			'status' => 'live',
			'url'    => home_url( '/projects/' ),
			'icon'   => 'target',
		),
		array(
			'title'  => __( 'Smart Food', 'astravita' ),
			'text'   => __( 'Meal planning, nutrition and local food.', 'astravita' ),
			'status' => 'prototype',
			'url'    => home_url( '/projects/' ),
			'icon'   => 'leaf',
		),
		array(
			'title'  => __( 'Astra Vita Linux', 'astravita' ),
			'text'   => __( 'An easy, repairable Linux desktop.', 'astravita' ),
			'status' => 'prototype',
			'url'    => home_url( '/projects/' ),
			'icon'   => 'terminal',
		),
		array(
			'title'  => __( 'Civic & NGOs', 'astravita' ),
			'text'   => __( 'From problems to projects to results. Visit latvijai.lv.', 'astravita' ),
			'status' => 'live',
			'url'    => 'https://latvijai.lv',
			'icon'   => 'people',
		),
		array(
			'title'  => __( 'Anti-Scam', 'astravita' ),
			'text'   => __( 'Scam reports and education. Visit virusstop.org.', 'astravita' ),
			'status' => 'live',
			'url'    => 'https://virusstop.org',
			'icon'   => 'shield',
		),
		array(
			'title'  => __( 'News & Media', 'astravita' ),
			'text'   => __( 'Live reporting, fact-checking and events.', 'astravita' ),
			'status' => 'planned',
			'url'    => home_url( '/projects/' ),
			'icon'   => 'signal',
		),
	);
	return apply_filters( 'astravita_projects', $projects );
}

/**
 * Status labels.
 *
 * @param string $status Status key.
 * @return string
 */
function astravita_status_label( $status ) {
	$labels = array(
		'live'      => __( 'Live', 'astravita' ),
		'prototype' => __( 'Prototype', 'astravita' ),
		'planned'   => __( 'Planned', 'astravita' ),
	);
	return isset( $labels[ $status ] ) ? $labels[ $status ] : $status;
}

/**
 * Three pillars under "What is Astra Vita".
 *
 * @return array
 */
function astravita_pillars() {
	return apply_filters(
		'astravita_pillars',
		array(
			array(
				'icon'  => 'nodes',
				'title' => __( 'Connected projects', 'astravita' ),
				'text'  => __( 'Independent initiatives linked by shared teams, events and safety, each with its own purpose.', 'astravita' ),
			),
			array(
				'icon'  => 'lock',
				'title' => __( 'People and privacy first', 'astravita' ),
				'text'  => __( 'Privacy by design and human judgment guide every project, from data to AI-assisted tools.', 'astravita' ),
			),
			array(
				'icon'  => 'open',
				'title' => __( 'Open source, no lock-in', 'astravita' ),
				'text'  => __( 'Open code and portable data, so people can take their work elsewhere at any time.', 'astravita' ),
			),
		)
	);
}

/**
 * Idea → Project → Team → Real result.
 *
 * @return array
 */
function astravita_steps() {
	return apply_filters(
		'astravita_steps',
		array(
			array( __( 'Idea', 'astravita' ), __( 'A problem or question is shared openly.', 'astravita' ) ),
			array( __( 'Project', 'astravita' ), __( 'The idea becomes a defined project with goals.', 'astravita' ) ),
			array( __( 'Team', 'astravita' ), __( 'Volunteers and partners join the work.', 'astravita' ) ),
			array( __( 'Real result', 'astravita' ), __( 'The team delivers a practical outcome.', 'astravita' ) ),
		)
	);
}

/**
 * Operating principles.
 *
 * @return array
 */
function astravita_principles() {
	return apply_filters(
		'astravita_principles',
		array(
			array( __( 'Privacy by design', 'astravita' ), __( 'Data minimised from the start.', 'astravita' ) ),
			array( __( 'Human review for AI', 'astravita' ), __( 'People make the final judgment.', 'astravita' ) ),
			array( __( 'Transparent sources', 'astravita' ), __( 'Every claim traces back to its origin.', 'astravita' ) ),
		)
	);
}

/**
 * Words in the scrolling band.
 *
 * @return array
 */
function astravita_marquee_words() {
	return apply_filters(
		'astravita_marquee_words',
		array(
			__( 'Civic', 'astravita' ),
			__( 'Health', 'astravita' ),
			__( 'Technology', 'astravita' ),
			__( 'Digital safety', 'astravita' ),
			__( 'Local food', 'astravita' ),
			__( 'Media', 'astravita' ),
			__( 'Open source', 'astravita' ),
			__( 'Rīga', 'astravita' ),
		)
	);
}

/**
 * Sister sites shown in the footer.
 *
 * @return array label => url
 */
function astravita_network_links() {
	return apply_filters(
		'astravita_network_links',
		array(
			'latvijai.lv'         => 'https://latvijai.lv',
			'virusstop.org'       => 'https://virusstop.org',
			'scam.astravita.pro'  => 'https://scam.astravita.pro',
			'phone.astravita.pro' => 'https://phone.astravita.pro',
		)
	);
}
