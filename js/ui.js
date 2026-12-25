// النوافذ والحوارات والسما والكنتور والقائمة.
import { save, store, shotOf, exportCode, importCode } from './save.js';
import { sfx, setSound } from './audio.js';
import { stars, finale } from '../content/letters.js';
import { recipes } from '../content/recipes.js';
import { hoodies, hats } from '../content/looks.js';

export const $ = (s, r = document) => r.querySelector(s);
export const app = () => $('#app');
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pic = (id, cls = 'ic') => `<img class="${cls}" src="assets/ui/${id}.webp" alt="" draggable="false">`;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const any = a => a[Math.floor(Math.random() * a.length)];
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z"/></svg>';
const names = { bobo: 'بوبو', puff: 'بوبو', happy: 'بوبو', maryam: 'مريم', doody: 'دودي', mishmish: 'مشمشة', malak: 'ملاك' };
let portrait = () => ''; export const setPortrait = f => { portrait = f; };
const face = who => who === 'maryam' ? `<img src="${portrait()}" alt="">` : pic({ happy: 'bobo' }[who] || who, '');
const el = (cls, html, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const leave = e => { e.classList.add('out'); setTimeout(() => e.remove(), 260); };
const voice = who => ({ puff: sfx.puff, malak: sfx.tweet, bobo: sfx.squawk, happy: sfx.squawk }[who] || sfx.tap)();
const bump = e => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };

// حوار: لمسة وحدة تكمل الجملة، والثانية تروح للبعدها
export function talk(lines) {
  return new Promise(done => {
    const e = el('talk', `<button class="talk-box"><span class="t-face"></span><span class="t-body"><b></b><span class="t-text" role="status"></span></span><i class="t-next" aria-hidden="true"></i></button>`); let i = 0, side = '', full = 0, lock = 0;
    const show = () => { const [who, t] = lines[i], words = t.split(' '); if (who !== side) { $('.t-face', e).innerHTML = face(who); $('b', e).textContent = names[who]; bump($('.t-face', e)); side = who; } else $('.t-face', e).innerHTML = face(who); e.classList.toggle('from-doody', who === 'doody'); $('.t-text', e).innerHTML = words.map((w, j) => `<span style="--i:${j}">${esc(w)}</span>`).join(' '); $('.t-text', e).classList.remove('all'); full = performance.now() + words.length * 65 + 160; voice(who); };
    const next = () => { const n = performance.now(); if (n - lock < 200) return; lock = n; if (n < full) { full = 0; $('.t-text', e).classList.add('all'); return; } if (++i < lines.length) show(); else { leave(e); done(); } };
    e.addEventListener('click', next); app().append(e); show(); $('.talk-box', e).focus({ preventScroll: true }); lock = performance.now();
  });
}
// رسالة من دودي
export function letter({ title, sub, text, from = 'دودي' }) {
  return new Promise(done => { const e = el('modal', `<article class="letter" role="dialog" aria-modal="true" aria-label="رسالة">${pic('heart', 'seal')}<h2>${esc(title)}</h2>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}<p class="body">${esc(text)}</p><p class="sign">${esc(from)}</p><button class="btn">ضميتها بگلبي</button></article>`); app().append(e); sfx.ding(); $('.btn', e).focus({ preventScroll: true }); $('.btn', e).onclick = () => { sfx.tap(); leave(e); done(); }; });
}
export function sheet(html, cls = '') { const e = el('modal ' + cls, `<div class="sheet" role="dialog" aria-modal="true"><button class="round close" aria-label="إغلاق">${X}</button>${html}</div>`); app().append(e); let onclose; const close = () => { if (e.classList.contains('out')) return; leave(e); onclose?.(); }; $('.close', e).onclick = () => { sfx.soft(); close(); }; e.addEventListener('click', ev => { if (ev.target === e && cls !== 'ward') close(); }); e.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); }); $('.close', e).focus({ preventScroll: true }); return { e, close, set onclose(f) { onclose = f; } }; }
export function toast(t, icon) { document.querySelectorAll('.toast').forEach(x => x.remove()); const e = el('toast', `${icon ? pic(icon) : ''}<span role="status">${esc(t)}</span>`); app().append(e); setTimeout(() => leave(e), 2800); }
export function banner(t) { const e = el('banner', `<p role="status">${esc(t)}</p>`); app().append(e); return () => leave(e); }
export const starRow = n => `<span class="st" role="img" aria-label="${n} من 3 نجوم">${[1, 2, 3].map(i => `<svg viewBox="-24 -24 48 48" class="${i <= n ? 'on' : ''}"><path d="M0-21L6-7 21-6 10 5 14 20 0 12-14 20-10 5-21-6-6-7Z"/></svg>`).join('')}</span>`;

