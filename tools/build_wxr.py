#!/usr/bin/env python3
"""Build a WordPress import file (WXR) with all Astra Vita pages and project pages.

Run:  python3 tools/build_wxr.py [output.xml]
Import on the site: Tools -> Import -> WordPress. Every page comes in as a draft.
Texts merge the Hostinger AI pages that were on astravita.pro with the theme's own texts
(theme wording wins, "Riga" replaced by "Latvia").
"""
import sys
from datetime import datetime, timezone
from html import escape

SITE = 'https://astravita.pro'
NOW = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')


# ---------- block helpers ----------
def h(text, level=2):
    tag = 'h%d' % level
    attrs = '' if level == 2 else ' {"level":%d}' % level
    return '<!-- wp:heading%s -->\n<%s class="wp-block-heading">%s</%s>\n<!-- /wp:heading -->' % (attrs, tag, text, tag)


def p(text, cls=''):
    if cls:
        return '<!-- wp:paragraph {"className":"%s"} -->\n<p class="%s">%s</p>\n<!-- /wp:paragraph -->' % (cls, cls, text)
    return '<!-- wp:paragraph -->\n<p>%s</p>\n<!-- /wp:paragraph -->' % text


def kicker(text):
    return p('<strong>%s</strong>' % text, 'av-kicker')


def ul(items):
    lis = ''.join('<!-- wp:list-item -->\n<li>%s</li>\n<!-- /wp:list-item -->\n' % i for i in items)
    return '<!-- wp:list -->\n<ul class="wp-block-list">%s</ul>\n<!-- /wp:list -->' % lis


def ol(items):
    lis = ''.join('<!-- wp:list-item -->\n<li>%s</li>\n<!-- /wp:list-item -->\n' % i for i in items)
    return '<!-- wp:list {"ordered":true} -->\n<ol class="wp-block-list">%s</ol>\n<!-- /wp:list -->' % lis


def buttons(links):
    inner = ''.join(
        '<!-- wp:button -->\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="%s">%s</a></div>\n<!-- /wp:button -->\n'
        % (url, label) for label, url in links)
    return '<!-- wp:buttons -->\n<div class="wp-block-buttons">%s</div>\n<!-- /wp:buttons -->' % inner


def sep():
    return '<!-- wp:separator -->\n<hr class="wp-block-separator has-alpha-channel-opacity"/>\n<!-- /wp:separator -->'


def blocks(*parts):
    return '\n\n'.join(parts)


# ---------- content ----------
PROJECTS = [
    # slug, title, status, short text, own site (or None)
    ('life-game-projectsphere', 'Life Game &amp; ProjectSphere', 'Live',
     'Turn ideas into goals, projects and teams.', None),
    ('smart-food', 'Smart Food', 'Prototype',
     'Meal planning, nutrition and local food.', None),
    ('astra-vita-linux', 'Astra Vita Linux', 'Prototype',
     'An easy, repairable Linux desktop.', None),
    ('civic-ngos', 'Civic &amp; NGOs', 'Live',
     'From problems to projects to results.', 'https://latvijai.lv'),
    ('anti-scam', 'Anti-Scam', 'Live',
     'Scam reports and education.', 'https://virusstop.org'),
    ('news-media', 'News &amp; Media', 'Planned',
     'Live reporting, fact-checking and events.', None),
]

PILLARS = [
    ('Connected projects', 'Independent initiatives linked by shared teams, events and safety, each with its own purpose.'),
    ('People and privacy first', 'Privacy by design and human judgment guide every project, from data to AI-assisted tools.'),
    ('Open source, no lock-in', 'Open code and portable data, so people can take their work elsewhere at any time.'),
]
SEASONS = [
    ('Spring', 'Idea', 'A problem or question is shared openly.'),
    ('Summer', 'Project', 'The idea becomes a defined project with goals.'),
    ('Autumn', 'Team', 'Volunteers and partners join the work.'),
    ('Winter', 'Real result', 'The team delivers a practical outcome.'),
]
PRINCIPLES = [
    ('Privacy by design', 'Data minimised from the start.'),
    ('Human review for AI', 'People make the final judgment.'),
    ('Transparent sources', 'Every claim traces back to its origin.'),
]
EMAIL = 'info@astravita.pro'


