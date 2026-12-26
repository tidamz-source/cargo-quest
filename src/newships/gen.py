"""Générateur de modèles au format CQ2 (géométrie compacte par ton, arêtes, tuyères, marquages)."""
import math, base64, json, struct
import numpy as np

class Mesh:
    def __init__(s):
        s.tris = {}  # ton -> liste de triangles (3x3)
        s.dec = []   # (quad pts, row)
    def tri(s, tone, a, b, c):
        s.tris.setdefault(tone, []).append((tuple(a), tuple(b), tuple(c)))
    def quad(s, tone, a, b, c, d):
        s.tri(tone, a, b, c); s.tri(tone, a, c, d)
    def mirrorx(s):
        for t, L in list(s.tris.items()):
            add = []
            for a, b, c in L:
                if max(abs(a[0]), abs(b[0]), abs(c[0])) < 1e-6 and False: continue
                m = lambda p: (-p[0], p[1], p[2])
                add.append((m(a), m(c), m(b)))
            L.extend(add)

def ring_pts(cx, cy, rx, ry, n, rot=0.0, cham=None):
    return [(cx + rx * math.cos(rot + 2 * math.pi * i / n), cy + ry * math.sin(rot + 2 * math.pi * i / n)) for i in range(n)]

def rect_pts(cx, cy, w, h, c=0.0):
    """rectangle chanfreiné (8 points), sens trigonométrique vu de l'arrière"""
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
    c = min(c, w / 2.01, h / 2.01)
    if c <= 0:
        return [(x1, y0), (x1, y1), (x0, y1), (x0, y0)]
    return [(x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c), (x0 + c, y0)]

def loft(M, tone, secs, cap0=True, cap1=True, tones=None, captone=None):
    """secs: [(z, [(x,y),...])] même nombre de points ; z croissant (nez -> arrière)"""
    n = len(secs[0][1])
    for k in range(len(secs) - 1):
        z0, A = secs[k]; z1, B = secs[k + 1]
        t = tones[k] if tones else tone
        for i in range(n):
            j = (i + 1) % n
            a = (A[i][0], A[i][1], z0); b = (A[j][0], A[j][1], z0)
            c = (B[j][0], B[j][1], z1); d = (B[i][0], B[i][1], z1)
            tt = t(i) if callable(t) else t
            M.quad(tt, a, b, c, d)
    ct = captone or tone
    if cap0:
        z, A = secs[0]; cx = sum(p[0] for p in A) / n; cy = sum(p[1] for p in A) / n
        for i in range(n):
            j = (i + 1) % n
            M.tri(ct, (cx, cy, z), (A[j][0], A[j][1], z), (A[i][0], A[i][1], z))
    if cap1:
        z, A = secs[-1]; cx = sum(p[0] for p in A) / n; cy = sum(p[1] for p in A) / n
        for i in range(n):
            j = (i + 1) % n
            M.tri(ct, (cx, cy, z), (A[i][0], A[i][1], z), (A[j][0], A[j][1], z))

def box(M, tone, cx, cy, z0, z1, w, h, c=0.0, taper=1.0, captone=None):
    loft(M, tone, [(z0, rect_pts(cx, cy, w * taper, h * taper, c * taper)), (z1, rect_pts(cx, cy, w, h, c))], captone=captone)

def cyl(M, tone, cx, cy, z0, z1, r0, r1, n=14, captone=None, cap0=True, cap1=True):
    loft(M, tone, [(z0, ring_pts(cx, cy, r0, r0, n)), (z1, ring_pts(cx, cy, r1, r1, n))], cap0=cap0, cap1=cap1, captone=captone)

def torus(M, tone, cz, R, rx, ry, n=40, m=8, cy=0.0):
    """anneau autour de l'axe z"""
    P = [[None] * m for _ in range(n)]
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(m):
            b = 2 * math.pi * j / m
            r = R + rx * math.cos(b)
            P[i][j] = (r * math.cos(a), cy + r * math.sin(a), cz + ry * math.sin(b))
    for i in range(n):
        for j in range(m):
            a = P[i][j]; b = P[(i + 1) % n][j]; c = P[(i + 1) % n][(j + 1) % m]; d = P[i][(j + 1) % m]
            M.quad(tone, a, b, c, d)

