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


# ---- Infinity: two superellipse loops joined behind the medallion --------
def infinity(A=588, B=158, q=0.72, r=0.9, steps=120):
    """Smooth figure-eight. Returns (left, right) loops, each starting and ending at the centre."""
    def half(sign):
        pts = []
        for i in range(steps + 1):
            t = math.pi * i / steps
            s2 = math.sin(2 * t)
            x = A * math.sin(t) ** r
            y = -B * math.copysign(abs(s2) ** q, s2)
            pts.append((sign * x, y))
        return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts)
    return half(-1), half(1)


INF_L, INF_R = infinity()

# ---- shared defs ---------------------------------------------------------
DEFS = '''<defs>
<radialGradient id="avHalo"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".42"/><stop offset=".7" stop-color="#ff6a00" stop-opacity=".12"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
<radialGradient id="avDisc" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#3a2a6a"/><stop offset=".45" stop-color="#18235e"/><stop offset="1" stop-color="#080d2c"/></radialGradient>
<radialGradient id="avCore" r=".75"><stop offset="0" stop-color="#ff9a7c"/><stop offset=".55" stop-color="#f0434e"/><stop offset="1" stop-color="#b8182a"/></radialGradient>
<linearGradient id="avRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d5c"/><stop offset="1" stop-color="#a5111f"/></linearGradient>
<linearGradient id="avGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".45" stop-color="#f3b84f"/><stop offset=".75" stop-color="#c8831f"/><stop offset="1" stop-color="#ffe29a"/></linearGradient>
<radialGradient id="avStar"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#fff1c4" stop-opacity=".95"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>
<linearGradient id="avFlare" x1="0" x2="1"><stop offset="0" stop-color="#bfe8ff" stop-opacity="0"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#bfe8ff" stop-opacity="0"/></linearGradient>
<linearGradient id="avShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="avBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="avBlurS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>'''


def medallion(R=205, S=60, L=180, ticks=True, cls='lg-medal'):
    fill, core, lines = star_paths(S, L)
    tk = ''
    if ticks:
        segs = []
        for i in range(60):
            a = math.radians(i * 6)
            r1 = R - 34 if i % 5 == 0 else R - 26
            segs.append(f'M{f(r1 * math.cos(a))} {f(r1 * math.sin(a))}L{f((R - 18) * math.cos(a))} {f((R - 18) * math.sin(a))}')
        tk = f'<path class="lg-ticks" d="{"".join(segs)}" stroke="#d6b06a" stroke-width="2.4" opacity=".55"/>'
    return f'''<g class="{cls}">
<circle r="{f(R * .62)}" fill="url(#avHalo)" opacity=".55"/>
<g class="lg-star">
<path class="sf" d="{fill}" fill="url(#avRed)"/>
<path class="sc" d="{core}" fill="url(#avCore)"/>
<path class="sl-s" d="{lines}" fill="none" stroke="#5a2c06" stroke-width="13" stroke-linecap="round" opacity=".7"/>
<path class="sl" d="{lines}" fill="none" stroke="url(#avGold)" stroke-width="8.5" stroke-linecap="round" pathLength="1000"/>
<path class="sl-h" d="{lines}" fill="none" stroke="#fff6d6" stroke-width="2" stroke-linecap="round" opacity=".55" transform="translate(-1.5 -1.5)"/>
</g>
</g>'''


def sparkle(x, y, s, j):
    return (f'<g transform="translate({f(x)} {f(y)})"><g class="ds" style="--j:{j}">'
            f'<circle r="{f(30 * s)}" fill="url(#avStar)"/>'
            f'<path d="M{f(-44 * s)} 0L0 {f(-2.6 * s)}L{f(44 * s)} 0L0 {f(2.6 * s)}ZM0 {f(-38 * s)}L{f(2.6 * s)} 0L0 {f(38 * s)}L{f(-2.6 * s)} 0Z" fill="#fff6d8" opacity=".9"/>'
            f'<circle r="{f(9.5 * s)}" fill="#fffdf3"/></g></g>')