def project_list(heading_level=3, link_pages=True):
    out = []
    for slug, title, status, text, site in PROJECTS:
        out.append(h(title, heading_level))
        out.append(p('<em>%s</em> · %s' % (status, text)))
        links = []
        if link_pages:
            links.append(('Explore project', '/projects/%s/' % slug))
        if site:
            links.append(('Visit %s' % site.replace('https://', ''), site))
        if links:
            out.append(buttons(links))
    return blocks(*out)


HOME = blocks(
    kicker('Open ecosystem · Love starts between stars'),
    h('ASTRA VITA', 1),
    p('<strong>One ecosystem for a better life.</strong>'),
    p('Connected civic, tech, health and creative projects that share one identity while each keeps its own purpose.'),
    p('Life, Knowledge, Freedom'),
    buttons([('Explore the ecosystem', '/projects/'), ('Get involved', '/contact/')]),
    sep(),
    kicker('What is Astra Vita'),
    h('Connected projects, shared capabilities'),
    p('Astra Vita is an umbrella brand and open ecosystem from Latvia. Projects share identity, teams, events, commerce, safety and AI, while each keeps its own purpose and site.'),
    *[blocks(h(t, 3), p(x)) for t, x in PILLARS],
    ul(['6 projects in the network', '3 live today', '2 languages: English and Latvian', '0 lock-in: your data stays portable']),
    sep(),
    kicker('Ecosystem projects'),
    h('Six projects, one open network'),
    p('Each star is its own project with its own home. Together they form one constellation.'),
    project_list(3),
    sep(),
    kicker('How it connects'),
    h('From idea to real result'),
    p('Like the Great Dipper turning around the pole star through the year, every project moves through four seasons: Idea → Project → Team → Real result, supported by shared infrastructure and safety.'),
    ol(['<strong>%s · %s</strong> – %s' % s for s in SEASONS]),
    sep(),
    kicker('Principles'),
    h('Non-negotiable operating principles'),
    *[blocks(h(t, 3), p(x)) for t, x in PRINCIPLES],
    p('<strong>AI supports human judgment. It never replaces it.</strong>'),
    sep(),
    kicker('Get involved'),
    h('Volunteer, partner or follow along'),
    p('Join as a volunteer, partner with a project, or get updates from the ecosystem. A real person reads every message.'),
    buttons([('Volunteer', '/contact/'), ('Partner with us', '/contact/')]),
    h('Stay in the loop', 3),
    p('Write to us at <a href="mailto:%s">%s</a> and ask to be added to project updates.' % (EMAIL, EMAIL)),
)

PROJECTS_PAGE = blocks(
    kicker('Project directory'),
    h('Every project, its status, its own home', 1),
    p('Six live, prototype and planned projects share one identity and a set of common capabilities, while each keeps its own purpose and website.'),
    buttons([('Propose a project', '/contact/')]),
    sep(),
    kicker('Full list'),
    h('Active, prototype and planned work'),
    p('Each entry has its own page. Status shows where it stands today.'),
    project_list(3),
    sep(),
    kicker('Shared infrastructure'),
    h('One identity, separate purposes'),
    p('Projects share identity, verified teams, local events, civic commerce, digital safety and assisted AI. Each keeps its own mission and site, and AI always supports human judgment.'),
)

