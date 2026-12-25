// قصة اللعبة: من تصحى الكوكب لحد السفرة لنفرين، وبعدها كل يوم شي جديد.
import { loadModels } from './models.js';
import { createWorld } from './world.js';
import { save, store, today, keepShot } from './save.js';
import { initAudio, pauseAudio, sfx, waltz } from './audio.js';
import { cook } from './kitchen.js';
import { openHouse } from './house.js';
import { $, app, talk, letter, toast, banner, book, wardrobe, sky, question, menu, pic, wait, any, heartSky, esc, setPortrait } from './ui.js';
import { recipes, ingredients, harvest } from '../content/recipes.js';
import { stars, finale, doodySays } from '../content/letters.js';
import { hello, chatter, jealousy, malak } from '../content/bobo.js';
import { questions } from '../content/questions.js';
import { hoodies, hats } from '../content/looks.js';
import { news } from '../content/news.js';
import { days } from '../content/days.js';

let PREVIEW = location.hash === '#nihaya' || new URLSearchParams(location.search).has('nihaya'); // لدودي: يشوف مشهد النهاية بدون ما يلعب كلشي
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, sub = $('#title-sub');
const slowNet = setTimeout(() => { sub.textContent = 'النت شوية بطيء، بس الكوكب جاي...'; }, 9000);
try { await loadModels('people'); } catch (err) { clearTimeout(slowNet); sub.textContent = 'ما وصل الكوكب، النت ضعيف. سوّي تحديث للصفحة.'; throw err; } clearTimeout(slowNet);
if (!hoodies[save.outfit]) save.outfit = 'pink';
let w; try { w = createWorld($('#world'), { outfit: save.outfit, reduced }); } catch (err) { console.error(err); sub.textContent = 'هذا المتصفح ما يگدر يعرض الكوكب. جربي تفتحين الرابط بـ Chrome أو Safari محدّث.'; throw err; }
window.game = { w, save }; w.setHat(save.hat);
let snap = null; setPortrait(() => snap ||= w.portrait()); // الصورة تتجدد بس من تبدل لبسها

const hud = $('#hud'), ticket = $('#ticket'), bubble = $('#bubble'), marks = $('#marks'), act = $('#b-act'), joy = $('#joy');
let busy = true, walking = 0, track = null, near = null;
const flies = () => 4 + save.cooks + save.ans.length;
const quiet = on => { busy = on; hud.classList.toggle('quiet', on); hud.inert = on; marks.hidden = on; if (on) { say(null); setNear(null); } };

// ---------- بطاقة الطلب ----------
const story = () => save.stage < 5 ? recipes[save.stage] : null;
const order = () => story() ? (save.asked ? story() : null) : save.daily?.day === today() && !save.daily.done ? recipes.find(r => r.id === save.daily.id) : null;
const left = r => Object.entries(r.need).filter(([k, n]) => (save.basket[k] || 0) < n);
const ready = r => !left(r).length;
function refresh() {
  $('#hearts').textContent = save.hearts; w.butterflies(flies()); w.S.growth = .72 + Math.min(5, save.cooks) * .06;
  const r = order(); ticket.hidden = !r;
  if (r) {
    const ok = ready(r); $('.tk-dish', ticket).src = `assets/ui/dish-${r.id}.webp`; $('b', ticket).textContent = r.name; $('small', ticket).textContent = story() ? 'طلب دودي' : 'دودي مشتهيها اليوم';
    $('.tk-items', ticket).innerHTML = ok ? `<button class="tk-go" data-k="kitchen">كلشي جاهز، دليني على المطبخ</button>` : Object.entries(r.need).map(([k, n]) => { const h = Math.min(n, save.basket[k] || 0); return `<button class="tk ${h >= n ? 'done' : ''}" data-k="${k}" ${h >= n ? 'disabled' : ''} aria-pressed="${track === k}" aria-label="${ingredients[k]}، ${h} من ${n}${h >= n ? '' : '. المسي يطلعلج الدرب'}">${pic(k)}<span>${h >= n ? '<svg viewBox="0 0 24 24"><path d="M5 13l5 5L20 7"/></svg>' : `${h}/${n}`}</span></button>`; }).join('');
    ticket.querySelectorAll('button').forEach(b => { b.onclick = () => { sfx.tap(); follow(track === b.dataset.k ? null : b.dataset.k); }; });
  }
  $('#r-ask').classList.toggle('dot', !!nextQ()); $('#r-sky').classList.toggle('dot', stars.some(s => save.stage >= s.open && !save.read.includes(s.id))); $('#r-kitchen').classList.toggle('dot', !!r && ready(r));
}
// الدرب المضوي: يدلّيها لأقرب وحدة، والباقي عليها
function follow(k) { track = k; ticket.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); light(); if (k) { coach.done('chip'); const s = w.nearest(k); if (s) w.turnTo(s.dir); else say('دتكبر من جديد، ثواني وتطلع.'); } }
function light() { w.guide(track ? w.nearest(track)?.dir : null); }

