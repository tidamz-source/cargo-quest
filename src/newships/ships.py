import json, math
from gen import *

def secs_ell(L):  # [(z, cx, cy, rx, ry)] -> sections ellipse 12 pts
    return [(z, ring_pts(cx, cy, rx, ry, 12, math.pi / 12)) for z, cx, cy, rx, ry in L]

def side_decals(M, x, y0, y1, z0, z1, row):
    # côté droit (x>0) lisible depuis la droite, côté gauche lisible depuis la gauche
    decal(M, row, (x, y0, z1), (x, y0, z0), (x, y1, z0), (x, y1, z1))
    decal(M, row, (-x, y0, z0), (-x, y0, z1), (-x, y1, z1), (-x, y1, z0))

# ============ 1. CLEPSYDRE : coursier, nacelles en sablier ============
def clepsydre():
    M = Mesh()
    fus = [(-6.2, rect_pts(0, 0.05, 0.14, 0.1, 0.03)), (-4.6, rect_pts(0, 0.05, 0.9, 0.62, 0.22)), (-2.0, rect_pts(0, 0.05, 1.5, 1.0, 0.34)),
           (1.2, rect_pts(0, 0.05, 1.62, 1.08, 0.36)), (4.0, rect_pts(0, 0.02, 1.3, 0.9, 0.3)), (5.1, rect_pts(0, 0.0, 1.0, 0.72, 0.24))]
    loft(M, 'hull', fus, tones=['plate', 'hull', 'hull', 'mid', 'dark'])
    # verrière
    loft(M, 'glass', [(-3.9, rect_pts(0, 0.42, 0.3, 0.12, 0.05)), (-2.9, rect_pts(0, 0.6, 0.86, 0.34, 0.14)), (-1.4, rect_pts(0, 0.62, 0.9, 0.36, 0.15)), (-0.6, rect_pts(0, 0.5, 0.6, 0.16, 0.06))])
    # liseré d'accent sur le dos
    loft(M, 'acc', [(-1.0, rect_pts(0, 0.6, 0.5, 0.08, 0.02)), (3.6, rect_pts(0, 0.48, 0.44, 0.08, 0.02))])
    # dérive
    loft(M, 'acc', [(1.6, rect_pts(0, 0.62, 0.08, 0.12, 0)), (4.7, rect_pts(0, 1.08, 0.08, 1.0, 0))])
    # pylônes / ailes en flèche (côté droit, puis miroir)
    plate(M, 'mid', [(0.72, -0.05, -1.2), (2.25, -0.05, 0.0), (2.25, -0.05, 1.7), (0.72, -0.05, 2.1)], 0.14)
    plate(M, 'acc', [(0.75, 0.04, -0.9), (2.2, 0.04, 0.15), (2.2, 0.04, 0.5), (0.75, 0.04, -0.3)], 0.05)
    # nacelle en sablier
    cx = 2.55
    nac = [(-1.5, cx, 0, 0.16, 0.16), (-0.9, cx, 0, 0.58, 0.58), (0.15, cx, 0, 0.62, 0.62), (0.75, cx, 0, 0.3, 0.3), (1.35, cx, 0, 0.62, 0.62), (2.9, cx, 0, 0.6, 0.6), (3.35, cx, 0, 0.46, 0.46)]
    loft(M, 'hull', secs_ell(nac), tones=['metal', 'hull', 'dark', 'dark', 'hull', 'mid'])
    torus_at(M, 'glow', cx, 0, 0.75, 0.33, 0.07, 0.07, 18, 6)
    cyl(M, 'void', cx, 0, 3.35, 3.65, 0.44, 0.4, 12, cap1=True)
    # bout d'aile
    loft(M, 'acc', [(1.4, rect_pts(cx + 0.62, 0, 0.06, 0.1, 0)), (2.9, rect_pts(cx + 0.66, 0, 0.08, 0.5, 0.02))])
    M.mirrorx()
    # tuyère centrale
    cyl(M, 'void', 0, 0.0, 5.1, 5.45, 0.36, 0.32, 12)
    box(M, 'metal', 0, -0.55, -0.6, 2.6, 0.6, 0.12, 0.03)  # quille
    side_decals(M, 0.79, -0.08, 0.26, -1.4, 0.9, 0)
    side_decals(M, 0.8, -0.32, -0.12, -1.4, 0.9, 1)
    eng = [{'p': [2.55, 0, 3.66], 'w': 0.76, 'h': 0.76}, {'p': [-2.55, 0, 3.66], 'w': 0.76, 'h': 0.76}, {'p': [0, 0, 5.46], 'w': 0.6, 'h': 0.55}]
    return M, eng, [['VX-2', '#e9ecef'], ['ATELIER VANTAL', '#e9ecef']]

