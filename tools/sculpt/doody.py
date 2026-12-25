"""راس دودي على ملامحه، بنفس روح مريم الناعمة: شعر متموج نازل عالگصة، حواجب ثخينة، ولحية بنية قصيرة. العيون والابتسامة تنرسم بـ characters.js."""
import numpy as np
from sdf import V, rgb, ell, cone, tube, field, Part, build
PM = (-1, 1); SK, SKT = '#F0BC9C', '#FFDDC6'
base = [ell((0, 1.25, -.015), (.312, .314, .302)), ell((0, 1.115, .03), (.256, .19, .244), k=.12), ell((0, .995, .095), (.10, .072, .105), k=.13), *[ell((s * .142, 1.09, .145), (.095, .085, .093), k=.09) for s in PM]]
skull = Part(base, SK, SKT, tris=2600, h=.0125)
nose = [ell((0, 1.128, .305), (.030, .024, .028), k=.03), cone((0, 1.20, .283), (0, 1.14, .30), .010, .018, k=.04)]
ears = [q for s in PM for q in [ell((s * .315, 1.15, -.01), (.034, .058, .046), k=.02), ell((s * .338, 1.152, .012), (.013, .032, .024), k=.014, op='sub')]]

def smooth(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def beardprims(): # لحية قصيرة وناعمة، حدها مدور ويذوب بالجلد
    top = lambda a: np.interp(a, (0, .05, .10, .15, .20, .245, .28, .32), (1.092, 1.090, 1.066, 1.048, 1.058, 1.092, 1.155, 1.24))
    back = lambda y: np.interp(y, (.88, 1.0, 1.08, 1.16, 1.24), (-.17, -.135, -.075, .005, .035))
    def f(P):
        x, y, z = P.T; e = np.minimum(top(np.sqrt(x * x + .0009)) - y, (z - back(y)) * .8); return np.maximum(np.maximum(skull.d(P, pad=.5) - (.020 * smooth(e / .045) - .004), -e * .6), -y + .8)
    return [field(f, (-.34, .86, -.20), (.34, 1.26, .36), k=.02), *[tube([(s * .003, 1.090, .296), (s * .038, 1.094, .294), (s * .074, 1.080, .277), (s * .098, 1.056, .258)], (.0135, .0185, .0165, .006), k=.016, n=12) for s in PM]]
def beard():
    def col(P, N): y = P[:, 1]; m = smooth((1.12 - y) / .2) * np.clip(1.15 - np.abs(P[:, 0]) / .3, 0, 1); return rgb('#5A3A2B') + (rgb('#9A6545') - rgb('#5A3A2B')) * (m * .8)[:, None]
    return Part(beardprims(), col, tris=5200, h=.0075)
over = Part(base + beardprims(), SK) # السطح اللي ننرسم عليه الوجه: الجلد وفوگه اللحية

def hair(): # خصل عريضة متموجة تطلع من الگمة، كل وحدة تنتهي براس ناعم ملتوي
    C, r = V(0, 1.30, -.03), V(.318, .292, .318); rng = np.random.default_rng(4); at = lambda a, p, m: C + r * m * V(np.sin(a) * np.sin(p), np.cos(p), np.cos(a) * np.sin(p))
    out = [ell((0, 1.265, -.036), (.329, .324, .318)), ell((0, 1.17, -.087), (.292, .195, .240), k=.05), ell((0, 1.10, .43), (.262, .30, .35), k=.05, op='sub'), ell((0, 1.335, .40), (.262, .155, .285), k=.05, op='sub')]
    def lock(a0, p0, p1, sw, w, lift, turn): # a: اتجاه، p: النزول من الگمة، sw: التموج، turn: لفة الراس
        pts = []
        for j in np.linspace(0, 1, 8): pts.append(at(a0 + (sw * np.sin(j * 4.4) + turn * max(0, j - .55) ** 1.4) / max(.45, np.sin(max(p0 + (p1 - p0) * j, .3))), p0 + (p1 - p0) * (j - .10 * max(0, j - .7) * 2), 1.0 + lift * np.sin(j * 2.6)))
        return tube(pts, (w * .7, w, w * 1.06, w * .92, w * .6, .005), k=.011, n=19)
    for i in range(15): # الطبقة الجوانية: الجوانب والوره
        a = .98 + i / 14 * (6.283 - 1.96); s = 1 if i % 2 else -1; out.append(lock(a, .55, 1.26 + .10 * rng.random(), s * .085, .041, .06, s * .62))
    for i in range(14): a = i / 14 * 6.283 + .2; s = 1 if i % 2 else -1; out.append(lock(a, .30, 1.02 + .10 * rng.random(), s * .10, .046, .12, s * .62)) # النص
    for i in range(7): a = i / 7 * 6.283 + .5; s = 1 if i % 2 else -1; out.append(lock(a, .02, .66 + .08 * rng.random(), s * .11, .050, .13, s * .5)) # الگمة
    for a, p1, s, w in ((-.86, 1.34, -1, .040), (-.58, 1.24, 1, .043), (-.30, 1.15, -1, .043), (-.03, 1.19, 1, .044), (.26, 1.29, 1, .045), (.54, 1.36, -1, .043), (.84, 1.38, 1, .040)): out.append(lock(a, .42, p1, s * .075, w, .10, s * .95)) # نازلة عالگصة وتنلف
    def col(P, N):
        q = np.linalg.norm((P - C) / r, axis=1); up = smooth((q - 1.02) / .22); y = P[:, 1]; c = rgb('#251816') + (rgb('#5A3F35') - rgb('#251816')) * (.25 + .75 * up)[:, None] * np.clip((y - 1.12) / .4, .25, 1)[:, None]
        h = np.clip(N[:, 1] * .7 + N[:, 2] * .3, 0, 1) ** 4 * smooth((y - 1.40) / .1); return c + (rgb('#A07A66') - c) * (h * .30)[:, None]
    return Part(out, col, tris=9000, h=.0088)

def head():
    brows = Part([tube([(s * .054, 1.308, .277), (s * .098, 1.319, .263), (s * .148, 1.311, .234), (s * .192, 1.279, .192)], (.0125, .0165, .0150, .006), k=.008, n=14, sc=(1, 1, .7)) for s in PM], '#3A2620', '#5A3E33', tris=800, h=.006, hide=False)
    return build([Part(base + nose, SK, SKT, tris=4200, h=.0105), Part(ears, '#E6A98A', SKT, tris=700, h=.0085), beard(), hair(), brows], aos=.04, tint=(.74, .50, .50))
