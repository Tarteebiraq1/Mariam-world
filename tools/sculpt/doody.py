"""راس دودي على ملامحه: شعر كيرلي قصير نازل عالگصة وجوانبه خفيفة، حواجب ثخينة، ولحية بنية كاملة."""
import numpy as np
from sdf import V, rgb, ell, cone, tube, field, Part, build
PM = (-1, 1); SK, SKT = '#E3A684', '#FBD3B4'
skull = Part([ell((0, 1.245, -.015), (.303, .303, .295)), ell((0, 1.115, .03), (.262, .19, .245), k=.12), ell((0, 1.0, .08), (.13, .085, .13), k=.1), *[ell((s * .15, 1.125, .14), (.085, .07, .085), k=.08) for s in PM]], SK, SKT, tris=2600, h=.0125)
nose = [cone((0, 1.245, .268), (0, 1.165, .297), .017, .026, k=.03), ell((0, 1.146, .312), (.035, .029, .031), k=.02), *[ell((s * .03, 1.138, .292), (.019, .018, .022), k=.012) for s in PM]]
ears = [q for s in PM for q in [ell((s * .305, 1.185, -.015), (.03, .062, .045), k=.02), ell((s * .325, 1.19, .005), (.014, .036, .026), k=.012, op='sub')]]

def on(x, y, up=.001): # نقطة على سطح الوجه بالضبط
    P = V(x, y, .46)[None]
    for _ in range(60): P[:, 2] -= np.clip(skull.d(P, pad=.5), -.02, .08)
    return (x, y, P[0, 2] + up)

def beard(): # لحية مرتبة قريبة عالجلد، تخف يم الأذان وحد الخد
    top = lambda a: np.interp(a, (0, .045, .085, .125, .17, .215, .255, .285, .33), (1.128, 1.124, 1.104, 1.078, 1.080, 1.108, 1.165, 1.26, 1.32))
    back = lambda y: np.interp(y, (.88, 1.0, 1.10, 1.20, 1.32), (-.10, -.05, .015, .045, .06))
    def f(P):
        x, y, z = P.T; a = np.abs(x); e = np.minimum(top(a) - y, (z - back(y)) * .9); q = np.clip(e / .05, 0, 1); t = .0205 * q ** .55
        an = np.arctan2(x, z); t = t + .0032 * np.sin(an * 30 + 2.2 * np.sin(y * 26 + a * 9)) * q; return np.maximum(np.maximum(skull.d(P, pad=.5) - t, -e * .7), -y + .8)
    full = [field(f, (-.33, .86, -.12), (.33, 1.33, .35), k=.02), ell((0, .995, .115), (.135, .075, .135), k=.05)]
    stache = [tube([(s * .004, 1.115, .300), (s * .042, 1.119, .297), (s * .084, 1.113, .276), (s * .120, 1.094, .249)], (.015, .0185, .0155, .006), k=.012, n=12) for s in PM]
    def col(P, N):
        y = P[:, 1]; a = np.arctan2(P[:, 0], P[:, 2]); st = .5 + .5 * np.sin(a * 30 + 2.2 * np.sin(y * 26 + np.abs(P[:, 0]) * 9)); m = np.clip((1.13 - y) / .14, 0, 1) * np.clip(1.2 - np.abs(P[:, 0]) / .25, 0, 1)
        return rgb('#35201A') + (rgb('#8A5334') - rgb('#35201A')) * (m * (.5 + .5 * st) * .85)[:, None]
    def cut(P): x, y, z = P.T; return np.maximum(np.abs(y - 1.050 - 6.4 * x * x) / np.sqrt(1 + (12.8 * x) ** 2) - np.interp(np.abs(x), (0, .05, .085), (.0235, .0195, .006)), np.maximum(np.abs(x) - .086, .15 - z)) # فتحة الابتسامة
    smile = field(cut, (-.09, 1.0, .15), (.09, 1.13, .4), k=.006, op='sub')
    return Part(full + [smile] + stache, col, tris=5200, h=.0085)

