"""Generate the Astra Vita mark (v2): Auseklis in a dark medallion, the Big Dipper
in four positions as glowing gold tubes fixed to the medallion (turning around the
pole star), sparkle stars, and a wide infinity loop with a horizontal light flare.
Geometry measured from the owner's design (2000 px artwork, medallion centre = 0,0).
Run: python3 tools/gen_logo.py"""
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
os.makedirs(OUT, exist_ok=True)


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def rot(p, k):  # rotate by k*90deg clockwise on screen (y down)
    x, y = p
    for _ in range(k % 4):
        x, y = -y, x
    return (x, y)


# ---- Auseklis: "#" grid with an X in every arm ---------------------------
def star_paths(S, L):
    arm = [(-S, -L), (0, -(L + S) / 2), (S, -L), (S, -S), (-S, -S)]
    fill = ''.join('M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in [rot(p, k) for p in arm]) + 'Z' for k in range(4))
    core = f'M{-S} {-S}H{S}V{S}H{-S}Z'
    lines = []
    for k in range(4):
        for a, b in [((-S, -L), (-S, -S)), ((S, -L), (S, -S)), ((-S, -L), (S, -S)), ((S, -L), (-S, -S)), ((-S, -S), (S, -S))]:
            a, b = rot(a, k), rot(b, k)
            lines.append(f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}')
    return fill, core, ''.join(lines)


# ---- Big Dipper, top position (measured), clockwise copies ---------------
# Alkaid, Mizar, Alioth, Megrez, Dubhe, Merak, Phecda
TOP = [(122, -445), (67, -390), (0, -365), (-68, -337), (-133, -377), (-223, -285), (-178, -230)]
EDGES = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)]
MAG = [1.9, 2.1, 1.8, 3.3, 1.8, 2.4, 2.4]
NAMES = ['spring', 'summer', 'autumn', 'winter']  # top, right, bottom, left (clockwise)


def dipper_pts(k, scale=1.0):
    return [rot((x * scale, y * scale), k) for x, y in TOP]


def tube_d(pts, rim=None):
    d = ''.join(f'M{f(pts[a][0])} {f(pts[a][1])}L{f(pts[b][0])} {f(pts[b][1])}' for a, b in EDGES)
    if rim:  # stem from Phecda into the corner of Auseklis' centre square
        x, y = pts[6]
        cx, cy = math.copysign(rim, x), math.copysign(rim, y)
        d += f'M{f(x)} {f(y)}L{f(cx)} {f(cy)}'
    return d


# ---- Infinity: wide, flat lemniscate (as in the owner's design) -------------
def lemniscate(a=582, ry=0.62, n=240):  # the earlier, rounder infinity
    pts = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n
        d = 1 + math.sin(t) ** 2
        pts.append((a * math.cos(t) / d, ry * 2.0 * a * math.sin(t) * math.cos(t) / d))
    return pts


def pathd(pts, close=True):
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + ('Z' if close else '')


INF_PTS = lemniscate()
INF = pathd(INF_PTS)                       # starts at the right end, traced in one stroke
INF_OUT = pathd(lemniscate(606, 0.67))     # thin outer orbit line
# small sparkles strewn along the loop
_dust = [INF_PTS[i] for i in (14, 33, 52, 71, 98, 134, 153, 172, 191, 218)]
DUST = ''.join(f'<circle cx="{f(x)}" cy="{f(y + (7 if i % 2 else -7))}" r="{2.6 if i % 3 else 3.6}"/>' for i, (x, y) in enumerate(_dust))

