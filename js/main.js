// قصة اللعبة: من يصحى الكوكب لحد الصفرة لنفرين، وبعدها كل يوم شي جديد.
import { createWorld } from './world.js';
import { symbols, use, icon, heart, INK } from './art.js';
import { save, store, today } from './save.js';
import { initAudio, pauseAudio, sfx } from './audio.js';
import { cook } from './kitchen.js';
import { openHouse } from './house.js';
import { $, app, talk, letter, sheet, toast, banner, book, sky, question, menu, face, nick, wait, heartSky, esc } from './ui.js';
import { recipes, ingredients } from '../content/recipes.js';
import { stars, finale } from '../content/letters.js';
import { chatter, jealousy, malak } from '../content/bobo.js';
import { questions } from '../content/questions.js';
import { news } from '../content/news.js';
import { days } from '../content/days.js';

document.body.insertAdjacentHTML('beforeend', symbols());
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
let w; try { w = createWorld($('#world'), { outfit: save.outfit, reduced }); } catch (err) { console.error(err); $('#title-sub').textContent = 'هذا المتصفح ما يگدر يعرض الكوكب. جربي تفتحين الرابط بـ Chrome أو Safari محدّث.'; throw err; }
window.game = { w, save };

const hud = $('#hud'), quest = $('#quest'), bubble = $('#bubble'), marks = $('#marks');
let busy = true, walking = 0;
const flies = () => 4 + save.cooks + save.ans.length;
const quiet = on => { busy = on; hud.classList.toggle('quiet', on); hud.inert = on; if (on) say(null); };

// ---------- الطلب الحالي ----------
const story = () => save.stage < 5 ? recipes[save.stage] : null;
const order = () => story() ? (save.asked ? story() : null) : save.daily?.day === today() && !save.daily.done ? recipes.find(r => r.id === save.daily.id) : null;
const left = r => Object.entries(r.need).filter(([k, n]) => (save.basket[k] || 0) < n);
const ready = r => !left(r).length;

const dockIcons = {
  kitchen: ['المطبخ', `<path d="M-30-4H30L24 24C23 32-23 32-24 24Z" fill="#F0708F"/><path d="M-36-12H36V-2H-36Z" fill="#F9A9BD"/><path d="M-12-20Q-18-28-12-36M4-20Q-2-28 4-36M20-20Q14-28 20-36" fill="none"/>`],
  house: ['بيتي', `<path d="M-24-2H24V30H-24Z" fill="#fff"/><path d="M-36 2C-34-26-14-34 0-36 14-34 34-26 36 2Z" fill="#F0708F"/><path d="M-8 30V14C-8 6 8 6 8 14V30Z" fill="#C98F7E"/><g fill="#FFE79A" stroke="none"><ellipse cx="-14" cy="-14" rx="2" ry="3"/><ellipse cx="12" cy="-20" rx="2" ry="3"/><ellipse cx="0" cy="-8" rx="2" ry="3"/><ellipse cx="20" cy="-8" rx="2" ry="3"/></g>`],
  ask: ['سؤال اليوم', `<path d="M-32-30H32C38-30 38-26 38-22V8C38 14 36 16 30 16H4L-14 32V16H-30C-36 16-38 14-38 8V-22C-38-28-36-30-32-30Z" fill="#A9C8F0"/><path d="M8-18C-2-26-14-16-8-8-2-2-2 0-2 2" fill="none" stroke-width="5" transform="translate(2 0)"/><circle cx="0" cy="10" r="1.6" stroke-width="3"/>`],
  sky: ['السما', `<path d="M8-34C-18-34-34-14-30 8-26 28-4 38 16 30-4 24-14 10-12-6-10-20-2-30 8-34Z" fill="#FFD35C"/><path d="M20-20C22-10 24-8 34-6 24-4 22-2 20 8 18-2 16-4 6-6 16-8 18-10 20-20Z" fill="#fff"/>`],
};
$('#dock').innerHTML = Object.entries(dockIcons).map(([k, [n, a]]) => `<button id="d-${k}"><svg viewBox="-44 -42 88 82" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${a}</g></svg><span>${n}</span></button>`).join('');