// كتاب الوصفات
export function book({ order, ready, missing }) {
  return new Promise(done => {
    const s = sheet(`<h2>مطبخ مريم</h2><div class="cards">${recipes.map((r, i) => { const known = save.stage > i, isOrder = order === r.id, open = known || isOrder; return `<button class="card ${open ? '' : 'locked'} ${isOrder ? 'order' : ''}" data-id="${r.id}" ${open ? '' : 'disabled'}><img class="dish ${shotOf(r.id) ? 'shot' : ''}" src="${known && shotOf(r.id) || `assets/ui/dish-${r.id}.webp`}" alt=""><span><b>${open ? r.name : 'وصفة سرية'}</b><small>${isOrder ? (ready ? 'كلشي جاهز، يلا نطبخ!' : 'ناقصج: ' + missing) : known ? 'اطبخيها وقت ما يعجبج' : 'تنفتح وية طلبات دودي'}</small></span>${known ? starRow(save.best[r.id] || 0) : ''}</button>`; }).join('')}</div>`);
    let r = null; s.onclose = () => done(r); s.e.querySelectorAll('.card').forEach(c => c.onclick = () => { if (c.dataset.id === order && !ready) { sfx.soft(); r = 'missing'; s.close(); return; } sfx.tap(); r = c.dataset.id; s.close(); });
  });
}

// الكنتور: مريم توگف گدامها وتبدل عليها
export function wardrobe({ onLook }) {
  return new Promise(done => {
    const row = (list, cur, kind) => Object.entries(list).map(([k, [n, need, col]]) => { const ok = save.hearts >= need; return `<button class="look ${ok ? '' : 'shut'}" data-kind="${kind}" data-k="${k}" aria-pressed="${cur === k}" aria-label="${n}${ok ? '' : `، تنفتح من تجمعين ${need} گلب`}"><span class="sw-c" ${col ? `style="background:${col}"` : ''}>${col ? '' : pic('hat-' + k)}${ok ? '' : `<i>${LOCK}</i>`}</span><small>${ok ? n : `${need} ${pic('heart')}`}</small></button>`; }).join('');
    const s = sheet(`<h2>كنتور مريم</h2><p class="have">${pic('heart')} جمعتي ${save.hearts} گلب</p><h3>الهودي</h3><div class="looks">${row(hoodies, save.outfit, 'outfit')}</div><h3>الراس</h3><div class="looks">${row(hats, save.hat, 'hat')}</div>`, 'ward'); s.onclose = done;
    s.e.querySelectorAll('.look').forEach(b => b.onclick = () => { const { kind, k } = b.dataset; if (b.classList.contains('shut')) { sfx.soft(); bump(b); toast(`باقيلج ${(kind === 'hat' ? hats : hoodies)[k][1] - save.hearts} گلب وتنفتح`, 'heart'); return; } save[kind] = kind === 'hat' && save.hat === k ? '' : k; store(); sfx.good(); s.e.querySelectorAll(`[data-kind=${kind}]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === save[kind])); onLook(); });
  });
}

// السما: 8 نجوم بشكل گلب
const PTS = [[50, 86], [22, 60], [11, 34], [30, 13], [50, 28], [70, 13], [89, 34], [78, 60]];
export function heartSky(n, all) { return PTS.map((p, i) => { const q = PTS[(i + 1) % 8]; return i < n - 1 || all ? `<path d="M${p}L${q}" class="ln" style="--i:${i}"/>` : ''; }).join('') + (all ? PTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" style="--i:${i}"/>`).join('') : ''); }
export function sky() {
  return new Promise(done => {
    const open = stars.filter(s => save.stage >= s.open), e = el('screen sky', `<header class="k-top"><button class="round k-x" aria-label="رجوع للكوكب">${X}</button><h2 class="chip">سما مريم</h2></header><div class="dust" aria-hidden="true"></div><div class="const"><svg viewBox="0 0 100 100" aria-hidden="true">${heartSky(open.length, open.length === 8)}</svg>${stars.map((s, i) => { const on = open.includes(s); return `<button class="star ${on ? 'on' : ''} ${on && !save.read.includes(s.id) ? 'new' : ''}" style="left:${PTS[i][0]}%;top:${PTS[i][1]}%" ${on ? '' : 'disabled'} data-i="${i}" aria-label="${on ? esc(s.title) : 'نجمة بعدها ما انفتحت'}">${pic('star', '')}</button>`; }).join('')}</div><p class="sky-line">${open.length === 8 ? esc(finale.line) : open.length ? 'المسي أي نجمة وشوفي شنو ضام بيها دودي.' : 'كل أكلة تطبخيها تطلع نجمة، وبكل نجمة رسالة.'}</p>`, 'section');
    app().append(e); e.querySelectorAll('.star.on').forEach(b => b.onclick = async () => { const s = stars[b.dataset.i]; await letter(s); if (!save.read.includes(s.id)) { save.read.push(s.id); store(); } b.classList.remove('new'); }); $('.k-x', e).onclick = () => { sfx.soft(); leave(e); done(); };
  });
}

// سؤال بوبو
export function question(q, { onAnswer, note }) {
  const s = sheet(`<div class="q-bobo">${pic(q ? 'bobo-full' : 'bobo-full', '')}</div>` + (q ? `<h2 class="q">${esc(q.q)}</h2><div class="opts">${q.a.map((a, i) => `<button class="opt" data-i="${i}">${esc(a)}</button>`).join('')}</div>` : `<h2 class="q">${esc(note)}</h2><p class="center">جاوبتي على ${save.ans.length} ${save.ans.length > 10 ? 'سؤال' : 'أسئلة'}، وكل جواب صار فراشة بالغابة.</p>`), 'ask');
  s.e.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, hit = q.right === undefined || q.right === i; b.classList.add(hit ? 'yes' : 'no'); s.e.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (+o.dataset.i === q.right) o.classList.add('yes'); }); hit ? sfx.good() : sfx.wrong(); const img = $('.q-bobo', s.e); img.classList.add(hit ? 'yay' : 'hmm'); onAnswer(i);
    const share = `سألني بوبو: ${q.q}\nجوابي: ${q.a[i]}`; $('.opts', s.e).insertAdjacentHTML('afterend', `<p class="say"><b>بوبو</b>${esc(q.say || 'سجلتها ست مريم!')}</p><p class="plus">طلعت فراشة جديدة بالغابة</p><div class="row"><button class="btn ghost send">دزي جوابج لدودي</button><button class="btn ok">تمام</button></div>`);
    $('.ok', s.e).onclick = () => { sfx.tap(); s.close(); }; $('.send', s.e).onclick = async () => { try { if (navigator.share) return await navigator.share({ text: share }); await navigator.clipboard.writeText(share); toast('انسخ الجواب، الصقيه لدودي'); } catch (err) { if (err?.name !== 'AbortError') toast('ما گدرت أنسخ، دزيله الجواب بإيدج'); } };
  });
  return s;
}

