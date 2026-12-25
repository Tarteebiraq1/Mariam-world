# كوكب مريم

لعبة موبايل تشتغل بالمتصفح. ملفات ثابتة بدون سيرفر وبدون خطوة بناء.

## تشغيلها على رابط

Settings ← Pages ← Source: **Deploy from a branch** ← الفرع `main` والمجلد `/ (root)` ← Save.
(بالحساب المجاني Pages يشتغل بس إذا المستودع عام.)

## تعديل المحتوى

| الملف | شنو بيه |
|---|---|
| `content/questions.js` | أسئلة بوبو، سؤال كل يوم. ضيف بآخر القائمة برقم `id` جديد |
| `content/letters.js` | رسائل دودي بالنجوم، وكلام النهاية |
| `content/news.js` | رسالة جديدة توصلها أول ما تفتح اللعبة |
| `content/bobo.js` | كلام بوبو، أسماء الدلع، مشهد الغيرة، مشهد ملاك |
| `content/recipes.js` | أسماء الأكلات، المكونات، وطلبات دودي |
| `content/days.js` | الأيام الخاصة |

بعد أي تعديل: `node tools/check.mjs` يفحص المحتوى.

لا تغيّر أرقام `id` القديمة، لأن تقدم اللاعبة مربوط بيها.

## تجربة

- محلياً: `python3 -m http.server` وافتح `http://localhost:8000`.
- يوم خاص: ضيف `?day=08-04` للرابط.

## الكود

`js/main.js` القصة، `js/world.js` الكوكب، `js/props.js` و`js/characters.js` المجسمات، `js/kitchen.js` الطبخ، `js/art.js` الرسومات، `js/house.js` البيت، `js/ui.js` النوافذ، `js/audio.js` الأصوات، `js/save.js` الحفظ.
`vendor/three.js` نسخة مختصرة من three.js 0.188 (MIT)، مبنية من `tools/three-entry.js` بـ esbuild. الخط Baloo Bhaijaan 2 (OFL).
