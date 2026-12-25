// مريم، بوبو، ملاك، ودودي (3D)
import * as T from '../vendor/three.js';
import { toonPart as part, toonJoin as join, shapes } from './props.js';
const { sph, cyl, cone, cap, tor } = shapes;

function faceTexture(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.lineCap = 'round'; draw(g);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const HAIR = '#1F1820', HAIR_TOP = '#54414F', SKIN = '#F7CDB4';

function maryamFace(blink) {
  return faceTexture(g => {
    g.fillStyle = 'rgba(244,120,140,.5)';
    for (const x of [58, 198]) { g.beginPath(); g.ellipse(x, 158, 21, 13, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#1F1820'; g.lineWidth = 9; // حواجب واضحة وشبه مستقيمة
    g.beginPath(); g.moveTo(60, 83); g.quadraticCurveTo(82, 68, 108, 76); g.stroke();
    g.beginPath(); g.moveTo(196, 83); g.quadraticCurveTo(174, 68, 148, 76); g.stroke();
    for (const x of [86, 170]) {
      if (blink) { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 17, 122); g.quadraticCurveTo(x, 133, x + 17, 122); g.stroke(); continue; }
      const s = x < 128 ? -1 : 1;
      g.fillStyle = '#FFF'; g.beginPath(); g.ellipse(x, 121, 20, 24, 0, 0, 7); g.fill();
      g.fillStyle = '#3B2015'; g.beginPath(); g.ellipse(x - s * 1, 122, 16, 21, 0, 0, 7); g.fill(); // جوزي غامق
      g.fillStyle = '#7A4A2E'; g.beginPath(); g.ellipse(x - s * 1, 132, 9, 8, 0, 0, 7); g.fill();
      g.fillStyle = '#FFF'; g.beginPath(); g.arc(x + 5, 115, 5.5, 0, 7); g.fill(); g.beginPath(); g.arc(x - 6, 129, 2.6, 0, 7); g.fill();
      g.strokeStyle = '#1F1820'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(x - 20, 109); g.quadraticCurveTo(x, 88, x + 20, 109); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(x + s * 19, 110); g.lineTo(x + s * 28, 102); g.stroke();
    }
    g.strokeStyle = '#E8A48E'; g.lineWidth = 5; g.beginPath(); g.moveTo(124, 148); g.quadraticCurveTo(128, 152, 132, 148); g.stroke();
    g.strokeStyle = '#D64A62'; g.lineWidth = 7.5; g.beginPath(); g.moveTo(106, 166); g.quadraticCurveTo(128, 188, 150, 166); g.stroke();
  });
}
const outfits = { pink: ['#F07F9E', '#FFB3C6', '#FFFFFF'], black: ['#2E2A36', '#55505F', '#F583A0'] };

function hoodie(name) {
  const [a, b, str] = outfits[name];
  return {
    body: join(part(cap(.235, .26, 16), a, { p: [0, .6, 0], s: [1.08, 1, .92], top: b }), part(cyl(.262, .25, .08, 18), a, { p: [0, .37, 0], s: [1.04, 1, .92] }),
      part(tor(.17, .075), b, { p: [0, .86, -.05], r: [1.25, 0, 0], s: [1.15, 1, 1] }), part(sph(.16, 10, 8), a, { p: [0, .8, -.22], s: [1.1, 1, .6], top: b }),
      part(cap(.1, .12, 8), a, { p: [0, .47, .19], r: [0, 0, Math.PI / 2], s: [1, 1, .45] }),
      ...[-.06, .06].map(x => part(cyl(.012, .012, .15, 5), str, { p: [x, .74, .225], r: [-.12, 0, 0] })),
      part(tor(.115, .009, Math.PI, 14), '#F2C14E', { p: [0, .875, .05], r: [2.6, 0, 0] })),
    arm: join(part(cap(.078, .2, 10), a, { p: [0, -.14, 0], top: b }), part(cyl(.088, .082, .06, 12), a, { p: [0, -.27, 0] }),
      part(tor(.07, .017), '#FF8FAB', { p: [0, -.315, 0], r: [Math.PI / 2, 0, 0] }), part(sph(.075, 10, 8), SKIN, { p: [0, -.36, 0] }),
      ...[-.03, 0, .03].map(x => part(sph(.02, 6, 5), '#D0142F', { p: [x, -.425, .02] }))),
  };
}

export function makeMaryam(mat, outfit = 'pink') {
  const g = new T.Group(), mesh = geo => { const m = new T.Mesh(geo, mat); m.castShadow = true; return m; };
  const body = new T.Group(); g.add(body);
  let parts = hoodie(outfit);
  const torso = mesh(parts.body); body.add(torso);
  const arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .27, .8, 0); p.rotation.z = s * .32; const m = mesh(parts.arm); p.add(m); body.add(p); return p; });
  const legGeo = join(part(cap(.1, .16, 10), '#5C6A94', { p: [0, -.14, 0], top: '#7683AD' }), part(sph(.12, 10, 8), '#FFFFFF', { p: [0, -.31, .045], s: [.92, .62, 1.35] }), part(cyl(.1, .115, .025, 12), '#F583A0', { p: [0, -.365, .045], s: [.95, 1, 1.35] }));
  const legs = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .11, .38, 0); p.add(mesh(legGeo)); g.add(p); return p; });

  const head = new T.Group(); head.position.y = 1.16; body.add(head);
  const R = .36;
  head.add(mesh(join(part(sph(R, 24, 18), SKIN, { s: [1, .94, .95], top: '#FFE0CE' }), part(cyl(.09, .1, .14, 10), SKIN, { p: [0, -.36, 0] }),
    ...[-1, 1].flatMap(s => [part(sph(.06, 8, 6), SKIN, { p: [s * .355, -.03, 0], s: [.5, 1, .8] }), part(sph(.02, 6, 5), '#F2C14E', { p: [s * .385, -.1, .02] })]))));
  // شعر أسود طويل، فرق من النص، تموج ناعم
  head.add(mesh(join(
    part(new T.SphereGeometry(R * 1.13, 26, 18, 0, Math.PI * 2, 0, 1.72), HAIR, { r: [-.66, 0, 0], p: [0, .015, -.015], top: HAIR_TOP }),
    part(sph(.33, 16, 12), HAIR, { p: [0, -.02, -.12], s: [1.18, 1.15, .95] }),
    ...[-1, 1].flatMap(s => [
      part(sph(.2, 16, 12), HAIR, { p: [s * .16, .24, .2], s: [1.05, .5, .74], r: [.55, s * .3, s * -.62], top: HAIR_TOP }),
      part(sph(.12, 14, 12), HAIR, { p: [s * .318, .06, .11], s: [.6, 1.7, .95], r: [0, 0, s * -.08] }),
    ]))));
  const back = new T.Group(); back.position.set(0, -.12, -.17); head.add(back);
  back.add(mesh(join(part(cap(.2, .34, 14), HAIR, { p: [0, -.2, -.02], s: [1.5, 1, .74], top: HAIR_TOP }),
    ...[-1, -.35, .35, 1].map((x, i) => part(sph(.115, 10, 8), HAIR, { p: [x * .2, -.5 - (i % 2) * .05, -.02], s: [1, 1.5, .85], r: [0, 0, x * .25] })))));
  const wave = (n, len, amp, r0, r1, sg) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), r = r0 + (r1 - r0) * t * t; return part(sph(r, 12, 9), HAIR, { p: [sg * (.02 + Math.sin(t * 5.2) * amp), -t * len, .02 + t * .06], s: [1, 1.15, .8] }); });
  const locks = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .325, -.02, .07); head.add(p); p.add(mesh(join(wave(9, .62, .04, .095, .04, s), wave(8, .5, -.03, .085, .045, s).map(g => g.translate(s * .06, 0, -.09))))); return p; });

  const open = maryamFace(false), shut = maryamFace(true);
  const faceMat = new T.MeshBasicMaterial({ map: open, transparent: true, depthWrite: false });
  const span = 1.75, face = new T.Mesh(new T.SphereGeometry(R * 1.012, 20, 16, Math.PI / 2 - span / 2, span, Math.PI / 2 - span / 2 + .06, span), faceMat);
  face.scale.set(1, .94, .95); face.renderOrder = 2; head.add(face);

  // عوامة وردية تطلع وحدها من تمشي بالبحر
  const float = mesh(join(...Array.from({ length: 10 }, (_, i) => part(new T.TorusGeometry(.42, .13, 8, 5, Math.PI / 5), i % 2 ? '#FFFFFF' : '#F0708F', { r: [Math.PI / 2, 0, i * Math.PI / 5] }))));
  float.position.y = .34; float.scale.setScalar(0); g.add(float);

  let walk = 0, blinkAt = 2, hop = 0;
  return {
    group: g, faceMat,
    setOutfit(n) { parts = hoodie(n); torso.geometry = parts.body; arms.forEach(a => a.children[0].geometry = parts.arm); },
    hop() { hop = 1; },
    update(t, dt, moving, onSea) {
      walk += ((moving ? 1 : 0) - walk) * Math.min(1, dt * 10);
      const k = Math.sin(t * 11) * walk, idle = Math.sin(t * 2.2) * (1 - walk);
      legs[0].rotation.x = k * .75; legs[1].rotation.x = -k * .75;
      arms[0].rotation.x = -k * .8; arms[1].rotation.x = k * .8;
      hop = Math.max(0, hop - dt * 1.9);
      if (hop) arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.32 + Math.sin(hop * Math.PI) * 2.1)); else arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.32 + idle * .03));
      body.position.y = Math.abs(Math.cos(t * 11)) * .05 * walk + idle * .008 + Math.sin(hop * Math.PI) * .32;
      body.rotation.x = walk * .08;
      head.rotation.z = Math.sin(t * 1.1) * .035;
      back.rotation.x = -walk * .28 + Math.sin(t * 3) * .04; back.rotation.z = Math.sin(t * 1.7) * .05 + k * .08;
      locks.forEach((l, i) => { l.rotation.x = -walk * .22 + Math.sin(t * 2.6 + i) * .05; l.rotation.z = Math.sin(t * 2 + i) * .04; });
      const f = float.scale.x + ((onSea ? 1 : 0) - float.scale.x) * Math.min(1, dt * 8); float.scale.setScalar(f); float.visible = f > .02;
      if (t > blinkAt) { faceMat.map = shut; if (t > blinkAt + .13) { faceMat.map = open; blinkAt = t + 2 + Math.random() * 3; } }
    },
  };
}