def plate(M, tone, pts3, th):
    """plaque épaisse à partir d'un polygone plan (dans le plan y=cst), épaisseur th selon y"""
    n = len(pts3)
    ar = sum(pts3[i][2]*pts3[(i+1)%n][0]-pts3[i][0]*pts3[(i+1)%n][2] for i in range(n))
    if ar > 0: pts3 = pts3[::-1]
    top = [(p[0], p[1] + th / 2, p[2]) for p in pts3]; bot = [(p[0], p[1] - th / 2, p[2]) for p in pts3]
    cx = sum(p[0] for p in pts3) / n; cz = sum(p[2] for p in pts3) / n; cy = pts3[0][1]
    for i in range(n):
        j = (i + 1) % n
        M.tri(tone, (cx, cy + th / 2, cz), top[j], top[i])
        M.tri(tone, (cx, cy - th / 2, cz), bot[i], bot[j])
        M.quad(tone, top[i], top[j], bot[j], bot[i])

def decal(M, row, a, b, c, d):
    M.dec.append(((a, b, c, d), row))

# ---------------- encodage ----------------
def b64(arr):
    return base64.b64encode(arr.tobytes()).decode()

def encode(M, texts=None, engines=None, angle=28):
    allp = [p for L in M.tris.values() for t in L for p in t]
    if M.dec:
        allp += [p for q, _ in M.dec for p in q]
    R = max(abs(c) for p in allp for c in p) * 1.001
    # sommets dédupliqués
    vid = {}; V = []
    def key(p):
        return tuple(int(round(c / R * 32767)) for c in p)
    def idx(p):
        k = key(p)
        if k not in vid:
            vid[k] = len(V); V.append(k)
        return vid[k]
    G = {}; faces = []
    for tone, L in M.tris.items():
        ix = []
        for a, b, c in L:
            ia, ib, ic = idx(a), idx(b), idx(c)
            if ia == ib or ib == ic or ia == ic: continue
            ix += [ia, ib, ic]; faces.append((ia, ib, ic))
        G[tone] = ix
    Va = np.array(V, dtype=np.int16)
    big = len(V) > 65535
    g = {t: b64(np.array(ix, dtype=np.uint32 if big else np.uint16)) for t, ix in G.items() if ix}
    # arêtes vives
    Vf = Va.astype(np.float64)
    E = {}
    for f in faces:
        p = Vf[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]); ln = np.linalg.norm(n)
        if ln < 1e-9: continue
        n /= ln
        for i in range(3):
            e = tuple(sorted((f[i], f[(i + 1) % 3])))
            E.setdefault(e, []).append(n)
    cosA = math.cos(math.radians(angle)); L = []
    for e, ns in E.items():
        if len(ns) == 1 or (len(ns) == 2 and float(np.dot(ns[0], ns[1])) < cosA):
            L += list(V[e[0]]) + list(V[e[1]])
    part = {'v': b64(Va), 'g': g, 'l': b64(np.array(L, dtype=np.int16)), 'piv': [0, 0, 0], 'meta': {}}
    out = {'R': round(R, 4), 'parts': {'body': part}, 'engines': engines or [], 'texts': texts or []}
    if M.dec and texts:
        n = len(texts); dv = []; du = []
        for (a, b, c, d), row in M.dec:
            v0 = 1 - (row + 1) / n; v1 = 1 - row / n
            for p, uv in ((a, (0, v0)), (b, (1, v0)), (c, (1, v1)), (a, (0, v0)), (c, (1, v1)), (d, (0, v1))):
                dv += [int(round(x / R * 32767)) for x in p]; du += [int(round(x * 32767)) for x in uv]
        out['dec'] = {'v': b64(np.array(dv, dtype=np.int16)), 'u': b64(np.array(du, dtype=np.int16))}
    return out, len(faces)

def beam(M, tone, p0, p1, w, h, up=(0, 1, 0)):
    p0 = np.array(p0, float); p1 = np.array(p1, float); d = p1 - p0; d /= np.linalg.norm(d)
    u = np.array(up, float); s = np.cross(d, u)
    if np.linalg.norm(s) < 1e-6: s = np.cross(d, (1, 0, 0))
    s /= np.linalg.norm(s); u = np.cross(s, d)
    cs = [(+1, -1), (+1, +1), (-1, +1), (-1, -1)]
    A = [p0 + s * a * w / 2 + u * b * h / 2 for a, b in cs]; B = [p1 + s * a * w / 2 + u * b * h / 2 for a, b in cs]
    for i in range(4):
        j = (i + 1) % 4
        M.quad(tone, A[i], B[i], B[j], A[j])
    M.quad(tone, A[0], A[1], A[2], A[3]); M.quad(tone, B[3], B[2], B[1], B[0])

