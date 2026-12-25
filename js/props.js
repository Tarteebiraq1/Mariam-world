// كل مجسمات الكوكب. كل مجسم = قطع ملونة مدموجة بشكل واحد حتى تبقى اللعبة خفيفة على الموبايل.
import * as T from '../vendor/three.js';

const sph = (r = 1, w = 16, h = 11) => new T.SphereGeometry(r, w, h);
const cyl = (a, b, h, s = 12) => new T.CylinderGeometry(a, b, h, s);
const cone = (r, h, s = 10) => new T.ConeGeometry(r, h, s);
const cap = (r, l, s = 10) => new T.CapsuleGeometry(r, l, 4, s);
const box = (x, y, z) => new T.BoxGeometry(x, y, z);
const tor = (r, t, a = Math.PI * 2, s = 20) => new T.TorusGeometry(r, t, 8, s, a);

const c1 = new T.Color(), c2 = new T.Color(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();

// قطعة: شكل + لون سفلي + لون علوي + مكان/دوران/حجم
function part(geo, col, { p = [0, 0, 0], r = [0, 0, 0], s = 1, top = col } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  if (!Array.isArray(s)) s = [s, s, s];
  m4.compose(new T.Vector3(...p), q.setFromEuler(e.set(...r)), new T.Vector3(...s));
  g.applyMatrix4(m4);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox, pos = g.attributes.position, col3 = new Float32Array(pos.count * 3);
  c1.set(col); c2.set(top);
  const h = max.y - min.y || 1;
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - min.y) / h;
    col3[i * 3] = c1.r + (c2.r - c1.r) * t;
    col3[i * 3 + 1] = c1.g + (c2.g - c1.g) * t;
    col3[i * 3 + 2] = c1.b + (c2.b - c1.b) * t;
  }
  g.setAttribute('color', new T.BufferAttribute(col3, 3));
  return g;
}
const join = (...parts) => T.mergeGeometries(parts.flat());