ABOUT = blocks(
    kicker('About ASTRA VITA'),
    h('An open initiative rooted in Latvia', 1),
    p('ASTRA VITA is an umbrella brand that connects civic, health, technology, social-good and creative projects. Each project keeps its own purpose and site, while the ecosystem shares identity, teams, events, commerce, safety and AI.'),
    p('Life, Knowledge, Freedom. The logo joins Auseklis, the morning star, with the Big Dipper in all four seasons and the infinity sign: love starts between stars.'),
    buttons([('Connect with us', '/contact/')]),
    sep(),
    kicker('Founder'),
    h('Built by Janis, from Latvia'),
    p('ASTRA VITA was founded by Janis to respond to real community, digital and social challenges through open systems. The starting point was simple: useful projects should be easier to connect, share and sustain.'),
    p('The long-term vision is resilient community infrastructure, where independent initiatives can grow without losing their purpose, and where people remain at the center of every decision.'),
    buttons([('Get in touch', '/contact/')]),
    sep(),
    kicker('Latvian roots'),
    h('Local in place, open in outlook'),
    p('ASTRA VITA is deeply rooted in Latvia. Its work starts from local needs and everyday Baltic life, and it welcomes regional and European collaboration as a matter of course.'),
    p('The website is bilingual, offered in English and Latvian with a language switch, so that projects and people across the country can read, join and contribute in the language they choose.'),
    sep(),
    kicker('Principles'),
    *[blocks(h(t, 3), p(x)) for t, x in PILLARS + PRINCIPLES],
)

CONTACT = blocks(
    kicker('Get in touch'),
    h('Tell us how you want to take part', 1),
    p('Volunteers, partners, investors and community builders: choose your engagement type and send a short message. A real person reads every message and routes it to the right team.'),
    h('Email', 3),
    p('<a href="mailto:%s">%s</a>' % (EMAIL, EMAIL)),
    h('Ways to join', 3),
    ul(['<strong>Volunteer</strong> – help a project with your time and skills.',
        '<strong>Partner with us</strong> – work with a project as an organisation.',
        '<strong>Stay in the loop</strong> – ask to be added to project updates.']),
    p('<a href="/privacy-policy/">Privacy Policy</a>'),
)

PRIVACY = blocks(
    kicker('Privacy policy'),
    h('How ASTRA VITA protects your data', 1),
    p('This policy explains what the ASTRA VITA ecosystem at astravita.pro collects, why, and the rights you hold across every connected project.'),
    kicker('GDPR and cookies'),
    h('Your data, your rights, minimal collection'),
    p('We follow the European General Data Protection Regulation (GDPR). We collect only the data needed to operate a requested service, and we ask for explicit consent before using non-essential cookies. We do not sell personal data, use third-party data monetization, or install unverified tracking pixels.'),
    p('You may access, correct, export, or delete your personal data at any time by contacting us through the <a href="/contact/">contact page</a>. Deletion requests are processed across all ecosystem touchpoints, and cookie choices can be changed whenever you wish. Our open-source commitments mean you can inspect how our tools work and avoid vendor lock-in.'),
)


def project_page(slug, title, status, text, site):
    parts = [
        kicker('Ecosystem project · %s' % status),
        h(title, 1),
        p('<strong>%s</strong>' % text),
        p('%s is part of the Astra Vita ecosystem. It shares identity, teams, events and safety with the other projects, while keeping its own purpose%s.'
          % (title, ' and its own site' if site else '')),
    ]
    if site:
        parts.append(buttons([('Visit %s' % site.replace('https://', ''), site)]))
    parts += [
        h('Status: %s' % status, 3),
        p({'Live': 'This project is running and open to people today.',
           'Prototype': 'This project is being built and tested. Feedback and helpers are welcome.',
           'Planned': 'This project is planned. Get in touch if you want to help start it.'}[status]),
        buttons([('Get involved', '/contact/'), ('All projects', '/projects/')]),
    ]
    return blocks(*parts)


# id, slug, title, content, parent id, menu order, template
PAGES = [
    (9001, 'home', 'Home', HOME, 0, 0, ''),
    (9002, 'about', 'About', ABOUT, 0, 1, ''),
    (9003, 'projects', 'Projects', PROJECTS_PAGE, 0, 2, ''),
    (9004, 'contact', 'Contact', CONTACT, 0, 3, ''),
    (9005, 'privacy-policy', 'Privacy Policy', PRIVACY, 0, 4, ''),
]
for n, (slug, title, status, text, site) in enumerate(PROJECTS):
    PAGES.append((9010 + n, slug, title, project_page(slug, title, status, text, site), 9003, n, ''))


# ---------- WXR ----------
def cdata(s):
    return '<![CDATA[%s]]>' % s.replace(']]>', ']]]]><![CDATA[>')


