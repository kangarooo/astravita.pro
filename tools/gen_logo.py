"""Generate the Astra Vita mark: Auseklis + the Big Dipper in its four seasonal
positions around the pole star + an infinity loop. Run: python3 tools/gen_logo.py"""
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
os.makedirs(OUT, exist_ok=True)

def f(v): return f'{v:.1f}'.rstrip('0').rstrip('.')

# ---- Auseklis: "#" grid with an X in every arm --------------------------
S, L = 46, 136            # half side of the centre square, arm length
def rot(p, k):            # rotate by k*90deg clockwise on screen
    x, y = p
    for _ in range(k % 4): x, y = -y, x
    return (x, y)

def star_paths(S=S, L=L):
    arm = [(-S, -L), (0, -(L + S) / 2), (S, -L), (S, -S), (-S, -S)]   # top arm silhouette
    arms = [[rot(p, k) for p in arm] for k in range(4)]
    star_lines = []
    for k in range(4):
        for a, b in [((-S, -L), (-S, -S)), ((S, -L), (S, -S)),
                     ((-S, -L), (S, -S)), ((S, -L), (-S, -S)), ((-S, -S), (S, -S))]:
            star_lines.append((rot(a, k), rot(b, k)))
    fill = ''.join('M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in a) + 'Z' for a in arms)
    fill += f'M{-S} {-S}H{S}V{S}H{-S}Z'
    line = ''.join(f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}' for a, b in star_lines)
    return fill, line

# ---- Big Dipper ----------------------------------------------------------
# Summer (Vasara) position, measured from the seasonal chart, pole star at 0,0.
# Order: Merak, Dubhe, Phecda, Megrez, Alioth, Mizar, Alkaid
summer = [(-335, 10), (-267, 10), (-355, -82), (-303, -110), (-297, -175), (-275, -238), (-297, -300)]
SHIFT, SCALE = 95, 1.0     # pull the dippers toward the centre
summer = [((x + SHIFT) * SCALE, (y - 5) * SCALE) for x, y in summer]
edges = [(6, 5), (5, 4), (4, 3), (3, 1), (1, 0), (0, 2), (2, 3)]
mag = [2.4, 1.8, 2.4, 3.3, 1.8, 2.1, 1.9]           # apparent magnitudes -> dot size
seasons = [('summer', 0), ('autumn', 3), ('winter', 2), ('spring', 1)]  # Vasara left, Rudens bottom, Ziema right, Pavasaris top

def dipper(k):
    pts = [rot(p, k) for p in summer]
    lines = ''.join(f'M{f(pts[a][0])} {f(pts[a][1])}L{f(pts[b][0])} {f(pts[b][1])}' for a, b in edges)
    dots = [(x, y, 4.6 - mag[i]) for i, (x, y) in enumerate(pts)]
    return lines, dots

# ---- Infinity (lemniscate of Bernoulli) ----------------------------------
def lemniscate(a=455, ry=0.62, n=240):
    pts = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n
        d = 1 + math.sin(t) ** 2
        pts.append((a * math.cos(t) / d, ry * 2.0 * a * math.sin(t) * math.cos(t) / d))
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'

INF = lemniscate()
FILL, LINE = star_paths()

def dippers_svg(dot_attr='class="ds"', rk=2.6):
    out = []
    for name, k in seasons:
        lines, dots = dipper(k)
        circles = ''.join(f'<circle {dot_attr} cx="{f(x)}" cy="{f(y)}" r="{f(r*rk)}" style="--j:{j}"/>' for j, (x, y, r) in enumerate(dots))
        out.append(f'<g class="dipper dipper--{name}" style="--k:{seasons.index((name, k))}"><path class="dl" d="{lines}" pathLength="1000"/>{circles}</g>')
    return ''.join(out)

rays = ''.join(
    f'<path d="M{f(150*math.cos(a))} {f(150*math.sin(a))}L{f((320 if i%2 else 230)*math.cos(a))} {f((320 if i%2 else 230)*math.sin(a))}"/>'
    for i, a in enumerate(math.radians(d) for d in range(0, 360, 15)))

# Full colour mark (standalone file, works anywhere)
full = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -430 1000 860" class="av-logo">
<defs>
<radialGradient id="avGlow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
<linearGradient id="avRed" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#ff4a5c"/><stop offset="1" stop-color="#a3121f"/></linearGradient>
<linearGradient id="avGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#f0b44c"/><stop offset="1" stop-color="#b8761e"/></linearGradient>
<filter id="avBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<g class="lg-inf" fill="none" stroke-linecap="round">
<path class="inf-glow" d="{INF}" stroke="#4fb6ff" stroke-width="18" opacity=".35" filter="url(#avBlur)"/>
<path class="inf-a" d="{INF}" stroke="#6cc8ff" stroke-width="5" pathLength="1000"/>
<path class="inf-b" d="{INF}" stroke="#e8f6ff" stroke-width="1.6" pathLength="1000"/>
<path class="inf-run" d="{INF}" stroke="#ffffff" stroke-width="5" pathLength="1000" opacity="0"/>
</g>
<g class="lg-rays" stroke="#ffcf7a" stroke-width="2" opacity=".35">{rays}</g>
<circle class="lg-halo" r="190" fill="url(#avGlow)"/>
<g class="lg-dippers" fill="none" stroke="#ffb54d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
{dippers_svg('class="ds" fill="#fff3d0" stroke="#ffc46b" stroke-width="2"')}
</g>
<g class="lg-star">
<path class="sf" d="{FILL}" fill="url(#avRed)"/>
<path class="sl" d="{LINE}" fill="none" stroke="url(#avGold)" stroke-width="7" stroke-linecap="round" pathLength="1000"/>
</g>
</svg>'''
open(os.path.join(OUT, 'mark.svg'), 'w').write(full)
FILL, LINE = star_paths(62, 182)

# One-colour / CSS-styled mark for small sizes (header, footer, favicon)
simple = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-420 -420 840 840" class="av-mark">
<g class="m-dippers" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">{dippers_svg('class="ds" fill="currentColor" stroke="none"', 8)}</g>
<path class="m-fill" d="{FILL}" fill="#ff3348"/>
<path class="m-line" d="{LINE}" fill="none" stroke="#f0c06a" stroke-width="16" stroke-linecap="round"/>
</svg>'''
open(os.path.join(OUT, 'mark-simple.svg'), 'w').write(simple)

# Favicon: star + dippers, bold
fav = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-420 -420 840 840"><rect x="-420" y="-420" width="840" height="840" rx="190" fill="#0b1126"/>
<g fill="none" stroke="#ffc46b" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">{''.join(f'<path d="{dipper(k)[0]}"/>' for _, k in seasons)}</g>
<path d="{FILL}" fill="#ff3348"/><path d="{LINE}" fill="none" stroke="#ffd98a" stroke-width="24" stroke-linecap="round"/></svg>'''
open(os.path.join(OUT, 'favicon.svg'), 'w').write(fav)
print('ok', len(full), len(simple), len(fav))

FILL, LINE = star_paths(40, 118)
lines, dots = dipper(0)
dial = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-430 -430 860 860" class="av-dial">
<g class="dial-dipper" transform="rotate(90)" fill="none" stroke="#ffb54d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="{lines}"/>{''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r*3)}" fill="#fff3d0" stroke="none"/>' for x, y, r in dots)}</g>
<path d="{FILL}" fill="#ff3348"/><path d="{LINE}" fill="none" stroke="#f0c06a" stroke-width="7" stroke-linecap="round"/>
</svg>'''
open(os.path.join(OUT, 'dial.svg'), 'w').write(dial)
