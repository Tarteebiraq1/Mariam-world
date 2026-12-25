// كوكب مريم 3D: الأرض والبحر والمشي وجمع المكونات والمشاهد.
import * as T from '../vendor/three.js';
import * as P from './props.js';
import { geo as model, clay, softRamp } from './models.js';
import { makeMaryam, makeBobo, makeMalak, makeDoody } from './characters.js';

const R = 14, UP = new T.Vector3(0, 1, 0);
const D2R = Math.PI / 180;
// مكان على الكوكب: بعده عن المركز بالدرجات + الاتجاه (0 = گدام)
const at = (theta, phi) => new T.Vector3(Math.sin(theta * D2R) * Math.sin(phi * D2R), Math.cos(theta * D2R), -Math.sin(theta * D2R) * Math.cos(phi * D2R));

// البحر: دوائر على سطح الكوكب [الاتجاه، نصف القطر بالدرجات]
const SEAS = [[at(97, 178), 50], [at(128, 60), 34]];
const POND = [at(33, 38), 9.5];
const wob = (x, y, z) => .022 * (Math.sin(x * 9 + 1) + Math.sin(z * 11) + Math.sin(y * 10 + 2)) + .008 * Math.sin(x * 23 + z * 19);
let pondOpen = 0;
function sea(d) { // أكبر من 0 = مي
  let s = -9; const w = wob(d.x, d.y, d.z);
  for (const [c, a] of SEAS) s = Math.max(s, d.dot(c) - Math.cos(a * D2R) + w);
  return s;
}
const pondAt = d => (d.dot(POND[0]) - Math.cos(POND[1] * D2R)) * 6 + wob(d.x, d.y, d.z) * .6;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function height(d) { return .34 * smooth(.02, -.07, sea(d)) + .1 * Math.sin(d.x * 7) * Math.sin(d.z * 6 + 1) * smooth(-.05, -.2, sea(d)); }

