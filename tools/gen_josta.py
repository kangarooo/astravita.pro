"""Generate a woven belt tile in the style of the Lielvārde belt (Lielvārdes josta):
red on cream, toothed borders, stepped diamonds, an Auseklis and a serpent (zalktis)
zigzag, all on a weaving grid. Run: python3 tools/gen_josta.py"""
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
H = 27            # rows (threads across the belt)
MID = H // 2


def seg_dist(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy or 1)))
    return math.hypot(px - ax - t * vx, py - ay - t * vy)


def motif_diamond(dx, dy):
    d = abs(dx) + abs(dy)
    if d in (8, 6):
        return True
    if d <= 3 and (dx == 0 or dy == 0):          # cross in the middle
        return True
    return d == 4 and abs(dx) % 2 == 0           # dotted inner ring


def auseklis_lines(S=3, L=8):
    def rot(p, k):
        x, y = p
        for _ in range(k):
            x, y = -y, x
        return x, y
    out = []
    for k in range(4):
        for a, b in [((-S, -L), (-S, -S)), ((S, -L), (S, -S)), ((-S, -L), (S, -S)), ((S, -L), (-S, -S)), ((-S, -S), (S, -S))]:
            out.append((rot(a, k), rot(b, k)))
    return out


AUS = auseklis_lines()


def motif_auseklis(dx, dy):
    return any(seg_dist(dx, dy, a[0], a[1], b[0], b[1]) < 0.42 for a, b in AUS) and not (abs(dx) < 2.5 and abs(dy) < 2.5 and (dx + dy) % 2)


def motif_zalktis(dx, dy):
    # two interlaced zigzags make a chain of diamonds (serpent / zalktis)
    p = (dx + 32) % 8
    z = abs(p - 4)
    return abs(dy) == z + 1 or (abs(dy) == 5 - z and abs(dy) <= 5) or (dy == 0 and p == 4)


# tile: [motif, half width]
LAYOUT = [(motif_diamond, 9), (None, 1), (motif_auseklis, 9), (None, 1), (motif_zalktis, 8), (None, 1)]


def build():
    cols = []
    for motif, hw in LAYOUT:
        if motif is None:
            # separator: a small vertical bar with a dot either side
            for dx in range(-1, 2):
                cols.append([(dx == 0 and abs(y - MID) <= 4) or (dx != 0 and abs(y - MID) == 6) for y in range(H)])
            continue
        for dx in range(-hw, hw + 1):
            cols.append([abs(y - MID) <= 8 and motif(dx, y - MID) for y in range(H)])
    W = len(cols)
    grid = [[False] * W for _ in range(H)]
    for x in range(W):
        for y in range(H):
            grid[y][x] = cols[x][y]
    # borders: solid edge, gap, teeth (zobiņi), gap
    for x in range(W):
        for y, on in [(0, True), (1, False), (2, x % 2 == 0), (3, x % 4 in (1, 2)), (4, False)]:
            grid[y][x] = on
            grid[H - 1 - y][x] = on
    return grid, W


def svg(grid, W, fg, bg, edge, name):
    rects = []
    for y, row in enumerate(grid):
        x = 0
        while x < W:
            if row[x]:
                s = x
                while x < W and row[x]:
                    x += 1
                col = edge if y in (0, H - 1) else fg
                rects.append(f'<rect x="{s}" y="{y}" width="{x - s}" height="1" fill="{col}"/>')
            else:
                x += 1
    body = ''.join(rects)
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W * 2}" height="{H * 2}" shape-rendering="crispEdges">'
           f'<rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>')
    open(os.path.join(OUT, name), 'w').write(doc)
    return W


grid, W = build()
svg(grid, W, '#b3182c', '#f3ead8', '#8e1020', 'josta.svg')          # classic: red on cream
svg(grid, W, '#f0c06a', '#0b1126', '#ff3348', 'josta-dark.svg')     # night: gold on deep blue
print('tile', W, 'x', H)


# vertical belt (rotated grid) for side edges
vgrid = [[grid[y][x] for y in range(H)] for x in range(W)]
rects = []
for y, row in enumerate(vgrid):
    for x, on in enumerate(row):
        if on:
            col = '#8e1020' if x in (0, H - 1) else '#b3182c'
            rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{col}"/>')
open(os.path.join(OUT, 'josta-v.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {H} {W}" width="{H * 2}" height="{W * 2}" shape-rendering="crispEdges">'
    f'<rect width="{H}" height="{W}" fill="#f3ead8"/>{"".join(rects)}</svg>')