def torus_at(M, tone, cx, cy, cz, R, rx, ry, n=24, m=8):
    P = [[None] * m for _ in range(n)]
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(m):
            b = 2 * math.pi * j / m
            r = R + rx * math.cos(b)
            P[i][j] = (cx + r * math.cos(a), cy + r * math.sin(a), cz + ry * math.sin(b))
    for i in range(n):
        for j in range(m):
            M.quad(tone, P[i][j], P[(i + 1) % n][j], P[(i + 1) % n][(j + 1) % m], P[i][(j + 1) % m])

def xform(M, sub, fn, det=1):
    """ajoute la géométrie de sub transformée par fn(p) ; det<0 inverse l'ordre"""
    for t, L in sub.tris.items():
        for a, b, c in L:
            A, B, C = fn(a), fn(b), fn(c)
            M.tris.setdefault(t, []).append((A, C, B) if det < 0 else (A, B, C))
    for q, row in sub.dec:
        M.dec.append((tuple(fn(p) for p in q), row))

def up(y0):
    """loft le long de z → le long de y (rotation propre), décalé de y0"""
    return lambda p: (p[0], -p[2] + y0, p[1])

def ring_y(M, tone, y, R, rx, ry, n=40, m=8):
    sub = Mesh(); torus(sub, tone, 0, R, rx, ry, n, m)
    xform(M, sub, lambda p: (p[0], p[2] + y, -p[1]))

def lathe_y(M, tone, prof, n=24, tones=None, cap0=True, cap1=True):
    """prof: [(y, r)] du bas vers le haut"""
    sub = Mesh(); secs = [(-y, ring_pts(0, 0, r, r, n)) for y, r in prof]
    secs = secs[::-1]  # z croissant
    loft(sub, tone, secs, tones=tones[::-1] if tones else None, cap0=cap1, cap1=cap0)
    xform(M, sub, lambda p: (p[0], -p[2], p[1]))

class Part:
    def __init__(s, piv=(0, 0, 0), meta=None):
        s.M = Mesh(); s.piv = list(piv); s.meta = meta or {}

def encode_parts(parts, texts=None, engines=None, angle=30):
    """parts: dict nom -> Part ; les sommets sont stockés en coordonnées absolues (pivot appliqué au chargement)"""
    allp = []
    for P in parts.values():
        allp += [p for L in P.M.tris.values() for t in L for p in t] + [p for q, _ in P.M.dec for p in q]
    R = max(abs(c) for p in allp for c in p) * 1.001
    out = {'R': round(R, 4), 'parts': {}, 'engines': engines or [], 'texts': texts or []}
    decs = []
    for name, P in parts.items():
        vid = {}; V = []; G = {}; faces = []
        def idx(p):
            k = tuple(int(round(c / R * 32767)) for c in p)
            if k not in vid: vid[k] = len(V); V.append(k)
            return vid[k]
        for tone, L in P.M.tris.items():
            ix = []
            for a, b, c in L:
                ia, ib, ic = idx(a), idx(b), idx(c)
                if len({ia, ib, ic}) < 3: continue
                ix += [ia, ib, ic]; faces.append((ia, ib, ic))
            if ix: G[tone] = ix
        Va = np.array(V, dtype=np.int16); big = len(V) > 65535
        Vf = Va.astype(np.float64); E = {}
        for f in faces:
            pp = Vf[list(f)]; n = np.cross(pp[1] - pp[0], pp[2] - pp[0]); ln = np.linalg.norm(n)
            if ln < 1e-9: continue
            n /= ln
            for i in range(3):
                e = tuple(sorted((f[i], f[(i + 1) % 3]))); E.setdefault(e, []).append(n)
        cosA = math.cos(math.radians(angle)); Ls = []
        for e, ns in E.items():
            if len(ns) == 1 or (len(ns) == 2 and float(np.dot(ns[0], ns[1])) < cosA): Ls += list(V[e[0]]) + list(V[e[1]])
        out['parts'][name] = {'v': b64(Va), 'g': {t: b64(np.array(ix, dtype=np.uint32 if big else np.uint16)) for t, ix in G.items()},
                              'l': b64(np.array(Ls, dtype=np.int16)), 'piv': [round(x, 4) for x in P.piv], 'meta': P.meta}
        decs += P.M.dec
    if decs and texts:
        n = len(texts); dv = []; du = []
        for (a, b, c, d), row in decs:
            v0 = 1 - (row + 1) / n; v1 = 1 - row / n
            for p, uv in ((a, (0, v0)), (b, (1, v0)), (c, (1, v1)), (a, (0, v0)), (c, (1, v1)), (d, (0, v1))):
                dv += [int(round(x / R * 32767)) for x in p]; du += [int(round(x * 32767)) for x in uv]
        out['dec'] = {'v': b64(np.array(dv, dtype=np.int16)), 'u': b64(np.array(du, dtype=np.int16))}
    return out
