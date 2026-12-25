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
| `content/bobo.js` | كلام بوبو، مشهد الغيرة، مشهد ملاك. الدلع (بيبي، باباتي، مريمي) بس لدودي، والفحص يوگف إذا انكتب لغيره |
| `content/looks.js` | الكنتور: ألوان الهودي والإكسسوارات، وشكد گلب تحتاج كل قطعة |
| `content/recipes.js` | أسماء الأكلات، المكونات، شلون تنگطف، وطلبات دودي |
| `content/days.js` | الأيام الخاصة |

بعد أي تعديل: `node tools/check.mjs` يفحص المحتوى.

لا تغيّر أرقام `id` القديمة، لأن تقدم اللاعبة مربوط بيها.

## تجربة

- محلياً: `python3 -m http.server` وافتح `http://localhost:8000`.
- يوم خاص: ضيف `?day=08-04` للرابط.
- مشهد النهاية مباشرة: ضيف `?nihaya` للرابط (ما يغير التقدم).

## الكود

`js/main.js` القصة، `js/world.js` الكوكب، `js/props.js` و`js/characters.js` المجسمات، `js/models.js` تحميل المنحوتات ومادتها، `js/kitchen.js` الطبخ، `js/house.js` البيت، `js/ui.js` النوافذ، `js/audio.js` الأصوات، `js/save.js` الحفظ.

الشخصيات والأكل منحوتة بالكود: `tools/sculpt/people.py` (وراس دودي بـ `doody.py`) و`food.py` يطلعون `assets/*.bin` (يحتاجون numpy وscikit-image وfast-simplification)، و`tools/icons.py` يصور منها `assets/ui`.
`vendor/three.js` نسخة مختصرة من three.js 0.188 (MIT)، مبنية من `tools/three-entry.js` بـ esbuild. الخط Baloo Bhaijaan 2 (OFL).
