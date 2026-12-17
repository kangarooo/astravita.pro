# Astra Vita — WordPress theme for astravita.pro

A night-sky constellation theme for the ASTRA VITA open ecosystem.

![screenshot](screenshot.png)

## Effects
- **Hero starfield** (canvas): twinkling, drifting stars in brand colours, parallax on mouse, constellation lines that link stars around the cursor, shooting stars. Pauses when off-screen or the tab is hidden.
- **Aurora** blobs, film grain, cursor glow.
- **Title** rises letter by letter; **tagline** has a moving gold-red-violet shimmer; **Life · Knowledge · Freedom** cycles with a text-scramble effect (Latvian letters included).
- **Marquee** band of focus areas (filled/outlined words).
- **Intro paragraph lights up word by word** as you scroll; key words turn gold.
- **3D tilt cards** with a cursor spotlight and a glowing border that follows the pointer.
- **Project constellation**: each project card is a star; dashed animated lines connect them. Status badges (Live pulses green).
- **Idea → Project → Team → Real result** line draws itself as you scroll and lights each step.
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

Project list, pillars, steps, principles, marquee words and footer network links are in `inc/data.php` (or filter them, e.g. `astravita_projects`, from a child theme).

Pages built with Elementor render full width without the theme's page header. Template **Full width (no title)** is also available.