# ---- shared defs (no blur filters: they are slow to repaint) -----------------
DEFS = '''<defs>
<radialGradient id="avHalo"><stop offset="0" stop-color="#fff0e0" stop-opacity=".95"/><stop offset=".14" stop-color="#ff6a5a" stop-opacity=".55"/><stop offset=".4" stop-color="#5a8cff" stop-opacity=".12"/><stop offset="1" stop-color="#2a4cff" stop-opacity="0"/></radialGradient>
<linearGradient id="avCore" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2404f"/><stop offset=".55" stop-color="#d0202f"/><stop offset="1" stop-color="#9c0f1c"/></linearGradient>
<linearGradient id="avRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d5c"/><stop offset="1" stop-color="#a5111f"/></linearGradient>
<linearGradient id="avGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".45" stop-color="#f3b84f"/><stop offset=".75" stop-color="#c8831f"/><stop offset="1" stop-color="#ffe29a"/></linearGradient>
<radialGradient id="avStar"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#fff1c4" stop-opacity=".95"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>
<linearGradient id="avFlare" x1="0" x2="1"><stop offset="0" stop-color="#bfe8ff" stop-opacity="0"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#bfe8ff" stop-opacity="0"/></linearGradient>
<linearGradient id="avRay" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe3ff" stop-opacity="0"/></linearGradient>
</defs>'''


def medallion(R=205, S=66, L=196, ticks=False, cls='lg-medal', halo=True):
    fill, core, lines = star_paths(S, L)
    h = f'<circle r="{f(R * .62)}" fill="url(#avHalo)" opacity=".55"/>' if halo else ''
    return f'''<g class="{cls}">{h}
<g class="lg-star">
<path class="sf" d="{fill}" fill="url(#avRed)"/>
<path class="sc" d="{core}" fill="url(#avCore)"/>
<path class="sl-s" d="{lines}" fill="none" stroke="#5a2c06" stroke-width="13" stroke-linecap="round" opacity=".7"/>
<path class="sl" d="{lines}" fill="none" stroke="url(#avGold)" stroke-width="8.5" stroke-linecap="round" pathLength="1000"/>
<path class="sl-h" d="{lines}" fill="none" stroke="#fff6d6" stroke-width="2" stroke-linecap="round" opacity=".55" transform="translate(-1.5 -1.5)"/>
</g>
</g>'''


def sparkle(x, y, s, j):
    tw = ' tw' if j in (1, 4) else ''   # these twinkle later, on all four dippers together
    return (f'<g transform="translate({f(x)} {f(y)})"><g class="ds{tw}" style="--j:{j}">'
            f'<circle r="{f(30 * s)}" fill="url(#avStar)"/>'
            f'<path d="M{f(-44 * s)} 0L0 {f(-2.6 * s)}L{f(44 * s)} 0L0 {f(2.6 * s)}ZM0 {f(-38 * s)}L{f(2.6 * s)} 0L0 {f(38 * s)}L{f(-2.6 * s)} 0Z" fill="#fff6d8" opacity=".9"/>'
            f'<circle r="{f(9.5 * s)}" fill="#fffdf3"/></g></g>')


def dippers_full():
    out = []
    for k, name in enumerate(NAMES):
        pts = dipper_pts(k, 1.04)
        d = tube_d(pts)
        stars = ''.join(sparkle(x, y, 1.3 + 0.22 * (3.4 - MAG[j]), j) for j, (x, y) in enumerate(pts))
        out.append(
            f'<g class="dipper dipper--{name}" style="--k:{k}">'
            f'<path d="{d}" stroke="#ff8a2a" stroke-width="68" opacity=".08"/>'
            f'<path d="{d}" stroke="#ff9a3c" stroke-width="48" opacity=".14"/>'
            f'<path d="{d}" stroke="#5e2a06" stroke-width="34" opacity=".6" transform="translate(3 5)"/>'
            f'<path d="{d}" stroke="#c9681a" stroke-width="30"/>'
            f'<path d="{d}" stroke="#f59c34" stroke-width="20"/>'
            f'<path d="{d}" stroke="#ffe0a0" stroke-width="6" opacity=".9" transform="translate(-4 -5)"/>'
            f'<g class="dstars">{stars}</g></g>')
    return ''.join(out)


