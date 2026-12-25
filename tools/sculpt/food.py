"""الأكل، الأدوات، والإيد. شغّله: python3 tools/sculpt/food.py"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from sdf import *
K = Pack(); PM = (-1, 1); SKIN, SKT = '#F7C8AF', '#FFE0CF'
mixc = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[:, None]

# ---------- قص حقيقي: كل شريحة جزء من نفس المجسم، وجواها رسمتها ----------
def slices(name, prims, skin, c0, n=6, h=.02, tris=700):
    """الشريحة + وجه القص (شبكة دائرية تنرسم عليها صورة المقطع)"""
    add = [q for q in prims if q.op == 'add']; lo, hi = min(q.lo[0] for q in add), max(q.hi[0] for q in add); w = (hi - lo) / n; whole = Part(prims, '#fff'); A, B = 40, 5
    for i in range(n):
        a, b = lo + i * w, lo + (i + 1) * w; mid = V((a + b) / 2, 0, 0); L, H = i > 0, i < n - 1
        cut = lambda P, a=a, b=b, L=L, H=H: np.maximum(a - P[:, 0] if L else -np.ones(len(P)), P[:, 0] - b if H else -np.ones(len(P)))
        M = build([Part(prims, skin, tris=tris, h=h, cut=cut)], aos=.08); M['p'] = M['p'] - mid; K.add(f'{name}.{i}', M)
        P, U, N, F = [], [], [], []; o = 0
        for x, s, on in ((a, -1, L), (b, 1, H)):
            if not on: continue
            t = np.arange(A) / A * 2 * np.pi; D = np.stack([0 * t, np.sin(t), np.cos(t)], 1); r = np.full(A, .001)
            for _ in range(60): r += np.clip(-whole.d(V(x, c0, 0) + D * r[:, None], pad=.5), -.03, .05)
            P.append([[x + s * .003, c0, 0]]); U.append([[.5, .5]])
            for j in range(1, B + 1): P.append(V(x + s * .003, c0, 0) + D * (r * j / B)[:, None]); U.append(np.stack([.5 + .5 * np.cos(t) * j / B, .5 + .5 * np.sin(t) * j / B], 1))
            for k in range(A):
                q = (k + 1) % A; f = [[o, o + 1 + k, o + 1 + q]]
                for j in range(B - 1): u, v = o + 1 + j * A, o + 1 + (j + 1) * A; f += [[u + k, v + k, v + q], [u + k, v + q, u + q]]
                F += [x3 if s < 0 else x3[::-1] for x3 in f]
            N += [[s, 0, 0]] * (1 + A * B); o += 1 + A * B
        P = np.concatenate(P) - mid; K.add(f'{name}.cut.{i}', dict(p=P, n=np.array(N, float), c=np.ones_like(P), f=np.array(F)), uv=np.concatenate(U))

tom = [ell((0, 0, 0), (.42, .35, .42), k=.02)] + [ell((np.cos(a) * .15, 0, np.sin(a) * .15), (.3, .335, .3), k=.05) for a in np.arange(5) * 1.2566] + [ell((0, .37, 0), (.1, .07, .1), k=.09, op='sub')]
tskin = lambda P, N: mixc(np.tile(rgb('#D81F26'), (len(P), 1)), rgb('#FF5A45'), P[:, 1] * 1.6 + .45)
def calyx(x=0): return [Part([tube([(x, .30, 0), (x + np.cos(a) * .1, .345, np.sin(a) * .1), (x + np.cos(a) * .24, .325 - .02 * (i % 2), np.sin(a) * .24)], (.035, .03, .006), k=.02, n=8, sc=(1, .55, 1)) for i, a in enumerate(np.arange(6) * 1.047)] + [cone((x, .3, 0), (x + .02, .44, .01), .022, .018, k=.02)], '#3F9A55', '#8FD67E', tris=700, h=.011, hide=False)]
K.add('tomato', build([Part(tom, tskin, tris=2200, h=.02)] + calyx(), aos=.08)); slices('tomato', tom, tskin, 0)

oni = [ell((0, 0, 0), (.37, .34, .37), k=.02), cone((0, .2, 0), (0, .5, 0), .2, .03, k=.16)]
def oskin(P, N): a = np.arctan2(P[:, 2], P[:, 0]); return mixc(mixc(np.tile(rgb('#8E2F63'), (len(P), 1)), rgb('#D98AB2'), .5 + .5 * np.sin(a * 11)), rgb('#F2D3C2'), (P[:, 1] - .3) * 5)
K.add('onion', build([Part(oni, oskin, tris=2200, h=.02), Part([tube([(0, -.31, 0), (np.cos(a) * .05, -.36, np.sin(a) * .05), (np.cos(a) * .1, -.4, np.sin(a) * .1)], (.014, .011, .004), k=.01, n=6) for a in np.arange(7) * .9], '#D9B48C', '#EFD9B8', tris=400, h=.009)], aos=.08)); slices('onion', oni, oskin, 0)

lem = [ell((0, 0, 0), (.38, .31, .31), k=.02), cone((.3, 0, 0), (.47, 0, 0), .15, .045, k=.12), cone((-.3, 0, 0), (-.44, 0, 0), .15, .05, k=.12)]
def lskin(P, N): return mixc(np.tile(rgb('#F2B21B'), (len(P), 1)), rgb('#FFE45C'), P[:, 1] * 1.6 + .5 + .10 * np.sin(P[:, 0] * 70) * np.sin(P[:, 1] * 70) * np.sin(P[:, 2] * 70))
K.add('lemon', build([Part(lem, lskin, tris=2000, h=.02), Part([cone((-.42, .02, 0), (-.5, .05, 0), .022, .02)], '#6E9A4B', tris=160, h=.012, hide=False)], aos=.08)); slices('lemon', lem, lskin, 0)

# ---------- مكونات ----------
def leaf(c, d, L, w, k=.01, th=.016, up=(0, 1, 0)):
    c, d = np.array(c, float), np.array(d, float); d /= np.linalg.norm(d); u = np.array(up, float); x = np.cross(u, d); x /= np.linalg.norm(x); y = np.cross(d, x); R = np.stack([x, y, d], 1)
    def f(P):
        q = (P - c) @ R; t = np.clip(q[:, 2] / L, 0, 1); hw = w * np.sin(np.pi * np.clip(t * .93 + .05, 0, 1) ** .78); bend = L * .16 * t * t + np.abs(q[:, 0]) * .28; dx = np.abs(q[:, 0]) - hw; dy = np.abs(q[:, 1] + bend - .0) - th * (1 - .5 * t); dz = np.maximum(-q[:, 2], q[:, 2] - L); g = np.maximum(np.maximum(dx, dy), dz); return g * .8
    e = c + d * L; m = w + .05; return Prim(f, np.minimum(c, e) - m, np.maximum(c, e) + m, k)
def sprig(name, col, top, n, L, w, stem, tris=2600):
    lv = [leaf((0, -.06 + i * .055, 0), (np.cos(i * 2.4) * 1, .55 + i * .1, np.sin(i * 2.4) * 1), L * (1 - i * .055), w * (1 - i * .055)) for i in range(n)]
    K.add(name, build([Part([l], lambda P, N, l=l: mixc(np.tile(rgb(col), (len(P), 1)), rgb(top), (P[:, 1] - l.lo[1]) / (l.hi[1] - l.lo[1])), tris=tris // n, h=.011, hide=False) for l in lv] + [Part([tube([(0, -.30, 0), (.015, -.1, .01), (0, -.02 + n * .05, 0)], (.03, .026, .014), n=8)], stem, col, tris=300, h=.012, hide=False)], aos=.06))
sprig('mint', '#2F9E78', '#A6EBC8', 9, .36, .155, '#4E8F5A'); sprig('basil', '#2E8B49', '#93DB84', 8, .40, .20, '#5B9A55'); sprig('tealeaf', '#6E9E3A', '#D9F09A', 6, .46, .135, '#7E8F45')
for nm, a, b, w in (('leaf.basil', '#2E8B49', '#93DB84', .12), ('leaf.mint', '#2F9E78', '#A6EBC8', .1)): K.add(nm, build([Part([leaf((0, .02, -.14), (0, .05, 1), .28, w)], a, b, tris=420, h=.011)], aos=.04))
K.add('parsley', build([Part([q for i, a in enumerate(np.arange(5) * 1.2566) for q in (tube([(0, 0, 0), (np.cos(a) * .06, .035, np.sin(a) * .06), (np.cos(a) * .12, .03, np.sin(a) * .12)], (.013, .012, .01), n=5), *[ell((np.cos(a + o) * .135, .035, np.sin(a + o) * .135), (.034, .018, .034), k=.012) for o in (-.28, 0, .28)])], '#2F8B45', '#9BE08A', tris=1100, h=.010)], aos=.04))
wh = [tube([(0, -.4, 0), (x * .3, 0, z * .3), (x, .18, z)], (.014, .013, .010), k=.01, n=8) for x, z in ((0, 0), (.12, .03), (-.12, .02), (.06, -.09), (-.06, -.08), (.0, .1))]
gr = [ell((x * (1 + j * .1) + np.cos(j * 2.4) * .026, .17 + j * .036, z * (1 + j * .1) + np.sin(j * 2.4) * .026), (.026, .042, .026), k=.006) for x, z in ((0, 0), (.12, .03), (-.12, .02), (.06, -.09), (-.06, -.08), (.0, .1)) for j in range(8)]
K.add('wheat', build([Part(wh, '#C9973E', '#EBC467', tris=1300, h=.010), Part(gr, '#E3A63A', '#FFE08A', tris=3600, h=.0115), Part([tor((0, -.13, 0), .06, .03)], '#E8476F', '#FF8FAB', tris=300, h=.012)], aos=.05))
def berry(cut=None): return [ell((0, .02, 0), (.27, .25, .27), k=.02), cone((0, .0, 0), (0, -.26, 0), .235, .07, k=.08)]
def bcol(P, N):
    a = np.arctan2(P[:, 2], P[:, 0]); y = P[:, 1]; sd = (np.cos(a * 9 + np.pi * np.floor((y + .4) / .095)) > .80) & (np.abs(((y + .4) / .095) % 1 - .5) < .23) & (y < .18); c = mixc(np.tile(rgb('#D4142F'), (len(P), 1)), rgb('#FF4A58'), y * 2 + .6); c[sd] = rgb('#FFE08A'); return c
cap = lambda: Part([tube([(0, .24, 0), (np.cos(a) * .12, .285, np.sin(a) * .12), (np.cos(a) * .25, .235, np.sin(a) * .25)], (.035, .042, .008), k=.012, n=7, sc=(1, .5, 1)) for a in np.arange(7) * .8976] + [cone((0, .24, 0), (.02, .36, 0), .02, .016, k=.02)], '#3E9E4E', '#97DD7C', tris=900, h=.011, hide=False)
K.add('strawberry', build([Part(berry(), bcol, tris=3000, h=.0125), cap()], aos=.06))
def bh(P, N):
    r = np.hypot(P[:, 0] / .26, (P[:, 1] + .03) / .29); c = bcol(P, N); i = N[:, 2] > .8; k = mixc(np.tile(rgb('#FFF0EE'), (len(P), 1)), rgb('#F2384C'), (r - .22) * 2.1); c[i] = k[i]; return c
K.add('berryhalf', build([Part(berry(), bh, tris=1500, h=.014, cut=lambda P: P[:, 2]), Part([tube([(0, .24, -.02), (np.cos(a) * .12, .28, -.03 - abs(np.sin(a)) * .08), (np.cos(a) * .23, .235, -.03 - abs(np.sin(a)) * .14)], (.032, .036, .008), k=.012, n=6, sc=(1, .5, 1)) for a in np.arange(5) * .785], '#3E9E4E', '#97DD7C', tris=500, h=.012, hide=False)], aos=.06))
K.add('egg', build([Part([ell((0, 0, 0), (.23, .23, .23)), ell((0, .1, 0), (.17, .22, .17), k=.16)], '#FFD9C2', '#FFF6EF', tris=1000, h=.018)], ao=False))
K.add('yolk', build([Part([ell((0, 0, 0), (.13, .08, .13))], '#FFA51F', '#FFD04A', tris=500, h=.012)], ao=False))
K.add('white', build([Part([ell((np.cos(a) * .13, 0, np.sin(a) * .13), (.15 + .03 * (i % 2), .035, .15), k=.08) for i, a in enumerate(np.arange(5) * 1.2566)], '#FFFDF8', '#FFFFFF', tris=600, h=.016)], ao=False))
K.add('jar', build([Part([cyl((0, 0, 0), .27, .27, r=.07)], '#FDF6F2', '#FFFFFF', tris=900, h=.017), Part([cyl((0, .3, 0), .285, .06, r=.03)], '#F27C9D', '#FFB1C6', tris=500, h=.015), Part([ell((s * .055, .02, .265), (.07, .07, .03), k=.02) for s in PM] + [cone((0, .0, .265), (0, -.085, .27), .07, .012, k=.02, sc=(1, 1, .5))], '#E8476F', '#FF6F90', tris=500, h=.011, hide=False)], aos=.06))
K.add('meatball', build([Part([ell((0, 0, 0), (.17, .155, .17))] + [ell(V(np.sin(i * 1.9) * np.cos(i * 2.4), np.cos(i * 1.9), np.sin(i * 1.9) * np.sin(i * 2.4)) * .148, (.032,) * 3, k=.05) for i in range(18)], '#7A3A26', '#B9694A', tris=1300, h=.0125)], aos=.05))
def bitcol(a, b): return lambda P, N: mixc(np.tile(rgb(a), (len(P), 1)), rgb(b), (N[:, 1] + .2) * 1.2)
K.add('bit.tomato', build([Part([box((0, 0, 0), (.1, .07, .085), r=.028)], bitcol('#DE2A2B', '#FF8A66'), tris=420, h=.012)], ao=False)); K.add('bit.onion', build([Part([box((0, 0, 0), (.09, .038, .075), r=.022)], bitcol('#D79BBC', '#FFFFFF'), tris=380, h=.011)], ao=False))
K.add('ice', build([Part([box((0, 0, 0), (.15, .15, .15), r=.06)], '#BFE8F8', '#FFFFFF', tris=900, h=.014)], ao=False)); K.add('sugar', build([Part([box((0, 0, 0), (.12, .12, .12), r=.03)], '#F6E9EC', '#FFFFFF', tris=700, h=.011)], ao=False))
K.add('almond', build([Part([ell((0, 0, 0), (.065, .038, .11)), cone((0, 0, .05), (0, 0, .13), .045, .008, k=.05, sc=(1, .7, 1))], lambda P, N: mixc(np.tile(rgb('#B9713C'), (len(P), 1)), rgb('#EDB982'), .5 + .5 * np.sin(P[:, 0] * 130)), tris=600, h=.009)], ao=False))
K.add('raisin', build([Part([ell((0, 0, 0), (.06, .045, .075))] + [ell((np.cos(i * 2.4) * .045, .03 * np.sin(i), np.sin(i * 2.4) * .055), (.022,) * 3, k=.018, op='sub' if i % 2 else 'add') for i in range(8)], '#3B1426', '#7A3A56', tris=500, h=.0085)], aos=.03))
K.add('cherry', build([Part([ell((0, 0, 0), (.13, .12, .13)), ell((0, .13, 0), (.03, .03, .03), k=.05, op='sub')], '#A80F2C', '#EE3350', tris=700, h=.013), Part([tube([(0, .09, 0), (.03, .22, 0), (.1, .33, .01)], (.012, .01, .013), n=8)], '#5E8F45', '#94C46A', tris=240, h=.009, hide=False)], ao=False))
def heart2(z, th, sc=1): return [ell((s * .062 * sc, .035 * sc, 0), (.08 * sc, .08 * sc, th), k=.02) for s in PM] + [cone((0, .0, 0), (0, -.095 * sc, 0), .085 * sc, .016 * sc, k=.03, sc=(1, 1, th / (.085 * sc)))]
K.add('heart', build([Part(heart2(0, .045), '#DE2350', '#FF7A98', tris=700, h=.0105)], ao=False)); K.add('heartw', build([Part(heart2(0, .045), '#FFE3EA', '#FFFFFF', tris=700, h=.0105)], ao=False))
K.add('star', build([Part([tube([(0, 0, 0), (np.sin(a) * .07, np.cos(a) * .07, 0), (np.sin(a) * .13, np.cos(a) * .13, 0)], (.052, .038, .016), k=.03, n=6) for a in np.arange(5) * 1.2566], '#F7B12A', '#FFE47A', tris=700, h=.011)], ao=False))
K.add('candle', build([Part([cone((0, 0, 0), (0, .34, 0), .035, .035)], lambda P, N: mixc(np.tile(rgb('#FFFFFF'), (len(P), 1)), rgb('#F27C9D'), (np.sin(P[:, 1] * 42 + np.arctan2(P[:, 2], P[:, 0])) * 4)), tris=700, h=.0095), Part([cone((0, .35, 0), (0, .39, 0), .006, .005)], '#4A2B33', tris=80, h=.005, hide=False)], ao=False))
K.add('flame', build([Part([ell((0, .04, 0), (.035, .045, .035)), cone((0, .05, 0), (0, .13, 0), .03, .003, k=.03)], '#FF9A2E', '#FFF3B0', tris=300, h=.008)], ao=False))
K.add('cheese', build([Part([box((0, 0, 0), (.2, .1, .16), r=.02), *[ell(c, (r,) * 3, k=.01, op='sub') for c, r in (((.12, .1, .05), .05), ((-.05, .1, -.03), .038), ((.02, .0, .165), .045), ((.14, -.03, .16), .03))]], '#F5AE2D', '#FFE07A', tris=1100, h=.0125, cut=lambda P: (P[:, 0] * -.62 + np.abs(P[:, 2]) * .78 - .115))], aos=.05))
K.add('dollop', build([Part([tor((0, .03, 0), .085, .055, k=.01), tor((0, .1, 0), .055, .045, k=.015), tor((0, .155, 0), .026, .034, k=.015), cone((0, .17, 0), (.012, .245, 0), .03, .004, k=.02), ell((0, .06, 0), (.08, .08, .08), k=.02)], '#FFD9E2', '#FFFFFF', tris=1300, h=.0105)], aos=.04, tint=(.95, .62, .72)))
K.add('pasta', build([Part([cone((np.cos(i * 2.4) * .021 * np.sqrt(i), -.42, np.sin(i * 2.4) * .021 * np.sqrt(i)), (np.cos(i * 2.4 + .2) * .026 * np.sqrt(i), .42 + .02 * np.sin(i * 5), np.sin(i * 2.4 + .2) * .026 * np.sqrt(i)), .0145, .0145, k=.002) for i in range(26)], '#EDB74A', '#FFE498', tris=2600, h=.0105), Part([tor((0, -.03, 0), .1, .034, sc=(1.05, 1.4, 1.05))], '#E8476F', '#FF8FAB', tris=360, h=.014)], aos=.03))
K.add('ricebowl', build([Part([ell((0, .06, 0), (.33, .3, .33)), ell((0, .42, 0), (.6, .36, .6), k=.02, op='sub')], '#F27C9D', '#FFB9CB', tris=1300, h=.019), Part([ell((0, .06, 0), (.285, .2, .285))] + [ell((np.cos(i * 2.4) * .031 * np.sqrt(i), .245 - .0034 * i, np.sin(i * 2.4) * .031 * np.sqrt(i)), (.034, .02, .02), R=rot(0, i * 50), k=.006) for i in range(52)], '#EFE0CF', '#FFFFFF', tris=3000, h=.0125, cut=lambda P: .06 - P[:, 1])], aos=.05, tint=(.8, .6, .58)))
K.add('salt', build([Part([cone((0, -.18, 0), (0, .1, 0), .17, .14)], '#EAF1FB', '#FFFFFF', tris=600, h=.016), Part([ell((0, .14, 0), (.15, .13, .15))], '#A9BCE0', '#DCE6F8', tris=500, h=.014, cut=lambda P: .13 - P[:, 1])], aos=.05))

# ---------- الأدوات ----------
K.add('knife', build([Part([box((0, .62, 0), (.012, .42, .12), r=.01), ell((0, 1.02, .05), (.012, .2, .14), k=.05)], '#D5DEE9', '#FFFFFF', tris=700, h=.014, cut=lambda P: np.maximum(-.115 - P[:, 2] + np.clip(P[:, 1] - .85, 0, 1) * .0, (P[:, 1] - 1.16) + np.clip(.1 - P[:, 2], 0, 1) * .9)), Part([cone((0, -.24, 0), (0, .18, 0), .058, .05, sc=(.75, 1, 1.15))], '#E23E66', '#FF7D9B', tris=500, h=.013), Part([ell((.035, y, .01), (.014, .02, .02)) for y in (-.12, .06)] + [ell((-.035, y, .01), (.014, .02, .02)) for y in (-.12, .06)], '#FFE7A0', tris=200, h=.008, hide=False)], aos=.04))
K.add('spoon', build([Part([cone((0, -.3, 0), (0, .85, 0), .042, .034), ell((0, 1.05, .02), (.17, .22, .07), k=.08), ell((0, 1.05, .1), (.13, .17, .07), k=.02, op='sub')], '#B87443', '#EDBC8A', tris=1600, h=.0135)], aos=.05))
K.add('whisk', build([Part([cone((0, -.3, 0), (0, .3, 0), .055, .045)], '#E23E66', '#FF8FAB', tris=500, h=.013), Part([tube([(0, .28, 0), (np.cos(a) * .15, .55, np.sin(a) * .15), (np.cos(a) * .19, .85, np.sin(a) * .19), (0, 1.08, 0)], (.013, .012, .012, .013), k=.004, n=14) for a in np.arange(8) * .7854], '#9FB0C8', '#F4F8FD', tris=3000, h=.0095, hide=False)], aos=.03))
K.add('spatula', build([Part([cone((0, -.3, 0), (0, .55, 0), .042, .034)], '#B87443', '#EDBC8A', tris=400, h=.013), Part([box((0, .84, 0), (.145, .28, .026), r=.024)], '#F27C9D', '#FFC2D1', tris=600, h=.013)], aos=.04))

# ---------- إيد مريم ----------
def handparts(kind):
    if kind == 'grip': # ماسكة مقبض على محور y
        fl = []; nl = []
        for i in range(4):
            y = .145 - i * .098; r = .056 - .004 * (i == 3); pts = [(.13, y, .13), (.165, y, .0), (.07, y + .005, -.105), (-.06, y + .008, -.095), (-.10, y + .008, -.015)]; fl.append(tube(pts, (r, r, r, r * .95, r * .86), k=.012, n=13)); nl.append(ell((-.118, y + .008, .008), (.024, .034, .044), R=rot(0, 24, 0), k=.004))
        fl += [ell((.05, 0, .15), (.13, .2, .085), k=.05), tube([(-.02, -.06, .2), (-.125, .06, .13), (-.13, .19, .03), (-.075, .25, -.05)], (.075, .066, .058, .05), k=.03, n=12)]; nl.append(ell((-.075, .275, -.075), (.036, .045, .022), R=rot(-35, 20, 20), k=.004)); a, b, c = V(.08, -.14, .24), V(.16, -.42, .55), V(.42, -1.1, 1.5)
    else: # كف مفتوح لفوگ
        fl = [ell((0, 0, 0), (.27, .085, .27), k=.03), ell((-.14, .02, .1), (.12, .08, .15), k=.06)]; nl = []
        for i, (x, L) in enumerate(((-.2, .30), (-.068, .37), (.068, .36), (.195, .27))):
            e = (x * 1.32, .075, -.22 - L); fl.append(tube([(x, .0, -.15), (x * 1.18, .015, -.22 - L * .5), e], (.068, .063, .052), k=.022, n=9)); nl.append(ell((x * 1.345, .098, -.252 - L), (.036, .02, .058), R=rot(-22), k=.004))
        fl.append(tube([(-.2, .0, .08), (-.36, .03, -.04), (-.44, .08, -.2)], (.085, .068, .052), k=.04, n=9)); nl.append(ell((-.455, .108, -.235), (.034, .02, .052), R=rot(-22, 20), k=.004)); a, b, c = V(0, -.02, .2), V(0, -.1, .58), V(0, -.55, 1.7)
    fl.append(cone(a, a + (b - a) * 1.15, .125, .118, k=.09)); d = (b - a) / np.linalg.norm(b - a); e2 = (c - b) / np.linalg.norm(c - b); up = np.cross(d, V(1, 0, 0)); up /= np.linalg.norm(up); R = np.stack([np.cross(d, up), d, up], 1); m = a + (b - a) * .72
    return [Part(fl, SKIN, SKT, tris=5200, h=.0145), Part(nl, '#CE0F2D', '#FF4A64', tris=1300, h=.0085, hide=False), Part([tor(m, .128, .022, R=R)], '#FF7FA3', '#FFB3C6', tris=500, h=.013)], (b, c, e2, R)
for kind in ('grip', 'open'):
    hp, (b, c, e2, R) = handparts(kind)
    for nm, h1, h2, h3 in (('pink', '#F27C9D', '#FFB1C6', '#E9678B'), ('black', '#2C2833', '#4A4454', '#211E27'), ('white', '#E9DDE2', '#FFFFFF', '#F3B9C8'), ('lilac', '#A988DC', '#D9C4F7', '#8F6CC9'), ('mint', '#6CC7A4', '#BDEFD6', '#4FAE8A'), ('red', '#C9203F', '#F2566F', '#A3142F'), ('sky', '#6FA8E8', '#BFDDFB', '#5088CC')):
        sl = [Part([cone(b, c, .19, .27, k=.05), ell(b + e2 * .18, (.225, .225, .225), k=.08)], h1, h2, tris=1300, h=.024), Part([tor(b, .155, .055, R=R), cone(b - e2 * .03, b + e2 * .06, .17, .18, k=.03)], h3, h1, tris=900, h=.018)]
        MM = build(hp + sl, aos=.07); K.add(f'hand.{kind}.{nm}', MM) if nm == 'pink' else K.recolor(f'hand.{kind}.{nm}', f'hand.{kind}.pink', MM)
# صلصة فوگ السبگتي: بركة مدورة تنزل من الجوانب وبيها قطع طماطة
sa = [ell((0, 0, 0), (.5, .13, .5), k=.05)]
for i in range(9): a = i * .698 + .1 * np.sin(i * 5); L = .13 + .09 * abs(np.sin(i * 2.3)); x, z = np.cos(a), np.sin(a); sa.append(cone((x * .42, .02, z * .42), (x * (.5 + L * .45), -.03 - L, z * (.5 + L * .45)), .1, .062, k=.09))
ch = [ell((np.cos(i * 2.4) * .105 * np.sqrt(i), .105 - .012 * i * .6, np.sin(i * 2.4) * .105 * np.sqrt(i)), (.07, .042, .055), R=rot(12 * np.sin(i), i * 40, 9), k=.01) for i in range(13)]
K.add('sauce', build([Part(sa, '#C32A17', '#F0573C', tris=2600, h=.021), Part(ch, '#D93A20', '#FF8562', tris=1500, h=.013)], aos=.05))
# ---------- قوري وفرن ----------
K.add('teapot', build([Part([ell((0, 0, 0), (.78, .62, .78)), cyl((0, -.5, 0), .5, .08, r=.05, k=.08), tube([(-.62, -.1, 0), (-.95, .02, 0), (-1.08, .34, 0), (-1.26, .5, 0)], (.2, .15, .1, .085), k=.12, n=14), tube([(.62, .3, 0), (1.05, .36, 0), (1.12, -.05, 0), (.68, -.26, 0)], (.075, .08, .08, .07), k=.05, n=16), ell((0, .7, 0), (.42, .3, .42), k=.03, op='sub')], '#E9678B', '#FFB1C6', tris=4200, h=.034), Part([ell((s * .13, .06, .74), (.17, .17, .06), k=.04) for s in PM] + [cone((0, 0, .75), (0, -.2, .75), .17, .03, k=.05, sc=(1, 1, .4))], '#FFFFFF', '#FFFFFF', tris=600, h=.024, hide=False)], aos=.12))
K.add('teapotlid', build([Part([ell((0, 0, 0), (.45, .14, .45)), ell((0, .2, 0), (.09, .09, .09), k=.06)], '#F27C9D', '#FFD0DC', tris=900, h=.026, cut=lambda P: -.02 - P[:, 1])], aos=.08))
K.add('oven', build([Part([box((0, 0, -.6), (1.32, 1.15, .75), r=.22), box((0, -.12, .1), (.98, .72, .75), r=.16, k=.03, op='sub')], '#E9678B', '#FFB1C6', tris=3600, h=.05), Part([box((0, .86, .16), (.6, .04, .04), r=.04, k=.01), *[cyl((x, .86, .16), .085, .05, r=.03, R=rot(90)) for x in (-1.0, -.78, .78, 1.0)]], '#FFF3EE', '#FFFFFF', tris=900, h=.026, hide=False), Part([box((0, -.12, -.62), (.95, .7, .03), r=.02)], '#7A2F3E', '#A8485A', tris=300, h=.05, hide=False)], aos=.2))
# ---------- الكيك ----------
CR = .95
def sponge(P, N): y = P[:, 1]; r = np.hypot(P[:, 0], P[:, 2]); c = mixc(np.tile(rgb('#EE8FA0'), (len(P), 1)), rgb('#FFC3C6'), .5 + .5 * np.sin(P[:, 0] * 61 + y * 40) * np.sin(P[:, 2] * 57)); c[np.abs(y) < .05] = rgb('#FFF6F2'); return c
K.add('cake', build([Part([cyl((0, 0, 0), CR, .36, r=.07, k=.01), tor((0, 0, 0), CR + .0, .045, k=.03)], sponge, tris=5000, h=.034)], aos=.08))
dr = [cyl((0, .39, 0), CR + .035, .085, r=.075, k=.02)]
for i in range(18): a = i / 18 * 6.2832 + .08 * np.sin(i * 3); L = .22 + .17 * abs(np.sin(i * 1.9)); x, z = np.cos(a) * (CR + .035), np.sin(a) * (CR + .035); dr.append(cone((x, .36, z), (x * 1.015, .36 - L, z * 1.015), .078, .07, k=.06))
K.add('cream', build([Part(dr, '#FFE3E9', '#FFFFFF', tris=6500, h=.03)], aos=.09, tint=(.96, .66, .74)))
K.save(os.path.join(os.path.dirname(__file__), '../../assets/food'))
