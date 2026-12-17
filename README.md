# Astra Vita — WordPress theme for astravita.pro

A night-sky constellation theme for the ASTRA VITA open ecosystem.

![screenshot](screenshot.png)

## Logo
The mark joins three things: **Auseklis** (the morning star) in the centre as the pole star, the **Big Dipper (Lielie Greizie Rati)** in its four seasonal positions around it (Pavasaris top, Vasara left, Rudens bottom, Ziema right), and the **infinity** loop.

`assets/img/`:
- `mark.svg`: full-colour mark (used in the hero)
- `mark-simple.svg`: small mark (header, footer)
- `favicon.svg`
- `dial.svg`: one dipper and the star, for the seasons section
- `logo.png` (transparent) and `logo-dark.png`: mark + ASTRA VITA + pro
- `og-image.jpg`: 1200×630 social image

Regenerate the SVGs with `python3 tools/gen_logo.py` (geometry is in the script). `tools/lockup.html` is the template for the PNG lockups.

## Effects
- **Animated logo hero**: the infinity loop draws itself, then a light runs along it; Auseklis draws in gold and fills red with a pulsing halo; the four dippers appear star by star and slowly turn around Auseklis, like the sky around the pole star. The logo tilts with the mouse. A glowing planet horizon sits under the chrome ASTRA VITA title, with digital rain of Latvian letters (Ā Č Ē Ģ Š Ž …) at the sides.
- **Seasons section**: as you scroll, the Big Dipper turns around Auseklis from Pavasaris to Ziema, and each season lights one step: Idea, Project, Team, Real result.
- **Place your own stars**: click the hero sky to add stars; each new star links to the last one, so visitors draw their own constellation. **Double-click** draws a heart constellation and shows "Love starts between stars".
- **Warp jump**: "Explore the ecosystem" sends the star field into warp speed before flying down to the projects.
- **Stardust trail** follows the cursor (mouse only).
- **Aurora borealis** curtains wave over the seasons section.
- **Ornament band**: a moving jostiņa of small Auseklis stars.
- **Hero starfield** (canvas): twinkling, drifting stars in brand colours, parallax on mouse, constellation lines that link stars around the cursor, shooting stars. Pauses when off-screen or the tab is hidden.
- **Aurora** blobs, film grain, cursor glow.
- **Title** rises letter by letter; **tagline** has a moving gold-red-violet shimmer; **Life · Knowledge · Freedom** cycles with a text-scramble effect (Latvian letters included).
- **Marquee** band of focus areas (filled/outlined words).
- **Intro paragraph lights up word by word** as you scroll; key words turn gold.
- **3D tilt cards** with a cursor spotlight and a glowing border that follows the pointer.
- **Project constellation**: each project card is a star; dashed animated lines connect them. Status badges (Live pulses green).
- Count-up stats, sticky principles column with outlined numbers, CTA with orbiting planets around the red star.
- Huge outlined **ASTRA VITA** footer word with a spotlight that follows the mouse.
- Magnetic buttons, reading-progress bar, header that hides on scroll down, circular-reveal mobile menu.
- All motion is switched off for visitors with *reduce motion* turned on.

## Privacy
Fonts (Unbounded, Manrope — SIL OFL) are bundled in `assets/fonts`. The theme makes no third-party requests.

## Install
Zip the folder (or use the release zip) → WordPress → Appearance → Themes → Add New → Upload → Activate.

## Settings
Appearance → Customize → **Astra Vita**:
- *Use the designed home page* — off shows the front page's own content (e.g. the current Elementor layout).
- Hero texts, rotating words, intro paragraph, e-mail, phone, social links, Volunteer/Partner links.

Appearance → Menus: *Primary* and *Footer*. Appearance → Widgets: **Newsletter** — put the Hostinger Reach subscription block here; it shows under “Get involved”.

Project list, pillars, steps, principles and marquee words are in `inc/data.php` (or filter them, e.g. `astravita_projects`, from a child theme).

Pages built with Elementor render full width without the theme's page header. Template **Full width (no title)** is also available.
