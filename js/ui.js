// النوافذ والحوارات والسما والقائمة.
import { use, portraits, faceBox, heart, INK, maryam, bobo } from './art.js';
import { dishSvg } from './kitchen.js';
import { save, store, exportCode, importCode } from './save.js';
import { sfx, setSound } from './audio.js';
import { stars, finale } from '../content/letters.js';
import { nicknames } from '../content/bobo.js';
import { recipes } from '../content/recipes.js';

export const $ = (s, r = document) => r.querySelector(s);
export const app = () => $('#app');
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const nick = t => t.replaceAll('{n}', nicknames[Math.floor(Math.random() * nicknames.length)]);
export const face = who => `<svg viewBox="${faceBox[who]}" aria-hidden="true">${portraits[who](save.outfit)}</svg>`;
const names = { bobo: 'بوبو', puff: 'بوبو', happy: 'بوبو', maryam: 'مريم', doody: 'دودي', mishmish: 'مشمشة', malak: 'ملاك' };
export const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (cls, html, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const leave = e => { e.classList.add('out'); setTimeout(() => e.remove(), 260); };
const voice = who => ({ puff: sfx.puff, malak: sfx.tweet, bobo: sfx.squawk, happy: sfx.squawk }[who] || sfx.tap)();

// حوار: لمسة بأي مكان تكمل
export function talk(lines) {
  return new Promise(done => {
    const e = el('talk', `<button class="talk-box"><span class="t-face"></span><span class="t-body"><b></b><span class="t-text" role="status"></span></span><i class="t-next" aria-hidden="true"></i></button>`); let i = 0, side = '';
    const show = () => { const [who, t] = lines[i]; $('.t-face', e).innerHTML = face(who); $('b', e).textContent = names[who]; $('.t-text', e).textContent = nick(t); if (who !== side) { const f = $('.t-face', e); f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); side = who; } voice(who); };
    let lock = 0; const next = () => { if (performance.now() - lock < 260) return; lock = performance.now(); if (++i < lines.length) show(); else { leave(e); done(); } };
    e.addEventListener('click', next); app().append(e); show(); $('.talk-box', e).focus({ preventScroll: true }); lock = performance.now();
  });
}
// رسالة من دودي
export function letter({ title, sub, text, from = 'دودي' }) {
  return new Promise(done => { const e = el('modal', `<article class="letter" role="dialog" aria-modal="true" aria-label="رسالة"><span class="seal"><svg viewBox="-26 -24 52 46">${heart('#fff')}</svg></span><h2>${esc(title)}</h2>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}<p class="body">${esc(text)}</p><p class="sign">${esc(from)}</p><button class="btn">حفظتها بگلبي</button></article>`); app().append(e); sfx.ding(); $('.btn', e).focus({ preventScroll: true }); $('.btn', e).onclick = () => { sfx.tap(); leave(e); done(); }; });
}
export function sheet(html, cls = '') { const e = el('modal ' + cls, `<div class="sheet" role="dialog" aria-modal="true"><button class="round close" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${html}</div>`); app().append(e); let onclose; const close = () => { leave(e); onclose?.(); }; $('.close', e).onclick = () => { sfx.soft(); close(); }; e.addEventListener('click', ev => { if (ev.target === e) close(); }); e.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); }); $('.close', e).focus({ preventScroll: true }); return { e, close, set onclose(f) { onclose = f; } }; }
export function toast(t, icon) { document.querySelectorAll('.toast').forEach(x => x.remove()); const e = el('toast', `${icon ? use(icon) : ''}<span role="status">${esc(t)}</span>`); app().append(e); setTimeout(() => leave(e), 2600); }
export function banner(t) { const e = el('banner', `<p role="status">${esc(t)}</p>`); app().append(e); return () => leave(e); }