function refresh() {
  $('#flies').textContent = flies(); w.butterflies(flies()); w.S.growth = .72 + Math.min(5, save.cooks) * .08;
  const r = order(); quest.hidden = false;
  if (r) {
    const ok = ready(r); $('.q-face', quest).innerHTML = face('doody'); $('b', quest).textContent = (story() ? '' : 'طلب اليوم: ') + r.name;
    $('.q-items', quest).innerHTML = ok ? 'كلشي جاهز!' : Object.entries(r.need).map(([k, n]) => { const h = Math.min(n, save.basket[k] || 0); return `<span class="${h >= n ? 'done' : ''}">${use(k)}${h}/${n}</span>`; }).join('');
    $('.q-go', quest).textContent = ok ? 'نطبخ' : 'وديني'; quest.setAttribute('aria-label', ok ? `${r.name}: كلشي جاهز، افتحي المطبخ` : `${r.name}: وديني لأقرب مكوّن`);
  } else quest.hidden = true;
  const qs = nextQ(); $('#d-ask').classList.toggle('dot', !!qs); $('#d-sky').classList.toggle('dot', stars.some(s => save.stage >= s.open && !save.read.includes(s.id))); $('#d-kitchen').classList.toggle('dot', !!r && ready(r));
}

// ---------- علامات فوگ المكونات والأماكن ----------
const pool = Array.from({ length: 9 }, () => { const e = document.createElement('div'); e.hidden = true; marks.append(e); return e; });
w.hooks.push(() => {
  let i = 0; const [W, H] = w.size;
  if (!busy) {
    const r = order(), need = r ? left(r).map(([k]) => k) : [];
    for (const s of w.spots) {
      const place = s.kind === 'place' && s.mesh.visible && s.id !== 'table', crop = s.kind === 'crop' && s.ready && need.includes(s.id); if (!place && !crop || i >= pool.length) continue;
      const p3 = w.spotPos(s, s.y); if (p3.y < 9 || p3.z > 6) continue; const p = w.toScreen(p3); if (p.x < 26 || p.x > W - 26 || p.y < 60 || p.y > H - 150) continue;
      const e = pool[i++], key = s.id; if (e.dataset.k !== key) { e.dataset.k = key; e.className = place ? 'tag' : 'mark'; e.innerHTML = place ? { house: 'بيتي', kitchen: 'المطبخ', doody: 'دودي' }[s.id] : use(s.id); }
      e.hidden = false; e.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + (crop ? Math.sin(performance.now() / 300 + s.dir.x * 20) * 4 : 0)).toFixed(1)}px)` + (crop ? ' ' : '');
    }
  }
  for (; i < pool.length; i++) pool[i].hidden = true;
  if (!bubble.hidden) { const p = w.toScreen(w.boboPos()); bubble.style.transform = `translate(${Math.max(112, Math.min(W - 112, p.x))}px,${Math.max(130, p.y)}px)`; }
});
let sayT; function say(t, ms = 3200) { clearTimeout(sayT); if (!t) { bubble.hidden = true; return; } bubble.textContent = nick(t); bubble.hidden = false; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); sayT = setTimeout(() => { bubble.hidden = true; }, ms); }
setInterval(() => { if (!busy && bubble.hidden && document.visibilityState === 'visible' && !document.querySelector('.modal,.screen') && Math.random() < .5) { say(chatter[Math.floor(Math.random() * chatter.length)]); sfx.chirp(.05); } }, 14000);

// ---------- اللمس على الكوكب ----------
let egged = 0, onEgg = null, onPlanet = null;
w.onTap(async (x, y) => {
  if (onPlanet) return onPlanet(); if (onEgg) { const p = w.toScreen(w.eggPos()); if (Math.hypot(p.x - x, p.y - y) < 110) onEgg(); return; } if (busy) return;
  const b = w.toScreen(w.boboCenter()); if (Math.hypot(b.x - x, b.y - y) < 44) { sfx.squawk(); w.burst(w.boboPos(), 5); say(chatter[Math.floor(Math.random() * chatter.length)]); return; }
  const s = w.pick(x, y); if (s) return visit(s);
  const d = w.groundHit(x, y); if (!d) return; if (w.touchNear(d)) { sfx.pluck(Math.floor(Math.random() * 6)); w.burst(w.ground(d).multiplyScalar(15).clone(), 2); } w.walkTo(d, .25);
});
async function visit(s) {
  const id = ++walking, got = await w.walkTo(s.dir, s.r + .35); if (!got || id !== walking || busy) return;
  if (s.id === 'house') return go.house(); if (s.id === 'kitchen') return go.kitchen();
  if (s.id === 'doody' || s.id === 'table') { w.girl.hop(); sfx.ding(); return talk([['doody', ['ضل مكان بالصفرة إلج.', 'سبگتي مرة ثانية؟ ما أگول لا.', 'مريمي، شفتي القمر؟ إنتي أحلى.', 'هذا الكوكب أحلى مكان، لأنج بيه.'][Math.floor(Math.random() * 4)]]]); }
  if (!s.ready) { w.bounce(s); sfx.soft(); say('شوية وتطلع مرة ثانية.'); return; }
  const r = order(), n = r?.need[s.id]; if (!n || (save.basket[s.id] || 0) >= n) { w.bounce(s); sfx.soft(); say(n ? `يكفي ${ingredients[s.id]}، عندنا العدد.` : `${ingredients[s.id]}! نحتاجه بغير أكلة.`); return; }
  w.girl.hop(); w.pickCrop(s); save.basket[s.id] = (save.basket[s.id] || 0) + 1; store(); sfx.pluck(save.basket[s.id]); refresh();
  if (ready(r)) { sfx.good(); say('كملنا كلشي! يلا للمطبخ.'); }
}
async function guide() { const r = order(); if (!r) return; const l = left(r); if (!l.length) return go.kitchen(); const c = l.map(([k]) => w.nearest(k)).find(Boolean); if (c) return visit(c); say('المكونات دتكبر، لحظات وتجهز.'); }
quest.onclick = () => { sfx.tap(); guide(); };

// ---------- الشاشات ----------
const pause = on => { on ? w.stop() : w.start(); quiet(on); };
const go = {
  async kitchen() {
    if (busy) return; const r = order(); if (!r && !save.stage) return say('ننتظر طلب دودي أول!'); const pick = await book({ order: r?.id, ready: r && ready(r), missing: r ? left(r).map(([k, n]) => `${ingredients[k]} ${n - (save.basket[k] || 0)}`).join('، ') : '' });
    if (pick === 'guide') return guide(); if (!pick) return; pause(true);
    cook(pick, { outfit: save.outfit, onClose: () => { pause(false); refresh(); }, onDone: async deco => {
      const isOrder = r?.id === pick; save.deco[pick] = deco; save.cooks++; if (isOrder) { for (const [k, n] of Object.entries(r.need)) save.basket[k] = Math.max(0, (save.basket[k] || 0) - n); if (story()) { save.pending = save.stage; save.stage++; save.asked = false; } else save.daily.done = true; }
      store(); w.start(); refresh(); if (isOrder && save.pending >= 0) return after(save.pending); quiet(false); toast(isOrder ? 'وصل الطلب لدودي، وطلعت فراشة!' : 'بوبو شبعان، وطلعت فراشة جديدة!'); } });
  },
  house() { if (busy) return; pause(true); openHouse(() => pause(false)); },
  async sky() { if (busy) return; pause(true); await sky(); pause(false); refresh(); },
  ask() { if (busy) return; const q = nextQ(); question(q, { note: save.ans.length >= questions.length ? 'خلصت كل الأسئلة! گولي لدودي يزيد.' : 'باچر عندي سؤال جديد!', onAnswer: a => { if (save.qDay !== today()) { save.qDay = today(); save.qToday = 0; } save.qToday++; save.ans.push({ id: q.id, a, d: today() }); store(); refresh(); } }); },
};
function nextQ() { if (save.qDay === today() && save.qToday >= 1) return null; const seen = new Set(save.ans.map(a => a.id)); return questions.find(q => !seen.has(q.id)) || null; }
$('#d-kitchen').onclick = () => { sfx.tap(); go.kitchen(); }; $('#d-house').onclick = () => { sfx.tap(); go.house(); }; $('#d-ask').onclick = () => { sfx.tap(); go.ask(); }; $('#d-sky').onclick = $('#b-sky').onclick = () => { sfx.tap(); go.sky(); };
$('#b-menu').onclick = () => { sfx.tap(); menu({ onOutfit: o => w.girl.setOutfit(o) }); };

// ---------- المشاهد ----------
async function newOrder() { const r = story(); if (!r || save.asked) return; quiet(true); w.S.zoomTo = 1.12; sfx.whoosh(); await w.mail(); await talk([['bobo', 'دودي! دودي! وصلت طيارة من دودي!'], ['doody', r.order]]); save.asked = true; store(); quiet(false); refresh(); if (save.stage === 0) { await wait(400); say('المسي "وديني" وآني أدلّيج، أو اسحبي إصبعج وتمشي!', 6500); } }
async function after(i) {
  quiet(true); const r = recipes[i]; await w.go('play', .4); w.S.zoomTo = 2.3; await wait(700); const off = banner(r.bloom); sfx.magic(); w.bloom(i); w.bridge(i + 1); w.butterflies(flies()); w.girl.hop(); await wait(4200); off(); w.S.zoomTo = 1.12;
  const st = stars.find(s => s.id === r.id); await letter(st); if (!save.read.includes(st.id)) save.read.push(st.id); store();
  if (i === 1) { await w.go('close', .9); await talk(jealousy); await w.go('play', .8); }
  if (i === 2) await malakScene();
  if (i === 4) await ending();
  save.pending = -1; store(); quiet(false); refresh(); if (i === 4) return daily();
  if (i < 4) { toast(i ? 'انفتحت قطعتين جديدة لبيتج، ونجوم بالسما' : 'انفتحتلج قطعتين لبيتج، ونجمتين بالسما'); await wait(5000); while (busy || document.querySelector('.modal,.screen')) await wait(800); await newOrder(); }
}
async function malakScene() {
  w.malak(true); await w.go('close', 1); await talk(malak.intro);
  await new Promise(done => { const e = document.createElement('div'); e.id = 'guess'; e.innerHTML = '<button><small>شكد عمر ملاك؟</small><b></b><small>المسي وعدّي</small></button>'; app().append(e); let i = 0; const b = $('b', e), show = () => { b.textContent = malak.guesses[i]; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); sfx.pluck(i); }; show(); $('button', e).focus({ preventScroll: true }); $('button', e).onclick = () => { if (i >= malak.guesses.length - 1) return; i++; show(); if (i === malak.guesses.length - 1) { sfx.win(); setTimeout(() => { e.remove(); done(); }, 1300); } }; });
  await talk(malak.outro); save.badge = true; store(); sfx.ding(); toast(`شارة جديدة: ${malak.badge}`, 'star'); await wait(1600); await w.go('play', .8);
}
async function ending() {
  w.malak(true); w.table(true); w.S.boboAt = { x: 1.35, y: 16.3, z: .6 }; w.endPose(); w.S.gx = 1; w.S.gz = 1.1; w.go('end', 3); app().classList.add('night'); w.night(true); await wait(3400); sfx.magic(); await w.doodyWalk(reduced ? 1 : 7); w.girl.hop(); sfx.win(); w.burst(w.doodyPos(), 10); await w.go('dine', 1.4); await talk(finale.talk);
  w.go('end', 1.8); w.party(true); sfx.magic(); const e = document.createElement('section'); e.id = 'finale'; e.className = 'screen'; const P = [[50, 86], [22, 60], [11, 34], [30, 13], [50, 28], [70, 13], [89, 34], [78, 60]];
  e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${heartSky(8, true)}${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" style="--i:${i}"/>`).join('')}</svg><h2>${esc(finale.line)}</h2><p>${esc(finale.after)}</p><button class="btn">نكمل سوة</button>`; app().append(e);
  await new Promise(r => { $('.btn', e).onclick = () => { sfx.tap(); r(); }; }); e.classList.add('out'); setTimeout(() => e.remove(), 300); save.ended = true; store();
  app().classList.remove('night'); w.night(false); w.party(false); w.S.boboAt = null; w.S.gx = w.S.gz = 0; w.doodyHome(); w.face(null); await w.go('play', 1.6);
}
async function daily() {
  const t = today(), day = days[t.slice(5)], fresh = news.filter(n => !save.news.includes(n.id));
  if (day) { w.party(true); if (save.party !== t) { quiet(true); sfx.win(); await letter({ title: day.title, text: day.text }); save.party = t; store(); quiet(false); } }
  for (const n of fresh) { quiet(true); sfx.whoosh(); await w.mail(); await talk([['bobo', 'دودي دزلج شي!']]); await letter({ title: 'رسالة جديدة', text: n.text }); save.news.push(n.id); store(); quiet(false); }
  if (save.ended && save.daily?.day !== t) { const o = recipes.filter(r => r.id !== save.daily?.id), r = o[Math.floor(Math.random() * o.length)]; save.daily = { day: t, id: r.id, done: false }; save.basket = {}; store(); refresh(); say(`دودي مشتهي ${r.name} اليوم!`, 5000); }
}

// ---------- البداية ----------
async function wakeUp() { // أول مرة
  initAudio(save.sound); $('#title').classList.add('gone'); sfx.magic(); w.wake(); app().classList.remove('space'); await wait(reduced ? 500 : 2600); w.egg(true); w.face(new (w.camera.quaternion.constructor)()); await w.go('play', 2.4); w.face(null); w.home(); w.girl.hop();
  await wait(500); let off = banner('المسي البيضة'); await new Promise(done => { onEgg = () => { egged++; w.shakeEgg(); w.burst(w.eggPos(), 3); sfx.peck(); if (egged >= 3) { onEgg = null; done(); } }; }); off(); await wait(350); const p = w.eggPos(); w.egg(false); w.burst(p, 14); sfx.win(); w.boboIn(p); refresh(); await wait(900); await w.go('close', .9);
  await talk([['happy', 'صباااح الورد!'], ['bobo', 'آني بوبو. وإنتي... لحظة، أعرفج! إنتي مريم!'], ['bobo', 'هذا الكوكب اسمه على اسمج. جان نايم، وإنتي صحيتيه.'], ['happy', 'آني آكل بس من إيدج. فإذا طبختي، لا تنسيني!']]); save.woke = true; store(); await w.go('play', .9); await newOrder(); hud.hidden = false; quiet(false); refresh();
}
async function comeBack() { initAudio(save.sound); $('#title').classList.add('gone'); app().classList.remove('space'); sfx.magic(); w.boboIn(); w.face(new (w.camera.quaternion.constructor)()); await w.go('play', 2); w.face(null); w.home(); w.girl.hop(); hud.hidden = false; quiet(false); refresh(); if (save.pending >= 0) { w.S.pl = 0; return after(save.pending); } await daily(); await newOrder(); if (!busy && bubble.hidden) say('رجعتي {n}! اشتاگيتلج.'); }

(async () => {
  document.fonts?.load('700 20px Baloo', 'كوكب').catch(() => {});
  if (save.woke) { const n = save.pending >= 0 ? save.pending : save.stage; for (let i = 0; i < n; i++) w.bloom(i, true); w.bridge(n, true); w.sleep(); w.awake(); if (save.stage > 3 || save.stage === 3 && save.pending < 0) w.malak(true); if (save.ended) { w.table(true); w.doodyHome(); } } else w.sleep();
  w.butterflies(save.woke ? flies() : 0); w.start(); await wait(300);
  $('#title-sub').textContent = save.woke ? 'أهلاً مريمي. المسي الكوكب حتى ننزل.' : 'كوكب صغير نايم، ينتظر لمسة من إيدج.'; $('#title').classList.add('ready');
  await new Promise(r => { onPlanet = () => { onPlanet = null; r(); }; }); await (save.woke ? comeBack() : wakeUp());
})();
document.addEventListener('visibilitychange', () => { const h = document.hidden; pauseAudio(h); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
