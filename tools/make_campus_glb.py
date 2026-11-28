"""Builds assets/school-campus.glb: Collège Notre-Dame des Sœurs Antonines – Kfarchima,
the campus from the "School of 2050" model, as a table-top architectural model for AR.

Only the school itself: no wind turbine, solar panels, tracker, chargers, AI bin or garden gadgets.
Layout follows the School of 2050 scene (units there are metres-ish; the model is scaled down at the end).
Run: python3 tools/make_campus_glb.py
"""
import json
import math
import struct
from pathlib import Path

import numpy as np

SCALE = 0.008          # 100 scene units -> 0.8 m on the table
LIFT = 1.6             # plinth depth, so the model sits on y = 0

MATERIALS = {
    #            r     g     b    metal rough
    'stone':   (0.85, 0.75, 0.60, 0.0, 0.85),
    'stone2':  (0.79, 0.68, 0.52, 0.0, 0.85),
    'trim':    (0.95, 0.92, 0.86, 0.0, 0.70),
    'roof':    (0.72, 0.28, 0.19, 0.0, 0.70),
    'roof2':   (0.60, 0.22, 0.15, 0.0, 0.70),
    'glass':   (0.20, 0.31, 0.38, 0.2, 0.25),
    'frame':   (0.30, 0.24, 0.20, 0.0, 0.60),
    'door':    (0.45, 0.28, 0.17, 0.0, 0.60),
    'grass':   (0.44, 0.56, 0.33, 0.0, 0.95),
    'grass2':  (0.38, 0.50, 0.29, 0.0, 0.95),
    'road':    (0.37, 0.39, 0.40, 0.0, 0.90),
    'pave':    (0.80, 0.72, 0.60, 0.0, 0.90),
    'court':   (0.79, 0.42, 0.33, 0.0, 0.85),
    'line':    (0.96, 0.95, 0.92, 0.0, 0.80),
    'pine':    (0.18, 0.36, 0.23, 0.0, 0.90),
    'pine2':   (0.25, 0.45, 0.27, 0.0, 0.90),
    'leaf':    (0.33, 0.52, 0.26, 0.0, 0.90),
    'trunk':   (0.43, 0.30, 0.20, 0.0, 0.90),
    'gold':    (0.85, 0.65, 0.25, 0.6, 0.35),
    'dark':    (0.16, 0.20, 0.18, 0.3, 0.60),
    'lamp':    (1.00, 0.95, 0.78, 0.0, 0.40),
    'chapelw': (0.24, 0.42, 0.66, 0.1, 0.25),
    'plinth':  (0.24, 0.17, 0.12, 0.0, 0.60),
    'plinth2': (0.93, 0.90, 0.83, 0.0, 0.70),
    'tyre':    (0.10, 0.10, 0.10, 0.0, 0.80),
    'car0':    (0.82, 0.23, 0.23, 0.2, 0.40),
    'car1':    (0.93, 0.93, 0.93, 0.2, 0.40),
    'car2':    (0.29, 0.44, 0.65, 0.2, 0.40),
    'car3':    (0.20, 0.20, 0.20, 0.2, 0.40),
    'car4':    (0.72, 0.72, 0.72, 0.2, 0.40),
}
geo = {k: {'p': [], 'n': [], 'i': []} for k in MATERIALS}


# ---------- transforms ----------
def T(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m


def Ry(a):  # same convention as three.js rotation.y
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4); m[0, 0] = c; m[0, 2] = s; m[2, 0] = -s; m[2, 2] = c; return m


def Rx(a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4); m[1, 1] = c; m[1, 2] = -s; m[2, 1] = s; m[2, 2] = c; return m


def Rz(a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4); m[0, 0] = c; m[0, 1] = -s; m[1, 0] = s; m[1, 1] = c; return m


def Sc(x, y=None, z=None):
    m = np.eye(4); m[0, 0] = x; m[1, 1] = x if y is None else y; m[2, 2] = x if z is None else z; return m


I4 = np.eye(4)