// كتاب الوصفات
export function book({ order, ready, missing }) {
  return new Promise(done => {
    const s = sheet(`<h2>مطبخ مريم</h2><div class="cards">${recipes.map((r, i) => { const known = save.stage > i, isOrder = order === r.id, open = known || isOrder; return `<button class="card ${open ? '' : 'locked'} ${isOrder ? 'order' : ''}" data-id="${r.id}" ${open ? '' : 'disabled'}>${dishSvg(r.id, known ? save.deco[r.id] : [], 'dish')}<span><b>${open ? r.name : 'وصفة سرية'}</b><small>${isOrder ? (ready ? 'كلشي جاهز، يلا نطبخ!' : 'ناقصج: ' + missing) : known ? 'تعرفيها، اطبخيها وقت ما تحبين' : 'تنفتح وية طلبات دودي'}</small></span></button>`; }).join('')}</div>`);
    let r = null; s.onclose = () => done(r); s.e.querySelectorAll('.card').forEach(c => c.onclick = () => { if (c.dataset.id === order && !ready) { sfx.wrong(); s.close(); done('guide'); return; } sfx.tap(); r = c.dataset.id; s.close(); });
  });
}

// السما: 8 نجوم بشكل گلب
const PTS = [[50, 86], [22, 60], [11, 34], [30, 13], [50, 28], [70, 13], [89, 34], [78, 60]];
export function heartSky(n, all) { const ln = PTS.map((p, i) => { const q = PTS[(i + 1) % 8]; return i < n - 1 || all ? `<path d="M${p}L${q}" class="ln" style="--i:${i}"/>` : ''; }).join(''); return ln; }
export function sky() {
  return new Promise(done => {
    const order = stars, open = order.filter(s => save.stage >= s.open), e = el('screen sky', `<header class="k-top"><button class="round k-x" aria-label="رجوع للكوكب"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 class="chip">سما مريم</h2></header><div class="dust" aria-hidden="true"></div><div class="const"><svg viewBox="0 0 100 100" aria-hidden="true">${heartSky(open.length, open.length === 8)}</svg>${order.map((s, i) => { const on = open.includes(s); return `<button class="star ${on ? 'on' : ''} ${on && !save.read.includes(s.id) ? 'new' : ''}" style="left:${PTS[i][0]}%;top:${PTS[i][1]}%" ${on ? '' : 'disabled'} data-i="${i}" aria-label="${on ? esc(s.title) : 'نجمة بعدها ما انفتحت'}"><svg viewBox="-24 -24 48 48"><path d="M0-22C3-6 6-3 22 0 6 3 3 6 0 22-3 6-6 3-22 0-6-3-3-6 0-22Z"/></svg></button>`; }).join('')}</div><p class="sky-line">${open.length === 8 ? esc(finale.line) : open.length ? 'المسي أي نجمة وشوفي شنو ضام بيها دودي.' : 'كل أكلة تطبخيها تولّد نجمة، وبكل نجمة رسالة.'}</p>`, 'section');
    app().append(e); e.querySelectorAll('.star.on').forEach(b => b.onclick = async () => { const s = order[b.dataset.i]; await letter(s); if (!save.read.includes(s.id)) { save.read.push(s.id); store(); } b.classList.remove('new'); }); $('.k-x', e).onclick = () => { sfx.soft(); leave(e); done(); };
  });
}