# ============ 2. MARGRAVE : porte-conteneurs à épine ============
def margrave():
    M = Mesh()
    box(M, 'dark', 0, 0, -4.2, 7.0, 0.9, 0.9, 0.12)
    # module de commande
    loft(M, 'hull', [(-8.2, rect_pts(0, 0.25, 1.1, 0.7, 0.2)), (-7.2, rect_pts(0, 0.2, 2.4, 1.7, 0.45)), (-5.6, rect_pts(0, 0.1, 2.9, 2.2, 0.55)), (-4.0, rect_pts(0, 0.05, 2.9, 2.2, 0.55))],
         tones=['plate', 'hull', 'mid'])
    loft(M, 'glass', [(-7.45, rect_pts(0, 0.62, 1.9, 0.26, 0.08)), (-6.95, rect_pts(0, 0.78, 2.48, 0.34, 0.1)), (-6.2, rect_pts(0, 0.82, 2.74, 0.3, 0.1))])
    box(M, 'acc', 0, -0.95, -7.4, -4.1, 2.3, 0.3, 0.1)
    # conteneurs : 3 rangées x 2 côtés x 2 étages
    cols = [['acc', 'plate', 'accD'], ['hull', 'acc', 'metal'], ['accD', 'hull', 'acc'], ['plate', 'accD', 'hull']]
    k = 0
    for r, z in enumerate([-3.7, -0.85, 2.0]):
        for lvl, y in enumerate([-0.55, 0.55]):
            t = cols[lvl * 2 + (r % 2)][r]
            box(M, t, 1.08, y, z, z + 2.6, 1.2, 1.02, 0.06)
            box(M, 'metal', 1.08, y, z + 2.6, z + 2.72, 1.24, 1.06, 0.04)
            k += 1
    # pinces de conteneur
    for z in [-3.85, -1.0, 1.85, 4.7]:
        box(M, 'metal', 0.62, 0, z, z + 0.15, 0.4, 2.3, 0.04)
    # bloc moteur
    loft(M, 'hull', [(5.0, rect_pts(0.0, 0, 3.0, 2.0, 0.45)), (6.0, rect_pts(0, 0, 3.4, 2.4, 0.55)), (8.4, rect_pts(0, 0, 3.4, 2.4, 0.55)), (8.8, rect_pts(0, 0, 3.0, 2.0, 0.45))], tones=['mid', 'hull', 'dark'])
    for x, y in [(0.8, 0.52), (0.8, -0.52)]:
        cyl(M, 'void', x, y, 8.8, 9.35, 0.42, 0.46, 12)
        torus_at(M, 'metal', x, y, 8.85, 0.47, 0.05, 0.05, 14, 5)
    # radiateurs
    plate(M, 'metal', [(1.7, 0.0, 5.6), (3.6, 0.0, 6.0), (3.6, 0.0, 7.4), (1.7, 0.0, 8.0)], 0.07)
    for z in [6.2, 6.7, 7.2]:
        box(M, 'dark', 2.65, 0.0, z, z + 0.1, 1.8, 0.11, 0)
    # feu d'antenne
    box(M, 'metal', 0.55, 1.15, -6.0, -5.2, 0.1, 0.5, 0)
    M.mirrorx()
    side_decals(M, 1.456, -0.15, 0.35, -6.0, -4.3, 0)
    side_decals(M, 1.456, -0.55, -0.3, -6.0, -4.3, 1)
    eng = [{'p': [x, y, 9.36], 'w': 0.86, 'h': 0.86} for x in (0.8, -0.8) for y in (0.52, -0.52)]
    return M, eng, [['MG-6', '#e9ecef'], ['MARGRAVE · ATELIER VANTAL', '#e9ecef']]

