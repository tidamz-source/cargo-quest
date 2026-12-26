import json, math
from gen import *

def dock_arm(M, z0, z1, y, w=16, h=13, iw=10.5, ih=8.5, tone='hull', inner='inD', frame='acc'):
    """bras d'accostage creux le long de -Z : ouverture iw×ih centrée en (0,y), de z0 (entrée) à z1"""
    tw = (w - iw) / 2; th = (h - ih) / 2
    box(M, tone, 0, y + ih / 2 + th / 2, z0, z1, w, th, 0.4)          # plafond
    box(M, 'mid', 0, y - ih / 2 - th / 2, z0, z1, w, th, 0.4)         # plancher
    box(M, tone, iw / 2 + tw / 2, y, z0, z1, tw, ih, 0.2)             # paroi droite
    box(M, tone, -iw / 2 - tw / 2, y, z0, z1, tw, ih, 0.2)            # paroi gauche
    box(M, inner, 0, y, z1 - 0.6, z1, iw, ih, 0)                       # fond du tunnel
    # cadre lumineux et balisage
    for zz in (z0 - 0.3,):
        box(M, frame, 0, y + ih / 2 + 0.25, zz, zz + 0.6, iw + 1.2, 0.5, 0)
        box(M, frame, 0, y - ih / 2 - 0.25, zz, zz + 0.6, iw + 1.2, 0.5, 0)
    for k in range(5):
        zz = z0 + 2 + k * (z1 - z0 - 4) / 4
        box(M, 'glow', iw / 2 - 0.05, y - ih / 2 + 0.6, zz, zz + 0.8, 0.12, 0.3, 0)
        box(M, 'glow', -iw / 2 + 0.05, y - ih / 2 + 0.6, zz, zz + 0.8, 0.12, 0.3, 0)
    # bandes intérieures
    box(M, inner, 0, y + ih / 2 - 0.05, z0 + 0.5, z1, iw - 0.2, 0.1, 0)

# ================= HALTE DU SABLIER =================
def sablier():
    body = Part(); M = body.M
    # socle et chapiteau
    lathe_y(M, 'hull', [(-36, 0.5), (-36, 9), (-34, 13), (-31, 13.5), (-30, 7)], 28, tones=['low', 'hull', 'plate', 'mid'])
    lathe_y(M, 'hull', [(33, 7), (34, 13.5), (37, 13), (39, 9), (40.5, 3), (41, 0.5)], 28, tones=['mid', 'plate', 'hull', 'low', 'acc'])
    # ampoules de verre
    lathe_y(M, 'glassT', [(-30, 6.5), (-26, 14), (-18, 17.5), (-9, 15), (-3, 7), (1, 2.6)], 28, cap0=False, cap1=False)
    lathe_y(M, 'glassT', [(3, 2.6), (7, 7), (13, 15), (22, 17.5), (30, 14), (33, 6.5)], 28, cap0=False, cap1=False)
    # sable : tas en bas, reste en haut, filet au col
    lathe_y(M, 'sand', [(-29.6, 13), (-26, 13.2), (-21, 10), (-15, 3.5), (-13.5, 0.4)], 24)
    lathe_y(M, 'sand', [(20.5, 16.6), (26, 13), (30, 11), (32.6, 6)], 24)
    lathe_y(M, 'sandL', [(-13.6, 0.35), (20.6, 0.35)], 8)
    # col : anneau habité
    lathe_y(M, 'metal', [(-1, 3.4), (5, 3.4)], 20)
    ring_y(M, 'hull', 2, 13.5, 2.6, 3.2, 40, 10)
    ring_y(M, 'winL', 2, 16.0, 0.14, 1.0, 40, 4)
    # colonnes du cadre
    for a in range(6):
        t = a * math.pi / 3
        x, z = 19.5 * math.cos(t), 19.5 * math.sin(t)
        beam(M, 'acc', (x, -31, z), (x, 34, z), 1.6, 1.6, up=(1, 0, 0))
        beam(M, 'mid', (x * 0.62, 2, z * 0.62), (x, 2, z), 1.1, 1.1, up=(0, 1, 0))
    # bras d'accostage vers -Z, raccordé à l'anneau
    dock_arm(M, -47, -13, 3.0, tone='hull')
    box(M, 'plate', 0, 3, -15, -11, 18, 15, 1.2)
    # projecteurs et antennes
    box(M, 'metal', 0, 41, -1, 1, 0.5, 9, 0)
    side = Mesh()
    decal(side, 0, (8.01, 5.5, -18), (8.01, 5.5, -40), (8.01, 8.0, -40), (8.01, 8.0, -18))
    decal(side, 0, (-8.01, 5.5, -40), (-8.01, 5.5, -18), (-8.01, 8.0, -18), (-8.01, 8.0, -40))
    decal(side, 1, (8.01, -1.5, -22), (8.01, -1.5, -36), (8.01, 0.3, -36), (8.01, 0.3, -22))
    decal(side, 1, (-8.01, -1.5, -36), (-8.01, -1.5, -22), (-8.01, 0.3, -22), (-8.01, 0.3, -36))
    M.dec += side.dec
    # anneaux d'horloge qui tournent lentement (deux sens)
    r1 = Part((0, 2, 0), {'anim': 'spin', 'f': 0.05}); ring_y(r1.M, 'glow', 2, 25.5, 0.25, 0.25, 64, 4); ring_y(r1.M, 'acc', 2, 24.8, 0.5, 0.9, 64, 6)
    for k in range(12):
        t = k * math.pi / 6
        box_ = Mesh(); box(box_, 'plate', 0, 0, -0.6, 0.6, 1.2, 2.2, 0.1)
        xform(r1.M, box_, lambda p, t=t: (p[0] + 26.2 * math.cos(t), p[1] + 2, p[2] + 26.2 * math.sin(t)))
    r2 = Part((0, 2, 0), {'anim': 'spin', 'f': -0.11}); ring_y(r2.M, 'accD', 2, 29.5, 0.35, 0.35, 64, 4)
    for k in range(4):
        t = k * math.pi / 2 + 0.4
        beam(r2.M, 'glow', (29.5 * math.cos(t), 2, 29.5 * math.sin(t)), (31.5 * math.cos(t), 2, 31.5 * math.sin(t)), 0.5, 0.5)
    return encode_parts({'body': body, 'ring1': r1, 'ring2': r2}, [['HALTE DU SABLIER', '#f1e4c8'], ['ATELIER VANTAL · AV-01', '#f1e4c8']])