// سؤال بوبو
export function question(q, { onAnswer, note }) {
  const s = sheet(q ? `<div class="q-bobo"><svg viewBox="-80 -212 160 216" aria-hidden="true">${bobo('idle')}</svg></div><h2 class="q">${esc(q.q)}</h2><div class="opts">${q.a.map((a, i) => `<button class="opt" data-i="${i}">${esc(a)}</button>`).join('')}</div>` : `<div class="q-bobo"><svg viewBox="-80 -212 160 216" aria-hidden="true">${bobo('happy')}</svg></div><h2 class="q">${esc(note)}</h2><p class="center">جاوبتي على ${save.ans.length} ${save.ans.length > 10 ? 'سؤال' : 'أسئلة'}، وكل جواب صار فراشة بالغابة.</p>`, 'ask');
  s.e.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, hit = q.right === undefined || q.right === i; b.classList.add(hit ? 'yes' : 'no'); s.e.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (+o.dataset.i === q.right) o.classList.add('yes'); }); hit ? sfx.good() : sfx.wrong(); $('.q-bobo svg', s.e).innerHTML = bobo(hit ? 'happy' : 'puff'); onAnswer(i);
    const share = `سألني بوبو: ${q.q}\nجوابي: ${q.a[i]}`; $('.opts', s.e).insertAdjacentHTML('afterend', `<p class="say"><b>بوبو</b>${esc(nick(q.say || 'سجلتها!'))}</p><p class="plus">طلعت فراشة جديدة بالغابة</p><div class="row"><button class="btn ghost send">دزي جوابج لدودي</button><button class="btn ok">تمام</button></div>`);
    $('.ok', s.e).onclick = () => { sfx.tap(); s.close(); }; $('.send', s.e).onclick = async () => { try { if (navigator.share) return await navigator.share({ text: share }); await navigator.clipboard.writeText(share); toast('انسخ الجواب، الصقيه لدودي'); } catch (err) { if (err?.name !== 'AbortError') toast('ما گدرت أنسخ، دزيله الجواب بإيدج'); } };
  });
  return s;
}

// القائمة
export function menu({ onOutfit }) {
  const s = sheet(`<div class="me"><svg viewBox="-92 -140 184 182" aria-hidden="true">${maryam(save.outfit, 'happy')}</svg><div><h2>مريم</h2><p>صاحبة الكوكب${save.badge ? '<span class="badge">أم صالحة</span>' : ''}</p></div></div>
    <div class="set"><span>الهودي</span><div class="seg" role="group" aria-label="لون الهودي"><button data-o="pink" aria-pressed="${save.outfit === 'pink'}">وردي</button><button data-o="black" aria-pressed="${save.outfit === 'black'}">أسود</button></div></div>
    <div class="set"><span>الصوت</span><button class="sw" role="switch" aria-checked="${save.sound}" aria-label="الصوت"><i></i></button></div>
    <details><summary>نسخة احتياطية</summary><p>التقدم محفوظ بهذا الموبايل. إذا تبدلين موبايل، انسخي الكود من هنا والصقيه هناك.</p><button class="btn ghost copy">انسخي الكود</button><label for="code">عندج كود؟</label><div class="row"><input id="code" type="text" dir="ltr" autocomplete="off" spellcheck="false" placeholder="MW1..."><button class="btn restore">رجّعي</button></div><p class="err" role="alert"></p></details><p class="credit">من دودي، إلى مريمي.</p>`, 'menu');
  s.e.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { save.outfit = b.dataset.o; store(); sfx.good(); s.e.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.me svg', s.e).innerHTML = maryam(save.outfit, 'happy'); onOutfit(save.outfit); });
  $('.sw', s.e).onclick = ev => { save.sound = !save.sound; store(); setSound(save.sound); ev.currentTarget.setAttribute('aria-checked', save.sound); sfx.tap(); };
  $('.copy', s.e).onclick = async () => { const c = exportCode(); try { await navigator.clipboard.writeText(c); toast('انسخ الكود، احفظيه بمكان أمين'); } catch { const i = $('#code', s.e); i.value = c; i.select(); $('.err', s.e).textContent = 'ما گدرت أنسخ وحدي. الكود بالخانة، انسخيه بإيدج.'; } };
  $('.restore', s.e).onclick = () => { if (importCode($('#code', s.e).value)) location.reload(); else { sfx.wrong(); $('.err', s.e).textContent = 'الكود مو مضبوط. تأكدي إنج نسختيه كله من البداية للنهاية.'; } };
}