# ============ 3. AUBE : paquebot d'Aval, anneau habité ============
def aube():
    M = Mesh()
    body = [(-7.0, 0, 0.0, 0.18, 0.16), (-6.0, 0, 0.0, 0.95, 0.78), (-3.5, 0, 0.0, 1.75, 1.35), (1.8, 0, 0.0, 1.9, 1.48), (4.8, 0, 0.0, 1.5, 1.15), (6.5, 0, 0.0, 1.0, 0.78)]
    loft(M, 'hull', secs_ell(body), tones=['plate', 'hull', 'hull', 'mid', 'dark'])
    loft(M, 'glass', secs_ell([(-6.1, 0, 0.62, 0.3, 0.12), (-5.2, 0, 0.95, 0.75, 0.26), (-4.1, 0, 1.1, 0.8, 0.26), (-3.4, 0, 1.08, 0.5, 0.12)]))
    # bande de hublots
    for z in [-2.6 + 0.55 * i for i in range(9)]:
        box(M, 'winL', 1.83, 0.32, z, z + 0.32, 0.14, 0.24, 0.03)
        box(M, 'winL', 1.6, -0.62, z + 0.1, z + 0.36, 0.14, 0.18, 0.03)
    # ceinture d'accent
    loft(M, 'acc', secs_ell([(-0.3, 0, 0, 1.93, 1.51), (0.2, 0, 0, 1.95, 1.53)]), cap0=False, cap1=False)
    loft(M, 'acc', secs_ell([(1.2, 0, 0, 1.92, 1.5), (1.7, 0, 0, 1.93, 1.5)]), cap0=False, cap1=False)
    M.mirrorx()
    # anneau habité et rayons
    torus(M, 'acc', 0.95, 3.35, 0.26, 0.62, 48, 8)
    torus(M, 'winL', 0.95, 3.62, 0.04, 0.4, 48, 4)
    for a in range(6):
        t = a * math.pi / 3 + math.pi / 6
        beam(M, 'metal', (1.6 * math.cos(t), 1.25 * math.sin(t), 0.95), (3.15 * math.cos(t), 3.15 * math.sin(t), 0.95), 0.22, 0.3, up=(0, 0, 1))
    # moteurs
    for x in (0.75, -0.75):
        cyl(M, 'dark', x, 0, 6.0, 6.9, 0.5, 0.56, 14)
        cyl(M, 'void', x, 0, 6.9, 7.2, 0.5, 0.46, 14)
    box(M, 'metal', 0, 1.25, 2.5, 5.0, 0.12, 0.6, 0.02)
    side_decals(M, 1.78, -0.1, 0.18, -3.2, -1.0, 0)
    eng = [{'p': [x, 0, 7.21], 'w': 0.92, 'h': 0.92} for x in (0.75, -0.75)]
    return M, eng, [['AUBE', '#f4ede0'], ['CHANTIERS D\'AVAL', '#f4ede0']]

out = {}
for name, fn in [('clepsydre', clepsydre), ('margrave', margrave), ('aube', aube)]:
    M, eng, tx = fn()
    d, nf = encode(M, tx, eng)
    out[name] = d
    print(name, nf, 'tris', d['R'], list(d['parts']['body']['g'].keys()))
js = '/* ===== nouveaux modèles (générateur CQ2) : Clepsydre, Margrave, Aube ===== */\n'
for k, d in out.items():
    js += 'const CQ2_' + k.upper() + '=' + json.dumps(d, separators=(',', ':')) + ';\n'
open('/home/claude/newships/models.js', 'w').write(js)
print(len(js))