# light rays: thin tapered wedges from the star
_rays = []
for i in range(48):
    a = math.radians(i * 7.5 + 3.75)
    r1, r2 = 150, (560 if i % 4 == 0 else 430 if i % 2 == 0 else 330)
    w = 7 if i % 4 == 0 else 5
    c, s = math.cos(a), math.sin(a)
    px, py = -s * w, c * w
    _rays.append(f'M{f(r1 * c + px)} {f(r1 * s + py)}L{f(r2 * c)} {f(r2 * s)}L{f(r1 * c - px)} {f(r1 * s - py)}Z')
RAYS = ''.join(_rays)

VB = 'viewBox="-640 -520 1280 1040"'


def svg(body, prefix, cls):
    d = DEFS.replace('id="av', f'id="{prefix}').replace('url(#av', f'url(#{prefix}')
    body = body.replace('url(#av', f'url(#{prefix}')
    return f'<svg xmlns="http://www.w3.org/2000/svg" {VB} class="{cls}">\n{d}\n{body}\n</svg>'


INF_G = f'''<g class="lg-inf" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path class="inf-glow" d="{INF}" stroke="#4fb6ff" stroke-width="30" opacity=".1" pathLength="1000"/>
<path class="inf-glow" d="{INF}" stroke="#6cc8ff" stroke-width="16" opacity=".18" pathLength="1000"/>
<path class="inf-o" d="{INF_OUT}" stroke="#9fd8ff" stroke-width="1.6" opacity=".5" pathLength="1000"/>
<path class="inf-a" d="{INF}" stroke="#8fd3ff" stroke-width="6.5" pathLength="1000"/>
<path class="inf-b" d="{INF}" stroke="#f4fbff" stroke-width="2.2" pathLength="1000"/>
<path class="inf-run" d="{INF}" stroke="#ffffff" stroke-width="6" pathLength="1000" opacity="0"/>
<g class="inf-dust" fill="#e8f6ff" stroke="none">{DUST}</g>
</g>'''
RAYS_G = f'<path class="lg-rays-p" d="{RAYS}" fill="url(#avRay)" opacity=".28"/>'
FLARE_G = '''<g class="lg-flare">
<rect x="-640" y="-6" width="1280" height="12" fill="url(#avFlare)" opacity=".18"/>
<rect x="-640" y="-1.4" width="1280" height="2.8" fill="url(#avFlare)" opacity=".85"/>
<ellipse rx="130" ry="4" fill="#fff" opacity=".7"/>
</g>'''
DIPPERS_G = f'<g class="lg-dippers"><g class="lg-spin" fill="none" stroke-linecap="round" stroke-linejoin="round">{dippers_full()}</g></g>'

# ---- full colour mark (one file: images, lockups) -----------------------------
full = svg(f'''<circle class="lg-halo" r="440" fill="url(#avHalo)" opacity=".7"/>
<g class="lg-rays">{RAYS_G}</g>
{INF_G}
{DIPPERS_G}
{medallion(halo=False)}
{FLARE_G}''', 'av', 'av-logo')
open(os.path.join(OUT, 'mark.svg'), 'w').write(full)

# ---- hero layers: stacked so the browser can turn/scale them without repainting
open(os.path.join(OUT, 'mark-rays.svg'), 'w').write(svg(RAYS_G, 'avR', 'av-l'))
open(os.path.join(OUT, 'mark-inf.svg'), 'w').write(svg(INF_G, 'avI', 'av-l'))
open(os.path.join(OUT, 'mark-dippers.svg'), 'w').write(svg(f'<g class="lg-spin" fill="none" stroke-linecap="round" stroke-linejoin="round">{dippers_full()}</g>', 'avD', 'av-l'))
open(os.path.join(OUT, 'mark-star.svg'), 'w').write(svg(medallion(halo=False), 'avS', 'av-l'))

# ---- small mark (header, footer): medallion + bold dipper tubes ----------
SM_DEFS = DEFS.replace('id="av', 'id="avm').replace('url(#av', 'url(#avm')