def item(pid, slug, title, content, parent, order, template):
    meta = ''
    if template:
        meta = ('\t\t<wp:postmeta>\n\t\t\t<wp:meta_key>%s</wp:meta_key>\n\t\t\t<wp:meta_value>%s</wp:meta_value>\n\t\t</wp:postmeta>\n'
                % (cdata('_wp_page_template'), cdata(template)))
    return f'''\t<item>
\t\t<title>{cdata(title.replace('&amp;', '&'))}</title>
\t\t<link>{SITE}/{slug}/</link>
\t\t<dc:creator>{cdata('admin')}</dc:creator>
\t\t<guid isPermaLink="false">{SITE}/?page_id={pid}</guid>
\t\t<description></description>
\t\t<content:encoded>{cdata(content)}</content:encoded>
\t\t<excerpt:encoded>{cdata('')}</excerpt:encoded>
\t\t<wp:post_id>{pid}</wp:post_id>
\t\t<wp:post_date>{cdata(NOW)}</wp:post_date>
\t\t<wp:post_date_gmt>{cdata(NOW)}</wp:post_date_gmt>
\t\t<wp:post_modified>{cdata(NOW)}</wp:post_modified>
\t\t<wp:post_modified_gmt>{cdata(NOW)}</wp:post_modified_gmt>
\t\t<wp:comment_status>{cdata('closed')}</wp:comment_status>
\t\t<wp:ping_status>{cdata('closed')}</wp:ping_status>
\t\t<wp:post_name>{cdata(slug)}</wp:post_name>
\t\t<wp:status>{cdata('draft')}</wp:status>
\t\t<wp:post_parent>{parent}</wp:post_parent>
\t\t<wp:menu_order>{order}</wp:menu_order>
\t\t<wp:post_type>{cdata('page')}</wp:post_type>
\t\t<wp:post_password>{cdata('')}</wp:post_password>
\t\t<wp:is_sticky>0</wp:is_sticky>
{meta}\t</item>
'''


def build():
    items = ''.join(item(*pg) for pg in PAGES)
    return f'''<?xml version="1.0" encoding="UTF-8" ?>
<!-- WordPress import file: Astra Vita pages and project pages (all drafts). Tools -> Import -> WordPress. -->
<rss version="2.0"
	xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
	xmlns:content="http://purl.org/rss/1.0/modules/content/"
	xmlns:wfw="http://wellformedweb.org/CommentAPI/"
	xmlns:dc="http://purl.org/dc/elements/1.1/"
	xmlns:wp="http://wordpress.org/export/1.2/">
<channel>
	<title>ASTRA VITA</title>
	<link>{SITE}</link>
	<description>One ecosystem for a better life.</description>
	<language>en-US</language>
	<wp:wxr_version>1.2</wp:wxr_version>
	<wp:base_site_url>{SITE}</wp:base_site_url>
	<wp:base_blog_url>{SITE}</wp:base_blog_url>
	<wp:author><wp:author_id>1</wp:author_id><wp:author_login>{cdata('admin')}</wp:author_login><wp:author_email>{cdata('')}</wp:author_email><wp:author_display_name>{cdata('admin')}</wp:author_display_name><wp:author_first_name>{cdata('')}</wp:author_first_name><wp:author_last_name>{cdata('')}</wp:author_last_name></wp:author>
{items}</channel>
</rss>
'''


def build_json():
    """Starter pages for the theme (inc/starter-pages.json): created on activation when missing."""
    import json
    by_id = {pg[0]: pg for pg in PAGES}
    out = []
    for pid, slug, title, content, parent, order, template in PAGES:
        out.append({
            'slug': slug,
            'parent': by_id[parent][1] if parent else '',
            'title': title.replace('&amp;', '&'),
            'content': content,
            'menu_order': order,
        })
    return json.dumps(out, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, '..', 'inc', 'starter-pages.json'), 'w', encoding='utf-8') as f:
        f.write(build_json())

    out = sys.argv[1] if len(sys.argv) > 1 else 'astravita-pages.xml'
    with open(out, 'w', encoding='utf-8') as f:
        f.write(build())
    print('wrote', out, len(PAGES), 'pages')
