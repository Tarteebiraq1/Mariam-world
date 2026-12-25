// يحمّل المجسمات المنحوتة (assets/*.bin) ويسويلها مادة ناعمة مثل الصلصال.
import * as T from '../vendor/three.js';
const store = {};
export async function loadModels(...names) {
  await Promise.all(names.map(async n => {
    const [man, bin] = await Promise.all([fetch(`assets/${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json(); }), fetch(`assets/${n}.bin`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); })]);
    for (const [k, m] of Object.entries(man)) store[k] = { m, bin };
  }));
}
const cache = {};
export function geo(name) {
  if (cache[name]) return cache[name]; const s = store[name]; if (!s) throw Error('مجسم ناقص: ' + name);
  const { m, bin } = s, g = new T.BufferGeometry(), raw = new Uint16Array(bin, m.p, m.v * 3), p = new Float32Array(m.v * 3);
  for (let i = 0; i < p.length; i++) p[i] = m.lo[i % 3] + raw[i] / 65535 * m.size[i % 3];
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin, m.n, m.v * 3), 3, true)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(bin, m.c, m.v * 3), 3, true));
  if (m.j !== undefined) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(bin, m.j, m.v * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(bin, m.w, m.v * 4), 4, true)); }
  if (m.u !== undefined) g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(bin, m.u, m.v * 2), 2, true));
  g.setIndex(new T.BufferAttribute(new Uint16Array(bin, m.f, m.i), 1)); return cache[name] = g;
}
let ramp;
export function softRamp() { // تدرج ناعم بدل الحد القاسي بين الضوء والظل
  if (ramp) return ramp; const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, t = Math.min(1, Math.max(0, (x + .25) / .75)); d[i] = 255 * (.5 + .5 * t * t * (3 - 2 * t)); }
  ramp = new T.DataTexture(d, n, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.LinearFilter; ramp.needsUpdate = true; return ramp;
}
// مادة الصلصال: ظل ناعم + لمعة + حافة مضوية. extra = تعديل إضافي على الشيدر (العالم يستعمله)
export function clay({ gloss = .25, sharp = 36, rim = .32, extra, lin = false, key = '', ...o } = {}) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp(), ...o });
  m.onBeforeCompile = s => {
    if (o.vertexColors !== false && !lin) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=pow(vColor.rgb,vec3(2.2));');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      { vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,V),0.,1.),3.); 
        #if NUM_DIR_LIGHTS > 0
        vec3 Hh=normalize(directionalLights[0].direction+V); float sp=pow(max(dot(normal,Hh),0.),${sharp.toFixed(1)}); outgoingLight+=vec3(1.,.96,.93)*sp*${gloss.toFixed(3)};
        #endif
        outgoingLight+=mix(diffuseColor.rgb,vec3(1.,.86,.9),.55)*fr*${rim.toFixed(3)}*clamp(normal.y*.5+.7,0.,1.); }
      #include <opaque_fragment>`);
    extra?.(s);
  };
  m.customProgramCacheKey = () => `clay${gloss}|${sharp}|${rim}|${key}|${lin}|${o.vertexColors}`; return m;
}
const once = {}; loadModels.once = n => once[n] ||= loadModels(n).catch(e => { delete once[n]; throw e; });