def small_mark():
    tubes = ''.join(f'<path d="{tube_d(dipper_pts(k))}"/>' for k in range(4))
    dots = ''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="15"/>' for k in range(4) for x, y in dipper_pts(k))
    med = medallion(R=205, S=62, L=182, cls='m-medal', halo=False).replace('url(#av', 'url(#avm')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-480 -480 960 960" class="av-mark">
{SM_DEFS}
<g class="m-inf" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="scale(.8)">
<path d="{INF}" stroke="#4fb6ff" stroke-width="62" opacity=".18"/>
<path d="{INF}" stroke="#5cc0ff" stroke-width="34"/>
<path d="{INF}" stroke="#e8f7ff" stroke-width="12"/></g>
<g class="m-spin"><g class="m-dippers"><g fill="none" stroke="#c9681a" stroke-width="40" stroke-linecap="round" stroke-linejoin="round">{tubes}</g>
<g fill="none" stroke="#ffc565" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">{tubes}</g>
<g fill="#fffaf0">{dots}</g></g></g>
{med}
</svg>'''


simple = small_mark()
open(os.path.join(OUT, 'mark-simple.svg'), 'w').write(simple)

# ---- favicon: the medallion alone, bold --------------------------------------
fill, core, lines = star_paths(66, 186)
fav = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-250 -250 500 500">
<rect x="-250" y="-250" width="500" height="500" rx="110" fill="#0b1240"/>
<path d="{fill}" fill="#ff3348"/><path d="{core}" fill="#ff6a5a"/>
<path d="{lines}" fill="none" stroke="#ffd98a" stroke-width="20" stroke-linecap="round"/></svg>'''
open(os.path.join(OUT, 'favicon.svg'), 'w').write(fav)

# ---- small Auseklis ornament (for "pro" and bullets) -------------------------
fill, core, lines = star_paths(60, 180)
mini = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 400 400">
<path d="{fill}" fill="#e8283c"/><path d="{core}" fill="#ff6a5a"/>
<path d="{lines}" fill="none" stroke="#ffcf6e" stroke-width="16" stroke-linecap="round"/></svg>'''
open(os.path.join(OUT, 'auseklis.svg'), 'w').write(mini)

# ---- seasons dial: chart dipper + medallion ---------------------------------
summer = [(-335, 10), (-267, 10), (-355, -82), (-303, -110), (-297, -175), (-275, -238), (-297, -300)]
summer = [(x + 95, y - 5) for x, y in summer]
dedges = [(6, 5), (5, 4), (4, 3), (3, 1), (1, 0), (0, 2), (2, 3)]
dmag = [2.4, 1.8, 2.4, 3.3, 1.8, 2.1, 1.9]
dl = ''.join(f'M{f(summer[a][0])} {f(summer[a][1])}L{f(summer[b][0])} {f(summer[b][1])}' for a, b in dedges)
dial_med = medallion(R=118, S=34, L=104, cls='dial-medal').replace('url(#av', 'url(#avd')
dial = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-430 -430 860 860" class="av-dial">
{DEFS.replace('id="av', 'id="avd').replace('url(#av', 'url(#avd')}
<g class="dial-dipper" transform="rotate(90)" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="{dl}" stroke="#c9681a" stroke-width="13"/><path d="{dl}" stroke="#f59c34" stroke-width="8"/><path d="{dl}" stroke="#ffe0a0" stroke-width="2.4" transform="translate(-1.5 -2)"/>
{''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f((4.6 - dmag[i]) * 3.4)}" fill="#fffaf0" stroke="none" style="filter:drop-shadow(0 0 6px #ffb347)"/>' for i, (x, y) in enumerate(summer))}
</g>
{dial_med}
</svg>'''
open(os.path.join(OUT, 'dial.svg'), 'w').write(dial)
print('ok', len(full), len(simple), len(fav), len(dial))