def dippers_full():
    out = []
    for k, name in enumerate(NAMES):
        pts = dipper_pts(k)
        d = tube_d(pts, rim=48)
        stars = ''.join(sparkle(x, y, 0.72 + 0.16 * (3.4 - MAG[j]), j) for j, (x, y) in enumerate(pts))
        out.append(
            f'<g class="dipper dipper--{name}" style="--k:{k}">'
            f'<path class="dl dl-glow" d="{d}" stroke="#ff8a2a" stroke-width="42" opacity=".5" filter="url(#avBlur)" pathLength="1000"/>'
            f'<path class="dl" d="{d}" stroke="#5e2a06" stroke-width="27" opacity=".6" transform="translate(3 4)" pathLength="1000"/>'
            f'<path class="dl" d="{d}" stroke="#c9681a" stroke-width="23" pathLength="1000"/>'
            f'<path class="dl" d="{d}" stroke="#f59c34" stroke-width="15" pathLength="1000"/>'
            f'<path class="dl" d="{d}" stroke="#ffe0a0" stroke-width="4.5" opacity=".9" transform="translate(-3 -4)" pathLength="1000"/>'
            f'<g class="dstars">{stars}</g></g>')
    return ''.join(out)


rays = ''.join(
    f'<path d="M{f(215 * math.cos(a))} {f(215 * math.sin(a))}L{f((470 if i % 2 else 360) * math.cos(a))} {f((470 if i % 2 else 360) * math.sin(a))}"/>'
    for i, a in enumerate(math.radians(d + 3.75) for d in range(0, 360, 15)))

# ---- full colour mark -----------------------------------------------------
full = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-640 -490 1280 980" class="av-logo">
{DEFS}
<circle class="lg-halo" r="520" fill="url(#avHalo)"/>
<g class="lg-rays" stroke="#ffd08a" stroke-width="2" opacity=".28">{rays}</g>
<g class="lg-inf" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path class="inf-glow" d="{INF_L}" stroke="#4fb6ff" stroke-width="30" opacity=".35" filter="url(#avBlur)"/>
<path class="inf-a" d="{INF_L}" stroke="#8fd3ff" stroke-width="13" pathLength="1000"/>
<path class="inf-b" d="{INF_L}" stroke="#f2fbff" stroke-width="3.2" pathLength="1000"/>
<path class="inf-run" d="{INF_L}" stroke="#ffffff" stroke-width="8" pathLength="1000" opacity="0"/>
<path class="inf-glow" d="{INF_R}" stroke="#4fb6ff" stroke-width="30" opacity=".35" filter="url(#avBlur)"/>
<path class="inf-a" d="{INF_R}" stroke="#8fd3ff" stroke-width="13" pathLength="1000"/>
<path class="inf-b" d="{INF_R}" stroke="#f2fbff" stroke-width="3.2" pathLength="1000"/>
<path class="inf-run" d="{INF_R}" stroke="#ffffff" stroke-width="8" pathLength="1000" opacity="0"/>
</g>
<g class="lg-dippers"><g class="lg-spin" fill="none" stroke-linecap="round" stroke-linejoin="round">{dippers_full()}</g></g>
{medallion()}
<g class="lg-flare">
<rect x="-640" y="-7" width="1280" height="14" fill="url(#avFlare)" opacity=".35" filter="url(#avBlurS)"/>
<rect x="-640" y="-1.4" width="1280" height="2.8" fill="url(#avFlare)" opacity=".85"/>
<ellipse rx="120" ry="5" fill="#fff" opacity=".8" filter="url(#avBlurS)"/>
</g>
</svg>'''
open(os.path.join(OUT, 'mark.svg'), 'w').write(full)

# ---- small mark (header, footer): medallion + bold dipper tubes ----------
SM_DEFS = DEFS.replace('id="av', 'id="avm').replace('url(#av', 'url(#avm')


def small_mark():
    tubes = ''.join(f'<path d="{tube_d(dipper_pts(k), rim=50)}"/>' for k in range(4))
    dots = ''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="15"/>' for k in range(4) for x, y in dipper_pts(k))
    med = medallion(R=205, S=62, L=182, ticks=False, cls='m-medal').replace('url(#av', 'url(#avm')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-480 -480 960 960" class="av-mark">
{SM_DEFS}
<g class="m-dippers"><g fill="none" stroke="#c9681a" stroke-width="40" stroke-linecap="round" stroke-linejoin="round">{tubes}</g>
<g fill="none" stroke="#ffc565" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">{tubes}</g>
<g fill="#fffaf0">{dots}</g></g>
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
dial_med = medallion(R=118, S=34, L=104, ticks=False, cls='dial-medal').replace('url(#av', 'url(#avd')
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