export function makeBobo(mat) {
  const g = new T.Group(), inner = new T.Group(); g.add(inner);
  const mesh = geo => { const m = new T.Mesh(geo, mat); m.castShadow = true; return m; };
  const P = '#F58BA8', PT = '#FFD0DC';
  inner.add(mesh(join(
    part(sph(.25, 18, 14), P, { p: [0, 0, 0], s: [.95, 1.15, .95], top: PT }), part(sph(.21, 14, 12), '#FFFFFF', { p: [0, -.05, .07], s: [.88, 1.08, .92] }),
    part(sph(.22, 18, 14), P, { p: [0, .3, .02], s: [1.05, 1, 1], top: PT }),
    ...[-1, 1].flatMap(s => [part(sph(.095, 12, 10), '#FFFFFF', { p: [s * .11, .325, .145], s: [1, 1.05, .7] }), part(sph(.048, 10, 8), '#35202A', { p: [s * .112, .33, .2], s: [1, 1.15, .6] }),
      part(sph(.016, 6, 5), '#FFFFFF', { p: [s * .112 + .016, .35, .228] }), part(sph(.05, 8, 6), '#FFB08A', { p: [s * .185, .25, .13], s: [.7, .7, .5] }),
      part(cap(.022, .05, 5), '#F4A65C', { p: [s * .08, -.3, .07] })]),
    part(sph(.075, 12, 10), '#F9B24E', { p: [0, .275, .235], s: [.85, 1.1, 1.05], top: '#FFD98A' }), part(cone(.045, .1, 8), '#F4A65C', { p: [0, .205, .275], r: [Math.PI, 0, 0] }),
    ...[[-.35, .2], [0, .27], [.35, .2]].map(([a, l]) => part(sph(.05, 8, 6), '#E8476F', { p: [Math.sin(a) * .1, .52, -.02 - Math.abs(a) * .04], s: [.7, l * 9, .6], r: [-.35, 0, -a], top: '#FF9DB3' })),
    ...[-.22, 0, .22].map(a => part(cap(.045, .24, 7), a ? '#FFFFFF' : '#E8476F', { p: [a * .5, -.27, -.27], r: [-1.05, 0, a], s: [1, 1, .5] })),
  )));
  const wings = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .2, .1, -.02);
    p.add(mesh(join(part(sph(.17, 12, 9), '#E8476F', { p: [s * .13, -.03, -.02], s: [1.15, .32, .85], top: '#F58BA8' }), part(sph(.13, 10, 8), '#FFFFFF', { p: [s * .27, -.045, -.05], s: [.95, .26, .7] })))); inner.add(p); return p; });
  return { group: g, inner, update(t, dt, fast) {
    const f = Math.sin(t * (fast ? 24 : 15)) * .75; wings[0].rotation.z = f + .15; wings[1].rotation.z = -f - .15;
    inner.position.y = Math.sin(t * 3) * .06; inner.rotation.x = fast ? .35 : .05; inner.rotation.z = Math.sin(t * 1.9) * .08;
  } };
}