// ---------- أزرار الشاشة ----------
const spotName = { house: 'بيتي', kitchen: 'المطبخ', doody: 'دودي', table: 'السفرة' };
const actName = s => ({ house: 'فوتي للبيت', kitchen: 'فوتي للمطبخ', doody: 'سولفي وية دودي', table: 'نعيد ليلتنا', egg: 'لمّي البيض', yogurt: 'احلبي البقرة' })[s.id] || `گطفي ${ingredients[s.id]}`;
function setNear(s) { if (s === near) return; near = s; act.hidden = !s; if (s) { act.innerHTML = (s.kind === 'crop' ? pic(s.id) : s.id === 'doody' ? pic('doody') : pic(s.id === 'house' ? 'go-house' : s.id === 'kitchen' ? 'go-kitchen' : 'dish-spaghetti')) + `<span>${actName(s)}</span>`; act.classList.remove('pop'); void act.offsetWidth; act.classList.add('pop'); } }
const CAMS = ['ورا مريم', 'من فوگ', 'بعيونج'];
function setCam(n) { save.cam = n; $('#b-cam span').textContent = CAMS[n]; w.setCam(n); }
$('#b-cam').onclick = () => { sfx.tap(); setCam((save.cam + 1) % 3); store(); };
$('#b-jump').onpointerdown = e => { e.preventDefault(); if (!busy && w.jump()) sfx.whoosh(); }; $('#b-jump').onclick = e => { if (!e.detail && !busy) w.jump(); }; // e.detail=0: من الكيبورد
act.onclick = () => { if (near && !busy) { sfx.tap(); use(near); } };