// ---------- النباتات والديكور ----------
export const cherryTree = () => join(
  part(cyl(.1, .2, 1.2, 8), '#8A5A62', { p: [0, .6, 0], top: '#A87379' }),
  part(cyl(.05, .09, .7, 6), '#A06B72', { p: [.28, 1.1, 0], r: [0, 0, -.8] }),
  part(sph(.78), '#F08FAE', { p: [0, 1.95, 0], top: '#FFD3DF' }),
  part(sph(.52), '#EE88A8', { p: [.58, 1.6, .15], top: '#FFC9D8' }),
  part(sph(.5), '#EE88A8', { p: [-.55, 1.65, -.1], top: '#FFC9D8' }),
  part(sph(.42), '#F29BB7', { p: [.1, 1.6, .58], top: '#FFDCE6' }),
  part(sph(.4), '#F29BB7', { p: [-.1, 1.6, -.55], top: '#FFDCE6' }),
);
export const cypress = () => join(
  part(cyl(.08, .1, .4, 6), '#7A5560', { p: [0, .2, 0] }),
  ...[[.42, .62], [.46, 1.0], [.4, 1.42], [.31, 1.82], [.2, 2.18], [.1, 2.44]].map(([r, y], i) =>
    part(sph(r, 16, 12), '#4FA08F', { p: [Math.sin(i * 2.4) * .05, y, Math.cos(i * 2.4) * .05], top: '#8FD0B4' })),
);
export const roundTree = () => join(
  part(cyl(.09, .16, 1, 7), '#8A5A62', { p: [0, .5, 0], top: '#A87379' }),
  part(sph(.72), '#6DB88F', { p: [0, 1.5, 0], top: '#BDE8B4' }),
  part(sph(.44), '#66B08A', { p: [.48, 1.25, .2], top: '#B0E0AD' }),
  part(sph(.42), '#66B08A', { p: [-.45, 1.3, .05], top: '#B0E0AD' }),
);
export const bush = () => join(
  part(sph(.34, 10, 8), '#7CC49A', { p: [0, .2, 0], top: '#C8ECBC' }),
  part(sph(.25, 10, 8), '#73BB92', { p: [.28, .14, .05], top: '#BBE5B3' }),
  part(sph(.23, 10, 8), '#73BB92', { p: [-.26, .14, -.04], top: '#BBE5B3' }),
);
export const flower = (petal, core = '#FFD76B') => join(
  part(cyl(.012, .016, .3, 4), '#6DB88F', { p: [0, .15, 0] }),
  ...[0, 1, 2, 3, 4].map(i => part(sph(.065, 6, 5), petal, { p: [Math.cos(i * 1.257) * .075, .31, Math.sin(i * 1.257) * .075], s: [1, .45, 1] })),
  part(sph(.045, 6, 5), core, { p: [0, .33, 0] }),
);
export const tulip = col => join(
  part(cyl(.014, .018, .34, 4), '#6DB88F', { p: [0, .17, 0] }),
  part(sph(.09, 8, 6), col, { p: [0, .4, 0], s: [1, 1.25, 1], top: '#FFE3EA' }),
  part(sph(.07, 6, 4), '#7CC49A', { p: [.08, .1, 0], s: [1.4, .3, .5], r: [0, 0, .6] }),
);
export const grass = () => join(
  ...[[-.07, .3, .35], [0, 0, 0], [.07, -.2, -.35], [.02, .5, .15]].map(([x, z, t]) =>
    part(cone(.03, .24, 4), '#86CB9B', { p: [x, .11, z * .12], r: [0, 0, t], top: '#D4F1C2' })),
);
export const rock = () => join(
  part(sph(.3, 8, 6), '#C3AEB8', { p: [0, .1, 0], s: [1.2, .75, 1], top: '#EFE1E6' }),
  part(sph(.18, 7, 5), '#B9A3AE', { p: [.3, .05, .1], s: [1.1, .8, 1], top: '#E6D6DC' }),
);
export const mushroom = () => join(
  part(cyl(.05, .07, .2, 7), '#FFF3E8', { p: [0, .1, 0] }),
  part(new T.SphereGeometry(.17, 12, 6, 0, 6.29, 0, 1.6), '#F0708F', { p: [0, .18, 0], s: [1, .85, 1], top: '#FF9DB3' }),
  ...[[.08, .28, .07], [-.09, .27, .04], [0, .31, -.05]].map(p => part(sph(.03, 5, 4), '#FFF6F0', { p })),
);
export const shell = () => join(
  part(sph(.13, 8, 6), '#FFD9C9', { p: [0, .05, 0], s: [1, .5, .9], top: '#FFF3EC' }),
  ...[-.6, -.2, .2, .6].map(a => part(cap(.018, .12, 4), '#F5A9A0', { p: [Math.sin(a) * .06, .1, .02], r: [1.35, 0, -a] })),
);
export const lotus = () => join(
  part(cyl(.3, .3, .03, 14), '#7CC49A', { p: [0, .02, 0], top: '#A8DDB0' }),
  ...[0, 1, 2, 3, 4, 5].map(i => part(sph(.1, 7, 5), '#FFFFFF', { p: [Math.cos(i * 1.047) * .1, .11, Math.sin(i * 1.047) * .1], s: [.7, 1.1, .7], top: '#FFE1EA' })),
  part(sph(.06, 6, 5), '#FFD76B', { p: [0, .14, 0] }),
);
export const umbrella = () => join(
  part(cyl(.035, .035, 1.7, 6), '#FFF6F0', { p: [0, .85, 0] }),
  ...Array.from({ length: 8 }, (_, i) => part(new T.SphereGeometry(1, 4, 5, i * Math.PI / 4, Math.PI / 4, 0, 1.15), i % 2 ? '#FFFFFF' : '#F583A0', { p: [0, 1.05, 0], s: [1, .72, 1] })),
  part(sph(.06, 6, 5), '#F583A0', { p: [0, 1.79, 0] }),
  part(box(.55, .05, 1.2), '#FFD3DF', { p: [1, .08, .2] }), part(box(.55, .055, .2), '#FFFFFF', { p: [1, .08, 0] }), part(box(.55, .055, .2), '#FFFFFF', { p: [1, .08, .5] }),
);
export const balloon = col => join(
  part(sph(.3, 12, 10), col, { p: [0, 2.1, 0], s: [1, 1.18, 1], top: '#FFF0F4' }),
  part(cone(.05, .08, 6), col, { p: [0, 1.73, 0] }), part(cyl(.008, .008, 1.7, 3), '#FFFFFF', { p: [0, .85, 0] }),
);
export const heartStone = () => join(
  part(sph(.24, 10, 8), '#F0708F', { p: [-.15, .42, 0], s: [1, 1, .7], top: '#FFA9BE' }), part(sph(.24, 10, 8), '#F0708F', { p: [.15, .42, 0], s: [1, 1, .7], top: '#FFA9BE' }),
  part(cone(.36, .46, 14), '#E85C7E', { p: [0, .18, 0], r: [Math.PI, 0, 0], s: [1, 1, .62] }),
);