export function makeMalak(mat) {
  const m = new T.Mesh(join(part(sph(.17, 14, 11), '#FFD35C', { p: [0, .17, 0], top: '#FFF0A6' }), part(sph(.13, 14, 11), '#FFD35C', { p: [0, .37, .03], top: '#FFF0A6' }),
    ...[-1, 1].flatMap(s => [part(sph(.022, 6, 5), '#35202A', { p: [s * .055, .39, .15] }), part(sph(.03, 6, 5), '#FFA98C', { p: [s * .09, .345, .125], s: [1, .7, .6] }), part(sph(.07, 8, 6), '#FBC23F', { p: [s * .16, .18, 0], s: [.45, .8, 1.1] }), part(sph(.035, 6, 5), '#F08A3C', { p: [s * .06, .015, .04], s: [1, .4, 1.5] })]),
    part(cone(.028, .06, 6), '#F08A3C', { p: [0, .36, .175], r: [Math.PI / 2, 0, 0] }), part(sph(.035, 6, 5), '#F0708F', { p: [-.03, .5, .02], s: [1.2, .8, .6] }), part(sph(.035, 6, 5), '#F0708F', { p: [.03, .5, .02], s: [1.2, .8, .6] })), mat);
  m.castShadow = true; return m;
}

export function makeDoody(mat) { // رائد فضاء، لأنه جاي من كوكب ثاني
  const g = new T.Group();
  const m = new T.Mesh(join(
    part(cap(.25, .26, 16), '#DCE3F5', { p: [0, .62, 0], s: [1.08, 1, .92], top: '#FFFFFF' }), part(tor(.2, .05), '#7F9BE0', { p: [0, .9, 0], r: [Math.PI / 2, 0, 0] }),
    part(sph(.36, 22, 16), SKIN, { p: [0, 1.2, 0], s: [.94, .92, .92], top: '#FFE0CE' }),
    part(new T.SphereGeometry(.375, 20, 12, 0, 6.29, 0, 1.45), '#2B2028', { p: [0, 1.22, -.02], r: [-.45, 0, 0], s: [.96, 1, .96], top: '#5A4550' }),
    part(tor(.44, .035, Math.PI * 2, 30), '#FFFFFF', { p: [0, 1.2, .02] }),
    ...[-1, 1].flatMap(s => [part(sph(.05, 10, 8), '#2B1810', { p: [s * .125, 1.2, .315], s: [.85, 1.15, .4] }), part(sph(.016, 6, 5), '#FFF', { p: [s * .125 + .015, 1.225, .335] }), part(sph(.05, 8, 6), '#F9A9A0', { p: [s * .21, 1.11, .27], s: [1, .6, .4] }),
      part(cap(.085, .2, 10), '#DCE3F5', { p: [s * .32, .66, 0], r: [0, 0, s * .4], top: '#FFFFFF' }), part(sph(.09, 10, 8), '#7F9BE0', { p: [s * .39, .47, 0] }),
      part(cap(.11, .16, 10), '#DCE3F5', { p: [s * .12, .25, 0], top: '#FFFFFF' }), part(sph(.13, 10, 8), '#7F9BE0', { p: [s * .12, .08, .04], s: [.95, .6, 1.3] })]),
    part(tor(.05, .012, Math.PI, 10), '#C04A5A', { p: [0, 1.1, .325], r: [0, 0, Math.PI] }),
    part(sph(.05, 8, 6), '#E8476F', { p: [-.03, .7, .235], s: [1, 1, .4] }), part(sph(.05, 8, 6), '#E8476F', { p: [.03, .7, .235], s: [1, 1, .4] }), part(cone(.07, .09, 10), '#E8476F', { p: [0, .65, .235], r: [Math.PI, 0, 0], s: [1, 1, .4] }),
    part(sph(.22, 10, 8), '#7F9BE0', { p: [0, .66, -.24], s: [1, 1.3, .6] })), mat);
  m.castShadow = true; g.add(m);
  const glass = new T.Mesh(new T.SphereGeometry(.47, 24, 18), new T.MeshBasicMaterial({ color: '#D9F1FF', transparent: true, opacity: .16, depthWrite: false })); glass.position.y = 1.2; g.add(glass);
  return g;
}