const pool = Array.from({ length: 9 }, () => { const e = document.createElement('div'); e.hidden = true; marks.append(e); return e; }); let fr = 0;
w.hooks.push(() => {
  let i = 0; const [W, H] = w.size, r = order(), need = r ? left(r).map(([k]) => k) : [];
  if (!busy) {
    if (fr++ % 8 === 0) { let b = null, bd = 9; for (const s of w.spots) { const place = s.kind === 'place'; if (place ? !s.mesh.visible : !s.ready || !need.includes(s.id)) continue; const d = w.distTo(s.dir) - (place ? s.r - .3 : 0), q = d - (s.id === track ? 1.8 : 0); if (d < (s === near ? 2.3 : 1.8) && q < bd) { bd = q; b = s; } } setNear(b); if (fr % 32 === 1) light(); }
    for (const s of w.spots) {
      const place = s.kind === 'place' && s.mesh.visible && s.id !== 'table', crop = s.kind === 'crop' && s.ready && need.includes(s.id); if (!place && !crop || i >= pool.length || s === near) continue;
      const p3 = w.spotPos(s, s.y); if (p3.y < 9 || p3.distanceTo(w.camera.position) > 17) continue; const p = w.toScreen(p3); if (!p.front || p.x < 26 || p.x > W - 96 || p.y < 150 || p.y > H - 120) continue;
      const e = pool[i++], key = s.id; if (e.dataset.k !== key) { e.dataset.k = key; e.className = place ? 'tag' : 'mark'; e.innerHTML = place ? spotName[s.id] : pic(s.id); }
      e.hidden = false; e.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + (crop ? Math.sin(performance.now() / 300 + s.dir.x * 20) * 4 : 0)).toFixed(1)}px)`;
    }
  }
  for (; i < pool.length; i++) pool[i].hidden = true;
  if (!bubble.hidden) { const p = w.toScreen(w.boboPos()); bubble.style.transform = `translate(${Math.max(112, Math.min(W - 188, p.x)).toFixed(1)}px,${Math.max(230, Math.min(H - 150, p.y)).toFixed(1)}px)`; }
  const j = w.S.drag; joy.classList.toggle('on', !!j && !!j.ox); if (j?.ox) { const l = Math.hypot(j.x, j.y), k = Math.min(1, 44 / (l || 1)); joy.style.transform = `translate(${j.ox}px,${j.oy}px)`; joy.firstChild.style.transform = `translate(${j.x * k}px,${j.y * k}px)`; if (l > 30) coach.done('walk'); }
});
let sayT; function say(t, ms = 3400) { clearTimeout(sayT); if (!t) { bubble.hidden = true; return; } bubble.textContent = t; bubble.hidden = false; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); sayT = setTimeout(() => { bubble.hidden = true; }, ms); }
setInterval(() => { if (!busy && bubble.hidden && document.visibilityState === 'visible' && !document.querySelector('.modal,.screen') && Math.random() < .5) { say(any(chatter)); sfx.chirp(.05); } }, 16000);

// ---------- أول مرة: ندلّيها خطوة خطوة ----------
const coach = { el: $('#coach'), at: null, steps: [['walk', 'اسحبي إصبعج وين ما يعجبج، وتمشي'], ['chip', 'المسي أي مكون فوگ، ويطلعلج دربه'], ['act', 'امشي على الدرب، ومن توصلين المسي الزر']],
  start() { if (save.taught) return; this.next(0); }, next(i) { this.at = this.steps[i]; this.el.hidden = !this.at; if (!this.at) { save.taught = true; store(); return; } this.i = i; $('p', this.el).textContent = this.at[1]; this.el.dataset.s = this.at[0]; },
  done(id) { if (this.at?.[0] !== id) return; sfx.good(); const i = this.i + 1; this.at = null; this.el.hidden = true; setTimeout(() => this.next(i), 700); } };

// ---------- اللمس على الكوكب ----------
let onEgg = null, onPlanet = null;
w.onTap(async (x, y) => {
  if (onPlanet) return onPlanet(x, y); if (onEgg) { const p = w.toScreen(w.eggPos()); if (Math.hypot(p.x - x, p.y - y) < 130) onEgg(); return; } if (busy) return;
  const b = w.toScreen(w.boboCenter()); if (Math.hypot(b.x - x, b.y - y) < 44) { sfx.squawk(); w.burst(w.boboPos(), 5); say(any(chatter)); return; }
  const s = w.pick(x, y); if (s) return visit(s);
  const d = w.groundHit(x, y); if (!d) return; if (w.touchNear(d)) { sfx.pluck(Math.floor(Math.random() * 6)); w.burst(w.ground(d).multiplyScalar(15).clone(), 2); } w.walkTo(d, .25);
});
async function visit(s) { const id = ++walking, got = await w.walkTo(s.dir, s.kind === 'crop' ? 1.05 : s.r + .35); if (!got || id !== walking || busy) return; use(s); }
async function use(s) {
  if (go[s.id] && s.kind === 'place') { if (track === s.id) follow(null); return go[s.id](); }
  if (s.id === 'table') { await ending(); quiet(false); return refresh(); }
  if (s.kind === 'place') { w.girl.act('wave'); w.girl.mood('happy', 3); sfx.ding(); return talk([['doody', any(doodySays)]]); }
  const r = order(), n = r?.need[s.id]; if (!s.ready) { w.bounce(s); sfx.soft(); return say('هاي بعدها دتكبر.'); }
  if (!n || (save.basket[s.id] || 0) >= n) { w.bounce(s); sfx.soft(); return say(n ? 'هذا يكفي، عندنا العدد.' : `${ingredients[s.id]}! نحتاجه لغير أكلة.`); }
  if (w.distTo(s.dir) > 1.15) { const ok = await w.walkTo(s.dir, 1.05); if (!ok || busy) return; } await pickIt(s, r);
}
async function pickIt(s, r) {
  busy = true; hud.classList.add('picking'); hud.inert = true; say(null); setNear(null); coach.done('act'); const free = () => { hud.classList.remove('picking'); quiet(false); }; const [kind, text] = harvest[s.id], e = document.createElement('div'); e.id = 'pick'; w.go('pick', .55);
  e.innerHTML = `<div class="pk-card">${pic(s.id)}<p role="status">${text}</p><button class="round" aria-label="عوفيها">${'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button></div><div class="pk-hint g-${kind}" aria-hidden="true"><i></i></div><div class="pk-bar" role="progressbar" aria-label="القطف"><i></i></div>`; app().append(e); let t0 = 0;
  const got = w.harvest(s, kind, (p, big) => { $('.pk-bar i', e).style.width = p * 100 + '%'; $('.pk-hint', e).hidden = true; if (big && performance.now() - t0 > 70) { t0 = performance.now(); ({ pull: sfx.stir, shake: sfx.soft, reap: sfx.chop, tap: sfx.pick })[kind](); } }); $('.round', e).onclick = () => { sfx.soft(); w.S.hv?.cancel(); };
  const ok = await got; e.classList.add('out'); setTimeout(() => e.remove(), 260);
  if (ok) { const p = w.toScreen(w.spotPos(s, .8)); w.pickCrop(s); w.girl.act('cheer'); save.basket[s.id] = (save.basket[s.id] || 0) + 1; store(); sfx.good(); await wait(reduced ? 200 : 620); const from = { x: p.x, y: p.y }; w.go('play', .6); fly(s.id, from); await wait(reduced ? 100 : 520); if (!left(r).some(([k]) => k === track)) track = null; free(); refresh(); sfx.pluck(save.basket[s.id] + 1); if (ready(r)) { sfx.win(); say('كمل كلشي ست مريم! يلا عالمطبخ.'); track = 'kitchen'; refresh(); } light(); }
  else { w.go('play', .5); free(); }
}
function fly(id, from) { const b = ticket.querySelector(`[data-k="${id}"]`); if (!b || reduced) return; const a = app().getBoundingClientRect(), t = b.getBoundingClientRect(), e = document.createElement('img'); e.src = `assets/ui/${id}.webp`; e.className = 'fly'; app().append(e); const x = t.left - a.left + t.width / 2, y = t.top - a.top + 26; e.animate([{ transform: `translate(${from.x}px,${from.y}px) scale(1.5)` }, { transform: `translate(${(from.x + x) / 2 + 40}px,${Math.min(from.y, y) + 60}px) scale(1.7)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.8)` }], { duration: 560, easing: 'ease-in-out' }).onfinish = () => e.remove(); }

// ---------- الگلوب والكنتور ----------
const seedOf = d => [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;
function plantHearts() { if (save.hd?.day !== today()) save.hd = { day: today(), got: [] }; w.hearts(seedOf(save.hd.day), save.hd.got, i => { save.hd.got.push(i); sfx.pluck(save.hd.got.length % 6); addHearts(1); }); }
function addHearts(n) { const was = save.hearts; save.hearts += n; store(); $('#hearts').textContent = save.hearts; const h = $('#b-ward'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); const it = Object.values({ ...hoodies, ...hats }).find(([, k]) => k > was && k <= save.hearts); if (it) { sfx.magic(); toast(`انفتح بكنتورج: ${it[0]}`, 'heart'); $('#b-ward').classList.add('dot'); } }

// ---------- الشاشات ----------
const pause = on => { on ? w.stop() : w.start(); quiet(on); };
const go = {
  async kitchen() {
    if (busy) return; loadModels.once('food').catch(() => {}); const r = order(); if (!r && !save.stage) return say('ننتظر طلب دودي أول ست مريم.'); const pickd = await book({ order: r?.id, ready: r && ready(r), missing: r ? left(r).map(([k, n]) => `${ingredients[k]} ${n - (save.basket[k] || 0)}`).join('، ') : '' });
    if (pickd === 'missing') { const k = left(r).find(([k]) => w.nearest(k))?.[0]; say('بعد ناقصنا شوية. امشي عالدرب المضوي.'); return follow(k || null); } if (!pickd || busy) return; pause(true); follow(null);
    cook(pickd, { world: w, outfit: save.outfit, onClose: () => { w.resize(); pause(false); refresh(); }, onDone: async ({ stars: st, shot }) => {
      const isOrder = r?.id === pickd; save.best[pickd] = Math.max(save.best[pickd] || 0, st); if (shot) keepShot(pickd, shot); save.cooks++; if (isOrder) { for (const [k, n] of Object.entries(r.need)) save.basket[k] = Math.max(0, (save.basket[k] || 0) - n); if (story()) { save.pending = save.stage; save.stage++; save.asked = false; } else save.daily.done = true; }
      store(); w.resize(); w.start(); refresh(); addHearts(st); if (isOrder && save.pending >= 0) return after(save.pending); quiet(false); toast(`${isOrder ? 'وصل الطلب لدودي' : 'بوبو شبعان'}، وأخذتي ${['', 'گلب', 'گلبين', '3 گلوب'][st]}`, 'heart'); } }).catch(err => { console.error(err); document.querySelector('.kitchen')?.remove(); w.resize(); pause(false); toast('ما انفتح المطبخ، شوفي النت وجربي مرة ثانية'); });
  },
  async house() { if (busy) return; pause(true); try { await openHouse(w); } catch (err) { console.error(err); toast('ما انفتح البيت، جربي مرة ثانية'); } w.resize(); pause(false); refresh(); },
  async ward() { if (busy) return; quiet(true); $('#b-ward').classList.remove('dot'); w.S.wy = 0; w.go('ward', .8); await wardrobe({ onLook() { w.girl.setOutfit(save.outfit); w.setHat(save.hat); w.girl.act(any(['cheer', 'wave', 'hop'])); snap = null; w.burst(w.headPos(), 8); } }); w.go('play', .7); quiet(false); },
  async sky() { if (busy) return; pause(true); await sky(); pause(false); refresh(); },
  ask() { if (busy) return; const q = nextQ(); question(q, { note: save.ans.length >= questions.length ? 'خلصت كل الأسئلة ست مريم! گولي لدودي يزيد.' : 'باچر عندي سؤال جديد ست مريم!', onAnswer: a => { if (save.qDay !== today()) { save.qDay = today(); save.qToday = 0; } save.qToday++; save.ans.push({ id: q.id, a, d: today() }); store(); refresh(); } }); },
};
function nextQ() { if (save.qDay === today() && save.qToday >= 1) return null; const seen = new Set(save.ans.map(a => a.id)); return questions.find(q => !seen.has(q.id)) || null; }
for (const [id, f] of [['r-kitchen', go.kitchen], ['r-house', go.house], ['r-ask', go.ask], ['r-sky', go.sky], ['b-ward', go.ward], ['b-menu', menu]]) $('#' + id).onclick = () => { sfx.tap(); f(); };

// ---------- المشاهد ----------
const idle = async () => { while (busy || document.querySelector('.modal,.screen')) await wait(600); };
async function newOrder() { const r = story(); if (!r || save.asked) return; quiet(true); sfx.whoosh(); await w.mail(); await talk([['bobo', any(['ست مريم! وصلت طيارة من دودي!', 'طيارة ورق! هاي من دودي ست مريم!', 'افتحيها ست مريم، دودي دزها!'])], ['doody', r.order]]); save.asked = true; track = null; store(); quiet(false); refresh(); if (save.stage === 0) coach.start(); else say('البطاقة فوگ ست مريم، المسي أي مكون ويطلعلج دربه.', 5000); }
async function after(i) {
  quiet(true); const r = recipes[i]; await w.go('play', .3); w.go('wide', 1.5); await wait(900); const off = banner(r.bloom); sfx.magic(); w.bloom(i); w.bridge(i + 1); w.butterflies(flies()); w.girl.act('cheer'); await wait(4200); off(); await w.go('play', 1.1);
  const st = stars.find(s => s.id === r.id); await letter(st); if (!save.read.includes(st.id)) save.read.push(st.id); store();
  if (i === 1) { await w.go('close', .9); await talk(jealousy); await w.go('play', .8); }
  if (i === 2) await malakScene();
  if (i === 4) await ending();
  save.pending = -1; store(); quiet(false); refresh(); if (i === 4) return daily();
  toast(i ? 'انفتحت قطعتين جديدة لبيتج، ونجوم بالسما' : 'انفتحتلج قطعتين لبيتج، ونجمتين بالسما', 'star'); await wait(6500); await idle(); await newOrder();
}
async function malakScene() {
  w.malak(true); await w.go('close', 1); await talk(malak.intro);
  await new Promise(done => { const e = document.createElement('div'); e.id = 'guess'; e.innerHTML = '<button><small>شكد عمر ملاك؟</small><b></b><small>المسي وعدّي</small></button>'; app().append(e); let i = 0; const b = $('b', e), show = () => { b.textContent = malak.guesses[i]; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); sfx.pluck(i); }; show(); $('button', e).focus({ preventScroll: true }); $('button', e).onclick = () => { if (i >= malak.guesses.length - 1) return; i++; show(); if (i === malak.guesses.length - 1) { sfx.win(); setTimeout(() => { e.remove(); done(); }, 1300); } }; });
  await talk(malak.outro); save.badge = true; store(); sfx.ding(); toast(`شارة جديدة: ${malak.badge}`, 'star'); await wait(1600); await w.go('play', .8);
}
// مشهد النهاية: ليل وفوانيس، يلتگون، يمسك إيدها ويشكرها، يرگصون، يبوسها، وتنسد الشاشة على شكل گلب
const ramp = (f, a, b, ms) => new Promise(done => { const t0 = performance.now(), go = () => { const k = Math.min(1, (performance.now() - t0) / ms); f(a + (b - a) * (k * k * (3 - 2 * k))); k < 1 ? requestAnimationFrame(go) : done(); }; go(); });
const offer = t => new Promise(done => { const e = document.createElement('button'); e.className = 'btn offer'; e.innerHTML = `${pic('heart')}<span>${esc(t)}</span>`; app().append(e); sfx.ding(); e.focus({ preventScroll: true }); e.onclick = () => { sfx.good(); e.classList.add('out'); setTimeout(() => e.remove(), 260); done(); }; });
function iris() { // ستارة بيها فتحة گلب
  const e = document.createElement('div'), [W, H] = w.size, big = Math.hypot(W, H) / 26; e.className = 'iris'; e.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><mask id="ir"><rect width="100%" height="100%" fill="#fff"/><path d="M0 14C-24-4-14-20 0-8 14-20 24-4 0 14Z" fill="#000"/></mask><rect width="100%" height="100%" mask="url(#ir)"/></svg><p><b>${esc(finale.end)}</b><span>${esc(finale.endSub)}</span></p>`; app().append(e);
  const h = $('path', e), set = k => h.setAttribute('transform', `translate(${W / 2} ${H * .47}) scale(${k.toFixed(3)})`); set(big * 1.4); return { e, close: async () => { await ramp(set, big * 1.4, 3.2, 1500); await wait(750); await ramp(set, 3.2, 0, 480); e.classList.add('shut'); }, open: async () => { e.classList.remove('shut'); await wait(350); await ramp(set, 0, big * 1.4, 1100); e.remove(); } };
}
async function ending() {
  quiet(true); const F = finale, slow = reduced ? .3 : 1; follow(null); app().classList.add('cine'); w.malak(true); w.table(true); w.doodyFree(); w.endPose(); w.S.boboAt = { x: 1.0, y: 15.6, z: .4 }; w.S.gx = -.95; w.S.gz = 1.2; w.go('end', 3); app().classList.add('night'); w.night(true); w.lanterns(true); waltz(true); await wait(3400 * slow); sfx.magic(); w.girl.act('wave'); await w.doodyWalk(7 * slow);
  // كل واحد يركض للثاني
  const [dx, dz] = w.doodyXZ(); w.duetOn(.2, 2.1); const { g, d } = w.duetSpot(); w.go('duet', 2.2); w.girl.mood('happy', 6); w.S.boboAt = { x: 2.1, y: 15.9, z: .6 };
  await Promise.all([w.girlPath([[-.95, 1.2], [-2.0, 1.9], [-1.4, 2.4], g], 2.6 * slow, 5), w.doodyPath([[dx, dz], [1.5, -1.6], [1.75, .4], d], 3.2 * slow, 4)]); w.pathsOff(); w.girl.act('hop'); w.burst(w.headPos(), 8); sfx.win(); await w.duet({ D: 1.06, cd: 4.6, ch: 1.5, cl: .95, ca: 0 }, 1.6 * slow);
  await talk(F.meet); sfx.magic(); w.burst(w.doodyPos(), 12); await ramp(w.helmet, 1, 0, 700); w.doodyMood('happy'); w.duet({ cd: 3.7, ch: 1.35, cl: .98 }, 1.4); await wait(600); await talk(F.face); w.doodyMood('open');
  // مسكة الإيد وبوسة الإيد
  await offer(F.ask); await w.duet({ hold: 1, D: .86, open: .42, cd: 3.5, ch: 1.2, cl: .86 }, 1.7 * slow); w.burst(w.headPos(), 6); w.girl.mood('happy', 3); await talk(F.hand); w.doodyMood('kiss'); await w.duet({ up: 1 }, 1.3 * slow); sfx.kiss(); w.burst(w.headPos(), 7); w.girl.mood('blink', 1.6); await wait(1000); await w.duet({ up: 0 }, 1 * slow); w.doodyMood('happy'); w.duet({ cd: 3.8, ch: 1.35, cl: .97 }, 1.5); await talk(F.thanks);
  // الرگصة
  w.girl.mood('happy', 11 * slow); w.swirl(); w.duet({ open: .1, step: 1, cd: 5.0, ch: 1.9 }, 1 * slow); await wait(1000 * slow); await w.duet({ phi: Math.PI * 4, ca: .45 }, 10 * slow); w.duet({ step: 0, open: .42, ca: 0, cd: 3.7, ch: 1.3, cl: 1.0 }, 1.6 * slow); await wait(1500 * slow); w.doodyMood('open'); await talk(F.before);
  // البوسة
  w.girl.mood('blink', 7); w.doodyMood('kiss'); w.S.boboAt = { x: 1.9, y: 15.6, z: 1.2 }; await w.duet({ hug: 1, D: .92, open: .3, og: .1, lean: .35, cd: 3.9, ch: 1.25, cl: 1.0, ca: -.04 }, 1.9 * slow); await wait(700 * slow); ramp(w.glow, 0, 1, 2200); await w.duet({ lean: 1, D: .78, pop: 1, cd: 3.4, ch: 1.2, cl: .99 }, 2.2 * slow); sfx.kiss(); w.swirl(); w.burst(w.headPos(), 16); await w.duet({ ca: .06, cd: 3.2 }, 3 * slow); ramp(w.glow, 1, .3, 1500); w.girl.mood('happy', 8); w.doodyMood('happy'); await w.duet({ lean: .2, D: .90, open: .5, og: 0, hug: 0, pop: 0, cd: 3.8, ch: 1.4, cl: .98, ca: 0 }, 1.5 * slow); await talk(F.after);
  // الكاميرا ترجع، نجمة ترسم قوس، وألعاب نارية
  w.party(true); w.girl.mood('happy', 60); w.fireworks(true, sfx.boom); w.duet({ cd: 10.5, ch: 3.6, cl: 4.0, ca: -.1 }, 6.5 * slow); await wait(1800 * slow); sfx.magic(); w.starArc(); const e = document.createElement('section'); e.id = 'finale'; e.className = 'screen'; await wait(1500 * slow);
  e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${heartSky(8, true)}</svg><h2>${esc(F.line)}</h2><p>${esc(F.sub)}</p><button class="btn">نكمل سوة</button>`; app().append(e);
  await new Promise(r => { $('.btn', e).onclick = () => { sfx.tap(); r(); }; }); e.classList.add('out'); setTimeout(() => e.remove(), 300); if (!PREVIEW) { save.ended = true; store(); } await w.duet({ cd: 3.6, ch: 1.5, cl: 1.0, ca: 0 }, 2.4 * slow); const ir = iris(); await ir.close(); sfx.magic(); await wait(2600);
  app().classList.remove('night', 'cine'); w.night(false); w.party(false); w.fireworks(false); w.lanterns(false); waltz(false); w.duetOff(); w.S.boboAt = null; w.doodyHome(); w.face(null); await w.go('play', .1); await ir.open();
}
async function daily() {
  const t = today(), day = days[t.slice(5)], fresh = news.filter(n => !save.news.includes(n.id));
  if (day) { w.party(true); if (save.party !== t) { quiet(true); sfx.win(); await letter({ title: day.title, text: day.text }); save.party = t; store(); quiet(false); } }
  for (const n of fresh) { quiet(true); sfx.whoosh(); await w.mail(); await talk([['bobo', 'دودي دزلج شي ست مريم!']]); await letter({ title: 'رسالة جديدة', text: n.text }); save.news.push(n.id); store(); quiet(false); }
  if (save.ended && save.daily?.day !== t) { const r = any(recipes.filter(r => r.id !== save.daily?.id)); save.daily = { day: t, id: r.id, done: false }; save.basket = {}; store(); refresh(); say(`دودي مشتهي ${r.name} اليوم!`, 5000); }
}

// ---------- البداية ----------
const Q = w.camera.quaternion.constructor;
function land() { $('#title').classList.add('gone'); app().classList.remove('space'); w.face(new Q()); }
async function settle() { w.face(null); w.home(); plantHearts(); setCam(save.cam); }
async function wakeUp(dir) { // أول مرة: الضوء يبدي من مكان لمستها بالضبط
  initAudio(save.sound); sfx.magic(); $('#title').classList.add('gone'); app().classList.add('lit'); await w.wake(dir);
  w.egg(true); land(); await w.go('egg', reduced ? .4 : 2.4); w.face(null); w.home(); w.girl.mood('happy', 2); await wait(300);
  const off = banner('شنو هاي؟ المسيها!'), tap = document.createElement('div'); tap.className = 'egg-tap'; tap.innerHTML = '<i></i>'; app().append(tap); const pin = () => { const p = w.toScreen(w.eggPos()); tap.style.transform = `translate(${p.x}px,${p.y}px)`; }; w.hooks.push(pin); let n = 0;
  await new Promise(done => { onEgg = () => { n++; w.shakeEgg(n * 2 - 1); w.burst(w.eggPos(), 3); sfx.peck(); if (n >= 3) { onEgg = null; done(); } }; }); w.hooks.splice(w.hooks.indexOf(pin), 1); tap.remove(); off(); await wait(420);
  const p = w.eggPos(); w.hatchEgg(); w.burst(p, 14); sfx.win(); w.boboIn(p); w.girl.act('cheer'); refresh(); await wait(1500); w.egg(false); settle(); await w.go('close', .9);
  await talk([['happy', 'مرحبا مرحبا! أهلاً بالملكة!'], ['bobo', 'أني بوبو. وإنتي أعرفج، إنتي ست مريم!'], ['bobo', 'هذا الكوكب على اسمج. چان نايم، وصحى من لمسة إيدج.'], ['happy', 'أطلب بس شي واحد: أني آكل من إيدج.']]); save.woke = true; store(); await w.go('play', .9); await newOrder(); hud.hidden = false; quiet(false); refresh();
}
async function comeBack() { initAudio(save.sound); land(); sfx.magic(); w.boboIn(); await w.go('play', 2); settle(); w.girl.act('wave'); hud.hidden = false; quiet(false); refresh(); if (save.pending >= 0) return after(save.pending); say(any(hello)); await daily(); await newOrder(); }

async function preview() { initAudio(save.sound); w.awake(); for (let i = 0; i < 5; i++) w.bloom(i, true); w.bridge(5, true); land(); sfx.magic(); w.boboIn(); await w.go('play', 2); settle(); hud.hidden = false; await ending(); quiet(false); refresh(); }
document.fonts?.load('700 20px Baloo', 'كوكب').catch(() => {});
if (save.woke) { const n = save.pending >= 0 ? save.pending : save.stage; for (let i = 0; i < n; i++) w.bloom(i, true); w.bridge(n, true); w.sleep(); w.awake(); if (save.stage > 3 || save.stage === 3 && save.pending < 0) w.malak(true); if (save.ended) { w.table(true); w.doodyHome(); } } else w.sleep();
w.butterflies(save.woke ? flies() : 0); w.start(); await wait(300);
sub.textContent = save.woke ? 'أهلاً بالملكة! المسي الكوكب حتى ننزل.' : 'كوكب صغير نايم، ينتظر لمسة من إيدج.'; $('#title').classList.add('ready'); loadModels.once('food').catch(() => {}); // المطبخ يتحمل بالخلفية
const dir = await new Promise(r => { if (window.TRIAL) { const b = document.createElement('button'); b.className = 'btn trial'; b.textContent = 'شوف مشهد النهاية'; app().append(b); b.onclick = () => { PREVIEW = true; b.remove(); onPlanet = null; r(new Q()); }; w.hooks.push(() => { if (!onPlanet) b.remove(); }); } onPlanet = (x, y) => { const d = w.groundHit(x, y); if (!d) { sub.textContent = 'المسي الكوكب نفسه.'; sfx.soft(); return; } onPlanet = null; r(d.clone()); }; }); (PREVIEW ? preview() : save.woke ? comeBack() : wakeUp(dir)).catch(err => { console.error(err); quiet(false); hud.hidden = false; });
document.addEventListener('visibilitychange', () => { const h = document.hidden; pauseAudio(h); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