# ================= CITÉ D'AVAL (3 générations) =================
def aval(gen):
    body = Part(); M = body.M
    # flèche centrale (octogonale)
    H = [34, 46, 58][gen]
    lathe_y(M, 'hull', [(-34, 0.6), (-33, 6), (-26, 9), (-12, 10.5), (6, 10), (H - 18, 7.5), (H - 6, 4.5), (H, 0.6)], 8,
            tones=['low', 'mid', 'hull', 'plate', 'hull', 'mid', 'acc'])
    # ponts habités : plus nombreux à chaque génération
    decks = [(-16, 15), (0, 17)] + ([(14, 15.5), (26, 12.5)] if gen >= 1 else []) + ([(38, 11), (48, 8)] if gen >= 2 else [])
    for y, R in decks:
        lathe_y(M, 'plate', [(y - 2.6, R * 0.7), (y - 2.2, R), (y + 2.2, R), (y + 2.6, R * 0.7)], 16, tones=['mid', 'plate', 'hull'])
        ring_y(M, 'winL', y, R + 0.02, 0.05, 0.9, 32, 4)
    # échafaudages de la génération en cours
    top = decks[-1][0] + 4
    for a in range(4):
        t = a * math.pi / 2 + math.pi / 4
        beam(M, 'rust', (8 * math.cos(t), top, 8 * math.sin(t)), (6 * math.cos(t), top + 12, 6 * math.sin(t)), 0.5, 0.5)
    box(M, 'tarp', 0, top + 6, -5, 5, 9.5, 4, 0.5)
    # grue de chantier (pièce animée)
    crane = Part((9, top + 10, 0), {'anim': 'swing', 'a': 0.5, 'f': 0.18})
    beam(crane.M, 'acc', (9, top - 2, 0), (9, top + 12, 0), 0.9, 0.9, up=(1, 0, 0))
    beam(crane.M, 'acc', (9, top + 12, 0), (9, top + 12, -16), 0.7, 0.7)
    beam(crane.M, 'metal', (9, top + 12, 0), (9, top + 12, 5), 0.9, 0.9)
    box(crane.M, 'dark', 9, top + 11, 4, 7, 2.4, 1.8, 0.2)
    beam(crane.M, 'dark', (9, top + 11.6, -14), (9, top + 4, -14), 0.12, 0.12, up=(1, 0, 0))
    # bras d'accostage
    dock_arm(M, -46, -10, 3.0, tone='hull', frame='acc')
    box(M, 'plate', 0, 3, -12, -7, 18, 15, 1.0)
    # voiles solaires / radiateurs
    if gen >= 1:
        for sgn in (1, -1):
            plate(M, 'sol', [(sgn * 12, -8, -5), (sgn * 34, -8, -9), (sgn * 34, -8, 9), (sgn * 12, -8, 5)], 0.4)
            beam(M, 'metal', (sgn * 10, -8, 0), (sgn * 34, -8, 0), 0.6, 0.6)
    # anneau extérieur (génération 2) : la ville déborde
    if gen >= 2:
        ring_y(M, 'hull', -6, 34, 2.2, 3.4, 56, 8)
        ring_y(M, 'winL', -6, 36.2, 0.06, 1.4, 56, 4)
        for a in range(8):
            t = a * math.pi / 4 + math.pi / 8
            beam(M, 'mid', (11 * math.cos(t), -6, 11 * math.sin(t)), (32 * math.cos(t), -6, 32 * math.sin(t)), 1.2, 1.0)
        box(M, 'metal', 0, H + 8, -0.4, 0.4, 0.4, 16, 0)
    # citernes et entrepôts accrochés à la base (désordre vécu)
    for i, (x, z, r) in enumerate([(9, 6, 3.2), (-9, 5, 2.8), (6, -9, 2.4)][:1 + gen]):
        lathe_y(M, ['acc', 'rust', 'plate'][i], [(-30, 0.5), (-29, r), (-20, r), (-19, 0.5)], 12)
    side = Mesh()
    decal(side, 0, (8.01, 5.5, -16), (8.01, 5.5, -40), (8.01, 8.0, -40), (8.01, 8.0, -16))
    decal(side, 0, (-8.01, 5.5, -40), (-8.01, 5.5, -16), (-8.01, 8.0, -16), (-8.01, 8.0, -40))
    M.dec += side.dec
    names = ['CITÉ D\'AVAL · AN I', 'CITÉ D\'AVAL · AN XXV', 'CITÉ D\'AVAL · AN LXXX']
    return encode_parts({'body': body, 'crane': crane}, [[names[gen], '#f6e2cf']])

js = '/* ===== stations générées : Halte du Sablier, Cité d\'Aval (3 générations) ===== */\n'
js += 'const CQ2_SABLIER=' + json.dumps(sablier(), separators=(',', ':')) + ';\n'
js += 'const CQ2_AVAL=[' + ','.join(json.dumps(aval(g), separators=(',', ':')) for g in range(3)) + '];\n'
open('stations.js', 'w').write(js); print(len(js))