// ---------- المباني ----------
export const house = () => join( // بيت سقفه فراولة
  part(cyl(1.05, 1.15, 1.25, 26), '#FFE9DC', { p: [0, .62, 0], top: '#FFF9F3' }),
  part(sph(1.42, 26, 16), '#DB3F62', { p: [0, 1.5, 0], s: [1, .98, 1], top: '#FF8FA5' }),
  part(cyl(1.3, 1.12, .28, 26), '#DB3F62', { p: [0, 1.12, 0] }),
  ...Array.from({ length: 30 }, (_, i) => { // بذور
    const t = .62 + (i % 5) * .24, f = i * 2.399;
    return part(sph(.055, 5, 4), '#FFE79A', { p: [Math.sin(t) * Math.sin(f) * 1.42, 1.5 + Math.cos(t) * 1.39, Math.sin(t) * Math.cos(f) * 1.42], s: [.7, 1.3, .7] });
  }),
  ...[0, 1, 2, 3, 4, 5].map(i => part(sph(.36, 8, 6), '#5FAF86', { p: [Math.cos(i * 1.047) * .34, 2.86, Math.sin(i * 1.047) * .34], s: [1.2, .3, .62], r: [0, -i * 1.047, -.35], top: '#A6DDA5' })),
  part(cyl(.05, .08, .35, 6), '#5FAF86', { p: [.03, 3.05, 0], r: [0, 0, -.2] }),
  // باب وشبابيج بالجهتين حتى يبين حلو من أي مكان
  ...[0, Math.PI].flatMap(a => { const s = Math.sin(a), c = Math.cos(a), at = (x, y, z) => [x * c + z * s, y, -x * s + z * c]; return [
    part(cap(.3, .5, 14), '#B4697A', { p: at(0, .42, 1.0), r: [0, a, 0], s: [1, 1, .5], top: '#D08A97' }),
    part(sph(.045, 6, 5), '#FFD76B', { p: at(.17, .45, 1.16) }),
  ]; }),
  ...[.78, -.78, 2.36, -2.36].flatMap(a => [
    part(sph(.25, 14, 10), '#FFFFFF', { p: [Math.sin(a) * 1.04, .72, Math.cos(a) * 1.04], r: [0, a, 0], s: [1, 1, .35] }),
    part(sph(.19, 14, 10), '#A9DDE8', { p: [Math.sin(a) * 1.08, .72, Math.cos(a) * 1.08], r: [0, a, 0], s: [1, 1, .35], top: '#E2F6F8' }),
  ]),
  part(cyl(1.5, 1.6, .08, 26), '#F3D9CB', { p: [0, .03, 0] }),
);
export const kitchenHut = () => join( // مطبخ شكله كب كيك
  part(cyl(1.16, .86, 1.15, 26), '#F6B7C4', { p: [0, .58, 0], top: '#FFD9E1' }),
  ...Array.from({ length: 26 }, (_, i) => part(cyl(.05, .04, 1.12, 5), '#EE9DB0', { p: [Math.sin(i * .2417) * 1.02, .58, Math.cos(i * .2417) * 1.02], r: [Math.cos(i * .2417) * .13, 0, -Math.sin(i * .2417) * .13] })),
  part(tor(.92, .42, Math.PI * 2, 26), '#FFE4EC', { p: [0, 1.4, 0], r: [Math.PI / 2, 0, 0], top: '#FFFFFF' }),
  part(tor(.62, .4, Math.PI * 2, 24), '#FFE4EC', { p: [0, 1.85, 0], r: [Math.PI / 2, 0, 0], top: '#FFFFFF' }),
  part(sph(.56, 16, 12), '#FFE4EC', { p: [0, 2.2, 0], s: [1, .9, 1], top: '#FFFFFF' }),
  part(sph(.24, 14, 10), '#D93658', { p: [0, 2.82, 0], top: '#FF7F98' }),
  part(cyl(.015, .02, .34, 4), '#5FAF86', { p: [.05, 3.1, 0], r: [0, 0, -.35] }),
  ...Array.from({ length: 26 }, (_, i) => { const f = i * 2.399, k = i % 3, r = [1.24, .98, .5][k], y = [1.6, 2.0, 2.45][k];
    return part(cap(.03, .09, 5), ['#F0708F', '#8FD0B4', '#FFD76B', '#A9C8F0'][i % 4], { p: [Math.sin(f) * r, y, Math.cos(f) * r], r: [f, f * 2, f * 3] }); }),
  ...[0, Math.PI].flatMap(a => { const s = Math.sin(a), c = Math.cos(a), at = (x, y, z) => [x * c + z * s, y, -x * s + z * c]; return [
    part(cap(.28, .42, 14), '#FFFFFF', { p: at(0, .4, .92), r: [0, a, 0], s: [1.12, 1.08, .5] }),
    part(cap(.24, .42, 14), '#D9677F', { p: at(0, .39, .97), r: [0, a, 0], s: [1, 1, .5], top: '#EC93A5' }),
    part(sph(.04, 6, 5), '#FFD76B', { p: at(-.13, .42, 1.1) }),
  ]; }),
  part(cyl(1.35, 1.45, .08, 26), '#F3D9CB', { p: [0, .03, 0] }),
);
export const lighthouse = () => join(
  part(cyl(.4, .6, 2.6, 18), '#FFFFFF', { p: [0, 1.3, 0] }),
  ...[.4, 1.2, 2.0].map((y, i) => part(cyl(.545 - i * .063, .58 - i * .063, .4, 18), '#F583A0', { p: [0, y, 0] })),
  part(cyl(.52, .52, .1, 18), '#D9677F', { p: [0, 2.65, 0] }), part(cyl(.28, .28, .4, 12), '#FFE79A', { p: [0, 2.9, 0] }),
  part(cone(.42, .45, 18), '#E8476F', { p: [0, 3.3, 0], top: '#FF8FA5' }),
);
export const table = () => join( // صفرة لنفرين
  part(cyl(.75, .75, .07, 24), '#FFFFFF', { p: [0, .62, 0] }), part(cyl(.78, .86, .26, 24), '#F9A9BD', { p: [0, .5, 0], top: '#FFC9D8' }),
  part(cyl(.1, .14, .5, 8), '#C98F7E', { p: [0, .25, 0] }),
  ...[-1, 1].flatMap(s => [part(cyl(.3, .26, .1, 16), '#F0708F', { p: [s * 1.15, .36, 0] }), part(cyl(.05, .07, .34, 6), '#C98F7E', { p: [s * 1.15, .17, 0] }),
    part(cyl(.2, .16, .03, 16), '#FFF3E8', { p: [s * .4, .67, 0] }), part(sph(.13, 10, 6), '#F2C46D', { p: [s * .4, .69, 0], s: [1, .5, 1], top: '#D9483B' })]),
  part(cyl(.04, .05, .22, 8), '#FFF3E8', { p: [0, .76, 0] }), part(sph(.035, 6, 5), '#FFD76B', { p: [0, .91, 0], s: [1, 1.6, 1] }),
);
export const plank = () => join(
  part(cap(.17, .95, 10), '#FFFFFF', { r: [0, 0, Math.PI / 2], s: [1, .8, 1.15] }),
  part(sph(.2, 8, 6), '#FFE4EC', { p: [-.5, .06, .05] }), part(sph(.17, 8, 6), '#FFE4EC', { p: [.45, .08, -.05] }),
);
export const plane = () => join(
  part(new T.ConeGeometry(.35, .9, 3), '#FFFFFF', { r: [-Math.PI / 2, 0, Math.PI], s: [1, .32, 1], top: '#FFD9E1' }),
  part(sph(.07, 6, 5), '#E8476F', { p: [0, .1, .1] }),
);

