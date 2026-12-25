"""نحت بالمعادلات: أشكال ناعمة تنصهر ببعضها، تتحول لمجسم خفيف بألوان وظلال مخبوزة."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs

def V(*a): return np.array(a, float)
def rgb(h): h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16) for i in (0, 2, 4)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def rot(rx=0, ry=0, rz=0):
    a, b, c = np.radians([rx, ry, rz]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return Y @ X @ Z

class Prim:
    def __init__(s, f, lo, hi, k=.02, b=0, op='add'): s.f, s.lo, s.hi, s.k, s.b, s.op = f, np.array(lo, float), np.array(hi, float), k, b, op

def ell(c, r, k=.02, b=0, R=None, op='add'):
    c, r = np.array(c, float), np.array(r, float) * np.ones(3)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
    m = r.max() if R is not None else r
    return Prim(f, c - m, c + m, k, b, op)
def cone(a, z, r1, r2, k=.02, b=0, op='add', sc=None):
    a, z = np.array(a, float), np.array(z, float); sc = np.ones(3) if sc is None else np.array(sc, float)
    ba = (z - a) / sc; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1 / max(l2, 1e-9)
    def f(P):
        pa = (P - a) / sc; y = pa @ ba; zz = y - l2; x = pa * l2 - np.outer(y, ba); x2 = (x * x).sum(1); y2 = y * y * l2; z2 = zz * zz * l2; kk = np.sign(rr) * rr * rr * x2
        d = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
        d = np.where(np.sign(zz) * a2 * z2 > kk, np.sqrt(x2 + z2) * il2 - r2, d); return np.where(np.sign(y) * a2 * y2 < kk, np.sqrt(x2 + y2) * il2 - r1, d) * sc.min()
    m = max(r1, r2) * sc
    return Prim(f, np.minimum(a, z) - m, np.maximum(a, z) + m, k, b, op)
def tor(c, R1, r, k=.02, b=0, R=None, sc=(1, 1, 1), op='add'):
    c, sc = np.array(c, float), np.array(sc, float)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        q = q / sc; return (np.hypot(np.hypot(q[:, 0], q[:, 2]) - R1, q[:, 1]) - r) * sc.min()
    m = (R1 + r) * sc.max(); return Prim(f, c - m, c + m, k, b, op)
def box(c, h, r=.01, k=.02, b=0, R=None, op='add'):
    c, h = np.array(c, float), np.array(h, float)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        q = np.abs(q) - (h - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    m = np.linalg.norm(h) if R is not None else h; return Prim(f, c - m, c + m, k, b, op)
def cyl(c, rad, hh, r=.01, k=.02, b=0, R=None, op='add'):
    c = np.array(c, float)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        dx, dy = np.hypot(q[:, 0], q[:, 2]) - rad + r, np.abs(q[:, 1]) - hh + r; return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - r
    m = np.hypot(rad, hh) if R is not None else np.array([rad, hh, rad]); return Prim(f, c - m, c + m, k, b, op)
def field(f, lo, hi, k=.02, b=0, op='add'): return Prim(f, lo, hi, k, b, op)
def spline(pts, n=14):
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    seg = len(P) - 3
    for t in np.linspace(0, seg, n):
        i = min(int(t), seg - 1); u = t - i; a, b, c, d = P[i:i+4]; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)
def tube(pts, rad, k=.02, b=0, n=14, sc=None):
    """خصلة: مسار ناعم بنصف قطر يتغير. الخصلة تنصهر بغيرها بمقدار k بس."""
    C = spline(pts, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rad)), rad); segs = [cone(C[i], C[i+1], r[i], r[i+1], sc=sc) for i in range(n - 1)]
    def f(P):
        d = np.full(len(P), 9.)
        for s in segs:
            m = np.all((P > s.lo - .1) & (P < s.hi + .1), axis=1)
            if m.any(): d[m] = np.minimum(d[m], s.f(P[m]))
        return np.where(d > 8, .1, d)
    return Prim(f, np.min([s.lo for s in segs], 0), np.max([s.hi for s in segs], 0), k, b)

class Part:
    """قطعة بلون واحد (سفلي -> علوي). tris = عدد المثلثات. col ممكن تكون دالة(P, n) -> لون."""
    def __init__(s, prims, col, top=None, tris=1200, h=.012, cut=None, hide=True, solid=True): s.solid = solid; s.p, s.col, s.top, s.tris, s.h, s.cut, s.hide = prims, col, top, tris, h, cut, hide
    def d(s, P, pad=.12):
        d = np.full(len(P), 9.)
        for q in s.p:
            m = np.all((P > q.lo - pad) & (P < q.hi + pad), axis=1)
            if not m.any(): continue
            e = q.f(P[m]); d[m] = smin(d[m], e, q.k) if q.op == 'add' else -smin(-d[m], e, q.k)
        if s.cut is not None: d = np.maximum(d, s.cut(P))
        return np.where(d > 8, pad, d)
    def grad(s, P, e=1.5e-3):
        g = np.stack([s.d(P + V(*(e * (np.arange(3) == i)))) - s.d(P - V(*(e * (np.arange(3) == i)))) for i in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    def mesh(s):
        add = [q for q in s.p if q.op == 'add']; lo = np.min([q.lo for q in add], 0) - s.h * 3; hi = np.max([q.hi for q in add], 0) + s.h * 3; n = np.ceil((hi - lo) / s.h).astype(int) + 1
        ax = [lo[i] + np.arange(n[i]) * s.h for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.empty(len(G))
        for i in range(0, len(G), 400000): D[i:i+400000] = s.d(G[i:i+400000])
        v, f, _, _ = marching_cubes(D.reshape(n), 0); v = v * s.h + lo
        for _ in range(2): v = v - s.grad(v) * s.d(v)[:, None]
        if len(f) > s.tris:
            v, f = fs.simplify(v.astype(np.float32), f.astype(np.int64), 1 - s.tris / len(f), agg=4); v = np.asarray(v, float)
            dd = s.d(v)[:, None]; v = v - s.grad(v) * np.clip(dd, -.01, .01)
        N = s.grad(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        if (fn * N[f].sum(1)).sum() < 0: f = f[:, ::-1]
        return v, f, N

def build(parts, ao=True, bones=0, aos=.045, tint=(.60, .38, .46), scene=None):
    """يدمج القطع: مكان، اتجاه، لون + ظل محيطي محسوب من النحت نفسه، ووزن العظام."""
    out = []; allp = scene or parts
    for s in parts:
        v, f, N = s.mesh()
        if s.hide and len(parts) > 1: # شيل اللي مدفون جوه غيره
            deep = np.zeros(len(v), bool)
            for o in parts:
                if o is not s and o.solid: deep |= o.d(v) < -.012
            f = f[~deep[f].all(1)]
            if not len(f): print('!! قطعة مدفونة بالكامل', s.col); continue
            u, inv = np.unique(f, return_inverse=True); v, N, f = v[u], N[u], inv.reshape(-1, 3)
        if callable(s.col): C = s.col(v, N)
        else:
            t = (v[:, 1] - v[:, 1].min()) / max(np.ptp(v[:, 1]), 1e-6); a = rgb(s.col); b = rgb(s.top or s.col); C = a + (b - a) * t[:, None]
        if ao:
            occ = np.zeros(len(v))
            for i, h in enumerate((.35, .8, 1.6, 3)):
                h *= aos; d = np.min([o.d(v + N * h, pad=.2) for o in allp], 0); occ += np.clip((h - d) / h, 0, 1) * (.34, .28, .22, .16)[i]
            a = np.clip(1 - 1.05 * occ, 0, 1)[:, None]; C = C * (np.array(tint) * (1 - a) + a)
        r = dict(p=v, n=N, c=np.clip(C, 0, 1), f=f)
        if bones:
            W = np.zeros((len(v), bones))
            for q in s.p:
                if q.op == 'add': W[:, q.b] = np.maximum(W[:, q.b], np.exp(-np.clip(q.f(v) + .004, 0, None) / .022))
            W /= np.maximum(W.sum(1, keepdims=True), 1e-9); r['w'] = W
        out.append(r)
    o = 0; F = []
    for r in out: F.append(r['f'] + o); o += len(r['p'])
    M = {k: np.concatenate([r[k] for r in out]) for k in out[0] if k != 'f'}; M['f'] = np.concatenate(F); return M

def mask(skull, n=30):
    """شبكة ملتصقة بالجلد ننرسم عليها العيون: x من -.25 لـ .25 وy من .93 لـ 1.39 (نفس مقاس الرسم بـ characters.js)"""
    X, Y = np.meshgrid(np.linspace(-.25, .25, n), np.linspace(.93, 1.39, n)); P = np.stack([X.ravel(), Y.ravel(), np.full(n * n, .46)], 1)
    for _ in range(60): P[:, 2] -= np.clip(skull.d(P, pad=.5), -.02, .08)
    N = skull.grad(P); P = P + N * .0035; I = np.arange(n * n).reshape(n, n); q = lambda a: a.ravel(); F = np.concatenate([np.stack([q(I[:-1, :-1]), q(I[:-1, 1:]), q(I[1:, 1:])], 1), np.stack([q(I[:-1, :-1]), q(I[1:, 1:]), q(I[1:, :-1])], 1)])
    return dict(p=P, n=N, c=np.ones_like(P), f=F), np.stack([(X.ravel() + .25) / .5, (Y.ravel() - .93) / .46], 1)

class Pack:
    def __init__(s): s.bin, s.man = bytearray(), {}
    def add(s, name, M, uv=None):
        p = M['p']; lo, hi = p.min(0), p.max(0); size = np.maximum(hi - lo, 1e-6); m = dict(lo=lo.round(5).tolist(), size=size.round(5).tolist(), v=len(p), i=int(M['f'].size))
        assert len(p) < 65536, name
        def w(k, a):
            while len(s.bin) % 4: s.bin.append(0)
            m[k] = len(s.bin); s.bin.extend(a.tobytes())
        w('p', np.round((p - lo) / size * 65535).astype('<u2')); w('n', np.round(M['n'] * 127).astype('i1'))
        c = M['c']; c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); w('c', np.round(np.clip(c, 0, 1) * 255).astype('u1'))
        if 'w' in M:
            W = M['w']; I = np.argsort(-W, 1)[:, :4]; A = np.take_along_axis(W, I, 1); A /= A.sum(1, keepdims=True); Q = np.round(A * 255).astype(int); Q[:, 0] += 255 - Q.sum(1); w('j', I.astype('u1')); w('w', Q.astype('u1'))
        if uv is not None: w('u', np.round(np.clip(uv, 0, 1) * 65535).astype('<u2'))
        w('f', M['f'].astype('<u2')); s.man[name] = m; print(f'{name:14s} v={len(p):6d} t={M["f"].shape[0]:6d}', flush=True)
    def recolor(s, name, ref, M): # نفس المجسم بلون ثاني: نخزن الألوان بس
        assert len(M['p']) == s.man[ref]['v'], name; c = M['c']; c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
        while len(s.bin) % 4: s.bin.append(0)
        s.man[name] = dict(s.man[ref], c=len(s.bin)); s.bin.extend(np.round(np.clip(c, 0, 1) * 255).astype('u1').tobytes()); print(name, 'لون')
    def save(s, path):
        import json; open(path + '.bin', 'wb').write(s.bin); json.dump(s.man, open(path + '.json', 'w'), separators=(',', ':')); print(path, len(s.bin) // 1024, 'KB')