def hair():
    C, r, rng = V(0, 1.372, -.02), V(.292, .20, .282), np.random.default_rng(11); out = [ell((0, 1.262, -.032), (.313, .313, .306)), ell((0, 1.18, -.085), (.282, .20, .232), k=.05), ell(C, r * .97, k=.05), ell((0, 1.115, .42), (.30, .315, .345), k=.02, op='sub'), ell((0, 1.29, .38), (.268, .150, .27), k=.04, op='sub')]
    n = 40 # خصل متموجة ومفتوحة، كل وحدة تنلف مثل الفارزة
    for i in range(n):
        y = 1 - (i + .5) / n * .92; w = np.sqrt(1 - y * y); a = i * 2.39996 + .4; d = V(np.sin(a) * w, y, np.cos(a) * w); c = C + d * r
        if d[2] > .62 and c[1] < 1.47: continue
        x = np.cross(V(.2, .1, 1), d); x /= np.linalg.norm(x); z = np.cross(d, x); s = 1 if rng.random() > .45 else -1; t0 = rng.uniform(-.6, .9) + (0 if s > 0 else 3.1); R = rng.uniform(.058, .078)
        out.append(tube([c + d * (.004 + .026 * np.sin(j * 3.14)) + (x * np.cos(t0 + s * j * 4.6) + z * np.sin(t0 + s * j * 4.6)) * R * (1.1 - .55 * j) for j in np.linspace(0, 1, 7)], (.012, .032, .037, .031, .019, .004), k=.012, n=15))
    # الخصل النازلة عالگصة: تموّج وتنتهي بلفّة صغيرة
    for x, w, L, s in ((-.215, .030, .075, -1), (-.145, .034, .060, 1), (-.065, .036, .075, -1), (.02, .036, .060, 1), (.095, .036, .105, 1), (.17, .034, .125, 1), (.232, .030, .10, -1)):
        z = lambda y, q: np.sqrt(max(.01, 1 - (q / .318) ** 2 - ((y - 1.245) / .325) ** 2)) * .305 + .004; m = lambda dy, dx: (x + s * dx, 1.455 - dy, z(1.45 - dy, x + s * dx) + .016)
        pts = [(x * .8, 1.53, z(1.50, x * .8) - .02), m(.0, -.02), m(L * .5, .012), m(L * .92, .046), m(L * .84, .078), m(L * .55, .070)]
        out.append(tube(pts, (w * .9, w, w * .88, w * .66, w * .42, .005), k=.013, n=20))
    def col(P, N):
        y = P[:, 1]; t = np.clip((y - 1.3) / .32, 0, 1)[:, None]; c = rgb('#1B1213') + (rgb('#43302A') - rgb('#1B1213')) * t; h = np.clip(N[:, 1] * .6 + N[:, 2] * .35, 0, 1) ** 3 * np.clip((y - 1.38) / .1, 0, 1)
        c = c + (rgb('#86604E') - c) * (h * .4)[:, None]; up = np.clip((np.linalg.norm((P - C) / r, axis=1) - 1.03) / .13, 0, 1) * np.clip((y - 1.36) / .06, 0, 1); c = c * (.62 + .55 * up)[:, None] + rgb('#60443A') * (.18 * up * up)[:, None]; fade = np.clip((1.32 - y) / .2, 0, 1)[:, None]; return c + (rgb('#4A332B') - c) * fade * .6
    return Part(out, col, tris=8600, h=.009)

def head():
    brows = Part([tube([(s * .048, 1.296, .283), (s * .095, 1.308, .267), (s * .148, 1.302, .233), (s * .194, 1.268, .188)], (.0125, .0175, .0155, .005), k=.008, n=14, sc=(1, 1, .75)) for s in PM], '#1E1212', '#3A2520', tris=900, h=.0062, hide=False)
    # ابتسامة هادئة: خط وية شفة جوانية
    lips = [Part([tube([on(-.056, 1.066, -.001), on(-.028, 1.046), on(0, 1.039), on(.028, 1.046), on(.056, 1.066, -.001)], (.004, .0125, .0145, .0125, .004), n=12)], '#CF7B78', '#EDA79F', tris=420, h=.0055, hide=False), Part([tube([on(x, 1.056 + 6.4 * x * x, .004) for x in (-.076, -.054, -.026, 0, .026, .054, .076)], (.0045, .0055, .006, .006, .006, .0055, .0045), n=16)], '#7A2E30', '#94403E', tris=360, h=.0042, hide=False)]
    return build([Part(skull.p + nose, SK, SKT, tris=3200, h=.0115), Part(ears, '#D9987A', SKT, tris=700, h=.0085), beard(), hair(), brows, *lips], aos=.04)