def emit(mat, P, N, idx, M):
    P = np.asarray(P, float); N = np.asarray(N, float)
    Ph = np.c_[P, np.ones(len(P))] @ M.T
    nm = np.linalg.inv(M[:3, :3]).T
    Nw = N @ nm.T
    Nw /= np.linalg.norm(Nw, axis=1, keepdims=True) + 1e-12
    g = geo[mat]
    base = len(g['p'])
    g['p'].extend(Ph[:, :3].tolist()); g['n'].extend(Nw.tolist())
    if np.linalg.det(M[:3, :3]) < 0:
        idx = [idx[i + j] for i in range(0, len(idx), 3) for j in (0, 2, 1)]
    g['i'].extend(i + base for i in idx)


def tris(mat, triangles, M=I4):
    """Flat-shaded triangles from a list of (a, b, c) points (counter-clockwise from outside)."""
    P, N, idx = [], [], []
    for a, b, c in triangles:
        a, b, c = map(np.array, (a, b, c))
        n = np.cross(b - a, c - a); n /= np.linalg.norm(n) + 1e-12
        k = len(P); P += [a, b, c]; N += [n, n, n]; idx += [k, k + 1, k + 2]
    emit(mat, P, N, idx, M)


# ---------- primitives (all sit with their base at y = 0 unless noted) ----------
def box(mat, w, h, d, x, y, z, M=I4, centre=False):
    hx, hy, hz = w / 2, h / 2, d / 2
    cy = y if centre else y + hy
    faces = [((1, 0, 0), [(hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz), (hx, -hy, hz)]),
             ((-1, 0, 0), [(-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz), (-hx, -hy, -hz)]),
             ((0, 1, 0), [(-hx, hy, -hz), (-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz)]),
             ((0, -1, 0), [(-hx, -hy, hz), (-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz)]),
             ((0, 0, 1), [(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]),
             ((0, 0, -1), [(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)])]
    P, N, idx = [], [], []
    for n, q in faces:
        k = len(P)
        P += [(v[0] + x, v[1] + cy, v[2] + z) for v in q]; N += [n] * 4
        idx += [k, k + 1, k + 2, k, k + 2, k + 3]
    emit(mat, P, N, idx, M)


def cyl(mat, rb, rt, h, x, y, z, seg=16, M=I4, caps=True, smooth=True):
    P, N, idx = [], [], []
    slope = (rb - rt) / h if h else 0
    for s in range(seg + 1):
        a = 2 * math.pi * s / seg; c, si = math.cos(a), math.sin(a)
        nl = math.hypot(1, slope); n = (c / nl, slope / nl, si / nl)
        P += [(x + rb * c, y, z + rb * si), (x + rt * c, y + h, z + rt * si)]; N += [n, n]
    for s in range(seg):
        a, b = 2 * s, 2 * s + 2
        idx += [a, a + 1, b + 1, a, b + 1, b]
    emit(mat, P, N, idx, M)
    if caps:
        for yy, r, ny in ((y, rb, -1), (y + h, rt, 1)):
            if r <= 0: continue
            P, N, idx = [(x, yy, z)], [(0, ny, 0)], []
            for s in range(seg + 1):
                a = 2 * math.pi * s / seg
                P.append((x + r * math.cos(a), yy, z + r * math.sin(a))); N.append((0, ny, 0))
            for s in range(seg):
                idx += [0, s + 2, s + 1] if ny > 0 else [0, s + 1, s + 2]
            emit(mat, P, N, idx, M)


def cone(mat, r, h, x, y, z, seg=12, M=I4):
    cyl(mat, r, 0.0, h, x, y, z, seg, M)


def dome(mat, r, x, y, z, seg=20, rings=6, M=I4):
    P, N, idx = [], [], []
    for j in range(rings + 1):
        phi = (math.pi / 2) * j / rings
        for s in range(seg + 1):
            a = 2 * math.pi * s / seg
            n = (math.cos(phi) * math.cos(a), math.sin(phi), math.cos(phi) * math.sin(a))
            P.append((x + r * n[0], y + r * n[1], z + r * n[2])); N.append(n)
    W = seg + 1
    for j in range(rings):
        for s in range(seg):
            a, b = j * W + s, (j + 1) * W + s
            idx += [a, b, b + 1, a, b + 1, a + 1]
    emit(mat, P, N, idx, M)


def blob(mat, sx, sy, sz, x, y, z, M=I4):
    """Low-poly rounded crown (icosphere, one subdivision), flat shaded."""
    t = (1 + 5 ** 0.5) / 2
    v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    v = [np.array(p) / np.linalg.norm(p) for p in v]
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
         (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    out = []
    for a, b, c in f:
        A, B, C = v[a], v[b], v[c]
        ab, bc, ca = [(p + q) / np.linalg.norm(p + q) for p, q in ((A, B), (B, C), (C, A))]
        out += [(A, ab, ca), (B, bc, ab), (C, ca, bc), (ab, bc, ca)]
    tris(mat, [tuple(tuple(p * (sx, sy, sz) + (x, y, z)) for p in tri) for tri in out], M)


def hip_roof(mat, w, d, h, y, M=I4, overhang=0.0):
    """A real hip roof: four slopes meeting at a ridge along the long side."""
    w2, d2 = w / 2 + overhang, d / 2 + overhang
    if w >= d:
        r = max(0.0, w2 - d2)
        A, B, C, D = (-w2, y, -d2), (w2, y, -d2), (w2, y, d2), (-w2, y, d2)
        R1, R2 = (-r, y + h, 0), (r, y + h, 0)
        t = [(D, C, R2), (D, R2, R1), (B, A, R1), (B, R1, R2), (C, B, R2), (A, D, R1)]
    else:
        r = max(0.0, d2 - w2)
        A, B, C, D = (-w2, y, -d2), (w2, y, -d2), (w2, y, d2), (-w2, y, d2)
        R1, R2 = (0, y + h, -r), (0, y + h, r)
        t = [(C, B, R1), (C, R1, R2), (A, D, R2), (A, R2, R1), (D, C, R2), (B, A, R1)]
    if r == 0: t = [tr for tr in t if len({tuple(p) for p in tr}) == 3]
    tris(mat, t, M)
    # ridge tiles
    if w >= d and r > 0: box('roof2', 2 * r + 0.3, 0.12, 0.22, 0, y + h - 0.04, 0, M)
    if w < d and r > 0: box('roof2', 0.22, 0.12, 2 * r + 0.3, 0, y + h - 0.04, 0, M)


def gable(mat, w, d, h, y, M=I4):
    """Two slopes along z, gable ends at ±z (for the chapel)."""
    w2, d2 = w / 2, d / 2
    A, B, C, D = (-w2, y, -d2), (w2, y, -d2), (w2, y, d2), (-w2, y, d2)
    R1, R2 = (0, y + h, -d2), (0, y + h, d2)
    tris(mat, [(D, C, R2), (A, R1, B), (B, R1, R2), (B, R2, C), (A, D, R2), (A, R2, R1)], M)


def window(M, x, y, z, w=0.85, h=1.0, face=1):
    """Framed window on a wall facing +z (face=1) or -z (face=-1), with sill and lintel."""
    zf = z + face * 0.05
    box('frame', w + 0.14, h + 0.14, 0.06, x, y - (h + 0.14) / 2, zf, M)
    box('glass', w, h, 0.07, x, y - h / 2, zf + face * 0.02, M)
    box('frame', 0.05, h, 0.08, x, y - h / 2, zf + face * 0.03, M)          # one upright, no crossbar
    box('trim', w + 0.3, 0.1, 0.22, x, y - h / 2 - 0.12, z + face * 0.1, M)  # sill
    box('trim', w + 0.24, 0.12, 0.1, x, y + h / 2 + 0.07, z + face * 0.06, M)  # lintel


# ---------- campus pieces ----------
def wing(w, h, d, x, z, rows, ry=0.0, door=True):
    G = T(x, 0, z) @ Ry(ry)
    box('stone', w, h, d, 0, 0, 0, G)
    box('stone2', w + 0.2, 0.7, d + 0.2, 0, 0, 0, G)                 # plinth course
    box('trim', w + 0.6, 0.35, d + 0.6, 0, h, 0, G)                  # cornice
    hip_roof('roof', w + 0.4, d + 0.4, 2.2, h + 0.35, G, overhang=0.15)
    n = int(w // 4)
    for i in range(n + 1):
        for s in (1, -1):
            box('stone2', 0.35, h, 0.25, -w / 2 + i * w / n, 0, s * (d / 2 + 0.1), G)
    nw = max(3, int(w // 1.7))
    for r in range(rows):
        yy = 1.25 + r * (h - 1.2) / rows + 0.45
        for i in range(nw):
            xx = -w / 2 + 1 + i * (w - 2) / (nw - 1)
            if door and r == 0 and abs(xx) < 1.3: continue
            for s in (1, -1):
                window(G, xx, yy, s * d / 2, face=s)
        for s in (1, -1):                                             # windows on the short ends
            if h > 5:
                window(G @ Ry(math.pi / 2 * s), 0, yy, w / 2, w=0.7, face=1)
    if door:                                                           # main door with a porch
        box('door', 1.5, 2.3, 0.1, 0, 0, d / 2 + 0.06, G)
        box('trim', 2.6, 0.18, 1.3, 0, 2.5, d / 2 + 0.6, G)
        for s in (-1, 1):
            cyl('trim', 0.12, 0.12, 2.5, s * 1.1, 0, d / 2 + 1.1, 10, G)
        box('pave', 2.8, 0.15, 1.6, 0, 0, d / 2 + 0.8, G)


def rotunda(x, z, r, h):
    G = T(x, 0, z)
    cyl('stone', r, r, h, 0, 0, 0, 48, G)
    cyl('stone2', r + 0.06, r + 0.06, 0.7, 0, 0, 0, 48, G)
    cyl('trim', r + 0.3, r + 0.3, 0.35, 0, h, 0, 48, G)
    cone('roof', r * 0.95, 1.8, 0, h + 0.35, 0, 32, G)
    cyl('stone', r * 0.32, r * 0.32, 0.6, 0, h + 1.9, 0, 20, G)
    cyl('trim', r * 0.36, r * 0.36, 0.12, 0, h + 2.5, 0, 20, G)
    dome('gold', r * 0.3, 0, h + 2.55, 0, 20, 6, G)
    for i in range(12):                                                 # ribs on the cone
        a = i / 12 * 2 * math.pi
        M = G @ T(math.cos(a) * r * 0.5, h + 1.15, math.sin(a) * r * 0.5) @ Ry(math.pi / 2 - a) @ Rx(0.62)
        box('trim', 0.22, 0.16, r * 0.62, 0, 0, 0, M, centre=True)
    for k in range(3):
        for i in range(18):
            a = i / 18 * 2 * math.pi
            M = G @ Ry(math.pi / 2 - a)
            window(M, 0, 1.7 + k * (h - 1.2) / 3, r - 0.02, w=0.6, h=0.9)


def east_block():
    G = T(29, 0, 0)
    box('stone', 8, 7, 7, 0, 0, 0, G)
    box('stone2', 8.2, 0.7, 7.2, 0, 0, 0, G)
    box('trim', 8.4, 0.5, 7.4, 0, 7, 0, G)
    for s in (-1, 1):                                                   # parapet around a flat roof
        box('stone2', 8.4, 0.6, 0.2, 0, 7.5, s * 3.6, G)
        box('stone2', 0.2, 0.6, 7.4, s * 4.1, 7.5, 0, G)
    box('pave', 7.8, 0.05, 6.8, 0, 7.5, 0, G)
    for r in range(3):
        for i in range(4):
            for s in (1, -1):
                window(G, -2.7 + i * 1.8, 1.7 + r * 1.9, s * 3.5, w=0.9, face=s)


def chapel():
    G = T(-3, 0, -13) @ Ry(0.2)
    box('stone', 5, 4.5, 8, 0, 0, 0, G)
    box('stone2', 5.2, 0.6, 8.2, 0, 0, 0, G)
    gable('roof', 6, 8.6, 3.2, 4.5, G)
    tris('stone', [((-2.5, 4.5, 4.0), (2.5, 4.5, 4.0), (0, 6.9, 4.0)), ((2.5, 4.5, -4.0), (-2.5, 4.5, -4.0), (0, 6.9, -4.0))], G)
    box('chapelw', 2.4, 3.0, 0.08, 0, 1.0, 4.02, G)                     # tall blue window, as in the original
    box('frame', 2.6, 0.12, 0.12, 0, 4.0, 4.05, G)
    cyl('chapelw', 0.55, 0.55, 0.06, 0, 0, 0, 20, G @ T(0, 5.3, 4.0) @ Rx(math.pi / 2))  # round window
    for s in (-1, 1):
        for zz in (-2.2, 0, 2.2):
            box('chapelw', 0.06, 1.8, 0.8, s * 2.53, 1.6, zz, G)
    box('door', 1.2, 2.0, 0.1, 0, 0, 4.06, G @ T(0, 0, 0))


def classroom():
    CX, CZ, CW, CD, CH = -12, 5, 12, 8, 4.4
    G = T(CX, 0, CZ)
    box('stone', CW, CH, CD, 0, 0, 0, G)
    box('stone2', CW + 0.2, 0.6, CD + 0.2, 0, 0, 0, G)
    box('trim', CW + 0.6, 0.35, CD + 0.6, 0, CH, 0, G)
    hip_roof('roof', CW + 0.4, CD + 0.4, 2.2, CH + 0.35, G, overhang=0.15)
    for s in (-1, 1):
        for zf in (1, -1):
            box('frame', 2.8, 1.5, 0.06, s * 3.65, 0.85, zf * (CD / 2 + 0.03), G)
            box('glass', 2.6, 1.3, 0.08, s * 3.65, 0.95, zf * (CD / 2 + 0.05), G)
            box('trim', 2.9, 0.1, 0.25, s * 3.65, 0.8, zf * (CD / 2 + 0.1), G)
        for zz in (-1.8, 1.8):
            box('glass', 0.08, 1.3, 2.2, s * (CW / 2 + 0.03), 0.95, zz, G)
    box('door', 2.6, 2.8, 0.1, 0, 0, CD / 2 + 0.05, G)
    for s in (-1, 1):
        box('roof', 0.3, 2.8, 0.4, s * 1.45, 0, CD / 2 + 0.1, G)        # the red door frame of the original
    box('roof', 3.2, 0.3, 0.4, 0, 2.8, CD / 2 + 0.1, G)


def car(i, x, z):
    m = f'car{i}'
    box(m, 1.7, 0.55, 1.0, x, 0.22, z)
    box(m, 1.0, 0.45, 0.92, x - 0.1, 0.77, z)
    box('glass', 1.02, 0.32, 0.94, x - 0.1, 0.83, z)
    for dx in (-0.55, 0.55):
        for dz in (-0.5, 0.5):
            M = T(x + dx, 0.2, z + dz) @ Rx(math.pi / 2) @ T(0, -0.06, 0)
            cyl('tyre', 0.2, 0.2, 0.12, 0, 0, 0, 10, M)


def lamp(x, z):
    cyl('dark', 0.08, 0.1, 3.0, x, 0, z, 8)
    box('dark', 0.5, 0.06, 0.12, x, 3.0, z)
    blob('lamp', 0.26, 0.22, 0.26, x, 3.2, z)


def tree_pine(x, z, s, mat):
    cyl('trunk', 0.22 * s, 0.15 * s, 1.2 * s, x, 0, z, 6)
    cone(mat, 1.15 * s, 1.9 * s, x, 1.0 * s, z, 8)
    cone(mat, 0.85 * s, 1.6 * s, x, 2.1 * s, z, 8)


def tree_round(x, z, s, mat):
    cyl('trunk', 0.2 * s, 0.14 * s, 1.3 * s, x, 0, z, 6)
    blob(mat, 1.4 * s, 1.2 * s, 1.4 * s, x, 1.9 * s, z)


# ---------- build ----------
# model base: a dark wooden plinth with a light edge, like an architect's model
box('plinth', 104, LIFT - 0.3, 76, 0, -LIFT, 0)
box('plinth2', 104.4, 0.3, 76.4, 0, -0.3 - 0.01, 0)
box('grass', 100, 0.32, 72, 0, -0.3, 0)
for x, z, w, d in [(-27, 22, 26, 9), (22, 24, 30, 8), (-6, -29, 44, 7)]:
    box('grass2', w, 0.05, d, x, 0.0, z)

def flat(w, d, x, z, m, y=0.0):
    box(m, w, 0.06, d, x, y, z)

flat(70, 3, -1, -5, 'road'); flat(3, 31, 2, -20.5, 'road')
for i in range(17): box('line', 1.2, 0.07, 0.12, -33 + i * 4, 0.0, -5)
flat(2.4, 14, -4.5, 3, 'pave', 0.01); flat(40, 2.4, 0, 10.6, 'pave', 0.01); flat(12, 8, 24, -10, 'pave', 0.01)
for i in range(6): box('line', 0.1, 0.08, 2.4, 19 + i * 2, 0.02, -10.5)

# boundary wall with the entrance gate
for w, x in ((47.5, -24.25), (43.5, 26.25)):
    box('stone2', w, 1.1, 0.5, x, 0, -22.5)
    box('trim', w + 0.1, 0.12, 0.65, x, 1.1, -22.5)
    for k in range(int(w // 6) + 1):
        box('stone2', 0.7, 1.4, 0.7, x - w / 2 + k * w / int(w // 6), 0, -22.5)
for s in (-1, 1):
    box('stone2', 0.8, 2.2, 0.8, 2 + s * 2.2, 0, -22.5)
    box('trim', 1.0, 0.15, 1.0, 2 + s * 2.2, 2.2, -22.5)
    blob('lamp', 0.22, 0.18, 0.22, 2 + s * 2.2, 2.5, -22.5)

for x in (-30, -22, -14, -6, 10, 18, 26): lamp(x, -7.2)

wing(22, 6.2, 6, 8, 6, 3)
rotunda(21.5, 4.5, 4.4, 6.2)
east_block()
wing(24, 6.4, 6, -20, -14, 3, -0.28)
rotunda(-34, -16.5, 4.2, 6.4)
chapel()
wing(12, 4.6, 6, 11, -15, 2, 0.1, door=False)
classroom()

# sports court with markings, hoops and stands
flat(14, 9, -27, 9, 'court', 0.02)
for w, d, x, z in ((13.2, 0.12, -27, 4.6), (13.2, 0.12, -27, 13.4), (0.12, 8.8, -33.5, 9), (0.12, 8.8, -20.5, 9), (0.12, 8.8, -27, 9)):
    box('line', w, 0.03, d, x, 0.08, z)
cyl('line', 1.2, 1.2, 0.03, -27, 0.08, 9, 24, caps=True)
cyl('court', 1.08, 1.08, 0.035, -27, 0.085, 9, 24, caps=True)
for s in (-1, 1):
    cyl('trim', 0.1, 0.1, 3.0, -27 + s * 6.6, 0, 9, 8)
    box('trim', 0.12, 1.0, 1.6, -27 + s * 6.35, 2.55, 9)
    box('court', 0.13, 0.4, 0.5, -27 + s * 6.33, 2.65, 9)
    cyl('roof', 0.3, 0.3, 0.05, -27 + s * 6.0, 2.6, 9, 12, caps=False)
for i in range(3): box('pave', 14, 0.5, 1, -27, i * 0.5, 3.4 - i * 0.9)

for i in range(5): car(i, 19 + i * 2.4, -11.2)

# trees: same seeded layout as the School of 2050 scene
keep = [[8, 6, 12, 4.5], [21.5, 4.5, 5.5, 5.5], [29, 0, 5, 4.5], [-12, 6, 7, 5.5], [-27, 9, 8.5, 6], [-20, -13, 14, 7.5], [-34, -16.5, 5.5, 5.5],
        [-3, -13, 4, 5.5], [11, -15, 7.5, 4], [24, -10, 7, 5], [0, -5, 48, 2.3], [2, -20, 2.6, 17], [-4.5, 3, 1.8, 9], [0, 10.6, 21, 1.8],
        [8, 13, 6.5, 2.2], [20, 14, 2, 2], [-18.5, 12, 2, 2], [0, -22.5, 48, 1.2], [2, -29, 4, 5], [17, 20, 2, 2], [29, 9, 2, 2]]
seed = 11
def rnd():
    global seed
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
t = i = 0
while i < 700 and t < 135:
    i += 1
    x, z = rnd() * 94 - 47, rnd() * 67 - 34
    if any(abs(x - kx) < hw and abs(z - kz) < hd for kx, kz, hw, hd in keep): continue
    t += 1
    s = 0.7 + rnd() * 0.9
    pine = rnd() < 0.6
    alt = rnd() < 0.5
    if pine: tree_pine(x, z, s * 1.1, 'pine' if alt else 'pine2')
    else: tree_round(x, z, s, 'pine2' if alt else 'leaf')

# ---------- write GLB ----------
buffer = bytearray()
views, accessors, prims, mats = [], [], [], []

def push(data, target):
    while len(buffer) % 4: buffer.append(0)
    off = len(buffer); buffer.extend(data)
    views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target})
    return len(views) - 1

tri_count = 0
for name, (r, g, b, metal, rough) in MATERIALS.items():
    G = geo[name]
    if not G['p']: continue
    m = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': [r, g, b, 1], 'metallicFactor': metal, 'roughnessFactor': rough}}
    if name == 'lamp': m['emissiveFactor'] = [0.9, 0.8, 0.5]
    mats.append(m)
    pos = (np.array(G['p'], np.float32) + (0, LIFT, 0)) * SCALE
    pos = pos.astype(np.float32)
    nor = np.array(G['n'], np.float32)
    idx = np.array(G['i'], np.uint32)
    tri_count += len(idx) // 3
    a = len(accessors)
    accessors += [
        {'bufferView': push(pos.tobytes(), 34962), 'componentType': 5126, 'count': len(pos), 'type': 'VEC3', 'min': pos.min(0).tolist(), 'max': pos.max(0).tolist()},
        {'bufferView': push(nor.tobytes(), 34962), 'componentType': 5126, 'count': len(nor), 'type': 'VEC3'},
        {'bufferView': push(idx.tobytes(), 34963), 'componentType': 5125, 'count': len(idx), 'type': 'SCALAR'}]
    prims.append({'attributes': {'POSITION': a, 'NORMAL': a + 1}, 'indices': a + 2, 'material': len(mats) - 1})

gltf = {'asset': {'version': '2.0', 'generator': 'WELNOVA make_campus_glb.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0, 'name': 'Collège Notre-Dame des Sœurs Antonines – Kfarchima'}],
        'meshes': [{'primitives': prims}], 'materials': mats, 'accessors': accessors, 'bufferViews': views,
        'buffers': [{'byteLength': len(buffer)}]}
js = json.dumps(gltf, separators=(',', ':')).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
while len(buffer) % 4: buffer.append(0)
total = 12 + 8 + len(js) + 8 + len(buffer)
out = Path(__file__).resolve().parent.parent / 'assets' / 'school-campus.glb'
out.parent.mkdir(exist_ok=True)
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, total))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(buffer), 0x004E4942)); f.write(bytes(buffer))
print(f'wrote {out.name}: {total / 1e6:.2f} MB, {tri_count} triangles, {len(prims)} materials')