const v3 = v => `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
const GROUND = `
uniform float uTime; uniform float uPond;
float wob(vec3 d){return .022*(sin(d.x*9.+1.)+sin(d.z*11.)+sin(d.y*10.+2.))+.008*sin(d.x*23.+d.z*19.);}
vec3 hex(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
vec3 ground(vec3 d){
  float w=wob(d); float s=${SEAS.map(([c, a]) => `dot(d,${v3(c)})-${Math.cos(a * D2R).toFixed(5)}+w`).reduce((a, b) => `max(${a},${b})`)};
  float n=sin(d.x*13.+sin(d.z*9.))*sin(d.z*12.+sin(d.y*8.)*1.4)+.35*sin(d.x*31.)*sin(d.z*29.+d.y*17.);
  float m=sin(d.x*6.+2.)*sin(d.z*5.-1.)*sin(d.y*7.);
  vec3 c=mix(hex(158.,216.,160.),hex(196.,234.,170.),smoothstep(-.25,.45,n));
  c=mix(c,hex(224.,244.,188.),smoothstep(.62,.72,n)*.8);
  c=mix(c,hex(250.,196.,210.),smoothstep(.2,.42,m+n*.12)*.75);
  c=mix(c,hex(255.,236.,212.),smoothstep(-.075,-.058,s));
  c=mix(c,hex(246.,220.,196.),smoothstep(-.022,-.012,s));
  float foam=.006+.006*sin(uTime*.9+w*60.);
  vec3 sc=mix(hex(150.,224.,226.),hex(96.,186.,216.),smoothstep(.0,.16,s));
  sc=mix(sc,hex(190.,238.,236.),smoothstep(.9,.97,sin(d.x*52.+sin(d.y*20.)+uTime*.5)*sin((d.y-d.z)*60.-uTime*.4))*.8);
  c=mix(c,sc,smoothstep(foam,foam+.004,s));
  c=mix(c,vec3(1.),smoothstep(foam-.004,foam,s)*(1.-smoothstep(foam+.007,foam+.011,s)));
  float p=(dot(d,${v3(POND[0])})-${Math.cos(POND[1] * D2R).toFixed(5)})*6.+w*.6-(1.-uPond)*.2;
  c=mix(c,hex(255.,236.,212.),smoothstep(-.018,-.012,p)); c=mix(c,vec3(1.),smoothstep(-.004,0.,p)); c=mix(c,hex(140.,214.,224.),smoothstep(.006,.01,p));
  return c;
}`;

const uniforms = { uTime: { value: 0 }, uWake: { value: 0 }, uPond: { value: 0 }, uNight: { value: 0 }, uC: { value: new T.Vector3(0, R, 0) }, uCut: { value: 1 }, uFoc: { value: new T.Vector3(0, R + .8, 0) }, uWarm: { value: 0 } };
function patch(mat, o = {}) { mat.onBeforeCompile = extra(o); mat.customProgramCacheKey = () => JSON.stringify(o); return mat; }
function extra({ wind = 0, ground = false, flap = false } = {}) {
  return s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vLP; uniform float uTime;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLP=position;
        #ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*3.+instanceMatrix[3].z*2.;\n#else\nfloat ph=0.;\n#endif
        ${wind ? `transformed.x+=sin(uTime*1.6+ph)*${wind.toFixed(3)}*transformed.y*transformed.y; transformed.z+=cos(uTime*1.3+ph)*${(wind * .6).toFixed(3)}*transformed.y*transformed.y;` : ''}
        ${flap ? `float fl=sin(uTime*13.+ph*7.); transformed.y+=abs(position.x)*fl*1.1; transformed.x*=1.-.35*abs(fl);` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWP=(modelMatrix*wpp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vLP; uniform float uWake; uniform float uNight; uniform float uCut; uniform float uWarm; uniform vec3 uFoc; uniform vec3 uC; ${ground ? GROUND : ''}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        ${wind === .028 ? `{ vec3 a=uFoc, ab=cameraPosition-a; float k=clamp(dot(vWP-a,ab)/dot(ab,ab),0.,1.); float q=length(vWP-a-ab*k); if(uCut>.5 && k>.06 && q<1.5 && mod(gl_FragCoord.x+gl_FragCoord.y,2.)<1.) discard; if(uCut>.5 && k>.06 && q<1.15) discard; }` : ''}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        float wd=distance(vWP,uC); float wk=1.-smoothstep(uWake-2.,uWake,wd);
        vec3 gr=vec3(dot(gl_FragColor.rgb,vec3(.3,.59,.11)))*vec3(.5,.46,.66);
        gl_FragColor.rgb=mix(gr,gl_FragColor.rgb,wk);
        gl_FragColor.rgb+=vec3(1.,.55,.7)*smoothstep(1.6,0.,abs(wd-uWake+1.))*step(.5,uWake)*step(uWake,44.)*.8;
        float lamp=uWarm*smoothstep(3.6,.7,distance(vWP,uFoc)); gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.5,.46,.86)+vec3(.02,.012,.05),uNight*(1.-.86*lamp)); gl_FragColor.rgb*=mix(vec3(1.),vec3(1.05,.95,.88),lamp*uNight);`);
    if (ground) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb=ground(normalize(vLP));`);
  };
}

// أماكن المكونات
const PLOTS = {
  tomato: [[30, 80], [34, 90], [29, 94]], onion: [[37, 74], [40, 82], [41, 91]], basil: [[24, 86], [25, 100], [46, 79]], mint: [[31, 106], [36, 101], [41, 101]],
  rice: [[46, 112], [51, 106], [52, 116]], wheat: [[38, -48], [43, -42], [44, -53]], strawberry: [[27, -84], [31, -92], [26, -100]],
  egg: [[37, -72], [41, -78], [43, -69]], yogurt: [[47, -92], [52, -84]], lemon: [[50, 22], [55, 31], [57, 18]], tealeaf: [[52, 46], [57, 52], [59, 42]],
};
const HOUSE = at(17.5, -30), KITCHEN = at(16.5, 24), BRIDGE = at(43, 176), TABLE = at(37.5, 172);
// وضعية الكاميرا للنهاية: الشط گدامنا والجسر يصعد لكوكب دودي
const END_Q = new T.Quaternion().setFromAxisAngle(UP, 176 * D2R).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), 33 * D2R));
const SKY_PLANET = new T.Vector3(3.3, R + 7.3, -25);

export function createWorld(canvas, { outfit, reduced, onReady } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 140);
  const planet = new T.Group(); scene.add(planet);

  const grad = softRamp(), toon = o => clay({ lin: true, gloss: .1, sharp: 18, rim: .22, key: JSON.stringify(o || 0), extra: extra(o) });
  const mat = toon(), leafMat = toon({ wind: .028 }), flowerMat = toon({ wind: .25 }), skin = clay({ gloss: .16, sharp: 28, key: 'skin', extra: extra() }), hair = clay({ gloss: .34, sharp: 48, rim: .18, key: 'hair', extra: extra() }), faceMat = patch(new T.MeshBasicMaterial({ transparent: true, depthWrite: false }));

  scene.add(new T.HemisphereLight('#FFF6F2', '#E6BFD6', 1.7));
  const sun = new T.DirectionalLight('#FFF1DC', 2.1); sun.position.set(-9, R + 15, 9); sun.target.position.set(0, R - 2, -3); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .04; sun.shadow.radius = 2.5;

  // الأرض
  let geo = new T.IcosahedronGeometry(1, 34); geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = T.mergeVertices(geo, 1e-4);
  const pos = geo.attributes.position, d = new T.Vector3();
  for (let i = 0; i < pos.count; i++) { d.fromBufferAttribute(pos, i).normalize(); const h = R + height(d); pos.setXYZ(i, d.x * h, d.y * h, d.z * h); }
  geo.computeVertexNormals();
  const gmat = patch(new T.MeshToonMaterial({ gradientMap: grad }), { ground: true });
  const globe = new T.Mesh(geo, gmat); globe.receiveShadow = true; planet.add(globe);

  // ---------- توزيع الديكور ----------
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const taken = [[HOUSE, 9], [KITCHEN, 8.5], [at(0, 0), 5], [at(12, 180), 9], [BRIDGE, 7], [TABLE, 7], ...Object.values(PLOTS).flat().map(([a, b]) => [at(a, b), 4.2])];
  const decos = [], fields = [], blooms = [[], [], [], [], []];
  const place = (dir, yaw, s, out = new T.Matrix4()) => { const n = dir.clone().normalize();
    const q1 = new T.Quaternion().setFromUnitVectors(UP, n).multiply(new T.Quaternion().setFromAxisAngle(UP, yaw));
    return out.compose(n.multiplyScalar(R + height(dir) - .03), q1, new T.Vector3(s, s, s)); };
  function scatter(geo, n, { m = leafMat, min = .8, max = 1.2, r = 2.2, ok = () => true, land = s => s < -.1, bloom = -1, shadow = true, dirs, block = false } = {}) {
    const spots = dirs || [];
    for (let tries = 0; !dirs && spots.length < n && tries < n * 60; tries++) {
      const y = rnd() * 2 - 1, f = rnd() * 6.283, k = Math.sqrt(1 - y * y), v = new T.Vector3(k * Math.cos(f), y, k * Math.sin(f));
      if (!land(sea(v)) || !ok(v) || taken.some(([c, a]) => v.angleTo(c) < (a + r * .4) * D2R) || pondAt(v) > -.05 && !block) continue;
      if (r > 1.4 && spots.some(o => o.angleTo(v) < r * 1.7 * D2R)) continue;
      spots.push(v);
    }
    const im = new T.InstancedMesh(geo, m, spots.length); im.castShadow = shadow; im.receiveShadow = false; im.frustumCulled = false;
    spots.forEach((v, i) => { const it = { im, i, dir: v, yaw: rnd() * 6.283, s: min + rnd() * (max - min), k: 1, vk: 0, bloom };
      if (bloom >= 0) { it.k = 0; blooms[bloom].push(it); } it.m = place(v, it.yaw, it.s * Math.max(.0001, it.k)); im.setMatrixAt(i, it.m); decos.push(it); im.items = im.items || []; im.items.push(it); if (r > 3) taken.push([v, 2.6]); });
    if (im.items) fields.push(im); planet.add(im); return im;
  }
  const near = (c, a) => v => v.angleTo(c) < a * D2R, beach = s => s > -.062 && s < -.022;
  scatter(P.cherryTree(), 13, { r: 5, min: .8, max: 1.15 });
  scatter(P.cypress(), 26, { r: 3.6, min: .8, max: 1.45 });
  scatter(P.roundTree(), 12, { r: 4.6, min: .8, max: 1.2 });
  scatter(P.bush(), 46, { r: 1.7, min: .7, max: 1.5 });
  scatter(P.rock(), 18, { m: mat, r: 1.5, min: .6, max: 1.3 });
  scatter(P.grass(), 230, { m: flowerMat, r: 1, shadow: false });
  scatter(P.flower('#FFFFFF'), 90, { m: flowerMat, r: 1, shadow: false });
  scatter(P.flower('#F58BA8', '#FFF3C4'), 70, { m: flowerMat, r: 1, shadow: false });
  scatter(P.shell(), 16, { m: mat, r: 1, land: beach, shadow: false });
  // يفتح بعد كل أكلة
  scatter(P.cherryTree(), 30, { r: 4.2, min: .75, max: 1.25, bloom: 0 });
  const pondSpots = [[31, 36], [34, 41], [35, 35], [31, 42]].map(a => at(...a));
  scatter(P.lotus(), 0, { m: mat, bloom: 1, dirs: pondSpots, min: .9, max: 1.4, shadow: false });
  scatter(P.mushroom(), 34, { m: mat, r: 1.2, min: .9, max: 2, bloom: 1 });
  scatter(P.umbrella(), 0, { m: mat, bloom: 2, dirs: [at(45, 160), at(46, 194), at(53, 122)], shadow: true });
  scatter(P.lighthouse(), 0, { m: mat, bloom: 2, dirs: [at(46, 148)], min: 1.2, max: 1.2 });
  scatter(P.roundTree(), 14, { r: 4, bloom: 2 });
  const FIELD = at(26, -160);
  for (const c of ['#F0708F', '#FFFFFF', '#F9A9BD', '#C9A7EB']) scatter(P.tulip(c), 60, { m: flowerMat, r: .9, min: .9, max: 1.4, bloom: 3, shadow: false, ok: v => near(FIELD, 13)(v) || rnd() < .12 });
  for (const c of ['#F0708F', '#FFD98A', '#A9C8F0']) scatter(P.balloon(c), 5, { m: leafMat, r: 3, bloom: 3 });
  scatter(P.heartStone(), 14, { m: mat, r: 3, bloom: 4 });

  // نرسم بس اللي يبين: كلشي ورا الكوكب أو برا الشاشة ينشال، حتى تبقى خفيفة على الموبايل
  function cull() {
    const all = S.mode === 'space' || cur.k < 1 && S.wasSpace; S.wasSpace = all; const cl = camera.position.length(), lim = Math.cos(Math.min(3, Math.acos(Math.min(1, (R + .2) / cl)) + .72)); const cd = camera.position;
    const seen = (dir, h) => { if (all) return true; tmp.copy(dir).applyQuaternion(planet.quaternion); if (tmp.dot(cd) / cl < lim) return false; tmp.multiplyScalar(R + h).project(camera); return Math.abs(tmp.x) < 1.9 && tmp.y > -1.9 && tmp.z < 1; };
    for (const im of fields) { let n = 0; for (const it of im.items) { if (it.k > .001 && seen(it.dir, 1)) { im.setMatrixAt(n, it.m); it.i = n++; } else it.i = -1; } im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; }
    for (const s of spots) if (s.kind === 'crop') s.mesh.visible = seen(s.dir, 1);
  }
  const tmpM = new T.Matrix4(), qInv = new T.Matrix4(); const live = new Set();

  // ---------- المباني ----------
  const spots = []; // كلشي ينداس عليه
  function building(geo, dir, yaw, id, y, s = 1) { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false; place(dir, yaw, s, m.matrix); m.matrixAutoUpdate = false; planet.add(m); spots.push({ id, dir, y, r: 1.9, mesh: m, kind: 'place' }); return m; }
  building(P.house(), HOUSE, .5, 'house', 3.6); building(P.kitchenHut(), KITCHEN, -.4, 'kitchen', 3.5);
  const tableMesh = building(P.table(), TABLE, 1.6, 'table', 1.3, 1.15); tableMesh.visible = false;

  // ---------- المكونات ----------
  for (const [id, list] of Object.entries(PLOTS)) {
    const [full, empty] = P.crops[id]();
    list.forEach(([a, b]) => { const dir = at(a, b), m = new T.Mesh(full, leafMat); m.castShadow = true; m.matrixAutoUpdate = false; const yaw = rnd() * 6.283; place(dir, yaw, 1.25, m.matrix); planet.add(m);
      spots.push({ id, dir, yaw, mesh: m, full, empty, ready: true, kind: 'crop', y: id === 'lemon' ? 2.7 : 1.65, r: 1.1, k: 1, vk: 0, s: 1.25 }); });
  }

  // ---------- الجسر وكوكب دودي ----------
  const invEnd = END_Q.clone().invert(), bridgeStart = BRIDGE.clone().multiplyScalar(R + .3).applyQuaternion(END_Q);
  const curve = new T.QuadraticBezierCurve3(bridgeStart, new T.Vector3(-1.2, R + 6.5, -13), SKY_PLANET.clone().add(new T.Vector3(-.3, -1.6, .5)));
  const PL = 45, planks = new T.InstancedMesh(P.plank(), mat, PL); planks.frustumCulled = false; planks.castShadow = true; planet.add(planks);
  const plankState = Array.from({ length: PL }, (_, i) => { const t = i / (PL - 1), p = curve.getPoint(t), tg = curve.getTangent(t);
    const side = new T.Vector3().crossVectors(tg, UP).normalize(), nrm = new T.Vector3().crossVectors(side, tg).normalize(), m = new T.Matrix4().makeBasis(side, nrm, tg.clone().negate());
    const s = 1.05 - t * .55; m.scale(new T.Vector3(s, s, s)); m.setPosition(p); m.premultiply(new T.Matrix4().makeRotationFromQuaternion(invEnd)); return { m, k: 0, to: 0, delay: 0 }; });
  const skyG = new T.Group(); scene.add(skyG); const far = new T.Group(); far.position.copy(SKY_PLANET); skyG.add(far);
  const farMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
  far.add(new T.Mesh(P.toonJoin(P.toonPart(P.shapes.sph(1.35, 26, 20), '#8FA5E6', { top: '#CFDBFB' }), ...[[.8, .7], [2.2, 1.4], [4, .9], [5.2, 1.7], [3, 2.2]].map(([f, t]) => P.toonPart(P.shapes.sph(.32, 10, 8), '#7C93DB', { p: [Math.sin(t) * Math.sin(f) * 1.2, Math.cos(t) * 1.2, Math.sin(t) * Math.cos(f) * 1.2] })),
    P.toonPart(P.shapes.tor(2, .07, Math.PI * 2, 40), '#FFD3DF', { r: [1.25, .25, 0], s: [1, 1, .4] })), farMat));

  // ---------- الشخصيات ----------
  const girl = makeMaryam(skin, hair, faceMat, outfit); scene.add(girl.group);
  const bobo = makeBobo(skin); scene.add(bobo.group); bobo.group.visible = false;
  const malak = makeMalak(skin); malak.visible = false; scene.add(malak);
  const doody = makeDoody(skin); doody.visible = false; scene.add(doody);
  // البيضة: سطح واحد + تشققات + نصين يطيرون من تفقس
  const dots = (y0, y1) => Array.from({ length: 12 }, (_, i) => [i * 2.4, .28 + i * .062]).filter(([, y]) => y >= y0 && y < y1).map(([a, y]) => { const r = .42 * Math.sqrt(Math.max(.02, 1 - ((y - .56) / .56) ** 2)); return P.toonPart(P.shapes.sph(.07, 12, 9), '#E8476F', { p: [Math.cos(a) * r, y, Math.sin(a) * r], s: [1, 1, 1] }); });
  const shell = (t0, t1) => P.toonPart(new T.SphereGeometry(.42, 34, 18, 0, 6.2832, t0, t1), '#F9A9BD', { p: [0, .56, 0], s: [1, 1.3, 1], top: '#FFF0F4' });
  const egg = new T.Group(), eggTop = new T.Mesh(P.toonJoin(shell(0, 1.45), ...dots(.62, 2)), mat), eggBot = new T.Mesh(P.toonJoin(shell(1.45, 1.7), ...dots(0, .5)), mat), nestM = new T.Mesh(P.toonJoin(...Array.from({ length: 26 }, (_, i) => P.toonPart(P.shapes.cap(.035, .42, 6), i % 2 ? '#D9A766' : '#C08A4A', { p: [Math.cos(i * .7) * (.42 + (i % 3) * .05), .08 + (i % 4) * .055, Math.sin(i * .7) * (.42 + (i % 3) * .05)], r: [Math.PI / 2 + .2 * Math.sin(i), 0, i * .7 + .25], top: '#F2CD93' }))), mat);
  const crack = [[[-.2, .74], [-.1, .62], [-.02, .74], [.07, .6], [.16, .73]], [[.16, .73], [.24, .62], [.3, .72]], [[-.2, .74], [-.27, .63], [-.33, .7]], [[-.02, .74], [.02, .88], [.1, .95]], [[.07, .6], [.03, .47], [.12, .38]]].map(pts => { const v = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j <= 4; j++) { const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * j / 4, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * j / 4; v.push(new T.Vector3(x, y, Math.sqrt(Math.max(.001, 1 - (x / .42) ** 2 - ((y - .56) / .546) ** 2)) * .42 + .004)); } const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v, false, 'catmullrom', .05), 40, .0115, 5), new T.MeshBasicMaterial({ color: '#7A3049' })); m.visible = false; egg.add(m); return m; });
  egg.add(eggTop, eggBot, nestM); [eggTop, eggBot, nestM].forEach(m => { m.castShadow = true; }); egg.visible = false; egg.scale.setScalar(1.25); scene.add(egg);
  const mail = new T.Mesh(P.plane(), new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad })); mail.visible = false; mail.scale.setScalar(1.1); scene.add(mail);

  // ---------- فراشات وبتلات وغيوم ----------
  const wingGeo = new T.BufferGeometry(); { const w = [], c = [], tri = (pts, col) => { const k = new T.Color(col); pts.forEach(p => { w.push(...p); c.push(k.r, k.g, k.b); }); };
    const fan = (cx, cz, rx, rz, a, col, tip) => { for (let i = 0; i < 9; i++) { const pt = k => { const t = k / 9 * 6.283, x = Math.cos(t) * rx, z = Math.sin(t) * rz; return [cx + x * Math.cos(a) - z * Math.sin(a), 0, cz + x * Math.sin(a) + z * Math.cos(a)]; }; tri([[cx, 0, cz], pt(i + 1), pt(i)], i > 1 && i < 7 ? col : tip); } };
    for (const s of [-1, 1]) { fan(s * .1, .055, .1, .068, s * .5, '#FFFFFF', '#FFF2C9'); fan(s * .075, -.05, .07, .05, s * -.6, '#FFE1EA', '#FFFFFF'); }
    tri([[-.012, .01, .1], [.012, .01, .1], [0, .01, -.1]], '#5A3244');
    wingGeo.setAttribute('position', new T.Float32BufferAttribute(w, 3)); wingGeo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); wingGeo.computeVertexNormals(); }
  const MAXB = 70, flies = new T.InstancedMesh(wingGeo, patch(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), { flap: true }), MAXB); flies.frustumCulled = false; planet.add(flies);
  const flyCols = ['#F583A0', '#FFC24E', '#9BB8F5', '#C79AEB', '#FF9E7A', '#FFFFFF'];
  const flyData = Array.from({ length: MAXB }, (_, i) => { flies.setColorAt(i, new T.Color(flyCols[i % 6])); return { c: at(6 + (i * 37) % 48, (i * 137) % 360), a: 2 + rnd() * 4, sp: .25 + rnd() * .35, ph: rnd() * 9, h: .7 + rnd() * 1.1 }; });
  flies.count = 0;
  const PET = 34, petals = new T.InstancedMesh(new T.CircleGeometry(.055, 5), new T.MeshBasicMaterial({ color: '#FFC2D2', side: T.DoubleSide }), PET); petals.frustumCulled = false; scene.add(petals);
  const pet = Array.from({ length: PET }, () => ({ x: (rnd() - .5) * 11, y: rnd() * 7, z: -7 + rnd() * 12, s: .5 + rnd(), p: rnd() * 6 }));
  const conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .2), new T.MeshBasicMaterial({ side: T.DoubleSide }), 80); conf.frustumCulled = false; conf.visible = false; scene.add(conf);
  const cf = Array.from({ length: 80 }, (_, i) => { conf.setColorAt(i, new T.Color(flyCols[i % 5])); return { x: (rnd() - .5) * 8, y: 3 + rnd() * 9, z: -5 + rnd() * 9, s: .8 + rnd(), p: rnd() * 6 }; });
  const cloudGeo = P.toonJoin(P.toonPart(P.shapes.sph(1), '#FFE4EC', { s: [1.3, .62, .8], top: '#FFFFFF' }), P.toonPart(P.shapes.sph(.75), '#FFE4EC', { p: [1, -.1, 0], s: [1.2, .6, .8], top: '#FFFFFF' }), P.toonPart(P.shapes.sph(.7), '#FFE4EC', { p: [-1.05, -.12, .1], s: [1.2, .6, .8], top: '#FFFFFF' }));
  const clouds = [[-5, 7.5, -20, 1], [4.6, 5, -19, .8], [-2, 12, -26, 1.3], [7, 13, -28, 1.2], [0, 3.6, -21, .7]].map(([x, y, z, s]) => { const m = new T.Mesh(cloudGeo, mat); m.position.set(x, R + y, z); m.scale.setScalar(s); m.userData.x = x; skyG.add(m); return m; });

  // نبضات صغيرة: قلوب ونجوم من تلمس شي
  const puffs = Array.from({ length: 18 }, () => { const m = new T.Mesh(P.heartGeo(), mat); m.visible = false; scene.add(m); return { m, t: 1 }; });
  function burst(p, n = 6) { for (const f of puffs) { if (f.t < 1 || !n) continue; n--; f.t = 0; f.o = p.clone(); f.v = new T.Vector3((Math.random() - .5) * 1.6, 1.2 + Math.random(), (Math.random() - .5) * 1.2); f.m.visible = true; } }

  // ---------- المسار المضوي والگلوب ----------
  const DOTS = 26, trail = new T.InstancedMesh(new T.SphereGeometry(.15, 18, 10).scale(1, .55, 1), new T.MeshBasicMaterial({ color: '#fff' }), DOTS); trail.frustumCulled = false; trail.visible = false; planet.add(trail); for (let i = 0; i < DOTS; i++) trail.setColorAt(i, new T.Color(i % 3 ? '#FFFFFF' : '#FF6F96'));
  const beam = new T.Mesh(new T.CylinderGeometry(.5, .5, 3.4, 26, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying float h; void main(){h=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h; void main(){gl_FragColor=vec4(1.,.52,.68,(1.-h)*(1.-h)*.62);}' })); beam.visible = false; planet.add(beam);
  const heartG = P.heartGeo(), hearts = Array.from({ length: 36 }, () => { const m = new T.Mesh(heartG, mat); m.visible = false; m.castShadow = true; planet.add(m); return { m, dir: new T.Vector3(), h: 1, on: false }; });
  // ---------- فوانيس وشرر ----------
  const lampG = P.toonJoin(P.toonPart(P.shapes.cyl(.15, .11, .30, 14), '#FF9A3D', { top: '#FFE9A6' }), P.toonPart(P.shapes.cyl(.115, .115, .03, 14), '#C9662A', { p: [0, -.15, 0] }), P.toonPart(P.shapes.sph(.15, 14, 6), '#FFE08F', { p: [0, .15, 0], s: [1, .35, 1], top: '#FFF4CB' })), LAMPS = 54, lamps = new T.InstancedMesh(lampG, new T.MeshBasicMaterial({ vertexColors: true }), LAMPS), halo = new T.InstancedMesh(new T.SphereGeometry(.34, 12, 9), new T.MeshBasicMaterial({ color: '#FFB35C', transparent: true, opacity: .17, blending: T.AdditiveBlending, depthWrite: false }), LAMPS);
  const lampD = Array.from({ length: LAMPS }, (_, i) => { const near = i < 12, a = i * 2.39996; return { x: near ? Math.sin(a) * (2.6 + i * .16) : (rnd() - .5) * 26, z: near ? -1.5 - Math.abs(Math.cos(a)) * 3 : -6 - rnd() * 18, y: rnd() * 15, s: near ? .8 : 1 + rnd() * .7, v: .3 + rnd() * .3, p: rnd() * 6 }; });
  for (const m of [lamps, halo]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
  const SP = 340, sparks = new T.InstancedMesh(new T.SphereGeometry(.07, 7, 5), new T.MeshBasicMaterial(), SP); sparks.frustumCulled = false; sparks.visible = false; scene.add(sparks); const spD = Array.from({ length: SP }, (_, i) => { sparks.setColorAt(i, new T.Color('#fff')); return { l: 0, m: 1, p: new T.Vector3(), v: new T.Vector3(), g: 0, s: 1 }; }); let spN = 0;
  const spark = (x, y, z, vx, vy, vz, l, col, g = 0, sz = 1) => { const q = spD[spN]; q.p.set(x, y, z); q.v.set(vx, vy, vz); q.l = q.m = l; q.g = g; q.s = sz; sparks.setColorAt(spN, spC.set(col)); sparks.instanceColor.needsUpdate = true; spN = (spN + 1) % SP; }, spC = new T.Color();
  const boom = () => { const x = (Math.random() - .5) * 13, y = R + 7.5 + Math.random() * 6, z = -13 - Math.random() * 5, col = ['#FF8FB4', '#FFD86B', '#B9A4FF', '#8FE3D0', '#FFFFFF'][Math.floor(Math.random() * 5)], hrt = Math.random() < .35; for (let i = 0; i < 44; i++) { let a, b, c; if (hrt) { const t = i / 44 * 6.283; a = 16 * Math.sin(t) ** 3 / 16; b = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; c = 0; } else { const u = 1 - (i + .5) / 22, w = Math.sqrt(1 - u * u), t = i * 2.39996; a = w * Math.cos(t); b = u; c = w * Math.sin(t); } spark(x, y, z, a * 3.4, b * 3.4 + .6, c * 3.4, 1.5 + Math.random() * .5, i % 5 ? col : '#FFF6DC', 1.5, 1.5); } onBoom(); }; let onBoom = () => {};
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), k = g.createRadialGradient(64, 64, 2, 64, 64, 63); k.addColorStop(0, 'rgba(255,236,214,1)'); k.addColorStop(.35, 'rgba(255,170,190,.5)'); k.addColorStop(1, 'rgba(255,140,180,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.visible = false; scene.add(glow);
  // ---------- مشهد النهاية: مريم ودودي سوة ----------
  // v: (x,z) مكانهم، phi اتجاه الخط بينهم، D المسافة، hold مسكة الإيد، up رفع الإيد للبوسة، lean الميلان، pop رفعة الرجل، والباقي للكاميرا
  const du = { on: false, v: {}, tw: null, pg: null, pd: null, lit: 0 };
  const gyAt = (x, z) => { tmp2.set(x, Math.sqrt(Math.max(1, R * R - x * x - z * z)), z).normalize(); const u = tmp2.y; return (R + height(tmp2.applyQuaternion(dq.copy(planet.quaternion).invert()))) * u; };
  const eio = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, poseG = { L: new T.Vector3(), R: new T.Vector3(), pole: new T.Vector3(0, -1, 0) }, poseD = { L: new T.Vector3(), R: new T.Vector3(), pole: new T.Vector3(0, -1, 0) };
  const along = (o, dt) => { o.t = Math.min(1, o.t + dt / o.dur); const k = o.t, p = o.c.getPoint(k), g = o.c.getTangent(Math.min(.999, k)); if (k >= 1 && o.done) { const f = o.done; o.done = null; f(); } return [p.x, p.z, Math.atan2(g.x, g.z), k < 1 ? o.speed : 0]; };
  function duetStep(dt) {
    if (du.tw) { const w = du.tw; w.t = Math.min(1, w.t + dt / w.dur); const e = w.lin ? w.t : eio(w.t); for (const k in w.to) du.v[k] = w.from[k] + (w.to[k] - w.from[k]) * e; if (w.t >= 1) { du.tw = null; w.done(); } }
    const v = du.v, dx = Math.cos(v.phi), dz = Math.sin(v.phi), sc = doody.scale.x, base = Math.atan2(dx, dz); let gx = v.x - dx * v.D / 2, gz = v.z - dz * v.D / 2, gr = base - v.open - v.og, gs = v.step, px = v.x + dx * v.D / 2, pz = v.z + dz * v.D / 2, pr = base + Math.PI + v.open, ps = v.step;
    if (du.pg) [gx, gz, gr, gs] = along(du.pg, dt); if (du.pd) [px, pz, pr, ps] = along(du.pd, dt);
    const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * 9); S.gx = gx; S.gz = gz; S.yaw += turn(S.yaw, gr); S.yawTo = S.yaw; S.speed = gs; du.gy = gyAt(gx, gz);
    if (!S.doody) { doody.position.set(px, gyAt(px, pz) + .02, pz); doody.rotation.set(0, doody.rotation.y + turn(doody.rotation.y, pr), 0); }
    // الإيدين تلتقي بالنص. up يرفع إيدها اليمنى لشفايفه
    const cx = v.x, cz = v.z, y = gyAt(cx, cz) + .60, nx = dz, nz = -dx, w = .15; const sway = Math.sin(time * 2.1) * .03 * v.step;
    poseG.R.set(cx + nx * w, y + sway, cz + nz * w); poseG.L.set(cx - nx * w, y - sway, cz - nz * w); poseD.L.copy(poseG.R); poseD.R.copy(poseG.L);
    if (v.up) { const hx = px - dx * .30 * sc, hz = pz - dz * .30 * sc, hy = gyAt(px, pz) + .90 * sc; for (const q of [poseG.L, poseD.R]) { q.x += (hx - q.x) * v.up; q.y += (hy - q.y) * v.up; q.z += (hz - q.z) * v.up; } }
    if (v.hug) { const gy = gyAt(gx, gz), py = gyAt(px, pz), mv = (q, x, y, z) => { q.x += (x - q.x) * v.hug; q.y += (y - q.y) * v.hug; q.z += (z - q.z) * v.hug; }; // هو يحضن خصرها، وهي إيديها على صدره
      mv(poseD.L, gx + nx * .21, gy + .60, gz + nz * .21); mv(poseD.R, gx - nx * .21, gy + .60, gz - nz * .21); mv(poseG.R, px - dx * .19 * sc + nx * .12, py + .74 * sc, pz - dz * .19 * sc + nz * .12); mv(poseG.L, px - dx * .19 * sc - nx * .12, py + .74 * sc, pz - dz * .19 * sc - nz * .12); }
    Object.assign(poseG, { tuck: v.hug, k: v.hold, lean: v.lean * .13, nod: -v.lean * .16, tilt: v.lean * .14 + v.tilt, tip: v.pop * .055, pop: v.pop }); Object.assign(poseD, { k: v.hold, lean: v.lean * .20 + v.up * .20, nod: v.lean * .02 + v.up * .16, tilt: v.lean * .14 + v.tilt, tip: -v.up * .05, pop: 0 }); girl.pose = poseG;
    uniforms.uFoc.value.set(cx, y + .5, cz); glow.visible = du.lit > .01; glow.position.set(cx, y + .6, cz - .5); glow.scale.setScalar(du.lit * (3.6 + Math.sin(time * 3) * .15)); glow.material.opacity = du.lit * .42;
  }
  function skyStep(dt) {
    if (lamps.visible) { S.lampK = Math.min(1, (S.lampK || 0) + dt * .35); lampD.forEach((p, i) => { p.y += p.v * dt; if (p.y > 15) p.y = 0; const f = Math.min(1, p.y / 1.5, (15 - p.y) / 2) * S.lampK; tmpM.makeRotationZ(Math.sin(time * .8 + p.p) * .12).scale(tmp2.setScalar(Math.max(.001, p.s * f))); tmpM.setPosition(p.x + Math.sin(time * .35 + p.p) * .7, R - 1.2 + p.y, p.z); lamps.setMatrixAt(i, tmpM); halo.setMatrixAt(i, tmpM); }); lamps.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true; }
    if (S.fire) { S.fire.t -= dt; if (S.fire.t <= 0) { S.fire.t = .45 + Math.random() * .6; boom(); } }
    if (S.arc) { const a = S.arc; a.t += dt / 2.4; const k = Math.min(1, a.t), an = Math.PI * (1.04 - k * 1.08), x = a.x + Math.cos(an) * 6.4, y = R + 4.2 + Math.sin(an) * 6.6; for (let i = 0; i < 4; i++) spark(x + (Math.random() - .5) * .15, y + (Math.random() - .5) * .15, -9, (Math.random() - .5) * .5, -Math.random() * .7, 0, .9 + Math.random() * 1.1, i % 2 ? '#FFF3C4' : '#FFD0E0', .5, i ? .8 : 2.2); if (k >= 1) { S.arc = null; a.done(); } }
    if (S.swirl) { S.swirl.t += dt; const a = S.swirl.t * 5.2, h = S.swirl.t * .75, q = du.v; for (const o of [0, Math.PI]) spark(q.x + Math.cos(a + o) * (.95 - h * .12), gyAt(q.x, q.z) + .1 + h, q.z + Math.sin(a + o) * (.95 - h * .12), 0, .25, 0, 1.3, o ? '#FFB3CB' : '#FFE9A8', 0, .34); if (S.swirl.t > 3) S.swirl = null; }
    let any = false; spD.forEach((p, i) => { if (p.l > 0) { any = true; p.l -= dt; p.v.y -= p.g * dt; p.v.multiplyScalar(Math.exp(-dt * .9)); p.p.addScaledVector(p.v, dt); tmpM.makeScale(1, 1, 1).scale(tmp2.setScalar(Math.max(.001, p.s * Math.min(1, p.l / p.m * 1.6)))).setPosition(p.p); } else tmpM.makeScale(0, 0, 0); sparks.setMatrixAt(i, tmpM); }); sparks.visible = any; if (any) sparks.instanceMatrix.needsUpdate = true;
  }
  // ---------- حركة ----------
  const wakeDir = new T.Vector3(0, 1, 0); let onHeart = () => {};
  const float = new T.Mesh(P.toonJoin(...Array.from({ length: 10 }, (_, i) => P.toonPart(new T.TorusGeometry(.40, .125, 10, 5, Math.PI / 5), i % 2 ? '#FFFFFF' : '#F0708F', { r: [Math.PI / 2, 0, i * Math.PI / 5] }))), mat); float.scale.setScalar(0); scene.add(float);
  const S = { gy: .3, speed: 0, mode: 'space', zoom: 1, zoomTo: 1, target: null, drag: null, yaw: 0, yawTo: 0, moving: false, growth: .7, cam: 0, cy: Math.PI, jump: 0, vy: 0, side: 1, wy: 0 };
  const localUp = new T.Vector3(), tmp = new T.Vector3(), tmp2 = new T.Vector3(), axis = new T.Vector3(), dq = new T.Quaternion();
  const camPos = new T.Vector3(), camLook = new T.Vector3();
  const here = () => localUp.copy(UP).applyQuaternion(dq.copy(planet.quaternion).invert());
  const F = () => [Math.sin(S.cy), Math.cos(S.cy)]; // اتجاه الكاميرا
  const view = { // [مكان الكاميرا، وين تباوع]
    space: () => [camPos.set(0, 5, 62), camLook.set(0, 1.2, 0)],
    play: () => { const [x, z] = F(), k = S.zoom, h = R + S.gy;
      if (S.cam === 1) return [camPos.set(-x * 10.4 * k, h + 6.2 * k + 1.2, -z * 10.4 * k), camLook.set(x * 2.2 * k, h + 1.1, z * 2.2 * k)]; // من فوگ
      if (S.cam === 2) return [camPos.set(x * .12, h + 1.34 + S.jump + Math.sin(time * 9) * .018 * S.moving, z * .12), camLook.set(x * 4, h + .28 + S.jump, z * 4)]; // بعيونها
      return [camPos.set(-x * 5.2 * k - z * .8, h + 2.75 * k + .35 + S.jump * .4, -z * 5.2 * k + x * .8), camLook.set(x * 2.2 - z * .42, h + .98 + S.jump * .4, z * 2.2 + x * .42)]; }, // ورا مريم، من فوگ چتفها حتى يبين الدرب گدامها
    close: () => { const [x, z] = F(); return [camPos.set(-x * 3.4 - z * .35, R + S.gy + 1.62, -z * 3.4 + x * .35), camLook.set(x * .4, R + S.gy + 1.02, z * .4)]; },
    pick: () => { const x = Math.sin(S.yawTo), z = Math.cos(S.yawTo), q = S.side, h = R + S.gy; return [camPos.set(x * .3 + z * 4.5 * q, h + 1.9, z * .3 - x * 4.5 * q), camLook.set(x * .55, h + .78, z * .55)]; }, // القطف: من الجنب
    wide: () => { const [x, z] = F(); return [camPos.set(-x * 15, R + 9.5, -z * 15), camLook.set(x * 2, R - 1.5, z * 2)]; },
    ward: () => { const [x, z] = F(), k = H < 720 ? 1.22 : 1; return [camPos.set(-x * 4.3 * k, R + S.gy + 1.35, -z * 4.3 * k), camLook.set(0, R + S.gy + (k > 1 ? .02 : .28), 0)]; }, // الكنتور: مريم بالنص الفوگاني
    egg: () => [camPos.set(0, R + 2.35, 5.0), camLook.set(-.12, R + .95, 0)],
    dine: () => [camPos.set(-.2, R + 3.2, 8.6), camLook.set(.2, R + 1.5, -6)],
    duet: () => { const c = du.v, y = gyAt(c.x, c.z); return [camPos.set(c.x + Math.sin(c.ca) * c.cd, y + c.ch, c.z + Math.cos(c.ca) * c.cd), camLook.set(c.x + c.lx, y + c.cl, c.z)]; }, // مشهد النهاية: الكاميرا تدور حولهم
    end: () => [camPos.set(-.6, R + 3.6, 9.4), camLook.set(.5, R + 4.6, -6)],
  };
  const cur = { p: view.space()[0].clone(), l: view.space()[1].clone(), k: 1, fp: new T.Vector3(), fl: new T.Vector3(), dur: 1 };
  function go(mode, dur = 1.6) { S.mode = mode; cur.fp.copy(cur.p); cur.fl.copy(cur.l); cur.k = 0; cur.dur = reduced ? .3 : dur; return new Promise(r => setTimeout(r, cur.dur * 1000)); }

  const ray = new T.Vector3();
  const toScreen = p => { tmp2.copy(p).project(camera); return { x: (tmp2.x + 1) / 2 * W, y: (1 - tmp2.y) / 2 * H, front: tmp2.z < 1 }; };
  const spotPos = (s, y = 0) => tmp.copy(s.dir).multiplyScalar(R + height(s.dir) + y).applyQuaternion(planet.quaternion);
  let W = 1, H = 1;
  function resize() { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = W / H < .62 ? 50 : W / H < 1 ? 46 : 42; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  function walkTo(dir, stop = .4) { S.target?.done(false); return new Promise(done => { S.target = { dir: dir.clone().normalize(), stop, done, t: 0 }; }); }
  function groundHit(x, y, keep) { ray.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(camera).sub(camera.position).normalize();
    const o = camera.position, b = o.dot(ray), c = o.lengthSq() - (R + .25) ** 2, k = b * b - c; if (k < 0) return null; const t = -b - Math.sqrt(k); return t < 0 ? null : tmp.copy(o).addScaledVector(ray, t).clone().normalize().applyQuaternion(dq.copy(planet.quaternion).invert()); }
  function pick(x, y) { let best = null, bd = 46;
    for (const s of spots) { if (s.kind === 'place' && s.mesh.visible === false) continue; const w = spotPos(s, s.kind === 'place' ? 1.1 : .55); if (w.y < R * .55) continue; const p = toScreen(w), dd = Math.hypot(p.x - x, p.y - y) - (s.kind === 'place' ? 26 : 0); if (dd < bd) { bd = dd; best = s; } }
    return best; }

  let tickN = 0, onTap = () => {}, last = performance.now(), running = false, slow = 0, frames = 0, time = 0;
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const raw = (now - last) / 1000, dt = Math.min(raw, .05); last = now; time += dt; step(dt);
    // إذا الموبايل ضعيف نخفف وحدنا
    if (++frames > 40) { slow = slow * .95 + raw * .05; if (slow > .034 && !S.lite) { S.lite = true; dpr = Math.min(dpr, 1.25); renderer.setPixelRatio(dpr); resize(); } else if (slow > .045 && S.lite && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sun.castShadow = false; } }
  }
  function step(dt) {
    uniforms.uTime.value = time; uniforms.uCut.value = S.mode === 'pick' || S.mode === 'egg' ? 0 : 1;
    // المشي: الكوكب هو اللي يفتر تحت رجلها
    let dx = 0, dz = 0, sp = 0; const [fx, fz] = F();
    if (S.mode === 'play' && !S.hv) {
      if (S.drag) { const l = Math.hypot(S.drag.x, S.drag.y); if (l > 7) { const jx = S.drag.x / l, jy = -S.drag.y / l, k = Math.min(1, l / 62); S.target?.done(false); S.target = null; if (S.cam === 2) { S.cy -= jx * k * 1.9 * dt; const m = Math.abs(jy) > .25 ? Math.sign(jy) : 0; dx = fx * m; dz = fz * m; sp = m ? k * 4.2 : 0; } else { dx = -fz * jx + fx * jy; dz = fx * jx + fz * jy; sp = k < .72 ? 1.2 + k * 2.6 : 5.6; } } }
      else if (S.target) { const w = tmp.copy(S.target.dir).applyQuaternion(planet.quaternion), a = w.angleTo(UP) * R; S.target.t += dt; if (a < S.target.stop || S.target.t > 14) { const f = S.target.done; S.target = null; f(true); } else { const l = Math.hypot(w.x, w.z) || 1; dx = w.x / l; dz = w.z / l; sp = Math.min(5.6, 2 + a * 1.4); } }
    }
    if (S.cyTo !== undefined) { const df = Math.atan2(Math.sin(S.cyTo - S.cy), Math.cos(S.cyTo - S.cy)); S.cy += df * Math.min(1, dt * 4.5); if (Math.abs(df) < .04 || S.drag) S.cyTo = undefined; }
    S.moving = sp > .2; S.speed = sp;
    if (S.moving) { dq.setFromAxisAngle(tmp2.set(dx, 0, dz).cross(UP).normalize(), sp * dt / R); planet.quaternion.premultiply(dq).normalize(); S.yawTo = Math.atan2(dx, dz); S.idle = 0;
      if (S.cam === 0) { const to = S.yawTo + (S.guide ? .3 : 0), df = Math.atan2(Math.sin(to - S.cy), Math.cos(to - S.cy)); if (Math.abs(df) < 2.5) S.cy += df * Math.min(1, dt * 1.5); } else if (S.cam === 2 && S.target) { const df = Math.atan2(Math.sin(S.yawTo - S.cy), Math.cos(S.yawTo - S.cy)); S.cy += df * Math.min(1, dt * 4); } }
    else { S.idle = (S.idle || 0) + dt; if (S.idle > (S.guide ? 7 : 2.6) && S.mode === 'play' && !S.hv && S.cam !== 2) S.yawTo = S.cy + Math.PI + .2; if (S.mode === 'close') S.yawTo = S.cy + Math.PI - .08; if (S.mode === 'egg') S.yawTo = 1.15; if (S.mode === 'ward') S.yawTo = S.cy + Math.PI + S.wy; if (S.mode === 'end' || S.mode === 'dine') S.yawTo = -.35; }
    if (S.mode === 'space') planet.quaternion.premultiply(dq.setFromAxisAngle(UP, dt * .07)); girl.group.visible = S.mode !== 'space' && !(S.cam === 2 && S.mode === 'play' && cur.k > .6);
    uniforms.uC.value.copy(wakeDir).applyQuaternion(planet.quaternion).multiplyScalar(R);
    if (S.qTo) { planet.quaternion.slerp(S.qTo, Math.min(1, dt * 2.4)); }
    if (S.vy || S.jump > 0) { S.vy -= 15 * dt; S.jump = Math.max(0, S.jump + S.vy * dt); if (S.jump === 0) S.vy = 0; }
    let dy = S.yawTo - S.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); S.yaw += dy * Math.min(1, dt * 10);
    here(); const wet = sea(localUp), gh = height(localUp), onSea = wet > .012 || S.pond && pondAt(localUp) > .01; S.gy += (gh - S.gy) * Math.min(1, dt * 7);
    uniforms.uWarm.value += ((du.on ? 1 : 0) - uniforms.uWarm.value) * Math.min(1, dt * 1.5); if (du.on) duetStep(dt); else uniforms.uFoc.value.set(0, R + .8, 0); skyStep(dt);
    girl.group.position.set(S.gx || 0, du.on ? du.gy : R + gh + S.jump - (onSea ? .16 + Math.sin(time * 2) * .03 : 0), S.gz || 0); girl.group.rotation.y = S.yaw; girl.update(time, dt, S.speed, onSea);
    float.position.copy(girl.group.position); float.position.y += .40; const fk = float.scale.x + ((onSea && S.jump < .3 ? 1 : 0) - float.scale.x) * Math.min(1, dt * 8); float.scale.setScalar(fk); float.visible = fk > .02 && girl.group.visible; float.rotation.y = S.yaw;
    skyG.rotation.y += Math.atan2(Math.sin(S.cy - Math.PI - skyG.rotation.y), Math.cos(S.cy - Math.PI - skyG.rotation.y)) * Math.min(1, dt * 2.5);
    // مسار مضوي لحد الهدف
    const gd = S.guide; trail.visible = beam.visible = !!gd && S.mode === 'play'; if (trail.visible) { const a = localUp.angleTo(gd), st = .74 / R, off = (time * .9 % .74) / R; let n = 0; if (a > 1.0 / R) { const s0 = Math.sin(a); for (let q = off + .55 / R; q < a - .5 / R && n < DOTS; q += st) { const k = q / a; tmp.copy(localUp).multiplyScalar(Math.sin((1 - k) * a) / s0).addScaledVector(gd, Math.sin(k * a) / s0).normalize(); const y = R + Math.max(0, height(tmp)) + .1 + Math.sin(time * 5 - n * .7) * .04; dq.setFromUnitVectors(UP, tmp); tmpM.compose(tmp.multiplyScalar(y), dq, tmp2.setScalar(.8 + .25 * Math.sin(time * 5 - n * .7))); trail.setMatrixAt(n++, tmpM); } } trail.count = n; trail.instanceMatrix.needsUpdate = true; place(gd, 0, 1, tmpM); beam.quaternion.setFromUnitVectors(UP, tmp.copy(gd).normalize()); beam.position.copy(tmp).multiplyScalar(R + height(tmp) + 1.65); beam.visible = a > 2.3 / R; beam.scale.set(1 + Math.sin(time * 4) * .08, 1, 1 + Math.sin(time * 4) * .08); }
    const hs = S.mode === 'play' || S.mode === 'pick' || S.mode === 'wide'; if (hs) qInv.makeRotationFromQuaternion(dq.copy(planet.quaternion).invert());
    for (const h of hearts) { if (!h.on) continue; const near = h.dir.angleTo(localUp) * R; h.m.visible = hs && near < 13; if (!h.m.visible) continue; // تباوع عالكاميرا وتتمايل
      tmp2.copy(h.dir).applyQuaternion(planet.quaternion); tmp.copy(tmp2).multiplyScalar(R + Math.max(0, height(h.dir)) + h.h + Math.sin(time * 2.4 + h.dir.z * 9) * .08); const cd = tmp.distanceTo(camera.position); if (S.cam !== 2 && cd < 4.2) { h.m.visible = false; }
      h.m.matrix.lookAt(camera.position, tmp, tmp2).multiply(tmpM.makeRotationY(Math.sin(time * 1.8 + h.dir.x * 9) * .7)).setPosition(tmp).premultiply(qInv);
      if (S.mode === 'play' && near < .62 && Math.abs(S.jump + .75 - h.h) < .85) { h.on = false; h.m.visible = false; burst(tmp.clone(), 4); onHeart(hearts.indexOf(h)); } }
    if (bobo.group.visible) { const b = S.boboAt; const rx = -fz, rz = fx; b ? tmp.set(b.x, b.y, b.z) : S.cam === 2 && S.mode === 'play' ? tmp.set(fx * 2.3 + rx * .6, R + gh + 1.5 + S.jump, fz * 2.3 + rz * .6) : tmp.set(rx * (.95 + Math.sin(time * .7) * .1) + fx * .5, R + gh + 1.45 + S.jump * .6, rz * (.95 + Math.sin(time * .7) * .1) + fz * .5);
      bobo.group.position.lerp(tmp, Math.min(1, dt * (S.moving ? 5 : 3))); bobo.group.rotation.y += Math.atan2(Math.sin((S.moving ? S.yaw : S.cy + Math.PI - .25) - bobo.group.rotation.y), Math.cos((S.moving ? S.yaw : S.cy + Math.PI - .25) - bobo.group.rotation.y)) * Math.min(1, dt * 7);
      const g0 = bobo.group.scale.x; bobo.group.scale.setScalar(g0 + (S.growth - g0) * Math.min(1, dt * 4)); bobo.update(time, dt, S.moving); }
    if (malak.visible) { tmp.set(fz * .72 - Math.sin(S.yaw) * (S.moving ? .55 : 0) - fx * .2, R + gh + Math.abs(Math.sin(time * (S.moving ? 12 : 3))) * (S.moving ? .16 : .04), -fx * .72 - Math.cos(S.yaw) * (S.moving ? .55 : 0) - fz * .2); malak.position.lerp(tmp, Math.min(1, dt * 6)); malak.rotation.y = S.moving ? S.yaw : S.cy + Math.PI + .4; }

    for (const it of live) { it.vk += (1 - it.k) * 130 * dt; it.vk *= Math.exp(-7 * dt); it.k += it.vk * dt; if (it.delay > 0) { it.delay -= dt; it.k = 0; it.vk = 0; }
      if (it.im) { place(it.dir, it.yaw, it.s * Math.max(.0001, it.k), it.m); if (it.i >= 0) { it.im.setMatrixAt(it.i, it.m); it.im.instanceMatrix.needsUpdate = true; } } else place(it.dir, it.yaw, it.s * Math.max(.0001, it.k), it.mesh.matrix);
      if (Math.abs(it.vk) < .01 && Math.abs(1 - it.k) < .003) { it.k = 1; live.delete(it); } }
    let pm = false; plankState.forEach((p, i) => { if (p.delay > 0) { p.delay -= dt; return; } if (Math.abs(p.k - p.to) > .001) { p.k += (p.to - p.k) * Math.min(1, dt * 5); pm = true; } }); if (pm || !S.pl) { S.pl = 1; plankState.forEach((p, i) => { tmpM.copy(p.m).scale(tmp2.setScalar(Math.max(.0001, p.k))); planks.setMatrixAt(i, tmpM); }); planks.instanceMatrix.needsUpdate = true; }
    if (S.pondTo && uniforms.uPond.value < 1) uniforms.uPond.value = Math.min(1, uniforms.uPond.value + dt * .7);
    if (S.waking) { uniforms.uWake.value += dt * (3.4 + uniforms.uWake.value * .62); if (uniforms.uWake.value > 29 && S.onLit) { S.onLit(); S.onLit = null; } if (uniforms.uWake.value > 60) { uniforms.uWake.value = 1e3; S.waking = false; } }
    const nt = S.night ? 1 : 0; uniforms.uNight.value += (nt - uniforms.uNight.value) * Math.min(1, dt * 1.1);

    for (let i = 0; i < flies.count; i++) { const f = flyData[i], a = time * f.sp + f.ph; tmp.copy(f.c); tmp.x += Math.sin(a * 1.3) * f.a * D2R; tmp.z += Math.cos(a) * f.a * D2R; tmp.normalize(); const k = R + Math.max(0, height(tmp)) + f.h + Math.sin(time * 1.7 + f.ph) * .22; place(tmp, -a * 1.2, 1.25, tmpM); tmpM.setPosition(tmp.multiplyScalar(k)); if (tmp.applyQuaternion(planet.quaternion).distanceTo(camera.position) < 3.2) tmpM.scale(tmp.setScalar(.001)); flies.setMatrixAt(i, tmpM); }
    if (flies.count) flies.instanceMatrix.needsUpdate = true;
    pet.forEach((p, i) => { p.y -= dt * .45 * p.s; p.x += Math.sin(time * .8 + p.p) * dt * .5; if (p.y < 0) { p.y = 7; } tmpM.makeRotationFromEuler(eul.set(time * p.s + p.p, p.p, time * .7)); tmpM.setPosition(p.x, R + p.y, p.z); if (camera.position.distanceToSquared(tmp.set(p.x, R + p.y, p.z)) < 12) tmpM.scale(tmp.setScalar(.001)); petals.setMatrixAt(i, tmpM); }); petals.instanceMatrix.needsUpdate = true; petals.visible = S.mode !== 'space' && !S.sleeping;
    if (conf.visible) { cf.forEach((p, i) => { p.y -= dt * 1.5 * p.s; if (p.y < 0) p.y = 10; tmpM.makeRotationFromEuler(eul.set(time * 3 * p.s, p.p, time * 2)); tmpM.setPosition(p.x + Math.sin(time + p.p) * .4, R + p.y, p.z); conf.setMatrixAt(i, tmpM); }); conf.instanceMatrix.needsUpdate = true; }
    clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(time * .07 + i * 2) * 1.6; c.visible = S.mode !== 'space'; });
    far.rotation.y = time * .15; far.position.y = SKY_PLANET.y + Math.sin(time * .5) * .12; far.visible = S.mode !== 'space';
    for (const f of puffs) if (f.t < 1) { f.t += dt * 1.1; f.m.position.copy(f.o).addScaledVector(f.v, f.t); f.m.scale.setScalar(Math.sin(Math.min(1, f.t) * Math.PI) * .52); f.m.rotation.y = f.t * 4; if (f.t >= 1) f.m.visible = false; }
    if (S.mail) { S.mail.t += dt / 2.6; const t = Math.min(1, S.mail.t), k = 1 - (1 - t) ** 2; tmp.copy(S.mail.c.getPoint(k)); mail.lookAt(S.mail.c.getPoint(Math.min(1, k + .02))); mail.position.copy(tmp); if (t >= 1) { mail.visible = false; const f = S.mail.done; S.mail = null; burst(tmp, 5); f(); } }
    egg.rotation.z = Math.sin(time * 40) * .14 * Math.max(0, S.eggShake || 0) + Math.sin(time * 2.3) * .025; if (S.eggShake > 0) S.eggShake -= dt; if (S.hatch !== undefined) { S.hatch += dt; const k = S.hatch; eggTop.position.set(k * .9, k * 2.6 - k * k * 4.6, k * .5); eggTop.rotation.set(k * 3, 0, -k * 4); eggTop.scale.setScalar(Math.max(.001, 1 - k * .7)); if (k > 1.3) { egg.visible = false; S.hatch = undefined; } }
    if (S.dAt) { tmp.copy(localUp).sub(S.dAt).applyQuaternion(dq.setFromUnitVectors(UP, S.dAt).invert()); const to = Math.atan2(tmp.x, tmp.z); S.dYaw += Math.atan2(Math.sin(to - S.dYaw), Math.cos(to - S.dYaw)) * Math.min(1, dt * 3); place(S.dAt, S.dYaw, 1, doody.matrix); }
    if (doody.visible) doody.userData.update(time, dt, { speed: S.doody ? 2.4 : du.on ? (du.pd && du.pd.t < 1 ? du.pd.speed : du.v.step) : 0, pose: du.on && du.v.hold > .001 ? poseD : null, mood: du.on ? du.mood : S.mode === 'end' || S.dAt && S.dAt.angleTo(localUp) * R < 2.6 && Math.sin(time * .7) > .35 ? 'happy' : 'open' }); // دودي يباوع على مريم وين ما تروح
    if (S.doody) { S.doody.t = Math.min(1, S.doody.t + dt / S.doody.dur); const k = 1 - S.doody.t; tmp.copy(curve.getPoint(k)); doody.position.copy(tmp); doody.position.y += .15 + Math.abs(Math.sin(time * 9)) * .08 * (k > .002); doody.scale.setScalar(1.08 - k * .72); doody.rotation.y = -.1; if (S.doody.t >= 1) { const f = S.doody.done; S.doody = null; f(); } }

    S.zoom += (S.zoomTo - S.zoom) * Math.min(1, dt * 8);
    const [p, l] = (view[S.mode] || view.play)(); cur.k = Math.min(1, cur.k + dt / cur.dur); const e = cur.k < .5 ? 4 * cur.k ** 3 : 1 - (-2 * cur.k + 2) ** 3 / 2;
    cur.p.lerpVectors(cur.fp, p, e); cur.l.lerpVectors(cur.fl, l, e); if (cur.k >= 1) { cur.p.copy(p); cur.l.copy(l); }
    camera.position.copy(cur.p); camera.lookAt(cur.l);
    camera.updateMatrixWorld(); if (tickN++ % 6 === 0) cull();
    renderer.render(scene, camera); hooks.forEach(f => f());
  }
  const eul = new T.Euler(), hooks = [];

  // ---------- اللمس ----------
  const ptrs = new Map(); let down = null, pinch = 0;
  const xy = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); if (e.isPrimary) ptrs.clear(); ptrs.set(e.pointerId, xy(e)); if (S.hv) { S.hv.press(); down = { ...xy(e), moved: true, hv: true, lx: xy(e).x, ly: xy(e).y }; return; } if (ptrs.size === 1) down = { ...xy(e), moved: false }; else { S.drag = null; down = null; const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  canvas.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, xy(e)); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], n = Math.hypot(a.x - b.x, a.y - b.y); S.zoomTo = Math.min(2.4, Math.max(.7, S.zoomTo * pinch / n)); const an = Math.atan2(a.y - b.y, a.x - b.x); if (S.pa !== undefined && S.cam !== 2) S.cy += Math.atan2(Math.sin(an - S.pa), Math.cos(an - S.pa)); S.pa = an; pinch = n; return; }
    if (down?.hv) { const p = xy(e); S.hv?.move(p.x - down.lx, p.y - down.ly); down.lx = p.x; down.ly = p.y; return; }
    if (down && S.mode === 'ward') { const p = xy(e); S.wy += (p.x - (down.wx ?? down.x)) * .013; down.wx = p.x; down.moved = true; return; }
    if (down) { const p = xy(e), dx = p.x - down.x, dy = p.y - down.y; if (Math.hypot(dx, dy) > 12) down.moved = true; if (down.moved && S.mode === 'play') { const l = Math.hypot(dx, dy); if (l > 74) { down.x += dx * (1 - 74 / l); down.y += dy * (1 - 74 / l); } S.drag = { x: p.x - down.x, y: p.y - down.y, ox: down.x, oy: down.y }; } } });
  const up = e => { ptrs.delete(e.pointerId); S.drag = null; S.pa = undefined; if (down && !down.moved && e.type === 'pointerup') onTap(down.x, down.y); down = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); S.zoomTo = Math.min(2.4, Math.max(.7, S.zoomTo * (1 + e.deltaY * .001))); }, { passive: false });

  const api = {
    S, spots, girl, toScreen, spotPos, pick, resize, groundHit, walkTo, go, burst, hooks, camera, renderer,
    get size() { return [W, H]; },
    onTap(f) { onTap = f; },
    start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); },
    stop() { running = false; S.drag = null; ptrs.clear(); },
    tick(dt) { time += dt; step(dt); },
    ground: p => tmp.copy(p).applyQuaternion(planet.quaternion),
    touchNear(dir) { let n = 0; for (const it of decos) if (it.k > .5 && it.dir.angleTo(dir) < 3.2 * D2R) { it.vk += 6; live.add(it); n++; if (n > 5) break; } return n; },
    pickCrop(s) { s.ready = false; s.mesh.geometry = s.empty; s.vk = 6; live.add(s); burst(spotPos(s, .9).clone(), 5); setTimeout(() => { s.ready = true; s.mesh.geometry = s.full; s.k = .7; live.add(s); }, 22000); },
    bounce(s) { if (s.kind === 'crop') { s.vk = 6; live.add(s); } },
    nearest(id) { here(); let b = null, bd = 9; for (const s of spots) if (s.id === id && (s.kind === 'place' || s.ready)) { const a = s.dir.angleTo(localUp); if (a < bd) { bd = a; b = s; } } return b; },
    sleep() { S.sleeping = true; planet.quaternion.setFromAxisAngle(new T.Vector3(1, 0, .25).normalize(), 62 * D2R); uniforms.uWake.value = 0; }, wake(dir) { if (dir) wakeDir.copy(dir).normalize(); S.sleeping = false; uniforms.uWake.value = 0; S.waking = true; return new Promise(done => { S.onLit = done; }); }, awake() { S.sleeping = false; uniforms.uWake.value = 1e3; },
    face(q) { S.qTo = q; }, home() { planet.quaternion.identity(); S.qTo = null; S.cy = Math.PI; }, endPose() { S.qTo = END_Q; S.gx = S.gz = 0; S.cy = Math.PI; S.jump = 0; S.guide = null; },
    bloom(i, now) { blooms[i].forEach((it, j) => { if (now) { it.k = 1; place(it.dir, it.yaw, it.s, it.m); } else { it.k = 0; it.vk = 0; it.delay = .2 + (j / blooms[i].length) * 1.8; live.add(it); } }); if (i === 1) { S.pond = true; S.pondTo = 1; if (now) uniforms.uPond.value = 1; } },
    bridge(n, now) { plankState.forEach((p, i) => { const on = i < PL / 5 * n; if (on && !p.to) { p.to = 1; p.k = now ? 1 : 0; p.delay = now ? 0 : .25 + (i % 9) * .13; } }); S.pl = 0; },
    butterflies(n) { flies.count = Math.min(MAXB, n); },
    egg(on) { egg.visible = on; egg.position.set(0, R + height(UP) - .02, .75); S.gx = on ? -.92 : 0; S.gz = on ? .1 : 0; }, eggPos: () => egg.position.clone().add(new T.Vector3(0, .75, 0)), shakeEgg(n) { S.eggShake = .7; crack.forEach((c, i) => { c.visible = i < n; }); }, hatchEgg() { S.hatch = 0; crack.forEach(c => { c.visible = false; }); },
    guide(dir) { S.guide = dir ? dir.clone().normalize() : null; }, turnTo(dir) { const p = tmp.copy(dir).applyQuaternion(planet.quaternion); S.cyTo = S.yawTo = Math.atan2(p.x, p.z); S.idle = 0; if (S.cam !== 2) S.cyTo += .34; }, distTo: dir => { here(); return dir.angleTo(localUp) * R; }, jump() { if (S.mode === 'play' && !S.hv && S.jump === 0) { S.vy = 6.1; girl.act('hop'); return true; } }, setCam(n) { S.cam = n; cur.fp.copy(cur.p); cur.fl.copy(cur.l); cur.k = 0; cur.dur = .7; },
    hearts(seedN, got, f) { onHeart = f; let q = seedN; const r = () => (q = q * 16807 % 2147483647) / 2147483647; hearts.forEach((h, i) => { for (let t = 0; t < 60; t++) { h.dir.copy(at(8 + r() * 58, r() * 360)); if (sea(h.dir) < -.03 && !taken.some(([c, a]) => a > 7 && c.angleTo(h.dir) < 7 * D2R)) break; } h.h = i % 3 === 2 ? 2.0 : .95; h.on = !got.includes(i); h.m.visible = false; h.m.matrixAutoUpdate = false; }); },
    // صورة مريم بلبسها الحالي للحوارات: لقطة وحدة من نفس المشهد
    portrait(mood = 'happy', n = 232) {
      const g = girl.group, was = scene.children.map(c => c.visible), pos = g.position.clone(), ry = g.rotation.y, bg = uniforms.uNight.value, wk = uniforms.uWake.value, cam = new T.PerspectiveCamera(16, 1, .1, 30);
      scene.children.forEach(c => { c.visible = c.isLight || c === g || c === sun.target; }); girl.mood(mood, .5); g.position.set(0, R, 0); g.rotation.y = .16; girl.update(.4, 0, 0); uniforms.uNight.value = 0; uniforms.uWake.value = 1e3;
      cam.position.set(0, R + 1.2, 4.6); cam.lookAt(0, R + 1.14, 0); renderer.setPixelRatio(1); renderer.setSize(n * 2, n * 2, false); renderer.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, n, n); const url = c.toDataURL('image/webp', .88);
      scene.children.forEach((k, i) => { k.visible = was[i]; }); g.position.copy(pos); g.rotation.y = ry; uniforms.uNight.value = bg; uniforms.uWake.value = wk; renderer.setPixelRatio(dpr); resize(); renderer.render(scene, camera); return url;
    },
    // قطف: كل زرعة إلها حركة. يرجع true إذا كملت
    harvest(s, kind, onP) { return new Promise(done => { S.target?.done(false); S.target = null; S.drag = null; const w = spotPos(s).clone(); S.yawTo = Math.atan2(w.x, w.z); const [fx, fz] = F(); S.side = Math.cos(S.yawTo) * fx - Math.sin(S.yawTo) * fz < 0 ? 1 : -1; let p = 0, idle = 0, last = -1; const end = ok => { S.hv = null; done(ok); }, add = v => { p = Math.min(1, p + v); idle = 0; if (v > 0) { if (!girl.acting) girl.act({ pull: 'pull', shake: 'shake', reap: 'reap', tap: 'pick' }[kind]); if (Math.floor(p * 7) !== last) { last = Math.floor(p * 7); s.vk = kind === 'shake' ? 4 : 3; live.add(s); onP(p, true); } else onP(p, false); } if (p >= 1) { burst(spotPos(s, .9).clone(), 9); end(true); } }; S.hv = { press() { if (kind === 'tap') add(.21); }, move(x, y) { if (kind === 'pull') add(Math.max(0, -y) / 330); if (kind === 'shake') add(Math.abs(x) / 900); if (kind === 'reap') add(Math.hypot(x, y) / 760); }, cancel: () => end(false) }; }); },
    boboIn(from) { bobo.group.visible = true; if (from) { bobo.group.position.copy(from); bobo.group.scale.setScalar(.2); } else { bobo.group.position.set(1, R + 2, 0); bobo.group.scale.setScalar(S.growth); } }, boboPos: () => bobo.group.position.clone().add(new T.Vector3(0, .75 * S.growth, 0)), boboCenter: () => bobo.group.position.clone(),
    malak(on) { malak.visible = on; malak.position.set(-2, R + .4, -1.5); },
    mail() { return new Promise(done => { mail.visible = true; S.mail = { t: 0, done, c: new T.QuadraticBezierCurve3(SKY_PLANET.clone().add(new T.Vector3(-.5, -1, 1)), new T.Vector3(-3.4, R + 6, -4), new T.Vector3(-.5, R + 1.9, .8)) }; }); },
    party(on) { conf.visible = on; }, table(on) { tableMesh.visible = on; },
    night(on) { S.night = on; }, doodyWalk(dur = 6) { doody.visible = true; return new Promise(done => { S.doody = { t: 0, dur, done }; }); }, doodyHide() { doody.visible = false; },
    doodyStay() { doody.visible = true; doody.position.copy(curve.getPoint(0)); doody.position.y += .15; doody.scale.setScalar(1.12); },
    // مشهد النهاية
    duetOn(x, z) { du.on = true; du.mood = 'open'; du.lit = 0; du.v = { x, z, phi: 0, D: 1.3, open: .55, og: 0, hug: 0, tilt: 0, hold: 0, up: 0, lean: 0, pop: 0, step: 0, ca: .1, cd: 6, ch: 2, cl: 1, lx: 0 }; },
    duetOff() { du.on = false; du.pg = du.pd = du.tw = null; girl.pose = null; glow.visible = false; S.gx = S.gz = 0; S.speed = 0; },
    duet(to, dur, lin) { return new Promise(done => { const from = {}; for (const k in to) from[k] = du.v[k]; du.tw = { t: 0, dur, to, from, done, lin }; }); },
    girlPath(pts, dur, speed) { return new Promise(done => { du.pg = { t: 0, dur, speed, done, c: new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))) }; }); }, doodyPath(pts, dur, speed) { return new Promise(done => { du.pd = { t: 0, dur, speed, done, c: new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))) }; }); }, pathsOff() { du.pg = du.pd = null; },
    duetSpot: () => { const v = du.v, x = Math.cos(v.phi) * v.D / 2, z = Math.sin(v.phi) * v.D / 2; return { g: [v.x - x, v.z - z], d: [v.x + x, v.z + z] }; }, doodyXZ: () => [doody.position.x, doody.position.z], doodyMood(m) { du.mood = m; }, helmet: k => doody.userData.helmet(k), glow(k) { du.lit = k; }, swirl() { S.swirl = { t: 0 }; },
    lanterns(on) { lamps.visible = halo.visible = on; S.lampK = 0; }, fireworks(on, f) { S.fire = on ? { t: 0 } : null; onBoom = f || (() => {}); }, starArc() { return new Promise(done => { S.arc = { t: 0, x: 0, done }; }); },
    doodyFree() { S.dAt = null; scene.add(doody); doody.matrixAutoUpdate = true; doody.visible = false; doody.rotation.set(0, 0, 0); doody.userData.helmet(1); },
    doodyHome() { const h = at(38.5, 160); doody.userData.helmet(0); doody.visible = true; doody.matrixAutoUpdate = false; planet.add(doody); place(h, 2.6, 1.0, doody.matrix); S.dAt = h; S.dYaw = 2.6; if (!spots.some(s => s.id === 'doody')) spots.push({ id: 'doody', dir: h, y: 2.2, r: 1.2, mesh: doody, kind: 'place' }); },
    headPos: () => girl.group.position.clone().add(new T.Vector3(0, 1.75, 0)), setHat: h => girl.setHat(h), doodyPos: () => doody.position.clone().add(new T.Vector3(0, 1.9, 0)),
  };
  return api;
}
