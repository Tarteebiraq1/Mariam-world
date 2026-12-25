"""مريم، بوبو، ملاك، دودي. شغّله: python3 tools/sculpt/people.py"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from sdf import *
K = Pack(); PM = (-1, 1)
SKIN, SKT = '#F9CDB6', '#FFE3D3'

# ---------- مريم ----------
B = dict(hip=0, chest=1, aL=2, fL=3, aR=4, fR=5, tL=6, sL=7, tR=8, sR=9) # عظام الجسم
def side(s): return ('L' if s < 0 else 'R')
def body(hood, hoodT, rib, cord):
    parts = []
    torso = [cone((0, .47, 0), (0, .72, -.005), .19, .158, k=.05, b=0, sc=(1.06, 1, .86)), ell((0, .6, .03), (.188, .13, .155), k=.08, b=0), ell((0, .74, -.01), (.2, .1, .145), k=.06, b=1)]
    for s in PM:
        a, f = B['a' + side(s)], B['f' + side(s)]
        torso += [cone((s * .165, .765, -.005), (s * .285, .615, .005), .083, .08, k=.045, b=a), cone((s * .285, .615, .005), (s * .372, .492, .045), .08, .077, k=.03, b=f), ell((s * .325, .545, .02), (.088, .06, .085), k=.03, b=f)]
    parts.append(Part(torso, hood, hoodT, tris=5200, h=.0095, cut=lambda P: np.where(np.abs(P[:, 0]) < .27, .40 - P[:, 1], -1)))
    parts.append(Part([tor((0, .425, 0), .163, .034, sc=(1.1, 1.15, .92), k=.01), tor((0, .398, 0), .16, .029, sc=(1.1, 1, .92), k=.02)], rib, rib, tris=900))
    parts.append(Part([box((0, .535, .155), (.118, .062, .04), r=.03, k=.01)], hoodT, hoodT, tris=500, h=.009, solid=False))
    parts.append(Part([tor((0, .845, -.02), .132, .056, sc=(1.12, 1.05, 1), R=rot(14), b=1, k=.03), ell((0, .815, -.155), (.165, .115, .085), b=1, k=.07), ell((0, .74, -.19), (.09, .08, .05), b=1, k=.06)], hoodT, hoodT, tris=2200, h=.01))
    parts.append(Part([ell((0, .845, -.045), (.118, .05, .1), b=1)], '#B8506E' if hood != '#2C2833' else '#17141C', tris=300))
    for s in PM:
        a, f = B['a' + side(s)], B['f' + side(s)]
        parts.append(Part([cone((s * .055, .81, .118), (s * .062, .665, .198), .0105, .0105, b=1), ell((s * .063, .652, .2), (.015, .02, .015), b=1, k=.004)], cord, tris=260, h=.006))
        parts.append(Part([cone((s * .372, .490, .046), (s * .393, .459, .057), .062, .056, b=f)], rib, tris=420, h=.008))
        # الإيد: كف وأصابع ومناكير أحمر
        c = V(s * .412, .425, .07); fg = [ell(c, (.042, .046, .032), b=f, R=rot(0, 0, s * 24), k=.015)]; nl = []
        for i in range(4):
            q = c + V(s * (.002 + .0 * i), -.03, (i - 1.5) * .0185 + .004); e = q + V(s * .012, -.036 + abs(i - 1.3) * .004, .008); fg.append(cone(q, e, .0128, .0112, b=f, k=.008)); nl.append(ell(e + V(s * .006, -.007, .003), (.0085, .0125, .0088), b=f))
        fg.append(cone(c + V(-s * .012, .0, .03), c + V(-s * .012, -.03, .056), .0135, .0115, b=f, k=.012)); nl.append(ell(c + V(-s * .012, -.037, .061), (.0085, .011, .0085), b=f))
        parts.append(Part(fg, SKIN, SKT, tris=900, h=.0055)); parts.append(Part(nl, '#D3122F', '#F2415A', tris=420, h=.004))
        if s > 0: parts.append(Part([tor((s * .4, .447, .062), .05, .011, b=f, R=rot(18, 0, 28))], '#FF7FA3', tris=300, h=.006))
        # البنطرون والحذاء
        t, sh = B['t' + side(s)], B['s' + side(s)]
        parts.append(Part([ell((s * .062, .385, 0), (.135, .1, .15), b=0, k=.05), cone((s * .092, .38, 0), (s * .1, .225, .004), .108, .094, b=t, k=.04), cone((s * .1, .225, .004), (s * .102, .125, 0), .094, .088, b=sh, k=.03)], '#5B6C9E', '#7B8CBB', tris=1300, h=.0105))
        parts.append(Part([tor((s * .102, .112, 0), .068, .023, b=sh, sc=(1, 1, 1))], '#8FA0CC', tris=360))
        parts.append(Part([ell((s * .104, .062, .045), (.078, .054, .118), b=sh, k=.03), ell((s * .102, .085, -.02), (.068, .06, .075), b=sh, k=.03)], '#F1EBF2', '#FFFFFF', tris=800, h=.009, cut=lambda P: .028 - P[:, 1]))
        parts.append(Part([ell((s * .104, .03, .04), (.087, .03, .131), b=sh)], '#F47C9C', '#FF9DB6', tris=460, h=.009, cut=lambda P: np.maximum(.003 - P[:, 1], P[:, 1] - .04)))
        parts.append(Part([cone((s * .104 - .03, .108 - i * .013, .088 + i * .022), (s * .104 + .03, .108 - i * .013, .088 + i * .022), .0075, .0075, b=sh) for i in range(3)], '#F9A9BD', tris=260, h=.006))
    return parts
FACE = lambda: [ell((0, 1.25, -.015), (.318, .322, .31), k=.02), ell((0, 1.115, .03), (.262, .2, .25), k=.12), ell((0, .985, .105), (.092, .07, .1), k=.13), *[ell((s * .142, 1.075, .15), (.098, .09, .095), k=.09) for s in PM]]
skull = Part(FACE() + [ell((0, 1.092, .299), (.016, .013, .02), k=.022)], SKIN, SKT, tris=3600, h=.0125)
neck = Part([cone((0, .82, -.015), (0, .97, .0), .06, .066)], '#EDB49C', SKIN, tris=300)
def headparts(): return [skull, Part([ell((s * .318, 1.13, -.005), (.03, .055, .045)) for s in PM], SKIN, tris=300), Part([ell((s * .322, 1.062, .012), (.014, .016, .014)) for s in PM], '#F2BE4A', '#FFE7A0', tris=160, h=.006)]

# الشعر: أسود طويل، فرق من النص، خصل متموجة، ولمعة حلقية
def haircol(P, N):
    a, b, g = rgb('#140E15'), rgb('#30222B'), rgb('#80626E'); y = P[:, 1]; t = np.clip((y - .55) / 1.05, 0, 1)[:, None]; C = a + (b - a) * t * .85
    ang = np.arctan2(P[:, 0], P[:, 2]); band = np.exp(-((y - 1.455 - .018 * np.sin(ang * 13)) / .017) ** 2) * (y > 1.35) + .4 * np.exp(-((y - .93 - .02 * np.sin(ang * 11)) / .03) ** 2)
    return C + (g - C) * (band * np.clip(N[:, 1] * .5 + .65, 0, 1) * .55)[:, None]
face_open = [ell((0, 1.14, .42), (.268, .36, .33), k=.03, op='sub'), ell((0, 1.40, .34), (.13, .20, .16), k=.05, op='sub')]
cap = [ell((0, 1.262, -.022), (.345, .345, .335), k=.02), *face_open]
def bangs():
    """خصل الوجه: تطلع من الفرق، تنحني على الجبهة، وتنزل لجوه الخد"""
    out = []
    for s in PM:
        rows = [(.02, .215, .062, 1.515, .150, 1.415, .226, 1.29, .268, 1.17, .262, 1.09, .285, .021), (.03, .20, .085, 1.505, .188, 1.40, .262, 1.27, .292, 1.13, .296, 1.0, .262, .030), (.03, .165, .11, 1.535, .222, 1.44, .3, 1.30, .324, 1.14, .318, .98, .225, .036), (.028, .12, .135, 1.562, .252, 1.475, .326, 1.33, .346, 1.16, .336, .97, .175, .040), (.026, .07, .15, 1.582, .272, 1.505, .342, 1.36, .358, 1.18, .35, .98, .12, .042), (.022, .01, .15, 1.598, .28, 1.525, .35, 1.38, .364, 1.2, .358, 1.02, .06, .044)]
        for x0, z0, x1, y1, x2, y2, x3, y3, x4, y4, x5, y5, z, r in rows:
            out.append(tube([(s * x0, 1.594 - z0 * .12, z0), (s * x1, y1, z + .055), (s * x2, y2, z + .045), (s * x3, y3, z), (s * x4, y4, z - .055), (s * x5, y5, z - .075)], (r * .7, r, r * 1.05, r, r * .85, .012), k=.0105, n=20))
    return out
def backhair():
    out = [cone((0, 1.24, -.1), (0, .80, -.165), .265, .165, k=.05, sc=(1.1, 1, .8))]
    for i in range(17):
        u = i / 16 * 2 - 1; a = u * 1.78; sx, cz = np.sin(a), -np.cos(a); w = .03 * np.sin(i * 2.4 + 1); L = .53 + .06 * abs(u) + .03 * np.sin(i * 1.7); tw = .035 * (1 if i % 2 else -1)
        out.append(tube([(sx * .06, 1.6, cz * .08 - .02), (sx * .24, 1.52, cz * .23 - .02), (sx * .34, 1.32, cz * .325 - .02), (sx * .352 + w * .5, 1.1, cz * .325 - .03), (sx * .33 - w, .92, cz * .275 - .07), (sx * .31 + w * 1.3, .77, cz * .235 - .11), (sx * .33 - w, .64, cz * .245 - .13), (sx * .30 + tw, L, cz * .23 - .10)], (.03, .055, .064, .066, .066, .062, .05, .010), k=.0125, n=26))
    return out
def lock(s):
    """خصل طويلة متموجة تنزل على الهودي من گدام"""
    return [tube([(s * .322, 1.24, .09), (s * .338, 1.08, .135), (s * .312, .95, .175), (s * .262, .83, .21), (s * .25, .71, .232), (s * .29, .595, .222), (s * .262, .50, .205)], (.03, .046, .048, .05, .046, .036, .007), k=.011, n=24),
            tube([(s * .345, 1.24, .04), (s * .362, 1.05, .085), (s * .345, .91, .135), (s * .298, .79, .17), (s * .292, .67, .185), (s * .33, .565, .165)], (.03, .048, .05, .048, .038, .007), k=.011, n=22),
            tube([(s * .30, 1.17, .15), (s * .312, 1.05, .178), (s * .282, .94, .212), (s * .228, .85, .238), (s * .212, .765, .252), (s * .236, .69, .25)], (.018, .028, .031, .029, .022, .006), k=.0095, n=20),
            tube([(s * .355, 1.2, .0), (s * .378, 1.02, .04), (s * .368, .87, .08), (s * .335, .745, .105), (s * .345, .63, .09)], (.03, .045, .046, .038, .008), k=.011, n=20)]
def clip():
    """مشبك فراشة ينحط على سطح الشعر بالضبط"""
    H = Part(cap + bangs(), '#000'); o, d = V(0, 1.25, -.02), V(.72, .42, .55); d /= np.linalg.norm(d); t = np.linspace(.6, .2, 400); q = H.d(o + d * t[:, None], pad=.5); c = o + d * (t[np.argmax(q < 0)] + .014)
    z = d; x = np.cross(V(0, 1, 0), z); x /= np.linalg.norm(x); y = np.cross(z, x); R = np.stack([x, y, z], 1); at = lambda a, b, e=0: c + x * a + y * b + z * e
    def wing(s, a, b, w, h, r): r = np.radians(r) * s; Q = np.stack([x * np.cos(r) + y * np.sin(r), y * np.cos(r) - x * np.sin(r), z], 1); return ell(at(s * a, b, .004), (w, h, .012), R=Q, k=.004)
    return [Part([wing(s, .036, .02, .038, .028, 32) for s in PM] + [wing(s, .03, -.022, .028, .021, -34) for s in PM], '#FF84A9', '#FFD0DD', tris=700, h=.0055, hide=False), Part([cone(at(0, .026, .012), at(0, -.03, .012), .0085, .006)], '#F2BE4A', '#FFE7A0', tris=160, h=.004, hide=False)]

if __name__ == '__main__':
    scene = body('#F27C9D', '#FFB1C6', '#E9678B', '#FFFFFF') + headparts() + [neck, Part(cap + bangs(), '#000'), Part(backhair(), '#000'), Part(lock(-1), '#000'), Part(lock(1), '#000')]
    K.add('m.pink', build(body('#F27C9D', '#FFB1C6', '#E9678B', '#FFFFFF') + [Part([cone((0, .8, -.015), (0, .95, 0), .06, .064, b=1)], '#EDB49C', SKIN, tris=260)], bones=10, scene=scene))
    NECK = lambda: [Part([cone((0, .8, -.015), (0, .95, 0), .06, .064, b=1)], '#EDB49C', SKIN, tris=260)]
    for nm, cs in dict(black=('#2C2833', '#4A4454', '#211E27', '#FF8FB0'), white=('#E9DDE2', '#FFFFFF', '#F3B9C8', '#F27C9D'), lilac=('#A988DC', '#D9C4F7', '#8F6CC9', '#FFFFFF'), mint=('#6CC7A4', '#BDEFD6', '#4FAE8A', '#FFFFFF'), red=('#C9203F', '#F2566F', '#A3142F', '#FFFFFF'), sky=('#6FA8E8', '#BFDDFB', '#5088CC', '#FFFFFF')).items():
        K.recolor('m.' + nm, 'm.pink', build(body(*cs) + NECK(), bones=10, scene=scene))
    K.add('m.head', build(headparts(), scene=scene))
    hs = [Part(cap + bangs(), haircol, tris=8200, h=.0088)]; K.add('m.hair', build(hs + clip(), scene=scene))
    K.add('m.back', build([Part(backhair(), haircol, tris=8000, h=.0095)], scene=scene))
    for s, n in ((-1, 'm.lockL'), (1, 'm.lockR')): K.add(n, build([Part(lock(s), haircol, tris=2800, h=.0078)], scene=scene))
    # ---------- لبس الراس ----------
    H = Part(cap + bangs(), '#000')
    def onhair(x, y, z, up=.0): # نقطة على سطح الشعر باتجاه معين
        o, d = V(0, 1.25, -.02), V(x, y, z); d = d / np.linalg.norm(d); t = np.linspace(.62, .2, 420); q = H.d(o + d * t[:, None], pad=.5); return o + d * (t[np.argmax(q < 0)] + up), d
    def basis(d): x = np.cross(V(0, 1, 0), d); x /= np.linalg.norm(x); return np.stack([x, np.cross(d, x), d], 1)
    cr = [tor((0, 1.60, -.02), .175, .026, sc=(1, 1.3, 1), k=.01)] + [cone((np.cos(a) * .175, 1.61, np.sin(a) * .175 - .02), (np.cos(a) * .205, 1.75 + .035 * (i % 2 == 0), np.sin(a) * .205 - .02), .034, .010, k=.02) for i, a in enumerate(np.arange(10) * .6283)]
    K.add('h.crown', build([Part(cr, '#E0A020', '#FFE690', tris=1900, h=.0085, hide=False), Part([ell((np.cos(a) * .207, 1.765 + .035 * (i % 2 == 0), np.sin(a) * .207 - .02), (.017,) * 3) for i, a in enumerate(np.arange(10) * .6283)], '#FFF3F6', '#FFFFFF', tris=700, h=.006, hide=False), Part([ell((np.cos(a) * .2, 1.605, np.sin(a) * .2 - .02), (.02, .024, .02)) for a in np.arange(5) * 1.2566 + .3], '#D81F45', '#FF7A98', tris=500, h=.006, hide=False)], aos=.03))
    bw = [q for s in PM for q in [ell((s * .115, 1.625, -.03), (.115, .078, .045), R=rot(0, s * 12, s * 14), k=.02), ell((s * .07, 1.545, -.055), (.032, .075, .02), R=rot(0, 0, s * 26), k=.01)]] + [ell((0, 1.612, -.015), (.038, .042, .042), k=.012)]
    K.add('h.bow', build([Part(bw, '#DE2F5B', '#FF8AA7', tris=1500, h=.009)], aos=.04))
    ce, ci = [], []
    for s in PM: c, d = onhair(s * .62, .95, .10, -.03); ce.append(cone(c, c + V(s * .055, .175, 0), .095, .018, k=.02, sc=(1, 1, .62))); ci.append(cone(c + V(s * .006, .03, .034), c + V(s * .046, .135, .024), .052, .012, k=.01, sc=(1, 1, .5)))
    K.add('h.cat', build([Part(ce, '#1B141C', '#4A3A47', tris=900, h=.0095, hide=False), Part(ci, '#F27C9D', '#FFB9CB', tris=400, h=.007, hide=False)], aos=.04))
    fl, fc, lf = [], [], []
    for i, a in enumerate(np.linspace(-1.75, 1.75, 9)): c, d = onhair(np.sin(a), .62 - .10 * abs(a), np.cos(a), .012); R = basis(d); fl.append((i, [ell(c + R[:, 0] * np.cos(t) * .034 + R[:, 1] * np.sin(t) * .034, (.026, .026, .012), R=R, k=.006) for t in np.arange(5) * 1.2566])); fc.append(ell(c + d * .010, (.016, .016, .012), R=R)); lf.append(ell(c + R[:, 0] * .06 - d * .006, (.034, .017, .009), R=R))
    K.add('h.flowers', build([Part([q for i, f in fl if i % 3 == k for q in f], *cc, tris=900, h=.0062, hide=False) for k, cc in enumerate((('#F27C9D', '#FFC1D1'), ('#FFFFFF', '#FFFFFF'), ('#B794EA', '#E0CDFB')))] + [Part(fc, '#F5B62E', '#FFE27A', tris=500, h=.0055, hide=False), Part(lf, '#4FA96B', '#9BDE9A', tris=700, h=.006, hide=False)], aos=.02))
    # قناع الوجه: شبكة ملتصقة بالجلد ننرسم عليها العيون والابتسامة
    n = 30; u = np.linspace(-.25, .25, n); w = np.linspace(.93, 1.39, n); X, Y = np.meshgrid(u, w); P = np.stack([X.ravel(), Y.ravel(), np.full(n * n, .46)], 1)
    for _ in range(60): P[:, 2] -= np.clip(skull.d(P, pad=.5), -.02, .08)
    N = skull.grad(P); P = P + N * .0035; I = np.arange(n * n).reshape(n, n); q = lambda a: a.ravel(); F = np.concatenate([np.stack([q(I[:-1, :-1]), q(I[:-1, 1:]), q(I[1:, 1:])], 1), np.stack([q(I[:-1, :-1]), q(I[1:, 1:]), q(I[1:, :-1])], 1)])
    K.add('m.face', dict(p=P, n=N, c=np.ones_like(P), f=F), uv=np.stack([(X.ravel() + .25) / .5, (Y.ravel() - .93) / .46], 1))

    # ---------- بوبو ----------
    PK, PT, RD = '#F47C9E', '#FFB9CB', '#E23E66'
    bb = Part([ell((0, -.02, -.005), (.2, .215, .195), k=.02), ell((0, .25, .01), (.25, .225, .23), k=.10)], PK, PT, tris=3000, h=.012)
    belly = Part([ell((0, -.045, .055), (.165, .17, .162), k=.02)], '#FFF1EE', '#FFFFFF', tris=900)
    eyes = [Part([ell((s * .1, .272, .18), (.078, .088, .055), R=rot(0, s * 24)) for s in PM], '#FFFFFF', tris=700, h=.009), Part([ell((s * .098, .272, .213), (.056, .067, .038), R=rot(0, s * 22)) for s in PM], '#26151C', '#4A2B33', tris=600, h=.007), Part([ell((s * .098 + .016, .302, .246), (.019, .022, .01)) for s in PM] + [ell((s * .098 - .018, .247, .248), (.009, .010, .006)) for s in PM], '#FFFFFF', tris=360, h=.0045)]
    beak = [Part([ell((0, .205, .228), (.048, .048, .055), k=.02), tube([(0, .218, .255), (0, .195, .288), (0, .16, .282)], (.036, .03, .008), k=.03, n=8)], '#F7A53C', '#FFD27A', tris=700, h=.007), Part([ell((0, .152, .235), (.03, .021, .034))], '#E8862F', tris=200, h=.007)]
    cheeks = Part([ell((s * .182, .178, .152), (.042, .031, .02), R=rot(0, s * 46)) for s in PM], '#FF9A8A', tris=300, h=.007)
    crest = Part([tube([(x * .2, .43, .02), (x * .5, .54, .01 - abs(x) * .3), (x * 1.25, .63 - abs(x) * .9, -.05)], (.03, .043, .01), k=.012, n=9) for x in (-.09, 0, .09)], RD, '#FF9DB4', tris=900, h=.0075)
    tail = Part([tube([(x * .3, -.16, -.17), (x * .8, -.29, -.27), (x * 1.2, -.41, -.33 + abs(x) * .3)], (.04, .052, .016), k=.012, n=9, sc=(1, 1, .7)) for x in (-.085, 0, .085)], RD, '#FF8FAA', tris=900)
    feet = Part([q for s in PM for q in [cone((s * .075, -.22, .03), (s * .075, -.27, .05), .017, .015), *[cone((s * .075, -.272, .05), (s * .075 + a, -.283, .1), .014, .011, k=.01) for a in (-.032, 0, .032)]]], '#F2923A', '#FFB45C', tris=700, h=.0065)
    K.add('b.body', build([bb, belly, *eyes, *beak, cheeks, crest, tail, feet]))
    for s, n in ((-1, 'b.wingL'), (1, 'b.wingR')):
        K.add(n, build([Part([ell((s * .07, -.03, -.01), (.1, .05, .1), k=.03), tube([(s * .08, -.03, .03), (s * .2, -.035, .0), (s * .29, -.03, -.05)], (.06, .055, .02), k=.03, n=10, sc=(1, .6, 1))], RD, '#FF7D9B', tris=700, h=.01), Part([tube([(s * .07, -.035, -.05 - i * .035), (s * (.19 - i * .02), -.045, -.09 - i * .035), (s * (.27 - i * .045), -.045, -.13 - i * .035)], (.03, .036, .012), k=.01, n=8, sc=(1, .55, 1)) for i in range(3)], '#FFFFFF', tris=700, h=.0085)]))

    # ---------- ملاك ----------
    K.add('k.body', build([Part([ell((0, .155, 0), (.165, .155, .16)), ell((0, .33, .015), (.135, .125, .13), k=.07)], '#FFCB4D', '#FFF0A8', tris=1500), Part([ell((s * .052, .345, .128), (.019, .024, .014)) for s in PM], '#2A181E', tris=240, h=.006), Part([ell((s * .052 + .006, .354, .14), (.006, .007, .004)) for s in PM], '#FFFFFF', tris=120, h=.004), Part([cone((0, .318, .135), (0, .312, .175), .026, .006)], '#F08A3C', '#FFB45C', tris=200, h=.006),
        Part([ell((s * .09, .305, .11), (.024, .017, .012)) for s in PM], '#FF9F86', tris=200, h=.006), Part([ell((s * .158, .165, 0), (.035, .08, .085)) for s in PM], '#F9BC3C', '#FFDD78', tris=500, h=.009), Part([ell((s * .04, .462, .02), (.04, .027, .02), R=rot(0, 0, s * 18), k=.004) for s in PM] + [ell((0, .46, .025), (.014,) * 3, k=.004)], '#F0658A', '#FFA3BA', tris=460, h=.0065), Part([ell((s * .06, .01, .035), (.038, .013, .055)) for s in PM], '#F08A3C', tris=240, h=.007)]))

    # ---------- مشمشة (قطة الجيران) ----------
    ch = [ell((0, .42, 0), (.27, .235, .235)), ell((0, .36, .06), (.24, .16, .2), k=.08)] + [cone((s * .15, .58, 0), (s * .215, .73, -.01), .085, .02, k=.05, sc=(1, 1, .6)) for s in PM]
    fur = lambda P, N: (lambda st: rgb('#F5B477') + (rgb('#E08A45') - rgb('#F5B477')) * st[:, None])(((np.abs(np.sin(P[:, 0] * 22)) > .8) & (P[:, 1] > .52) & (np.abs(P[:, 0]) < .2)).astype(float) * .9)
    K.add('c.body', build([Part(ch, fur, tris=3000, h=.0125), Part([ell((0, .1, 0), (.17, .17, .15)), *[cone((s * .12, .14, .02), (s * .2, .03, .08), .055, .045, k=.03) for s in PM], tube([(.1, .02, -.12), (.3, .06, -.2), (.33, .26, -.18)], (.045, .045, .04), k=.02, n=10)], '#E99F5D', '#F9C08A', tris=1500), Part([ell((0, .345, .238), (.088, .058, .05), k=.02)], '#FFF4E8', '#FFFFFF', tris=300, h=.009), Part([ell((0, .378, .288), (.022, .015, .012))], '#E8607E', tris=100, h=.005),
        Part([ell((s * .105, .43, .205), (.044, .058, .032), R=rot(0, s * 24)) for s in PM], '#24452F', '#4F9C70', tris=500, h=.007), Part([ell((s * .105 + .012, .452, .232), (.014, .016, .008)) for s in PM], '#FFFFFF', tris=160, h=.004), Part([ell((s * .19, .36, .15), (.035, .024, .016), R=rot(0, s * 45)) for s in PM], '#FF9A8A', tris=200, h=.006), Part([tor((0, .22, .0), .13, .024)], '#7FA6F0', '#A9C4F9', tris=400), Part([ell((0, .195, .14), (.028, .028, .028))], '#F2BE4A', '#FFE7A0', tris=160, h=.007)]))
    # ---------- دودي ----------
    suit = [cone((0, .42, 0), (0, .72, 0), .205, .18, k=.05, sc=(1.05, 1, .88))]
    for s in PM: suit += [cone((s * .17, .76, 0), (s * .3, .57, .03), .085, .08, k=.045), cone((s * .3, .57, .03), (s * .36, .45, .08), .08, .072, k=.03), cone((s * .1, .36, 0), (s * .105, .14, .01), .11, .098, k=.05)]
    dh = [ell((0, 1.235, -.01), (.3, .295, .285)), ell((0, 1.115, .03), (.255, .19, .23), k=.12), ell((0, 1.02, .08), (.12, .08, .12), k=.1)]
    K.add('d.body', build([Part(suit, '#DDE5F8', '#FFFFFF', tris=3600, h=.011), Part([tor((0, .865, 0), .17, .05), *[tor((s * .335, .5, .055), .068, .026, R=rot(25, 0, s * 30)) for s in PM]], '#7F9BE0', '#A9BFF2', tris=1500), Part([ell((s * .378, .41, .1), (.06, .065, .055)) for s in PM] + [ell((s * .108, .065, .035), (.1, .07, .14)) for s in PM], '#7F9BE0', '#9CB3EE', tris=1300, h=.011), Part([box((0, .62, -.2), (.14, .17, .06), r=.045)], '#7F9BE0', '#A9BFF2', tris=600), Part([ell((s * .026, .665, .175), (.034, .034, .02), k=.01) for s in PM] + [cone((0, .655, .18), (0, .612, .188), .034, .006, k=.012, sc=(1, 1, .6))], '#E8476F', '#FF7F9C', tris=400, h=.007),
        Part(dh, SKIN, SKT, tris=2200), Part([ell((0, 1.29, -.035), (.325, .285, .305)), ell((0, 1.09, .39), (.24, .235, .28), k=.03, op='sub'), *[tube([(s * .02 - .04, 1.545, .1), (s * .13 - .03, 1.47, .25), (s * .25, 1.35, .2)], (.05, .06, .022), k=.016, n=10) for s in PM], tube([(-.06, 1.55, .1), (.03, 1.47, .285), (.12, 1.4, .29)], (.05, .055, .015), k=.016, n=10)], '#1D151B', '#4B3742', tris=2400, h=.0115)]))
    K.save(os.path.join(os.path.dirname(__file__), '../../assets/people'))