// ---------- المكونات: [وهي ناضجة، بعد القطف] ----------
const crop = (base, fruit) => [join(...base, ...fruit), join(...base.map(g => g.clone()))];
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r, i));
export const crops = {
  tomato: () => crop([
    part(cyl(.03, .03, 1, 5), '#B98A78', { p: [0, .5, 0] }), part(sph(.36, 10, 8), '#5FAF86', { p: [0, .8, 0], top: '#A6DDA5' }),
    part(sph(.3, 10, 8), '#5FAF86', { p: [.12, .42, .05], top: '#A6DDA5' }), part(sph(.28, 10, 8), '#5FAF86', { p: [-.14, .4, -.05], top: '#A6DDA5' }),
  ], ring(5, .34, (x, z, i) => part(sph(.15, 10, 8), '#D9373F', { p: [x, .42 + (i % 2) * .28, z], top: '#FF7B70' }))),
  rice: () => crop([part(cyl(.42, .44, .05, 14), '#8FD6E1', { p: [0, .03, 0] })].concat(
    ring(9, .2, (x, z, i) => part(cone(.03, .75, 4), '#8CC98A', { p: [x, .38, z], r: [z * 1.2, 0, -x * 1.2], top: '#E6E39A' }))),
    ring(9, .33, (x, z, i) => part(sph(.06, 6, 5), '#FFF6DE', { p: [x, .74 - (i % 2) * .1, z], s: [1, 1.8, 1] }))),
  onion: () => crop([part(sph(.34, 8, 6), '#B98A78', { p: [0, 0, 0], s: [1, .3, 1] })],
    [part(sph(.2, 12, 10), '#C06A95', { p: [0, .17, 0], top: '#F2C3D9' }), ...[-.3, 0, .3].map(a => part(cone(.035, .5, 5), '#5FAF86', { p: [Math.sin(a) * .2, .55, a * .1], r: [0, 0, -a], top: '#BDE8B4' }))]),
  mint: () => crop([part(sph(.2, 8, 6), '#58B79A', { p: [0, .1, 0], s: [1.2, .6, 1.2] })],
    ring(8, .16, (x, z, i) => part(sph(.12, 7, 5), '#4DB395', { p: [x, .22 + (i % 3) * .11, z], s: [1, .4, .75], r: [0, i, .5], top: '#A9EBCB' }))),
  basil: () => crop([part(cyl(.24, .18, .3, 14), '#D98A6E', { p: [0, .15, 0], top: '#EFA98D' }), part(sph(.16, 8, 6), '#4A9E63', { p: [0, .34, 0] })],
    ring(8, .16, (x, z, i) => part(sph(.13, 7, 5), '#3F9A5C', { p: [x, .44 + (i % 2) * .13, z], s: [1, .55, .8], r: [0, i, .3], top: '#9BD98B' }))),
  tealeaf: () => crop([part(cyl(.05, .07, .25, 6), '#8A5A62', { p: [0, .12, 0] }), part(sph(.44, 12, 9), '#4E9C7B', { p: [0, .42, 0], s: [1, .8, 1], top: '#7CC49A' })],
    ring(9, .3, (x, z, i) => part(sph(.085, 6, 5), '#B6E388', { p: [x, .62 + (i % 3) * .06, z], s: [.6, 1.4, .6], top: '#E6F7B8' }))),
  lemon: () => crop([part(cyl(.07, .12, .9, 7), '#8A5A62', { p: [0, .45, 0], top: '#A87379' }), part(sph(.62), '#5FAF86', { p: [0, 1.35, 0], top: '#B6E3A8' }), part(sph(.4), '#5FAF86', { p: [.38, 1.15, .1], top: '#A6DDA5' })],
    ring(7, .56, (x, z, i) => part(sph(.12, 9, 7), '#F7C93E', { p: [x, 1.15 + (i % 3) * .22, z], s: [1, 1.25, 1], top: '#FFF0A0' }))),
  wheat: () => crop(ring(7, .16, (x, z) => part(cyl(.014, .02, .7, 4), '#E3B65C', { p: [x, .35, z], r: [z, 0, -x] })),
    ring(7, .24, (x, z, i) => part(sph(.065, 6, 5), '#EDB64A', { p: [x, .78, z], s: [1, 2.3, 1], r: [z, 0, -x], top: '#FFE7A0' }))),
  strawberry: () => crop(ring(6, .2, (x, z, i) => part(sph(.17, 8, 6), '#5FAF86', { p: [x, .14, z], s: [1.1, .5, 1.1], top: '#B0E3A8' })),
    ring(4, .33, (x, z, i) => part(cone(.12, .24, 10), '#D9304F', { p: [x, .17, z], r: [Math.PI, 0, 0], top: '#FF6F86' }))),
  egg: () => crop([part(tor(.27, .11, Math.PI * 2, 16), '#D9A766', { p: [0, .1, 0], r: [Math.PI / 2, 0, 0], top: '#F0CB8E' }), part(cyl(.28, .28, .06, 14), '#C9944F', { p: [0, .05, 0] })],
    [[-.09, .04], [.1, .05], [0, -.1]].map(([x, z]) => part(sph(.11, 10, 8), '#FFE3D2', { p: [x, .17, z], s: [1, 1.25, 1], top: '#FFFFFF' }))),
  yogurt: () => { // بقرة وية سطل روبة
    const cow = [
      part(sph(.46, 16, 12), '#FFF1EA', { p: [0, .68, 0], s: [1.35, 1, 1], top: '#FFFFFF' }), part(sph(.2, 10, 8), '#F2A7B8', { p: [.2, .86, .28], s: [1.2, 1, .8] }),
      part(sph(.17, 10, 8), '#F2A7B8', { p: [-.25, .8, -.3], s: [1.2, 1, .8] }), part(sph(.33, 14, 11), '#FFF1EA', { p: [.68, .98, 0], top: '#FFFFFF' }),
      part(sph(.2, 12, 9), '#FFC9D3', { p: [.92, .88, 0], s: [.7, .75, 1.1] }), ...[-1, 1].flatMap(s => [
        part(sph(.045, 7, 6), '#4A2E38', { p: [.94, 1.06, s * .17] }), part(sph(.12, 8, 6), '#F2A7B8', { p: [.6, 1.16, s * .33], s: [.6, .7, 1.2], r: [s * .5, 0, 0] }), part(cone(.05, .16, 6), '#F5D8A8', { p: [.62, 1.33, s * .14], r: [s * .3, 0, 0] }),
        part(cyl(.09, .1, .4, 8), '#FFF1EA', { p: [.32, .2, s * .22] }), part(cyl(.09, .1, .4, 8), '#FFF1EA', { p: [-.34, .2, s * .22] })]),
      part(cap(.03, .4, 5), '#F2A7B8', { p: [-.68, .7, 0], r: [0, 0, -.5] }),
    ];
    return crop(cow, [part(cyl(.2, .16, .3, 14), '#A9C8F0', { p: [.15, .15, .75], top: '#D6E6FB' }), part(cyl(.18, .18, .03, 14), '#FFFFFF', { p: [.15, .3, .75] })]);
  },
};

// ---------- الشخصيات ----------
export const toonPart = part, toonJoin = join;
export const shapes = { sph, cyl, cone, cap, box, tor };
let hg; export const heartGeo = () => { if (hg) return hg; const s = new T.Shape(); s.moveTo(0, -.17); s.bezierCurveTo(-.30, .03, -.19, .21, 0, .085); s.bezierCurveTo(.19, .21, .30, .03, 0, -.17); // گلب منفوخ وناعم
  let g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .075, bevelThickness: .085, bevelSegments: 3, curveSegments: 7 }); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(0, 0, -.015); g = T.mergeVertices(g, 1e-3); g.computeVertexNormals(); return hg = part(g, '#DE2F5B', { top: '#FF8FA9' }); };