// القائمة
export function menu() {
  const s = sheet(`<div class="me"><img src="${portrait()}" alt=""><div><h2>مريم</h2><p>ملكة الكوكب${save.badge ? '<span class="badge">أم صالحة</span>' : ''}</p></div></div>
    <dl class="nums"><div><dt>گلوب</dt><dd>${save.hearts}</dd></div><div><dt>أكلات</dt><dd>${save.cooks}</dd></div><div><dt>فراشات</dt><dd>${4 + save.cooks + save.ans.length}</dd></div></dl>
    <div class="set"><span>الصوت</span><button class="sw" role="switch" aria-checked="${save.sound}" aria-label="الصوت"><i></i></button></div>
    <details><summary>نسخة احتياطية</summary><p>التقدم محفوظ بهذا الموبايل. إذا تبدلين موبايل، انسخي الكود من هنا والصقيه هناك.</p><button class="btn ghost copy">انسخي الكود</button><label for="code">عندج كود؟</label><div class="row"><input id="code" type="text" dir="ltr" autocomplete="off" spellcheck="false" placeholder="MW1..."><button class="btn restore">رجّعي</button></div><p class="err" role="alert"></p></details><p class="credit">من دودي، إلى مريمي.</p>`, 'menu');
  $('.sw', s.e).onclick = ev => { save.sound = !save.sound; store(); setSound(save.sound); ev.currentTarget.setAttribute('aria-checked', save.sound); sfx.tap(); };
  $('.copy', s.e).onclick = async () => { const c = exportCode(); try { await navigator.clipboard.writeText(c); toast('انسخ الكود، احفظيه بمكان أمين'); } catch { const i = $('#code', s.e); i.value = c; i.select(); $('.err', s.e).textContent = 'ما گدرت أنسخ وحدي. الكود بالخانة، انسخيه بإيدج.'; } };
  $('.restore', s.e).onclick = () => { if (importCode($('#code', s.e).value)) location.reload(); else { sfx.wrong(); $('.err', s.e).textContent = 'الكود مو مضبوط. تأكدي إنج نسختيه كله من البداية للنهاية.'; } };
}
